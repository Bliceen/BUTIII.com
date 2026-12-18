/**
 * The morph: a picture carried from one rectangle on screen to another as a WebGL plane
 * cut into a fine grid. Each point of the plane sets off later the further it is from a
 * leading corner, then eases in and out, so the corners arrive on different beats and the
 * edges bend on the way. The same delayed progress turns the picture from a duotone in one
 * colour to full colour, leading side first.
 *
 * Adapted from the owner's MorphGallery reference (same shader idea and API). Changes:
 * brand bronze duotone by default; compile/link errors are reported and give `null`
 * (the caller falls back to a plain image); WebGL context loss is survived; the device
 * pixel ratio is capped at 2; textures upload with premultiplied alpha.
 */

export type Rect = { x: number; y: number; w: number; h: number };
export type Media = HTMLImageElement | HTMLVideoElement;

export type MorphStyle = {
  /** Which corner leads, as x and y each -1 or 1 (1, -1 is the top right). */
  lead?: readonly [number, number];
  /** How far behind the leading corner the far corner sets off, as a share of the whole move. */
  spread?: number;
  /** Corner radius in CSS pixels, at both ends of the move. */
  radius?: number;
  /** The duotone colour, as a CSS hex colour. */
  tint?: string;
  /** How much of the duotone shows at the start, 0 to 1. */
  tintAtStart?: number;
  /** How much of the duotone is left at the far end of the move, 0 (full colour) to 1. */
  tintAtEnd?: number;
  /** The page colour the duotone's shadows keep, as a CSS hex colour. */
  base?: string;
  /** Width of the soft edge, in CSS pixels (0 = a crisp edge). */
  feather?: number;
};

export type Morph = {
  /** Sizes the canvas to its box (in CSS pixels). */
  resize: (width: number, height: number) => void;
  clear: () => void;
  /** Draws `media` part way (progress 0 to 1) from `from` to `to`, both in the canvas's CSS pixels. */
  draw: (media: Media, from: Rect, to: Rect, progress: number, style?: MorphStyle) => void;
  dispose: () => void;
};

const VERTEX = `#version 300 es
in vec2 a_uv;
uniform vec4 u_from;
uniform vec4 u_to;
uniform vec2 u_view;
uniform float u_progress;
uniform vec2 u_lead;
uniform float u_spread;
out vec2 v_uv;
out float v_t;

float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

void main() {
  // 0 at the leading corner, 1 at the far one.
  vec2 c = a_uv * 2.0 - 1.0;
  float reach = abs(u_lead.x) + abs(u_lead.y);
  float behind = reach > 0.0 ? clamp(0.5 - 0.5 * dot(u_lead, c) / reach, 0.0, 1.0) : 0.0;
  float t = ease(clamp(u_progress * (1.0 + u_spread) - behind * u_spread, 0.0, 1.0));
  vec2 a = u_from.xy + a_uv * u_from.zw;
  vec2 b = u_to.xy + a_uv * u_to.zw;
  vec2 p = mix(a, b, t);
  vec2 clip = p / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
  v_t = t;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
in float v_t;
uniform sampler2D u_image;
uniform vec2 u_imageSize;
uniform vec4 u_from;
uniform vec4 u_to;
uniform float u_radius;
uniform vec3 u_tint;
uniform vec3 u_base;
uniform vec2 u_tintRange;
uniform float u_feather;
out vec4 color;

// object-fit: cover for a box of the given aspect ratio.
vec2 cover(vec2 uv, float box) {
  float image = u_imageSize.x / u_imageSize.y;
  vec2 scale = image > box ? vec2(box / image, 1.0) : vec2(1.0, image / box);
  return uv * scale + (1.0 - scale) * 0.5;
}

void main() {
  vec2 size = mix(u_from.zw, u_to.zw, v_t);
  // Rounded corners, measured in pixels of the plane's current size.
  vec2 q = abs(v_uv - 0.5) * size - (size * 0.5 - u_radius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_radius;
  float alpha = 1.0 - smoothstep(-0.75, 0.75, d);
  // Soft edges: a photo that runs to its border melts into the page instead of cutting off.
  vec2 e = min(v_uv, 1.0 - v_uv) * size;
  alpha *= smoothstep(0.0, max(u_feather, 0.001), min(e.x, e.y));
  if (alpha <= 0.0) discard;

  float box = mix(u_from.z / u_from.w, u_to.z / u_to.w, v_t);
  vec3 c = texture(u_image, cover(v_uv, box)).rgb;
  // Close-ups are matted onto the page colour; snap what is within a few levels of it
  // (encoding drift) to the exact colour, so no faint rectangle shows round the piece.
  c = mix(u_base, c, smoothstep(0.012, 0.045, distance(c, u_base)));
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  // A calm duotone: shadows stay the page colour (the matted backdrop never changes),
  // highlights take a pale wash of the tint.
  vec3 duo = mix(u_base, mix(u_tint, vec3(1.0), 0.72), smoothstep(0.1, 0.92, lum));
  // Colour comes in late, once the plane is most of the way there.
  float tinted = mix(u_tintRange.x, u_tintRange.y, smoothstep(0.62, 1.0, v_t));
  color = vec4(mix(c, duo, tinted) * alpha, alpha);
}`;

