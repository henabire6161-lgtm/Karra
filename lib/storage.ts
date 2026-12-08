import "server-only";

import { del, list, put } from "@vercel/blob";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { defaultContent, type SiteContent } from "@/lib/content";
import { normalizeContent } from "@/lib/normalize";

/**
 * Storage for the admin panel.
 *
 * Production (Vercel): everything lives in a Vercel Blob store, enabled by the
 * BLOB_READ_WRITE_TOKEN environment variable that Vercel adds when a Blob
 * store is connected to the project.
 *
 * Local development without that variable: content and enquiries are kept as
 * JSON files in ./.data and uploaded images in ./.data/uploads.
 *
 * Every save writes a new, immutable content version. File names use an
 * inverted timestamp so that the newest version sorts first, which makes
 * "latest" a single cheap list call and gives the admin a version history.
 */

const CONTENT_PREFIX = "content/v-";
const ENQUIRY_PREFIX = "enquiries/e-";
const UPLOAD_PREFIX = "uploads/";
const KEEP_VERSIONS = 40;
const MAX_TIME = 9_999_999_999_999;

const LOCAL_DIR = path.join(process.cwd(), ".data");
// Served by app/uploads/[name]/route.ts (files added to /public after build are not served).
export const LOCAL_UPLOADS = path.join(LOCAL_DIR, "uploads");

/*
 * A connected store adds BLOB_STORE_ID (OIDC sign-in, the current default)
 * and/or BLOB_READ_WRITE_TOKEN. If the store was connected with a custom
 * prefix (e.g. KARRA_BLOB_STORE_ID), copy it to the standard name the SDK reads.
 */
const BLOB_VARS = ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN"] as const;
for (const name of BLOB_VARS) {
  if (process.env[name]) continue;
  const prefixed = Object.keys(process.env).find((key) => key.endsWith(`_${name}`) && process.env[key]);
  if (prefixed) process.env[name] = process.env[prefixed];
}

export const usingBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const onVercel = () => Boolean(process.env.VERCEL);

export type StorageStatus = { mode: "blob" | "local" | "missing"; found: string[]; environment: string; commit: string };

/** What this deployment can see (variable names only, never values). Shown in the admin panel. */
export function storageStatus(): StorageStatus {
  return {
    mode: usingBlob() ? "blob" : onVercel() ? "missing" : "local",
    found: Object.keys(process.env).filter((key) => key.includes("BLOB")).sort(),
    environment: process.env.VERCEL_ENV || "local",
    commit: (process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 7),
  };
}

const NOT_CONNECTED =
  "Storage is not connected to this deployment. In Vercel, connect the Blob store to the karra project (Production and Preview), then redeploy.";

/** Local files only work on your own computer; Vercel's servers are read-only. */
function assertLocalAllowed() {
  if (onVercel()) throw new Error(NOT_CONNECTED);
}

const invertedStamp = (time = Date.now()) => String(MAX_TIME - time).padStart(13, "0");
const stampToDate = (stamp: string) => new Date(MAX_TIME - Number(stamp)).toISOString();

export type ContentVersion = { id: string; savedAt: string; url: string; size: number };
export type Enquiry = {
  id: string;
  receivedAt: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
};
export type MediaItem = { url: string; name: string; uploadedAt: string; size: number };

/* ---------------------------------------------------------------- content */

async function readJson<T>(url: string): Promise<T> {
  // Version files are immutable (new name on every save), so they can be cached forever.
  const response = await fetch(url, { cache: "force-cache" });
  if (!response.ok) throw new Error(`Could not read ${url}: ${response.status}`);
  return (await response.json()) as T;
}

export async function listContentVersions(limit = KEEP_VERSIONS): Promise<ContentVersion[]> {
  if (usingBlob()) {
    const { blobs } = await list({ prefix: CONTENT_PREFIX, limit });
    return blobs.map((blob) => {
      const stamp = blob.pathname.slice(CONTENT_PREFIX.length, CONTENT_PREFIX.length + 13);
      return { id: blob.pathname, savedAt: stampToDate(stamp), url: blob.url, size: blob.size };
    });
  }

  const dir = path.join(LOCAL_DIR, "content");
  const files = await fs.readdir(dir).catch(() => [] as string[]);
  return files
    .filter((file) => file.startsWith("v-") && file.endsWith(".json"))
    .sort()
    .slice(0, limit)
    .map((file) => ({ id: `content/${file}`, savedAt: stampToDate(file.slice(2, 15)), url: "", size: 0 }));
}

async function readVersion(version: ContentVersion): Promise<unknown> {
  if (usingBlob()) return readJson(version.url);
  return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, version.id), "utf8"));
}

export async function getVersionContent(id: string): Promise<SiteContent | null> {
  const versions = await listContentVersions(100);
  const version = versions.find((item) => item.id === id);
  if (!version) return null;
  return normalizeContent(await readVersion(version));
}

/** Content for the public site. Falls back to the built-in defaults if nothing is saved or storage is unreachable. */
export async function getSiteContent(): Promise<SiteContent> {
  try {
    const [latest] = await listContentVersions(1);
    if (!latest) return defaultContent;
    return normalizeContent(await readVersion(latest));
  } catch (error) {
    console.error("[karra] Could not load saved content, using defaults.", error);
    return defaultContent;
  }
}

