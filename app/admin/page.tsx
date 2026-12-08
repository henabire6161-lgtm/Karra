import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";
import { LoginForm } from "@/components/admin/login-form";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { getSiteContent, usingBlob } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin · Karra",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const content = await getSiteContent();

  if (!adminConfigured() || !(await isAdmin())) {
    return <LoginForm logoText={content.settings.logoText} configured={adminConfigured()} />;
  }

  return <AdminApp initialContent={content} storageMode={usingBlob() ? "blob" : "local"} />;
}
