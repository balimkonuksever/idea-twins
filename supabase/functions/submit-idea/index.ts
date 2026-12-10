// submit-idea: the only write path for Idea Twins.
// 1. validate  2. strip words everyone uses tonight  3. embed with gte-small
// 4. store idea + embedding  5. pick the twin and re-twin close neighbours  6. reply
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { NEIGHBOUR_COUNT, TWIN_THRESHOLD } from "../_shared/config.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-region",
};

// Words everyone will use tonight. Left in, they'd make every idea look alike.
const COMMON_WORDS = new Set([
  "supabase", "app", "apps", "application", "applications", "ai",
  "platform", "platforms", "tool", "tools", "website", "websites", "web",
  "realtime", "project", "projects", "built", "building", "using",
]);

// A resubmission of your own idea should never become your twin.
const SAME_PERSON_SIMILARITY = 0.95;

// Supabase's built-in embedding model: 384 numbers, no external API.
const model = new Supabase.ai.Session("gte-small");

type Neighbour = { id: string; similarity: number };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

/** Lowercased copy of the line without the common words. Used only for matching. */
function matchingText(line: string): string {
  const words = line
    .toLowerCase()
    .split(/[^\p{L}\p{N}']+/u)
    .filter((word) => word && !COMMON_WORDS.has(word));
  return words.length > 0 ? words.join(" ") : line.toLowerCase();
}

/** Server-side key injected by Supabase: new secret keys first, legacy service_role as fallback. */
function serverKey(): string {
  const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretKeys) {
    try {
      const keys = JSON.parse(secretKeys) as Record<string, string>;
      const key = keys.default ?? Object.values(keys)[0];
      if (key) return key;
    } catch {
      // fall through to the legacy key
    }
  }
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  throw new Error("No server-side Supabase key in the function environment");
}

let db: SupabaseClient | null = null;
function getDb(): SupabaseClient {
  db ??= createClient(Deno.env.get("SUPABASE_URL")!, serverKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return db;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Send a JSON body." }, 400);
  }

  // 1. Validate and trim.
  const name = clean(body.name);
  const line = clean(body.line);
  const hint = clean(body.hint);
  if (name.length < 1 || name.length > 40) {
    return json({ error: "Your name needs 1–40 characters." }, 400);
  }
  if (line.length < 5 || line.length > 160) {
    return json({ error: "Describe your idea in 5–160 characters." }, 400);
  }
  if (hint.length > 60) {
    return json({ error: "Keep the find-me hint under 60 characters." }, 400);
  }

  try {
    const supabase = getDb();

    // 2 + 3. Embed the matching-only copy of the line.
    const embedding = (await model.run(matchingText(line), {
      mean_pool: true,
      normalize: true,
    })) as number[];

    // 5a. Nearest existing ideas. The new id is excluded, so an idea is never its own twin.
    const id = crypto.randomUUID();
    const { data: matches, error: matchError } = await supabase.rpc(
      "match_ideas",
      { query_embedding: embedding, exclude_id: id, match_count: NEIGHBOUR_COUNT },
    );
    if (matchError) throw matchError;

    let neighbours = (matches ?? []) as Neighbour[];
    if (neighbours.length > 0) {
      // Drop near-identical ideas from someone with the same name (a resubmission).
      const { data: rows, error: rowsError } = await supabase
        .from("ideas")
        .select("id, name")
        .in("id", neighbours.map((n) => n.id));
      if (rowsError) throw rowsError;
      const nameById = new Map(rows.map((r) => [r.id, String(r.name)]));
      neighbours = neighbours.filter(
        (n) =>
          !(
            n.similarity >= SAME_PERSON_SIMILARITY &&
            nameById.get(n.id)?.toLowerCase() === name.toLowerCase()
          ),
      );
    }

    const nearest = neighbours[0];
    const hasTwin = nearest !== undefined && nearest.similarity >= TWIN_THRESHOLD;

    // 4. Insert the idea (with its twin already set, so screens get one clean INSERT), then its embedding.
    const { data: idea, error: insertError } = await supabase
      .from("ideas")
      .insert({
        id,
        name,
        line,
        hint: hint || null,
        twin_id: hasTwin ? nearest.id : null,
        twin_similarity: hasTwin ? nearest.similarity : null,
      })
      .select()
      .single();
    if (insertError) throw insertError;

    const { error: embeddingError } = await supabase
      .from("idea_embeddings")
      .insert({ idea_id: id, embedding });
    if (embeddingError) {
      await supabase.from("ideas").delete().eq("id", id);
      throw embeddingError;
    }

    // 5b. Neighbours that are closer to the newcomer than to their current twin get it as their new twin.
    for (const n of neighbours) {
      if (n.similarity < TWIN_THRESHOLD) continue;
      const { error } = await supabase
        .from("ideas")
        .update({ twin_id: id, twin_similarity: n.similarity })
        .eq("id", n.id)
        .or(`twin_similarity.is.null,twin_similarity.lt.${n.similarity}`);
      if (error) console.error("re-twin failed", n.id, error);
    }

    // 6. Reply with the new idea, its twin and the similarity.
    let twin = null;
    if (hasTwin) {
      const { data } = await supabase
        .from("ideas")
        .select("*")
        .eq("id", nearest.id)
        .single();
      twin = data;
    }
    return json({
      idea,
      twin,
      similarity: hasTwin ? nearest.similarity : null,
      nearest_similarity: nearest?.similarity ?? null,
    });
  } catch (error) {
    console.error("submit-idea failed", error);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
