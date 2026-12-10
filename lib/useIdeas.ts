"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "./supabase";
import type { Idea } from "./types";

function newestFirst(a: Idea, b: Idea) {
  return b.created_at.localeCompare(a.created_at);
}

/** Loads every idea and keeps the list live with Supabase Realtime. */
export function useIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [live, setLive] = useState(false);
  const [loadError, setLoadError] = useState(false);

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

    // Load right away; don't wait for the Realtime socket (venue Wi-Fi may block it).
    void load();
    let subscribed = false;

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
        subscribed = status === "SUBSCRIBED";
        setLive(subscribed);
        // (Re)load on every (re)connect so nothing missed while offline is lost.
        if (subscribed) void load();
      });

    // Without a live socket, fall back to a light refresh every 15 seconds.
    const poll = window.setInterval(() => {
      if (!subscribed && document.visibilityState === "visible") void load();
    }, 15_000);

    // Phones drop sockets when locked; refresh when the page is visible again.
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [upsert, remove]);

  return { ideas, loaded, live, loadError, upsert };
}
