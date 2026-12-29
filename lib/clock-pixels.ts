// Mr. Clock as paper bits for the opening: his two image layers sampled onto a 144-wide grid and snapped to the locked palette.
// Run-length coded, so "12r" is twelve maroon bits. c cream, m manila, o orange, r maroon, u muted brown, b brown, . empty
const shape = `
144.
73.16o55.
68.10o8r6o2r50.
65.8o18r4o3r46.
62.7o25r4o3r43.
60.6o31r3o3r41.
58.6o35r3o3r39.
56.6o11r13b15r3o3r37.
54.5o10r4br2u9o2ur3b12r2o4r35.
53.5o8r3bru2o15m2ourb12r2o3r34.
52.4o7r3bru2o22mourb10r2o4r32.
50.5o6r3bu4o12mc2mc10moub9r2o4r31.
49.4o6r2bru4o5m5c2mrumru2cmcmc7mou10ro4r30.
48.4o5r3bu3o5m7cmcm2rmru8c7mou9ro4r29.
47.4o5r2br3o5m11cmrumru9cmc6mo9r2o3ru27.
46.4o5r2bu3o4m2cm10cmrumru7cm2cmc6moub7r2o3ru26.
14.cm29.4o4r2br3o5m14cmruorucm3cm9c5mu8ro4ru25.
13.c3m27.4o4r2br2o5mro14cmruoru2mcm4cm6c6mo8ro4r25.
6.4m3.mc3m25.4o4r2bu2o5mcorm13coruoru4c4m6cmru5mo7r2o4r24.
6.5m.6m24.4o4r2bu2o4m3cmru13coruoro4cm3cm4cm2rmc5mo7r2o4r23.
5.6m.6m24.3o4r2bu2o3m6corm12cmrmorm13coro2mc5mo7r2o4r22.
5.4mc8m23.3o4r2buo5m6cm2r16cm6cmcm4cmru2m2c6mo7ro5r21.
5.13m22.4o3r2bu2o2m10corm28cm2r2m4c6mo7ro4r21.
.17m21.4o4rbr2o3mcm8cmom21cm6coruc2m3cmc5mu6r2o4r20.
.m2cmc8mc3m21.3o4rbr2o4m41cmo2m5c8mu6ro5r19.
.m3c9m2c2m4.3cm12.4o3r2b2o4m35cm15c9m6r2o4ru18.
.2m2c5m5c3m3.4cm12.3o3r2buo3m52c10mo6ro5r18.
.2m2c4m6c4m.m3c2m11.3o4rbr2o2m53cmc5mc3mu6ro4ru17.
2.5m7c6m3c3m11.3o3r2b2o3m21cmom27cmc2mcmc7m6ro5r17.
2.3m7cmc6m3c2m11.3o3r2bu5m21co2rm24cm4cmc3m2c4mu6ro5r16.
3.4mcm4c6mc5m11.3o3r2b2o2muro20co2ro24cm2c2mc6mc4m6ro5r16.
3.3mcmcm3c4m2cmc3m11.3o3r2buo4murum18cm2ru14cmc2m10cmcmc2mc6mu6ro5r15.
4.3mcm3c4m3cmc3m11.3o3r2bo6mu2rom17c3rm9cm2cm16cm2c4mu4m6ro5r15.
4.3m7cm4c4m11.3o4rbu4m4cmuro17cu2rm7cmoum3cm12cm2cmc2mu2r4mu5ro5ru14.
5.3m3c2mcm4c4m11.3o3r2bo3m6c3m17cm2ro7co2r2mcm8cm7c2m3ru5mo6ro5r14.
5.6mcm3cm2c3m12.2o4rbu3m19c3m5cm2rum5cm3rm14cmcmc2m2rumc6m6ro5r14.
6.9m2c5m11.3o3r2bo3m18cu4bm4c3rm5cm2rum5cm4cm8cmu2mc7mu5ro5ru13.
6.15m12.3o3rbr3m18co4u2bm3co2rm5cu2ro5cmoubum4cmcmc13mo12r13.
7.14m12.2o4rbu3m6cm10cmbumcu2bu3cm2ro4cm3rm4cm4u2bm4cmc15m6ro5r13.
8.12m12.3o3r2bo3m17c2uo2cu3bm3c3r4co2rum2cmc2umou3bmcmcmc15mu5ro5r13.
9.11m12.3o3r2bo2m18cbuo2cu3bu3cu2rm3cu2rom3cmbm2cu3bo4c9mc6mo5ro6r12.
10.o10m11.ro4rbr4m16cmb2ucm4bu3co2ro2cm3rm3cm2um2cu3bucmcmc15mo5ro6r12.
11.10m11.ro4rbu3m15cmcobubu5bu3cm2ru2mo2ru2m2cmbumcm5bmcm5c3mcmc7mb4r2o5r12.
11.6mcmcm11.ro3r2bu3m16cmu9bu4c3r2mu2rm3c2mb2umu5bm7c7m2c4m6ro5r12.
12.4mcmc3m10.ro3r2bo3m16cmu9bu4cu2r2m3rm4cu2bu7bm6cmcmc2mc2mc4mu5ro5r12.
12.5m2c3m9.uro3r2bo2m9cm8co9bu4cm2r2o2rum4cu10bm5cmc2mc4mcmc3mu5ro5ru11.
13.4mc2mcmc8.6r2b3m7cmc2m7cm7bubmcm2cm2ru3rm4cmu8bubm3cm2cm2c3mcmcmc3mo5ro5ru11.
13.4mcmcmcm8.6rbu6m5c2mcm7c5b4u6cur3brm5cu7b3u7c4mcm2cmc4mo5rorb4r11.
14.6mc3m7.6rbu3mo6ru2m9co4b2ubm6co3rbom5cm6b2ubo5cm5c2mc2mc4mo5rorb4r11.
14.8m2cm6.6rbu3mu7rmcm9cu3bubu7co4r2m6c5b3ubm4cmc3m4c8mo5rorb4r11.
15.9m2c5.6rbu3mo7um4c3m4cmu2bum8cuo3ro6cmo4b2ubom2cm2c2m3c11mo5rorb4r11.
16.6mc4m4.6rbu7m2cm2cmc9m14c5ru4c4mu5bo5c7m8r3mo5rorb4r11.
16.8m2c2m3.6rbu4m7cmc10m5cm8cu4ro6c4m3u2mcmcmcmc5mb7ro2mo5rorb4r11.
17.4mc3mc3m2.6rbu3mcm6c12m4cm9cmuruom5cmcm2cm2c14mo7u3mo5ro4b2r11.
18.13mu5rbu3mcm2cm2cmc12m2cmcm2cm7c3m8c2m4c25mu5ro3b3r11.
19.12mo5r2b7mc2mc13m3cmcm27c7m2o15mu6r4b2r11.
20.11mo5r2b5mcm4c13m3cm21cmc3m2c7mo17m7r5bu11.
21.10mo5r2bo2mcm2c2m2c13m4cmcm8cm9cm2cmc11mo15m7r5bu11.
22.9mo5r2bo2mcmcm2cm2c12m17cm11c28m7r5b12.
23.7m2o6rbu2m4cm4c11m21cm6cmcmc25mo7r5b12.
25.5m2o6rbu3m3cmcm3c10m7c2m6cm7c2mcm2cmcmc24mu6r6b12.
26.4m2o6r2b3m3c2m5c8m7cm2um14c3m4cmc24m7r2br2br12.
28.m4o5r2bo3mc4mcm4c4m6cm2c2m2um11c2mub2mcm2c20mc4m7rbu2o2u12.
30.3o6rbu8m15cm4c2m2rom9cm2umcmcm4c22mo7rb3o2m12.
33.6rbr9mcm9cm9cmuruo6moubu4m2cm5c20mu6r2b2o4m11.
33.7rbo2mcmc4muo20cmu8ru7m3cm2cmc7m3o9m7rbu2o5m10.
34.6rbu3m2c2mu2rom2cm18c3m2o2m2c7mc2m4cmcmc3m7o5mu7rb2o6m10.
34.6r2b5mu2rumcm3cm4cm3cm19c4mc2mcmcm2cmc2mcm11omu6r2b2o7m9.
34.u6rbu3m2rum2c4m8cm12cm7c3m2c7mc6m16o4r2bo4mc4m8.
35.6r2b3mo8m4cm2cm2cm4cmcm12cmc3m2c12mo3m13o3r3b3m3c3m8.
35.7rbu12m14cmcm2cm5cmcm4cm2c13mo4c2m10o2r4bum4c4m7.
36.8r14m2cm3cm4c3mcm5cm5cm4c2mc10mo6m2c3m6o2r5b2mc6m7.
36.7rbu8m2c2mcm13cm8cm2cm4cmc3mc2mc5mo9m2c3m4our4bu8m7.
37.7rbo5mcmcmcm2c4m4cm3cm9cm3cmcmc6mc7mo13m2c2m5oub10m6.
37.8ru3mc4mc2mc2m4c2m16cmc9m4c5m2o16m2c2m4o5mror2m6.
38.8ro7mcm2cmc5m2c2m3c2m9cmc11mc5mo21mc2m4om2omr2m6.
38.u8ro20mcmcm3cm6cmc4mc13mo25mc2mor2or3m5.
39.9r10mc3mro3m4cm2cm7cmcmcmcmc12mo29mrmou3o5.
39.u8ru12mor2mc3m2c4m7c4m5c10m2o5m3c20m2omr3m3om2.
40.9ru11mrumcm5cm11cm2cm4c2mu7mo6m6c17mr2mo2mc3m2o.
41.8rbu9mor2mcm2c2m3c2m2c2m3c3mcm4c2mru6mo5m10c13mormo4mo2m2o.
42.9ru6mcoru3m2c2mcm5co2um3c6m2c2mur6mo5m2c4m4cm3c9m2omr4mo2m2o.
43.8rbu6m2r2mcm2c5mc2mcurb4c11mru4mo6m2c3mo3m7c7m4o4m5o.
43.10ru5mro4mc7mcmcurbcm2c11mur4mo6m2c10m5c7m2o5mom2o2.
44.10ru19mcm2rum2c13mru3mo5m2cmo9mo2mc8mc6m4o2.
45.10ruo15mc3m2ru16mubom2o5m3c2m2o4m2c3mc7mcmc5mom2o2.
46.11ru9mc8m2ru2m2c13mo2mo6m6c3mo3m4c4mo2m3c4m2omo3.
47.11ruo16m2ru19m2o6mcmo3m3c3mo2mc4mo3m3c4m4o3.
48.12ru15m2ru18m3o5m3c3m2o2m3c6m3om3c6m4o3.
49.u12ru13mrbu17mouo6m7c3m5c4m3o2cmc5m4o4.
51.13ru4o25mou2ro8m12cmc2m3omcmc6m4o4.
52.18ro14m2o4mou5ro11m6c6m3om4c5m5o4.
53.u18ro9mo5r2u7ruo22m8c6m4o5.
55.20r5uo16ro6mo6mo5m11c6m5o5.
57.18r3o9rb9ro3m2o6mo2m3om5cm5c7m5o5.
59.28r2b8r2o4m2o6mom2omcmcm8c5m5o6.
60.u11rb14r2b7ru3om2omom2om2o2m2o6mcm2c7m6o6.
62.u16rb7r2b7rbr2u20om3cmc6m6o6.
63.ou8rb5rb7rb5r7bu10om7om4c7m6o7.
63.2ou5r9b7rbr9b7.13o2mcm2c7m6o7.
62.4or5br9b4r7br2u13.7o4mcmc7m7o7.
61.2m4o2r2u7.2ubr5b3u6o16.3o3mc11m7o7.
61.3m6o14.rb2.8o18.16m6o8.
60.6m3o19.8o19.14m7o8.
60.c6m2o19.mo7m18.3mo9m8o8.
59.mc6mo21.8m20.10m8o9.
59.mc7m21.9m21.2mo5m.7o9.
59.mc6m23.9m24.m8.uo10.
58.9m23.10m44.
58.8m25.10m43.
49.3u6.8m26.10m42.
47.2u3o2r3.8m27.9moub40.
46.ru4o3r2uo7m28.8mou2bu38.
45.u11ru7m29.7mo4bu37.
45.3u10ru5m31.6mo5b37.
45.2brur2b7ruo3m32.5or6b36.
45.5b2r3b4r2b2uo32.2rub3r4bu36.
45.7br3br7b31.ub6r4b37.
46.13br4b30.2u3r2b2r3b38.
48.16b29.r3u3r5bu38.
49.15b28.2uou4r5b39.
51.u12b28.ru6r4b40.
54.u8b28.8r5b40.
56.7b28.12b41.
58.4b29.11b42.
92.b3u4b44.
144.`;

const paper = { c: "#FFF6E8", m: "#E8C99B", o: "#E07A2F", r: "#8E1F2F", u: "#6B4A3A", b: "#2B160F" };

// starts and stops gently, with a longer tail at the end
const glide = (q: number) => 1 - (1 - q * q * (3 - 2 * q)) ** 1.6;

// Returns draw(seconds). Every bit follows one unbroken spiral, from beyond the edge of the screen to its own place in
// `box`, all home by `end`. One canvas, because thousands of moving elements would drop frames.
export function paperBits(canvas: HTMLCanvasElement, box: DOMRect, end: number) {
  const { random, hypot, atan2, cos, sin, PI } = Math;
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  const step = width < 640 ? 2 : 1; // a quarter of the bits on phones
  const rows = shape
    .trim()
    .split("\n")
    .map((row) => row.replace(/(\d+)(\D)/g, (_, count, ink) => ink.repeat(+count)));
  const cell = box.width / rows[0].length;
  const [midX, midY] = [box.x + box.width / 2, box.y + box.height / 2];
  const edge = hypot(width, height) / 2;

  const piles = Object.entries(paper).map(([ink, color]) => {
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

  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext("2d")!;
  pen.scale(scale, scale);

  return (time: number) => {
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
}
