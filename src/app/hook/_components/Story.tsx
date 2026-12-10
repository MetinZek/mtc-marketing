import Image from "next/image";
import { productById, venue } from "../_data/menu";
import { HookGlyph } from "./Logo";

/** A front page in the style of the HOOK wrapping paper, telling the dish's story. */
export function Story() {
  const fillet = productById["single-fillet"];
  const rings = productById["onion-rings"];
  return (
    <section id="historia" className="hk-section hk-story" aria-labelledby="historia-title">
      <div className="hk-container">
        <article className="hk-front">
          <div className="hk-front-top">
            <span>Edicion special</span>
            <span className="hidden sm:inline">{venue.city}</span>
            <span>Çmimi: një kafshatë</span>
          </div>
          <p className="hk-front-mast" aria-hidden="true">
            HOOK
          </p>
          <div className="hk-front-bar">
            <span>Fish &amp; chips</span>
            <HookGlyph className="h-6 w-auto" strokeWidth={6} />
            <span>{venue.phoneDisplay}</span>
            <HookGlyph className="h-6 w-auto" strokeWidth={6} />
            <span>In town</span>
          </div>

          <h2 id="historia-title" className="hk-front-headline">
            Sipas disave, dyqani i parë i fish &amp; chips u hap në Londër rreth vitit 1860.
          </h2>
          <p className="hk-front-deck">
            Sot receta klasike britanike ka adresë edhe në Prishtinë: {venue.street}.
          </p>

          <div className="hk-front-cols">
            <div className="hk-front-col">
              <h3 className="hk-front-h">Brumë i artë, peshk i butë</h3>
              <p>
                Fileto peshku mbështillet në brumë dhe skuqet derisa korja të kërcasë. Shtrydh limonin, zhyte në tartar,
                dhe ke përpara pjatën që Britania e ha prej mbi njëqind e pesëdhjetë vitesh.
              </p>
              {fillet ? (
                <Image
                  src={fillet.image}
                  alt={fillet.alt}
                  width={fillet.imageWidth}
                  height={fillet.imageHeight}
                  sizes="(min-width: 1024px) 24rem, 90vw"
                  className="mt-5 w-full"
                />
              ) : null}
            </div>
            <div className="hk-front-col">
              <h3 className="hk-front-h">Pse letër gazete?</h3>
              <p>
                Në Britani, fish &amp; chips dikur shitej i mbështjellë në gazetën e djeshme. Ne e mbajmë gjallë traditën
                me letrën tonë: çdo tabaka e HOOK vjen e shtruar me gazetën e vet.
              </p>
              <blockquote className="hk-front-quote">
                „Peshku në brumë, patatet anash dhe limoni gati për t&apos;u shtrydhur.”
              </blockquote>
            </div>
            <div className="hk-front-col">
              <h3 className="hk-front-h">Salca, pa kompromis</h3>
              <p>
                Tartar me erëza, pikante kremoze apo sweet chilli. Merri të trija: askush s&apos;të gjykon. Dhe nëse
                patatet të duken pak, box-et me djathë janë aty për ty.
              </p>
              {rings ? (
                <Image
                  src={rings.image}
                  alt={rings.alt}
                  width={rings.imageWidth}
                  height={rings.imageHeight}
                  sizes="(min-width: 1024px) 24rem, 90vw"
                  className="mt-5 w-full rotate-[2deg]"
                />
              ) : null}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
