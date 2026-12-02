import type { ReactNode } from "react";

// Yellow marker over key phrases; ink on yellow reads the same in both themes.
// box-decoration-clone keeps the padding on every line when a phrase wraps
export default function Highlight({ children }: { children: ReactNode }) {
  return (
    <mark className="bg-brand-yellow text-ink font-semibold px-1 box-decoration-clone">
      {children}
    </mark>
  );
}
