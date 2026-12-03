import { expect, test, type Page } from "@playwright/test";

// Played on today's Ratings Cliff fixture (e2e/fixtures/ratings-cliff.json), which needs no TMDB.
const ANSWERS = ["The Long Count", "The Understudies", "Second Wind", "The Tollkeepers", "Ferris Point"];

/** A token no other browser (or earlier run against the same database) has used. */
const freshToken = () => `e2e${Math.random().toString(36).slice(2)}aaaaaaaaaaaaaaaaaaaa`;

// Every game the suite finishes is recorded, all from one machine: an address of this file's own keeps
// its results clear of the hourly limit per network.
test.use({ extraHTTPHeaders: { "x-forwarded-for": `e2e-${Math.random().toString(36).slice(2)}` } });

async function finishRatingsCliff(page: Page) {
  await page.addInitScript(() => window.localStorage.setItem("ratings-cliff:help-seen", "true"));
  await page.goto("/ratings-cliff");
  await expect(page.getByRole("heading", { name: /Series 1 of 5/ })).toBeVisible({ timeout: 15_000 });
  for (const title of ANSWERS) {
    await page
      .getByRole("group", { name: "Which series is this?" })
      .getByRole("button", { name: title, exact: true })
      .click();
    await page.getByRole("button", { name: /^(Next series|See your score)$/ }).click();
  }
}

test(
  "a finished game shows how everyone did that day, with the player's own bar marked",
  { tag: "@phone" },
  async ({ page }) => {
    // Two other players who got none right, so this player is better than someone.
    const today = new Date().toLocaleDateString("sv");
    const { id } = await (await page.request.get(`/api/ratings-cliff/day/${today}`)).json();
    for (let i = 0; i < 2; i++) {
      const wrong = {
        boardId: id,
        token: freshToken(),
        moves: { game: "ratings-cliff", picks: ["x", "y", "z", "w", "v"] },
      };
      expect((await page.request.post("/api/placement", { data: wrong })).ok()).toBe(true);
    }

    await finishRatingsCliff(page);
    const chart = page.getByRole("region", { name: "How everyone did" });
    await expect(chart).toContainText(/Better than \d+% of players/);
    const rows = chart.getByRole("list", { name: "Tickets, best first" }).getByRole("listitem");
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toContainText("Golden");
    await expect(rows.first()).toContainText("You");
    await expect(rows.filter({ hasText: "You" })).toHaveCount(1);
    await expect(rows.last()).toContainText(/None\s*([2-9]|\d{2,}) players/);
    await expect(chart.getByRole("paragraph").filter({ hasText: /^\d+ players$/ })).toBeVisible();
    // Nothing to fill in: no name box, no post button.
    await expect(chart.getByRole("textbox")).toHaveCount(0);

    // A reload shows the same, without counting the game twice.
    const before = await rows.first().textContent();
    await page.reload();
    await expect(rows.first()).toContainText("You");
    expect(await rows.first().textContent()).toBe(before);

    // The same browser playing the day again (say, after clearing its progress) keeps its first result.
    const replayed = await page.evaluate(async (boardId) => {
      const token = JSON.parse(window.localStorage.getItem("leaderboard:token")!);
      const moves = { game: "ratings-cliff", picks: ["x", "y", "z", "w", "v"] };
      const response = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ boardId, token, moves }),
      });
      return (await response.json()) as { mine: string | null };
    }, id);
    expect(replayed.mine).toBe("gold");
  },
);

test("the server scores the moves itself and refuses an unfinished game", async ({ request }) => {
  const today = new Date().toLocaleDateString("sv");
  const { id } = await (await request.get(`/api/ratings-cliff/day/${today}`)).json();
  const token = freshToken();
  const post = (picks: string[]) =>
    request.post("/api/placement", {
      data: { boardId: id, token, score: 999, moves: { game: "ratings-cliff", picks } },
    });

  expect((await post(["x", "y"])).status()).toBe(400);
  const response = await post(["x", "y", "z", "w", "v"]);
  expect(response.status()).toBe(200);
  const placement = await response.json();
  expect(placement.mine).toBeNull();
  expect(placement.bars.map((b: { ticket: string | null }) => b.ticket)).toEqual([
    "gold",
    "silver",
    "bronze",
    "wood",
    null,
  ]);
});

test("the old leaderboard page sends players home", async ({ page }) => {
  await page.goto("/leaderboard");
  await expect(page).toHaveURL(/\/$/);
});
