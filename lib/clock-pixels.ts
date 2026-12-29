// Mr. Clock as paper bits for the opening: his two image layers sampled onto a grid and snapped to the locked palette.
// c cream, m manila, o orange, r maroon, u muted brown, b brown, . empty
export const fine = `
....................ooooooo...............
..................oorrrrrrrroo............
................orrrruooouurrrrr..........
..............oorruommmommmmorrrr.........
.............ooruomccccuocccmmurrr........
..m.m........orummocccmuocccmmmurrr.......
.mmmm.......orumccmmcccmcccmocmmurrr......
mmmmm.cm...orumcccccccccccccmcmmmrrrr.....
.mccmmm....oromcccccmoccccccccmmmorrr.....
.mccmcm...orummocccccrccmmcccccmomrrrr....
..mmmm....orocccccmumumcrmcmcccommorrr....
..mmmm...orumccccmouumomucouucmmmmmrrr....
...mmm...orumccccmubumuoomuubccmmmmrrrr...
....mmm..rromccccmbbocurmmbbuccmmmmrrrr...
....mmm..rroouocmcuumcouccbuoccmmmmrrrr...
.....mmm.rromccmmmccccooccmmmmmmuumrrrr...
......mmmrromcmmmmmccccccccmmmmmmmmrrbr...
.......mmorumccmmmccmccccccmmmmmmmmrrbb...
.........orrmmmmmcccmommmmccmmmmmmorroo...
..........rromomcccccmmmmmmmcmmoomorrmm...
..........rrummmmcccccccccmmmmmmmooubmcm..
...........rrommmcccccccmmmmmmmmmmmmoomm..
...........rrrmmmmmmccccmmmmmmmmmmmmmmoom.
............rrummomcmcmcmccommmmmmmmmmommo
.............rrummmmmmummmmommmmmmmmmmmmmo
..............rrrommmmummmmmommmmmmmomcmo.
...............rrruoommmmmmoummmmmmmmcmmo.
................rrrrrrrrrrrrommmmmcccmmoo.
..................urrrrrrrrruooooomcmmoo..
..................our.bbrruo....oommmmoo..
.................mmm......mm......mmmooo..
.................mmm......mmm.............
..............ou.mm........mmo............
.............brrrom.........oub...........
.............bbbbbb........urrb...........
...............bbbb........urb............
...........................bb.............`;

// fewer, larger bits for phones
export const coarse = `
.............oorroo.........
...........orruuurrrr.......
.........orrommmmmmurr......
........orummccomccmorr.....
.mmm....rumcmcccccmmmorr....
mmcmm..ormccccmcccccmmurr...
.mmcm..rommcccocmcccmmmrr...
.mmm..ormcccooomomummmmrrr..
..mm..rumccmuuoomuumcmmorr..
...mm.ruomcmbomrcubmcmmorr..
...mmmrummmmmcmocmmmmooorr..
....mmrummmmccccccmmmmmorb..
......rrmmmmcmmmmmmmmmmrro..
.......rommccccmcmmmmoouum..
.......rummmccccmmmmmmmmumm.
........rommmcccmcmmmmmmmomm
........rrommmmmmmommmmmmmmo
.........rrummmmmmmommmmmmm.
...........rrroorrrmmmmmcmo.
............urrrrrruooommmo.
............m....om...mmmo..
...........mm.....mm........
.........urom.....mob.......
.........bbb......urb.......
...........b......rb........`;

const paper: Record<string, string> = { c: "#FFF6E8", m: "#E8C99B", o: "#E07A2F", r: "#8E1F2F", u: "#6B4A3A", b: "#2B160F" };
const ease = (p: number) => p * p * (3 - 2 * p);
const part = (time: number, start: number, length: number) => ease(Math.min(1, Math.max(0, (time - start) / length)));

// Returns draw(seconds). Bits drift in from the screen edges, circle the middle of `box`, then settle into his shape,
// feet first, all home by `end`. One canvas, because hundreds of moving elements would drop frames on a phone.
export function paperBits(canvas: HTMLCanvasElement, box: DOMRect, end: number) {
  const { random, abs, cos, sin, PI } = Math;
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  const rows = (width < 640 ? coarse : fine).trim().split("\n");
  const cell = box.width / rows[0].length;
  const [midX, midY] = [box.x + box.width / 2, box.y + box.height / 2];

  const bits = rows.flatMap((row, r) =>
    [...row].flatMap((ink, c) => {
      if (ink === ".") return [];
      const from = random() * 2 * PI;
      const edge = Math.min(width / 2 / abs(cos(from)), height / 2 / abs(sin(from))) + 20 + random() * 90;
      return {
        color: paper[ink],
        fromX: width / 2 + cos(from) * edge,
        fromY: height / 2 + sin(from) * edge,
        toX: box.x + (c + 0.5) * cell,
        toY: box.y + (r + 0.5) * cell,
        orbit: from + 0.6,
        radius: box.width * (0.16 + 0.5 * random()),
        size: 0.6 + 0.9 * random(),
        spin: (random() - 0.5) * 9,
        enter: random() * 0.4,
        settle: end - 0.6 - (r / rows.length) * 0.3,
      };
    }),
  );

  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext("2d")!;

  return (time: number) => {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    for (const bit of bits) {
      const near = part(time, bit.enter, 0.95);
      const home = part(time, bit.settle, 0.6);
      const angle = bit.orbit + time * 1.9;
      const x = bit.fromX + (midX + cos(angle) * bit.radius - bit.fromX) * near;
      const y = bit.fromY + (midY + sin(angle) * bit.radius * 0.8 - bit.fromY) * near;
      const turn = bit.spin * (1 - home) * (1.4 - time * 0.5);
      const side = cell * (bit.size + (1 - bit.size) * home);
      const [a, b] = [cos(turn) * scale, sin(turn) * scale];
      pen.setTransform(a, b, -b, a, (x + (bit.toX - x) * home) * scale, (y + (bit.toY - y) * home) * scale);
      pen.fillStyle = "rgb(43 22 15 / 0.22)"; // the paper's edge, which is what makes cream bits visible on a cream desk
      pen.fillRect(-side / 2 + 0.6, -side / 2 + 1.1, side, side);
      pen.fillStyle = bit.color;
      pen.fillRect(-side / 2, -side / 2, side, side);
    }
  };
}
