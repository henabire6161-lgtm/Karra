"use client";

import { Check, Copy, ImagePlus, Images, Link2, Loader2, Trash2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Field, inputClass } from "@/components/admin/fields";

export type MediaItem = { url: string; name: string; uploadedAt: string; size: number };

/** Images that ship with the site (in /public/images). */
export const builtInImages: MediaItem[] = [
  { url: "/images/market-solutions.png", name: "market-solutions.png", uploadedAt: "", size: 0 },
  { url: "/images/property-solutions.png", name: "property-solutions.png", uploadedAt: "", size: 0 },
  { url: "/images/agri-linkages.png", name: "agri-linkages.png", uploadedAt: "", size: 0 },
];

export async function adminFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "x-karra-admin": "1", ...(init.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}), ...init.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    window.location.reload();
  }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data as T;
}

/** Shrinks large photos in the browser before upload: max 2400px wide, WebP. Keeps uploads fast and under the 4 MB limit. */
async function prepareImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, 2400 / bitmap.width);
  if (scale === 1 && file.size < 900_000) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

export async function uploadImage(file: File): Promise<MediaItem> {
  const prepared = await prepareImage(file);
  const body = new FormData();
  body.append("file", prepared);
  const { item } = await adminFetch<{ item: MediaItem }>("/api/admin/upload", { method: "POST", body });
  return item;
}

function useUploads() {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    adminFetch<{ items: MediaItem[] }>("/api/admin/media")
      .then(({ items }) => setItems(items))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load images.");
        setItems([]);
      });
  }, []);
  return { items, setItems, error };
}

