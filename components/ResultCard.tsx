import type { ReactNode } from "react";
import { matchPercent, originalityPercent } from "@/lib/matching";
import type { Idea } from "@/lib/types";

type Props =
  | { status: "empty"; builderCount: number }
  | { status: "loading"; builderCount: number }
  | { status: "result"; me: Idea; twin: Idea | null; ideas: Idea[] };

/** Navy card with a thin gold inner border. Every state shares it. */
function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      aria-live="polite"
      className="relative flex h-full min-h-[26rem] flex-col justify-center rounded-lg bg-navy px-8 py-12 text-center text-cream shadow-[0_24px_48px_-28px_rgba(39,61,101,0.7)] sm:px-12"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-3 rounded-[3px] border border-honey/45"
      />
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-honey">
        {label}
      </p>
      {children}
    </section>
  );
}

/** Bottom row below a thin divider: a gold italic figure beside a short note. */
function Footnote({ figure, children }: { figure?: string; children: ReactNode }) {
  return (
    <div className="mt-9 border-t border-cream/15 pt-6">
      {figure ? (
        <div className="flex items-center justify-center gap-4 text-left">
          <span className="font-display text-4xl italic leading-none text-honey">
            {figure}
          </span>
          <span className="max-w-[12rem] text-sm leading-snug text-cream/80">
            {children}
          </span>
        </div>
      ) : (
        <p className="text-sm text-cream/75">{children}</p>
      )}
    </div>
  );
}

function Originality({ ideas, me }: { ideas: Idea[]; me: Idea }) {
  const pct = originalityPercent(ideas, me);
  if (pct === null) {
    return <Footnote>Your originality score appears once 5 builders are in.</Footnote>;
  }
  const note =
    pct === 0
      ? "Your idea has the closest twin in the room."
      : pct === 100
        ? "The most original idea in the room."
        : `More original than ${pct}% of the room.`;
  return <Footnote figure={`${pct}%`}>{note}</Footnote>;
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

export default function ResultCard(props: Props) {
  if (props.status === "loading") {
    const n = props.builderCount;
    return (
      <Frame label="Searching the room">
        <p className="mt-9 font-display text-5xl italic leading-tight motion-safe:animate-pulse">
          Striking a match…
        </p>
        <p className="mx-auto mt-5 max-w-xs text-sm leading-relaxed text-cream/75">
          {n > 0
            ? `Comparing your idea with ${n} ${n === 1 ? "builder" : "builders"}.`
            : "Comparing your idea with the room."}
        </p>
      </Frame>
    );
  }

  if (props.status === "empty") {
    const n = props.builderCount;
    return (
      <Frame label="Your twin">
        <p aria-hidden className="mt-8 font-display text-8xl italic leading-none text-honey">
          ?
        </p>
        <p className="mx-auto mt-6 max-w-sm font-display text-2xl italic leading-snug">
          Someone here might be building the same thing.
        </p>
        <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-cream/75">
          Share your idea and we&apos;ll compare it with every builder in the room.
        </p>
        {n > 0 ? (
          <Footnote figure={String(n)}>
            {n === 1 ? "builder is already in the room." : "builders are already in the room."}
          </Footnote>
        ) : (
          <Footnote>Be the first builder in the room.</Footnote>
        )}
      </Frame>
    );
  }

  const { me, twin, ideas } = props;

  if (!twin) {
    return (
      <Frame label="No twin yet">
        <p className="mt-9 font-display text-5xl italic leading-tight sm:text-6xl">
          You&apos;re an original.
        </p>
        <p className="mx-auto mt-5 max-w-xs text-base leading-relaxed text-cream/80">
          When someone with a close idea joins, they&apos;ll appear here, live.
        </p>
        <Originality ideas={ideas} me={me} />
      </Frame>
    );
  }

  return (
    <Frame label="It's a match!">
      <p className="mt-8 font-display text-8xl font-semibold leading-none sm:text-[6.5rem]">
        {matchPercent(me.twin_similarity)}
        <span className="ml-1 text-5xl">%</span>
      </p>
      <p className="mt-6 font-display text-3xl italic sm:text-4xl">
        You &amp; {twin.name}
      </p>
      <p className="mx-auto mt-5 max-w-xs font-display text-lg leading-relaxed text-cream/90">
        “{twin.line}”
      </p>
      <p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-cream/75">
        <PinIcon />
        {twin.hint || "No find-me hint, so call out their name!"}
      </p>
      <Originality ideas={ideas} me={me} />
    </Frame>
  );
}
