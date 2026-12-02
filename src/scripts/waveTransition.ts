import { bayer } from "./bayer";

// Tweakables -------------------------------------------------------------

// How long a wave takes to cross the panel, in ms; each wave rolls its own
// within ±WAVE_SPREAD of it
const WAVE_MS = 900;
const WAVE_SPREAD = 0.15;
// How far through its wave (0 = just started, 1 = fully across) a panel's
// section titles start decoding. Lower starts them sooner
const TITLES_START_AT = 0.35;
// In CSS px: one dither block, and the shortest and widest band riding each
// front (each wave picks one in between)
const BLOCK = 8;
const BAND_MIN = 160;
const BAND_MAX = 320;
// The front is an amorphous, flowing curve: each row of blocks runs up to
// JAG px ahead of or behind the rest, following two layers of smooth noise,
// a broad swell every SWELL px down the stack and finer ripples every
// RIPPLE px, that roll along the front at FLOW wavelengths per second
const STRIP = BLOCK;
const JAG = 90;
const SWELL = 260;
const RIPPLE = 90;
const RIPPLE_SHARE = 0.35;
const FLOW = 0.6;
// How far past the stack's sides an open panel edge reaches, in CSS px, so
// the cards' offset shadows aren't cut while waves run
const EDGE = 24;

// ------------------------------------------------------------------------

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

// Integer hash to [0, 1): stable per (a, b), so a wave's shape only changes
// as smoothly as its noise does, never flickering
function hash(a: number, b: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x27d4eb2d);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

const signed = (a: number, b: number) => hash(a, b) * 2 - 1;

// Smooth 1D value noise in [-1, 1]: random heights at whole numbers, eased
// between them
function noise(seed: number, at: number) {
  const knot = Math.floor(at);
  const t = at - knot;
  const smooth = t * t * (3 - 2 * t);
  const a = signed(seed, knot);
  return a + (signed(seed, knot + 1) - a) * smooth;
}

