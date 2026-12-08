"use client";

import {
  Briefcase,
  Compass,
  Download,
  ExternalLink,
  FileClock,
  Footprints,
  Image as ImageIcon,
  Inbox,
  Info,
  LayoutTemplate,
  Loader2,
  LogOut,
  Mail,
  Menu,
  MonitorSmartphone,
  Navigation,
  Palette,
  RotateCcw,
  Save,
  Settings2,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Card, Grid, Repeater, SelectField, StringListField, TextArea, TextField, TitleField, ToggleField, ColorField } from "@/components/admin/fields";
import { ImageField, MediaLibrary, adminFetch } from "@/components/admin/media";
import { defaultContent, featureIcons, type SiteContent } from "@/lib/content";
import type { StorageStatus } from "@/lib/storage";

type SectionId =
  | "brand" | "colours" | "navigation" | "hero" | "about" | "team" | "solutions" | "why" | "digital" | "approach" | "contact" | "footer"
  | "enquiries" | "media" | "history";

const contentSections: { id: SectionId; label: string; icon: typeof Info; description: string }[] = [
  { id: "brand", label: "Logo & SEO", icon: Settings2, description: "Logo, browser tab title and the text Google shows." },
  { id: "colours", label: "Colours", icon: Palette, description: "Brand colours used across the whole site." },
  { id: "navigation", label: "Menu", icon: Navigation, description: "Top menu links and the “Let’s talk” button." },
  { id: "hero", label: "Hero (top)", icon: LayoutTemplate, description: "The first full-screen section visitors see." },
  { id: "about", label: "About", icon: Info, description: "About Karra and the shared-standard ribbon." },
  { id: "team", label: "Team", icon: Users, description: "“Who we are” section and the leadership team." },
  { id: "solutions", label: "Solutions", icon: Briefcase, description: "The division cards: Market, Property, Agri Linkages." },
  { id: "why", label: "Why Karra", icon: Sparkles, description: "Reasons to work with Karra." },
  { id: "digital", label: "Digital platform", icon: MonitorSmartphone, description: "The digital advantage section." },
  { id: "approach", label: "Approach", icon: Compass, description: "The step-by-step way of working." },
  { id: "contact", label: "Contact", icon: Mail, description: "Contact section and enquiry form." },
  { id: "footer", label: "Footer", icon: Footprints, description: "Bottom of the page." },
];

const toolSections: { id: SectionId; label: string; icon: typeof Info; description: string }[] = [
  { id: "enquiries", label: "Enquiries", icon: Inbox, description: "Messages sent through the website contact form." },
  { id: "media", label: "Images", icon: ImageIcon, description: "All uploaded images." },
  { id: "history", label: "History", icon: FileClock, description: "Every saved version. Restore any of them." },
];

type Props = { initialContent: SiteContent; storage: StorageStatus };

