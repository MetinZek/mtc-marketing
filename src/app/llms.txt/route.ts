import { footerNav, siteConfig } from "@/config/site";
import { en } from "@/i18n/dictionaries/en";
import { cms } from "@/lib/cms";

/**
 * /llms.txt (llmstxt.org): the site in brief for AI assistants and their
 * crawlers, in Markdown: what MTC does, the services, every published
 * project and article with a one-line summary, and how to get in touch.
 * Built from the CMS like the sitemap, and refreshed with it after each
 * admin change (revalidateSite in src/lib/cms/admin.ts). English pages
 * only; the German and Swedish ones sit under /de and /sv.
 */
export const dynamic = "force-static";

export async function GET() {
  const base = siteConfig.url.replace(/\/$/, "");
  const [services, projects, posts, settings] = await Promise.all([
    cms.getServices(),
    cms.getProjects(),
    cms.getPosts({ status: "published" }),
    cms.getSiteSettings(),
  ]);
  const link = (label: string, path: string, note?: string) =>
    `- [${label}](${base}${path === "/" ? "/" : path})${note ? `: ${oneLine(note)}` : ""}`;
  const legal = footerNav.find((group) => group.titleKey === "legalHeading")?.items ?? [];

  const lines = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "The site is in English, German (/de) and Swedish (/sv); this file lists the English pages.",
    "",
    "## Pages",
    "",
    link("Home", "/", "who MTC is, selected projects, the services and what clients say"),
    link(en.nav.work, "/work", en.work.metaDescription),
    link(en.nav.journal, "/journal", en.journal.metaDescription),
    link(en.nav.faq, "/faq", en.faqPage.metaDescription),
    link(en.nav.contact, "/contact", `start a project. Email ${settings.email}, phone ${settings.phone}.`),
    "",
    ...(services.length > 0
      ? ["## Services", "", ...services.map((service) => link(service.title, "/#services", service.summary)), ""]
      : []),
    ...(projects.length > 0
      ? [
          "## Work",
          "",
          ...projects
            .filter((project) => !project.noindex)
            .map((project) =>
              link(project.title, `/work/${project.slug}`, `${project.category}, ${project.year}. ${project.description}`),
            ),
          "",
        ]
      : []),
    ...(posts.length > 0
      ? [
          "## Journal",
          "",
          ...posts
            .filter((post) => !post.noindex)
            .map((post) => link(post.title, `/journal/${post.slug}`, `${post.publishedAt}. ${post.excerpt}`)),
          "",
        ]
      : []),
    "## Optional",
    "",
    ...legal.map((item) => link(en.footer[item.key as keyof typeof en.footer] ?? item.key, item.href)),
    ...settings.social.map((profile) => `- [${profile.label}](${profile.href})`),
    "",
  ];

  return new Response(lines.join("\n"), {
    // Markdown, served as plain text so every browser shows it.
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

/** A CMS text on one line, for a list item. */
function oneLine(text: string) {
  return text.replace(/\s+/g, " ").trim();
}
