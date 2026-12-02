import { decodeFrame, randomGlyphSet, randomJitter } from "./decode";
import { prefersReducedMotion } from "./env";

// Tweakables -------------------------------------------------------------

// Glyphs in the scrambled band riding the front of each text
const BAND = 6;
// Time per character, and the shortest and longest a single text takes, in ms
const MS_PER_CHAR = 12;
const MIN_MS = 300;
const MAX_MS = 800;
// How far, in characters, a letter can settle ahead of or behind the front
const JITTER = 2;
// Texts start later the further down the screen they are, by up to this
// much, so a switch rolls down the page instead of firing all at once.
// Plus up to RANDOM_DELAY_MS of chance, so a line doesn't move in lockstep
const STAGGER_MS = 250;
const RANDOM_DELAY_MS = 80;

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
  jitter: number[];
  glyphs: string[];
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

const frameText = (job: Job, progress: number) =>
  decodeFrame(job.to, job.from, progress, BAND, job);

function tick(now: number) {
  for (const job of jobs.values()) {
    const { node } = job;
    // React rewrote it (or dropped the node): its value wins
    if (job.written !== null && node.nodeValue !== job.written) {
      jobs.delete(node);
      continue;
    }
    // Not started yet: keeps showing its first frame (the old text)
    const progress = Math.max(0, Math.min(1, (now - job.start) / job.duration));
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
  if (prefersReducedMotion()) return;

  const now = performance.now();
  for (const [parent, nodes] of textNodes(root)) {
    const old = before.get(parent);
    if (!old || old.length !== nodes.length) continue;

    const top = Math.min(
      1,
      Math.max(0, parent.getBoundingClientRect().top / window.innerHeight),
    );
    const start = now + top * STAGGER_MS + Math.random() * RANDOM_DELAY_MS;

    nodes.forEach((node, index) => {
      const to = jobs.get(node)?.to ?? node.nodeValue ?? "";
      const from = old[index];
      if (from === to) return;
      const duration = Math.min(
        MAX_MS,
        Math.max(MIN_MS, Math.max(from.length, to.length) * MS_PER_CHAR),
      );
      const job: Job = {
        node,
        from,
        to,
        start,
        duration,
        jitter: randomJitter(Math.max(from.length, to.length), JITTER),
        glyphs: randomGlyphSet(),
        written: null,
      };
      jobs.set(node, job);
      // Paint the first frame now, before the browser shows the new text
      job.written = frameText(job, 0);
      node.nodeValue = job.written;
    });
  }

  if (jobs.size && !frame) frame = requestAnimationFrame(tick);
}