export function AdminApp({ initialContent, storage }: Props) {
  const [content, setContent] = useState(initialContent);
  const [saved, setSaved] = useState(initialContent);
  const [section, setSection] = useState<SectionId>("hero");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const dirty = useMemo(() => JSON.stringify(content) !== JSON.stringify(saved), [content, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const result = await adminFetch<{ content: SiteContent }>("/api/admin/content", { method: "PUT", body: JSON.stringify({ content }) });
      setContent(result.content);
      setSaved(result.content);
      setToast({ kind: "ok", text: "Saved. The website is updated." });
    } catch (error) {
      setToast({ kind: "error", text: error instanceof Error ? error.message : "Could not save." });
    } finally {
      setSaving(false);
    }
  }, [content]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (dirty && !saving) void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, saving, save]);

  async function logout() {
    if (dirty && !window.confirm("You have unsaved changes. Sign out anyway?")) return;
    await adminFetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
  }

  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => setContent((current) => ({ ...current, [key]: value }));
  const patch = <K extends keyof SiteContent>(key: K, value: Partial<SiteContent[K]>) =>
    setContent((current) => ({ ...current, [key]: { ...(current[key] as object), ...value } }));

  const meta = [...contentSections, ...toolSections].find((item) => item.id === section)!;

  const nav = (items: typeof contentSections) =>
    items.map((item) => {
      const Icon = item.icon;
      const active = item.id === section;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => { setSection(item.id); setMenuOpen(false); window.scrollTo({ top: 0 }); }}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13.5px] transition ${active ? "bg-white/12 font-semibold text-white" : "text-white/70 hover:bg-white/6 hover:text-white"}`}
        >
          <Icon size={16} className={active ? "text-[#f4b223]" : ""} /> {item.label}
        </button>
      );
    });

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17241f]">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#0b3b30] transition-transform lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div>
            <span className="block text-[15px] font-bold tracking-[0.22em] text-white">{content.settings.logoText || "KARRA"}</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f4b223]">Admin panel</span>
          </div>
          <button type="button" className="rounded p-1 text-white/70 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <div className="space-y-0.5">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Website content</p>
            {nav(contentSections)}
          </div>
          <div className="space-y-0.5">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Manage</p>
            {nav(toolSections)}
          </div>
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-white/70 hover:bg-white/6 hover:text-white"><ExternalLink size={15} /> View website</a>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-white/70 hover:bg-white/6 hover:text-white"><LogOut size={15} /> Sign out</button>
        </div>
      </aside>
      {menuOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMenuOpen(false)} />}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[#e3e9e6] bg-white/90 px-4 backdrop-blur md:px-8">
          <button type="button" className="rounded-md p-1.5 text-[#0b3b30] lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[17px] font-bold text-[#0b3b30]">{meta.label}</h1>
            <p className="hidden truncate text-[12px] text-[#6b7a73] sm:block">{meta.description}</p>
          </div>
          {dirty && (
            <>
              <span className="hidden items-center gap-1.5 text-[12px] font-medium text-[#b7791f] md:inline-flex"><span className="h-2 w-2 rounded-full bg-[#f4b223]" /> Unsaved changes</span>
              <button type="button" onClick={() => window.confirm("Discard all unsaved changes?") && setContent(saved)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#56655f] hover:bg-[#edf5f0]">
                <RotateCcw size={15} /> <span className="hidden sm:inline">Discard</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={save}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#f4b223] px-4 py-2 text-[13px] font-bold text-[#082d25] shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-[#e6ebe8] disabled:text-[#8a968f]"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {saving ? "Saving…" : dirty ? "Save & publish" : "Saved"}
          </button>
        </header>

        {storage.mode === "local" && (
          <div className="mx-4 mt-4 rounded-xl border border-[#f4b223]/50 bg-[#fff8e6] px-4 py-3 text-[12.5px] leading-relaxed text-[#6b5313] md:mx-8">
            <strong>Local mode:</strong> changes are saved to this computer only. On Vercel, connect a Blob store to the project so edits are saved online.
          </div>
        )}
        {storage.mode === "missing" && (
          <div className="mx-4 mt-4 space-y-1 rounded-xl border border-[#e2533a]/40 bg-[#fdecea] px-4 py-3 text-[12.5px] leading-relaxed text-[#8a2a1a] md:mx-8">
            <p><strong>Storage is not connected to this deployment, so saving and uploads will fail.</strong></p>
            <p>In Vercel: Storage → your Blob store → Projects → connect <strong>karra</strong> with Production and Preview ticked. Then Deployments → ⋯ on the latest → Redeploy.</p>
            <p className="text-[11.5px] opacity-80">
              This deployment: {storage.environment}{storage.commit && ` · commit ${storage.commit}`} · storage settings found: {storage.found.length ? storage.found.join(", ") : "none"}
            </p>
          </div>
        )}

        <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 md:px-8">
          {section === "brand" && (
            <>
              <Card title="Logo" description="Use text, or upload a logo image (a PNG with a transparent background works best). The logo sits on a dark green background.">
                <TextField label="Logo text" value={content.settings.logoText} onChange={(logoText) => patch("settings", { logoText })} hint="Also used for the image’s description and the client dashboard preview." />
                <ImageField label="Logo image (optional)" allowEmpty value={content.settings.logoImage} onChange={(logoImage) => patch("settings", { logoImage })} hint="Leave empty to show the logo text." />
              </Card>
              <Card title="Search engines & sharing" description="What appears in the browser tab, on Google and when the link is shared.">
                <TextField label="Page title" value={content.settings.metaTitle} onChange={(metaTitle) => patch("settings", { metaTitle })} />
                <TextArea label="Description" value={content.settings.metaDescription} onChange={(metaDescription) => patch("settings", { metaDescription })} hint={`${content.settings.metaDescription.length} characters · about 150–160 is ideal.`} />
                <TextArea label="Description when shared on social media" value={content.settings.ogDescription} onChange={(ogDescription) => patch("settings", { ogDescription })} />
                <StringListField label="Keywords" values={content.settings.keywords} onChange={(keywords) => patch("settings", { keywords })} addLabel="Add keyword" />
              </Card>
            </>
          )}

          {section === "colours" && (
            <Card title="Brand colours" description="Changes apply to the whole website after you save. Keep enough contrast between the dark green and text colours so the site stays easy to read.">
              <div className="flex overflow-hidden rounded-xl border border-[#e3e9e6]">
                {Object.entries(content.theme).map(([name, colour]) => <span key={name} title={name} className="h-10 flex-1" style={{ background: /^#[0-9a-f]{6}$/i.test(colour) ? colour : "#fff" }} />)}
              </div>
              <Grid>
                <ColorField label="Deep green (main)" value={content.theme.deep} onChange={(deep) => patch("theme", { deep })} hint="Header, dark sections, headings." />
                <ColorField label="Darkest green" value={content.theme.deepest} onChange={(deepest) => patch("theme", { deepest })} hint="Footer and deepest backgrounds." />
                <ColorField label="Gold (accent)" value={content.theme.gold} onChange={(gold) => patch("theme", { gold })} hint="Buttons, highlights, italic headings." />
                <ColorField label="Mid green" value={content.theme.green} onChange={(green) => patch("theme", { green })} />
                <ColorField label="Bright green" value={content.theme.bright} onChange={(bright) => patch("theme", { bright })} />
                <ColorField label="Mint (light backgrounds)" value={content.theme.mint} onChange={(mint) => patch("theme", { mint })} />
                <ColorField label="Body text" value={content.theme.charcoal} onChange={(charcoal) => patch("theme", { charcoal })} />
                <ColorField label="Muted text" value={content.theme.grey} onChange={(grey) => patch("theme", { grey })} />
                <ColorField label="Page background" value={content.theme.paper} onChange={(paper) => patch("theme", { paper })} />
              </Grid>
              <button type="button" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#147a5c] hover:underline" onClick={() => set("theme", defaultContent.theme)}>
                <RotateCcw size={14} /> Reset to original Karra colours
              </button>
            </Card>
          )}

          {section === "navigation" && (
            <>
              <Card title="Menu links" description="Links starting with # jump to a section of the page: #home, #about, #who-we-are, #solutions, #digital, #approach, #contact. You can also link to another website (https://…).">
                <Repeater
                  items={content.nav.links}
                  onChange={(links) => patch("nav", { links })}
                  newItem={() => ({ label: "New link", href: "#home" })}
                  itemTitle={(link) => `${link.label} → ${link.href}`}
                  addLabel="Add menu link"
                >
                  {(link, update) => (
                    <Grid>
                      <TextField label="Label" value={link.label} onChange={(label) => update({ label })} />
                      <TextField label="Link" value={link.href} onChange={(href) => update({ href })} />
                    </Grid>
                  )}
                </Repeater>
              </Card>
              <Card title="Button on the right">
                <Grid>
                  <TextField label="Button text" value={content.nav.ctaLabel} onChange={(ctaLabel) => patch("nav", { ctaLabel })} />
                  <TextField label="Button link" value={content.nav.ctaHref} onChange={(ctaHref) => patch("nav", { ctaHref })} />
                </Grid>
              </Card>
            </>
          )}

          {section === "hero" && (
            <>
              <Card title="Text">
                <TextField label="Small line above the heading" value={content.hero.eyebrow} onChange={(eyebrow) => patch("hero", { eyebrow })} />
                <TitleField label="Main heading" value={content.hero.title} onChange={(title) => patch("hero", { title })} />
                <TextArea label="Introduction" value={content.hero.copy} onChange={(copy) => patch("hero", { copy })} />
              </Card>
              <Card title="Background image">
                <ImageField label="Hero image" value={content.hero.image} onChange={(image) => patch("hero", { image })} hint="Wide landscape photo, at least 1600px wide." />
              </Card>
              <Card title="Buttons">
                <Grid>
                  <TextField label="Gold button text" value={content.hero.primaryCta.label} onChange={(label) => patch("hero", { primaryCta: { ...content.hero.primaryCta, label } })} />
                  <TextField label="Gold button link" value={content.hero.primaryCta.href} onChange={(href) => patch("hero", { primaryCta: { ...content.hero.primaryCta, href } })} />
                  <TextField label="Second link text" value={content.hero.secondaryCta.label} onChange={(label) => patch("hero", { secondaryCta: { ...content.hero.secondaryCta, label } })} />
                  <TextField label="Second link" value={content.hero.secondaryCta.href} onChange={(href) => patch("hero", { secondaryCta: { ...content.hero.secondaryCta, href } })} />
                </Grid>
              </Card>
              <Card title="Bottom line">
                <StringListField label="Keywords along the bottom" values={content.hero.keywords} onChange={(keywords) => patch("hero", { keywords })} addLabel="Add keyword" />
                <TextField label="Scroll hint" value={content.hero.scrollLabel} onChange={(scrollLabel) => patch("hero", { scrollLabel })} />
              </Card>
            </>
          )}

          {section === "about" && (
            <>
              <Card title="About text">
                <TextField label="Small label" value={content.about.eyebrow} onChange={(eyebrow) => patch("about", { eyebrow })} />
                <TitleField value={content.about.title} onChange={(title) => patch("about", { title })} />
                <TextArea label="Lead sentence" value={content.about.lead} onChange={(lead) => patch("about", { lead })} rows={2} />
                <StringListField label="Paragraphs" multiline values={content.about.paragraphs} onChange={(paragraphs) => patch("about", { paragraphs })} addLabel="Add paragraph" />
                <TextField label="Link text (goes to Approach)" value={content.about.linkLabel} onChange={(linkLabel) => patch("about", { linkLabel })} />
              </Card>
              <Card title="Photo ribbon">
                <ImageField label="Photo" value={content.about.image} onChange={(image) => patch("about", { image })} />
                <TextField label="Photo description (for screen readers and Google)" value={content.about.imageAlt} onChange={(imageAlt) => patch("about", { imageAlt })} />
                <TextField label="Note on the photo" value={content.about.photoNote} onChange={(photoNote) => patch("about", { photoNote })} />
                <TextField label="Ribbon label" value={content.about.ribbonLabel} onChange={(ribbonLabel) => patch("about", { ribbonLabel })} />
                <TitleField label="Ribbon heading" value={content.about.ribbonTitle} onChange={(ribbonTitle) => patch("about", { ribbonTitle })} />
                <TextArea label="Ribbon text" value={content.about.ribbonText} onChange={(ribbonText) => patch("about", { ribbonText })} />
              </Card>
            </>
          )}

          {section === "team" && (
            <>
              <Card title="Section text">
                <TextField label="Small label" value={content.who.eyebrow} onChange={(eyebrow) => patch("who", { eyebrow })} />
                <TitleField value={content.who.title} onChange={(title) => patch("who", { title })} />
                <TextArea label="Introduction" value={content.who.intro} onChange={(intro) => patch("who", { intro })} />
              </Card>
              <Card title="Highlight numbers">
                <Repeater items={content.who.stats} onChange={(stats) => patch("who", { stats })} newItem={() => ({ value: "5+ years", label: "Describe the experience" })} itemTitle={(stat) => `${stat.value} · ${stat.label}`} addLabel="Add number">
                  {(stat, update) => (
                    <Grid>
                      <TextField label="Number" value={stat.value} onChange={(value) => update({ value })} />
                      <TextField label="Label" value={stat.label} onChange={(label) => update({ label })} />
                    </Grid>
                  )}
                </Repeater>
              </Card>
              <Card title="Team members" description="Tick “Show in contact section” to list someone in the Contact section and footer.">
                <Repeater
                  items={content.team}
                  onChange={(team) => set("team", team)}
                  newItem={() => ({ name: "New team member", role: "", experience: "", detail: "", phone: "", email: "", showInContact: false })}
                  itemTitle={(person) => `${person.name}${person.role ? ` — ${person.role}` : ""}`}
                  addLabel="Add team member"
                >
                  {(person, update) => (
                    <>
                      <Grid>
                        <TextField label="Name" value={person.name} onChange={(name) => update({ name })} />
                        <TextField label="Role" value={person.role} onChange={(role) => update({ role })} />
                      </Grid>
                      <TextField label="Experience (one line)" value={person.experience} onChange={(experience) => update({ experience })} />
                      <TextArea label="Biography" value={person.detail} onChange={(detail) => update({ detail })} rows={4} />
                      <Grid>
                        <TextField label="Phone" value={person.phone} onChange={(phone) => update({ phone })} />
                        <TextField label="Email" value={person.email} onChange={(email) => update({ email })} />
                      </Grid>
                      <ToggleField label="Show in contact section" value={person.showInContact} onChange={(showInContact) => update({ showInContact })} />
                    </>
                  )}
                </Repeater>
              </Card>
            </>
          )}

          {section === "solutions" && (
            <>
              <Card title="Section text">
                <TextField label="Small label" value={content.solutionsSection.eyebrow} onChange={(eyebrow) => patch("solutionsSection", { eyebrow })} />
                <TitleField value={content.solutionsSection.title} onChange={(title) => patch("solutionsSection", { title })} />
                <TextArea label="Introduction" value={content.solutionsSection.intro} onChange={(intro) => patch("solutionsSection", { intro })} />
              </Card>
              <Card title="Division cards">
                <Repeater
                  items={content.solutions}
                  minItems={1}
                  onChange={(solutions) => set("solutions", solutions)}
                  newItem={() => ({ id: `division-${content.solutions.length + 1}`, name: "New division", shortName: "New", kicker: "", description: "", image: "/images/market-solutions.png", imageAlt: "", services: ["First service"], footprint: "" })}
                  itemTitle={(solution) => solution.name}
                  addLabel="Add division"
                >
                  {(solution, update) => (
                    <>
                      <Grid>
                        <TextField label="Name" value={solution.name} onChange={(name) => update({ name })} />
                        <TextField label="Short name" value={solution.shortName} onChange={(shortName) => update({ shortName })} hint="Used in the About ribbon." />
                        <TextField label="Small line at the top of the card" value={solution.kicker} onChange={(kicker) => update({ kicker })} />
                        <TextField label="Page anchor" value={solution.id} onChange={(id) => update({ id })} hint={`Link to this card with #${solution.id}`} />
                      </Grid>
                      <TextArea label="Summary" value={solution.description} onChange={(description) => update({ description })} />
                      <ImageField label="Card image" value={solution.image} onChange={(image) => update({ image })} />
                      <TextField label="Image description" value={solution.imageAlt} onChange={(imageAlt) => update({ imageAlt })} />
                      <StringListField label="Services (“What we do”)" values={solution.services} onChange={(services) => update({ services })} addLabel="Add service" />
                      <TextField label="Footprint line" value={solution.footprint} onChange={(footprint) => update({ footprint })} />
                    </>
                  )}
                </Repeater>
              </Card>
            </>
          )}

          {section === "why" && (
            <>
              <Card title="Section text">
                <TextField label="Small label" value={content.why.eyebrow} onChange={(eyebrow) => patch("why", { eyebrow })} />
                <TitleField value={content.why.title} onChange={(title) => patch("why", { title })} />
                <TextArea label="Subtitle" value={content.why.subtitle} onChange={(subtitle) => patch("why", { subtitle })} />
                <TextField label="Link text" value={content.why.linkLabel} onChange={(linkLabel) => patch("why", { linkLabel })} />
              </Card>
              <Card title="Reasons">
                <Repeater items={content.why.items} onChange={(items) => patch("why", { items })} newItem={() => ({ title: "New reason", text: "" })} itemTitle={(item) => item.title} addLabel="Add reason">
                  {(item, update) => (
                    <>
                      <TextField label="Title" value={item.title} onChange={(title) => update({ title })} />
                      <TextArea label="Text" value={item.text} onChange={(text) => update({ text })} />
                    </>
                  )}
                </Repeater>
              </Card>
            </>
          )}

          {section === "digital" && (
            <>
              <Card title="Section text">
                <TextField label="Small label" value={content.digital.eyebrow} onChange={(eyebrow) => patch("digital", { eyebrow })} />
                <TitleField value={content.digital.title} onChange={(title) => patch("digital", { title })} />
                <TextArea label="Introduction" value={content.digital.lead} onChange={(lead) => patch("digital", { lead })} />
                <Grid>
                  <TextField label="Link text" value={content.digital.ctaLabel} onChange={(ctaLabel) => patch("digital", { ctaLabel })} />
                  <TextField label="Caption under the dashboard" value={content.digital.caption} onChange={(caption) => patch("digital", { caption })} />
                </Grid>
              </Card>
              <Card title="Features">
                <Repeater items={content.digital.features} onChange={(features) => patch("digital", { features })} newItem={() => ({ icon: "sparkles" as const, title: "New feature", text: "" })} itemTitle={(feature) => feature.title} addLabel="Add feature">
                  {(feature, update) => (
                    <>
                      <Grid>
                        <TextField label="Title" value={feature.title} onChange={(title) => update({ title })} />
                        <SelectField
                          label="Icon"
                          value={feature.icon}
                          onChange={(icon) => update({ icon: icon as (typeof featureIcons)[number] })}
                          options={featureIcons.map((icon) => ({ value: icon, label: icon.replace("-", " ") }))}
                        />
                      </Grid>
                      <TextArea label="Text" value={feature.text} onChange={(text) => update({ text })} rows={2} />
                    </>
                  )}
                </Repeater>
              </Card>
            </>
          )}

          {section === "approach" && (
            <>
              <Card title="Section text">
                <TextField label="Small label" value={content.approach.eyebrow} onChange={(eyebrow) => patch("approach", { eyebrow })} />
                <TitleField value={content.approach.title} onChange={(title) => patch("approach", { title })} />
                <TextArea label="Introduction" value={content.approach.intro} onChange={(intro) => patch("approach", { intro })} />
                <TextArea label="Note under the steps" value={content.approach.note} onChange={(note) => patch("approach", { note })} rows={2} hint="Leave empty to hide it." />
              </Card>
              <Card title="Steps" description="Five steps fit best on one row.">
                <Repeater items={content.approach.steps} onChange={(steps) => patch("approach", { steps })} newItem={() => ({ title: "New step", text: "" })} itemTitle={(step) => step.title} addLabel="Add step">
                  {(step, update) => (
                    <>
                      <TextField label="Title" value={step.title} onChange={(title) => update({ title })} />
                      <TextArea label="Text" value={step.text} onChange={(text) => update({ text })} rows={2} />
                    </>
                  )}
                </Repeater>
              </Card>
            </>
          )}

          {section === "contact" && (
            <>
              <Card title="Section text" description="The people listed here come from the Team section (tick “Show in contact section”).">
                <TextField label="Small label" value={content.contact.eyebrow} onChange={(eyebrow) => patch("contact", { eyebrow })} />
                <TitleField value={content.contact.title} onChange={(title) => patch("contact", { title })} />
                <TextArea label="Introduction" value={content.contact.intro} onChange={(intro) => patch("contact", { intro })} />
              </Card>
              <Card title="Enquiry form" description="Messages sent through the form appear under Enquiries in this panel.">
                <TextField label="Line above the form" value={content.contact.formIntro} onChange={(formIntro) => patch("contact", { formIntro })} />
                <StringListField label="“Business area” options" values={content.contact.interestOptions} onChange={(interestOptions) => patch("contact", { interestOptions })} addLabel="Add option" />
                <TextArea label="Message after sending" value={content.contact.successMessage} onChange={(successMessage) => patch("contact", { successMessage })} rows={2} />
              </Card>
            </>
          )}

          {section === "footer" && (
            <Card title="Footer" description="Division, menu and contact links in the footer update automatically from the other sections.">
              <TextArea label="Short description" value={content.footer.description} onChange={(description) => patch("footer", { description })} rows={2} />
              <TextField label="Tagline" value={content.footer.tagline} onChange={(tagline) => patch("footer", { tagline })} />
              <Grid>
                <TextField label="Company name in ©" value={content.footer.copyrightName} onChange={(copyrightName) => patch("footer", { copyrightName })} />
                <TextField label="Bottom line" value={content.footer.bottomLine} onChange={(bottomLine) => patch("footer", { bottomLine })} />
              </Grid>
            </Card>
          )}

          {section === "enquiries" && <EnquiriesPanel />}
          {section === "media" && <MediaLibrary />}
          {section === "history" && (
            <HistoryPanel
              dirty={dirty}
              onRestored={(restored) => {
                setContent(restored);
                setSaved(restored);
                setToast({ kind: "ok", text: "Version restored and published." });
              }}
            />
          )}
        </main>
      </div>

      {toast && (
        <div role="status" className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-xl px-5 py-3 text-[13px] font-semibold shadow-xl ${toast.kind === "ok" ? "bg-[#0b3b30] text-white" : "bg-[#e2533a] text-white"}`}>
          {toast.text}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- panels */

type Enquiry = { id: string; receivedAt: string; name: string; company: string; email: string; phone: string; interest: string; message: string };

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-[#c9d4ce] bg-white p-10 text-center text-[13px] text-[#6b7a73]">{children}</div>;
}

function EnquiriesPanel() {
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch<{ enquiries: Enquiry[] }>("/api/admin/enquiries")
      .then(({ enquiries }) => setEnquiries(enquiries))
      .catch((err) => { setError(err.message); setEnquiries([]); });
  }, []);

  async function remove(enquiry: Enquiry) {
    if (!window.confirm(`Delete the message from ${enquiry.name}?`)) return;
    try {
      await adminFetch("/api/admin/enquiries", { method: "DELETE", body: JSON.stringify({ id: enquiry.id }) });
      setEnquiries((current) => (current ?? []).filter((item) => item.id !== enquiry.id));
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  function exportCsv() {
    const columns: (keyof Enquiry)[] = ["receivedAt", "name", "company", "email", "phone", "interest", "message"];
    const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const csv = [columns.join(","), ...(enquiries ?? []).map((row) => columns.map((column) => escape(String(row[column] ?? ""))).join(","))].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
    link.download = `karra-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  }

  if (enquiries === null) return <p className="flex items-center gap-2 text-[13px] text-[#6b7a73]"><Loader2 size={15} className="animate-spin" /> Loading enquiries…</p>;

  return (
    <div className="space-y-4">
      {error && <p className="text-[13px] text-[#e2533a]">{error}</p>}
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-[#56655f]">{enquiries.length} {enquiries.length === 1 ? "message" : "messages"}, newest first</p>
        {enquiries.length > 0 && (
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6ddd9] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0b3b30] hover:bg-[#edf5f0]">
            <Download size={14} /> Download as spreadsheet (CSV)
          </button>
        )}
      </div>
      {enquiries.length === 0 ? (
        <Empty>No messages yet. When someone sends the contact form on the website, it appears here.</Empty>
      ) : (
        enquiries.map((enquiry) => (
          <article key={enquiry.id} className="rounded-2xl border border-[#e3e9e6] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-bold text-[#0b3b30]">{enquiry.name}{enquiry.company && <span className="font-normal text-[#56655f]"> · {enquiry.company}</span>}</h3>
                <p className="mt-0.5 text-[12px] text-[#6b7a73]">{formatDate(enquiry.receivedAt)}</p>
              </div>
              <span className="rounded-full bg-[#edf5f0] px-3 py-1 text-[11px] font-semibold text-[#147a5c]">{enquiry.interest}</span>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[14px] leading-relaxed text-[#17241f]">{enquiry.message}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#edf1ef] pt-4 text-[13px]">
              <a href={`mailto:${enquiry.email}?subject=${encodeURIComponent("Re: your enquiry to Karra")}`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b3b30] px-3 py-1.5 font-semibold text-white hover:bg-[#147a5c]"><Mail size={14} /> Reply to {enquiry.email}</a>
              {enquiry.phone && <a href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`} className="rounded-lg border border-[#d6ddd9] px-3 py-1.5 font-semibold text-[#0b3b30] hover:bg-[#edf5f0]">Call {enquiry.phone}</a>}
              <button type="button" onClick={() => remove(enquiry)} className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold text-[#e2533a] hover:bg-[#fdecea]"><Trash2 size={14} /> Delete</button>
            </div>
          </article>
        ))
      )}
    </div>
  );
}

function HistoryPanel({ dirty, onRestored }: { dirty: boolean; onRestored: (content: SiteContent) => void }) {
  const [versions, setVersions] = useState<{ id: string; savedAt: string }[] | null>(null);
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    adminFetch<{ versions: { id: string; savedAt: string }[] }>("/api/admin/history")
      .then(({ versions }) => setVersions(versions))
      .catch(() => setVersions([]));
  }, []);
  useEffect(load, [load]);

  async function restore(id: string) {
    const warning = dirty ? "You have unsaved changes that will be lost. " : "";
    if (!window.confirm(`${warning}Restore this version and publish it now?`)) return;
    setBusy(id);
    try {
      const { content } = await adminFetch<{ content: SiteContent }>("/api/admin/history", { method: "POST", body: JSON.stringify({ id }) });
      onRestored(content);
      load();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Could not restore.");
    } finally {
      setBusy("");
    }
  }

  if (versions === null) return <p className="flex items-center gap-2 text-[13px] text-[#6b7a73]"><Loader2 size={15} className="animate-spin" /> Loading history…</p>;
  if (versions.length === 0) return <Empty>Nothing saved yet. The site is showing its original content. Every time you save, a version is kept here.</Empty>;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e3e9e6] bg-white">
      {versions.map((version, index) => (
        <div key={version.id} className="flex items-center gap-4 border-b border-[#edf1ef] px-5 py-3.5 last:border-0">
          <FileClock size={17} className="text-[#22a86b]" />
          <div className="flex-1">
            <p className="text-[14px] font-semibold text-[#17241f]">{formatDate(version.savedAt)}</p>
            {index === 0 && <p className="text-[12px] text-[#147a5c]">Live on the website now</p>}
          </div>
          {index > 0 && (
            <button type="button" disabled={Boolean(busy)} onClick={() => restore(version.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6ddd9] px-3 py-1.5 text-[12px] font-semibold text-[#0b3b30] hover:bg-[#edf5f0] disabled:opacity-50">
              {busy === version.id ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />} Restore
            </button>
          )}
        </div>
      ))}
      <p className="bg-[#fbfcfb] px-5 py-3 text-[12px] text-[#6b7a73]">The last 40 versions are kept.</p>
    </div>
  );
}
