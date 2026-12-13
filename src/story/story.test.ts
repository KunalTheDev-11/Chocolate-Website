import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAR,
  COLORS,
  computeExt,
  computeFrameVisuals,
  computeLayout,
  computePlacement,
  computeShadow,
  eio,
  eo3,
  isMobileViewport,
  seg,
  ss,
} from './math';
import { StoryEngine, type EngineCallbacks } from './engine';

function createMockCallbacks() {
  let lenisStopped = true;
  const scrollCalls: Array<{ targetY: number; duration: number }> = [];
  const timers = new Map<number, { delay: number; fn: () => void }>();
  let nextId = 1;

  const cb: EngineCallbacks = {
    stopLenis: () => {
      lenisStopped = true;
    },
    startLenis: () => {
      lenisStopped = false;
    },
    scrollTo: (targetY, duration) => {
      scrollCalls.push({ targetY, duration });
    },
    scheduleTimer: (ms, fn) => {
      const id = nextId++;
      timers.set(id, { delay: ms, fn });
      return id;
    },
    clearTimer: (id) => {
      timers.delete(id);
    },
  };

  return {
    cb,
    isLenisStopped: () => lenisStopped,
    scrollCalls,
    timers,
    flushTimers: () => {
      const entries = [...timers.entries()];
      timers.clear();
      for (const [, t] of entries) t.fn();
    },
  };
}

test('math helpers match spec formulas', () => {
  assert.equal(seg(0.5, 0, 1), 0.5);
  assert.equal(seg(-1, 0, 1), 0);
  assert.equal(seg(2, 0, 1), 1);
  assert.equal(ss(0), 0);
  assert.equal(ss(0.5), 0.5);
  assert.equal(ss(1), 1);
  assert.equal(eo3(0), 0);
  assert.equal(eo3(1), 1);
  assert.equal(eio(0), 0);
  assert.equal(eio(0.5), 0.5);
  assert.equal(eio(1), 1);
  assert.ok(Math.abs(CAR - 4 / 3) < 1e-9);
});

test('desktop and mobile layout metrics match spec', () => {
  const d = computeLayout(1440, 900);
  assert.equal(d.isMobile, false);
  assert.equal(d.u, 1);
  assert.equal(d.NAVH, 74);
  assert.equal(d.H2, Math.round(900 * 0.65)); // 585
  assert.equal(d.MAXA, 900 + 585);
  assert.equal(d.spacerHeight, 900 + 585 + 900);
  assert.equal(d.secMain.hy, Math.round(900 * 0.165));
  assert.equal(d.secMain.cb, Math.round(53 + 900 * 0.02));
  assert.equal(d.secMain.db, 42);
  assert.equal(d.sec2.hy, Math.round(585 * 0.2 + 74 * 0.2));

  const m = computeLayout(390, 844);
  assert.equal(m.isMobile, true);
  assert.equal(m.NAVH, 64);
  assert.equal(m.H2, 844);
  assert.equal(m.MAXA, 1688);
  assert.equal(m.secMain.hy, Math.round(Math.max(84, 844 * 0.115)));
  assert.equal(m.sec2.hy, m.secMain.hy);

  // Portrait tablet <= 1100 is mobile; landscape 1024x768 is desktop
  assert.equal(isMobileViewport(900, 1200), true);
  assert.equal(isMobileViewport(1024, 768), false);
});

test('placement, uExt, and floor shadow calculations', () => {
  // Desktop bar placement
  const { frame: barF, barTarget } = computePlacement(1440, 900, false, 0);
  assert.ok(Math.abs(barTarget.cx - 576) < 1e-6);
  assert.ok(Math.abs(barTarget.tw - Math.min(0.39 * 1440, 0.65 * 900)) < 1e-6);
  assert.ok(Math.abs(barF.h - barF.w * CAR) < 1e-6);
  // Desktop top edge is above nav (y < 74), so uExt = 0
  assert.equal(computeExt(3.0, barF.y, barF.h, 74), 0);

  // Phone placement has frameTop > NAVH, so uExt > 0 during pour
  const { frame: mobF } = computePlacement(390, 844, true, 0);
  assert.ok(mobF.y > 64);
  assert.ok(computeExt(3.0, mobF.y, mobF.h, 64) > 0);
  assert.equal(computeExt(5.0, mobF.y, mobF.h, 64), 0);

  // Plate interpolation at P4 = 1
  const { frame: plateF } = computePlacement(1440, 900, false, 1);
  assert.ok(plateF.w > barF.w);

  // Shadow fades to 0 once P4 >= 0.45 and is 0 before intro starts
  const shBefore = computeShadow(barTarget, 900, 585, 900, 0, 0, false);
  assert.equal(shBefore.opacity, 0);
  const shActive = computeShadow(barTarget, 900, 585, 900, 0, 0, true);
  assert.ok(shActive.opacity > 0.9);
  const shPlate = computeShadow(barTarget, 900, 585, -585, 1, 0.45, true);
  assert.equal(shPlate.opacity, 0);
});

