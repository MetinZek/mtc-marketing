import { Logo } from "./Logo";

/** A navy bar with HOOK's logo, and nothing else: the page is the game. */
export function Header() {
  return (
    <header className="hk-header">
      <Logo className="hk-header-logo" top="#fff" bottom="var(--color-amber)" />
    </header>
  );
}
