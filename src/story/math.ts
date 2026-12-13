export const CAR = 1440 / 1080; // 4/3 vertical aspect ratio
export const FPS = 25;
export const TOTAL_FRAMES = 306;

export const COLORS = {
  ink: '#2A0F0D',
  cream: '#F2E8DA',
  cream2: '#F8F1E7',
  red: '#8E2A2C',
  dark: '#1A0807',
  light: '#F6EADB',
  btnOnRed: '#F8EDE3',
} as const;

export function clamp(v: number, lo = 0, hi = 1): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(t: number, a: number, b: number): number {
  if (b === a) return t >= b ? 1 : 0;
  return clamp((t - a) / (b - a), 0, 1);
}

export function ss(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function eo3(t: number): number {
  const x = clamp(t, 0, 1);
  const inv = 1 - x;
  return 1 - inv * inv * inv;
}

export function eio(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function isMobileViewport(W: number, H: number): boolean {
  return W <= 820 || (H > W && W <= 1100);
}

export interface SectionVars {
  hy: number;
  cb: number;
  db: number;
  chb: number;
  cy: number;
}

export interface LayoutMetrics {
  W: number;
  H: number;
  isMobile: boolean;
  u: number;
  NAVH: number;
  H2: number;
  MAXA: number;
  spacerHeight: number;
  secMain: SectionVars;
  sec2: SectionVars;
}

export function computeLayout(W: number, H: number): LayoutMetrics {
  const isMobile = isMobileViewport(W, H);
  const u = Math.min(W / 1440, H / 900);
  const NAVH = isMobile ? 64 : Math.round(74 * u);
  const H2 = isMobile ? H : Math.round(H * 0.65);
  const MAXA = H + H2;

  const secMain: SectionVars = isMobile
    ? {
        hy: Math.round(Math.max(84, H * 0.115)),
        cb: Math.round(H * 0.095),
        db: Math.round(H * 0.045),
        chb: Math.round(H * 0.03),
        cy: Math.round(H * 0.5 - 24),
      }
    : {
        hy: Math.round(H * 0.165),
        cb: Math.round(53 * u + H * 0.02),
        db: Math.round(42 * u),
        chb: Math.round(26 * u + H * 0.02),
        cy: Math.round(H * 0.165 + 160 * u - 24 * u),
      };

  const sec2: SectionVars = isMobile
    ? { ...secMain }
    : {
        hy: Math.round(H2 * 0.2 + NAVH * 0.2),
        cb: Math.round(H2 * 0.085),
        cy: Math.round(H2 * 0.2 + NAVH * 0.2 + 136 * u),
        db: Math.round(H2 * 0.045),
        chb: Math.round(H2 * 0.045),
      };

  return {
    W,
    H,
    isMobile,
    u,
    NAVH,
    H2,
    MAXA,
    spacerHeight: MAXA + H,
    secMain,
    sec2,
  };
}

export interface TargetRect {
  cx: number;
  cy: number;
  tw: number;
}

export interface FrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ANCHOR_BAR = { ax: 0.5, ay: 0.47, aw: 0.75 };
const ANCHOR_PLATE = { ax: 0.49, ay: 0.52, aw: 0.88 };

function anchorToFrame(
  target: TargetRect,
  anchor: { ax: number; ay: number; aw: number }
): FrameRect {
  const w = target.tw / anchor.aw;
  const h = w * CAR;
  const x = target.cx - anchor.ax * w;
  const y = target.cy - anchor.ay * h;
  return { x, y, w, h };
}

export function getBarTarget(W: number, H: number, isMobile: boolean): TargetRect {
  return isMobile
    ? { cx: 0.5 * W, cy: 0.47 * H, tw: Math.min(0.78 * W, 0.34 * H) }
    : { cx: 0.4 * W, cy: 0.53 * H, tw: Math.min(0.39 * W, 0.65 * H) };
}

export function getPlateTarget(W: number, H: number, isMobile: boolean): TargetRect {
  return isMobile
    ? { cx: 0.5 * W, cy: 0.55 * H, tw: Math.min(0.96 * W, 0.5 * H) }
    : { cx: 0.37 * W, cy: 0.585 * H, tw: Math.min(0.6 * W, 0.99 * H) };
}

export function computePlacement(
  W: number,
  H: number,
  isMobile: boolean,
  P4: number
): { frame: FrameRect; barTarget: TargetRect } {
  const barTarget = getBarTarget(W, H, isMobile);
  const plateTarget = getPlateTarget(W, H, isMobile);
  const barFrame = anchorToFrame(barTarget, ANCHOR_BAR);
  const plateFrame = anchorToFrame(plateTarget, ANCHOR_PLATE);
  const m = eio(seg(P4, 0.2, 0.58));
  const w = lerp(barFrame.w, plateFrame.w, m);
  return {
    frame: {
      x: lerp(barFrame.x, plateFrame.x, m),
      y: lerp(barFrame.y, plateFrame.y, m),
      w,
      h: w * CAR,
    },
    barTarget,
  };
}

export function computeExt(
  ct: number,
  frameY: number,
  frameH: number,
  NAVH: number
): number {
  if (ct > 2.08 && ct < 4.4 && frameH > 0) {
    return Math.max(0, (frameY - NAVH) / frameH);
  }
  return 0;
}

export interface ShadowMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
  opacity: number;
}

export function computeShadow(
  barTarget: TargetRect,
  H: number,
  H2: number,
  top2: number,
  c: number,
  P4: number,
  introStarted: boolean
): ShadowMetrics {
  const width = barTarget.tw * 1.05;
  const height = barTarget.tw * 0.13;
  const left = barTarget.cx - width / 2 + barTarget.tw * 0.04;
  const top = barTarget.cy + barTarget.tw * 0.36;
  const onRed = clamp(1 - Math.abs(top2 + H2 / 2 - 0.55 * H) / (0.6 * H), 0, 1);
  const opacity =
    (1 - seg(P4, 0.2, 0.45)) *
    (introStarted ? 1 : 0) *
    lerp(1, 0.25, c) *
    lerp(1, 0.8, onRed);
  return { left, top, width, height, opacity };
}

export interface FrameVisuals {
  top2: number;
  top3: number;
  c: number;
  p1Y: number;
  p1Vis: boolean;
  p2Y: number;
  p2Vis: boolean;
  p3Y: number;
  p3Vis: boolean;
  p4Y: number;
  p4Vis: boolean;
  g4Opacity: number;
  g4Y: number;
  g4Vis: boolean;
  g5Opacity: number;
  g5Y: number;
  g5Vis: boolean;
  h5aOpacity: number;
  h5bOpacity: number;
  s2HeadOp: number;
  s2HeadY: number;
  s2CopyOp: number;
  s2CopyY: number;
  s3HeadOp: number;
  s3HeadY: number;
  s3CopyOp: number;
  s3CopyY: number;
  navDark: boolean;
  navBg: string;
  navColor: string;
}

export function computeFrameVisuals(
  sc: number,
  H: number,
  H2: number,
  NAVH: number,
  P3: number,
  P4: number,
  reducedMotion = false
): FrameVisuals {
  const top2 = H - sc;
  const top3 = H + H2 - sc;
  const c = eio(seg(P3, 0, 0.38));

  const p1Y = -sc;
  const p1Vis = sc < H;

  const p2Y = top2;
  const p2Vis = top2 < H && top2 > -H2;

  const p3Y = top3 + c * H;
  const p3Vis = top3 < H && c < 1;

  const p4Y = -H + c * H;
  const p4Vis = c > 0;

  const xo = seg(P4, 0, 0.15);
  const g4Opacity = 1 - ss(xo);
  const g4Y = -(xo * xo) * H * 0.3;
  const g4Vis = g4Opacity > 0.001;

  const xi = seg(P4, 0.09, 0.2);
  const g5Opacity = ss(xi);
  const g5Y = (1 - eo3(xi)) * H * 0.06;
  const g5Vis = xi > 0;

  const yCross = ss(seg(P4, 0.92, 1));
  const h5aOpacity = 1 - yCross;
  const h5bOpacity = yCross;

  // Scroll-linked typography reveals on downward scroll (resting at opacity 1, translateY 0)
  const s2P = reducedMotion ? 1 : seg(sc, H * 0.14, H * 0.62);
  const s2PCopy = reducedMotion ? 1 : seg(sc, H * 0.22, H * 0.7);
  const s2HeadOp = lerp(0.12, 1, ss(s2P));
  const s2HeadY = (1 - eo3(s2P)) * 28;
  const s2CopyOp = lerp(0.12, 1, ss(s2PCopy));
  const s2CopyY = (1 - eo3(s2PCopy)) * 22;

  const maxA = H + H2;
  const s3Start = H2 + H * 0.18;
  const s3P = reducedMotion ? 1 : seg(sc, s3Start, maxA - H * 0.06);
  const s3PCopy = reducedMotion ? 1 : seg(sc, s3Start + H * 0.08, maxA);
  const s3HeadOp = lerp(0.12, 1, ss(s3P));
  const s3HeadY = (1 - eo3(s3P)) * 28;
  const s3CopyOp = lerp(0.12, 1, ss(s3PCopy));
  const s3CopyY = (1 - eo3(s3PCopy)) * 22;

  const navDark = c * H > NAVH * 0.5;
  const navBg = navDark
    ? COLORS.dark
    : top3 < NAVH
      ? COLORS.cream2
      : COLORS.cream;
  const navColor = navDark ? COLORS.light : COLORS.ink;

  return {
    top2,
    top3,
    c,
    p1Y,
    p1Vis,
    p2Y,
    p2Vis,
    p3Y,
    p3Vis,
    p4Y,
    p4Vis,
    g4Opacity,
    g4Y,
    g4Vis,
    g5Opacity,
    g5Y,
    g5Vis,
    h5aOpacity,
    h5bOpacity,
    s2HeadOp,
    s2HeadY,
    s2CopyOp,
    s2CopyY,
    s3HeadOp,
    s3HeadY,
    s3CopyOp,
    s3CopyY,
    navDark,
    navBg,
    navColor,
  };
}
