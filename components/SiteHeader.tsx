export default function SiteHeader({ live }: { live: boolean }) {
  return (
    <header className="flex items-center justify-between border-b border-line py-6">
      <p className="font-display text-[1.75rem] font-semibold leading-none tracking-tight">
        <span className="text-navy">Idea</span>
        <span className="italic text-tomato">Twins.</span>
      </p>
      <p className="flex items-center gap-2 text-sm text-muted">
        <span
          aria-hidden
          className={`size-2 rounded-full ${live ? "bg-live" : "bg-line"}`}
        />
        {live ? "Live in Seoul" : "Connecting…"}
      </p>
    </header>
  );
}
