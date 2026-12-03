import Link from "next/link";
import type { ReactNode } from "react";

/**
 * A game on the home page, drawn like the share card: a square tile in the
 * game's own color with its icon and no text. Where there is a mouse, its
 * name, tag and one line about it open in a card under the tile on hover or
 * keyboard focus; on touch screens the name and tag sit under the tile.
 * The styles that depend on hover support live in globals.css (`.game-tile`).
 */
export function GameTile({
  slug,
  title,
  blurb,
  color,
  icon,
  tag,
  href,
}: {
  /** Names the details' ids, so it must be unique on the page. */
  slug: string;
  title: string;
  blurb: string;
  /** The tile's background; the icon on it is always ink. */
  color: string;
  icon: ReactNode;
  /** Such as "New" or "Archived": paper tape in the details card, small type on touch screens. */
  tag?: string;
  href: string;
}) {
  const tagId = `${slug}-tag`;
  const blurbId = `${slug}-blurb`;
  return (
    <Link
      href={href}
      aria-label={title}
      aria-describedby={tag ? `${tagId} ${blurbId}` : blurbId}
      className="game-tile group relative flex w-[var(--tile)] flex-col items-center"
    >
      <span
        className="game-tile-face grid size-[var(--tile)] place-items-center rounded-[22%] text-on-tape transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transform-none"
        style={{ backgroundColor: color }}
      >
        <span
          aria-hidden="true"
          className="grid size-[64%] place-items-center transition-transform duration-300 group-hover:scale-[1.06] motion-reduce:transform-none"
        >
          {icon}
        </span>
      </span>

      {/* Touch screens: the name and tag stay in view under the tile. */}
      <span aria-hidden="true" className="game-tile-caption mt-2.5 flex flex-col items-center text-center">
        <span className="font-condensed text-[15px] font-extrabold leading-tight">{title}</span>
        {tag && (
          <span className="mt-0.5 font-condensed text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">
            {tag}
          </span>
        )}
      </span>

      {/* With a mouse: a card that opens under the tile on hover or keyboard focus. */}
      <span className="game-tile-details pointer-events-none absolute left-1/2 top-full z-10 mt-4 w-64 -translate-x-1/2 rounded-xl bg-sheet px-5 pb-4 pt-4 text-left text-[#f4f1ea] shadow-[0_14px_34px_-12px_rgb(10_12_16/0.55)] ring-1 ring-sheet-edge">
        <span
          aria-hidden="true"
          className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 rounded-[2px] bg-sheet"
        />
        <span className="flex items-center justify-between gap-3">
          <span aria-hidden="true" className="font-display text-[1.9rem] font-[900] leading-none">
            {title}
          </span>
          {tag && (
            <span
              id={tagId}
              className="closeups-tape shrink-0 bg-[var(--tier-4)] px-2.5 py-1 font-condensed text-xs font-extrabold uppercase tracking-[0.08em] text-on-tape"
            >
              {tag}
            </span>
          )}
        </span>
        <span id={blurbId} className="mt-2 block text-[15px] leading-snug text-[#f4f1ea]/75">
          {blurb}
        </span>
      </span>
    </Link>
  );
}
