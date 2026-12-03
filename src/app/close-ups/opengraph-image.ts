import { connection } from "next/server";

import { closeUpsShareCard } from "@/lib/collage/share-card";
import { utcIsoDate } from "@/lib/dates";
import { CARDS } from "@/lib/metadata";

export const alt = CARDS.closeUps.alt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * CloseUps' share preview, drawn from today's starter close-ups (by UTC, as the
 * server has no player calendar to go by). The CDN keeps it until the UTC day ends.
 */
export default async function Image() {
  await connection();
  const now = new Date();
  const untilMidnight = Math.ceil(
    (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime()) / 1000,
  );
  return new Response((await closeUpsShareCard(utcIsoDate(now))) as BodyInit, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": `public, max-age=0, s-maxage=${Math.min(untilMidnight, 3600)}`,
    },
  });
}
