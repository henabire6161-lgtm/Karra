import { saveEnquiry } from "@/lib/storage";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const recent = new Map<string, number[]>();

function field(data: Record<string, unknown>, key: string, max: number) {
  const value = data[key];
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const data = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!data) return Response.json({ error: "Invalid request." }, { status: 400 });

  // Bots fill the hidden "website" field; pretend success and drop it.
  if (field(data, "website", 200)) return Response.json({ ok: true });

  // Max 5 enquiries per 10 minutes from one address (per server instance).
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (times.length >= 5) return Response.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  recent.set(ip, [...times, now]);

  const enquiry = {
    name: field(data, "name", 100),
    company: field(data, "company", 120),
    email: field(data, "email", 254),
    phone: field(data, "phone", 30),
    interest: field(data, "interest", 120),
    message: field(data, "message", 2000),
  };

  if (!enquiry.name || !EMAIL.test(enquiry.email) || !enquiry.interest || enquiry.message.length < 10) {
    return Response.json({ error: "Please fill in your name, a valid email, the business area and a message of at least 10 characters." }, { status: 400 });
  }

  try {
    await saveEnquiry(enquiry);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[karra] Could not save enquiry", error);
    return Response.json({ error: "We could not send your message right now. Please email or call us instead." }, { status: 500 });
  }
}
