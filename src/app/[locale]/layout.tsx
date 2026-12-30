import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { getDictionary } from "@/i18n/get-dictionary";
import { hasLocale, locales, ogLocale, type Locale } from "@/i18n/locales";
import { inter } from "@/i18n/font";
import { withLocale } from "@/i18n/paths";
import { siteConfig } from "@/config/site";
import { MotionBoot } from "@/components/motion/MotionBoot";
import { cms } from "@/lib/cms";
import { jsonLdScript, languageAlternates, organizationJsonLd } from "@/lib/seo";
import "../globals.css";

/**
 * Root layout for the public marketing site, branched from src/app/admin
 * (its own independent root layout — see src/app/admin/layout.tsx) so
 * each can have its own <html lang>. English is unprefixed in the
 * browser but lives at the "en" segment internally (src/proxy.ts
 * rewrites unprefixed requests there), so this layout — and every route
 * beneath it — always receives a real locale value.
 */
export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

async function resolveLocale(): Promise<Locale> {
  const raw = await rootLocale();
  if (!raw || !hasLocale(raw)) notFound();
  return raw;
}

export async function generateMetadata(): Promise<Metadata> {
  const [locale, dict] = await Promise.all([resolveLocale(), getDictionary()]);
  const canonical = withLocale("/", locale);
  const title = `${siteConfig.name} | ${dict.meta.titleSuffix}`;

  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: `%s | ${siteConfig.name}` },
    description: dict.meta.description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.legalName }],
    creator: siteConfig.legalName,
    publisher: siteConfig.legalName,
    alternates: {
      canonical,
      languages: languageAlternates("/"),
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title,
      description: dict.meta.description,
      url: canonical,
      locale: ogLocale[locale],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: dict.meta.description,
    },
    // Icons: favicon.ico, icon.png and apple-icon.png in src/app (built by
    // scripts/build-favicons.mjs); Next.js writes their tags.
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default async function LocaleRootLayout({ children }: { children: React.ReactNode }) {
  const [locale, settings] = await Promise.all([resolveLocale(), cms.getSiteSettings()]);
  return (
    // data-scroll-behavior: keep CSS smooth scrolling for in-page anchors
    // while route changes jump straight to the top (Next 16 no longer does
    // this by default). suppressHydrationWarning: the boot script below
    // adds a class to <html> before React hydrates.
    <html lang={locale} className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* DBLScanner tag, exactly as DBLScanner gives it: page views (in-app
            route changes too) and phone, email and map link clicks. The id
            only collects on mtcmarketing.co. Every public page shares this
            layout, so it loads once per page; admin has its own layout and
            no tag. */}
        <script src="https://dblscanner.com/tag.js" data-site="DBL-9U3DWF6BPN" async />
      </head>
      <body>
        <MotionBoot />
        {children}
        <script
          type="application/ld+json"
          // Organization schema for the site root, with the studio's social
          // profiles from the CMS settings.
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(settings.social)) }}
        />
      </body>
    </html>
  );
}
