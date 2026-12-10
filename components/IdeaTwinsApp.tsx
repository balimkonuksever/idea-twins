"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import IdeaForm, { type SubmitResult } from "./IdeaForm";
import ResultCard from "./ResultCard";
import Wall from "./Wall";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Idea } from "@/lib/types";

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

function newestFirst(a: Idea, b: Idea) {
  return b.created_at.localeCompare(a.created_at);
}

export default function IdeaTwinsApp() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [live, setLive] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const storedId = useSyncExternalStore(subscribeToStorage, readMyId, () => null);
  const myId = submittedId ?? storedId;

  const upsert = useCallback((rows: Idea[]) => {
    setIdeas((current) => {
      const byId = new Map(current.map((idea) => [idea.id, idea]));
      for (const row of rows) byId.set(row.id, row);
      return [...byId.values()].sort(newestFirst);
    });
  }, []);

  const remove = useCallback((id: string) => {
    setIdeas((current) => current.filter((idea) => idea.id !== id));
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let cancelled = false;

    async function load() {
      const { data, error } = await supabase!
        .from("ideas")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (cancelled) return;
      setLoadError(Boolean(error));
      if (!error) setIdeas((data ?? []) as Idea[]);
      setLoaded(true);
    }

    // Realtime keeps every screen in sync: new ideas (INSERT) and twin changes (UPDATE).
    const channel = supabase
      .channel("ideas-wall")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "ideas" },
        (payload) => upsert([payload.new as Idea]),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "ideas" },
        (payload) => upsert([payload.new as Idea]),
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "ideas" },
        (payload) => remove((payload.old as { id: string }).id),
      )
      .subscribe((status) => {
        if (cancelled) return;
        setLive(status === "SUBSCRIBED");
        // (Re)load on every (re)connect so nothing missed while offline is lost.
        if (status === "SUBSCRIBED") void load();
      });

    // Phones drop sockets when locked; refresh when the page is visible again.
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [upsert, remove]);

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
    <>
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
    </>
  );
}
