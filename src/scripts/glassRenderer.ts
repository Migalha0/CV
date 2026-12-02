import { glassFragment } from "../shaders/glass";
import { createFullscreenProgram } from "./webgl";

interface GlassFrame {
  seconds: number;
  // Where the rings spread from, as a fraction of the canvas (x right, y up)
  center?: [number, number];
  // Turns the pattern counterclockwise, in radians
  angle?: number;
}

// The glass shader on `gl`, ready to draw a frame over the whole canvas
export function createGlassRenderer(gl: WebGLRenderingContext) {
  const { program, dispose } = createFullscreenProgram(gl, glassFragment);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const iTime = uniform("iTime");
  const iResolution = uniform("iResolution");
  const uCenter = uniform("uCenter");
  const uAngle = uniform("uAngle");

  const draw = ({ seconds, center = [0.5, 0.5], angle = 0 }: GlassFrame) => {
    const { width, height } = gl.canvas;
    gl.viewport(0, 0, width, height);
    gl.uniform1f(iTime, seconds);
    gl.uniform2f(iResolution, width, height);
    gl.uniform2f(uCenter, center[0], center[1]);
    gl.uniform1f(uAngle, angle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return { draw, dispose };
}
