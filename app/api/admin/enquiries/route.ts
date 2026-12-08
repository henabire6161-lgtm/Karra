import { requireAdmin } from "@/lib/auth";
import { deleteEnquiry, listEnquiries } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;
  return Response.json({ enquiries: await listEnquiries() });
}

export async function DELETE(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;
  try {
    const { id } = (await request.json()) as { id?: string };
    await deleteEnquiry(String(id ?? ""));
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not delete." }, { status: 400 });
  }
}
