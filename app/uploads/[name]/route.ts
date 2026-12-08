import { promises as fs } from "node:fs";
import path from "node:path";
import { LOCAL_UPLOADS, usingBlob } from "@/lib/storage";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" };

/** Local development only: serves images uploaded from /admin when no Blob store is connected. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const type = TYPES[name.split(".").pop()?.toLowerCase() ?? ""];
  if (usingBlob() || !type || name !== path.basename(name)) return new Response("Not found", { status: 404 });
  try {
    const file = await fs.readFile(path.join(LOCAL_UPLOADS, name));
    return new Response(new Uint8Array(file), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
