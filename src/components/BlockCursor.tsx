// The solid rectangle a terminal shows where the next character will go
export default function BlockCursor() {
  return (
    <span
      aria-hidden="true"
      className="inline-block w-[0.6em] h-[1.1em] align-[-0.2em] ml-1 bg-current caret-blink"
    />
  );
}
