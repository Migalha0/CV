import type { CSSProperties, ReactNode } from "react";

interface Props {
  children: ReactNode;
  // Seconds before the first glint; matches the card's #AI chip
  glareDelay: number;
}

// Must match the offset of --shadow-hard in index.css
const SHADOW = 6;

// The #AI cards' frame: in place of the usual hard shadow, a yellow block
// edged in ink, like the #AI chip, with the same glint sweeping across it.
// It sits behind the card, so only the shadow's L-shape shows and shines.
// Unlike plain shadows it stays in dark mode, so #AI cards stand out there too
export default function AIFrame({ children, glareDelay }: Props) {
  return (
    <div className="relative w-full h-full">
      <div
        aria-hidden="true"
        className="glare-frame absolute inset-0 bg-brand-yellow border-2 border-ink"
        style={
          {
            translate: `${SHADOW}px ${SHADOW}px`,
            "--glare-delay": `${glareDelay}s`,
          } as CSSProperties
        }
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
