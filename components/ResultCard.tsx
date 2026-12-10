import { matchPercent, originalityPercent } from "@/lib/matching";
import type { Idea } from "@/lib/types";

type Props = {
  me: Idea;
  twin: Idea | null;
  ideas: Idea[];
  onAddAnother: () => void;
};

export default function ResultCard({ me, twin, ideas, onAddAnother }: Props) {
  const originality = originalityPercent(ideas, me);

  return (
    <section
      aria-live="polite"
      // Re-animates whenever the twin changes live.
      key={twin?.id ?? "original"}
      className="motion-safe:animate-pop-in rounded-3xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0_var(--color-violet)] sm:p-7"
    >
      {twin ? (
        <>
          <p className="text-sm font-bold uppercase tracking-wide text-grape">
            👯 Your idea twin
          </p>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="font-display text-4xl font-extrabold">{twin.name}</h2>
            <span className="rounded-full bg-violet px-3 py-1 font-display text-lg font-extrabold text-white">
              {matchPercent(me.twin_similarity)}% match
            </span>
          </div>
          <p className="mt-3 text-lg leading-snug">“{twin.line}”</p>
          <p className="mt-4 rounded-xl bg-lime/70 px-3 py-2 font-semibold">
            📍{" "}
            {twin.hint
              ? `Find them: ${twin.hint}`
              : "No find-me hint, so shout their name!"}
          </p>
        </>
      ) : (
        <>
          <p className="text-sm font-bold uppercase tracking-wide text-berry">
            Your result
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            No twin yet, you&apos;re an original. 🦄
          </h2>
          <p className="mt-2 text-muted">
            When someone with a close idea joins, they&apos;ll pop up here live.
          </p>
        </>
      )}

      {originality !== null && (
        <p className="mt-4 font-display text-xl font-bold">
          {originality === 0 ? (
            <>Your idea has the closest twin in the room 👀</>
          ) : originality === 100 ? (
            <>The most original idea in the room 🦄</>
          ) : (
            <>
              More original than{" "}
              <span className="rounded-lg bg-lime px-1.5">{originality}%</span>{" "}
              of the room
            </>
          )}
        </p>
      )}

      <div className="mt-5 border-t-2 border-dashed border-ink/15 pt-3 text-sm text-muted">
        <span className="font-semibold text-ink">{me.name}</span>: “{me.line}”
        <button
          type="button"
          onClick={onAddAnother}
          className="ml-2 font-semibold text-grape underline underline-offset-2"
        >
          Submit another idea
        </button>
      </div>
    </section>
  );
}
