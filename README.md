# 👯 Idea Twins

**Who in this room is building the same thing as you?**

**Live: https://idea-twins.vercel.app** · on the projector: [`?screen=1`](https://idea-twins.vercel.app/?screen=1) (big text, QR code to join, live wall)

Type your first name and one line about what you're building tonight. Idea Twins matches it by meaning against everyone else in the room and instantly shows your twin: the builder whose idea is closest to yours, with a match %, their line and where to find them ("red hoodie, back row"). Every entry appears live on everyone's screen, and twins change as new people join.

Built solo in 90 minutes at Supabase Builder Day Seoul.

## How it works

```
Browser (Next.js on Vercel)
  │  supabase.functions.invoke("submit-idea")
  ▼
Edge Function submit-idea        ← the only write path
  1. validate name / line / hint
  2. strip words everyone uses tonight ("app", "AI", "Supabase", …)
  3. embed with Supabase.ai gte-small (384 numbers, no external API)
  4. store the idea + its embedding with the server-side key
  5. match_ideas(): nearest idea by cosine similarity (pgvector)
     twin if similarity ≥ 0.82; close neighbours get the newcomer as their new twin
  ▼
Postgres + pgvector ── Realtime ──► every open screen (INSERT + UPDATE)
```

### Supabase features

- **Database + pgvector**: `ideas` is public and read-only through RLS. `idea_embeddings` holds `vector(384)` with RLS and no policies, so embeddings never reach the browser. `match_ideas()` does the nearest-neighbour search. See [the migration](supabase/migrations/20261210105500_create_ideas.sql).
- **Edge Functions**: [`submit-idea`](supabase/functions/submit-idea/index.ts) embeds with the built-in `gte-small` model and assigns twins.
- **Realtime**: `ideas` is in the `supabase_realtime` publication. The page subscribes to inserts and updates, so the wall and your twin update live.

### Matching

gte-small similarities bunch high, so:

- a twin needs a similarity of at least `TWIN_THRESHOLD` (0.82)
- match % = (similarity − `DISPLAY_FLOOR`) / (1 − `DISPLAY_FLOOR`), with `DISPLAY_FLOOR` = 0.65, clamped to 0–100
- originality = the share of the room whose twin is closer than yours (shown from 5 ideas)

Both constants live in [`supabase/functions/_shared/config.ts`](supabase/functions/_shared/config.ts), shared by the function and the page. They were tuned with [`scripts/calibrate.mjs`](scripts/calibrate.mjs): obvious pairs scored 0.84–0.95 and unrelated ideas 0.77–0.80.

## Run it yourself

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push --remote
npx supabase functions deploy submit-idea --no-verify-jwt --use-api
cp .env.example .env.local   # add your project URL and publishable key
npm install && npm run dev
```
