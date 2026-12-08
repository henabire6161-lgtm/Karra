import type { Metadata } from "next";
import { getSiteContent } from "@/lib/storage";
import "./globals.css";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteContent();
  return {
    title: settings.metaTitle,
    description: settings.metaDescription,
    keywords: settings.keywords,
    openGraph: {
      title: settings.metaTitle,
      description: settings.ogDescription,
      type: "website",
      locale: "en_ET",
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { theme } = await getSiteContent();
  // "html:root" outranks the defaults in globals.css. Colours are validated as #rrggbb in lib/normalize.ts before they reach this point.
  const themeCss = `html:root{${Object.entries(theme)
    .map(([name, value]) => `--${name}:${value};`)
    .join("")}}`;

  return (
    <html lang="en">
      <head>
        <style id="karra-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
