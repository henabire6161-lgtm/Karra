"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import type { SiteContent } from "@/lib/content";

type SiteHeaderProps = {
  nav: SiteContent["nav"];
  logoText: string;
  logoImage?: string;
};

export function SiteHeader({ nav, logoText, logoImage }: SiteHeaderProps) {
  const links = nav.links;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 26);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <Brand light text={logoText} image={logoImage} />
        <nav id="main-navigation" className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          {links.map((link) => (
            <a key={`${link.href}-${link.label}`} href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          ))}
          <a className="nav-talk mobile-talk" href={nav.ctaHref} onClick={closeMenu}>
            {nav.ctaLabel} <ArrowUpRight size={16} strokeWidth={1.8} />
          </a>
        </nav>
        <a className="nav-talk desktop-talk" href={nav.ctaHref}>
          {nav.ctaLabel} <ArrowUpRight size={16} strokeWidth={1.8} />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
