// Calibration: submits 8 test ideas with obvious pairs through the real submit-idea
// Edge Function (same path as the browser) and prints how they matched.
//
//   node --no-warnings scripts/calibrate.mjs
//
// Every test row is named "Calib · …" so it is easy to delete afterwards:
//   delete from public.ideas where name like 'Calib · %';
import { DISPLAY_FLOOR, TWIN_THRESHOLD } from "../supabase/functions/_shared/config.ts";

process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Missing env vars in .env.local");

const TEST_IDEAS = [
  ["Pet A", "An app that helps dog owners find trusted pet sitters in their neighborhood"],
  ["Lang A", "A chatbot tutor that helps people practice speaking Korean every day"],
  ["Fit A", "A workout planner that builds gym routines for complete beginners"],
  ["Money", "A budgeting tool for splitting rent and bills between roommates"],
  ["Pet B", "A marketplace connecting busy cat and dog parents with local pet sitters"],
  ["Lang B", "Language exchange matching so travelers can learn Japanese with native speakers"],
  ["Fit B", "A fitness coach that keeps runners motivated with weekly training plans"],
  ["Food", "A recipe generator that turns leftover fridge ingredients into dinner ideas"],
];

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
};

const matchPct = (s) =>
  s == null ? "-" : `${Math.round(Math.min(1, Math.max(0, (s - DISPLAY_FLOOR) / (1 - DISPLAY_FLOOR))) * 100)}%`;

console.log(`TWIN_THRESHOLD=${TWIN_THRESHOLD} DISPLAY_FLOOR=${DISPLAY_FLOOR}\n`);
for (const [label, line] of TEST_IDEAS) {
  const started = Date.now();
  const res = await fetch(`${url}/functions/v1/submit-idea`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name: `Calib · ${label}`, line, hint: "calibration row" }),
  });
  const body = await res.json();
  if (!res.ok) {
    console.log(`${label.padEnd(7)} ERROR ${res.status}`, body);
    continue;
  }
  const nearest = body.nearest_similarity;
  console.log(
    `${label.padEnd(7)} nearest=${nearest?.toFixed(3) ?? "  -  "} ` +
      `twin=${(body.twin?.name ?? "none").padEnd(16)} match=${matchPct(body.similarity).padStart(4)} ` +
      `(${Date.now() - started} ms)`,
  );
}

// Final state after every re-twin, as the wall shows it.
const rows = await (
  await fetch(`${url}/rest/v1/ideas?select=*&order=created_at.asc`, { headers })
).json();
const byId = new Map(rows.map((r) => [r.id, r]));
console.log("\nFinal twins:");
for (const r of rows) {
  const twin = r.twin_id ? byId.get(r.twin_id) : null;
  console.log(
    `  ${r.name.padEnd(16)} → ${(twin?.name ?? "original").padEnd(16)} ` +
      `sim=${r.twin_similarity?.toFixed(3) ?? "  -  "} match=${matchPct(r.twin_similarity)}`,
  );
}
