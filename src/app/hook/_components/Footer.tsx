import Link from "next/link";
import { venue } from "../_data/venue";
import { Logo } from "./Logo";
import { OpenNow } from "./OpenNow";

const YEAR = new Date().getFullYear();

/** Everything practical, in one short band under the box. */
export function Footer() {
  return (
    <footer className="hk-footer">
      <div className="hk-footer-grid">
        <div>
          <Logo top="#ffffff" className="h-16 w-auto" />
          <p className="hk-footer-slogan">
            Bjer në grep<span className="text-amber">.</span>
          </p>
        </div>
        <div>
          <p className="hk-footer-head">Na gjen</p>
          <p>
            {venue.street}, {venue.city}
          </p>
          <a href={venue.maps} target="_blank" rel="noopener noreferrer" className="hk-footer-link">
            Hape në hartë ↗
          </a>
        </div>
        <div>
          <p className="hk-footer-head">Orari</p>
          {venue.hours.map((h) => (
            <p key={h.label}>
              {h.label}: {h.open}–{h.close}
            </p>
          ))}
          <OpenNow className="hk-footer-open" />
        </div>
        <div>
          <p className="hk-footer-head">Porosit</p>
          <a href={venue.wolt} target="_blank" rel="noopener noreferrer" className="hk-footer-link">
            Wolt ↗ <span className="text-white/50">· {venue.woltRating} ★</span>
          </a>
          <a href={venue.phoneHref} className="hk-footer-link">
            {venue.phoneDisplay}
          </a>
          <a href={venue.instagram} target="_blank" rel="noopener noreferrer" className="hk-footer-link">
            Instagram {venue.instagramHandle}
          </a>
        </div>
      </div>
      <div className="hk-footer-bottom">
        <p>
          © {YEAR} {venue.name} · {venue.city}
        </p>
        <p>
          Faqja nga{" "}
          <Link href="/" className="text-white/80 hover:text-amber">
            MTC
          </Link>
        </p>
      </div>
    </footer>
  );
}
