import { requireAdmin } from "@/lib/auth";
import { deleteUpload, listUploads } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;
  return Response.json({ items: await listUploads() });
}

export async function DELETE(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;
  try {
    const { url } = (await request.json()) as { url?: string };
    await deleteUpload(String(url ?? ""));
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not delete." }, { status: 400 });
  }
}
