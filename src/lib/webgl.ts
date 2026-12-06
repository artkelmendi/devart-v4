"use client";

/**
 * Minimal WebGL1 helper for full-quad fragment shaders. No dependencies.
 * Used by <ShaderCanvas/> (procedural fields) and <ShaderImage/> (textured effects).
 */

export const QUAD_VERT = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export type UniformValue = number | [number, number] | [number, number, number] | [number, number, number, number];

export type QuadProgram = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  set: (name: string, value: UniformValue) => void;
  texture: (name: string, source: TexImageSource, unit?: number) => void;
  resize: (dprCap?: number) => { width: number; height: number };
  draw: () => void;
  destroy: () => void;
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader compile failed: ${log}`);
  }
  return sh;
}

export function createQuadProgram(
  canvas: HTMLCanvasElement,
  fragment: string,
  opts: WebGLContextAttributes = {},
): QuadProgram | null {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
    ...opts,
  }) as WebGLRenderingContext | null;
  if (!gl) return null;

  let program: WebGLProgram;
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, QUAD_VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
    program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
  } catch (err) {
    console.warn("[webgl]", err);
    return null;
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const locations = new Map<string, WebGLUniformLocation | null>();
  const uni = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name) ?? null;
  };
  const textures = new Map<string, WebGLTexture>();

  return {
    gl,
    canvas,
    set(name, value) {
      const l = uni(name);
      if (!l) return;
      if (typeof value === "number") gl.uniform1f(l, value);
      else if (value.length === 2) gl.uniform2f(l, value[0], value[1]);
      else if (value.length === 3) gl.uniform3f(l, value[0], value[1], value[2]);
      else gl.uniform4f(l, value[0], value[1], value[2], value[3]);
    },
    texture(name, source, unit = 0) {
      let tex = textures.get(name);
      if (!tex) {
        tex = gl.createTexture()!;
        textures.set(name, tex);
      }
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const l = uni(name);
      if (l) gl.uniform1i(l, unit);
    },
    resize(dprCap = 1.5) {
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      return { width: w, height: h };
    },
    draw() {
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    destroy() {
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      // Don't force-lose the context: a canvas keeps one context for life, and a lost one
      // can't be reused when the component remounts (React dev double-mount, IO restarts).
    },
  };
}

/** "#8fb8ff" -> [0.56, 0.72, 1] */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
