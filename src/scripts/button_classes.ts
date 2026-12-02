// "primary" is the yellow action button; "secondary" is a quieter one on the
// page surface, for actions that sit beside a value (like Copy)
export type ButtonVariant = "primary" | "secondary";

// Shared by every link-button and toggle so all controls look identical:
// 2px border, 3px hard shadow, bold uppercase label, press-in on click
const CONTROL_BASE = `
  inline-flex items-center justify-center gap-1.5
  border-2
  text-[14px] font-bold uppercase tracking-[0.02em]
  shadow-hard-sm
  hover:cursor-pointer
  pressed:translate-x-[3px] pressed:translate-y-[3px] pressed:shadow-none
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text
`;

// The height of the header and call-to-action controls, so a row of them
// (and the flag dropdown among them) lines up exactly
export const TALL = "h-8.5 min-w-8.5";

export function buttonClasses(variant: ButtonVariant = "primary") {
  const colors = {
    primary:
      "bg-brand-yellow text-ink border-ink hover:bg-ink hover:text-brand-yellow",
    secondary:
      "bg-surface text-text border-border hover:bg-text hover:text-surface",
  }[variant];

  return `${CONTROL_BASE} ${colors} w-fit px-2.5 py-1 leading-tight`;
}
