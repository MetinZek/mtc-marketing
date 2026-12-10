import Image from "next/image";
import { categories, euro, productsIn } from "../_data/menu";
import { AddButton } from "./AddButton";

/** The full menu as newspaper "classifieds": every dish with its photo, price and an add button. */
export function MenuSection() {
  return (
    <section id="menuja" className="hk-section hk-menu" aria-labelledby="menuja-title">
      <div className="hk-container">
        <header className="hk-section-head">
          <p className="hk-kicker">Menuja</p>
          <h2 id="menuja-title" className="hk-h2">
            E gjithë menuja, në një faqe.
          </h2>
          <p className="hk-lead max-w-[40rem]">
            Nëntëmbëdhjetë shije, me çmimet që ka sot në Wolt. Çfarë të pëlqen e shton me një prekje, dhe bie direkt në
            tabakanë tënde.
          </p>
        </header>

        {categories.map((category) => (
          <div key={category.id} className="hk-menu-cat">
            <div className="hk-menu-cat-head">
              <h3 className="hk-h3">{category.title}</h3>
              <p className="text-[15px] text-ink-soft">{category.blurb}</p>
            </div>
            <ul className="hk-menu-grid" data-cat={category.id}>
              {productsIn(category.id).map((product) => (
                <li key={product.id} className="hk-card" data-cat={category.id}>
                  <div className="hk-card-media">
                    <Image
                      src={product.image}
                      alt={product.alt}
                      width={product.imageWidth}
                      height={product.imageHeight}
                      sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 90vw"
                      className="hk-card-img"
                    />
                    {product.was ? <span className="hk-stamp">Ofertë</span> : null}
                  </div>
                  <div className="hk-card-body">
                    <h4 className="hk-card-title">{product.name}</h4>
                    <p className="hk-card-desc">{product.description}</p>
                    <div className="hk-card-foot">
                      <p className="flex items-baseline gap-2">
                        <span className="font-fun text-[26px] leading-none text-navy">{euro(product.price)}</span>
                        {product.was ? (
                          <s className="text-[14px] text-ink-soft">
                            <span className="sr-only">më parë </span>
                            {euro(product.was)}
                          </s>
                        ) : null}
                      </p>
                      <AddButton ids={product.id} label="Shto" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <p className="mt-10 text-[13px] text-ink-soft">
          Çmimet janë marrë nga faqja e HOOK në Wolt dhe mund të ndryshojnë. Porosia dhe pagesa bëhen në Wolt ose në
          telefon.
        </p>
      </div>
    </section>
  );
}
