import { offers, pickById } from "./_data/menu";
import { venue } from "./_data/venue";
import { ArtDefs } from "./_components/art/Defs";
import { BoxBuilder } from "./_components/BoxBuilder";
import { Header } from "./_components/Header";

/** Restaurant details for search engines, ready for when the site goes live on HOOK's domain. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: venue.name,
  servesCuisine: ["Fish and chips", "Seafood"],
  telephone: "+383 49 616 113",
  address: {
    "@type": "PostalAddress",
    streetAddress: venue.street,
    addressLocality: "Prishtinë",
    addressCountry: "XK",
  },
  sameAs: [venue.instagram, venue.wolt],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:45",
      closes: "22:45",
    },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "12:00", closes: "22:00" },
  ],
  hasMenu: {
    "@type": "Menu",
    hasMenuItem: [
      ...offers.map((o) => ({ name: o.name, price: o.price })),
      { name: "French Fries", price: pickById.fries.price },
      { name: "Onion Rings", price: pickById.rings.price },
    ].map((m) => ({
      "@type": "MenuItem",
      name: m.name,
      offers: { "@type": "Offer", price: (m.price / 100).toFixed(2), priceCurrency: "EUR" },
    })),
  },
};

export default function HookPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ArtDefs />
      <div className="hk-app" id="top">
        <Header />
        <main className="hk-main">
          <h1 className="sr-only">HOOK Fish &amp; Chips, Prishtinë: paketoje box-in vetë</h1>
          <BoxBuilder />
        </main>
      </div>
    </>
  );
}
