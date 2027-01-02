import Image, { type StaticImageData } from "next/image";
import arm from "@/assets/mr-clock-arm.webp";
import bow from "@/assets/mr-clock-bow.webp";
import front from "@/assets/mr-clock-case.webp";
import folderShadow from "@/assets/mr-clock-folder-shadow.webp";
import folder from "@/assets/mr-clock-folder.webp";
import forearm from "@/assets/mr-clock-forearm.webp";
import leg from "@/assets/mr-clock-leg.webp";

// Places are measured from the middle of his case, which has a radius of 354. His whole box is 1029 by 905 of these.
type Box = { x: number; y: number; w: number; h: number };

const at = ({ x, y, w }: Box) => ({ left: `${(x + 566) / 10.29}%`, top: `${(y + 358) / 9.05}%`, width: `${w / 10.29}%` });

// `turn` is how far it slides when he turns all the way to the right and down. What is nearer slides further, and that is
// all his depth is. guide.tsx moves it, in parts of the picture's own size, so it is the same at every size of him.
function Layer({ src, sizes, turn, style, ...box }: Box & { src: StaticImageData | string; sizes?: string; turn?: [number, number]; style?: React.CSSProperties }) {
  const { w, h } = box;
  return (
    <Image
      src={src}
      alt=""
      width={typeof src === "string" ? Math.round(w) : undefined}
      height={typeof src === "string" ? Math.round(h) : undefined}
      sizes={sizes}
      loading="eager"
      draggable={false}
      data-turn={turn && `${(turn[0] / w) * 100} ${(turn[1] / h) * 100}`}
      className="pointer-events-none absolute max-w-none"
      style={{ ...at(box), ...style }}
    />
  );
}

const draw = ({ x, y, w, h }: Box, shapes: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}">${shapes}</svg>`)}`;

const fade = (id: string, angle: number, stops: [number, string][]) =>
  `<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">${stops.map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`).join("")}</linearGradient>`;

const mark = (angle: number, length: number, width: number, x = 0) =>
  `<rect x="${x - width / 2}" y="-279" width="${width}" height="${length}" rx="5" transform="rotate(${angle})" fill="url(#a)" stroke="#430d05" stroke-width="2"/>`;

const hand = (x: number, y: number) =>
  [
    [0, 0, "#5b0d0b", 22],
    [-2, 0, "#9a1716", 15],
    [-4.5, -6, "#c3312a", 3.5],
  ]
    .map(([dx, dy, color, width]) => `<path d="M${dx} ${dy}L${x + Number(dx)} ${y}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`)
    .join("");

const disc = { x: -357, y: -357, w: 714, h: 714 };
const face = { x: -300, y: -300, w: 600, h: 600 };
const smile = { x: -210, y: 0, w: 420, h: 125 };
const dial = { x: -70, y: -175, w: 140, h: 205 };
const eye = { x: -46, y: -65, w: 92, h: 130 };
const cover = { x: 103.6, y: 68, w: 365, h: 342 };

const wall = draw(disc, `${fade("a", 60, [[0, "#9a2d1a"], [0.45, "#6d210d"], [1, "#360c03"]])}<circle r="353" fill="url(#a)"/>`);

// what the rim throws on the face
const shade = draw(
  face,
  `<radialGradient id="a" gradientUnits="userSpaceOnUse" cx="12" cy="16" r="312"><stop offset=".86" stop-color="#c9742a" stop-opacity="0"/><stop offset=".93" stop-color="#cf7f35" stop-opacity=".5"/><stop offset="1" stop-color="#a9561c" stop-opacity=".85"/></radialGradient><circle r="299.5" fill="url(#a)"/>`,
);

const marks = draw(
  face,
  fade("a", 0, [[0, "#b8281f"], [0.5, "#96201a"], [0.55, "#5c140b"], [1, "#4a0f07"]]) +
    [30, 60, 120, 150, 210, 240, 300, 330].map((angle) => mark(angle, 50, 15)).join("") +
    mark(0, 64, 16, -11.5) + mark(0, 64, 16, 11.5) + mark(90, 58, 20) + mark(180, 62, 20) + mark(270, 58, 20),
);

