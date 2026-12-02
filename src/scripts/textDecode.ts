import { randomGlyph } from "./glyphs";

// Tweakables -------------------------------------------------------------

// Glyphs in the scrambled band riding the front of each text
const BAND = 6;
// Time per character, and the shortest and longest a single text takes, in ms
const MS_PER_CHAR = 12;
const MIN_MS = 300;
const MAX_MS = 800;

// ------------------------------------------------------------------------

// Text that animates on its own or must stay readable as is: screen-reader
// copies, the decoding headings (DecodeText runs its own animation), and
// anything hidden from assistive tech, like panels being swept away
const SKIP =
  ".sr-only, [data-decode-skip], [aria-hidden='true'], script, style";

// Element -> the values of its direct text nodes, in order
export type TextSnapshot = Map<Element, string[]>;

interface Job {
  node: Text;
  from: string;
  to: string;
  start: number;
  duration: number;
  // What we last wrote; anything else means React changed the text meanwhile
  written: string | null;
}

const jobs = new Map<Text, Job>();
let frame = 0;

function textNodes(root: Element) {
  const byParent = new Map<Element, Text[]>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    const parent = text.parentElement;
    if (!parent || !text.nodeValue?.trim() || parent.closest(SKIP)) continue;
    const list = byParent.get(parent) ?? [];
    list.push(text);
    byParent.set(parent, list);
  }
  return byParent;
}

// What every visible text says right now. Texts mid-animation count as what
// they are decoding to, so switching again mid-way starts from real words
export function snapshotText(root: Element): TextSnapshot {
  const snapshot: TextSnapshot = new Map();
  for (const [parent, nodes] of textNodes(root)) {
    snapshot.set(
      parent,
      nodes.map((node) => jobs.get(node)?.to ?? node.nodeValue ?? ""),
    );
  }
  return snapshot;
}

// The text at one frame: the new text left of the front, a band of glyphs on
// it, and the old text still to its right
function frameText(job: Job, progress: number) {
  const { from, to } = job;
  const length = Math.max(from.length, to.length);
  const front = progress * (length + BAND);
  let out = "";
  for (let i = 0; i < length; i++) {
    if (i < front - BAND) out += to[i] ?? "";
    else if (i < front)
      out += to[i] === " " || from[i] === " " ? " " : randomGlyph();
    else out += from[i] ?? "";
  }
  return out;
}

function tick(now: number) {
  for (const job of jobs.values()) {
    const { node } = job;
    // React rewrote it (or dropped the node): its value wins
    if (job.written !== null && node.nodeValue !== job.written) {
      jobs.delete(node);
      continue;
    }
    const progress = Math.min(1, (now - job.start) / job.duration);
    if (progress >= 1) {
      node.nodeValue = job.to;
      jobs.delete(node);
      continue;
    }
    job.written = frameText(job, progress);
    node.nodeValue = job.written;
  }
  frame = jobs.size ? requestAnimationFrame(tick) : 0;
}

// Decodes every text under `root` that differs from `before`, each from its
// old wording into its new one. Texts whose element gained or lost text
// nodes just switch
export function decodeChanges(root: Element, before: TextSnapshot) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const start = performance.now();
  for (const [parent, nodes] of textNodes(root)) {
    const old = before.get(parent);
    if (!old || old.length !== nodes.length) continue;

    nodes.forEach((node, index) => {
      const to = jobs.get(node)?.to ?? node.nodeValue ?? "";
      const from = old[index];
      if (from === to) return;
      const duration = Math.min(
        MAX_MS,
        Math.max(MIN_MS, Math.max(from.length, to.length) * MS_PER_CHAR),
      );
      const job: Job = { node, from, to, start, duration, written: null };
      jobs.set(node, job);
      // Paint the first frame now, before the browser shows the new text
      job.written = frameText(job, 0);
      node.nodeValue = job.written;
    });
  }

  if (jobs.size && !frame) frame = requestAnimationFrame(tick);
}
