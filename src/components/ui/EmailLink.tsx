"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FocusEvent, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

export type EmailMenuLabels = {
  /** Names the menu for assistive technology: "Ways to email us". */
  label: string;
  /** "Email app": the computer's own mail program (a mailto: link). */
  mailApp: string;
  /** "Copy address" */
  copy: string;
  /** "Copied" */
  copied: string;
};

// Phones and tablets always have a mail app, so there a mailto: link works.
// Same hydration-safe media query reading as WorkList: the server (and the
// hydration render) report a touch screen, which keeps the plain link.
const TOUCH_QUERY = "(pointer: coarse)";
function subscribeTouch(callback: () => void) {
  const query = window.matchMedia(TOUCH_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const getTouch = () => window.matchMedia(TOUCH_QUERY).matches;
const getTouchOnServer = () => true;

/** Webmail compose screens addressed to `email`, each opened in a new tab. */
function webmail(email: string) {
  const to = encodeURIComponent(email);
  return [
    { name: "Gmail", href: `https://mail.google.com/mail/?fs=1&tf=cm&to=${to}` },
    { name: "Outlook", href: `https://outlook.live.com/mail/0/deeplink/compose?to=${to}` },
  ];
}

/** Space between the address and the menu, and the menu's minimum distance
 * from the window's edges (px). */
const GAP = 8;
const EDGE = 12;
/** How long "Copied" shows before the menu closes (ms). */
const COPIED_HOLD = 900;

const itemClass =
  "flex w-full items-center justify-between gap-8 rounded-sm px-3.5 py-2.5 text-left text-[0.9375rem] font-medium text-ink " +
  "transition-colors duration-[var(--duration-fast)] hover:bg-mist focus-visible:bg-mist focus-visible:-outline-offset-2";
const iconClass = "text-[1.05rem] text-ink-faint";

/**
 * The studio email as a link. On phones and tablets it is a plain mailto:
 * link. On computers a mailto: link opens whatever the system has set as
 * its mail program, and for the many people who only use webmail that is a
 * blank browser window or a mail-app setup screen. So there a click opens a
 * small menu instead: write in Gmail or Outlook on the web (new tab), open
 * the mail app anyway, or copy the address. Clicks with a modifier key keep
 * the browser's own behaviour.
 *
 * The menu is a manual popover, so it sits in the top layer (never clipped,
 * covered or moved by a transformed ancestor). It opens under the address,
 * or above it when there is no room below, and follows it while the page
 * scrolls. A click outside, Escape, tabbing out or choosing an option
 * closes it; Escape and the options hand focus back to the address.
 */
export function EmailLink({
  email,
  labels,
  className,
  children,
}: {
  email: string;
  labels: EmailMenuLabels;
  className?: string;
  /** The link's text; defaults to the address. */
  children?: ReactNode;
}) {
  const touch = useSyncExternalStore(subscribeTouch, getTouch, getTouchOnServer);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const menuRef = useRef<HTMLSpanElement>(null);
  const copiedTimer = useRef(0);
  const menuId = useId();
  const mailto = `mailto:${email}`;

  // Show the popover, place it, and close it on any interaction outside.
  useEffect(() => {
    const menu = menuRef.current;
    if (!open || !menu) return;

    const place = () => {
      const link = linkRef.current;
      if (!link) return;
      const box = link.getBoundingClientRect();
      const width = menu.offsetWidth;
      const height = menu.offsetHeight;
      const below = box.bottom + GAP;
      const above = box.top - GAP - height;
      const up = below + height > window.innerHeight - EDGE && above >= EDGE;
      const maxLeft = document.documentElement.clientWidth - EDGE - width;
      menu.style.left = `${Math.round(Math.max(EDGE, Math.min(box.left, maxLeft)))}px`;
      menu.style.top = `${Math.round(up ? above : below)}px`;
      menu.style.transformOrigin = up ? "bottom left" : "top left";
    };

    menu.showPopover();
    place();

    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    // Capture on window so Escape closes only this menu, not a sheet or
    // dialog it sits in.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      if (rootRef.current?.contains(document.activeElement)) linkRef.current?.focus();
      setOpen(false);
    };
    window.addEventListener("scroll", follow, { capture: true, passive: true });
    window.addEventListener("resize", follow);
    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
      window.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      if (menu.matches(":popover-open")) menu.hidePopover();
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const close = () => {
    window.clearTimeout(copiedTimer.current);
    setOpen(false);
    setCopied(false);
  };

  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (touch || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // A browser without popovers keeps the plain mailto: link.
    if (typeof menuRef.current?.showPopover !== "function") return;
    event.preventDefault();
    if (open) close();
    else setOpen(true);
  };

  // An option was chosen: close, and keep focus on the address rather
  // than losing it with the hidden menu.
  const chosen = () => {
    close();
    linkRef.current?.focus({ preventScroll: true });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // Clipboard blocked: the menu stays open, the address in view.
    }
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => {
      if (menuRef.current?.matches(":popover-open")) chosen();
      else setCopied(false);
    }, COPIED_HOLD);
  };

  const onBlur = (event: FocusEvent<HTMLSpanElement>) => {
    if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) close();
  };

  return (
    <span ref={rootRef} onBlur={onBlur}>
      <a
        ref={linkRef}
        href={mailto}
        onClick={onLinkClick}
        aria-expanded={touch ? undefined : open}
        aria-controls={touch ? undefined : menuId}
        className={className}
      >
        {children ?? email}
      </a>
      <span
        ref={menuRef}
        id={menuId}
        popover="manual"
        role="group"
        aria-label={labels.label}
        tabIndex={-1}
        className={cn(
          "inset-auto m-0 min-w-52 rounded-md border border-line bg-canvas p-1.5 text-ink shadow-lift outline-none",
          "transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out-soft)]",
          "starting:open:scale-95 starting:open:opacity-0 motion-reduce:transition-none",
        )}
      >
        {webmail(email).map(({ name, href }) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" onClick={chosen} className={itemClass}>
            {name}
            <Icon name="arrow-up-right" className={iconClass} />
          </a>
        ))}
        <a href={mailto} onClick={chosen} className={itemClass}>
          {labels.mailApp}
          <Icon name="mail" className={iconClass} />
        </a>
        <span aria-hidden="true" className="mx-3.5 my-1 block h-px bg-line" />
        <button type="button" onClick={copy} className={itemClass}>
          <span aria-live="polite">{copied ? labels.copied : labels.copy}</span>
          <Icon name={copied ? "check" : "copy"} className={iconClass} />
        </button>
      </span>
    </span>
  );
}
