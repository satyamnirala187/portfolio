import { EMAIL, GITHUB, INSTAGRAM, LINKEDIN } from "@/lib/links";

const links = {
  LinkedIn: [LINKEDIN, "Satyam on LinkedIn. You can send a message there too."],
  GitHub: [GITHUB, "The public code: DataPilot, RouteWise and this website."],
  Instagram: [INSTAGRAM, "Satyam on Instagram, as @niralasatty."],
};
const link = "flex min-h-12 items-center text-lg underline decoration-maroon decoration-2 underline-offset-4 hover:text-maroon";

// The front of a manila folder, closed over the end of the page. Its tab goes back to the top.
export function Footer() {
  return (
    <footer className="folder-shadow relative">
      <a
        href="#home"
        data-tip="All the way up again. I’ll come along."
        className="tab card absolute right-4 bottom-[calc(100%-1px)] flex h-12 w-44 items-center justify-center gap-2 bg-manila font-mono text-sm font-semibold decoration-2 underline-offset-4 -outline-offset-5! hover:underline sm:right-10"
      >
        Back to top
        <svg viewBox="0 0 10 16" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 stroke-current">
          <path d="M1 5l4-4 4 4M5 1.5V15" />
        </svg>
      </a>
      <div className="card bg-manila">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-y-6 px-4 pt-9 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:flex-row sm:items-end sm:justify-between sm:px-10 lg:pt-11 lg:pb-10">
          <div data-tip="Satyam Nirala, and Nirala Labs since November 2026.">
            <p className="font-display text-4xl leading-none font-semibold tracking-[-0.02em]">Satyam Nirala</p>
            <p className="mt-2 text-lg">Nirala Labs</p>
          </div>
          <ul className="flex flex-wrap gap-x-8 max-sm:border-y max-sm:border-brown/25 max-sm:*:first:basis-full max-sm:*:first:border-b max-sm:*:first:border-brown/25 sm:justify-end">
            <li>
              <a href={`mailto:${EMAIL}`} data-tip="Opens your email app, addressed to Satyam." className={`font-semibold ${link}`}>
                <span className="sr-only">Email: </span>
                {EMAIL}
              </a>
            </li>
            {Object.entries(links).map(([name, [href, tip]]) => (
              <li key={name}>
                <a href={href} target="_blank" rel="me noopener noreferrer" data-tip={tip} className={`${name === "Instagram" ? "text-muted-brown" : "font-semibold"} ${link}`}>
                  {name}
                  <span className="sr-only">, opens in a new tab</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