test('nav color switches instantaneously across sections', () => {
  // Section 1: cream nav, ink text
  const v1 = computeFrameVisuals(0, 900, 585, 74, 0, 0);
  assert.equal(v1.navBg, COLORS.cream);
  assert.equal(v1.navColor, COLORS.ink);

  // Section 3 reaches nav (top3 < NAVH): cream2 nav
  const v3 = computeFrameVisuals(1485 - 50, 900, 585, 74, 0, 0);
  assert.equal(v3.navBg, COLORS.cream2);
  assert.equal(v3.navColor, COLORS.ink);

  // Dark section passes half of nav (c * H > NAVH * 0.5): dark nav, light text
  const v4 = computeFrameVisuals(1485, 900, 585, 74, 0.38, 0);
  assert.equal(v4.navDark, true);
  assert.equal(v4.navBg, COLORS.dark);
  assert.equal(v4.navColor, COLORS.light);
});

test('load intro plays 0.35s hold + 1.75s crack and unlocks Lenis', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, false);
  assert.equal(eng.introDone, false);
  assert.equal(mock.isLenisStopped(), true);

  eng.startIntro();
  // Hold phase (0.3s)
  for (let i = 0; i < 3; i++) eng.update(0.1, i * 100, 0, 0, 900, 585, 1485);
  assert.equal(eng.getClipTime(), 0);
  assert.equal(eng.introDone, false);

  // Finish intro (past 2.1s total)
  for (let i = 3; i < 25; i++) eng.update(0.1, i * 100, 0, 0, 900, 585, 1485);
  assert.equal(eng.introDone, true);
  assert.equal(eng.getClipTime(), 2.04);
  assert.equal(mock.isLenisStopped(), false);
});

test('Phase A Q1 and Q2 run in order and reverse curls before pour', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, false);
  eng.completeIntroImmediately();

  const H = 900, H2 = 585, MAXA = 1485;
  // Scroll directly to bottom: Q1 must fill first, then Q2
  for (let i = 0; i < 20; i++) eng.update(0.1, i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.Q1, 1);
  assert.ok(eng.Q2 > 0 && eng.Q2 < 1);
  assert.ok(eng.getClipTime() > 4.4 && eng.getClipTime() < 5.9);

  for (let i = 20; i < 32; i++) eng.update(0.1, i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.Q2, 1);
  assert.equal(eng.getClipTime(), 5.9);

  // Scroll back to top: Q2 reverses at 1/0.6 speed BEFORE Q1 starts decreasing
  eng.update(0.1, 3300, 0, 0, H, H2, MAXA);
  assert.ok(eng.Q2 < 1);
  assert.equal(eng.Q1, 1);

  for (let i = 0; i < 6; i++) eng.update(0.1, 3400 + i * 100, 0, 0, H, H2, MAXA);
  assert.equal(eng.Q2, 0);
  assert.ok(eng.Q1 < 1);
});

test('Phase B 3->4->5 and reverse 5->4->3 resume Lenis cleanly', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, false);
  eng.completeIntroImmediately();

  const H = 900, H2 = 585, MAXA = 1485;
  // Drive Q1 and Q2 to 1 at bottom, and wait >250ms at bottom
  for (let i = 0; i < 35; i++) eng.update(0.1, i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.atBottom, true);
  assert.equal(eng.Q2, 1);

  // Step 3 -> 4
  const s34 = eng.step(1, 4000);
  assert.equal(s34, true);
  assert.equal(eng.state, 4);
  assert.equal(mock.isLenisStopped(), true);

  // Advance 1.8s so P3 reaches 1
  for (let i = 0; i < 18; i++) eng.update(0.1, 4100 + i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.P3, 1);
  assert.equal(eng.getClipTime(), 7.6);

  // Step 4 -> 5
  const s45 = eng.step(1, 6000);
  assert.equal(s45, true);
  assert.equal(eng.state, 5);

  // Advance 3.3s so P4 reaches 1
  for (let i = 0; i < 33; i++) eng.update(0.1, 6100 + i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.P4, 1);
  assert.equal(eng.getClipTime(), 11.8);

  // Reverse 5 -> 4 (0.7x duration = 2.24s)
  const s54 = eng.step(-1, 10000);
  assert.equal(s54, true);
  assert.equal(eng.state, 4);
  for (let i = 0; i < 23; i++) eng.update(0.1, 10100 + i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.P4, 0);

  // Reverse 4 -> 3 (0.7x duration = 1.225s) unlocks Lenis only on landing
  const s43 = eng.step(-1, 13000);
  assert.equal(s43, true);
  assert.equal(eng.state, 3);
  assert.equal(mock.isLenisStopped(), true);

  for (let i = 0; i < 13; i++) eng.update(0.1, 13100 + i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.P3, 0);
  assert.equal(mock.isLenisStopped(), false);
});

