import Hero from "@/components/Hero";
import IdeaTwinsApp from "@/components/IdeaTwinsApp";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-10 sm:pt-16">
      <Hero />
      <IdeaTwinsApp />
      <footer className="mt-16 text-center text-sm text-muted">
        Matched by meaning with gte-small embeddings in a Supabase Edge
        Function · pgvector · Realtime
        <br />
        Built at Supabase Builder Day Seoul
      </footer>
    </main>
  );
}
