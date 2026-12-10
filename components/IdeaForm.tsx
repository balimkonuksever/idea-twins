"use client";

import { useState, type FormEvent } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import type { Idea } from "@/lib/types";

export type SubmitResult = {
  idea: Idea;
  twin: Idea | null;
  similarity: number | null;
};

type Props = {
  disabled?: boolean;
  onSubmitted: (result: SubmitResult) => void;
};

const inputClass =
  "mt-1.5 w-full rounded-xl border-2 border-ink/80 bg-cream/50 px-3.5 py-3 text-base outline-none transition placeholder:text-muted/70 focus:border-violet focus:bg-white focus:ring-4 focus:ring-violet/20";

const labelClass = "text-sm font-bold uppercase tracking-wide";

export default function IdeaForm({ disabled, onSubmitted }: Props) {
  const [name, setName] = useState("");
  const [line, setLine] = useState("");
  const [hint, setHint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) {
      setError("This page isn't connected to Supabase yet.");
      return;
    }

    setSubmitting(true);
    setError(null);
    const { data, error: invokeError } =
      await supabase.functions.invoke<SubmitResult>("submit-idea", {
        body: { name, line, hint },
      });
    setSubmitting(false);

    if (invokeError || !data) {
      let message = "Something went wrong. Please try again.";
      if (invokeError instanceof FunctionsHttpError) {
        try {
          const body = await invokeError.context.json();
          if (typeof body?.error === "string") message = body.error;
        } catch {
          // keep the generic message
        }
      }
      setError(message);
      return;
    }

    setLine("");
    onSubmitted(data);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-7"
    >
      <label className="block">
        <span className={labelClass}>Your first name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={40}
          autoComplete="given-name"
          placeholder="Jisoo"
          className={inputClass}
        />
      </label>

      <label className="mt-5 block">
        <span className={labelClass}>What are you building tonight?</span>
        <textarea
          value={line}
          onChange={(e) => setLine(e.target.value)}
          required
          minLength={5}
          maxLength={160}
          rows={3}
          placeholder="What it does and who it's for, e.g. a habit tracker that pairs students with an accountability buddy"
          className={`${inputClass} resize-none leading-snug`}
        />
        <span className="mt-1 flex justify-between text-sm text-muted">
          <span>English works best.</span>
          <span>{line.length}/160</span>
        </span>
      </label>

      <label className="mt-4 block">
        <span className={labelClass}>
          Find me{" "}
          <span className="font-medium normal-case tracking-normal text-muted">
            (optional)
          </span>
        </span>
        <input
          value={hint}
          onChange={(e) => setHint(e.target.value)}
          maxLength={60}
          placeholder="red hoodie, back row"
          className={inputClass}
        />
      </label>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-pink/10 px-3 py-2 text-sm font-semibold text-berry"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={disabled || submitting}
        className="mt-6 w-full rounded-2xl border-2 border-ink bg-pink px-5 py-4 font-display text-xl font-extrabold text-white shadow-[4px_4px_0_var(--color-ink)] transition hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Finding your twin…" : "Find my twin 👯"}
      </button>
    </form>
  );
}
