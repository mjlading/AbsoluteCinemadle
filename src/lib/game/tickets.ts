import { TICKET_TIERS } from "@/config/scoring";

export type Ticket = (typeof TICKET_TIERS)[number];

/** The ticket for a game that ended `steps` short of perfect; none for a loss (null) or past the last tier. */
export function ticketFor(steps: number | null): Ticket | null {
  return steps === null || steps < 0 ? null : (TICKET_TIERS[steps] ?? null);
}

export const TICKET_NAMES: Record<Ticket, string> = {
  gold: "Golden ticket",
  silver: "Silver ticket",
  bronze: "Bronze ticket",
  wood: "Wooden ticket",
};

const EMOJI: Record<Ticket, string> = { gold: "🥇", silver: "🥈", bronze: "🥉", wood: "🪵" };

export const ticketName = (ticket: Ticket | null) => (ticket ? TICKET_NAMES[ticket] : "No ticket");

/** The ticket as the share text's first line ends: "🥈 Silver ticket". */
export const ticketShareText = (ticket: Ticket | null) =>
  ticket ? `${EMOJI[ticket]} ${TICKET_NAMES[ticket]}` : "No ticket";

/** Every result, best first: the tickets, then none. */
export const TICKET_RESULTS: readonly (Ticket | null)[] = [...TICKET_TIERS, null];

/** A result's place, best first (0 is gold); no ticket comes last. */
export const ticketRank = (ticket: Ticket | null) => TICKET_RESULTS.indexOf(ticket);
