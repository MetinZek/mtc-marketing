import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * The web app manifest (/manifest.webmanifest, linked from every page):
 * the name, colours and icon a phone uses when the site is added to its
 * home screen. It still opens as a normal browser tab ("browser").
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.legalName,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    // src/app/icon.png and apple-icon.png (scripts/build-favicons.mjs).
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
