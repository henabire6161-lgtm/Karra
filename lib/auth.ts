import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Password login for /admin.
 *
 * Set ADMIN_PASSWORD in the Vercel project's environment variables.
 * Optionally set ADMIN_SESSION_SECRET (any long random string); changing it
 * signs everyone out.
 */

export const SESSION_COOKIE = "karra_admin";
const SESSION_DAYS = 7;

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!value) throw new Error("ADMIN_PASSWORD is not set.");
  return value;
}

export const adminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function checkPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  // Compare HMACs so the comparison is constant-time regardless of length.
  return safeEqual(sign(`pw:${password}`), sign(`pw:${expected}`));
}

export function createSessionValue() {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  return { value: `${expires}.${sign(`session:${expires}`)}`, expires: new Date(expires) };
}

function verifySessionValue(value: string | undefined) {
  if (!value || !adminConfigured()) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(`session:${expires}`));
}

export async function isAdmin() {
  const store = await cookies();
  return verifySessionValue(store.get(SESSION_COOKIE)?.value);
}

/** Use at the top of every admin API route. Returns a Response to send back if the request is not allowed. */
export async function requireAdmin(request: Request): Promise<Response | null> {
  if (!(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  // Simple CSRF guard: state-changing requests must come from our own admin page.
  if (request.method !== "GET" && request.headers.get("x-karra-admin") !== "1") {
    return Response.json({ error: "Request blocked." }, { status: 403 });
  }
  return null;
}
