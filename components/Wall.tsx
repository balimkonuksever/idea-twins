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
    <section className="py-12 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-5">
        <h2 className="font-display text-4xl leading-tight text-ink sm:text-5xl">
          Ideas in the room.
        </h2>
        <p className="flex items-center gap-2 text-sm text-muted">
          <span
            aria-hidden
            className={`size-2 rounded-full ${live ? "bg-live" : "bg-line"}`}
          />
          {ideas.length} {ideas.length === 1 ? "builder" : "builders"} so far
        </p>
      </div>

      {ideas.length === 0 ? (
        <p className="mt-8 rounded-md border border-dashed border-line px-6 py-12 text-center font-display text-xl italic text-muted">
          The room is quiet so far. Be the first idea on the wall.
        </p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea) => {
            const twin = idea.twin_id ? byId.get(idea.twin_id) : undefined;
            const isMe = idea.id === myId;
            const isMyTwin = idea.id === myTwinId;
            const accent = isMe
              ? "border-t-navy"
              : isMyTwin
                ? "border-t-tomato"
                : "border-t-honey";

            return (
              <li
                key={idea.id}
                className={`motion-safe:animate-fade-in flex flex-col rounded-md border border-t-[3px] border-line bg-paper px-6 pb-6 pt-5 ${accent}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-display text-2xl leading-tight text-ink">
                    {idea.name}
                  </p>
                  {isMe && (
                    <span className="shrink-0 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
                      You
                    </span>
                  )}
                  {isMyTwin && (
                    <span className="shrink-0 text-[0.7rem] font-semibold uppercase tracking-wider text-tomato-ink">
                      Your twin
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">
                  {idea.line}
                </p>
                <div className="mt-auto pt-5">
                  <div className="border-t border-line pt-4">
                    {twin ? (
                      <p className="text-sm font-semibold text-tomato-ink">
                        {twin.name} · {matchPercent(idea.twin_similarity)}% match
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-honey-ink">
                        One of a kind
                      </p>
                    )}
                    {idea.hint && (
                      <p className="mt-1 text-sm text-muted">{idea.hint}</p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
