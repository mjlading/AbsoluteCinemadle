import { SITE } from "@/config/site";
import { fetchCastingCallDays } from "@/lib/casting-call/api";
import { castingCallNumber } from "@/lib/casting-call/day";
import { castingTicket, type CastingCallState } from "@/lib/casting-call/state";
import { ticketName } from "@/lib/game/tickets";
import { localIsoDate } from "@/lib/dates";
import type { ArchiveDay } from "@/lib/game/days";
import { readJson } from "@/lib/game/storage";

export const castingStorageKey = (boardId: string) => `casting-call:${boardId}`;

/** Every Casting call day up to today, newest first, with how this device left each. */
export async function castingCallDays(): Promise<ArchiveDay[]> {
  const today = localIsoDate();
  const { days } = await fetchCastingCallDays();
  return days
    .filter((d) => d.date <= today)
    .map((d) => {
      const state = readJson<{ state?: CastingCallState }>(castingStorageKey(d.id))?.state;
      const started = !!state && state.status !== "ready";
      return {
        date: d.date,
        href: d.date === today ? SITE.games.castingCall : `${SITE.games.castingCall}/${d.date}`,
        number: castingCallNumber(d.date),
        finished: started && state.status !== "playing",
        mark: !started
          ? "Play"
          : state.status === "playing"
            ? "In progress"
            : state.status === "won"
              ? state.par
                ? ticketName(castingTicket(state))
                : `Solved in ${state.guesses.length}`
              : "Missed",
      };
    });
}
