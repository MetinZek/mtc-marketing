import { venue } from "../_data/menu";
import { HookGlyph } from "./Logo";
import { OpenNow } from "./OpenNow";

/** Address, hours, phone and a drawn map that opens Google Maps. */
export function Visit() {
  return (
    <section id="na-gjeni" className="hk-section hk-visit" aria-labelledby="na-gjeni-title">
      <div className="hk-container grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="hk-kicker text-amber">Na gjeni</p>
          <h2 id="na-gjeni-title" className="hk-h2 mt-4 text-white">
            {venue.street},
            <br />
            {venue.city}.
          </h2>
          <OpenNow className="mt-6" />
          <dl className="mt-8 max-w-[26rem] divide-y divide-white/15 border-y border-white/15">
            {venue.hours.map((h) => (
              <div key={h.label} className="flex items-baseline justify-between py-3.5">
                <dt className="text-white/70">{h.label}</dt>
                <dd className="font-news text-[24px] tracking-wide text-white">
                  {h.open} – {h.close}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={venue.phoneHref} className="hk-btn hk-btn--amber">
              Thirr {venue.phoneDisplay}
            </a>
            <a href={venue.wolt} target="_blank" rel="noopener noreferrer" className="hk-btn hk-btn--ghost">
              Porosit në Wolt
            </a>
            <a href={venue.instagram} target="_blank" rel="noopener noreferrer" className="hk-btn hk-btn--ghost">
              {venue.instagramHandle}
            </a>
          </div>
        </div>

        <a href={venue.maps} target="_blank" rel="noopener noreferrer" className="hk-map group" aria-label="Hap vendndodhjen në Google Maps">
          <svg viewBox="0 0 600 440" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
            <rect width="600" height="440" fill="#1c3558" />
            <g stroke="#29476f" strokeWidth="26" strokeLinecap="round" fill="none">
              <path d="M-20 120 C140 110 240 160 640 140" />
              <path d="M-20 330 C160 300 360 350 640 300" />
              <path d="M150 -20 C170 140 130 300 160 460" />
              <path d="M430 -20 C410 120 460 300 420 460" />
            </g>
            <g stroke="#23406a" strokeWidth="10" strokeLinecap="round" fill="none">
              <path d="M-20 220 C200 230 400 200 640 230" />
              <path d="M290 -20 C300 160 270 300 300 460" />
              <path d="M40 -20 L90 460" />
              <path d="M540 -20 L520 460" />
            </g>
            <path d="M300 224 C340 180 380 196 430 150" stroke="#f4a915" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" fill="none" />
          </svg>
          <div className="hk-map-pin">
            <span className="hk-map-badge">
              <HookGlyph className="h-7 w-auto text-amber" strokeWidth={6.5} />
            </span>
            <span className="hk-map-label">
              <strong>HOOK Fish &amp; Chips</strong>
              <span>{venue.street}</span>
            </span>
          </div>
          <span className="hk-map-cta">
            Hap në Google Maps
            <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <path d="M6 14 14 6M7 6h7v7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
}
