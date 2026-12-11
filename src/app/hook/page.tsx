import { sides } from "./_data/box";
import { venue } from "./_data/venue";
import { ArtDefs } from "./_components/art/Defs";
import { BoxBuilder } from "./_components/BoxBuilder";
import { Footer } from "./_components/Footer";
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
      { name: "Fish Burger", price: 410 },
      ...sides.map((s) => ({ name: s.id === "fries" ? "French Fries" : s.name, price: s.price })),
    ].map((item) => ({
      "@type": "MenuItem",
      name: item.name,
      offers: { "@type": "Offer", price: (item.price / 100).toFixed(2), priceCurrency: "EUR" },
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
          <h1 className="sr-only">HOOK Fish &amp; Chips, Prishtinë: ndërto box-in tënd</h1>
          <BoxBuilder />
        </main>
      </div>
      <Footer />
    </>
  );
}
