import type { Idea } from "@/lib/types";

type Props = {
  me: Idea;
  onAddAnother: () => void;
};

/** Left column after you submit: your idea, as the room sees it. */
export default function MyIdeaPanel({ me, onAddAnother }: Props) {
  return (
    <div>
      <h2 className="font-display text-4xl leading-tight text-ink">
        You&apos;re in the room.
      </h2>
      <p className="mt-2 text-sm text-muted">
        Keep this page open. If a closer twin joins, your match updates live.
      </p>
      <figure className="mt-8 border-l-2 border-tomato pl-5">
        <blockquote className="font-display text-2xl italic leading-snug text-navy">
          “{me.line}”
        </blockquote>
        <figcaption className="mt-3 text-sm text-muted">
          <span className="font-semibold text-ink">{me.name}</span>
          {me.hint ? ` · ${me.hint}` : ""}
        </figcaption>
      </figure>
      <button
        type="button"
        onClick={onAddAnother}
        className="mt-8 text-sm font-semibold text-tomato-ink underline underline-offset-4"
      >
        Submit another idea
      </button>
    </div>
  );
}
