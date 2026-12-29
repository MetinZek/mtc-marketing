import type { MetadataRoute } from "next";
import { footerNav, siteConfig, studioPageEnabled } from "@/config/site";
import { locales } from "@/i18n/locales";
import { withLocale } from "@/i18n/paths";
import { cms } from "@/lib/cms";

/** The legal pages (privacy, terms, cookies, ...), as the footer links them. */
const legalPaths = footerNav.find((group) => group.titleKey === "legalHeading")?.items.map((item) => item.href) ?? [];

/**
 * Sitemap. Lists the routes that actually exist: the homepage, the
 * /work index and its per-project pages, /studio (while it is switched
 * on), the /journal index and its published article pages, /contact, and
 * the legal pages the footer links to — once per locale (English
 * unprefixed, /de and /sv prefixed). Slugs are locale-invariant so a
 * plain (non-overlay) CMS read is enough here.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");
  const now = new Date();
  const [projects, posts] = await Promise.all([
    cms.getProjects(),
    cms.getPosts({ status: "published" }),
  ]);

  const staticEntries: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/work", changeFrequency: "weekly", priority: 0.8 },
    ...(studioPageEnabled ? [{ path: "/studio", changeFrequency: "monthly" as const, priority: 0.7 }] : []),
    { path: "/journal", changeFrequency: "weekly", priority: 0.7 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.9 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.6 },
    ...legalPaths.map((path) => ({ path, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];

  const projectEntries = projects
    .filter((project) => !project.noindex)
    .map((project) => ({
      path: `/work/${project.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: now,
    }));

  const postEntries = posts
    .filter((post) => !post.noindex)
    .map((post) => ({
      path: `/journal/${post.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      lastModified: new Date(post.publishedAt),
    }));

  const all = [
    ...staticEntries.map((e) => ({ ...e, lastModified: now })),
    ...projectEntries,
    ...postEntries,
  ];

  return locales.flatMap((locale) =>
    all.map((entry) => ({
      url: `${base}${withLocale(entry.path, locale)}`,
      lastModified: entry.lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
  );
}
