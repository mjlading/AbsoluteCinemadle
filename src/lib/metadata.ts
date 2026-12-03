import type { Metadata } from "next";

import { SITE } from "@/config/site";

/**
 * The share cards: where each segment's `opengraph-image` is served, with its alt text.
 * CloseUps' is drawn per day from that day's close-ups, so it has no file extension.
 */
export const CARDS = {
  site: { url: "/opengraph-image.png", alt: "Absolute Cinemadle: daily film and TV puzzles" },
  closeUps: {
    url: "/close-ups/opengraph-image",
    alt: "Today's CloseUps: four close-ups, one keyword. Name the movie/series.",
  },
  castingCall: {
    url: "/casting-call/opengraph-image.png",
    alt: "Casting call: name films to cross out the whole cast.",
  },
  ratingsCliff: {
    url: "/ratings-cliff/opengraph-image.png",
    alt: "Ratings Cliff: name the TV series from its episode ratings.",
  },
} as const;

/**
 * A page's title and description, and the same as its share preview on Reddit,
 * Discord and the like. A page that sets `openGraph` replaces the layout's whole
 * object, so every page builds it here.
 *
 * The preview's picture is the `opengraph-image` beside the page; a page
 * deeper down (a game's archive or earlier day) names its game's card with
 * `card`, since a page's own `openGraph` drops the one from the segment above.
 */
export function pageMetadata(title: string, description: string, card?: { url: string; alt: string }): Metadata {
  return {
    title: `${title} | ${SITE.name}`,
    description,
    openGraph: {
      title,
      description,
      siteName: SITE.name,
      type: "website",
      ...(card && { images: [{ url: card.url, width: 1200, height: 630, alt: card.alt }] }),
    },
  };
}
