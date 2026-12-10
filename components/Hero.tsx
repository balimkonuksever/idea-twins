import Matchbox from "./Matchbox";

export default function Hero() {
  return (
    <section className="grid items-center gap-6 border-b border-line py-10 sm:gap-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-12">
      <div>
        <h1 className="font-display text-[3.25rem] leading-[1.02] tracking-tight text-navy sm:text-7xl">
          <span className="block font-bold">Great minds</span>
          <span className="block italic text-tomato">ignite alike.</span>
        </h1>
        <p className="mt-6 max-w-md text-balance text-xl font-medium leading-snug text-navy">
          Who in this room is building the same thing as you?
        </p>
        <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
          Write one line about your idea. We match it by meaning with everyone
          here, then you go say hello to your twin.
        </p>
      </div>
      <Matchbox className="mx-auto w-full max-w-[280px] sm:max-w-[400px] lg:max-w-[480px]" />
    </section>
  );
}
