import Image from "next/image";
import clockArm from "@/assets/mr-clock-arm.webp";
import clockBody from "@/assets/mr-clock-body.webp";
import { Opening } from "./opening";
import { SoundToggle } from "./sound-toggle";

const greeting = "Hi, I’m Mr. Clock. Let me show you Satyam’s timeline.";

const nav = [
  ["case-files", "Case Files"],
  ["timeline", "Timeline"],
  ["service-forms", "Service Forms"],
  ["notes", "Notes"],
];

const proof = ["Picapool", "DataPilot", "SoundLikeMe", "RouteWise", "Nirala Labs"];

// Plays the opening once per session, never for reduced motion or deep links.
// The timeout reveals the page anyway if the app's JavaScript is slow or fails.
const startOpening = `try{if(!sessionStorage.opened&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.opened=1;let d=document.documentElement.dataset;d.opening=setTimeout(()=>delete d.opening,4000)}}catch{}`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: startOpening }} />
      <Opening />

      <div id="page">
        <header className="sticky top-0 z-40 border-b border-manila bg-cream">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 sm:gap-x-3 sm:px-10">
            <a href="#home" className="mr-auto">
              <span className="block font-display text-lg leading-tight font-semibold sm:text-2xl">
                Satyam Nirala
              </span>
              <span className="label block text-[0.5625rem] text-muted-brown sm:text-[0.6875rem]">
                Portfolio · Builder
              </span>
            </a>
            <nav
              aria-label="Main"
              className="order-last flex w-full justify-between text-sm font-medium lg:order-none lg:mr-6 lg:w-auto lg:gap-7 lg:text-base"
            >
              {nav.map(([id, title]) => (
                <a key={id} href={`#${id}`} className="py-2 hover:text-maroon">
                  {title}
                </a>
              ))}
            </nav>
            <SoundToggle line={greeting} />
            <a href="#request" className="btn btn-primary px-2.5 text-[0.8125rem] max-[374px]:hidden sm:px-5 sm:text-sm">
              File a Request
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 sm:px-10">
          <section
            id="home"
            className="grid gap-y-8 py-8 sm:py-14 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.15fr_0.85fr] lg:content-center lg:gap-x-14 lg:gap-y-0 lg:py-10"
          >
            <div className="lg:row-span-2 lg:self-center">
              <p data-reveal className="label text-maroon">
                File No. 001 — Satyam Nirala
              </p>
              <h1
                data-reveal
                className="mt-4 font-display text-[clamp(2.75rem,8vw,6.75rem)] leading-[0.95] font-semibold tracking-tight sm:mt-6 lg:text-[clamp(4.25rem,7vw,6.25rem)]"
              >
                Product-minded <span className="block text-maroon">builder.</span>
              </h1>
              <p
                data-reveal
                className="mt-5 max-w-[36ch] text-lg leading-normal text-muted-brown sm:mt-8 sm:text-xl sm:leading-relaxed"
              >
                I design and build AI-powered websites, agents, and business tools for real
                workflows.
              </p>
              <div data-reveal className="mt-6 flex flex-wrap gap-3 sm:mt-8">
                <a href="#case-files" className="btn btn-primary">
                  Open Case Files
                </a>
                <a href="#request" className="btn">
                  File a Request
                </a>
              </div>
              <ul data-reveal className="mt-6 flex flex-wrap gap-2 sm:mt-10">
                {proof.map((name) => (
                  <li
                    key={name}
                    className="rounded-sm border border-manila bg-sheet px-3 py-1 text-sm font-medium"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal className="relative order-1 pt-10 lg:order-none">
              <div className="absolute inset-x-2 top-12 bottom-2 -rotate-3 rounded-lg border border-brown/15 bg-manila" />
              <p className="label absolute top-0 left-0 z-10 rounded-t-lg border border-b-0 border-brown/15 bg-manila px-5 pt-3 pb-2.5">
                Case Files
              </p>
              <div className="relative overflow-hidden rounded-lg rounded-tl-none border border-brown/15 bg-manila px-4 pt-5 sm:px-6">
                <div data-paper>
                  <div className="rotate-1 border border-brown/10 bg-sheet px-6 pt-7 pb-16 sm:px-9 sm:pt-9">
                    <p className="label text-maroon">Selected work</p>
                    <h2 className="mt-4 font-display text-4xl leading-none font-semibold sm:text-5xl lg:text-3xl xl:text-5xl">
                      Real products. <span className="block">Useful systems.</span>
                    </h2>
                    <p className="mt-6 border-t border-manila pt-4 text-muted-brown lg:text-sm xl:text-base">
                      DataPilot · SoundLikeMe · RouteWise
                    </p>
                    <div className="mt-6 flex justify-end">
                      <p
                        data-stamp
                        className="-rotate-6 border-3 border-double border-maroon px-3 py-1 font-mono text-xl font-bold tracking-widest text-maroon uppercase"
                      >
                        Approved
                      </p>
                    </div>
                  </div>
                </div>
                <div className="relative -mx-6 -mt-8 h-20 border-t border-brown/15 bg-manila" />
              </div>
            </div>

            {/* No transform or z-index on this wrapper: Mr. Clock has to rise above the opening overlay from here. */}
            <div className="flex items-center justify-end gap-4 lg:-mt-12 lg:mr-4">
              <p
                data-bubble
                className="relative max-w-64 rounded-2xl border border-brown/30 bg-sheet px-4 py-3 text-sm leading-snug sm:text-base"
              >
                {greeting}
                <span className="absolute top-1/2 -right-1.5 size-3 -translate-y-1/2 rotate-45 border-t border-r border-brown/30 bg-sheet" />
              </p>
              <div data-clock className="pointer-events-none relative w-22 shrink-0 lg:w-37">
                <span className="absolute inset-x-[18%] -bottom-1 h-2 rounded-[50%] bg-brown/15" />
                <Image
                  data-clock-arm
                  src={clockArm}
                  alt=""
                  sizes="18rem"
                  loading="eager"
                  className="absolute inset-0 origin-[23.2%_47.2%]"
                />
                <Image
                  src={clockBody}
                  alt="Mr. Clock, a smiling maroon wall clock in a bow tie, waving and carrying a case file"
                  sizes="18rem"
                  loading="eager"
                  className="relative"
                />
              </div>
            </div>
          </section>

          {/* shortcut: empty anchor targets for the nav, each is replaced by its real section in a later prompt */}
          {[...nav, ["request", "File a Request"]].map(([id, title]) => (
            <section key={id} id={id} className="min-h-[50svh] border-t border-manila py-10">
              <h2 className="font-display text-4xl font-semibold">{title}</h2>
            </section>
          ))}
        </main>
      </div>
    </>
  );
}
