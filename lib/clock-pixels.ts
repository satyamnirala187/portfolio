// Mr. Clock as paper bits for the opening: his image layers sampled onto a 144-wide grid and snapped to the locked palette.
// Run-length coded, so "12r" is twelve maroon bits. c cream, m manila, o orange, r maroon, u muted brown, b brown, . empty
const shape = `
144.
69.20o55.
65.29o50.
62.9o18r8or46.
60.6o28r5o2r43.
58.5o34r4o2r41.
56.5o38r4o2r39.
54.5o11r18b13r4o2r37.
52.5o9r5b3u11o3u4b11r3o3r35.
51.4o8r4b2u21o2u3b10r3o3r33.
49.4o8r3bu28o2u2b9r3o3r32.
48.4o7r2b2u10o3muruorb7m7ou2b9r2o3r31.
47.3o7r2b2u8o7mu2rorb11m5ou2b8r2o4r29.
46.3o7r2bu7o10mu2rorb14m4ou2b7r3o3r28.
45.3o6r2bu6o13muruorbm2c13m4orb8r2o3r27.
17.2c25.3o6r2b7o10m4curuorbm7c10m3oub8r2o3r26.
9.2c5.2cmc23.3o6rbu5oubo6m8curuorbm10c4muro2m2ou2b7ro4r25.
8.3cm4.5m21.3o5r2bu6o2ru4m10coruorbm13cmrbo4m2o2b7ro4r24.
8.2c3m2.mc4m20.3o5r2bu5o2morb2m12curuorbm13c3r6m2orb7ro4r23.
8.5m2.6m19.3o5r2bu4o5m2ru13corumrb13corbmc6m2oub7ro4r22.
8.6m.6m19.2o5r2b5o7mrbo13c2mc2m12cm2ru3c7moub6r2o3r22.
8.6m.6m18.3o4r2bu4o6m2cu2r30corbm5c6moub6ro4r21.
3.4c.13m17.3o5rbu4o5m4cmum30cmuo7c6morb6ro4r20.
3.3mcm.12m16.3o5rbu4o5m49c6mob7ro4r19.
3.5m.12m4.4m8.2o5rbu4o5m51c6mob11r19.
3.18m3.m3c2m6.3o4r2b4o5m53c6mub6ro4r18.
4.9m4c5m.m4c2m6.2o5rbu3o5m55c6mrb10r18.
4.7m6c5m.m3c3m5.3o4rbu4o4m20cm36c5mob11r17.
4.6m6c8m2c3m6.2o4r2b4o4m20co2rm35c5mub10r17.
5.3m8c5m4c3m6.3o4rbu3o5m20cu2rm36c4mob8r3b16.
6.2m7c5m4c4m6.2o4r2b3oubu2m21co2ru35cmur3mub7r3b16.
6.3m6c4m4c4m6.3o4rbu3o2rbrm21cm3r33cmu2rbo3m9r3b15.
7.2m7c3m4c3m7.2o4r2b3o2mu2rbum20c3rm8c2m21co2rbr5mub7r3b15.
7.2m7c2m4c4m7.2o4rbu3o4m3ru20co2ru7cm2ru19cm2rbomc5mb7r4b14.
8.3m11c4m6.2o5rb3o4m2cmrm20cm3r7co2ru19cmrum4c4mub7r3b14.
8.5m9c3m7.2o4rbu3o4m26c3rm6c3rm27c4mob7r3b14.
9.10mc5m7.2o4rbu2o4m16cm3bum5co2ru5cm3r5cmu2bum18c4m8r4b13.
9.15m7.2o5rb3o4m15cu6bm4cm3r5cu2ru4cm6bm17c4mub7r3b13.
10.13m8.2o4rbu3o4m14cmbucmu3b5c3rm3cm3rm3cmbu2cu3bm16c4mob7r3b13.
11.o11m8.2o4rbu2o4m15c2b3cu3bu4cu2ro3cm3r4cubm2cu3bu17c4mb7r4b12.
12.o11m7.2o4rb3o4m14cm2b3c5b4cm2ru3c3ro3cm2b3cu4b17c4mu7r4b12.
13.o10m6.2o5rb3o3m15cu2bmcm5b4cm3rmcm3rm3cu2bmcm5bm16c4mub6r4b12.
14.10m6.2o4rbu2o4m15cu3bu6bm4cu2rmco2ru4cu3bu6bm17c3mob6r4b12.
14.o10m5.2o4rbu2o4m15c11bm4co2ruc3rm4cu10bm16c5mb7r3b12.
15.10m5.2o4rbu2o4m15c9bubm4cm3rm3r5cu8bubm16c5mb7r3b12.
15.6mc4m4.2o4rbu2o4m15cu8bub6c6ru5cu8bubm17c4m8r4b11.
16.5m3c2m4.2o4rb3o3m16cu9bu6co5rm5cu9bu17c5mu7r4b11.
16.6m3c2m3.2o4rb3o3m16cm6b2ubm6cm5r6cm6b2ubo17c5mu7r4b11.
17.6m4cm2.2o4rb2o9m12c5b2u2b7cmb2rbo7cu5bu2b12c11mu7r4b11.
17.6m4cm2.2o4rb2om8bm11cm2b3u2bm7cor2oru7cm2b3u2bm12c8r3mu7r4b11.
18.6m3c3mo5rb2om8rm12cm5bm8cor2orb8cm5bm13cb7ro2mu7r4b11.
19.8mc2m2o4rb2omu7rm5c6m3c3m10cmb3ru10c3m4c6m5c8u3mu7r4b11.
20.10m2o4rb2o4m9c9m16corbum15c9m10c5mu7r4b11.
21.9m2o4rb2o4m8c11m35c10m8c6mu7r4b11.
22.8m2o4rb2o4m8c11m34c11m8c6mu7r4b11.
23.7m2o4rbuo4m8c12m33c12m6c7m8r4b11.
24.6m2o4rbu2o3m7c13m33c12m6c7m8r4b11.
25.5m2o4rbu2o3m7c13m33c12m6c6mo7r4b12.
26.o3m2o6r2o3m8c12m33c12m5c7mo7r4b12.
27.4mo5rb2o4m7c11m34c11m6c7mu7r4b12.
29.3o5rb2o4m8c10m7c2um15cobm7c10m6c7m8r4b12.
31.2o4rbuo4m9c8m8cmbum13cobu9c8m6c8m7ruou2b12.
31.2o4rbu2o3m10c5m11cm2rm10cmubu11c5m7c8mo7r4o13.
31.2o5rb2o4m26cmubum6cmorbm18c14mu6r3o3m12.
32.o5rbuo4m28corbuo2mou2bum18cm3o11m7r3o4m11.
32.2o4rbr2o3m4c3m22cmou4b2um19cm8o6mo7r2o6m10.
32.2o5rb2o4m2cmrbu26c3m22cm11o3mu6ru2o7m9.
33.o5rbuo5mub2ro51c17o6ro8m9.
33.2o5rb2o2mub2rum51cmo3m13o5rbu2m3c4m8.
33.2o5rbuo2m3rm53cmo4c3m9ou4r2bom3c4m8.
34.2o5rb2om2om54co6m3c2m7orbr3bum3c5m7.
34.2o5rbuo5m52cmo10m2c3m4our4bom2c5m7.
35.2o5rb2o4m52cmo13m2c3m4ou2b.m2c5m7.
35.2o5rbro5m51co18m2c2m5o3m3ou2m6.
36.2o5rbuo5m49cmo21m2c3m4or2mr2m6.
37.o6rbo8m45c2mo25m2c2mor2or2m6.
37.2o6rbo7m43c34m2omr4o5.
38.o6rbro8m6c2m31c5mo6m3c21mr2mu3m4o2.
38.2o6rbu9m4cobu30co2r3mo6m7c16moumo2mc4m2o.
39.2o6rbu10mcmbru28c3mbro2mo5m11c13mromr4mo3mo.
40.o7rbu10mu2rm13c4m7cmc5mu2rmo6m2c4m8c9morm2o4m2om2o.
41.o7rbu9mbro2m12cmbru5c10mbr2o6m2c4mo3m7c7mror5m5o.
41.2o7rbuo6mu2r8mc2m3c2mbrumc13mu2ro5m3c7mo3m4c4mo3mo6m4o2.
42.2o7rbro5mbro16mbru16mbu6m2cmo10mom2c3m2o10m4o2.
43.2o7r2bo5mo17mbru17mo6m3c3mo3m4c2mc4m2om3c5m5o2.
44.2o8rbu22mbru17mo6mc2m4c3mo3m3c2mo2mom3c5m4o3.
45.2o8rbro20mbru17mo5m2cm3o2m3c3mom2cm4om4c5m4o3.
46.o10rbro18mbru16mo6m4c3m2om7c2m4o4c5m5o3.
47.12rbuo16mbru16mo6m8c2m7cm4om4c5m4o4.
49.12rbro4m4o6muo14mouro9m9cm2c3m3om4c6m4o4.
50.13r2bu2o5ro13mo2rmou3ru13m4c9mom4c6m5o4.
51.15rb7ro9mo5rb5ro10m3o8m11c6m4o5.
53.23r7o7rb5ro2m4o4m7o2m12c6m5o5.
55.35rb5rom16o2m11c6m6o5.
57.16r2b15rb5r18o4m8c7m5o6.
59.16rb5r4b5rb5r19o5m6c6m6o6.
61.14rb5rb7r2b7r2u19om4c7m7o6.
64.9r10b6rb4r6b2.u15om4c8m6o7.
64.3ou8b5r3b4r9b8.11o2m4c8m7o7.
64.4or3bru9r9b2u15.6o15m6o8.
64.10o7.3b2r3bu4o19.o15m7o8.
64.9mo11.om2o5m19.16m7o8.
64.10m11.9m20.14m7o9.
64.10m11.9m21.2mo9m8o9.
64.m7c2m11.2m6cm23.9m9o9.
64.2m6c2m11.2m6cm27.4m4.2u3o10.
64.m7c2m11.2m6cm50.
64.m7c2m11.2m6cm50.
64.2m6c2m11.2m6cm50.
64.m7c2m11.2m6cm50.
64.m7c2m11.2m6cm50.
64.m7c2m11.2m6cm50.
64.2m6c2m11.2m6cm50.
64.2m3cmc3m11.2m2cm3cm50.
64.10m11.9m50.
64.u8mu11.o7mo50.
64.ruo4mou2b9.2bu5m3u49.
63.r3u7rb8.2b7r3ur48.
62.br6u4r2b6.3b4r6urb47.
61.br3uo2ur2ur4b5.4br4u2o2urb47.
61.b2ru2o2u4r5b3.4b5ru2o2ur2b46.
61.2b3r2u5r5b3.5b5r2urur2b46.
61.2b9r6b3.6b8r3b46.
61.16b4.17b46.
61.17u3.17u46.
60.18b3.17b46.
144.
`;

