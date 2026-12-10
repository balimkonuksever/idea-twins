import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-10 sm:pt-16">
      <Hero />
      <section className="mt-10 rounded-3xl border-2 border-ink bg-white p-6 text-center shadow-[6px_6px_0_var(--color-ink)]">
        <p className="font-display text-xl font-bold">Doors open in a few minutes.</p>
        <p className="mt-1 text-muted">
          Drop in your one-liner, see your twin, and watch the room&apos;s ideas
          appear live.
        </p>
      </section>
    </main>
  );
}
