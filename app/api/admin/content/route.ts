import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getSiteContent, saveSiteContent } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;
  return Response.json({ content: await getSiteContent() });
}

export async function PUT(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;

  const text = await request.text();
  if (text.length > 1_000_000) return Response.json({ error: "Content is too large." }, { status: 413 });

  try {
    const { content } = JSON.parse(text) as { content?: unknown };
    const saved = await saveSiteContent(content);
    revalidatePath("/", "layout");
    return Response.json({ content: saved });
  } catch (error) {
    console.error("[karra] Save failed", error);
    return Response.json({ error: error instanceof Error ? error.message : "Could not save." }, { status: 500 });
  }
}
