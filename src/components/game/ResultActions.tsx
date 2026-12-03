"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { localIsoDate } from "@/lib/dates";
import { nextUnfinishedDay, type GameDay } from "@/lib/game/days";

const ROW_BUTTON =
  "flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-condensed font-extrabold tracking-[0.02em] transition-colors";

/** Copies the result as text, and says so on the button for a moment. Small: most players never share. */
export function ShareButton({ shareText }: { shareText: () => string }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function share() {
    try {
      await navigator.clipboard.writeText(shareText());
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={`${ROW_BUTTON} w-[7.25rem] shrink-0 px-3 text-[15px] text-ink-soft ring-1 ring-inset ring-ink/15 hover:text-ink hover:ring-ink/40`}
    >
      {copied !== "failed" && (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={copied === "yes" ? "M5 12.5l4.5 4.5L19 7.5" : "M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v5.5h14V13"} />
        </svg>
      )}
      {copied === "yes" ? "Copied" : copied === "failed" ? "Couldn't copy" : "Share"}
    </button>
  );
}

/**
 * The day to go on to once this one is over (see nextUnfinishedDay): undefined
 * while the game's days load, null when this device has finished every one.
 */
export function useNextDay(load: () => Promise<GameDay[]>, current: string | null): GameDay | null | undefined {
  const [next, setNext] = useState<GameDay | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    load().then(
      (days) => !cancelled && setNext(nextUnfinishedDay(days, current, localIsoDate())),
      () => !cancelled && setNext(null),
    );
    return () => {
      cancelled = true;
    };
  }, [load, current]);

  return next;
}

/**
 * One press on to the next day to play. With none left it opens the archive, or,
 * for a game without one, says so. `reload` loads the page afresh, for a game
 * that reads its day from the address only when it starts.
 */
export function KeepPlaying({
  next,
  archiveHref,
  reload = false,
}: {
  next: GameDay | null | undefined;
  archiveHref?: string;
  reload?: boolean;
}) {
  const wide = `${ROW_BUTTON} min-w-0 flex-1 px-4 text-[17px]`;
  if (next === undefined) {
    // Holds the row's shape for the moment the days take to load.
    return <span aria-hidden="true" className={`${wide} invisible`} />;
  }
  if (next === null) {
    return archiveHref ? (
      <Link href={archiveHref} className={`${wide} bg-ink/7 hover:bg-ink/12`}>
        Previous days
      </Link>
    ) : (
      <p className={`${wide} font-bold text-ink-soft`}>All caught up</p>
    );
  }
  const Anchor = reload ? "a" : Link;
  return (
    <Anchor href={next.href} className={`${wide} bg-ink text-table hover:bg-ink/85`}>
      Keep playing
      {next.number && <span className="text-table/60">#{next.number}</span>}
      <span aria-hidden="true">→</span>
    </Anchor>
  );
}

/**
 * The ways on from a finished daily game, the same in every game: Keep playing
 * opens the next day this device hasn't finished, and Share copies the result.
 * The archive stays a press away in the top bar.
 */
export function ResultActions({
  shareText,
  days,
  current,
  archiveHref,
}: {
  shareText: () => string;
  /** The game's days up to today; a module-level function, so it loads once. */
  days: () => Promise<GameDay[]>;
  /** The day just played. */
  current: string | null;
  archiveHref: string;
}) {
  const next = useNextDay(days, current);
  return (
    <div className="flex gap-2">
      <KeepPlaying next={next} archiveHref={archiveHref} />
      <ShareButton shareText={shareText} />
    </div>
  );
}
