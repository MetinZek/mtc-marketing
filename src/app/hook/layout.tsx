import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteConfig } from "@/config/site";
import "./hook.css";

/**
 * HOOK Fish & Chips (Prishtina): a website MTC is proposing to the
 * restaurant. Its own root layout, fonts and stylesheet, so nothing here
 * touches the agency site and the agency site's styles don't reach it.
 * Kept out of search engines until the client has signed off and it
 * moves to the restaurant's own domain.
 */

const rubik = localFont({
  src: "./_fonts/rubik-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-rubik",
  display: "swap",
});

const anton = localFont({
  src: "./_fonts/anton-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const titan = localFont({
  src: "./_fonts/titan-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-titan",
  display: "swap",
});

// Stand-in for Sigmund Pro (HOOK's brand face, from Adobe Fonts below) while it loads.
const rammetto = localFont({
  src: "./_fonts/rammetto-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-rammetto",
  display: "swap",
});

const courier = localFont({
  src: [
    { path: "./_fonts/courier-prime-latin-400-normal.woff2", weight: "400" },
    { path: "./_fonts/courier-prime-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-courier",
  display: "swap",
});

const title = "HOOK Fish & Chips · Prishtinë";
const description =
  "Mbushe box-in e HOOK si në lojë: fish & chips, shrimp, box-et me patate, salcat dhe anash. Pastaj porosit. Rruga Hajdar Dushi 23, Prishtinë.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title,
  description,
  applicationName: "HOOK Fish & Chips",
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: "HOOK Fish & Chips",
    title,
    description,
    locale: "sq_AL",
    url: "/hook",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#142b49",
  colorScheme: "light",
};

export default function HookLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="sq"
      className={`${rubik.variable} ${anton.variable} ${titan.variable} ${rammetto.variable} ${courier.variable}`}
    >
      <head>
        {/* Sigmund Pro, the face of HOOK's logo: HOOK's Adobe Fonts web project */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://use.typekit.net/bfb8wwv.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
