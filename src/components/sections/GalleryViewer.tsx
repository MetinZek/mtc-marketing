"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { pauseSmoothScroll } from "@/lib/smooth-scroll";
import { SLOW_VIDEO_MS } from "@/lib/video-fallback";
import type { GalleryItem } from "@/content/types";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/locales";
import { withLocale } from "@/i18n/paths";
import { isExternalUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Full-screen viewer for Work gallery pieces: a native <dialog> (focus
 * trap and Esc for free) showing the piece uncropped, with previous /
 * next through `items`, arrow keys, a counter, the title and client, and
 * an optional "View project" link. Closes on Esc, the Close button or a
 * click on the background. Page scroll is locked while it is open. A
 * video's image is only a fallback: shown as its poster if the video is
 * slow to start, or instead of it if it fails.

 */
export function GalleryViewer({
  items,
  index,
  onIndexChange,
  contextLabel,
  dict,
  locale,
}: {
  items: GalleryItem[];
  /** The open piece, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  /** Small label above the piece, e.g. its service. */
  contextLabel: (item: GalleryItem) => string;
  dict: Dictionary;
  locale: Locale;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const current = index !== null ? items[index] : undefined;
  const count = items.length;
  const [slowId, setSlowId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);

  // Only a video that hasn't shown a frame within SLOW_VIDEO_MS gets
  // its image as a poster (a poster disappears at the first frame).
  const currentId = current?.videoUrl ? current.id : null;
  useEffect(() => {
    if (!currentId) return;
    const timer = window.setTimeout(() => setSlowId(currentId), SLOW_VIDEO_MS);
    return () => window.clearTimeout(timer);
  }, [currentId]);

  const step = (delta: number) => {
    if (index === null || count === 0) return;
    onIndexChange((index + delta + count) % count);
  };
  const close = () => onIndexChange(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const open = index !== null;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    const resume = open ? pauseSmoothScroll() : undefined;
    return () => {
      document.documentElement.style.overflow = "";
      resume?.();
    };
  }, [index]);

  const link = current?.link;
  const external = link ? isExternalUrl(link) : false;
  const onBackground = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) close();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onClick={onBackground}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      aria-label={current?.title}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-night p-0 text-white backdrop:bg-transparent"
    >
      {current && index !== null && (
        <div className="flex h-full flex-col px-4 py-4 sm:px-8 sm:py-6" onClick={onBackground}>
          <div className="flex items-center justify-between gap-4">
            <span className="text-meta text-white/60">
              {contextLabel(current)}
              <span className="ml-3 tabular-nums text-white">
                {pad(index + 1)} / {pad(count)}
              </span>
            </span>
            <button
              type="button"
              onClick={close}
              className="inline-flex h-10 items-center gap-1.5 rounded-pill bg-white/12 px-4 text-[0.9375rem] font-medium text-white transition-colors hover:bg-white/20"
            >
              <Icon name="close" className="text-[1.15rem]" />
              {dict.work.closeViewer}
            </button>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center py-6"
            onClick={onBackground}
          >
            {current.videoUrl && failedId !== current.id ? (
              <video
                key={current.id}
                src={current.videoUrl}
                aria-label={current.image.alt}
                poster={slowId === current.id ? current.image.src : undefined}
                onError={() => setFailedId(current.id)}
                autoPlay
                muted
                loop
                playsInline
                controls
                className="max-h-full max-w-full rounded-[18px] object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- CMS-driven asset, not a static import
              <img
                key={current.id}
                src={current.image.src}
                alt={current.image.alt}
                decoding="async"
                className="max-h-full max-w-full rounded-[18px] object-contain"
              />
            )}

            {count > 1 && (
              <>
                <ViewerButton side="left" label={dict.work.previousPiece} onClick={() => step(-1)}>
                  <Icon name="chevron-left" strokeWidth={2} />
                </ViewerButton>
                <ViewerButton side="right" label={dict.work.nextPiece} onClick={() => step(1)}>
                  <Icon name="chevron-right" strokeWidth={2} />
                </ViewerButton>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <p>
              <span className="text-[1.0625rem] font-semibold">{current.title}</span>
              {current.client && <span className="ml-3 text-meta text-white/60">{current.client}</span>}
            </p>
            {link && (
              <Link
                href={external ? link : withLocale(link, locale)}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex items-center gap-1 text-[0.9375rem] font-medium text-sky underline-offset-4 hover:underline"
              >
                {dict.work.viewProject}
                <Icon name="chevron-right" strokeWidth={2} />
              </Link>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

function ViewerButton({
  side,
  label,
  onClick,
  children,
}: {
  side: "left" | "right";
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full",
        "bg-white/12 text-[1.2rem] text-white transition-colors hover:bg-white/25",
        side === "left" ? "left-0 sm:left-2" : "right-0 sm:right-2",
      )}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
