import QrCode from "./QrCode";
import { matchPercent } from "@/lib/matching";
import type { Idea } from "@/lib/types";

// A projector can't scroll: show the newest cards that fit on one screen.
const MAX_CARDS = 6;

type Props = {
  ideas: Idea[];
  live: boolean;
  siteUrl: string;
};

/** ?screen=1: projector view for the live pitch. Big text, a QR code to join, the live wall. */
export default function BigScreen({ ideas, live, siteUrl }: Props) {
  const byId = new Map(ideas.map((idea) => [idea.id, idea]));
  const newestMatch = ideas.find((idea) => idea.twin_id && byId.has(idea.twin_id));
  const newestMatchTwin = newestMatch?.twin_id ? byId.get(newestMatch.twin_id) : undefined;
  const host = siteUrl.replace(/^https?:\/\//, "");
  const shown = ideas.slice(0, MAX_CARDS);

  return (
    <main className="grid min-h-dvh gap-10 p-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14 lg:p-12">
      <section className="flex flex-col items-center justify-center text-center">
        <div aria-hidden className="text-7xl xl:text-8xl">
          👯
        </div>
        <h1 className="mt-2 font-display text-6xl font-extrabold tracking-tight xl:text-8xl">
          Idea Twins
        </h1>
        <p className="mt-4 max-w-xl text-balance font-display text-3xl font-bold leading-tight xl:text-4xl">
          Who in this room is building the{" "}
          <span className="rounded-lg bg-lime px-2">same thing</span> as you?
        </p>
        <div className="mt-8 rounded-3xl border-2 border-ink bg-white p-4 shadow-[8px_8px_0_var(--color-ink)]">
          <QrCode value={siteUrl} className="size-56 text-ink xl:size-72" />
        </div>
        <p className="mt-6 font-display text-3xl font-extrabold">
          Scan to find your twin
        </p>
        <p className="mt-1 text-2xl font-semibold text-muted">{host}</p>
      </section>

      <section className="flex min-w-0 flex-col justify-center">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-5xl font-extrabold">Live wall</h2>
          <p className="flex items-center gap-3 font-display text-3xl font-bold">
            <span
              aria-hidden
              className={`size-4 rounded-full ${live ? "bg-green-500 motion-safe:animate-pulse" : "bg-ink/25"}`}
            />
            {ideas.length} {ideas.length === 1 ? "builder" : "builders"} so far
          </p>
        </div>

        {newestMatch && newestMatchTwin && (
          <p
            key={`${newestMatch.id}-${newestMatchTwin.id}`}
            className="motion-safe:animate-pop-in mt-6 rounded-2xl border-2 border-ink bg-violet px-6 py-4 font-display text-3xl font-extrabold text-white shadow-[6px_6px_0_var(--color-ink)]"
          >
            👯 Newest twins: {newestMatch.name} &amp; {newestMatchTwin.name} ·{" "}
            {matchPercent(newestMatch.twin_similarity)}%
          </p>
        )}

        {shown.length === 0 ? (
          <p className="mt-8 rounded-3xl border-2 border-dashed border-ink/30 p-12 text-center font-display text-4xl font-bold text-muted">
            Waiting for the first idea. Scan the code!
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 xl:grid-cols-2">
            {shown.map((idea) => {
              const twin = idea.twin_id ? byId.get(idea.twin_id) : undefined;
              return (
                <li
                  key={idea.id}
                  className="motion-safe:animate-pop-in rounded-2xl border-2 border-ink bg-white p-5"
                >
                  <p className="font-display text-3xl font-extrabold">{idea.name}</p>
                  <p className="mt-1 line-clamp-3 text-2xl leading-snug">{idea.line}</p>
                  <p className="mt-3 text-xl font-bold">
                    {twin ? (
                      <span className="text-grape">
                        👯 Twin: {twin.name} · {matchPercent(idea.twin_similarity)}%
                      </span>
                    ) : (
                      <span>✨ Original so far</span>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        )}

        {ideas.length > MAX_CARDS && (
          <p className="mt-4 text-2xl font-semibold text-muted">
            + {ideas.length - MAX_CARDS} more on the wall
          </p>
        )}
      </section>
    </main>
  );
}
