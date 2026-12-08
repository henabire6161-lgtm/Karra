import { defaultContent, featureIcons, type SiteContent } from "@/lib/content";

/**
 * Cleans any incoming content (from storage or from the admin panel) against
 * the shape of `defaultContent`: unknown keys are dropped, missing keys fall
 * back to the defaults, and links, images and colours are checked so a typo
 * in the admin panel can never break the public site.
 */

const MAX_STRING = 6000;
const MAX_ITEMS = 60;
const HEX = /^#[0-9a-fA-F]{6}$/;

export function isSafeHref(value: string) {
  return /^(#[\w-]*|\/(?!\/)[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d\s()-]+)$/i.test(value);
}

export function isSafeImage(value: string) {
  return /^(\/(?!\/)[^\s]*|https:\/\/[^\s]+)$/i.test(value);
}

function cleanString(template: string, value: unknown, path: string[]): string {
  if (typeof value !== "string") return template;
  const text = value.slice(0, MAX_STRING);
  const key = path[path.length - 1];

  if (path[0] === "theme") {
    const hex = text.trim().toLowerCase();
    return HEX.test(hex) ? hex : template;
  }
  if (key === "href" || key === "ctaHref") {
    const href = text.trim();
    return href && isSafeHref(href) ? href : template;
  }
  if (key === "image" || key === "logoImage") {
    const src = text.trim();
    if (!src) return key === "logoImage" ? "" : template;
    return isSafeImage(src) ? src : template;
  }
  if (key === "icon") {
    return (featureIcons as readonly string[]).includes(text) ? text : template;
  }
  return text;
}

function walk(template: unknown, value: unknown, path: string[]): unknown {
  if (typeof template === "string") return cleanString(template, value, path);
  if (typeof template === "boolean") return typeof value === "boolean" ? value : template;
  if (typeof template === "number") return typeof value === "number" && Number.isFinite(value) ? value : template;

  if (Array.isArray(template)) {
    if (!Array.isArray(value)) return template;
    const itemTemplate = template[0];
    return value
      .slice(0, MAX_ITEMS)
      .filter((item) => (typeof itemTemplate === "string" ? typeof item === "string" : item && typeof item === "object"))
      .map((item) => walk(itemTemplate, item, path));
  }

  if (template && typeof template === "object") {
    const source = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
    const result: Record<string, unknown> = {};
    for (const [key, childTemplate] of Object.entries(template)) {
      result[key] = walk(childTemplate, source[key], [...path, key]);
    }
    return result;
  }

  return template;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function normalizeContent(input: unknown): SiteContent {
  const content = walk(defaultContent, input, []) as SiteContent;

  // Section anchors (#market, #property …) must be unique and URL friendly.
  const used = new Set<string>();
  content.solutions = content.solutions.map((solution, index) => {
    let id = slugify(solution.id || solution.shortName || solution.name) || `solution-${index + 1}`;
    while (used.has(id)) id = `${id}-${index + 1}`;
    used.add(id);
    return { ...solution, id };
  });

  return content;
}
