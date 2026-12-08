import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getVersionContent, listContentVersions, saveSiteContent } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;
  const versions = await listContentVersions();
  return Response.json({ versions: versions.map(({ id, savedAt }) => ({ id, savedAt })) });
}

/** Restore an earlier version by saving it again as the newest version. */
export async function POST(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;
  const { id } = (await request.json().catch(() => ({}))) as { id?: string };
  const content = id ? await getVersionContent(id) : null;
  if (!content) return Response.json({ error: "That version no longer exists." }, { status: 404 });
  const saved = await saveSiteContent(content);
  revalidatePath("/", "layout");
  return Response.json({ content: saved });
}
