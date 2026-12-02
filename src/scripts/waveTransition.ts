// Tweakables -------------------------------------------------------------

// How long one wave takes to cross the panel, in ms
export const WAVE_MS = 900;
// How far through its wave (0 = just started, 1 = fully across) a panel's
// section titles start decoding. Lower starts them sooner
export const TITLES_START_AT = 0.35;
// In CSS px: one dither block, and the width of the band riding each front
const BLOCK = 8;
const BAND = 256;

// ------------------------------------------------------------------------

// 8x8 Bayer matrix: the order an ordered dither switches cells on, so the
// band thins out in an even, stepped pattern instead of a soft gradient
const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

interface Wave {
  // The panel this wave sweeps in
  panel: HTMLElement;
  start: number;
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

// Sweeps dithered waves left to right across a stack of panels. Each new tab
// gets its own wave, started right away, so picking tabs quickly sends waves
// chasing each other: the newest panel shows left of the newest front, each
// older one between its own front and the next newer one, and the oldest to
// the right of every front. While waves run, the stack's height eases to the
// newest panel's and the page drifts towards a scroll target.
// Paint containment clips the panels to the eased height and keeps them out
// of the page's scroll height (plain overflow clipping doesn't, because the
// #AI cards' shader canvases are positioned against ancestors outside it)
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

  // Sends a wave sweeping `panel` in. `base` is the panel on screen, used
  // when no wave is already running
  add(panel: HTMLElement, base: HTMLElement, scrollTo: number | null) {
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

    // A panel picked again while still on screen moves to the front: drop its
    // old wave, or, if it was the base, let the oldest wave's panel take over
    this.waves = this.waves.filter((wave) => wave.panel !== panel);
    if (this.base === panel) {
      const oldest = this.waves.shift();
      this.base = oldest?.panel ?? null;
    }

    this.waves.push({ panel, start: performance.now(), titlesStarted: false });
    panel.style.clipPath = "inset(0 100% 0 0)";

    this.scrollFrom = window.scrollY;
    this.scrollTo = scrollTo;
    this.drifting = scrollTo !== null && scrollTo < this.scrollFrom;

    stack.style.height = `${this.heightFrom}px`;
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
    return Math.min(1, (now - wave.start) / WAVE_MS);
  }

  private readonly tick = (now: number) => {
    const { stack, onTitles, onRetire } = this.options;
    const width = stack.offsetWidth;
    const front = (wave: Wave) =>
      easeInOut(this.progress(wave, now)) * (width + BAND);

    // The oldest wave is done once its band has left the stack: its panel
    // becomes the base and the one it covered can go
    while (this.waves.length && this.progress(this.waves[0], now) >= 1) {
      const done = this.waves.shift()!;
      if (this.base) onRetire(this.base);
      this.base = done.panel;
    }

    for (const wave of this.waves) {
      if (!wave.titlesStarted && this.progress(wave, now) >= TITLES_START_AT) {
        wave.titlesStarted = true;
        onTitles(wave.panel);
      }
    }

    // Each panel shows between the next newer front and its own front
    const fronts = this.waves.map(front);
    this.waves.forEach((wave, index) => {
      const left = fronts[index + 1] ?? 0;
      wave.panel.style.clipPath = `inset(0 calc(100% - ${fronts[index]}px) 0 ${left}px)`;
    });
    if (this.base) {
      this.base.style.clipPath = this.waves.length
        ? `inset(0 0 0 ${fronts[0]}px)`
        : "";
    }

    this.draw(fronts);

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

  private draw(fronts: number[]) {
    const { stack, canvas } = this.options;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = window.devicePixelRatio || 1;
    const rect = stack.getBoundingClientRect();
    // Only the stack's on-screen part, so tall panels cost no more than short ones
    const top = Math.max(0, rect.top);
    const bottom = Math.min(window.innerHeight, rect.bottom);
    const height = Math.max(0, bottom - top);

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
    const offset = top - rect.top;
    const firstRow = Math.floor(offset / BLOCK);
    const lastRow = Math.ceil((offset + height) / BLOCK);
    const columns = Math.ceil(rect.width / BLOCK);

    for (const front of fronts) {
      const firstCol = Math.max(0, Math.floor((front - BAND) / BLOCK));
      const lastCol = Math.min(columns, Math.ceil(front / BLOCK));
      for (let col = firstCol; col < lastCol; col++) {
        // Solid at the front, thinning out towards the panel it reveals
        const density = (col * BLOCK + BLOCK - (front - BAND)) / BAND;
        for (let row = firstRow; row < lastRow; row++) {
          if (BAYER[row % 8][col % 8] / 64 < density) {
            ctx.fillRect(col * BLOCK, row * BLOCK - offset, BLOCK, BLOCK);
          }
        }
      }
    }
  }
}
