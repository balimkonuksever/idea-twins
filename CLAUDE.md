You're my pair programmer at Supabase Builder Day (Seoul). The 90-minute timer is running and I'm building solo. Move fast, make sensible decisions yourself, and only stop to ask me for logins, keys or browser clicks.

# Idea Twins

## What it is
A one-page web app for the people in this room. You enter:
- your first name
- one line about what you're building tonight: what it does and who it's for (not the tech stack)
- an optional "find me" hint, like "red hoodie, back row"

You instantly see your twin: the person whose idea is closest in meaning, with a match %, their line and their find-me hint, plus how original you are compared to the room ("more original than 80% of the room"). If nothing is close enough: "No twin yet, you're an original." Every entry appears live on everyone's screen, each showing its current twin. Twins can change as new people join.

## Event rules that affect the build
1. Public GitHub repo, created now. Commit after every meaningful change with a clear message, and push often. Repos with only a few commits get flagged.
2. It must be live on a public Vercel URL. Never leave the live site broken.
3. The code must visibly use Supabase features. We use three: Database (pgvector), Edge Functions and Realtime. Keep the SQL migration and the Edge Function source in the repo under supabase/.
4. Voters see a video recorded from the live page at submission, so the first screen must explain the app in 3 seconds, and the page needs a real title, meta description and favicon.
5. Goal: working and deployed by about minute 45. Polish after that.

## Architecture
- Next.js (App Router) + TypeScript + Tailwind + @supabase/supabase-js, deployed on Vercel.
- Browser env vars: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, in .env.local (gitignored) and on Vercel. No secret keys in frontend code or committed files. The build must not crash if the env vars are missing.
- Database:
  - `ideas` (what the browser sees): id, name, line, hint, twin_id, twin_similarity, created_at. RLS on: anyone can select; the browser can't insert or update.
  - `idea_embeddings`: idea_id + embedding vector(384). RLS on with no public policies. Embeddings never reach the browser.
  - pgvector, plus a SQL function returning the nearest ideas by cosine similarity, excluding a given id.
  - Add `ideas` to the supabase_realtime publication.
- Edge Function `submit-idea` is the only write path:
  1. Validate and trim: name 1–40 chars, line 5–160, hint up to 60.
  2. Make a matching-only copy of the line: lowercase, and strip words everyone will use tonight (supabase, app, application, ai, platform, tool, website, web, realtime, project, built, building, using). Keep the original for display.
  3. Embed it with Supabase's built-in model: new Supabase.ai.Session('gte-small'), run(text, { mean_pool: true, normalize: true }), giving 384 numbers. No external API.
  4. Insert the idea and its embedding using the server-side key Supabase injects into the function's environment (check the current docs for the variable name: SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEYS).
  5. Find the nearest other idea, never itself. If similarity >= TWIN_THRESHOLD, it's the twin. Then, for the top few neighbours, if the new idea is closer to them than their current twin, make it their new twin.
  6. Return the new idea, its twin and the similarity.
  - Handle CORS for browser calls. Deploy with JWT verification off, since it's a public no-login app and publishable keys aren't JWTs.
- Frontend: call the function with supabase.functions.invoke. Subscribe to Realtime INSERT and UPDATE on `ideas` so the wall stays live. Remember "my idea id" in localStorage (wrapped in try/catch) so my result card updates if my twin changes.

## Matching quality
- Keep TWIN_THRESHOLD and DISPLAY_FLOOR in one config file. Start with 0.80 and 0.70.
- gte-small scores bunch high, so show match % rescaled: (similarity - DISPLAY_FLOOR) / (1 - DISPLAY_FLOOR), clamped to 0–100.
- Originality = the share of the room whose twin similarity is higher than mine (no twin counts as most original). Only show it once there are 5+ ideas.
- Calibrate: a small script submits about 8 test lines with obvious pairs (two pet apps, two language-learning apps, two fitness apps, two unrelated), prints the scores, then tune the constants. Delete all test rows afterwards.
- Under the input: "English works best."

## UI
- Mobile first: voters are on their phones. One page, no login.
- Top: "Idea Twins", then "Who in this room is building the same thing as you?", then one line on how it works.
- Then the form, then my result card, then the live wall (newest first: name, line, twin and match %, find-me hint, plus a "N builders so far" count; highlight my entry and my twin).
- Fun but clean, and readable on a projector.
- Title, meta description, Open Graph tags, and an emoji SVG favicon (👯).

## Build order (commit and push after each step)
1. Scaffold with create-next-app, git init, create the public GitHub repo (use the gh CLI if I'm logged in, otherwise ask me), push. Add the metadata and a static landing so it deploys.
2. Get it live: tell me to import the repo on vercel.com with the two env vars (or use the Vercel CLI if it's set up). Confirm the live URL works.
3. SQL migration in supabase/migrations. Apply it with the Supabase MCP server if connected; otherwise the Supabase CLI via npx (ask me to log in); otherwise give me the SQL to paste into the SQL Editor.
4. Edge Function in supabase/functions/submit-idea. Deploy it (MCP, or npx supabase functions deploy submit-idea --no-verify-jwt --project-ref <ref>).
5. Wire up the form, result card and live wall. Push, and check the live site.
6. Calibrate matching, delete the test rows, write a short README (what it is, how it works, live link), then tell me "ready to submit".
7. Only after step 6, stretch goals in this order: (a) a ?screen=1 big-screen mode with large text and a QR code to the site, for the live pitch; (b) a live map view where similar ideas cluster together (force layout); (c) if I give you an LLM API key, stored as a Supabase secret, one line on why two ideas are twins.

## Extra instructions
- The GitHub repo is named `idea-twins` (public).
- Push regularly in small commits as work lands, never in one bulk push.
