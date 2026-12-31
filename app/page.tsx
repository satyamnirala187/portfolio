import Image from "next/image";
import clockArm from "@/assets/mr-clock-arm.webp";
import clockBody from "@/assets/mr-clock-body.webp";
import clockLeg from "@/assets/mr-clock-leg.webp";
import { GITHUB, INSTAGRAM, LINKEDIN, SITE } from "@/lib/links";
import { CaseFiles } from "./case-files";
import { Folder } from "./folder";
import { Footer } from "./footer";
import { Guide } from "./guide";
import { Investigation } from "./investigation";
import { Note } from "./note";
import { Opening } from "./opening";
import { Perch, Roof } from "./perch";
import { Request } from "./request";
import { ServiceForms } from "./service-forms";
import { SoundToggle } from "./sound-toggle";
import { Timeline } from "./timeline";

// id, heading, Mr. Clock's line, and what he says about its link in the header
const sections = [
  ["case-files", "Case Files", "These are the case files. Open\u00a0one\u00a0folder.", "Three tools Satyam built: DataPilot, SoundLikeMe and RouteWise."],
  ["timeline", "Timeline", "Timeline, in order. Nirala Labs began in November 2026.", "Studies, IEEE, Picapool, Nirala Labs and the builds, in order."],
  ["service-forms", "Service Forms", "Nirala Labs services. Pick\u00a0a\u00a0form.", "What Nirala Labs does: websites, WhatsApp agents and maintenance."],
  ["notes", "Notes", "Investigation notes. Research in progress.", "One open investigation: telling fake payment screenshots from real ones."],
  ["request", "File a Request", "File a request. I’ll point you there.", "Tell Satyam what you need. The form writes the email, and you send it."],
] as const;
const [[, , , aboutFiles], [, , , aboutTimeline], , , [, , , aboutRequest]] = sections;

const content = { "case-files": <CaseFiles />, "service-forms": <ServiceForms />, notes: <Investigation />, request: <Request /> };

// Under the header only what he and a two-line note need of it is left, the rest slides behind.
const shelf = "shelf:paper shelf:sticky shelf:top-18 shelf:z-10 shelf:-mx-4 shelf:bg-cream shelf:px-4";

// Plays the opening once per session, never for reduced motion or deep links.
// The timeout reveals the page anyway if the app's JavaScript is slow or fails.
const startOpening = `try{if(!sessionStorage.opened&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.opened=1;let d=document.documentElement.dataset;d.opening=setTimeout(()=>delete d.opening,4000)}}catch{}`;

