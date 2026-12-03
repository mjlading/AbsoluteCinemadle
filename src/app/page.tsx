import { GameTile } from "@/components/game-modes/GameTile";
import {
  CastingCallIcon,
  CloseUpsIcon,
  RaisedHand,
  RatingsCliffIcon,
  SoundbytesIcon,
  WarmerIcon,
} from "@/components/game-modes/GameIcons";
import { SiteFooter } from "@/components/game/SiteFooter";
import { SITE } from "@/config/site";

const GAMES = [
  {
    slug: "close-ups",
    title: "CloseUps",
    blurb: "Four close-ups, one keyword. Name the film.",
    color: "#8fd3e0",
    Icon: CloseUpsIcon,
    href: SITE.games.closeUps,
  },
  {
    slug: "casting-call",
    title: "Casting call",
    blurb: "Name films to cross out the whole cast.",
    color: "#f09cc3",
    Icon: CastingCallIcon,
    href: SITE.games.castingCall,
  },
  {
    slug: "ratings-cliff",
    title: "Ratings Cliff",
    blurb: "Name the TV series from its episode ratings.",
    color: "#a6d86e",
    Icon: RatingsCliffIcon,
    href: SITE.games.ratingsCliff,
  },
  {
    slug: "warmer",
    title: "Warmer",
    blurb: "Find the hidden film. Every guess says how close you are.",
    color: "#f4a259",
    tag: "In development",
    Icon: WarmerIcon,
    href: SITE.games.warmer,
  },
  {
    slug: "soundbytes",
    title: "Soundbytes",
    blurb: "Name the film by ear. Taking a break: replay the old boards.",
    color: "#f2c641",
    tag: "Archived",
    Icon: SoundbytesIcon,
    href: SITE.games.soundbytesArchive,
  },
];

/** The share card come to life: the logo between two raised hands, over one tile per game. */
export default function Home() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-[62rem] flex-1 flex-col justify-center overflow-x-clip px-4 pb-10 pt-12 sm:px-8 sm:pt-16">
        {/* The name's meme as a logo: the caption stacked small over big, between two raised hands. */}
        <header className="flex items-center justify-center gap-3 [--hand-size:3rem] sm:gap-6 sm:[--hand-size:4.25rem]">
          <RaisedHand side="left" className="shrink-0 text-ink" />
          <h1 className="text-center font-display font-[900] uppercase leading-[0.8] tracking-[0.01em] text-ink">
            <span className="block text-2xl tracking-[0.18em] sm:text-4xl">Absolute</span>
            <span className="block text-6xl sm:text-8xl">Cinemadle</span>
          </h1>
          <RaisedHand side="right" className="shrink-0 text-ink" />
        </header>

        <section aria-label="Games" className="game-tiles mt-12 sm:mt-16">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-6 sm:gap-6">
            {GAMES.map(({ Icon, ...game }) => (
              <li key={game.slug}>
                <GameTile {...game} icon={<Icon className="size-full" />} />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter wide />
    </>
  );
}