const mouth = draw(
  smile,
  `<g fill="#ffab69" opacity=".85"><circle cx="-161" cy="47" r="42"/><circle cx="161" cy="47" r="42"/></g><path d="M-66 74Q0 142 66 74" fill="none" stroke="#5a1c0c" stroke-width="11" stroke-linecap="round"/>`,
);

const look = draw(
  eye,
  `<radialGradient id="a" cx=".42" cy=".4" r=".62"><stop offset=".62" stop-color="#130805"/><stop offset=".78" stop-color="#5a2f1b"/><stop offset="1" stop-color="#6b3a20"/></radialGradient>${fade("b", 90, [[0, "#7d6355"], [0.4, "#2a1610"], [1, "#2a161000"]])}<g transform="rotate(4)"><ellipse rx="39.5" ry="55" fill="#0d0504"/><ellipse rx="32" ry="47" fill="url(#a)"/><ellipse cx="-3" cy="-4" rx="30" ry="42" fill="url(#b)" opacity=".55"/><ellipse cx="-1" cy="4" rx="21" ry="33" fill="#090302"/><ellipse cx="-9" cy="-24" rx="11.5" ry="16" transform="rotate(8 -9 -24)" fill="#fffaf0"/><ellipse cx="13" cy="30" rx="3.4" ry="2.4" transform="rotate(-35 13 30)" fill="#fff3df"/></g>`,
);

const handsShade = draw(dial, `<path d="M-46 -149L0 0L43 -115" opacity=".5" fill="none" stroke="#d98a45" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`);

const hands = draw(
  dial,
  `${hand(-46, -149)}${hand(43, -115)}<circle r="20" fill="#5e1c08"/><circle r="11.5" cx="-1" cy="-1" fill="#b4531f"/><circle r="5" cx="-4" cy="-5" fill="#dc7c3c"/>`,
);

// Mr. Clock, back to front. His legs hang from the seat, or stand on it. The body and the two parts of the waving arm lean
// on their own. This is how he looks standing still, a little turned to the left.
export function Clock() {
  return (
    <>
      <Image data-clock-leg src={leg} alt="" sizes="3rem" loading="eager" draggable={false} className="absolute top-[75.5%] left-[40.8%] w-[14.45%] origin-top" />
      <Image data-clock-leg src={leg} alt="" sizes="3rem" loading="eager" draggable={false} className="absolute top-[75.5%] left-[54.9%] w-[14.45%] origin-top -scale-x-100" />
      <span data-clock-body className="relative block aspect-[720/633] origin-[55%_78%]">
        <span data-clock-arm className="absolute inset-0 origin-[30.2%_47.7%]">
          <Layer src={arm} sizes="5rem" x={-450.8} y={-52} w={231} h={190} />
          <span data-clock-elbow className="absolute inset-0 origin-[15.1%_37.9%]">
            <Layer src={forearm} sizes="5rem" x={-553.6} y={-256} w={208} h={280} />
          </span>
        </span>
        <Layer src={wall} {...disc} x={-327} y={-352} turn={[-26, -9]} />
        <Layer src={front} sizes="14rem" {...disc} />
        <Layer src={shade} {...face} turn={[7, 6]} />
        <Layer src={marks} {...face} turn={[5, 3.5]} />
        <Layer src={mouth} {...smile} turn={[9, 6.3]} />
        {[-104, 104].map((x) => (
          <span key={x} data-clock-eye className="absolute inset-0" style={{ transformOrigin: `${(x + 566) / 10.29}% ${(-40 + 358) / 9.05}%` }}>
            <Layer src={look} {...eye} x={x - 46} y={-112} turn={[14, 9.8]} />
          </span>
        ))}
        <Layer src={handsShade} {...dial} turn={[4, 2.8]} />
        <Layer src={hands} {...dial} turn={[19, 13.3]} />
        <Layer src={bow} sizes="4rem" x={-92} y={268} w={183} h={104} turn={[22, 15.4]} />
        {/* only on the case, not on the page behind him */}
        <span className="absolute inset-0 [clip-path:circle(36.5%_at_55%_39.6%)]">
          <Layer src={folderShadow} sizes="9rem" x={75.6} y={50} w={451} h={440} turn={[-10, -8]} />
        </span>
        <span data-clock-folder className="absolute inset-0 origin-[90%_52%]">
          <Layer src={folder} sizes="7rem" {...cover} turn={[30, 21]} />
        </span>
      </span>
    </>
  );
}