const paper = { c: "#FFF6E8", m: "#E8C99B", o: "#E07A2F", r: "#8E1F2F", u: "#6B4A3A", b: "#2B160F" };

// On the move at once, never in a rush, and a long gentle stop
const glide = (q: number) => 1 - (1 - q ** 1.35) ** 2;

// Returns draw(seconds). Every bit follows one unbroken spiral, from beyond the edge of the screen to its own place in
// `box`, all home by `end`. One canvas, because thousands of moving elements would drop frames.
export function paperBits(canvas: HTMLCanvasElement, box: DOMRect, end: number) {
  const { random, hypot, atan2, cos, sin, PI } = Math;
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  const rows = shape
    .trim()
    .split("\n")
    .map((row) => row.replace(/(\d+)(\D)/g, (_, count, ink) => ink.repeat(+count)));
  const cell = box.width / rows[0].length;
  const [midX, midY] = [box.x + box.width / 2, box.y + box.height / 2];
  const edge = hypot(width, height) / 2;

  const cut = (step: number) =>
    Object.entries(paper).map(([ink, color]) => {
      const bits = [];
      for (let r = 0; r < rows.length; r += step) {
        for (let c = 0; c < rows[r].length; c += step) {
          if (rows[r][c] !== ink) continue;
          const [x, y] = [(c + step / 2) * cell - box.width / 2, (r + step / 2) * cell - box.height / 2];
          const wait = random() * 0.4;
          bits.push({
            radius: hypot(x, y),
            angle: atan2(y, x),
            far: edge * (0.75 + 0.6 * random()),
            sweep: 1.3 + 0.9 * random(),
            sway: random() * 2 * PI,
            grow: random() - 0.35,
            wait,
            length: (end - wait) * (0.86 + 0.14 * random()),
          });
        }
      }
      return { color, bits };
    });

  const pen = canvas.getContext("2d")!;
  const draw = (time: number, step: number, piles: ReturnType<typeof cut>) => {
    pen.clearRect(0, 0, width, height);
    for (const { color, bits } of piles) {
      pen.fillStyle = color;
      for (const bit of bits) {
        const left = 1 - glide(Math.min(1, Math.max(0, (time - bit.wait) / bit.length)));
        const angle = bit.angle - bit.sweep * left;
        const radius = bit.radius + bit.far * left;
        const drift = bit.sway + time * 1.2;
        const size = cell * step * (1.04 + bit.grow * left);
        pen.fillRect(
          midX + cos(angle) * radius + cos(drift) * 14 * left - size / 2,
          midY + sin(angle) * radius + sin(drift) * 14 * left - size / 2,
          size,
          size,
        );
      }
    }
  };
  const size = (scale: number) => {
    canvas.width = width * scale;
    canvas.height = height * scale;
    pen.scale(scale, scale);
  };

  // A quarter of the bits on phones, and on a computer that needs too much of a frame for all of them.
  if (width >= 640 && (navigator.hardwareConcurrency ?? 8) > 4) {
    const piles = cut(1);
    size(Math.min(devicePixelRatio, 2));
    draw(0, 1, piles); // the first time is slower than all that follow
    const from = performance.now();
    draw(0, 1, piles);
    if (performance.now() - from < 4) return (time: number) => draw(time, 1, piles);
  }
  const piles = cut(2);
  size(Math.min(devicePixelRatio, width < 640 ? 2 : 1.5));
  return (time: number) => draw(time, 2, piles);
}
