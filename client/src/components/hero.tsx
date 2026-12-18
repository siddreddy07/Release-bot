export function Hero() {
  return (
    <section className="pt-24 pb-14 sm:pb-20">
      <h1 className="text-[clamp(3.25rem,17vw,8rem)] leading-none font-bold tracking-tighter">
        Released<span className="text-destructive">?</span>
      </h1>
      <p className="mt-4 text-xl sm:text-2xl">The Release Bot.</p>
      <p className="mt-3 text-lg sm:text-2xl">
        Paste your YouTube channel and a Discord webhook. Every new upload gets
        announced for you.
      </p>
    </section>
  )
}
