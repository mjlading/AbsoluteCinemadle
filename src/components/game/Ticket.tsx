import { TICKET_TIERS } from "@/config/scoring";
import { TICKET_NAMES, type Ticket } from "@/lib/game/tickets";

/** Each ticket's stock: its face and its ink. */
export const TICKET_LOOK: Record<Ticket, { face: string; ink: string }> = {
  gold: { face: "linear-gradient(140deg, #fde9a6 0%, #eec04a 60%, #f7d77c 100%)", ink: "#4a3500" },
  silver: { face: "linear-gradient(140deg, #eef0f3 0%, #b1b9c4 60%, #d8dce2 100%)", ink: "#2b3038" },
  bronze: { face: "linear-gradient(140deg, #f5c9a2 0%, #c98450 60%, #e5ac7c 100%)", ink: "#3a1c08" },
  wood: {
    face: "repeating-linear-gradient(96deg, rgb(0 0 0 / 0.06) 0 2px, transparent 2px 8px), linear-gradient(140deg, #ddb98a 0%, #a87849 60%, #c39462 100%)",
    ink: "#2e1a0b",
  },
};

/** The ticket's number: 1 for gold down to 4 for wood. */
export const ticketNumber = (ticket: Ticket) => TICKET_TIERS.indexOf(ticket) + 1;

/** A notch cut into the middle of each short side, like a torn-off cinema ticket. */
const notches = (r: number) =>
  `radial-gradient(circle at 0 50%, transparent ${r}px, #000 ${r + 0.5}px) left / 51% 100% no-repeat, ` +
  `radial-gradient(circle at 100% 50%, transparent ${r}px, #000 ${r + 0.5}px) right / 51% 100% no-repeat`;

const SIZES = {
  /** The end panel's: tilted, with a printed border. */
  lg: { box: "h-[52px] w-[80px] rounded-[6px] text-[30px]", notch: 6.5 },
  /** A chart row's label. */
  sm: { box: "h-[18px] w-[28px] rounded-[3px] text-[11px]", notch: 3.5 },
};

/**
 * A ticket stub with only its number on it (1 is gold), or an empty dashed stub for none.
 * Its accessible name is the ticket's name; `decorative` hides it where the name is said nearby.
 */
export function TicketStub({
  ticket,
  size = "lg",
  decorative = false,
  className = "",
}: {
  ticket: Ticket | null;
  size?: keyof typeof SIZES;
  decorative?: boolean;
  className?: string;
}) {
  const look = ticket ? TICKET_LOOK[ticket] : null;
  const { box, notch } = SIZES[size];
  const mask = notches(notch);
  const lg = size === "lg";
  return (
    // The notches are a mask, which would clip a box shadow, so the shadow is a filter on a wrapper.
    <div
      className={`shrink-0 ${lg ? "-rotate-6" : ""} ${lg && look ? "drop-shadow-[0_4px_5px_rgb(0_0_0/0.22)]" : ""} ${className}`}
    >
      <div
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : ticket ? TICKET_NAMES[ticket] : "No ticket"}
        aria-hidden={decorative || undefined}
        data-testid={lg ? "ticket" : undefined}
        data-ticket={ticket ?? "none"}
        style={{ background: look?.face, color: look?.ink, mask, WebkitMask: mask }}
        className={`relative grid place-items-center font-display font-[900] leading-none tabular-nums ${box} ${
          look ? "" : "border-2 border-dashed border-ink/25"
        }`}
      >
        {lg && look && (
          <span
            aria-hidden="true"
            className="absolute inset-x-[11px] inset-y-[5px] rounded-[3px] border border-current/20"
          />
        )}
        {ticket && ticketNumber(ticket)}
      </div>
    </div>
  );
}
