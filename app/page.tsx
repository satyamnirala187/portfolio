import { SetupSheet } from "./setup-sheet";

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-10">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-manila py-5">
        <p className="font-display text-2xl font-semibold">Satyam Nirala</p>
        <p className="label text-muted-brown">Portfolio · Builder</p>
      </header>

      <main>
        <section className="grid items-center gap-12 py-16 lg:min-h-[calc(100svh-5rem)] lg:py-10">
          <div>
            <p className="label text-maroon">File No. 001 — Satyam Nirala</p>
            <h1 className="mt-6 font-display text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.95] font-semibold tracking-tight">
              Product-minded <span className="block text-maroon">builder.</span>
            </h1>
            <p className="mt-8 max-w-[34ch] text-xl leading-relaxed text-muted-brown">
              I design and build AI-powered websites, agents, and business tools
              for real workflows.
            </p>
          </div>
        </section>

        <SetupSheet />
      </main>
    </div>
  );
}
