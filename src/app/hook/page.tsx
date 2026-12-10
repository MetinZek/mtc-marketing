import { products, venue } from "./_data/menu";
import { Footer } from "./_components/Footer";
import { Header } from "./_components/Header";
import { Hero } from "./_components/Hero";
import { MenuSection } from "./_components/MenuSection";
import { Offers } from "./_components/Offers";
import { Story } from "./_components/Story";
import { TrayBar } from "./_components/TrayBar";
import { TrayBuilder } from "./_components/TrayBuilder";
import { TrayToasts } from "./_components/TrayToasts";
import { Visit } from "./_components/Visit";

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
    hasMenuItem: products.map((p) => ({
      "@type": "MenuItem",
      name: p.name,
      description: p.description,
      offers: { "@type": "Offer", price: (p.price / 100).toFixed(2), priceCurrency: "EUR" },
    })),
  },
};

export default function HookPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <Hero />

        <section id="ndertuesi" className="hk-section hk-build" aria-labelledby="ndertuesi-title">
          <div className="hk-container">
            <header className="hk-build-head">
              <div>
                <p className="hk-kicker text-amber">E re · luaj me ushqimin</p>
                <h2 id="ndertuesi-title" className="hk-h2 mt-3 text-white">
                  Ndërto tabakanë tënde.
                </h2>
              </div>
              <p className="hk-lead max-w-[31rem] text-white/75">
                Shtyp një produkt dhe shiko si bie në tabaka. Tërhiqe, hidhe, shkunde. Çmimi llogaritet vetë, dhe kur të
                jetë gati, e porosit në Wolt.
              </p>
            </header>
            <TrayBuilder />
          </div>
        </section>

        <MenuSection />
        <Offers />
        <Story />
        <Visit />
      </main>
      <Footer />
      <TrayToasts />
      <TrayBar />
    </>
  );
}
