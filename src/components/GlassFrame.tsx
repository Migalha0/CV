import { useEffect, useRef, type ReactNode } from "react";
import { createGlassRenderer } from "../scripts/glassRenderer";
import { animateCanvas } from "../scripts/webgl";

interface Props {
  children: ReactNode;
}

// Must match the offset of --shadow-hard in index.css
const SHADOW = 6;

// Union of the box and its offset shadow box, so the shader only shows
// through the box's (transparent) border and the hard-shadow L-shape
const CLIP_PATH = `polygon(
    0 0,
    calc(100% - ${SHADOW}px) 0,
    calc(100% - ${SHADOW}px) ${SHADOW}px,
    100% ${SHADOW}px,
    100% 100%,
    ${SHADOW}px 100%,
    ${SHADOW}px calc(100% - ${SHADOW}px),
    0 calc(100% - ${SHADOW}px)
)`;

// The shader's ink and yellow, shown where WebGL isn't available
const FALLBACK =
  "conic-gradient(from 45deg, #ffff00, #1f2126, #141518, #1f2126, #ffff00)";

// Where the rings spread from, as a fraction of the box from its top left
// (outside it, so only their outer arcs cross the frame), and how far that
// point wanders either way
const CENTER_X = -0.15;
const CENTER_Y = -0.35;
const DRIFT_X = 0.06;
const DRIFT_Y = 0.15;
// The pattern is turned this far counterclockwise
const ANGLE = (17 * Math.PI) / 180;
// How fast the pattern plays, against the original shader's pace
const SPEED = 0.3;

// Extra device pixels drawn below the visible frame, in case the box grows
// a little between reading its height and the frame being shown
const SCISSOR_MARGIN = 64;

// Frames its child with the glass shader, seen through the child's
// transparent border and as its hard shadow. The child needs
// `border-transparent bg-clip-padding` and a background of its own
export default function GlassFrame({ children }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const frameBox = frameRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl");
    // No WebGL: the canvas' CSS gradient stays as a still frame
    if (!frameBox || !canvas || !gl) return;

    const glass = createGlassRenderer(gl);

    // The canvas is taller than the box, so the animated loop only shades
    // the strip the box currently shows. GL's origin is the bottom left and
    // the canvas is pinned to the top, so that strip is the top of the
    // canvas. After a resize it's drawn in full, since with reduced motion
    // it's the only draw
    const draw = (seconds: number, full: boolean) => {
      if (full) {
        gl.disable(gl.SCISSOR_TEST);
      } else {
        const ratio = window.devicePixelRatio || 1;
        const shown = Math.min(
          canvas.height,
          Math.ceil(frameBox.clientHeight * ratio) + SCISSOR_MARGIN,
        );
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, canvas.height - shown, canvas.width, shown);
      }
      // Rings spread from a point off to one side of the box, drifting
      // slowly, so the pattern isn't mirrored left-right and top-bottom.
      // GL's y runs up, and the box covers the canvas' top
      const ratio = window.devicePixelRatio || 1;
      const x = CENTER_X + DRIFT_X * Math.sin(seconds * 0.11);
      const y = CENTER_Y + DRIFT_Y * Math.cos(seconds * 0.17);
      const down = y * frameBox.clientHeight * ratio;
      glass.draw({
        seconds: seconds * SPEED,
        center: [x, 1 - down / canvas.height],
        angle: ANGLE,
      });
    };

    // Watch the frame, which is the box's size: only the canvas' width
    // follows it, so resizes come from layout changes, not the box growing
    const stop = animateCanvas(canvas, frameBox, draw);

    return () => {
      stop();
      glass.dispose();
    };
  }, []);

  // The canvas keeps a fixed size, at least as tall as the screen, and the
  // frame around it follows the box and crops it. Sized to the box instead,
  // the canvas would be cleared and the rings (scaled to the canvas size)
  // stretched whenever the box's height changes, e.g. on a language switch
  return (
    <div className="relative w-full">
      <div
        ref={frameRef}
        aria-hidden="true"
        className="absolute top-0 left-0 overflow-hidden"
        style={{
          clipPath: CLIP_PATH,
          width: `calc(100% + ${SHADOW}px)`,
          height: `calc(100% + ${SHADOW}px)`,
        }}
      >
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full"
          style={{ height: "max(100lvh, 100%)", background: FALLBACK }}
        />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
