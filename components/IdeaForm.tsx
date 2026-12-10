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
  onSubmittingChange?: (submitting: boolean) => void;
};

const inputClass =
  "mt-2 block min-h-11 w-full rounded-md border border-line bg-paper px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted/60 focus:border-navy focus:ring-2 focus:ring-navy/15";

const labelClass = "text-sm font-semibold text-ink";

export default function IdeaForm({ disabled, onSubmitted, onSubmittingChange }: Props) {
  const [name, setName] = useState("");
  const [line, setLine] = useState("");
  const [hint, setHint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setBusy(busy: boolean) {
    setSubmitting(busy);
    onSubmittingChange?.(busy);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) {
      setError("This page isn't connected to Supabase yet.");
      return;
    }

    setBusy(true);
    setError(null);
    const { data, error: invokeError } =
      await supabase.functions.invoke<SubmitResult>("submit-idea", {
        body: { name, line, hint },
      });
    setBusy(false);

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
    <form onSubmit={handleSubmit}>
      <h2 className="font-display text-4xl leading-tight text-ink">
        What&apos;s your idea?
      </h2>
      <p className="mt-2 text-sm text-muted">
        Three little details. One unexpected connection.
      </p>

      <label className="mt-8 block">
        <span className={labelClass}>Your first name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={40}
          autoComplete="given-name"
          placeholder="e.g. Jisoo"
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
          placeholder="What does it do, and who is it for?"
          className={`${inputClass} resize-none leading-relaxed`}
        />
        <span className="mt-1.5 block text-right text-xs text-muted">
          {line.length}/160
        </span>
      </label>

      <label className="mt-2 block">
        <span className={labelClass}>
          Find me <span className="font-normal text-muted">(optional)</span>
        </span>
        <input
          value={hint}
          onChange={(e) => setHint(e.target.value)}
          maxLength={60}
          placeholder="Red hoodie, back row"
          className={inputClass}
        />
      </label>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-tomato-ink">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={disabled || submitting}
        className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-tomato px-5 text-base font-semibold text-white transition hover:bg-tomato-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          "Striking a match…"
        ) : (
          <>
            Find my twin <span aria-hidden>→</span>
          </>
        )}
      </button>
      <p className="mt-3 text-xs text-muted">
        English works best. No account needed.
      </p>
    </form>
  );
}