test('wheel impulse + sustained detector prevents double-stepping and never gets stuck', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, false);
  eng.completeIntroImmediately();
  const H = 900, H2 = 585, MAXA = 1485;
  for (let i = 0; i < 35; i++) eng.update(0.1, i * 100, MAXA, 0, H, H2, MAXA);

  // Impulse at bottom steps 3 -> 4
  const r1 = eng.handleWheel(0, 50, 0, H, 5000);
  assert.equal(r1.stepped, true);
  assert.equal(eng.state, 4);

  // Finish 3 -> 4 animation (1.75s)
  for (let i = 0; i < 18; i++) eng.update(0.1, 5100 + i * 100, MAXA, 0, H, H2, MAXA);

  // Continuous wheel spin with constant magnitude (gap < 180ms, >= 1100ms since lastStep)
  const r2 = eng.handleWheel(0, 50, 0, H, 5100);
  assert.equal(r2.stepped, false);
  const r3 = eng.handleWheel(0, 50, 0, H, 7000); // gap > 180 -> re-armed -> impulse!
  assert.equal(r3.stepped, true);
  assert.equal(eng.state, 5);
});

test('reduced motion skips intro, snaps Q1/Q2, and uses 0.5s Phase B steps', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, true);
  assert.equal(eng.introDone, true);
  assert.equal(eng.getClipTime(), 2.04);
  assert.equal(mock.isLenisStopped(), false);

  const H = 900, H2 = 585, MAXA = 1485;
  eng.update(0.016, 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.Q1, 1);
  assert.equal(eng.Q2, 1);

  eng.update(0.016, 500, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.step(1, 500), true);
  assert.equal(eng.anim?.dur, 0.5);
});

test('nextSection advances from section 1 -> 2 -> 3 -> 4 -> 5 without looping', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, true);
  const H = 900, H2 = 585, NAVH = 74, MAXA = 1485;

  // Section 1 -> 2
  eng.nextSection(0, H, NAVH, MAXA, false, 100);
  assert.equal(mock.scrollCalls.length, 1);
  assert.equal(mock.scrollCalls[0].targetY, 648);

  // Section 2 (at sc=648) -> 3 (MAXA)
  eng.nextSection(648, H, NAVH, MAXA, false, 200);
  assert.equal(mock.scrollCalls.length, 2);
  assert.equal(mock.scrollCalls[1].targetY, MAXA);

  // At MAXA -> Section 4
  eng.update(0.016, 300, MAXA, 0, H, H2, MAXA);
  eng.update(0.016, 600, MAXA, 0, H, H2, MAXA);
  eng.nextSection(MAXA, H, NAVH, MAXA, false, 600);
  assert.equal(eng.state, 4);
});

test('continuous downward mouse wheel seamlessly steps 3 -> 4 at bottom', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, false);
  eng.completeIntroImmediately();
  const H = 900, H2 = 585, MAXA = 1485;

  // Simulate continuous constant-delta downward wheel ticks while scrolling to bottom
  eng.handleWheel(0, 100, 0, H, 1000);
  eng.handleWheel(0, 100, 0, H, 1050);

  // Reach bottom and finish Q1 + Q2
  for (let i = 0; i < 30; i++) eng.update(0.1, 1100 + i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.atBottom, true);
  assert.equal(eng.Q2, 1);

  // Another constant-delta downward wheel tick (gap < 180ms, no pause) triggers sustained step!
  const res = eng.handleWheel(0, 100, 0, H, 4120);
  assert.equal(res.stepped, true);
  assert.equal(eng.state, 4);
});

test('section 2 and 3 scroll reveals settle at opacity 1 and translateY 0', () => {
  const H = 900, H2 = 585, NAVH = 74, MAXA = 1485;
  const vTop = computeFrameVisuals(0, H, H2, NAVH, 0, 0, false);
  assert.ok(vTop.s2HeadY > 0);
  const vSec2 = computeFrameVisuals(648, H, H2, NAVH, 0, 0, false);
  assert.equal(vSec2.s2HeadOp, 1);
  assert.equal(vSec2.s2HeadY, 0);
  const vSec3 = computeFrameVisuals(MAXA, H, H2, NAVH, 0, 0, false);
  assert.equal(vSec3.s3HeadOp, 1);
  assert.equal(vSec3.s3HeadY, 0);
  assert.equal(vSec3.s3CopyOp, 1);
  assert.equal(vSec3.s3CopyY, 0);
});

test('jumpToSection from section 5 rewinds cleanly back to section 1', () => {
  const mock = createMockCallbacks();
  const eng = new StoryEngine(mock.cb, true);
  const H = 900, H2 = 585, MAXA = 1485;
  eng.state = 5;
  eng.P3 = 1;
  eng.P4 = 1;

  eng.jumpToSection(1, MAXA, H, MAXA, false, 1000);
  // Finish P4 -> 0 then P3 -> 0
  for (let i = 0; i < 12; i++) eng.update(0.1, 1100 + i * 100, MAXA, 0, H, H2, MAXA);
  assert.equal(eng.state, 3);
  assert.equal(eng.P4, 0);
  assert.equal(eng.P3, 0);
  assert.equal(mock.isLenisStopped(), false);
  assert.equal(mock.scrollCalls[mock.scrollCalls.length - 1].targetY, 0);
});


