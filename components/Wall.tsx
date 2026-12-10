import { matchPercent } from "@/lib/matching";
import type { Idea } from "@/lib/types";

type Props = {
  ideas: Idea[];
  myId: string | null;
  myTwinId: string | null;
  live: boolean;
};

export default function Wall({ ideas, myId, myTwinId, live }: Props) {
  const byId = new Map(ideas.map((idea) => [idea.id, idea]));

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-3xl font-extrabold">Live wall</h2>
        <p className="flex items-center gap-2 text-lg font-semibold">
          <span
            aria-hidden
            className={`size-2.5 rounded-full ${live ? "bg-green-500 motion-safe:animate-pulse" : "bg-ink/25"}`}
          />
          {ideas.length} {ideas.length === 1 ? "builder" : "builders"} so far
        </p>
      </div>

      {ideas.length === 0 ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-ink/25 p-6 text-center text-muted">
          No ideas yet. Be the first one on the wall!
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {ideas.map((idea) => {
            const twin = idea.twin_id ? byId.get(idea.twin_id) : undefined;
            const isMe = idea.id === myId;
            const isMyTwin = idea.id === myTwinId;
            const highlight = isMe
              ? "border-pink ring-4 ring-pink/25"
              : isMyTwin
                ? "border-violet ring-4 ring-violet/25"
                : "border-ink";

            return (
              <li
                key={idea.id}
                className={`motion-safe:animate-pop-in rounded-2xl border-2 bg-white p-4 sm:p-5 ${highlight}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-xl font-extrabold">
                    {idea.name}
                  </span>
                  {isMe && (
                    <span className="rounded-full bg-pink px-2 py-0.5 text-xs font-bold uppercase text-white">
                      You
                    </span>
                  )}
                  {isMyTwin && (
                    <span className="rounded-full bg-violet px-2 py-0.5 text-xs font-bold uppercase text-white">
                      Your twin
                    </span>
                  )}
                </div>
                <p className="mt-1 text-lg leading-snug">{idea.line}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-sm">
                  {twin ? (
                    <span className="rounded-full bg-violet/10 px-2.5 py-1 font-bold text-grape">
                      👯 Twin: {twin.name} · {matchPercent(idea.twin_similarity)}%
                    </span>
                  ) : (
                    <span className="rounded-full bg-lime/70 px-2.5 py-1 font-bold">
                      ✨ Original so far
                    </span>
                  )}
                  {idea.hint && (
                    <span className="rounded-full bg-ink/5 px-2.5 py-1 font-medium text-muted">
                      📍 {idea.hint}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
