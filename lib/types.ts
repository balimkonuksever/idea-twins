/** A row of public.ideas: everything the browser is allowed to see. */
export type Idea = {
  id: string;
  name: string;
  line: string;
  hint: string | null;
  twin_id: string | null;
  twin_similarity: number | null;
  created_at: string;
};
