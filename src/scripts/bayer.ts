// 8x8 ordered (Bayer) dither: the order cells switch on as a value rises, so
// a gradient thins out in an even, stepped pattern instead of a soft one.
// Built recursively from the 2x2 pattern

const fract = (x: number) => x - Math.floor(x);

const bayer2 = (x: number, y: number) => {
  x = Math.floor(x);
  y = Math.floor(y);
  return fract(x * 0.5 + y * y * 0.75);
};

const bayer4 = (x: number, y: number) =>
  bayer2(x * 0.5, y * 0.5) * 0.25 + bayer2(x, y);

// Threshold of the cell at column x, row y, from 0 up to (not including) 1
export const bayer = (x: number, y: number) =>
  bayer4(x * 0.5, y * 0.5) * 0.25 + bayer2(x, y);
