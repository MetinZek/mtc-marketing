import { HookGlyph } from "./Logo";

/**
 * The HOOK wrapping paper, redrawn: a newspaper page with the giant "HOOK"
 * masthead, the phone number box, "IN TOWN", "FISH CHIPS" and fish-hook
 * drawings, like the paper that lines every tray. Purely decorative, sized
 * to whatever box it fills (container query units), so it works as the
 * builder table's liner and as a faint texture behind sections.
 */

const COLUMN =
  "Fish and chips became Britain's favourite takeaway in the nineteenth century. Joseph Malin is often credited with opening one of the first fish and chip shops in London around 1860, frying fish the way his neighbours did and selling it with chips. Soon there were shops in every town. The meal was handed over the counter wrapped in paper, and for generations that paper was yesterday's newspaper. During the war it was one of the few meals that was never rationed, and families queued for it on Friday nights. ";

const PARAS = [COLUMN, COLUMN.split(". ").slice(2).join(". "), COLUMN.split(". ").slice(1).join(". ")];

export function Newsprint({ className = "", ink = "rgb(22 20 15)" }: { className?: string; ink?: string }) {
  return (
    <div aria-hidden="true" className={`hk-np ${className}`} style={{ ["--np-ink" as string]: ink }}>
      <div className="hk-np-grid">
        <div className="hk-np-mast">HOOK</div>
        <div className="hk-np-head">According to some the first fish and chip shop was opened</div>
        <div className="hk-np-phone">049-61-61-13</div>
        <div className="hk-np-town">
          <svg viewBox="0 0 24 24" className="hk-np-pin">
            <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" fill="currentColor" />
          </svg>
          In town
        </div>
        <div className="hk-np-col hk-np-col-a">
          <p className="hk-np-sub">So the question we all want to know about fish and chips</p>
          <p>{PARAS[0]}</p>
          <p>{PARAS[1]}</p>
        </div>
        <div className="hk-np-col hk-np-col-b">
          <p className="hk-np-sub">It&apos;s a lunchtime thing</p>
          <p>{PARAS[2]}</p>
        </div>
        <div className="hk-np-art hk-np-art-hook">
          <HookGlyph strokeWidth={2.2} className="h-full w-full" />
        </div>
        <div className="hk-np-col hk-np-col-c">
          <p className="hk-np-sub">Originally, western Europe</p>
          <p>{PARAS[1]}</p>
          <p>{PARAS[0]}</p>
        </div>
        <div className="hk-np-art hk-np-art-fish">
          <svg viewBox="0 0 120 60" className="h-full w-full">
            <path
              d="M6 30c18-22 52-26 78-6l20-14-6 20 6 20-20-14C58 56 24 52 6 30Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="30" cy="27" r="3" fill="currentColor" />
            <path d="M48 18c6 8 6 16 0 24" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
        <div className="hk-np-box">Fish chips</div>
        <div className="hk-np-shout">
          <span>Eat!</span>
          <span>Enjoy!</span>
        </div>
      </div>
    </div>
  );
}
