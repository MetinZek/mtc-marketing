import type { z } from "zod";
import type { clientSchema } from "../schema";

/** Seed only — see src/content/seed.ts. Typed at the schema's input level. */
type Client = z.input<typeof clientSchema>;

/**
 * The seven client logos shown in the live site's "Trusted by" strip
 * (downloaded into /public/media/clients). Names were read from the logo
 * artwork itself, since four of the live entries carry placeholder alt text.
 * Kept 320px wide: they show at 128px at most, and the full-size artwork
 * (four times the bytes) was fetched first thing on every visit.
 */
const entries: [id: string, name: string, file: string, width: number, height: number, url?: string][] = [
  ["balkan-bee", "Balkan Bee", "balkan-bee.webp", 320, 143, "https://balkanbee.com/"],
  ["as-med", "AS-MED", "as-med.webp", 320, 187],
  ["leo-gmbh", "Leo Malerbetrieb GmbH", "leo-gmbh.webp", 320, 266, "https://leogmbh.net/"],
  ["summit-balkans", "Summit Balkans", "summit-balkans.webp", 320, 175, "https://www.summitbalkans.com/"],
  ["pixel-print", "Pixel Print", "pixel-print.webp", 320, 187],
  ["d12", "D12 Construction & Engineering", "d12.webp", 320, 135],
  ["mtc-group", "MTC Group", "mtc-group.webp", 320, 215],
];

export const clients: Client[] = entries.map(([id, name, file, width, height, url], i) => ({
  id: `client-${id}`,
  name,
  logo: { src: `/media/clients/${file}`, alt: `${name} logo`, width, height },
  url,
  order: i + 1,
}));
