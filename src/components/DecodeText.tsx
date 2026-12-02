import useDecodedText from "../hooks/useDecodedText";

// Text that decodes out of random glyphs. Screen readers get the real text
// once; the animation itself is hidden from them
export default function DecodeText({ text }: { text: string }) {
  const display = useDecodedText(text);

  return (
    <>
      <span className="sr-only">{text}</span>
      {/* Skipped by the page-wide language decode, which would fight this one */}
      <span aria-hidden="true" data-decode-skip>
        {display}
      </span>
    </>
  );
}
