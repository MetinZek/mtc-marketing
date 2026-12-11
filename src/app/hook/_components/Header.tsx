import { venue } from "../_data/venue";
import { Logo } from "./Logo";
import { OpenNow } from "./OpenNow";

/** The amber bar: logo, the one-line pitch, open/closed, the phone and "how it works". */
export function Header() {
  return (
    <header className="hk-header">
      <a href="#top" className="hk-header-logo" aria-label="HOOK Fish & Chips">
        <Logo className="h-full w-auto" top="var(--color-navy)" bottom="var(--color-navy)" />
      </a>
      <p className="hk-header-pitch">
        Fish burger.
        <br />E ndërton ti.
      </p>
      <div className="hk-header-right">
        <OpenNow className="hk-header-open" />
        <a href={venue.phoneHref} className="hk-header-phone">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
            <path
              fill="currentColor"
              d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"
            />
          </svg>
          <span>{venue.phoneDisplay}</span>
        </a>
        <button type="button" className="hk-header-how" popoverTarget="hk-how">
          <span className="hk-header-how-label">Si funksionon?</span>
          <span className="hk-header-how-q" aria-hidden="true">
            ?
          </span>
        </button>
      </div>
      <div id="hk-how" popover="auto" className="hk-how">
        <p className="hk-how-title">Si funksionon?</p>
        <ol>
          <li>
            <b>Hape box-in.</b> Kliko përbërësit dhe shiko si bien brenda, shtresë pas shtrese.
          </li>
          <li>
            <b>Shtrydh salcat.</b> Ketchup, mayo, tartar, spicy apo sweet chilli. E para është falas.
          </li>
          <li>
            <b>Mbylle dhe porosit.</b> Fatura del vetë. Porosite në Wolt ose na thirr.
          </li>
        </ol>
        <button type="button" className="hk-how-close" popoverTarget="hk-how" popoverTargetAction="hide">
          Në rregull
        </button>
      </div>
    </header>
  );
}
