import { SITE } from "@/config/site";
import { localIsoDate } from "@/lib/dates";
import type { ArchiveDay } from "@/lib/game/days";
import { readJson } from "@/lib/game/storage";
import { fetchRatingsCliffDays } from "@/lib/ratings-cliff/api";
import { ratingsCliffNumber } from "@/lib/ratings-cliff/day";
import { isFinished, ratingsCliffTicket, type RatingsCliffState } from "@/lib/ratings-cliff/state";
import { ticketName } from "@/lib/game/tickets";

export const ratingsCliffStorageKey = (boardId: string) => `ratings-cliff:${boardId}`;

/** Every Ratings Cliff day up to today, newest first, with how this device left each. */
export async function ratingsCliffDays(): Promise<ArchiveDay[]> {
  const today = localIsoDate();
  const { days } = await fetchRatingsCliffDays();
  return days
    .filter((d) => d.date <= today)
    .map((d) => {
      const state = readJson<{ state?: RatingsCliffState }>(ratingsCliffStorageKey(d.id))?.state;
      const started = !!state && state.answers.length > 0;
      const finished = started && isFinished(state);
      return {
        date: d.date,
        href: d.date === today ? SITE.games.ratingsCliff : `${SITE.games.ratingsCliff}/${d.date}`,
        number: ratingsCliffNumber(d.date),
        finished,
        mark: !started
          ? "Play"
          : !finished
            ? "In progress"
            : ticketName(ratingsCliffTicket(state, state.answers.length)),
      };
    });
}
