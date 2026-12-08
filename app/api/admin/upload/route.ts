import { requireAdmin } from "@/lib/auth";
import { saveUpload } from "@/lib/storage";

export async function POST(request: Request) {
  const blocked = await requireAdmin(request);
  if (blocked) return blocked;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
    return Response.json({ item: await saveUpload(file) });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Upload failed." }, { status: 400 });
  }
}
