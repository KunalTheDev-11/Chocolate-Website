import { FPS, TOTAL_FRAMES, clamp, type FrameRect } from '../story/math';
import { CLIP_URL, STILL_URL, createDecoderWorker } from './workerSource';

const VERT_SRC = `#version 300 es
in vec2 aPos;
uniform vec4 uRect;
uniform vec2 uRes;
uniform float uExt;
out vec2 vUv;
void main() {
  float uvY = mix(-uExt, 1.0, aPos.y);
  float px = uRect.x + aPos.x * uRect.z;
  float py = uRect.y + uvY * uRect.w;
  vec2 ndc = vec2((px / uRes.x) * 2.0 - 1.0, 1.0 - (py / uRes.y) * 2.0);
  vUv = vec2(aPos.x, uvY);
  gl_Position = vec4(ndc, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uA, uB; uniform float uMix, uExt, uDark;
vec4 key(vec3 c){ float d=c.g-max(c.r,c.b); float a=1.-smoothstep(.07,.24,d);
  c.g=min(c.g,(c.r*.62+c.b*.38)*1.02); return vec4(c,a); }
void main(){
  vec2 uv=vec2(vUv.x, max(vUv.y,0.));
  vec4 k=mix(key(texture(uA,uv).rgb), key(texture(uB,uv).rgb), uMix);
  float edge=smoothstep(0.,.012,vUv.x)*smoothstep(1.,.988,vUv.x)*smoothstep(1.,.95,vUv.y)
             *(uExt>0. ? 1. : smoothstep(0.,.04,vUv.y));
  vec3 c=k.rgb*vec3(1.05,.96,.92);
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.12);
  c*=mix(1.,.9,uDark);
  float al=k.a*edge;
  o=vec4(c*al,al);
}`;

const LRU_LIMIT = 64;

type TexSource = HTMLImageElement | ImageBitmap | HTMLVideoElement;

export interface RendererEvents {
  onDecodedProgress?: (count: number) => void;
  onWorkerDone?: () => void;
  onWorkerError?: (msg: string) => void;
}

