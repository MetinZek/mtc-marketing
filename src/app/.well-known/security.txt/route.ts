import { siteConfig } from "@/config/site";
import { cms } from "@/lib/cms";

/**
 * /.well-known/security.txt (RFC 9116): where to report a security
 * problem with the site, the studio email. Its Expires date is half a
 * year after the file was made; the file is made again every month (and
 * on each deploy), so it never runs out.
 */
export const revalidate = 2592000; // 30 days, in seconds

const HALF_A_YEAR = 182 * 24 * 60 * 60 * 1000;

export async function GET() {
  const base = siteConfig.url.replace(/\/$/, "");
  const { email } = await cms.getSiteSettings();
  const lines = [
    `Contact: mailto:${email}`,
    `Expires: ${new Date(Date.now() + HALF_A_YEAR).toISOString()}`,
    "Preferred-Languages: en",
    `Canonical: ${base}/.well-known/security.txt`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
