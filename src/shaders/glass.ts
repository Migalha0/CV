// Original shader ("Creation") by Danilo Guanabara
// Source: http://www.pouet.net/prod.php?which=57245
// Recoloured to the site's palette: its light rings blend from ink to yellow

export const glassFragment = `
// mediump is 16-bit on mobile GPUs, too coarse for the ring maths
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float iTime;
uniform vec2 iResolution;
// Where the rings spread from, as a fraction of the canvas
uniform vec2 uCenter;
// Turns the whole pattern about uCenter, in radians, counterclockwise
uniform float uAngle;

#define YELLOW vec3(1.0, 1.0, 0.0)
#define INK vec3(0.078, 0.082, 0.094)
// Brightens the thin rings so they fill more of the frame
#define GAIN 3.0
// Twists the pattern into a whirl, like the balatro shader's swirl: each
// pixel is turned this many radians per unit of distance from uCenter
#define SWIRL 2.5
// Above 1, tightens the soft glow around each ring; higher is crisper
#define SHARPNESS 1.75

void main() {
    vec2 r = iResolution.xy;
    float aspect = r.x / r.y;
    vec3 c;
    float l, z = iTime;

    // The pixel's offset from the centre, in square units, turned the other
    // way so the pattern itself turns by uAngle
    vec2 d = gl_FragCoord.xy / r - uCenter;
    d.x *= aspect;
    // The further out, the more it's turned, so straight rays curl into a
    // spiral around the centre
    float turn = -uAngle - SWIRL * length(d);
    float s = sin(turn), k = cos(turn);
    d = mat2(k, s, -s, k) * d;

    for (int i = 0; i < 3; i++) {
        vec2 p = d;
        vec2 uv = uCenter + vec2(d.x / aspect, d.y);

        z += 0.07;
        l = length(p);

        uv += p / l * (sin(z) + 1.0) * abs(sin(l * 9.0 - z - z));

        c[i] = 0.01 / length(mod(uv, 1.0) - 0.5);
    }

    float level = clamp(GAIN * max(c.r, max(c.g, c.b)) / l, 0.0, 1.0);
    level = pow(level, SHARPNESS);
    gl_FragColor = vec4(mix(INK, YELLOW, level), 1.0);
}
`;
