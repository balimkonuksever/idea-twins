"use client";

import { useState, useSyncExternalStore } from "react";
import BigScreen from "./BigScreen";
import Hero from "./Hero";
import IdeaForm, { type SubmitResult } from "./IdeaForm";
import ResultCard from "./ResultCard";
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

export default function IdeaTwinsApp() {
  const { ideas, loaded, live, loadError, upsert } = useIdeas();
  const [formOpen, setFormOpen] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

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
  }

  const myIdea = myId ? (ideas.find((idea) => idea.id === myId) ?? null) : null;
  const myTwin = myIdea?.twin_id
    ? (ideas.find((idea) => idea.id === myIdea.twin_id) ?? null)
    : null;
  const waitingForMyIdea = Boolean(myId) && !loaded && isSupabaseConfigured;
  const showForm = formOpen || (!myIdea && !waitingForMyIdea);

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-10 sm:pt-16">
      <Hero />
      <div className="mt-10">
        {!isSupabaseConfigured && (
          <p className="mb-4 rounded-2xl border-2 border-dashed border-ink/30 bg-white p-4 text-center font-semibold text-muted">
            Almost ready: this deploy isn&apos;t connected to Supabase yet.
          </p>
        )}
        {loadError && (
          <p className="mb-4 rounded-2xl bg-pink/10 p-3 text-center font-semibold text-berry">
            Couldn&apos;t reach the wall. Retrying when you come back to this tab.
          </p>
        )}

        {waitingForMyIdea ? (
          <p className="rounded-3xl border-2 border-ink bg-white p-6 text-center font-semibold text-muted">
            Finding your twin…
          </p>
        ) : showForm ? (
          <IdeaForm
            disabled={!isSupabaseConfigured}
            onSubmitted={handleSubmitted}
          />
        ) : (
          myIdea && (
            <ResultCard
              me={myIdea}
              twin={myTwin}
              ideas={ideas}
              onAddAnother={() => setFormOpen(true)}
            />
          )
        )}
      </div>

      <Wall
        ideas={ideas}
        myId={myIdea?.id ?? null}
        myTwinId={myTwin?.id ?? null}
        live={live}
      />

      <footer className="mt-16 text-center text-sm text-muted">
        Matched by meaning with gte-small embeddings in a Supabase Edge
        Function · pgvector · Realtime
        <br />
        Built at Supabase Builder Day Seoul ·{" "}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full page load on purpose: screen mode is read once on load */}
        <a href="/?screen=1" className="font-semibold text-grape underline underline-offset-2">
          Big-screen mode
        </a>
      </footer>
    </main>
  );
}
