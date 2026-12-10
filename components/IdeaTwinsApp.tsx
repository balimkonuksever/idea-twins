"use client";

import { useRef, useState, useSyncExternalStore, type RefObject } from "react";
import BigScreen from "./BigScreen";
import Hero from "./Hero";
import IdeaForm, { type SubmitResult } from "./IdeaForm";
import MyIdeaPanel from "./MyIdeaPanel";
import ResultCard from "./ResultCard";
import SiteHeader from "./SiteHeader";
import Wall from "./Wall";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useIdeas } from "@/lib/useIdeas";

const MY_ID_KEY = "idea-twins:my-idea-id";

// "My idea id" lives in localStorage so my result card survives reloads.
// Every access is wrapped: private browsing or blocked storage must not break the page.
function readMyId(): string | null {
  try {
    return localStorage.getItem(MY_ID_KEY);
  } catch {
    return null;
  }
}

function saveMyId(id: string) {
  try {
    localStorage.setItem(MY_ID_KEY, id);
  } catch {
    // the card still works for this visit
  }
}

function subscribeToStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

// ?screen=1 and the site origin are read once on the client (the static HTML is the normal page).
const subscribeToNothing = () => () => {};
const readScreenMode = () =>
  new URLSearchParams(window.location.search).get("screen") === "1";
const readOrigin = () => window.location.origin;

// Phones stack the two columns, so after a change we scroll the part that changed into view.
function revealOnPhone(target: RefObject<HTMLElement | null>) {
  if (!window.matchMedia("(max-width: 1023px)").matches) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(() => {
    target.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, 50);
}

export default function IdeaTwinsApp() {
  const { ideas, loaded, live, loadError, upsert } = useIdeas();
  const [formOpen, setFormOpen] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const storedId = useSyncExternalStore(subscribeToStorage, readMyId, () => null);
  const myId = submittedId ?? storedId;
  const screenMode = useSyncExternalStore(subscribeToNothing, readScreenMode, () => false);
  const origin = useSyncExternalStore(subscribeToNothing, readOrigin, () => "");

  if (screenMode) {
    return <BigScreen ideas={ideas} live={live} siteUrl={origin} />;
  }

  function handleSubmitted(result: SubmitResult) {
    saveMyId(result.idea.id);
    setSubmittedId(result.idea.id);
    upsert(result.twin ? [result.idea, result.twin] : [result.idea]);
    setFormOpen(false);
    revealOnPhone(resultRef);
  }

  function handleAddAnother() {
    setFormOpen(true);
    revealOnPhone(formRef);
  }

  const myIdea = myId ? (ideas.find((idea) => idea.id === myId) ?? null) : null;
  const myTwin = myIdea?.twin_id
    ? (ideas.find((idea) => idea.id === myIdea.twin_id) ?? null)
    : null;
  const waitingForMyIdea = Boolean(myId) && !loaded && isSupabaseConfigured;
  const showForm = formOpen || (!myIdea && !waitingForMyIdea);
  const searching = submitting || waitingForMyIdea;

  const cardKey = searching
    ? "loading"
    : myIdea
      ? `result-${myTwin?.id ?? "original"}`
      : "empty";

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 sm:px-10 lg:px-12">
      <SiteHeader live={live} />

      <main>
        <Hero />

        <section className="grid gap-10 border-b border-line py-12 sm:py-14 lg:grid-cols-2 lg:gap-14">
          <div ref={formRef} className="scroll-mt-6">
            {!isSupabaseConfigured && (
              <p className="mb-6 rounded-md border border-dashed border-line px-4 py-3 text-sm text-muted">
                Almost ready: this deploy isn&apos;t connected to Supabase yet.
              </p>
            )}
            {loadError && (
              <p className="mb-6 text-sm font-medium text-tomato-ink">
                Couldn&apos;t reach the wall. Retrying…
              </p>
            )}

            {waitingForMyIdea ? (
              <div>
                <h2 className="font-display text-4xl leading-tight text-ink">
                  Welcome back.
                </h2>
                <p className="mt-2 text-sm text-muted">Finding your idea on the wall…</p>
              </div>
            ) : showForm ? (
              <IdeaForm
                disabled={!isSupabaseConfigured}
                onSubmitted={handleSubmitted}
                onSubmittingChange={setSubmitting}
              />
            ) : (
              myIdea && (
                <MyIdeaPanel me={myIdea} onAddAnother={handleAddAnother} />
              )
            )}
          </div>

          {/* Once you're in, phones show your twin first; desktop keeps form left, card right. */}
          <div
            ref={resultRef}
            className={`scroll-mt-6 ${showForm ? "" : "order-first lg:order-none"}`}
          >
            <div key={cardKey} className="h-full motion-safe:animate-fade-in">
              {searching ? (
                <ResultCard status="loading" builderCount={ideas.length} />
              ) : myIdea ? (
                <ResultCard status="result" me={myIdea} twin={myTwin} ideas={ideas} />
              ) : (
                <ResultCard status="empty" builderCount={ideas.length} />
              )}
            </div>
          </div>
        </section>

        <Wall
          ideas={ideas}
          myId={myIdea?.id ?? null}
          myTwinId={myTwin?.id ?? null}
          live={live}
        />
      </main>

      <footer className="flex flex-col items-center gap-3 border-t border-line py-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="font-display text-lg italic text-navy">
          Good ideas deserve good company.
        </p>
        <p className="text-sm text-muted">
          Powered by Supabase: pgvector, Edge Functions &amp; Realtime ·{" "}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full page load on purpose: screen mode is read once on load */}
          <a href="/?screen=1" className="font-medium text-navy underline underline-offset-4">
            Big screen
          </a>
        </p>
      </footer>
    </div>
  );
}
