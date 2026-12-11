import { Logo } from "./Logo";

/** The amber bar with HOOK's logo, and nothing else: the page is the game. */
export function Header() {
  return (
    <header className="hk-header">
      <Logo className="hk-header-logo" top="var(--color-navy)" bottom="var(--color-navy)" />
    </header>
  );
}