export async function saveSiteContent(input: unknown): Promise<SiteContent> {
  const content = normalizeContent(input);
  const name = `${CONTENT_PREFIX}${invertedStamp()}-${randomUUID().slice(0, 8)}.json`;
  const body = JSON.stringify(content, null, 2);

  if (usingBlob()) {
    await put(name, body, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    // Keep the history tidy.
    const { blobs } = await list({ prefix: CONTENT_PREFIX, limit: 200 });
    const old = blobs.slice(KEEP_VERSIONS).map((blob) => blob.url);
    if (old.length) await del(old);
  } else {
    assertLocalAllowed();
    await fs.mkdir(path.join(LOCAL_DIR, "content"), { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, name), body);
  }
  return content;
}

/* ----------------------------------------------------------------- images */

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function imageExtension(type: string) {
  return IMAGE_TYPES[type];
}

export async function saveUpload(file: File): Promise<MediaItem> {
  const ext = imageExtension(file.type);
  if (!ext) throw new Error("Please upload a JPG, PNG, WebP, GIF or AVIF image.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Images must be smaller than 4 MB.");

  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image";

  if (usingBlob()) {
    const blob = await put(`${UPLOAD_PREFIX}${base}.${ext}`, file, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: true,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return { url: blob.url, name: blob.pathname.replace(UPLOAD_PREFIX, ""), uploadedAt: new Date().toISOString(), size: file.size };
  }

  assertLocalAllowed();
  const name = `${base}-${randomUUID().slice(0, 8)}.${ext}`;
  await fs.mkdir(LOCAL_UPLOADS, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOADS, name), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${name}`, name, uploadedAt: new Date().toISOString(), size: file.size };
}

export async function listUploads(): Promise<MediaItem[]> {
  if (usingBlob()) {
    const { blobs } = await list({ prefix: UPLOAD_PREFIX, limit: 500 });
    return blobs
      .map((blob) => ({
        url: blob.url,
        name: blob.pathname.replace(UPLOAD_PREFIX, ""),
        uploadedAt: new Date(blob.uploadedAt).toISOString(),
        size: blob.size,
      }))
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  }

  const files = await fs.readdir(LOCAL_UPLOADS).catch(() => [] as string[]);
  const items = await Promise.all(
    files.map(async (name) => {
      const stat = await fs.stat(path.join(LOCAL_UPLOADS, name));
      return { url: `/uploads/${name}`, name, uploadedAt: stat.mtime.toISOString(), size: stat.size };
    }),
  );
  return items.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

export async function deleteUpload(url: string) {
  if (usingBlob()) {
    if (!/^https:\/\/[^/]+\.blob\.vercel-storage\.com\/uploads\//.test(url)) throw new Error("Not an uploaded image.");
    await del(url);
    return;
  }
  const name = path.basename(url);
  if (!url.startsWith("/uploads/") || !name) throw new Error("Not an uploaded image.");
  await fs.rm(path.join(LOCAL_UPLOADS, name), { force: true });
}

/* -------------------------------------------------------------- enquiries */

export async function saveEnquiry(data: Omit<Enquiry, "id" | "receivedAt">) {
  const receivedAt = new Date().toISOString();
  const name = `${ENQUIRY_PREFIX}${invertedStamp()}`;
  const body = JSON.stringify({ ...data, receivedAt });

  if (usingBlob()) {
    // A random suffix keeps each enquiry's address unguessable.
    await put(`${name}.json`, body, { access: "public", contentType: "application/json", addRandomSuffix: true });
    return;
  }
  assertLocalAllowed();
  await fs.mkdir(path.join(LOCAL_DIR, "enquiries"), { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "enquiries", `${name.replace("enquiries/", "")}-${randomUUID().slice(0, 8)}.json`), body);
}

export async function listEnquiries(): Promise<Enquiry[]> {
  if (usingBlob()) {
    const { blobs } = await list({ prefix: ENQUIRY_PREFIX, limit: 200 });
    const items = await Promise.all(
      blobs.map(async (blob) => {
        try {
          const data = await readJson<Omit<Enquiry, "id">>(blob.url);
          return { ...data, id: blob.url };
        } catch {
          return null;
        }
      }),
    );
    return items.filter((item): item is Enquiry => item !== null);
  }

  const dir = path.join(LOCAL_DIR, "enquiries");
  const files = (await fs.readdir(dir).catch(() => [] as string[])).filter((file) => file.endsWith(".json")).sort();
  return Promise.all(
    files.map(async (file) => ({ ...JSON.parse(await fs.readFile(path.join(dir, file), "utf8")), id: file }) as Enquiry),
  );
}

export async function deleteEnquiry(id: string) {
  if (usingBlob()) {
    if (!/^https:\/\/[^/]+\.blob\.vercel-storage\.com\/enquiries\//.test(id)) throw new Error("Unknown enquiry.");
    await del(id);
    return;
  }
  const file = path.basename(id);
  if (!file.endsWith(".json")) throw new Error("Unknown enquiry.");
  await fs.rm(path.join(LOCAL_DIR, "enquiries", file), { force: true });
}
