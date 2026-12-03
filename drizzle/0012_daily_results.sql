CREATE TABLE "daily_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"game" text NOT NULL,
	"date" date NOT NULL,
	"token_hash" text NOT NULL,
	"score" smallint NOT NULL,
	"ip_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "daily_results_game_date_token_hash_unique" UNIQUE("game","date","token_hash")
);
--> statement-breakpoint
CREATE INDEX "daily_results_ip_hash_created_at_index" ON "daily_results" USING btree ("ip_hash","created_at");--> statement-breakpoint
-- The named leaderboard's results, without the names: the first result each browser posted each day.
INSERT INTO "daily_results" ("game", "date", "token_hash", "score", "ip_hash", "created_at")
SELECT e."game", e."date", p."token_hash", e."score", e."ip_hash", e."created_at"
FROM "leaderboard_entries" e
JOIN "leaderboard_players" p ON p."id" = e."player_id"
ORDER BY e."created_at"
ON CONFLICT DO NOTHING;
