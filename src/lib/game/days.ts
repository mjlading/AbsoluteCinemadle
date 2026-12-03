/** One day of a daily game, as this device left it. */
export interface GameDay {
  date: string;
  /** Where the day is played. */
  href: string;
  /** Its number in the dailies' shared count; a day before the launch has none. */
  number: number | null;
  /** Played to the end on this device. */
  finished: boolean;
}

/** A day as the game's archive lists it. */
export interface ArchiveDay extends GameDay {
  /** How this device left it: "Play", "In progress", or the result. */
  mark: string;
}

/**
 * The day to go on to once one is over: the newest day up to today that this
 * device hasn't finished, other than the one just played. So today's comes
 * first, then the archive from the newest down, picking up any left half-played.
 */
export function nextUnfinishedDay<T extends Pick<GameDay, "date" | "finished">>(
  days: readonly T[],
  current: string | null,
  today: string,
): T | null {
  let next: T | null = null;
  for (const day of days) {
    if (day.finished || day.date === current || day.date > today) continue;
    if (!next || day.date > next.date) next = day;
  }
  return next;
}
