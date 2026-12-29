// A third-cut manila folder: `tab` 0, 1 or 2 puts the tab left, middle or right, like a real filing set.
const outline = (tab: number) => {
  const x = tab * 200;
  const end = x + 200;
  const left = tab === 0 ? "M0 900V14Q0 4 10 4" : `M0 900V54Q0 44 10 44H${x - 8}Q${x + 2} 44 ${x + 7} 35L${x + 20} 11Q${x + 24} 4 ${x + 33} 4`;
  const right = tab === 2 ? "H590Q600 4 600 14V900Z" : `H${end - 33}Q${end - 24} 4 ${end - 20} 11L${end - 7} 35Q${end - 2} 44 ${end + 8} 44H590Q600 44 600 54V900Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900"><path d="${left}${right}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") top / 100% auto no-repeat`;
};

const shades = [
  "var(--color-manila)",
  "color-mix(in oklab, var(--color-manila) 94%, var(--color-brown))",
  "color-mix(in oklab, var(--color-manila) 88%, var(--color-brown))",
];

export function Folder({ tab, name }: { tab: 0 | 1 | 2; name?: string }) {
  return (
    <>
      <div className="folder-shadow absolute inset-0">
        <div className="card absolute inset-0" style={{ backgroundColor: shades[tab], mask: outline(tab) }} />
      </div>
      {/* the ::after keeps the pointer on the tab while its folder lifts */}
      {name && (
        <a
          href="#case-files"
          style={{ left: `${(tab * 100) / 3}%` }}
          className="pointer-events-auto absolute top-0 flex aspect-[200/46] w-1/3 items-center justify-center font-mono text-[clamp(0.6875rem,3.1vw,0.875rem)] font-semibold decoration-2 underline-offset-4 after:absolute after:inset-x-0 after:top-full after:h-3 hover:underline"
        >
          {name}
        </a>
      )}
    </>
  );
}
