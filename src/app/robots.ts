import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * robots.txt. No `host`: Next writes it as a "Host:" line, a directive
 * only Yandex ever read (and has since retired); other crawlers and
 * robots.txt checkers count it as an error. The canonical address is in
 * each page's canonical link instead.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteConfig.url.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