export class BarRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private prog: WebGLProgram | null = null;
  private texA: WebGLTexture | null = null;
  private texB: WebGLTexture | null = null;

  private locRect: WebGLUniformLocation | null = null;
  private locRes: WebGLUniformLocation | null = null;
  private locMix: WebGLUniformLocation | null = null;
  private locExt: WebGLUniformLocation | null = null;
  private locDark: WebGLUniformLocation | null = null;

  private stillImg: HTMLImageElement | null = null;
  private stillReady = false;

  private fallbackVideo: HTMLVideoElement | null = null;
  private fallbackReady = false;
  private lastFallbackSeek = -1;

  private frames: Array<Blob | null> = new Array(TOTAL_FRAMES).fill(null);
  private maxFrameIdx = TOTAL_FRAMES - 1;
  private bitmapCache = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();

  private lastGood: TexSource | null = null;
  private uploadedA: TexSource | null = null;
  private uploadedB: TexSource | null = null;

  private lastDrawKey = '';
  private dirty = true;

  decodedCount = 0;
  workerDone = false;
  workerError: string | null = null;

  private worker: Worker | null = null;
  private events: RendererEvents;

  constructor(canvas: HTMLCanvasElement, events: RendererEvents = {}) {
    this.canvas = canvas;
    this.events = events;
    this.initGL();
    this.loadStill();
    this.startWorker();
  }

  private compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
    const sh = gl.createShader(type);
    if (!sh) throw new Error('Failed to create shader');
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'Shader compile error';
      gl.deleteShader(sh);
      throw new Error(log);
    }
    return sh;
  }

  private createTexture(gl: WebGL2RenderingContext): WebGLTexture {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // 1x1 chroma-green placeholder so nothing flashes before still loads
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB,
      1,
      1,
      0,
      gl.RGB,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 177, 64])
    );
    return tex;
  }

  private initGL(): void {
    const gl = this.canvas.getContext('webgl2', {
      premultipliedAlpha: true,
      alpha: true,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return;
    this.gl = gl;

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'Program link error');
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.prog = prog;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(prog);
    gl.uniform1i(gl.getUniformLocation(prog, 'uA'), 0);
    gl.uniform1i(gl.getUniformLocation(prog, 'uB'), 1);
    this.locRect = gl.getUniformLocation(prog, 'uRect');
    this.locRes = gl.getUniformLocation(prog, 'uRes');
    this.locMix = gl.getUniformLocation(prog, 'uMix');
    this.locExt = gl.getUniformLocation(prog, 'uExt');
    this.locDark = gl.getUniformLocation(prog, 'uDark');

    this.texA = this.createTexture(gl);
    this.texB = this.createTexture(gl);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  private loadStill(): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.stillImg = img;
      this.stillReady = true;
      if (!this.lastGood) {
        this.lastGood = img;
      }
      this.dirty = true;
    };
    img.src = STILL_URL;
  }

  private startWorker(): void {
    try {
      const worker = createDecoderWorker();
      this.worker = worker;
      worker.onmessage = (ev: MessageEvent) => {
        const msg = ev.data;
        if (!msg) return;
        if (typeof msg.i === 'number' && msg.blob instanceof Blob) {
          const idx = msg.i;
          if (idx >= 0) {
            if (!this.frames[idx]) {
              this.decodedCount++;
            }
            this.frames[idx] = msg.blob;
            if (idx > this.maxFrameIdx) {
              this.maxFrameIdx = idx;
            }
            if (idx === 0) {
              this.requestBitmap(idx);
            }
            this.dirty = true;
            this.events.onDecodedProgress?.(this.decodedCount);
          }
        } else if (msg.done) {
          this.workerDone = true;
          this.events.onWorkerDone?.();
        } else if (msg.err) {
          this.workerError = String(msg.err);
          this.events.onWorkerError?.(this.workerError);
          this.initVideoFallback();
        }
      };
      worker.onerror = (err) => {
        this.workerError = err.message || 'Worker error';
        this.events.onWorkerError?.(this.workerError);
        this.initVideoFallback();
      };
    } catch (err) {
      this.workerError = err instanceof Error ? err.message : String(err);
      this.events.onWorkerError?.(this.workerError);
      this.initVideoFallback();
    }
  }

  private initVideoFallback(): void {
    if (this.fallbackVideo) return;
    const vid = document.createElement('video');
    vid.crossOrigin = 'anonymous';
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.addEventListener('loadeddata', () => {
      this.fallbackReady = true;
      this.dirty = true;
      if (this.decodedCount < 56) {
        this.decodedCount = 56;
        this.events.onDecodedProgress?.(this.decodedCount);
      }
    });
    vid.addEventListener('seeked', () => {
      this.dirty = true;
    });
    vid.src = CLIP_URL;
    vid.load();
    this.fallbackVideo = vid;
  }

  resize(W: number, H: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(W * dpr));
    const ph = Math.max(1, Math.round(H * dpr));
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    if (this.gl) {
      this.gl.viewport(0, 0, pw, ph);
    }
    this.dirty = true;
  }

  private evictIfNeeded(protectA: ImageBitmap | null, protectB: ImageBitmap | null): void {
    while (this.bitmapCache.size >= LRU_LIMIT) {
      let evicted = false;
      for (const [k, bmp] of this.bitmapCache) {
        if (bmp === protectA || bmp === protectB || bmp === this.uploadedA || bmp === this.uploadedB || bmp === this.lastGood) {
          continue;
        }
        this.bitmapCache.delete(k);
        try {
          bmp.close();
        } catch {
          // ignore already closed
        }
        evicted = true;
        break;
      }
      if (!evicted) break;
    }
  }

  private getCachedBitmap(idx: number): ImageBitmap | null {
    const bmp = this.bitmapCache.get(idx);
    if (!bmp) return null;
    // Touch LRU
    this.bitmapCache.delete(idx);
    this.bitmapCache.set(idx, bmp);
    return bmp;
  }

  private requestBitmap(idx: number): void {
    if (idx < 0 || idx > this.maxFrameIdx) return;
    if (this.bitmapCache.has(idx) || this.decoding.has(idx)) return;
    const blob = this.frames[idx];
    if (!blob) return;

    this.decoding.add(idx);
    createImageBitmap(blob)
      .then((bmp) => {
        this.decoding.delete(idx);
        this.evictIfNeeded(null, null);
        this.bitmapCache.set(idx, bmp);
        this.dirty = true;
      })
      .catch(() => {
        this.decoding.delete(idx);
      });
  }

  private uploadTexture(
    gl: WebGL2RenderingContext,
    unit: number,
    tex: WebGLTexture,
    src: TexSource
  ): void {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
  }

  draw(
    ct: number,
    rect: FrameRect,
    W: number,
    H: number,
    uExt: number,
    uDark: number
  ): void {
    const gl = this.gl;
    if (!gl || !this.prog || !this.texA || !this.texB) return;

    // Cross-browser HTMLVideoElement fallback if WebCodecs worker failed
    if (this.fallbackVideo && this.fallbackReady) {
      const targetT = clamp(ct, 0, 12.2);
      if (
        !this.fallbackVideo.seeking &&
        Math.abs(targetT - this.lastFallbackSeek) > 0.025
      ) {
        this.lastFallbackSeek = targetT;
        this.fallbackVideo.currentTime = targetT;
      }
      this.uploadTexture(gl, 0, this.texA, this.fallbackVideo);
      this.uploadTexture(gl, 1, this.texB, this.fallbackVideo);
      this.uploadedA = this.fallbackVideo;
      this.uploadedB = this.fallbackVideo;
      gl.useProgram(this.prog);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(this.locRect, rect.x, rect.y, rect.w, rect.h);
      gl.uniform2f(this.locRes, W, H);
      gl.uniform1f(this.locMix, 0);
      gl.uniform1f(this.locExt, uExt);
      gl.uniform1f(this.locDark, uDark);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }

    const f = clamp(ct * FPS, 0, this.maxFrameIdx);
    const i0 = Math.floor(f);
    const i1 = Math.min(i0 + 1, this.maxFrameIdx);
    const mixVal = f - i0;

    // Forward-prioritized decode window: current pair first, then ahead (+2..+14), then behind (-1..-3)
    this.requestBitmap(i0);
    this.requestBitmap(i1);
    for (let j = i0 + 2; j <= i0 + 14; j++) {
      this.requestBitmap(j);
    }
    for (let j = i0 - 1; j >= i0 - 3; j--) {
      this.requestBitmap(j);
    }

    const bmpA = this.getCachedBitmap(i0);
    const bmpB = this.getCachedBitmap(i1);

    let srcA: TexSource | null = bmpA;
    let srcB: TexSource | null = bmpB;
    let effectiveMix = mixVal;

    if (srcA) {
      this.lastGood = srcA;
    } else if (this.lastGood) {
      srcA = this.lastGood;
    } else if (this.stillReady && this.stillImg) {
      srcA = this.stillImg;
    }

    if (!srcA) return;

    if (!srcB) {
      srcB = srcA;
      effectiveMix = 0;
    }

    const drawKey = `${i0}|${i1}|${effectiveMix.toFixed(4)}|${rect.x.toFixed(2)}|${rect.y.toFixed(2)}|${rect.w.toFixed(2)}|${uExt.toFixed(4)}|${uDark.toFixed(4)}|${W}|${H}`;
    if (!this.dirty && drawKey === this.lastDrawKey && srcA === this.uploadedA && srcB === this.uploadedB) {
      return;
    }
    this.dirty = false;
    this.lastDrawKey = drawKey;

    if (srcA !== this.uploadedA) {
      this.uploadTexture(gl, 0, this.texA, srcA);
      this.uploadedA = srcA;
    }
    if (srcB !== this.uploadedB) {
      this.uploadTexture(gl, 1, this.texB, srcB);
      this.uploadedB = srcB;
    }

    gl.useProgram(this.prog);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(this.locRect, rect.x, rect.y, rect.w, rect.h);
    gl.uniform2f(this.locRes, W, H);
    gl.uniform1f(this.locMix, effectiveMix);
    gl.uniform1f(this.locExt, uExt);
    gl.uniform1f(this.locDark, uDark);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  destroy(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    for (const bmp of this.bitmapCache.values()) {
      try {
        bmp.close();
      } catch {
        // ignore
      }
    }
    this.bitmapCache.clear();
  }
}
