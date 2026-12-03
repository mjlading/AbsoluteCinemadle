import { SITE } from "@/config/site";
import { fetchCollageDays } from "@/lib/collage/api";
import { closeUpsNumber } from "@/lib/collage/day";
import { collageTicket, type CollageState } from "@/lib/collage/state";
import { ticketName } from "@/lib/game/tickets";
import { localIsoDate } from "@/lib/dates";
import type { ArchiveDay } from "@/lib/game/days";
import { readJson } from "@/lib/game/storage";

export const closeUpsStorageKey = (puzzleId: string) => `close-ups:${puzzleId}`;

/** Every CloseUps day up to today, newest first, with how this device left each. */
export async function closeUpsDays(): Promise<ArchiveDay[]> {
  const today = localIsoDate();
  const { days } = await fetchCollageDays();
  return days
    .filter((d) => d.date <= today)
    .map((d) => {
      const state = readJson<{ state?: CollageState }>(closeUpsStorageKey(d.id))?.state;
      return {
        date: d.date,
        href: d.date === today ? SITE.games.closeUps : `${SITE.games.closeUps}/${d.date}`,
        number: closeUpsNumber(d.date),
        finished: !!state && state.status !== "playing",
        mark: !state
          ? "Play"
          : state.status === "playing"
            ? "In progress"
            : state.status === "won"
              ? ticketName(collageTicket(state))
              : "Missed",
      };
    });
}
