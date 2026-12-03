import { describe, expect, it } from "vitest";

import { nextUnfinishedDay } from "./days";

const day = (date: string, finished = false) => ({ date, finished });

describe("nextUnfinishedDay", () => {
  const today = "2026-12-03";

  it("goes to today's day first, then the newest earlier one", () => {
    const days = [day("2026-12-01"), day("2026-12-03"), day("2026-12-02")];
    expect(nextUnfinishedDay(days, "2026-11-20", today)?.date).toBe("2026-12-03");
    expect(nextUnfinishedDay(days, "2026-12-03", today)?.date).toBe("2026-12-02");
  });

  it("skips finished days but not ones left half-played", () => {
    const days = [day("2026-12-03", true), day("2026-12-02", true), day("2026-12-01"), day("2026-11-30")];
    expect(nextUnfinishedDay(days, "2026-12-03", today)?.date).toBe("2026-12-01");
  });

  it("never offers a day still ahead of the player's own date", () => {
    expect(nextUnfinishedDay([day("2026-12-04"), day("2026-12-01")], "2026-12-03", today)?.date).toBe("2026-12-01");
  });

  it("has nothing to offer once every other day is finished", () => {
    expect(nextUnfinishedDay([day("2026-12-03"), day("2026-12-02", true)], "2026-12-03", today)).toBeNull();
    expect(nextUnfinishedDay([], null, today)).toBeNull();
  });
});