// Tells search engines whose page this is and which profiles are his. Only say here what the page itself says.
const who = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Satyam Nirala", inLanguage: "en", publisher: { "@id": `${SITE}/#person` } },
    { "@type": "ProfilePage", "@id": `${SITE}/#profile`, url: `${SITE}/`, name: "Satyam Nirala", isPartOf: { "@id": `${SITE}/#website` }, mainEntity: { "@id": `${SITE}/#person` } },
    {
      "@type": "Person",
      "@id": `${SITE}/#person`,
      name: "Satyam Nirala",
      url: `${SITE}/`,
      description: "Satyam Nirala designs and builds AI tools, and puts them online.",
      jobTitle: "Computer Science student and UI designer",
      brand: { "@type": "Brand", name: "Nirala Labs" },
      sameAs: [LINKEDIN, GITHUB, INSTAGRAM],
    },
  ],
});

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: startOpening }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: who }} />
      <Opening />
      <Guide />

      <div id="page" className="overflow-x-clip">
        <header className="paper sticky top-0 z-40 border-b border-brown/25 bg-cream">
          <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-3 px-4 max-[359px]:gap-x-2 sm:gap-x-6 sm:px-10 lg:py-1">
            <a href="#home" data-tip="Back to the top, where I start the day." className="mr-auto flex min-h-11 items-center font-display text-[1.0625rem] font-semibold max-[359px]:text-[0.9375rem] sm:text-xl">
              Satyam Nirala
            </a>
            <nav
              aria-label="Main"
              className="order-last -mx-1.5 flex w-[calc(100%+0.75rem)] justify-between text-[0.8125rem] sm:text-sm lg:order-none lg:mr-2.5 lg:w-auto lg:gap-5 lg:text-[0.9375rem]"
            >
              {sections.slice(0, 4).map(([id, title, , tip]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  data-tip={tip}
                  className="flex min-h-11 items-center px-1.5 decoration-maroon decoration-2 underline-offset-4 hover:underline"
                >
                  {title}
                </a>
              ))}
            </nav>
            <SoundToggle />
            <a
              href="#request"
              data-tip={aboutRequest}
              className="stamp relative px-2 py-1 text-[0.6875rem] after:absolute after:inset-x-0 after:-inset-y-2.5 tracking-wide transition-colors max-[359px]:px-1 max-[359px]:tracking-tight hover:bg-maroon hover:text-cream sm:px-3 sm:py-1.5 sm:text-xs"
            >
              File a Request
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-[90rem] px-4 sm:px-10">
          <section
            id="home"
            className="grid gap-y-5 border-b border-brown/20 pt-4 pb-8 sm:gap-y-9 sm:pt-10 lg:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,1fr)] lg:gap-y-0 lg:py-0"
          >
            <div data-tip="Satyam designs the tools and writes the code too, so nothing gets lost in between." className="lg:col-start-2 lg:border-l lg:border-maroon/35 lg:pt-16 lg:pb-11 lg:pl-8">
              <h1
                data-reveal
                className="font-display text-[clamp(2.125rem,10.8vw,4.5rem)] leading-[0.92] font-semibold tracking-[-0.03em] lg:text-[clamp(2.75rem,8vw-2rem,5.5rem)]"
              >
                <span className="whitespace-nowrap">Product-minded</span> builder.
              </h1>
              <p data-reveal className="mt-3 text-lg leading-snug text-balance sm:mt-4 text-muted-brown sm:text-xl lg:mt-10 lg:border-t lg:border-brown/20 lg:pt-8 lg:pr-8 lg:text-[1.375rem]">
                I design and build AI tools, and put them online.
              </p>
              <div data-reveal className="mt-4 flex gap-3 sm:mt-6 lg:mt-10">
                <a href="#case-files" data-tip={aboutFiles} className="btn btn-primary flex-1 px-3 sm:flex-none sm:px-6">
                  Open Case Files
                </a>
                <a href="#timeline" data-tip={aboutTimeline} className="btn flex-1 px-3 sm:flex-none sm:px-6">
                  View Timeline
                </a>
              </div>
            </div>

            {/* No transform or z-index on this wrapper: Mr. Clock has to rise above the opening overlay from here. */}
            <div className="relative lg:col-start-3 lg:mt-28 lg:mb-11">
              {/* Folders ignore the pointer so the see-through corner of one never blocks the tab behind it. */}
              <div className="pointer-events-none relative">
                <div data-folder className="absolute inset-x-0 top-0 bottom-3">
                  <div className="folder rotate-[-2.2deg]">
                    <Folder tab={2} name="RouteWise" href="#case-files" tip="RouteWise plans delivery rounds, one route per rider. Its folder is further down." />
                  </div>
                </div>
                <div data-folder className="absolute inset-x-0 top-5 bottom-1 lg:top-[1.625rem]">
                  <div className="folder rotate-[1.5deg]">
                    <div className="paper sheet-shadow absolute top-[9%] right-[-1.5%] bottom-[8%] left-[30%] rotate-[-2.6deg] bg-sheet" />
                    <Folder tab={1} name="SoundLikeMe" href="#case-files" tip="SoundLikeMe drafts LinkedIn posts in your own voice. Its folder is further down." />
                  </div>
                </div>
                <div data-folder className="relative pt-10 lg:pt-[3.25rem]">
                  <div className="folder rotate-[-0.8deg]">
                    <div className="paper sheet-shadow absolute top-[9.5%] right-[-1%] bottom-[5%] left-[40%] rotate-[1.8deg] bg-sheet" />
                    <Folder tab={0} name="DataPilot" href="#case-files" tip="DataPilot answers data questions in plain English. Its folder is further down." />
                    <div className="relative pt-[11.5%] pr-[6%] pb-[8%] pl-[15%] lg:pb-[7%]">
                      <div data-paper data-tip="Every folder has the problem, what was built, and proof you can check." className="pointer-events-auto">
                        <div className="paper sheet-shadow relative rotate-[1.6deg] bg-sheet px-[8%] pt-6 pb-[5%] lg:pt-9">
                          <Paperclip />
                          <h2 className="font-display text-[clamp(1.625rem,7.4vw,2.75rem)] leading-[0.98] font-semibold tracking-[-0.02em] lg:text-[clamp(1.75rem,3.1vw,2.875rem)]">
                            Real products. <span className="block">Useful systems.</span>
                          </h2>
                          <p className="mt-3 leading-snug text-muted-brown max-sm:hidden">
                            Open a folder to see how each one was built.
                          </p>
                          <div className="mt-3 h-11 border-y border-brown/15 sm:mt-4 sm:h-13" />
                          <p
                            data-stamp
                            className="stamp ink absolute right-[5%] bottom-[8%] -rotate-[7deg] border-[5px] px-3 py-0.5 text-[clamp(1.375rem,6vw,2rem)] tracking-[0.08em] lg:text-[clamp(1.5rem,2.3vw,2.125rem)]"
                          >
                            Approved
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
              </div>

              </div>

              {/* He is at the start of his lane. On a phone the row above is kept short enough for him to be on the first screen. */}
              <div className="-mt-4 -mr-(--out) flex justify-end max-lg:-mb-5 sm:max-lg:-mt-1 sm:max-lg:-mb-9 lg:absolute lg:right-0 lg:bottom-[calc(100%+0.25rem)] lg:mt-0">
                <Perch id="home" says="Start with the case files.">
                  {/* above all there is on the page, also the header: nothing may ever cover him */}
                  <div data-clock className="pointer-events-none absolute z-45 w-(--clock)">
                    <span data-shadow className="absolute inset-0 origin-bottom">
                      <i className="absolute inset-x-[34%] -bottom-[2%] h-[6%] translate-x-[14%] rounded-[50%] bg-brown/30 blur-[2px]" />
                    </span>
                    <button
                      type="button"
                      data-clock-handle
                      data-tip="Hi, I’m Mr. Clock. I keep Satyam’s work on time — point at anything and I’ll file it for you."
                      aria-label="Mr. Clock, your guide. Press Enter and he stands up or sits down. Move him with the arrow keys or drag him anywhere, then press Enter to send him back."
                      className="pointer-events-auto relative block w-full origin-[55%_98%] cursor-grab touch-none select-none [-webkit-touch-callout:none] active:cursor-grabbing"
                    >
                      {/* His legs hang from the seat, or stand on it. The body and the waving arm lean on their own. */}
                      <Image data-clock-leg src={clockLeg} alt="" sizes="3rem" loading="eager" draggable={false} className="absolute top-[75.5%] left-[40.8%] w-[14.45%] origin-top" />
                      <Image data-clock-leg src={clockLeg} alt="" sizes="3rem" loading="eager" draggable={false} className="absolute top-[75.5%] left-[54.9%] w-[14.45%] origin-top -scale-x-100" />
                      <span data-clock-body className="relative block origin-[55%_78%]">
                        <Image
                          data-clock-arm
                          src={clockArm}
                          alt=""
                          sizes="18rem"
                          loading="eager"
                          draggable={false}
                          className="pointer-events-none absolute inset-0 origin-[23.2%_47.2%]"
                        />
                        <Image src={clockBody} alt="" sizes="18rem" loading="eager" draggable={false} className="relative" />
                      </span>
                    </button>
                    <Note
                      data-bubble
                      className="absolute bottom-2 left-[calc(100%+0.75rem)] max-lg:in-[dialog]:max-w-[calc(100vw-11rem)] lg:bottom-18 lg:in-[dialog]:bottom-8"
                    >
                      <span data-line aria-live="polite">Start with the case files.</span>
                    </Note>
                  </div>
                </Perch>
              </div>
            </div>

            <div data-tip="Satyam’s work is filed under three things: websites, agents and business tools." className="flex justify-between gap-6 border-t border-brown/20 pt-6 text-[0.8125rem] leading-relaxed text-muted-brown max-lg:pr-(--lane) lg:col-start-1 lg:row-start-1 lg:flex-col lg:border-0 lg:py-11">
              <p className="font-mono">File No. 001</p>
              <dl className="max-lg:text-right">
                <dt className="font-mono">Filed under</dt>
                <dd>Websites</dd>
                <dd>Agents</dd>
                <dd>Business tools</dd>
              </dl>
            </div>
          </section>

          {sections.map(([id, , says]) => {
            const roof = <Roof id={id} says={says} />;
            if (id === "timeline") return <Timeline key={id} roof={roof} />;
            return (
              // the scroll margin keeps whatever has the focus out from under the shelf
              <section key={id} id={id} className="min-h-[75svh] shelf:[&_:is(a,button)]:scroll-mt-26">
                <div className={`pt-24 lg:pt-34 ${shelf}`}>{roof}</div>
                {content[id]}
              </section>
            );
          })}
        </main>
        <Footer />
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
      className="absolute -top-4 left-[30%] w-4 rotate-6 stroke-muted-brown drop-shadow-[1px_2px_1px_--alpha(var(--color-brown)/30%)] lg:-top-6 lg:w-5.5"
    >
      <path d="M7 20V45a5 5 0 0 0 10 0V13A8 8 0 0 0 1.5 13V48a10.5 10.5 0 0 0 21 0V20" />
    </svg>
  );
}
