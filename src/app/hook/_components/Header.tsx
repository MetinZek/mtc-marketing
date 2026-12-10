"use client";

import { useSyncExternalStore } from "react";
import { venue } from "../_data/menu";
import { Logo } from "./Logo";

const NAV = [
  { href: "#ndertuesi", label: "Ndërto tabakanë" },
  { href: "#menuja", label: "Menuja" },
  { href: "#ofertat", label: "Ofertat" },
  { href: "#na-gjeni", label: "Na gjeni" },
];

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** Top bar: logo, the page's sections, the phone and the Wolt button. Gains a backdrop once you scroll. */
export function Header() {
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 24, () => false);
  return (
    <header className={`hk-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="hk-container flex h-full items-center gap-6">
        <a href="#top" className="shrink-0" aria-label="HOOK Fish & Chips, në fillim të faqes">
          <Logo className="h-10 w-auto md:h-11" />
        </a>
        <nav aria-label="Seksionet" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="hk-nav-link">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a href={venue.phoneHref} className="hk-nav-link hidden md:inline-flex">
            {venue.phoneDisplay}
          </a>
          <a href={venue.wolt} target="_blank" rel="noopener noreferrer" className="hk-btn hk-btn--navy hk-btn--sm">
            Porosit në Wolt
          </a>
        </div>
      </div>
    </header>
  );
}
