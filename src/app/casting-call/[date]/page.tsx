import type { Metadata } from "next";
import { Suspense } from "react";

import { CastingCallGame } from "@/components/casting-call/CastingCallGame";
import { DailyShell } from "@/components/game/DailyShell";
import { CARDS, pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(
  "Casting call",
  "Eight actors' faces: name films they're in and cross them all out in as few guesses as you can.",
  CARDS.castingCall,
);

/** An earlier day's board, from the archive. */
export default function CastingCallDayPage({ params }: PageProps<"/casting-call/[date]">) {
  return (
    <DailyShell>
      <Suspense fallback={<div className="flex-1" />}>
        <Day params={params} />
      </Suspense>
    </DailyShell>
  );
}

async function Day({ params }: { params: PageProps<"/casting-call/[date]">["params"] }) {
  const { date } = await params;
  return <CastingCallGame date={date} />;
}
