# Karra admin panel

Open **/admin** on the website (for example `https://karra.vercel.app/admin`) and sign in with the admin password.

## What you can manage

| Area | What you can change |
| --- | --- |
| Logo & SEO | Logo text or logo image, browser tab title, Google description, keywords |
| Colours | All nine brand colours (with a reset to the original Karra palette) |
| Menu | Top menu links and the “Let’s talk” button |
| Hero, About, Team, Solutions, Why Karra, Digital platform, Approach, Contact, Footer | Every heading, paragraph, button, list and image on the page. Add, remove and reorder team members, division cards, services, reasons, steps and features |
| Enquiries | Messages sent through the website contact form. Reply by email, call, delete, or download all as a spreadsheet (CSV) |
| Images | Upload, reuse and delete images. Large photos are resized automatically before upload |
| History | The last 40 saved versions. Restore any of them with one click |

Changes go live as soon as you press **Save & publish** (or Ctrl/Cmd + S).

Heading tips: press Enter for a new line, and wrap words in `*stars*` to show them in the gold italic style.

## One-time setup on Vercel

1. **Connect a Blob store** – Vercel project “karra” → **Storage** → **Create** → **Blob** → choose **Public** access → connect it to the project (all environments). Vercel adds the connection settings automatically. Content, images and enquiries are stored here.
2. **Set the password** – **Settings → Environment Variables** → add `ADMIN_PASSWORD` with a strong password (12+ characters). Optional: add `ADMIN_SESSION_SECRET` (any long random text); changing it later signs everyone out.
3. **Redeploy** the project so the new variables take effect.

Until a Blob store is connected the public site keeps showing its built-in content, and the contact form cannot store messages.

## How it works (for developers)

- `lib/content.ts` – the content model and the default content.
- `lib/normalize.ts` – validates everything saved from the admin (safe links, image URLs, `#rrggbb` colours, missing fields fall back to defaults).
- `lib/storage.ts` – Vercel Blob storage. Each save writes a new immutable version (`content/v-*.json`), the newest is what the site shows. Without a connected store (no `BLOB_STORE_ID` or `BLOB_READ_WRITE_TOKEN`, e.g. local development) it uses the `.data/` folder instead.
- `lib/auth.ts` – password login with a signed, HTTP-only cookie (7 days). Admin API calls also require an `x-karra-admin` header.
- `app/page.tsx` – the homepage is cached and refreshed on every save (`revalidatePath`).
- `app/admin/page.tsx`, `components/admin/*` – the admin interface.
- `app/api/admin/*` – content, upload, media, history, enquiries, login and logout endpoints. `app/api/contact` receives the website form.

Local development: `ADMIN_PASSWORD=yourpassword npm run dev`, then open http://localhost:3000/admin.
