import QrCode from "./QrCode";
import { matchPercent } from "@/lib/matching";
import type { Idea } from "@/lib/types";

// A projector can't scroll: show the newest cards that fit on one screen.
const MAX_CARDS = 6;
const SHORT_SCREEN_CARDS = 4;

type Props = {
  ideas: Idea[];
  live: boolean;
  siteUrl: string;
};

function MoreLine({ count, className }: { count: number; className: string }) {
  if (count <= 0) return null;
  return (
    <p className={`mt-4 text-xl text-muted ${className}`}>+ {count} more in the room</p>
  );
}

/** ?screen=1: projector view for the live pitch. Big type, a QR code to join, the live wall. */
export default function BigScreen({ ideas, live, siteUrl }: Props) {
  const byId = new Map(ideas.map((idea) => [idea.id, idea]));
  const newestMatch = ideas.find((idea) => idea.twin_id && byId.has(idea.twin_id));
  const newestMatchTwin = newestMatch?.twin_id ? byId.get(newestMatch.twin_id) : undefined;
  const host = siteUrl.replace(/^https?:\/\//, "");
  const shown = ideas.slice(0, MAX_CARDS);

  return (
    <main className="mx-auto grid min-h-dvh max-w-[1800px] gap-12 px-10 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-center lg:gap-16 2xl:px-16 2xl:py-10">
      <section className="flex flex-col items-start">
        <p className="font-display text-4xl font-semibold leading-none tracking-tight">
          <span className="text-navy">Idea</span>
          <span className="italic text-tomato">Twins.</span>
        </p>
        <h1 className="mt-10 font-display text-7xl leading-[1.02] tracking-tight text-navy 2xl:text-8xl short:mt-6 short:text-6xl">
          <span className="block font-bold">Great minds</span>
          <span className="block italic text-tomato">ignite alike.</span>
        </h1>
        <p className="mt-6 max-w-xl text-balance text-2xl font-medium leading-snug text-navy 2xl:text-3xl short:mt-4">
          Who in this room is building the same thing as you?
        </p>

        <div className="relative mt-10 flex flex-col items-center rounded-lg bg-navy px-10 pb-8 pt-10 short:mt-6 short:pb-6 short:pt-7 text-center text-cream shadow-[0_24px_48px_-28px_rgba(39,61,101,0.7)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-3 rounded-[3px] border border-honey/45"
          />
          <div className="rounded-md bg-white p-3">
            <QrCode value={siteUrl} className="size-48 text-navy 2xl:size-64 short:size-36" />
          </div>
          <p className="mt-5 font-display text-3xl italic 2xl:text-4xl">
            Scan to find your twin
          </p>
          <p className="mt-1 text-xl text-cream/75">{host}</p>
        </div>
      </section>

      <section className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <h2 className="font-display text-5xl leading-tight text-ink 2xl:text-6xl">
            Ideas in the room.
          </h2>
          <p className="flex items-center gap-3 text-2xl text-muted">
            <span
              aria-hidden
              className={`size-3 rounded-full ${live ? "bg-live" : "bg-line"}`}
            />
            {ideas.length} {ideas.length === 1 ? "builder" : "builders"} so far
          </p>
        </div>

        {newestMatch && newestMatchTwin && (
          <div
            key={`${newestMatch.id}-${newestMatchTwin.id}`}
            className="motion-safe:animate-fade-in relative mt-5 flex items-center gap-6 rounded-lg bg-navy px-8 py-4 text-cream 2xl:mt-6 2xl:py-5"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-2 rounded-[3px] border border-honey/45"
            />
            <p className="shrink-0 text-base font-semibold uppercase tracking-[0.18em] text-honey 2xl:text-lg">
              It&apos;s a match!
            </p>
            <p className="min-w-0 flex-1 truncate font-display text-3xl italic 2xl:text-4xl">
              {newestMatch.name} &amp; {newestMatchTwin.name}
            </p>
            <p className="shrink-0 font-display text-5xl font-semibold leading-none">
              {matchPercent(newestMatch.twin_similarity)}
              <span className="ml-0.5 text-3xl">%</span>
            </p>
          </div>
        )}

        {shown.length === 0 ? (
          <p className="mt-8 rounded-md border border-dashed border-line px-8 py-16 text-center font-display text-4xl italic text-muted">
            Waiting for the first idea. Scan the code to be first.
          </p>
        ) : (
          <ul className="mt-5 grid gap-3 xl:grid-cols-2 2xl:mt-6 2xl:gap-4">
            {shown.map((idea, index) => {
              const twin = idea.twin_id ? byId.get(idea.twin_id) : undefined;
              return (
                <li
                  key={idea.id}
                  className={`motion-safe:animate-fade-in flex flex-col rounded-md border border-t-[3px] border-line bg-paper px-6 pb-5 pt-4 ${twin ? "border-t-tomato" : "border-t-honey"} ${index >= SHORT_SCREEN_CARDS ? "short:hidden" : ""}`}
                >
                  <p className="truncate font-display text-2xl text-ink 2xl:text-3xl">
                    {idea.name}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-lg leading-snug text-ink/80 2xl:text-2xl">
                    {idea.line}
                  </p>
                  <div className="mt-auto pt-3">
                    <p
                      className={`border-t border-line pt-3 text-lg font-semibold 2xl:text-xl ${twin ? "text-tomato-ink" : "text-honey-ink"}`}
                    >
                      {twin
                        ? `${twin.name} · ${matchPercent(idea.twin_similarity)}% match`
                        : "One of a kind"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <MoreLine count={ideas.length - MAX_CARDS} className="short:hidden" />
        <MoreLine count={ideas.length - SHORT_SCREEN_CARDS} className="hidden short:block" />
      </section>
    </main>
  );
}
