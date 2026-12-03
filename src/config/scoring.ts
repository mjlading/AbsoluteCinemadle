/**
 * Every point value in the game. Players see tickets (below), not points: a score is what the server
 * stores for each finished game, one per result, which the placement chart turns into its ticket.
 * Nothing else may hardcode a score; import from here instead.
 */
export const POINTS = {
  closeUps: {
    /** Points for a win on the first clue's keyword, before the bonus. */
    start: 4,
    /** Each earlier miss or skip costs this much. */
    perMissOrSkip: -1,
    /** Extra points for a win on the very first guess. */
    firstClueBonus: 2,
  },
  /** Casting call, for the placement chart: a point per actor crossed out, and on a win one more per guess left over. */
  castingCall: {
    perFace: 1,
    perGuessLeftOnWin: 1,
  },
  /** Ratings Cliff: one point per series named right. */
  ratingsCliff: {
    perCorrect: 1,
  },
} as const;

/**
 * The tickets a finished daily earns, best first: what players see instead of points.
 * A game earns the ticket as many steps down as it fell short of perfect (CloseUps: misses
 * and skips before the right guess; Casting call: guesses over the board's fewest films;
 * Ratings Cliff: series missed). A loss, or falling further short, earns none.
 */
export const TICKET_TIERS = ["gold", "silver", "bronze", "wood"] as const;
