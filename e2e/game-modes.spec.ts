import { expect, test } from "@playwright/test";

// The home page's tiles in order: accessible name, address, and the tag (if any) that starts its description.
const GAMES: { name: string; href: string; tag?: string }[] = [
  { name: "CloseUps", href: "/close-ups" },
  { name: "Casting call", href: "/casting-call" },
  { name: "Ratings Cliff", href: "/ratings-cliff" },
  { name: "Warmer", href: "/warmer", tag: "In development" },
  { name: "Soundbytes", href: "/soundbytes/archive", tag: "Archived" },
];

test(
  "the home page has a tile per game whose details show on hover and focus, or under it on touch screens",
  { tag: "@phone" },
  async ({ page, hasTouch }) => {
    await page.goto("/");
    const tiles = page.getByRole("region", { name: "Games" }).getByRole("link");
    await expect(tiles).toHaveCount(GAMES.length);
    for (const [i, game] of GAMES.entries()) {
      await expect(tiles.nth(i)).toHaveAccessibleName(game.name);
      await expect(tiles.nth(i)).toHaveAttribute("href", game.href);
      await expect(tiles.nth(i)).toHaveAccessibleDescription(game.tag ? new RegExp(`^${game.tag} \\w`) : /^\w/);
    }

    // The details card is faded out, not removed, so "shown" means fully opaque.
    const details = (i: number) => tiles.nth(i).locator(".game-tile-details");
    if (hasTouch) {
      // No hover on a touch screen: each tile's name and tag stay in view under it.
      for (const [i, game] of GAMES.entries()) {
        await expect(tiles.nth(i).getByText(game.name, { exact: true }).filter({ visible: true })).toBeInViewport();
        if (game.tag) {
          await expect(tiles.nth(i).getByText(game.tag, { exact: true }).filter({ visible: true })).toBeInViewport();
        }
      }
    } else {
      await expect(details(3)).toHaveCSS("opacity", "0");
      await tiles.nth(3).hover();
      await expect(details(3)).toHaveCSS("opacity", "1");
      await expect(details(3)).toContainText("Warmer");
      await expect(details(3)).toContainText("In development");
      await page.mouse.move(0, 0);
      await expect(details(3)).toHaveCSS("opacity", "0");
    }

    await page.keyboard.press("Tab");
    await expect(tiles.first()).toBeFocused();
    if (!hasTouch) await expect(details(0)).toHaveCSS("opacity", "1");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/close-ups$/);
  },
);

test("old addresses redirect: the keyword collage to CloseUps, the retired daily game home, fixed Casting call boards to today", async ({
  page,
}) => {
  await page.goto("/daily");
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/keyword-collage/fixture1");
  await expect(page).toHaveURL(/\/close-ups\/fixture1$/);
  await page.goto("/keyword-collage");
  await expect(page).toHaveURL(/\/close-ups$/);
  await page.goto("/casting-call/4");
  await expect(page).toHaveURL(/\/casting-call$/);
});
