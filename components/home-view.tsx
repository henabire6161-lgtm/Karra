"use client";

import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  MapPin,
  Smartphone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import type { FormEvent, PointerEvent } from "react";
import { Brand } from "@/components/brand";
import { RichText } from "@/components/rich-text";
import { SiteHeader } from "@/components/site-header";
import { SolutionCard } from "@/components/solution-card";
import type { FeatureIcon, SiteContent } from "@/lib/content";

const featureIconMap: Record<FeatureIcon, typeof ClipboardCheck> = {
  "clipboard-check": ClipboardCheck,
  smartphone: Smartphone,
  "shield-check": ShieldCheck,
  "file-check": FileCheck2,
  "bar-chart": BarChart3,
  "map-pin": MapPin,
  users: Users,
  sparkles: Sparkles,
};

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

type FormState = { status: "idle" | "sending" | "sent" | "error"; message?: string };

export function HomeView({ content }: { content: SiteContent }) {
  const { settings, hero, about, who, team, solutionsSection, solutions, why, digital, approach, contact, footer } = content;
  const contactPeople = team.filter((person) => person.showInContact);

  const [nearbyId, setNearbyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const [formState, setFormState] = useState<FormState>({ status: "idle" });

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>(".reveal");
    document.documentElement.classList.add("reveal-ready");

    if (!("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return () => document.documentElement.classList.remove("reveal-ready");
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);

  function handleProximity(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    let closest: string | null = null;
    let closestRect: DOMRect | null = null;
    let shortest = Number.POSITIVE_INFINITY;

    for (const solution of solutions) {
      const card = cardRefs.current[solution.id];
      if (!card) continue;
      const rect = card.getBoundingClientRect();
      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      const distance = Math.hypot(dx, dy);
      if (distance < shortest) {
        shortest = distance;
        closest = solution.id;
        closestRect = rect;
      }
    }

    const nextNearby = shortest <= 154 ? closest : null;
    if (nextNearby && closestRect) {
      const x = Math.min(100, Math.max(0, ((event.clientX - closestRect.left) / closestRect.width) * 100));
      const y = Math.min(100, Math.max(0, ((event.clientY - closestRect.top) / closestRect.height) * 100));
      cardRefs.current[nextNearby]?.style.setProperty("--pointer-x", `${x}%`);
      cardRefs.current[nextNearby]?.style.setProperty("--pointer-y", `${y}%`);
    }
    setNearbyId((current) => (current === nextNearby ? current : nextNearby));
  }

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormState({ status: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");
      form.reset();
      setFormState({ status: "sent", message: contact.successMessage });
    } catch (error) {
      setFormState({ status: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    }
  }

  return (
    <>
      <SiteHeader nav={content.nav} logoText={settings.logoText} logoImage={settings.logoImage} />
      <main>
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div className="hero-image" aria-hidden="true">
            <Image src={hero.image} alt="" fill priority sizes="(max-width: 760px) 100vw, 58vw" />
          </div>
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-inner site-container">
            <p className="eyebrow hero-eyebrow">{hero.eyebrow}</p>
            <h1 id="hero-title"><RichText text={hero.title} /></h1>
            <p className="hero-copy">{hero.copy}</p>
            <div className="hero-actions">
              <a className="button button-gold" href={hero.primaryCta.href}>
                {hero.primaryCta.label} <ArrowUpRight size={18} strokeWidth={1.8} />
              </a>
              <a className="text-link text-link-light" href={hero.secondaryCta.href}>
                {hero.secondaryCta.label} <ArrowRight size={16} />
              </a>
            </div>
            <div className="hero-bottomline">
              {hero.keywords.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  {index > 0 && <i />}
                  <span>{word}</span>
                </Fragment>
              ))}
              <div className="hero-scroll"><span>{hero.scrollLabel}</span><ArrowDown size={15} /></div>
            </div>
          </div>
        </section>

        <section className="about-section section-pad" id="about" aria-labelledby="about-title">
          <div className="site-container">
            <div className="about-top reveal">
              <div className="section-intro">
                <p className="eyebrow">{about.eyebrow}</p>
                <h2 id="about-title"><RichText text={about.title} /></h2>
              </div>
              <div className="about-copy">
                <p className="lead-copy">{about.lead}</p>
                {about.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                <a className="text-link" href="#approach">{about.linkLabel} <ArrowRight size={16} /></a>
              </div>
            </div>
            <div className="about-ribbon reveal">
              <div className="about-ribbon-photo">
                <Image src={about.image} alt={about.imageAlt} fill sizes="(max-width: 760px) 100vw, 42vw" />
                <span className="photo-note"><MapPin size={14} /> {about.photoNote}</span>
              </div>
              <div className="about-ribbon-copy">
                <span className="ribbon-label">{about.ribbonLabel}</span>
                <h3><RichText text={about.ribbonTitle} /></h3>
                <p>{about.ribbonText}</p>
                <a href="#digital" className="round-link" aria-label="Explore our digital platform"><ArrowUpRight size={19} /></a>
              </div>
              <div className="about-pillars" aria-label="Our business divisions">
                {solutions.map((solution) => <a key={solution.id} href={`#${solution.id}`}>{solution.shortName}<ArrowUpRight size={14} /></a>)}
              </div>
            </div>
          </div>
        </section>

        <section className="who-section section-pad" id="who-we-are" aria-labelledby="who-title">
          <div className="site-container who-layout">
            <div className="who-heading reveal">
              <p className="eyebrow">{who.eyebrow}</p>
              <h2 id="who-title"><RichText text={who.title} /></h2>
              <p>{who.intro}</p>
              {who.stats.length > 0 && (
                <div className="experience-notes">
                  {who.stats.map((stat, index) => <div key={index}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
                </div>
              )}
            </div>
            <div className="team-list reveal">
              {team.map((person, index) => (
                <article className="team-member" key={`${person.name}-${index}`}>
                  <div className="team-member-heading">
                    <h3>{person.name}</h3>
                    <span>{person.role}</span>
                  </div>
                  <p className="team-experience">{person.experience}</p>
                  <p className="team-detail">{person.detail}</p>
                  <div className="team-contact">
                    {person.phone && <a href={telHref(person.phone)}>{person.phone}</a>}
                    {person.email && <a href={`mailto:${person.email}`}>{person.email}</a>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="solutions-section section-pad" id="solutions" aria-labelledby="solutions-title">
          <div className="site-container">
            <div className="section-heading reveal">
              <div>
                <p className="eyebrow">{solutionsSection.eyebrow}</p>
                <h2 id="solutions-title"><RichText text={solutionsSection.title} /></h2>
              </div>
              <p className="section-heading-copy">{solutionsSection.intro}</p>
            </div>
            <div className="solution-grid" onPointerMove={handleProximity} onPointerLeave={() => setNearbyId(null)}>
              {solutions.map((solution) => (
                <SolutionCard
                  key={solution.id}
                  solution={solution}
                  cardRef={(node) => { cardRefs.current[solution.id] = node; }}
                  active={nearbyId === solution.id || expandedId === solution.id}
                  expanded={expandedId === solution.id}
                  onFocus={() => setNearbyId(solution.id)}
                  onBlur={() => setNearbyId(null)}
                  onToggle={() => setExpandedId((current) => (current === solution.id ? null : solution.id))}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="why-section section-pad" aria-labelledby="why-title">
          <div className="site-container why-layout">
            <div className="why-heading reveal">
              <p className="eyebrow">{why.eyebrow}</p>
              <h2 id="why-title"><RichText text={why.title} /></h2>
              <p className="why-subtitle">{why.subtitle}</p>
              <a className="text-link" href="#contact">{why.linkLabel} <ArrowRight size={16} /></a>
            </div>
            <div className="reason-list reveal">
              {why.items.map((item, index) => (
                <article className="reason-row" key={`${item.title}-${index}`}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ChevronRight className="reason-arrow" size={17} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="digital-section section-pad" id="digital" aria-labelledby="digital-title">
          <div className="site-container">
            <div className="digital-heading reveal">
              <p className="eyebrow">{digital.eyebrow}</p>
              <h2 id="digital-title"><RichText text={digital.title} /></h2>
              <p className="digital-lead">{digital.lead}</p>
            </div>
            <div className="digital-layout reveal">
              <div className="digital-features">
                {digital.features.map((feature, index) => {
                  const Icon = featureIconMap[feature.icon] ?? ClipboardCheck;
                  return (
                    <div className="digital-feature" key={`${feature.title}-${index}`}>
                      <span className="feature-icon"><Icon size={19} /></span>
                      <div><h3>{feature.title}</h3><p>{feature.text}</p></div>
                    </div>
                  );
                })}
                <a className="text-link" href="#contact">{digital.ctaLabel} <ArrowRight size={16} /></a>
              </div>
              <div className="dashboard-frame">
                <div className="dashboard-window">
                  <div className="dashboard-topbar">
                    <div className="dashboard-brand"><span>{settings.logoText} <small>CLIENT SPACE</small></span></div>
                    <div className="dashboard-top-right"><span className="live-dot" /> Private client view <span className="avatar">{settings.logoText.charAt(0)}</span></div>
                  </div>
                  <div className="dashboard-body">
                    <aside className="dashboard-sidebar" aria-label="Illustrative dashboard navigation">
                      <span className="dash-nav active"><span className="dash-square" /> Overview</span>
                      <span className="dash-nav"><span className="dash-square" /> My services</span>
                      <span className="dash-nav"><span className="dash-square" /> Approvals</span>
                      <span className="dash-nav"><span className="dash-square" /> Reports</span>
                      <span className="dash-nav"><span className="dash-square" /> Documents</span>
                    </aside>
                    <div className="dashboard-content">
                      <div className="dashboard-greeting"><div><span className="dash-overline">CLIENT OVERVIEW</span><h3>Your work, at a glance.</h3></div><span className="dash-date">Illustrative preview</span></div>
                      <div className="dash-summary-grid">
                        <div className="dash-summary"><span>ACTIVE SERVICES</span><strong>In progress</strong><i><span /></i></div>
                        <div className="dash-summary"><span>ITEMS TO REVIEW</span><strong>Awaiting approval</strong><i><span /></i></div>
                        <div className="dash-summary"><span>LATEST UPDATE</span><strong>Report ready</strong><i><span /></i></div>
                      </div>
                      <div className="dash-list-head"><span>RECENT SERVICE UPDATES</span><span>View all <ArrowUpRight size={12} /></span></div>
                      <div className="dash-service-row"><span className="dash-service-icon green"><Check size={14} /></span><div><strong>Market activity</strong><small>Field update · Evidence attached</small></div><span className="dash-status complete">Verified</span></div>
                      <div className="dash-service-row"><span className="dash-service-icon gold"><ClipboardCheck size={14} /></span><div><strong>Property maintenance</strong><small>Estimate · Client review</small></div><span className="dash-status review">Review</span></div>
                      <div className="dash-service-row"><span className="dash-service-icon pale"><Sparkles size={14} /></span><div><strong>Agricultural linkage</strong><small>Programme update · Season report</small></div><span className="dash-status progress">In progress</span></div>
                      <div className="dash-preview-note">ILLUSTRATIVE PREVIEW · SAMPLE CONTENT, NOT COMPANY RESULTS</div>
                    </div>
                  </div>
                </div>
                <div className="dashboard-caption"><p>{digital.caption}</p><span className="caption-rule" /></div>
              </div>
            </div>
          </div>
        </section>

        <section className="approach-section section-pad" id="approach" aria-labelledby="approach-title">
          <div className="site-container">
            <div className="approach-heading reveal">
              <div><p className="eyebrow">{approach.eyebrow}</p><h2 id="approach-title"><RichText text={approach.title} /></h2></div>
              <p>{approach.intro}</p>
            </div>
            <div className="approach-track reveal">
              {approach.steps.map((step, index) => (
                <article className="approach-step" key={`${step.title}-${index}`}>
                  <span className="step-dot"><span /></span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  {index < approach.steps.length - 1 && <span className="step-connector" aria-hidden="true" />}
                </article>
              ))}
            </div>
            {approach.note && <div className="approach-note reveal"><span><Check size={15} /></span> {approach.note}</div>}
          </div>
        </section>

        <section className="contact-section section-pad" id="contact" aria-labelledby="contact-title">
          <div className="site-container contact-container">
            <div className="contact-intro reveal">
              <p className="eyebrow">{contact.eyebrow}</p>
              <h2 id="contact-title"><RichText text={contact.title} /></h2>
              <p>{contact.intro}</p>
              <div className="contact-divider" />
              {contactPeople.map((person, index) => (
                <div className="contact-person" key={`${person.name}-${index}`}>
                  <div>
                    <strong>{person.name}</strong>
                    <small>{person.role}</small>
                    {person.phone && <a href={telHref(person.phone)}>{person.phone}</a>}
                    {person.email && <a href={`mailto:${person.email}`}>{person.email}</a>}
                  </div>
                </div>
              ))}
            </div>
            <form
              className="contact-form reveal"
              onSubmit={handleContactSubmit}
              onChange={() => formState.status !== "sending" && formState.status !== "idle" && setFormState({ status: "idle" })}
            >
              <p className="form-intro">{contact.formIntro}</p>
              <div className="form-grid">
                <label><span>Name <b>*</b></span><input autoComplete="name" name="name" required maxLength={100} placeholder="Your name" /></label>
                <label><span>Company</span><input autoComplete="organization" name="company" maxLength={120} placeholder="Company or organisation" /></label>
                <label><span>Email <b>*</b></span><input type="email" autoComplete="email" name="email" required maxLength={254} placeholder="name@company.com" /></label>
                <label><span>Phone</span><input type="tel" autoComplete="tel" name="phone" maxLength={30} placeholder="+251 …" /></label>
                <label className="form-wide"><span>Business area <b>*</b></span><select name="interest" required defaultValue=""><option value="" disabled>Select a division</option>{contact.interestOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
                <label className="form-wide"><span>Message <b>*</b></span><textarea name="message" required minLength={10} maxLength={2000} rows={4} placeholder="What would you like to achieve?" /></label>
                <input className="form-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </div>
              <div className="form-submit-row">
                <button className="button button-gold" type="submit" disabled={formState.status === "sending"}>
                  {formState.status === "sending" ? "Sending…" : "Send an enquiry"} <ArrowUpRight size={18} />
                </button>
                <span>Fields marked * are required.</span>
              </div>
              {formState.message && (
                <p className={`form-status${formState.status === "error" ? " form-status-error" : ""}`} role="status">{formState.message}</p>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-container">
          <div className="footer-main">
            <div className="footer-brand-column">
              <Brand light text={settings.logoText} image={settings.logoImage} />
              <p>{footer.description}</p>
              <span className="footer-tagline">{footer.tagline}</span>
            </div>
            <div className="footer-column"><span className="footer-label">DIVISIONS</span>{solutions.map((solution) => <a key={solution.id} href={`#${solution.id}`}>{solution.name}<ArrowUpRight size={13} /></a>)}</div>
            <div className="footer-column"><span className="footer-label">EXPLORE</span>{content.nav.links.filter((link) => link.href !== "#home").map((link, index) => <a key={`${link.href}-${index}`} href={link.href}>{link.label}</a>)}</div>
            <div className="footer-column footer-contact-column">
              <span className="footer-label">CONTACT</span>
              {contactPeople.map((person, index) => (
                <Fragment key={`${person.name}-${index}`}>
                  {person.phone && <a href={telHref(person.phone)}>{person.phone}</a>}
                  {person.email && <a href={`mailto:${person.email}`}>{person.email}</a>}
                </Fragment>
              ))}
            </div>
          </div>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} {footer.copyrightName}</span><span>{footer.bottomLine}</span><a href="#home">Back to top ↑</a></div>
        </div>
      </footer>
    </>
  );
}
