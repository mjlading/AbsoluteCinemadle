import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

import { revealOrder } from "./order";
import { getCollagePuzzleByDate } from "./source";
import { renderTileImage } from "./tile-image";
import type { CollageTile } from "./types";

/*
 * CloseUps' share preview (Reddit, Discord and the like): the day's starter
 * collage, the four close-ups every player sees first, pasted into a branded
 * frame. Nothing on it names the film, and the close-ups are the same square
 * crops the game serves. The frame is drawn with the site's own fonts (the
 * server has none to write with), so the card carries no day-specific text.
 */

const DIR = join(process.cwd(), "src/lib/collage/share-card");
/** The dark slot in the frame that the close-ups fill; matches the script that drew them. */
const GRID = { left: 600, top: 39, size: 552, gap: 8, radius: 22 };
const TILE = (GRID.size - GRID.gap) / 2;

/** The card for a day, or the plain CloseUps card when that day has no puzzle or a picture fails to load. */
export async function closeUpsShareCard(date: string): Promise<Uint8Array> {
  try {
    const puzzle = await getCollagePuzzleByDate(date);
    if (puzzle) return await composeCard(revealOrder(puzzle.keywords)[0].tiles);
  } catch (error) {
    console.error(`Could not draw the CloseUps share card for ${date}`, error);
  }
  return new Uint8Array(await readFile(join(DIR, "fallback.png")));
}

async function composeCard(tiles: CollageTile[]): Promise<Uint8Array> {
  const pictures = await Promise.all(
    tiles.slice(0, 4).map(async (tile) => {
      const image = tile.image.kind === "tmdb" ? { ...tile.image, source: "backdrop" as const } : tile.image;
      const { body } = await renderTileImage(image, "small");
      return sharp(body).resize(TILE, TILE, { fit: "cover" }).png().toBuffer();
    }),
  );

  const corners = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${GRID.size}" height="${GRID.size}"><rect width="100%" height="100%" rx="${GRID.radius}"/></svg>`,
  );
  const grid = await sharp({
    create: { width: GRID.size, height: GRID.size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      ...pictures.map((input, i) => ({
        input,
        left: (i % 2) * (TILE + GRID.gap),
        top: Math.floor(i / 2) * (TILE + GRID.gap),
      })),
      { input: corners, blend: "dest-in" as const },
    ])
    .png()
    .toBuffer();

  const card = await sharp(join(DIR, "frame.png"))
    .composite([{ input: grid, left: GRID.left, top: GRID.top }])
    .png()
    .toBuffer();
  return new Uint8Array(card);
}
