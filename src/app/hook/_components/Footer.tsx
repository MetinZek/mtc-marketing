import Link from "next/link";
import { venue } from "../_data/menu";
import { Logo } from "./Logo";

const YEAR = new Date().getFullYear();

/** Closing band: the logo large, the one-line slogan and the practical links. */
export function Footer() {
  return (
    <footer className="hk-footer">
      <div className="hk-container">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Logo top="#ffffff" className="h-28 w-auto md:h-36" />
            <p className="mt-6 font-fun text-[clamp(2rem,5vw,3.4rem)] leading-none text-white">
              Bjer në grep<span className="text-amber">.</span>
            </p>
          </div>
          <ul className="grid gap-2 text-[15px] text-white/75 sm:grid-cols-2 sm:gap-x-10">
            <li>
              {venue.street}, {venue.city}
            </li>
            <li>
              <a href={venue.phoneHref} className="hover:text-amber">
                {venue.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={venue.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-amber">
                Instagram {venue.instagramHandle}
              </a>
            </li>
            <li>
              <a href={venue.wolt} target="_blank" rel="noopener noreferrer" className="hover:text-amber">
                Porosit në Wolt
              </a>
            </li>
          </ul>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-white/15 pt-6 text-[13px] text-white/50 sm:flex-row sm:justify-between">
          <p>© {YEAR} HOOK Fish &amp; Chips · {venue.city}</p>
          <p>
            Faqja nga{" "}
            <Link href="/" className="text-white/75 hover:text-amber">
              MTC
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
