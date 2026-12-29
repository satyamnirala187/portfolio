import Image from "next/image";
import clockArm from "@/assets/mr-clock-arm.webp";
import clockBody from "@/assets/mr-clock-body.webp";
import { Folder } from "./folder";
import { Opening } from "./opening";
import { SoundToggle } from "./sound-toggle";

const greeting = "Hi, I’m Mr. Clock. Start with the case files.";

const nav = [
  ["case-files", "Case Files"],
  ["timeline", "Timeline"],
  ["service-forms", "Service Forms"],
  ["notes", "Notes"],
];

// Plays the opening once per session, never for reduced motion or deep links.
// The timeout reveals the page anyway if the app's JavaScript is slow or fails.
const startOpening = `try{if(!sessionStorage.opened&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.opened=1;let d=document.documentElement.dataset;d.opening=setTimeout(()=>delete d.opening,4000)}}catch{}`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: startOpening }} />
      <Opening />

      <div id="page" className="overflow-x-clip">
        <header className="paper sticky top-0 z-40 border-b border-brown/25 bg-cream">
          <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-3 px-4 pt-1 max-[359px]:gap-x-2 sm:gap-x-6 sm:px-10 lg:pb-1">
            <a href="#home" className="mr-auto font-display text-[1.0625rem] font-semibold max-[359px]:text-[0.9375rem] sm:text-xl">
              Satyam Nirala
            </a>
            <nav
              aria-label="Main"
              className="order-last flex w-full justify-between text-[0.8125rem] sm:text-sm lg:order-none lg:mr-4 lg:w-auto lg:gap-8 lg:text-[0.9375rem]"
            >
              {nav.map(([id, title]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="py-2.5 decoration-maroon decoration-2 underline-offset-4 hover:underline"
                >
                  {title}
                </a>
              ))}
            </nav>
            <SoundToggle line={greeting} />
            <a
              href="#request"
              className="stamp px-2 py-1 text-[0.6875rem] tracking-wide transition-colors max-[359px]:px-1 max-[359px]:tracking-tight hover:bg-maroon hover:text-cream sm:px-3 sm:py-1.5 sm:text-xs"
            >
              File a Request
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-[90rem] px-4 sm:px-10">
          <section
            id="home"
            className="grid gap-y-9 pt-7 pb-8 sm:pt-12 lg:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,1fr)] lg:gap-y-0 lg:py-0"
          >
            <div className="lg:col-start-2 lg:flex lg:flex-col lg:justify-end lg:border-l lg:border-maroon/35 lg:py-11 lg:pl-8">
              <h1
                data-reveal
                className="font-display text-[clamp(2.125rem,10.8vw,4.5rem)] leading-[0.92] font-semibold tracking-[-0.03em] lg:text-[clamp(2.75rem,8vw-2rem,5.5rem)]"
              >
                <span className="whitespace-nowrap">Product-minded</span> builder.
              </h1>
              <p data-reveal className="mt-4 text-lg leading-snug text-balance text-muted-brown sm:text-xl lg:mt-8 lg:border-t lg:border-brown/20 lg:pt-6 lg:pr-8 lg:text-[1.375rem]">
                I design and build AI-powered tools for real workflows.
              </p>
              <div data-reveal className="mt-6 flex gap-3 lg:mt-8">
                <a href="#case-files" className="btn btn-primary flex-1 px-3 sm:flex-none sm:px-6">
                  Open Case Files
                </a>
                <a href="#request" className="btn flex-1 px-3 sm:flex-none sm:px-6">
                  File a Request
                </a>
              </div>
            </div>

            {/* No transform or z-index on this wrapper: Mr. Clock has to rise above the opening overlay from here. */}
            <div className="relative lg:col-start-3 lg:mt-32 lg:mb-12">
              {/* Folders ignore the pointer so the see-through corner of one never blocks the tab behind it. */}
              <div className="pointer-events-none relative">
                <div data-folder className="absolute inset-x-0 top-0 bottom-3">
                  <div className="folder rotate-[-2.2deg]">
                    <Folder tab={2} name="RouteWise" />
                  </div>
                </div>
                <div data-folder className="absolute inset-x-0 top-[1.625rem] bottom-1">
                  <div className="folder rotate-[1.5deg]">
                    <div className="paper sheet-shadow absolute top-[9%] right-[-1.5%] bottom-[8%] left-[30%] rotate-[-2.6deg] bg-sheet" />
                    <Folder tab={1} name="SoundLikeMe" />
                  </div>
                </div>
                <div data-folder className="relative pt-[3.25rem]">
                  <div className="folder rotate-[-0.8deg]">
                    <div className="paper sheet-shadow absolute top-[9.5%] right-[-1%] bottom-[5%] left-[40%] rotate-[1.8deg] bg-sheet" />
                    <Folder tab={0} name="DataPilot" />
                    <div className="relative pt-[13%] pr-[6%] pb-[9%] pl-[15%]">
                      <div data-paper className="pointer-events-auto">
                        <div className="paper sheet-shadow relative rotate-[1.6deg] bg-sheet px-[8%] pt-7 pb-[6%] lg:pt-10">
                          <Paperclip />
                          <h2 className="font-display text-[clamp(1.625rem,7.4vw,2.75rem)] leading-[0.98] font-semibold tracking-[-0.02em] lg:text-[clamp(1.75rem,3.1vw,2.875rem)]">
                            Real products. <span className="block">Useful systems.</span>
                          </h2>
                          <p className="mt-3 text-[0.9375rem] leading-snug text-muted-brown sm:text-base">
                            Open a folder to see how each one was built.
                          </p>
                          <div className="mt-4 h-13 border-y border-brown/15 lg:h-14" />
                          <p
                            data-stamp
                            className="stamp ink absolute right-[5%] bottom-[9%] -rotate-[7deg] border-[5px] px-3 py-0.5 text-[clamp(1.375rem,6vw,2rem)] tracking-[0.08em] lg:text-[clamp(1.5rem,2.3vw,2.125rem)]"
                          >
                            Approved
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
              </div>

              </div>

              <div className="pointer-events-none mt-5 flex items-end gap-3 lg:absolute lg:bottom-[calc(100%-3.5rem)] lg:left-[4%] lg:mt-0">
                <div data-clock className="relative w-20 shrink-0 lg:w-32">
                  <span className="absolute inset-x-[20%] -bottom-0.5 h-1.5 rounded-[50%] bg-brown/25 blur-[2px]" />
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
                <p
                  data-bubble
                  className="paper sheet-shadow pointer-events-auto relative mb-2 max-w-60 rotate-[1.4deg] bg-sheet px-4 pt-4 pb-3 font-display text-[1.0625rem] leading-snug lg:mb-18"
                >
                  <span className="absolute -top-2 left-6 h-4 w-14 -rotate-3 bg-manila/75 shadow-[0_1px_1px_--alpha(var(--color-brown)/15%)]" />
                  {greeting}
                </p>
              </div>
            </div>

            <div className="flex justify-between gap-6 border-t border-brown/20 pt-4 text-[0.8125rem] leading-relaxed text-muted-brown lg:col-start-1 lg:row-start-1 lg:flex-col lg:border-0 lg:py-11">
              <p className="font-mono">File No. 001</p>
              <dl className="max-lg:text-right">
                <dt className="font-mono">Filed under</dt>
                <dd>Websites</dd>
                <dd>Agents</dd>
                <dd>Business tools</dd>
              </dl>
            </div>
          </section>

          {/* shortcut: empty anchor targets for the nav, each is replaced by its real section in a later prompt */}
          {[...nav, ["request", "File a Request"]].map(([id, title]) => (
            <section key={id} id={id} className="min-h-[50svh] border-t border-brown/20 py-10">
              <h2 className="font-display text-4xl font-semibold">{title}</h2>
            </section>
          ))}
        </main>
      </div>
    </>
  );
}

function Paperclip() {
  return (
    <svg
      viewBox="0 0 24 64"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
      aria-hidden="true"
      className="absolute -top-5 left-[10%] w-4 rotate-6 stroke-muted-brown drop-shadow-[1px_2px_1px_--alpha(var(--color-brown)/30%)] lg:-top-6 lg:w-5.5"
    >
      <path d="M7 20V45a5 5 0 0 0 10 0V13A8 8 0 0 0 1.5 13V48a10.5 10.5 0 0 0 21 0V20" />
    </svg>
  );
}
