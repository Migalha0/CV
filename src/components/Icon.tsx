// Inline SVG icons on a 16 px grid, so glyphs never fall back to a platform
// emoji font

// An outline stroke, the style most of the icons share; `square` gives open
// ends hard corners
const line = (d: string, width = 2.5, square = true) => (
  <path
    d={d}
    fill="none"
    stroke="currentColor"
    strokeWidth={width}
    strokeLinecap={square ? "square" : undefined}
  />
);
const solid = (d: string) => <path d={d} fill="currentColor" />;

const PATHS = {
  external: line("M5 3h8v8M13 3 3 13"),
  file: line("M3 2h6l4 4v8H3zM9 2v4h4", 2, false),
  chevronDown: line("M3 6l5 5 5-5"),
  mail: line("M2 4h12v9H2zM2 4l6 5 6-5", 2, false),
  copy: line("M5 5h8v9H5zM3 11V2h8", 2),
  check: line("M3 8l3.5 3.5L13 4"),
  // Pixel sun and crescent for the theme toggle
  sun: (
    <>
      <rect x="5" y="5" width="6" height="6" fill="currentColor" />
      {line(
        "M8 0v3M8 13v3M0 8h3M13 8h3M2.5 2.5l2 2M11.5 11.5l2 2M13.5 2.5l-2 2M4.5 11.5l-2 2",
        1.8,
        false,
      )}
    </>
  ),
  moon: solid("M10 1.5A6.5 6.5 0 1 0 14.5 11 5.5 5.5 0 0 1 10 1.5z"),
  // GitHub's mark (Octicons mark-github, 16 px)
  github: solid(
    "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z",
  ),
  // LinkedIn's "in" cut out of a square
  linkedin: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M1 1h14v14H1zM3.5 3.5h2v2h-2zM3.5 6.5h2v6h-2zM7 6.5h2v.8c.5-.6 1.2-1 2-1 1.4 0 2 .9 2 2.4v3.8h-2V9c0-.7-.3-1-.9-1-.6 0-1.1.4-1.1 1.1v3.4H7z"
    />
  ),
};

interface Props {
  name: keyof typeof PATHS;
  // Fixed size in px; otherwise it scales with the text (0.8em). Use a whole
  // number when the icon sits centered in a box, or it lands on half pixels and blurs
  size?: number;
  className?: string;
}

export default function Icon({ name, size, className = "" }: Props) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={`inline-block shrink-0 ${size ? "" : "w-[0.8em] h-[0.8em]"} ${className}`}
      width={size}
      height={size}
    >
      {PATHS[name]}
    </svg>
  );
}