// How far strip `strip` runs ahead (+) or behind (-) at `seconds`, in px.
// The two layers drift in opposite directions, so the front keeps
// changing shape as it travels instead of sliding across rigidly
function lag(seed: number, strip: number, seconds: number) {
  const y = strip * STRIP;
  const swell = noise(seed, y / SWELL + seconds * FLOW);
  const ripple = noise(seed ^ 0x51ed, y / RIPPLE - seconds * FLOW * 1.7);
  return JAG * ((1 - RIPPLE_SHARE) * swell + RIPPLE_SHARE * ripple);
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

// The side of the stack a wave enters from
export type Side = "left" | "right";

interface Wave {
  // The panel this wave sweeps in
  panel: HTMLElement;
  from: Side;
  start: number;
  duration: number;
  band: number;
  seed: number;
  titlesStarted: boolean;
}

interface Options {
  // Holds every panel in one grid cell; its visible part is where bands draw
  stack: HTMLElement;
  canvas: HTMLCanvasElement;
  // A wave has swept far enough in for this panel's titles to decode
  onTitles: (panel: HTMLElement) => void;
  // This panel is fully covered and can leave the DOM
  onRetire: (panel: HTMLElement) => void;
}

// The strips of the stack on screen this frame (with one spare each side),
// and where the stack and its visible part are
interface Geometry {
  width: number;
  rect: DOMRect;
  // Visible part, in viewport px
  top: number;
  height: number;
  // Stack px above the visible part
  offset: number;
  firstStrip: number;
  lastStrip: number;
}

// Per visible strip, the [left, right] x range, in stack px, a panel shows in
type Spans = [number, number][];

// What each wave has reached this frame, per visible strip
interface Layout {
  // How far each wave's front has travelled from its side, oldest first
  fronts: number[][];
  // Where each wave's panel shows, oldest first, then where the base shows
  spans: Spans[];
  base: Spans;
}

// Sweeps dithered waves across a stack of panels. Each new tab gets its own
// wave, started right away, from the side of the tab picked: a tab right of
// the current one comes in from the right, one left of it from the left.
// Picking tabs quickly sends waves chasing (or meeting) each other; a newer
// wave always shows on top of older ones, and the oldest panel shows where
// no wave has reached yet. Each wave rolls its own speed, band width and
// ragged front, so no two look quite alike.
// While waves run, the stack's height eases to the newest panel's and the
// page drifts towards a scroll target.
// Paint containment clips the panels to the eased height and keeps them out
// of the page's scroll height (plain overflow clipping doesn't, because the
// #AI cards' shadows reach past the stack)
export class WaveStack {
  private waves: Wave[] = [];
  // The panel underneath every wave, swept away by the oldest one
  private base: HTMLElement | null = null;
  private frame = 0;

  // Height and scroll restart their easing whenever a newer wave starts
  private heightFrom = 0;
  private scrollFrom = 0;
  private scrollTo: number | null = null;
  private drifting = false;
  private readonly stopDrift = () => (this.drifting = false);
  private readonly inputs = ["wheel", "touchstart", "keydown"] as const;

  private readonly options: Options;

  constructor(options: Options) {
    this.options = options;
  }

  get running() {
    return this.waves.length > 0;
  }

  // Sends a wave sweeping `panel` in from side `from`. `base` is the panel on
  // screen, used when no wave is already running
  add(
    panel: HTMLElement,
    base: HTMLElement,
    scrollTo: number | null,
    from: Side,
  ) {
    const { stack } = this.options;

    if (!this.running) {
      this.base = base;
      this.heightFrom = base.getBoundingClientRect().height;
      stack.style.contain = "paint";
      this.inputs.forEach((type) =>
        window.addEventListener(type, this.stopDrift, { passive: true }),
      );
    } else {
      // Pick up from wherever the height is mid-ease
      this.heightFrom = stack.getBoundingClientRect().height;
    }

    // A panel picked again while still on screen (as the base, or behind an
    // older wave) keeps showing there: the new wave is added on top, and the
    // panel shows in every area it holds until newer waves cover them. So
    // re-picking never cuts a running wave short

    this.waves.push({
      panel,
      from,
      start: performance.now(),
      duration: WAVE_MS * rand(1 - WAVE_SPREAD, 1 + WAVE_SPREAD),
      band: rand(BAND_MIN, BAND_MAX),
      seed: Math.floor(Math.random() * 0x7fffffff),
      titlesStarted: false,
    });

    this.scrollFrom = window.scrollY;
    this.scrollTo = scrollTo;
    this.drifting = scrollTo !== null && scrollTo < this.scrollFrom;

    stack.style.height = `${this.heightFrom}px`;
    // Clip straight away, before the browser paints the new panel unclipped
    this.render(performance.now());
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  // Lets the stack size itself again. Called once the retired panels have
  // left the DOM, so the stack never springs back to a taller old panel
  release() {
    if (this.running) return;
    const { stack } = this.options;
    stack.style.height = "";
    stack.style.contain = "";
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.inputs.forEach((type) =>
      window.removeEventListener(type, this.stopDrift),
    );
  }

  private progress(wave: Wave, now: number) {
    return Math.min(1, (now - wave.start) / wave.duration);
  }

  private geometry(): Geometry {
    const { stack } = this.options;
    const rect = stack.getBoundingClientRect();
    // Only the stack's on-screen part, so tall panels cost no more than short ones
    const top = Math.max(0, rect.top);
    const bottom = Math.min(window.innerHeight, rect.bottom);
    const height = Math.max(0, bottom - top);
    const offset = top - rect.top;
    return {
      width: stack.offsetWidth,
      rect,
      top,
      height,
      offset,
      firstStrip: Math.max(0, Math.floor(offset / STRIP) - 1),
      lastStrip: Math.ceil((offset + height) / STRIP) + 1,
    };
  }

  // Each wave covers its strip from its own side up to its front. Walking
  // from the newest wave back, a panel shows only where its wave covers and
  // no newer one does. Every cover touches a side, so what's left of each
  // panel is still one unbroken range per strip
  private layout(now: number, geo: Geometry): Layout {
    const { width } = geo;
    const strips = geo.lastStrip - geo.firstStrip + 1;

    const fronts = this.waves.map((wave) => {
      const travel =
        easeInOut(this.progress(wave, now)) * (width + wave.band + 2 * JAG) -
        JAG;
      const seconds = (now - wave.start) / 1000;
      return Array.from(
        { length: strips },
        (_, s) => travel + lag(wave.seed, geo.firstStrip + s, seconds),
      );
    });

    // Per strip, how far the newer waves cover from each side
    const coveredLeft = new Array<number>(strips).fill(-EDGE);
    const coveredRight = new Array<number>(strips).fill(width + EDGE);
    const spans: Spans[] = new Array(this.waves.length);

    for (let w = this.waves.length - 1; w >= 0; w--) {
      const fromLeft = this.waves[w].from === "left";
      spans[w] = fronts[w].map((front, s) => {
        const [lo, hi] = fromLeft
          ? [-EDGE, front]
          : [width - front, width + EDGE];
        const left = Math.max(lo, coveredLeft[s]);
        const right = Math.min(hi, coveredRight[s]);
        if (fromLeft) coveredLeft[s] = Math.max(coveredLeft[s], front);
        else coveredRight[s] = Math.min(coveredRight[s], width - front);
        return [left, Math.max(left, right)];
      });
    }

    const base: Spans = coveredLeft.map((left, s) => [
      left,
      Math.max(left, coveredRight[s]),
    ]);
    return { fronts, spans, base };
  }

  // A clip path showing every one of `areas` (each a span per visible strip),
  // one closed shape per area. The first strip reaches up to the panel's top
  // and the last one down past its bottom. Areas never overlap, so the
  // shapes simply add up
  private clip(geo: Geometry, areas: Spans[]): string {
    const shapes = areas.map((spans) => {
      const right: string[] = [];
      const left: string[] = [];
      spans.forEach(([l, r], s) => {
        const y0 = s === 0 ? 0 : (geo.firstStrip + s) * STRIP;
        const y1 =
          s === spans.length - 1 ? 1e5 : (geo.firstStrip + s + 1) * STRIP;
        right.push(`${r} ${y0}`, `${r} ${y1}`);
        left.unshift(`${l} ${y1}`, `${l} ${y0}`);
      });
      return `M${[...right, ...left].join("L")}Z`;
    });
    return `path("${shapes.join("")}")`;
  }

  // Clips every panel to the areas it shows in and draws the bands
  private render(now: number) {
    const geo = this.geometry();
    const layout = this.layout(now, geo);

    const areas = new Map<HTMLElement, Spans[]>();
    const hold = (panel: HTMLElement, spans: Spans) =>
      areas.set(panel, [...(areas.get(panel) ?? []), spans]);
    this.waves.forEach((wave, index) => hold(wave.panel, layout.spans[index]));
    if (this.base && this.waves.length) hold(this.base, layout.base);

    for (const [panel, spans] of areas) {
      panel.style.clipPath = this.clip(geo, spans);
    }
    if (this.base && !this.waves.length) this.base.style.clipPath = "";

    this.draw(geo, layout);
  }

  private readonly tick = (now: number) => {
    const { stack, onTitles, onRetire } = this.options;

    // The oldest wave is done once its band has left the stack: its panel
    // becomes the base and the one it covered can go, unless a newer wave
    // is still bringing that same panel back in
    while (this.waves.length && this.progress(this.waves[0], now) >= 1) {
      const done = this.waves.shift()!;
      const old = this.base;
      this.base = done.panel;
      if (
        old &&
        old !== done.panel &&
        !this.waves.some((wave) => wave.panel === old)
      ) {
        onRetire(old);
      }
    }

    for (const wave of this.waves) {
      if (!wave.titlesStarted && this.progress(wave, now) >= TITLES_START_AT) {
        wave.titlesStarted = true;
        onTitles(wave.panel);
      }
    }

    this.render(now);

    const newest = this.waves.at(-1);
    if (newest) {
      const eased = easeInOut(this.progress(newest, now));
      // Read live: the new panel can still grow (e.g. projects finish loading)
      const target = newest.panel.getBoundingClientRect().height;
      stack.style.height = `${this.heightFrom + (target - this.heightFrom) * eased}px`;

      if (this.drifting && this.scrollTo !== null) {
        window.scrollTo({
          top: this.scrollFrom + (this.scrollTo - this.scrollFrom) * eased,
          behavior: "instant",
        });
      }
      this.frame = requestAnimationFrame(this.tick);
    } else {
      // All waves done. Height and containment stay until release()
      this.frame = 0;
      this.inputs.forEach((type) =>
        window.removeEventListener(type, this.stopDrift),
      );
    }
  };

  private draw(geo: Geometry, { fronts, spans }: Layout) {
    const { canvas } = this.options;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { rect, top, height, offset, width } = geo;
    const ratio = window.devicePixelRatio || 1;
    canvas.style.left = `${rect.left}px`;
    canvas.style.top = `${top}px`;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${height}px`;
    const pixelWidth = Math.round(rect.width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, rect.width, height);
    if (!fronts.length) return;

    ctx.fillStyle =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--brand-yellow")
        .trim() || "#ffff00";

    // Rows line up with the stack's own top, so blocks don't crawl while scrolling
    const firstRow = Math.floor(offset / BLOCK);
    const lastRow = Math.ceil((offset + height) / BLOCK);
    const columns = Math.ceil(width / BLOCK);
    const rowsPerStrip = STRIP / BLOCK;

    this.waves.forEach((wave, index) => {
      const fromLeft = wave.from === "left";
      for (let row = firstRow; row < lastRow; row++) {
        const strip = Math.floor(row / rowsPerStrip) - geo.firstStrip;
        const front = fronts[index][strip];
        const [shownLeft, shownRight] = spans[index][strip];
        if (shownRight <= shownLeft) continue;

        // The band, in screen x: just behind the front, on this wave's side
        const [bandLeft, bandRight] = fromLeft
          ? [front - wave.band, front]
          : [width - front, width - front + wave.band];
        const firstCol = Math.max(0, Math.floor(bandLeft / BLOCK));
        const lastCol = Math.min(columns, Math.ceil(bandRight / BLOCK));

        for (let col = firstCol; col < lastCol; col++) {
          const x = col * BLOCK;
          // Only over this wave's own panel, never over a newer one
          const middle = x + BLOCK / 2;
          if (middle < shownLeft || middle >= shownRight) continue;
          // Distance of the block's leading edge from the band's tail
          const along = fromLeft ? x + BLOCK - bandLeft : bandRight - x;
          // Solid at the front, thinning out towards the panel it reveals
          if (bayer(col, row) < along / wave.band) {
            ctx.fillRect(x, row * BLOCK - offset, BLOCK, BLOCK);
          }
        }
      }
    });
  }
}