const ROWS = 40;
const COLS = 40;

const hex = (value: string): [number, number, number] => {
  const n = parseInt(value.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** The renderer, or null without WebGL2 (or if the shaders fail): show a plain image instead. */
export function createMorph(canvas: HTMLCanvasElement): Morph | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const compile = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("morph shader:", gl.getShaderInfoLog(s));
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // A grid of COLS × ROWS cells, as triangles.
  const points: number[] = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const [x0, x1, y0, y1] = [i / COLS, (i + 1) / COLS, j / ROWS, (j + 1) / ROWS];
      points.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const count = points.length / 2;

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uni = {
    from: u("u_from"),
    to: u("u_to"),
    view: u("u_view"),
    progress: u("u_progress"),
    lead: u("u_lead"),
    spread: u("u_spread"),
    imageSize: u("u_imageSize"),
    radius: u("u_radius"),
    tint: u("u_tint"),
    tintRange: u("u_tintRange"),
    base: u("u_base"),
    feather: u("u_feather"),
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const textures = new Map<Media, WebGLTexture>();
  const texture = (media: Media) => {
    const video = media instanceof HTMLVideoElement;
    const w = video ? media.videoWidth : media.naturalWidth;
    const h = video ? media.videoHeight : media.naturalHeight;
    if (!w || !h) return null;
    let tex = textures.get(media);
    const fresh = !tex;
    if (!tex) {
      tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      textures.set(media, tex);
    } else gl.bindTexture(gl.TEXTURE_2D, tex);
    // Videos change every frame; pictures are uploaded once.
    if (fresh || video) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, media);
    return { w, h };
  };

  let view = { w: 1, h: 1 };
  return {
    resize(width, height) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      view = { w: width, h: height };
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(media, from, to, progress, style = {}) {
      if (gl.isContextLost()) return;
      const size = texture(media);
      if (!size) return;
      const { lead = [1, -1], spread = 0.55, radius = 6, tint = "#b88446", tintAtStart = 1, tintAtEnd = 0, base = "#1e2123", feather = 0 } = style;
      gl.uniform4f(uni.from, from.x, from.y, from.w, from.h);
      gl.uniform4f(uni.to, to.x, to.y, to.w, to.h);
      gl.uniform2f(uni.view, view.w, view.h);
      gl.uniform1f(uni.progress, progress);
      gl.uniform2f(uni.lead, lead[0], lead[1]);
      gl.uniform1f(uni.spread, spread);
      gl.uniform2f(uni.imageSize, size.w, size.h);
      gl.uniform1f(uni.radius, radius);
      gl.uniform3f(uni.tint, ...hex(tint));
      gl.uniform2f(uni.tintRange, tintAtStart, tintAtEnd);
      gl.uniform3f(uni.base, ...hex(base));
      gl.uniform1f(uni.feather, feather);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    },
    dispose() {
      // The context stays with the canvas (React may mount the same canvas again); its contents go.
      textures.forEach((t) => gl.deleteTexture(t));
      textures.clear();
      gl.deleteProgram(program);
    },
  };
}

/** Loads a picture so WebGL can read it. */
export function loadImage(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
}
