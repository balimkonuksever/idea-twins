import {
  DISPLAY_FLOOR,
  MIN_IDEAS_FOR_ORIGINALITY,
} from "@/supabase/functions/_shared/config";
import type { Idea } from "./types";

/** Raw cosine similarity → friendly 0–100 match %, rescaled from DISPLAY_FLOOR. */
export function matchPercent(similarity: number | null | undefined): number {
  if (similarity == null) return 0;
  const scaled = (similarity - DISPLAY_FLOOR) / (1 - DISPLAY_FLOOR);
  return Math.round(Math.min(1, Math.max(0, scaled)) * 100);
}

/**
 * Share of the rest of the room whose twin is closer than mine.
 * No twin counts as the most original. Null until the room has enough ideas.
 */
export function originalityPercent(ideas: Idea[], me: Idea): number | null {
  if (ideas.length < MIN_IDEAS_FOR_ORIGINALITY) return null;
  const others = ideas.filter((idea) => idea.id !== me.id);
  if (others.length === 0) return null;
  const mine = me.twin_similarity ?? -Infinity;
  const closer = others.filter(
    (idea) => (idea.twin_similarity ?? -Infinity) > mine,
  ).length;
  return Math.round((closer / others.length) * 100);
}
