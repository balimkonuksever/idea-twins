export default function Hero() {
  return (
    <header className="text-center">
      <div aria-hidden className="text-6xl sm:text-7xl">
        👯
      </div>
      <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
        Idea Twins
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-balance font-display text-2xl font-bold leading-tight sm:text-3xl">
        Who in this room is building the{" "}
        <span className="rounded-lg bg-lime px-1.5">same thing</span> as you?
      </p>
      <p className="mx-auto mt-3 max-w-md text-balance text-base text-muted sm:text-lg">
        Write one line about your idea → we match it by meaning → go meet your
        twin.
      </p>
    </header>
  );
}
