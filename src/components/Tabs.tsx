import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { WaveStack } from "../scripts/waveTransition";
import { prefersReducedMotion } from "../scripts/env";
import { PanelReadyContext } from "../hooks/panelReady";

export interface Tab {
  id: string;
  label: string;
  content: ReactNode;
}

interface Props {
  tabs: Tab[];
  // Accessible name of the tab list
  label: string;
}

// Leaves this much room above the tab strip when the page drifts back to it
const SCROLL_MARGIN = 16;

// The tab named in the URL hash, so links like /#projects open that tab
function tabFromHash(tabs: Tab[]) {
  const hash = window.location.hash.slice(1);
  return tabs.some((tab) => tab.id === hash) ? hash : tabs[0].id;
}

// WAI-ARIA tabs with automatic activation: arrows, Home and End move between
// tabs and show them at once. The active tab lives in the URL hash so it
// survives reloads and can be linked to.
// Switching sweeps a dithered wave across the panel (see WaveStack), in from
// the side the picked tab is on: the new tab shows behind the wave, the old
// one ahead of it, the height eases between the two, and the page drifts up
// to the tab strip. Picking again mid-wave sends another wave on top
export default function Tabs({ tabs, label }: Props) {
  const [selected, setSelected] = useState(() => tabFromHash(tabs));
  // Panels on screen, newest first: one at rest, more while waves run
  const [panels, setPanels] = useState(() => [selected]);
  // Panels whose titles hold their scramble until their wave is far enough in
  const [waiting, setWaiting] = useState<string[]>([]);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tablistRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wavesRef = useRef<WaveStack | null>(null);

  // Where the page should end up: no lower than just above the tab strip, and,
  // when the new panel's height is known, no lower than the page will reach
  // once only that panel is left
  const scrollTarget = (newHeight?: number) => {
    const tablist = tablistRef.current;
    const stack = stackRef.current;
    if (!tablist || !stack) return null;
    const stripTop =
      tablist.getBoundingClientRect().top + window.scrollY - SCROLL_MARGIN;
    let target = Math.min(window.scrollY, stripTop);
    if (newHeight !== undefined) {
      const pageAfter =
        document.documentElement.scrollHeight - stack.offsetHeight + newHeight;
      target = Math.min(target, pageAfter - window.innerHeight);
    }
    return Math.max(0, target);
  };

  const showPanel = (id: string) => {
    if (prefersReducedMotion()) {
      // No wave: swap at once, and jump (not drift) up to the strip if below it
      const target = scrollTarget();
      if (target !== null && target < window.scrollY) {
        window.scrollTo({ top: target, behavior: "instant" });
      }
      setPanels([id]);
      return;
    }

    setPanels((current) =>
      current[0] === id ? current : [id, ...current.filter((p) => p !== id)],
    );
    setWaiting((current) => [...current.filter((p) => p !== id), id]);
  };

  // A new panel is in the DOM: send its wave before the first paint, so it
  // never flashes in unclipped
  const newest = panels[0];
  useLayoutEffect(() => {
    if (panels.length < 2) return;
    const stack = stackRef.current;
    const canvas = canvasRef.current;
    const incoming = panelRefs.current[newest];
    const base = panelRefs.current[panels[panels.length - 1]];
    if (!stack || !canvas || !incoming || !base) return;

    wavesRef.current ??= new WaveStack({
      stack,
      canvas,
      onTitles: (panel) => {
        const id = panel.dataset.tab;
        setWaiting((current) => current.filter((p) => p !== id));
      },
      onRetire: (panel) => {
        const id = panel.dataset.tab;
        setPanels((current) => current.filter((p) => p !== id));
      },
    });
    // Come in from the side of the tab picked: from the right for a tab
    // right of the current one (the previous newest panel), else the left
    const index = (id: string) => tabs.findIndex((tab) => tab.id === id);
    const from = index(newest) > index(panels[1]) ? "right" : "left";
    wavesRef.current.add(
      incoming,
      base,
      scrollTarget(incoming.offsetHeight),
      from,
    );
    // Only a new newest panel starts a wave; retiring old ones doesn't
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newest]);

  // The swept-away panels have left the DOM: the stack can size itself again.
  // Before paint, so it never springs back to an old panel's height
  useLayoutEffect(() => {
    if (panels.length === 1) wavesRef.current?.release();
  }, [panels.length]);

  useEffect(() => () => wavesRef.current?.destroy(), []);

  // Back/forward and in-page #links switch tabs too
  useEffect(() => {
    const onHashChange = () => {
      const id = tabFromHash(tabs);
      setSelected(id);
      showPanel(id);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  });

  const select = (id: string, focus = false) => {
    setSelected(id);
    showPanel(id);
    // replaceState doesn't scroll to the matching element like a hash jump would
    history.replaceState(null, "", `#${id}`);
    if (focus) tabRefs.current[id]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[e.key];

    if (next === undefined) return;
    e.preventDefault();
    select(tabs[next].id, true);
  };

  const current = tabs.find((tab) => tab.id === selected) ?? tabs[0];

  return (
    <div className="flex flex-col gap-6">
      <div
        ref={tablistRef}
        role="tablist"
        aria-label={label}
        // Scrolls sideways on narrow screens; padding keeps outlines and shadows visible
        className="flex gap-2 overflow-x-auto hide-scrollbar p-1 pr-2 pb-2 -m-1"
      >
        {tabs.map((tab, index) => {
          const isSelected = tab.id === current.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => select(tab.id)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className={`
                shrink-0 px-3 py-1.5
                text-[14px] font-bold uppercase tracking-[0.02em] whitespace-nowrap
                border-2 hover:cursor-pointer
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text
                ${
                  isSelected
                    ? "bg-brand-yellow text-ink border-ink shadow-hard-sm"
                    : "bg-surface text-text border-border hover:bg-text hover:text-surface"
                }
              `}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Every panel on screen shares one grid cell; while waves run the
          stack's height is eased by WaveStack */}
      <div ref={stackRef} className="grid">
        {panels.map((id, index) => {
          const tab = tabs.find((t) => t.id === id) ?? tabs[0];
          const outgoing = index > 0;
          return (
            <div
              key={id}
              ref={(el) => {
                panelRefs.current[id] = el;
              }}
              data-tab={id}
              // Panels being swept away are scenery: hidden from assistive tech and focus
              role={outgoing ? undefined : "tabpanel"}
              id={outgoing ? undefined : `panel-${id}`}
              aria-labelledby={outgoing ? undefined : `tab-${id}`}
              aria-hidden={outgoing || undefined}
              inert={outgoing}
              // self-start: sized by its own content, not stretched to the
              // stack's eased height, which the wave reads as its target
              className="[grid-area:1/1] self-start min-w-0 focus:outline-none"
            >
              {/* Headings stay scrambled until this panel's wave is far
                  enough in (TITLES_START_AT in waveTransition.ts) */}
              <PanelReadyContext.Provider value={!waiting.includes(id)}>
                {tab.content}
              </PanelReadyContext.Provider>
            </div>
          );
        })}
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed z-20 pointer-events-none"
        width={0}
        height={0}
      />
    </div>
  );
}
