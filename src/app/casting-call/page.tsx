import type { Metadata } from "next";

import { CastingCallGame } from "@/components/casting-call/CastingCallGame";
import { DailyShell } from "@/components/game/DailyShell";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(
  "Casting call",
  "Eight actors' faces: name films they're in and cross them all out. A new board every day.",
);

/** Today's board, by the player's own calendar; played or not, this is where the game lives. */
export default function CastingCallTodayPage() {
  return (
    <DailyShell>
      <CastingCallGame />
    </DailyShell>
  );
}
