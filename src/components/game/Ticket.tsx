import { TICKET_TIERS } from "@/config/scoring";
import { TICKET_NAMES, type Ticket } from "@/lib/game/tickets";

/** Each ticket's stock: its face, its ink, and the plain colour its chart bar takes. */
export const TICKET_LOOK: Record<Ticket, { face: string; ink: string; bar: string }> = {
  gold: { face: "linear-gradient(135deg, #fbe08a 0%, #e9b730 55%, #f6d36b 100%)", ink: "#3d2c00", bar: "#e3b23a" },
  silver: { face: "linear-gradient(135deg, #f4f6f9 0%, #b9c1cc 55%, #e3e7ec 100%)", ink: "#23272e", bar: "#a9b2be" },
  bronze: { face: "linear-gradient(135deg, #f0bb8d 0%, #bf7440 55%, #e0a06c 100%)", ink: "#2f1606", bar: "#c27c4a" },
  wood: {
    face: "repeating-linear-gradient(100deg, rgb(0 0 0 / 0.07) 0 2px, transparent 2px 9px), linear-gradient(135deg, #d4a873 0%, #9c6a3c 60%, #b8834f 100%)",
    ink: "#26150a",
    bar: "#9f6e41",
  },
};

/** The tier's short name, for the chart: "Golden", "Wooden". */
export const ticketShortName = (ticket: Ticket | null) => (ticket ? TICKET_NAMES[ticket].split(" ")[0] : "None");

/** Notches cut into both long sides, like a torn-off cinema ticket. */
const NOTCHES =
  "radial-gradient(circle at 0 50%, transparent 7px, #000 7.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 7px, #000 7.5px) right / 51% 100% no-repeat";

/**
 * A finished game's ticket: Golden, Silver, Bronze or Wooden, numbered by tier (No. 1 is gold),
 * or a blank stub for none. Its accessible name is the ticket's name.
 */
export function TicketStub({ ticket, className = "" }: { ticket: Ticket | null; className?: string }) {
  const look = ticket ? TICKET_LOOK[ticket] : null;
  const [first, second] = (ticket ? TICKET_NAMES[ticket] : "No ticket").split(" ");
  return (
    // The notches are cut with a mask, which would clip a box shadow, so the shadow is a filter on a wrapper.
    <div className={`shrink-0 ${look ? "drop-shadow-[0_5px_6px_rgb(0_0_0/0.28)]" : ""} ${className}`}>
      <div
        role="img"
        aria-label={ticket ? TICKET_NAMES[ticket] : "No ticket"}
        data-testid="ticket"
        data-ticket={ticket ?? "none"}
        style={{ background: look?.face, color: look?.ink, mask: NOTCHES, WebkitMask: NOTCHES }}
        className={`flex h-[60px] w-[124px] items-stretch ${look ? "" : "bg-ink/8 text-ink-soft"}`}
      >
        <span className="grid w-[30px] shrink-0 place-items-center border-r-2 border-dashed border-current/30">
          <span className="-rotate-90 whitespace-nowrap font-condensed text-[11px] font-extrabold tracking-[0.08em]">
            {ticket && `No. ${TICKET_TIERS.indexOf(ticket) + 1}`}
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col justify-center pl-2.5 pr-3">
          <span className="font-condensed text-[9px] font-extrabold uppercase leading-none tracking-[0.16em] opacity-70">
            {ticket ? "Admit one" : "Not this time"}
          </span>
          <span className="mt-1 font-display text-[22px] font-[900] uppercase leading-[0.85]">{first}</span>
          <span className="font-condensed text-[11px] font-extrabold uppercase leading-none tracking-[0.12em]">
            {second}
          </span>
        </span>
      </div>
    </div>
  );
}
