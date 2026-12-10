import { venue } from "../_data/menu";
import { HeroStage } from "./HeroStage";
import { HookGlyph } from "./Logo";
import { Newsprint } from "./Newsprint";
import { OpenNow } from "./OpenNow";

const TICKER = [
  "Fish & Chips",
  "Crispy Shrimp",
  "Fish Burger",
  "Grilled Shrimp",
  "Fish Fingers",
  "Supë peshku",
  "Box-e me djathë",
  "Onion Rings",
  "Salcë tartar",
  "Sweet chilli",
];

/** The opener: the "Bjer në grep." headline, the two ways in, and the floating dishes. */
export function Hero() {
  return (
    <section id="top" className="hk-hero">
      <Newsprint className="hk-hero-np" />
      <div className="hk-container hk-hero-grid">
        <div className="hk-hero-title">
          <p className="hk-kicker">
            <HookGlyph className="h-5 w-auto text-amber" />
            Fish &amp; chips · Prishtinë
          </p>
          <h1 className="hk-h1 mt-5">
            Bjer
            <br />
            në grep<span className="text-amber">.</span>
          </h1>
        </div>
        <div className="hk-hero-stage">
          <HeroStage />
        </div>
        <div className="hk-hero-body">
          <p className="hk-lead">
            Fileto peshku në brumë të artë, karkaleca krokantë, fish burger dhe patate që kërcasin. Ndërtoje vetë
            tabakanë tënde, luaj pak me të, pastaj porosite.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#ndertuesi" className="hk-btn hk-btn--amber hk-btn--lg">
              Ndërto tabakanë tënde
              <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5">
                <path d="M10 4v12M5 11l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <a href={venue.wolt} target="_blank" rel="noopener noreferrer" className="hk-btn hk-btn--outline hk-btn--lg">
              Porosit në Wolt
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-ink-soft">
            <li className="flex items-center gap-1.5">
              <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 text-amber">
                <path d="m10 1.8 2.5 5.3 5.7.7-4.2 3.9 1.1 5.7L10 14.6l-5.1 2.8 1.1-5.7-4.2-3.9 5.7-.7z" fill="currentColor" />
              </svg>
              <span>
                <strong className="font-semibold text-ink">{venue.woltRating}</strong> në Wolt
              </span>
            </li>
            <li>
              <OpenNow />
            </li>
            <li>{venue.street}</li>
          </ul>
        </div>
      </div>

      <div className="hk-ticker" aria-hidden="true">
        <div className="hk-ticker-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {TICKER.map((word) => (
                <span key={word} className="flex items-center">
                  <span className="px-5">{word}</span>
                  <HookGlyph className="h-[0.8em] w-auto" strokeWidth={6} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
