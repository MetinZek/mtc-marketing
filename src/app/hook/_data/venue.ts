/**
 * HOOK Fish & Chips: where it is, when it's open and how to reach it.
 * Details are from the restaurant's Wolt page and Instagram (Dec 2026).
 */
export const venue = {
  name: "HOOK Fish & Chips",
  street: "Rruga Hajdar Dushi 23",
  city: "Prishtinë",
  phoneDisplay: "049 616 113",
  phoneHref: "tel:+38349616113",
  instagramHandle: "@hookfishandchips.ks",
  instagram: "https://www.instagram.com/hookfishandchips.ks/",
  wolt: "https://wolt.com/en/xkx/pristina/restaurant/hook-fishchips",
  woltRating: "9.0",
  maps:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("HOOK Fish & Chips, Rruga Hajdar Dushi 23, Prishtinë"),
  /** Opening hours, Monday = 1 ... Sunday = 7, local time in Prishtina. */
  hours: [
    { label: "E hënë – E shtunë", days: [1, 2, 3, 4, 5, 6], open: "08:45", close: "22:45" },
    { label: "E diel", days: [7], open: "12:00", close: "22:00" },
  ],
} as const;

/** "€8.90" from 890. */
export function euro(cents: number) {
  return `€${(cents / 100).toFixed(2)}`;
}
