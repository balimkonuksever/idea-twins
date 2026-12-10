-- Idea Twins: public ideas, private embeddings, nearest-idea search and Realtime.

-- 1. pgvector (Supabase keeps extensions in the "extensions" schema).
create extension if not exists vector with schema extensions;

-- 2. What the browser sees.
create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  line text not null check (char_length(line) between 5 and 160),
  hint text check (char_length(hint) <= 60),
  twin_id uuid references public.ideas (id) on delete set null,
  twin_similarity real,
  created_at timestamptz not null default now()
);

create index ideas_created_at_idx on public.ideas (created_at desc);
create index ideas_twin_id_idx on public.ideas (twin_id);

-- 3. Embeddings (gte-small, 384 dimensions). They never reach the browser.
create table public.idea_embeddings (
  idea_id uuid primary key references public.ideas (id) on delete cascade,
  embedding extensions.vector(384) not null
);

create index idea_embeddings_embedding_idx on public.idea_embeddings
  using hnsw (embedding extensions.vector_cosine_ops);

-- 4. Row Level Security: anyone can read ideas; nobody in the browser can write.
--    The submit-idea Edge Function (server-side key) is the only write path.
alter table public.ideas enable row level security;
alter table public.idea_embeddings enable row level security;

create policy "Anyone can read ideas"
  on public.ideas for select
  to anon, authenticated
  using (true);

-- Explicit grants, so this works even where new tables aren't auto-exposed.
grant select on public.ideas to anon, authenticated;
grant all on public.ideas, public.idea_embeddings to service_role;
revoke insert, update, delete, truncate on public.ideas from anon, authenticated;
revoke all on public.idea_embeddings from anon, authenticated;
-- idea_embeddings deliberately has no policies at all.

-- 5. Nearest ideas by cosine similarity (1 = same meaning), never returning exclude_id.
create or replace function public.match_ideas(
  query_embedding extensions.vector(384),
  exclude_id uuid,
  match_count int default 5
)
returns table (id uuid, similarity double precision)
language sql
stable
set search_path = ''
as $$
  select
    e.idea_id as id,
    1 - (e.embedding operator(extensions.<=>) query_embedding) as similarity
  from public.idea_embeddings e
  where exclude_id is null or e.idea_id <> exclude_id
  order by e.embedding operator(extensions.<=>) query_embedding
  limit least(greatest(match_count, 1), 50);
$$;

revoke execute on function public.match_ideas(extensions.vector, uuid, int)
  from public, anon, authenticated;
grant execute on function public.match_ideas(extensions.vector, uuid, int)
  to service_role;

-- 6. Realtime: every new idea and every twin change reaches all open screens.
alter publication supabase_realtime add table public.ideas;
