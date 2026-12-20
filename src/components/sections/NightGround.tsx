const CORNERS = ["tl", "tr", "bl", "br"] as const;

/**
 * The night chapter's black ground, behind "How we work" and the
 * disciplines (its parent is `relative isolate`). With motion it arrives as
 * a card as wide as the project tiles above it, opens out to the full page
 * with square corners as it rises, and folds back into the card as it
 * leaves (MotionRoot, `data-reveal="sheet"`). Only transforms change while
 * it moves: the fill widens, and four corners in the page's own white
 * follow its edges and shrink away (see "Night ground" in globals.css).
 * Without motion it is the full-width ground with large corners.
 */
export function NightGround() {
  return (
    <div aria-hidden="true" data-reveal="sheet" className="night-ground">
      <div data-sheet-fill className="night-fill" />
      {CORNERS.map((corner) => (
        <span key={corner} data-sheet-corner={corner} className="night-corner" />
      ))}
    </div>
  );
}
