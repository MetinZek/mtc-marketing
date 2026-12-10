import Image from "next/image";
import { euro, productById, productsIn } from "../_data/menu";
import { AddButton } from "./AddButton";

function Scissors() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="hk-coupon-scissors">
      <circle cx="6" cy="7" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="6" cy="17" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.6 8.6 20 18M8.6 15.4 20 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** The current Wolt discounts as clip-out coupons. "Prije kuponin" drops the dish on the tray. */
export function Offers() {
  const boxes = productsIn("boxes");
  const soup = productById["fish-soup"];
  const menu = productById["menu"];
  const box = boxes[0];
  if (!soup || !menu || !box) return null;

  return (
    <section id="ofertat" className="hk-section hk-offers" aria-labelledby="ofertat-title">
      <div className="hk-container">
        <header className="hk-section-head">
          <p className="hk-kicker">Ofertat</p>
          <h2 id="ofertat-title" className="hk-h2">
            Më shumë patate, më pak euro.
          </h2>
          <p className="hk-lead max-w-[38rem]">
            Këto ulje janë tani në Wolt. Prije kuponin dhe produkti bie në tabakanë tënde.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <article className="hk-coupon hk-coupon--big">
            <Scissors />
            <div className="relative z-10 max-w-[36rem]">
              <p className="hk-coupon-kicker">Kupon · Box-et me djathë</p>
              <p className="mt-3 flex items-baseline gap-3">
                <span className="font-fun text-[clamp(3.2rem,6vw,4.6rem)] leading-none text-navy">{euro(box.price)}</span>
                {box.was ? <s className="font-news text-[26px] text-ink-soft">{euro(box.was)}</s> : null}
              </p>
              <p className="mt-3 text-[16px] text-ink-soft">Pesë shije, i njëjti çmim. Zgjidh tënden:</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {boxes.map((b) => (
                  <AddButton key={b.id} ids={b.id} label={b.name.replace(" Box", "")} source="offer" className="hk-flavor" />
                ))}
              </div>
            </div>
            <div className="hk-coupon-fan" aria-hidden="true">
              {boxes.map((b, i) => (
                <Image
                  key={b.id}
                  src={b.image}
                  alt=""
                  width={b.imageWidth}
                  height={b.imageHeight}
                  sizes="16rem"
                  className="hk-coupon-fan-img"
                  style={{ ["--i" as string]: i - 2 }}
                />
              ))}
            </div>
          </article>

          <div className="grid gap-6">
            <article className="hk-coupon">
              <Scissors />
              <div className="relative z-10 flex-1">
                <p className="hk-coupon-kicker">Kupon · {soup.name}</p>
                <p className="mt-2 flex items-baseline gap-3">
                  <span className="font-fun text-[44px] leading-none text-navy">{euro(soup.price)}</span>
                  {soup.was ? <s className="font-news text-[20px] text-ink-soft">{euro(soup.was)}</s> : null}
                </p>
                <p className="mt-2 text-[15px] text-ink-soft">{soup.description}</p>
                <AddButton ids={soup.id} label="Prije kuponin" source="offer" className="hk-add hk-add--dark mt-4" />
              </div>
              <Image src={soup.image} alt="" width={soup.imageWidth} height={soup.imageHeight} sizes="12rem" className="hk-coupon-side-img" />
            </article>

            <article className="hk-coupon">
              <Scissors />
              <div className="relative z-10 flex-1">
                <p className="hk-coupon-kicker">Shtesë · {menu.name}</p>
                <p className="mt-2 flex items-baseline gap-2">
                  <span className="font-fun text-[44px] leading-none text-navy">+{euro(menu.price)}</span>
                </p>
                <p className="mt-2 text-[15px] text-ink-soft">{menu.description}</p>
                <AddButton ids={menu.id} label="Bëje menu" source="offer" className="hk-add hk-add--dark mt-4" />
              </div>
              <Image src={menu.image} alt="" width={menu.imageWidth} height={menu.imageHeight} sizes="10rem" className="hk-coupon-side-img hk-coupon-side-img--tall" />
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
