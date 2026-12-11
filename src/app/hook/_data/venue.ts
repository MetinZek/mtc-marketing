/**
 * HOOK Fish & Chips: where it is and how to reach it, for the order step.
 * Details are from the restaurant's Wolt page and Instagram (Dec 2026).
 */
export const venue = {
  name: "HOOK Fish & Chips",
  street: "Rruga Hajdar Dushi 23",
  phoneDisplay: "049 616 113",
  phoneHref: "tel:+38349616113",
  instagram: "https://www.instagram.com/hookfishandchips.ks/",
  wolt: "https://wolt.com/en/xkx/pristina/restaurant/hook-fishchips",
  maps:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("HOOK Fish & Chips, Rruga Hajdar Dushi 23, Prishtinë"),
} as const;

/** "€8.90" from 890. */
export function euro(cents: number) {
  return `€${(cents / 100).toFixed(2)}`;
}
