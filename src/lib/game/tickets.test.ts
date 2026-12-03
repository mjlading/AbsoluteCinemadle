import { describe, expect, it } from "vitest";

import { ticketFor, ticketRank, ticketShareText } from "./tickets";

describe("tickets", () => {
  it("steps down a tier for each step short of perfect", () => {
    expect([0, 1, 2, 3].map(ticketFor)).toEqual(["gold", "silver", "bronze", "wood"]);
  });

  it("gives none for a loss or past the last tier", () => {
    expect(ticketFor(null)).toBeNull();
    expect(ticketFor(4)).toBeNull();
  });

  it("ranks no ticket last", () => {
    expect(ticketRank("gold")).toBe(0);
    expect(ticketRank(null)).toBeGreaterThan(ticketRank("wood"));
  });

  it("writes the share line", () => {
    expect(ticketShareText("silver")).toBe("🥈 Silver ticket");
    expect(ticketShareText(null)).toBe("No ticket");
  });
});
