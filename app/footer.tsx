import { GITHUB, LINKEDIN } from "@/lib/links";

const links = { GitHub: GITHUB, LinkedIn: LINKEDIN };

// The front of a manila folder, closed over the end of the page. Its tab goes back to the top.
export function Footer() {
  return (
    <footer className="folder-shadow relative">
      <a
        href="#home"
        className="tab card absolute right-4 bottom-[calc(100%-1px)] flex h-12 w-44 items-center justify-center gap-2 bg-manila font-mono text-sm font-semibold decoration-2 underline-offset-4 -outline-offset-5! hover:underline sm:right-10"
      >
        Back to top
        <svg viewBox="0 0 10 16" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 stroke-current">
          <path d="M1 5l4-4 4 4M5 1.5V15" />
        </svg>
      </a>
      <div className="card bg-manila">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-y-6 px-4 pt-9 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:flex-row sm:items-end sm:justify-between sm:px-10 lg:pt-11 lg:pb-10">
          <div>
            <p className="font-display text-4xl leading-none font-semibold tracking-[-0.02em]">Satyam Nirala</p>
            <p className="mt-2 text-lg">Nirala Labs</p>
          </div>
          <ul className="flex max-sm:flex-col max-sm:border-b max-sm:border-brown/25 sm:gap-x-8">
            {Object.entries(links).map(([name, href]) => (
              <li key={name} className="max-sm:border-t max-sm:border-brown/25">
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-12 items-center text-lg font-semibold underline decoration-maroon decoration-2 underline-offset-4 hover:text-maroon"
                >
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