function UploadButton({ onUploaded, label = "Upload image", compact = false }: { onUploaded: (item: MediaItem) => void; label?: string; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) onUploaded(await uploadImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-[#0b3b30] font-semibold text-white transition hover:bg-[#147a5c] disabled:opacity-60 ${compact ? "px-3 py-1.5 text-[12px]" : "px-4 py-2 text-[13px]"}`}
      >
        {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} {busy ? "Uploading…" : label}
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" multiple={!compact} hidden onChange={(event) => handle(event.target.files)} />
      {error && <span className="text-[12px] text-[#e2533a]">{error}</span>}
    </span>
  );
}

function Thumb({ src, alt = "" }: { src: string; alt?: string }) {
  // Plain <img> so any URL previews instantly in the admin, without image optimisation.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className="h-full w-full object-cover" />;
}

/** Modal to pick an image from uploads or built-in images. */
function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const { items, setItems, error } = useUploads();
  const all = [...(items ?? []), ...builtInImages];

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#082d25]/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Choose an image">
        <div className="flex items-center justify-between border-b border-[#e3e9e6] px-6 py-4">
          <h3 className="text-[16px] font-bold text-[#0b3b30]">Choose an image</h3>
          <div className="flex items-center gap-3">
            <UploadButton onUploaded={(item) => setItems((current) => [item, ...(current ?? [])])} />
            <button type="button" onClick={onClose} className="rounded-md p-1.5 text-[#56655f] hover:bg-[#edf5f0]" aria-label="Close"><X size={18} /></button>
          </div>
        </div>
        <div className="overflow-y-auto p-6">
          {error && <p className="mb-4 text-[13px] text-[#e2533a]">{error}</p>}
          {items === null ? (
            <p className="flex items-center gap-2 text-[13px] text-[#6b7a73]"><Loader2 size={15} className="animate-spin" /> Loading images…</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {all.map((item) => (
                <button key={item.url} type="button" onClick={() => onPick(item.url)} className="group overflow-hidden rounded-xl border border-[#e3e9e6] text-left transition hover:border-[#147a5c] hover:shadow-md">
                  <div className="aspect-[16/10] bg-[#edf5f0]"><Thumb src={item.url} /></div>
                  <p className="truncate px-2.5 py-2 text-[11px] text-[#56655f] group-hover:text-[#0b3b30]">{item.name}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ImageField({ label, value, onChange, hint, allowEmpty = false }: { label: string; value: string; onChange: (value: string) => void; hint?: string; allowEmpty?: boolean }) {
  const [picking, setPicking] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-[#dfe6e2] bg-[repeating-conic-gradient(#f1f4f2_0_25%,#fff_0_50%)] bg-[length:16px_16px] sm:w-56">
          {value ? <Thumb src={value} alt={label} /> : <span className="absolute inset-0 flex items-center justify-center text-[12px] text-[#8a968f]">No image</span>}
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <UploadButton compact label="Upload new" onUploaded={(item) => onChange(item.url)} />
          <button type="button" onClick={() => setPicking(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6ddd9] px-3 py-1.5 text-[12px] font-semibold text-[#0b3b30] hover:bg-[#edf5f0]">
            <Images size={15} /> Choose from library
          </button>
          <button type="button" onClick={() => setShowUrl((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6ddd9] px-3 py-1.5 text-[12px] font-semibold text-[#0b3b30] hover:bg-[#edf5f0]">
            <Link2 size={15} /> Paste link
          </button>
          {allowEmpty && value && (
            <button type="button" onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold text-[#e2533a] hover:bg-[#fdecea]">
              <Trash2 size={15} /> Remove
            </button>
          )}
          {showUrl && <input className={`${inputClass} mt-1 basis-full`} value={value} placeholder="https://…" onChange={(event) => onChange(event.target.value.trim())} />}
        </div>
      </div>
      {picking && <MediaPicker onClose={() => setPicking(false)} onPick={(url) => { onChange(url); setPicking(false); }} />}
    </Field>
  );
}

/** Full media library page. */
export function MediaLibrary() {
  const { items, setItems, error } = useUploads();
  const [copied, setCopied] = useState("");

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete ${item.name}? Make sure it is not used anywhere on the site first.`)) return;
    try {
      await adminFetch("/api/admin/media", { method: "DELETE", body: JSON.stringify({ url: item.url }) });
      setItems((current) => (current ?? []).filter((entry) => entry.url !== item.url));
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  async function copy(url: string) {
    const absolute = url.startsWith("/") ? `${window.location.origin}${url}` : url;
    await navigator.clipboard.writeText(absolute).catch(() => undefined);
    setCopied(url);
    setTimeout(() => setCopied(""), 1500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3e9e6] bg-white p-6">
        <div>
          <h3 className="text-[15px] font-bold text-[#0b3b30]">Upload images</h3>
          <p className="mt-1 text-[13px] text-[#6b7a73]">Large photos are resized automatically. Then pick them from any image field.</p>
        </div>
        <UploadButton label="Upload images" onUploaded={(item) => setItems((current) => [item, ...(current ?? [])])} />
      </div>
      {error && <p className="text-[13px] text-[#e2533a]">{error}</p>}
      {items === null ? (
        <p className="flex items-center gap-2 text-[13px] text-[#6b7a73]"><Loader2 size={15} className="animate-spin" /> Loading…</p>
      ) : (
        <>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#6b7a73]">Your uploads ({items.length})</h4>
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#c9d4ce] bg-white p-10 text-center text-[13px] text-[#6b7a73]"><ImagePlus size={26} className="text-[#22a86b]" /> No uploads yet.</div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => (
                <div key={item.url} className="overflow-hidden rounded-xl border border-[#e3e9e6] bg-white">
                  <div className="aspect-[16/10] bg-[#edf5f0]"><Thumb src={item.url} alt={item.name} /></div>
                  <div className="flex items-center gap-1 px-2.5 py-2">
                    <span className="flex-1 truncate text-[11px] text-[#56655f]" title={item.name}>{item.name}</span>
                    <button type="button" title="Copy link" onClick={() => copy(item.url)} className="rounded p-1 text-[#56655f] hover:bg-[#edf5f0]">{copied === item.url ? <Check size={14} className="text-[#22a86b]" /> : <Copy size={14} />}</button>
                    <button type="button" title="Delete" onClick={() => remove(item)} className="rounded p-1 text-[#56655f] hover:bg-[#fdecea] hover:text-[#e2533a]"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <h4 className="pt-2 text-[12px] font-bold uppercase tracking-[0.12em] text-[#6b7a73]">Built-in images</h4>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {builtInImages.map((item) => (
              <div key={item.url} className="overflow-hidden rounded-xl border border-[#e3e9e6] bg-white">
                <div className="aspect-[16/10] bg-[#edf5f0]"><Thumb src={item.url} alt={item.name} /></div>
                <p className="truncate px-2.5 py-2 text-[11px] text-[#56655f]">{item.name}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
