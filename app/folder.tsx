// A third-cut manila folder: `tab` 0, 1 or 2 puts the tab left, middle or right, like a real filing set.
// The shape is far taller than any folder here, because its box cuts it off at the bottom.
const outline = (tab: number) => {
  const x = tab * 200;
  const end = x + 200;
  const left = tab === 0 ? "M0 3000V14Q0 4 10 4" : `M0 3000V54Q0 44 10 44H${x - 8}Q${x + 2} 44 ${x + 7} 35L${x + 20} 11Q${x + 24} 4 ${x + 33} 4`;
  const right = tab === 2 ? "H590Q600 4 600 14V3000Z" : `H${end - 33}Q${end - 24} 4 ${end - 20} 11L${end - 7} 35Q${end - 2} 44 ${end + 8} 44H590Q600 44 600 54V3000Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 3000"><path d="${left}${right}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") top / 100% auto no-repeat`;
};

const shades = [
  "var(--color-manila)",
  "color-mix(in oklab, var(--color-manila) 94%, var(--color-brown))",
  "color-mix(in oklab, var(--color-manila) 88%, var(--color-brown))",
];

export function Folder({ tab, name, href, tip }: { tab: number; name?: string; href?: string; tip?: string }) {
  const Label = href ? "a" : "span";

  return (
    <>
      <div className="folder-shadow absolute inset-0">
        <div className="card absolute inset-0" style={{ backgroundColor: shades[tab], mask: outline(tab) }} />
      </div>
      {/* the ::after keeps the pointer on the tab while its folder lifts */}
      {name && (
        <Label
          href={href}
          data-tip={tip}
          style={{ left: `${(tab * 100) / 3}%` }}
          className="absolute top-0 flex aspect-[200/46] w-1/3 items-center justify-center font-mono text-[clamp(0.6875rem,3.1vw,0.875rem)] font-semibold decoration-2 underline-offset-4 [a&]:pointer-events-auto [a&]:after:absolute [a&]:after:inset-x-0 [a&]:after:-top-2 [a&]:after:-bottom-3 [a&]:hover:underline"
        >
          {name}
        </Label>
      )}
    </>
  );
}
