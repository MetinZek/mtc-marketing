import type { Metadata } from "next";
import { contactDefaults, siteConfig } from "@/config/site";
import type { Seo } from "@/content/types";
import { defaultLocale, locales, ogLocale, type Locale } from "@/i18n/locales";
import { withLocale } from "@/i18n/paths";

const BASE = siteConfig.url.replace(/\/$/, "");

const absoluteUrl = (path: string, locale: Locale) => {
  const localized = withLocale(path, locale);
  return `${BASE}${localized === "/" ? "" : localized}`;
};

/**
 * The hreflang alternates of `path`: its address in each locale, plus
 * x-default, the English page (unprefixed), for visitors whose language is
 * none of them.
 */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((l) => [l, absoluteUrl(path, l)])),
    "x-default": absoluteUrl(path, defaultLocale),
  };
}

/** Search results show about 60 characters of a title, and a title under
 * 20 says too little about the page. */
const TITLE_MIN = 20;
const TITLE_MAX = 60;

/**
 * The first of `options` (fullest first) that fits a search result, 20 to
 * 60 characters; failing that, the first that isn't too long, else the
 * shortest. For titles the site builds itself, e.g. an article's title
 * with and without " | Journal".
 */
export function fitTitle(...options: [string, ...string[]]): string {
  const titles = options.map((option) => option.replace(/\s+/g, " ").trim());
  return (
    titles.find((t) => t.length >= TITLE_MIN && t.length <= TITLE_MAX) ??
    titles.find((t) => t.length <= TITLE_MAX) ??
    titles.reduce((shortest, t) => (t.length < shortest.length ? t : shortest))
  );
}

/** Search results show about 160 characters of a description. */
const DESCRIPTION_MAX = 160;

/**
 * `text` as a meta description: on one line and at most 160 characters.
 * A longer text ends after its last whole sentence that fits, when that
 * keeps most of it; otherwise after its last whole word, with an ellipsis.
 */
export function fitDescription(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;

  let sentenceEnd = 0;
  for (const match of clean.slice(0, max + 1).matchAll(/[.!?](?=\s)/g)) {
    if (match.index < max) sentenceEnd = match.index + 1;
  }
  if (sentenceEnd >= max * 0.6) return clean.slice(0, sentenceEnd);

  // One character is left for the ellipsis.
  const cut = clean[max - 1] === " " ? max - 1 : clean.lastIndexOf(" ", max - 1);
  const words = clean.slice(0, cut > 0 ? cut : max - 1).replace(/[\s,;:–—-]+$/, "");
  return `${words}…`;
}

/**
 * Build a Next.js Metadata object from optional CMS SEO fields, with
 * sensible fallbacks to the site defaults. Every page passes its own
 * canonical path (locale-independent, e.g. "/work") plus the active
 * locale — the locale prefix (or lack of one for English) and the
 * hreflang alternates (the three locales and x-default) are added here.
 * The description is fitted to what search results show (fitDescription);
 * the title is used as given.
 */
export function buildMetadata(input: {
  title?: string;
  description?: string;
  /** Absolute, locale-independent path, e.g. "/work/meridian". */
  path?: string;
  image?: string;
  seo?: Partial<Seo>;
  /** Force noindex regardless of CMS value (used for /admin, drafts). */
  noindex?: boolean;
  locale: Locale;
}): Metadata {
  const title = input.seo?.seoTitle ?? input.title ?? siteConfig.name;
  const description = fitDescription(
    input.seo?.metaDescription ?? input.description ?? siteConfig.description,
  );
  const path = input.path ?? "/";
  const canonical = absoluteUrl(path, input.locale);
  const image = input.seo?.ogImage ?? input.image ?? siteConfig.ogImage;
  const noindex = input.noindex ?? input.seo?.noindex ?? false;

  return {
    // absolute: bypass the root layout's "%s — MTC" template; callers of
    // buildMetadata pass the complete intended title.
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: languageAlternates(path),
    },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title,
      description,
      url: canonical,
      images: [{ url: image }],
      locale: ogLocale[input.locale],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/** The official logo artwork (public/brand/mtc-logo.png) and its size. */
const LOGO = { path: "/brand/mtc-logo.png", width: 1903, height: 545 };

/**
 * JSON-LD Organization block for the site root: the name, web address and
 * description, the official logo, and `sameAs`, the studio's social
 * profiles (`social`, from the CMS settings; the site's defaults without).
 */
export function organizationJsonLd(social: readonly { href: string }[] = contactDefaults.social) {
  const sameAs = [...new Set(social.map((link) => link.href).filter((href) => /^https:\/\//.test(href)))];
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: BASE,
    logo: {
      "@type": "ImageObject",
      url: `${BASE}${LOGO.path}`,
      width: LOGO.width,
      height: LOGO.height,
    },
    description: siteConfig.description,
    slogan: siteConfig.tagline,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/**
 * `value` as the text of a `<script type="application/ld+json">`: JSON with
 * every "<" escaped, so no string in it can close the script element.
 */
export function jsonLdScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
