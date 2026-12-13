import { clamp, eio, lerp, seg } from './math';

export type StoryState = 3 | 4 | 5;

export interface StepAnim {
  prop: 'P3' | 'P4';
  from: number;
  to: number;
  dur: number;
  elapsed: number;
  unlockLenisOnDone: boolean;
  onComplete?: () => void;
}

export interface EngineCallbacks {
  stopLenis: () => void;
  startLenis: () => void;
  scrollTo: (targetY: number, duration: number) => void;
  scheduleTimer: (ms: number, fn: () => void) => number;
  clearTimer: (id: number) => void;
}

export class StoryEngine {
  state: StoryState = 3;
  Q1 = 0;
  Q2 = 0;
  P3 = 0;
  P4 = 0;

  introStarted = false;
  introDone = false;
  introT = 0;
  introCT = 0;

  anim: StepAnim | null = null;
  lastStep = -Infinity;
  atBottom = false;
  atBottomSince = 0;

  pending: 1 | -1 | null = null;
  private pendingTimer: number | null = null;

  // Target section auto-chain (for dash jump or rewind-to-top)
  private targetScrollAfterExit: { y: number; duration: number } | null = null;
  private targetPhaseBAfterScroll: 4 | 5 | null = null;

  // Wheel detector state (§7.4)
  private lastWheelEvt = -Infinity;
  private wheelHistory: number[] = [];
  private wheelArmed = true;

  reducedMotion: boolean;
  private cb: EngineCallbacks;

  constructor(cb: EngineCallbacks, reducedMotion = false) {
    this.cb = cb;
    this.reducedMotion = reducedMotion;

    if (reducedMotion) {
      this.completeIntroImmediately();
    }
  }

  completeIntroImmediately(): void {
    this.introStarted = true;
    this.introDone = true;
    this.introT = 2.1;
    this.introCT = 2.04;
    this.cb.startLenis();
  }

  startIntro(): void {
    if (this.introStarted || this.introDone) return;
    if (this.reducedMotion) {
      this.completeIntroImmediately();
      return;
    }
    this.introStarted = true;
    this.introT = 0;
    this.introCT = 0;
  }

  getClipTime(): number {
    if (this.P4 > 0) {
      return this.P4 < 0.62
        ? lerp(7.6, 9.85, seg(this.P4, 0.2, 0.6))
        : lerp(9.85, 11.8, seg(this.P4, 0.63, 0.9));
    }
    if (this.P3 > 0) {
      return lerp(5.9, 7.6, seg(this.P3, 0.38, 1));
    }
    if (this.Q2 > 0) {
      return lerp(4.4, 5.9, this.Q2);
    }
    if (this.Q1 > 0) {
      return lerp(2.04, 4.4, this.Q1);
    }
    return this.introCT;
  }

  getAnimTimeLeftMs(): number {
    if (!this.anim) return 0;
    return Math.max(0, (this.anim.dur - this.anim.elapsed) * 1000);
  }

  isScrollLocked(): boolean {
    return (
      !this.introDone ||
      this.state > 3 ||
      this.anim !== null ||
      this.P3 > 0 ||
      this.P4 > 0
    );
  }

  update(
    dtRaw: number,
    now: number,
    sc: number,
    velocity: number,
    H: number,
    H2: number,
    MAXA: number
  ): void {
    const dt = Math.min(Math.max(dtRaw, 0), 0.1);

    // 1. Load intro clock (§7.5)
    if (this.introStarted && !this.introDone) {
      this.introT += dt;
      const s = seg(this.introT, 0.35, 2.1);
      this.introCT = lerp(0, 2.04, eio(s) * 0.25 + s * 0.75);
      if (this.introT >= 2.1) {
        this.introDone = true;
        this.introCT = 2.04;
        this.cb.startLenis();
      }
    }

    // 2. Phase A beats Q1 & Q2 (§7.1)
    if (this.introDone) {
      const top2 = H - sc;
      const top3 = H + H2 - sc;
      const want1 = top2 < 0.5 * H;
      const want2 = top3 < 0.45 * H;

      if (this.reducedMotion) {
        if (want1 && this.Q2 <= 0) this.Q1 = 1;
        else if (!want1 && this.Q2 <= 0) this.Q1 = 0;

        if (want2 && this.Q1 >= 1) this.Q2 = 1;
        else if (!want2 && this.P3 <= 0) this.Q2 = 0;
      } else {
        // Slightly faster catch-up when user has already scrolled down into section 3
        const q1Rate = want2 ? 1.35 : 1.0;
        if (want1 && this.Q1 < 1 && this.Q2 <= 0) {
          this.Q1 += (dt * q1Rate) / 1.9;
        }
        if (!want1 && this.Q2 <= 0 && this.Q1 > 0) {
          this.Q1 -= dt / (1.9 * 0.6);
        }
        if (want2 && this.Q1 >= 1 && this.Q2 < 1) {
          this.Q2 += dt / 1.0;
        }
        if (!want2 && this.Q2 > 0 && this.P3 <= 0) {
          this.Q2 -= dt / (1.0 * 0.6);
        }
      }
      this.Q1 = clamp(this.Q1, 0, 1);
      this.Q2 = clamp(this.Q2, 0, 1);
    }

    // 3. Phase B timed step animation (§7.2)
    if (this.anim) {
      this.anim.elapsed += dt;
      const t =
        this.anim.dur <= 0 ? 1 : clamp(this.anim.elapsed / this.anim.dur, 0, 1);
      const val = lerp(this.anim.from, this.anim.to, t);
      if (this.anim.prop === 'P3') this.P3 = val;
      else this.P4 = val;

      if (t >= 1) {
        const finished = this.anim;
        this.anim = null;
        if (finished.unlockLenisOnDone) {
          this.cb.startLenis();
          if (this.targetScrollAfterExit) {
            const target = this.targetScrollAfterExit;
            this.targetScrollAfterExit = null;
            this.cb.scrollTo(target.y, target.duration);
          }
        }
        finished.onComplete?.();
      }
    }

    // 4. Track atBottom (§7.4) with smooth settling tolerance
    const nowAtBottom = !this.anim && sc >= MAXA - 3 && Math.abs(velocity) < 1.2;
    if (nowAtBottom) {
      if (!this.atBottom) {
        this.atBottom = true;
        this.atBottomSince = now;
      }
      // If user clicked dash 4 or 5 from Phase A, step forward automatically once curls complete
      if (this.targetPhaseBAfterScroll && this.state === 3 && this.Q2 >= 1) {
        const target = this.targetPhaseBAfterScroll;
        this.targetPhaseBAfterScroll = null;
        this.stepToPhaseB(target, now);
      }
    } else {
      this.atBottom = false;
      this.atBottomSince = 0;
    }
  }

  private clearPendingTimer(): void {
    if (this.pendingTimer !== null) {
      this.cb.clearTimer(this.pendingTimer);
      this.pendingTimer = null;
    }
  }

  private queuePending(dir: 1 | -1, delayMs: number): void {
    this.pending = dir;
    this.clearPendingTimer();
    const wait = Math.max(delayMs, 120);
    this.pendingTimer = this.cb.scheduleTimer(wait, () => {
      this.pendingTimer = null;
      const p = this.pending;
      this.pending = null;
      if (p !== null) {
        this.step(p, performance.now());
      }
    });
  }

  canStepForwardFrom3(now: number): boolean {
    return (
      this.introDone &&
      this.Q2 >= 1 &&
      this.atBottom &&
      now - this.atBottomSince > 250
    );
  }

  private stepToPhaseB(target: 4 | 5, now: number): void {
    this.clearPendingTimer();
    this.pending = null;
    this.state = 4;
    this.lastStep = now;
    this.cb.stopLenis();
    const baseDur = this.reducedMotion ? 0.5 : 1.75;
    this.anim = {
      prop: 'P3',
      from: this.P3,
      to: 1,
      dur: baseDur * Math.abs(1 - this.P3),
      elapsed: 0,
      unlockLenisOnDone: false,
      onComplete:
        target === 5
          ? () => {
              this.state = 5;
              this.lastStep = performance.now();
              const p4Dur = this.reducedMotion ? 0.5 : 3.2;
              this.anim = {
                prop: 'P4',
                from: this.P4,
                to: 1,
                dur: p4Dur * Math.abs(1 - this.P4),
                elapsed: 0,
                unlockLenisOnDone: false,
              };
            }
          : undefined,
    };
  }

  step(dir: 1 | -1, now: number): boolean {
    if (!this.introDone) return false;

    this.targetScrollAfterExit = null;
    this.targetPhaseBAfterScroll = null;

    // In state 3 a backward step is ignored; page scroll handles it.
    if (this.state === 3 && dir < 0) return false;
    // In state 5 a forward step has nowhere to go.
    if (this.state === 5 && dir > 0) return false;

    const wait = Math.max(this.lastStep + 1100 - now, this.getAnimTimeLeftMs());

    if (this.state === 3) {
      if (dir < 0) return false;
      if (!this.atBottom) return false;
      if (wait > 0 || !this.canStepForwardFrom3(now)) {
        const bottomRemain = Math.max(0, 260 - (now - this.atBottomSince));
        const q1Remain = this.Q1 < 1 ? ((1 - this.Q1) * 1900) / 1.35 : 0;
        const q2Remain = this.Q2 < 1 ? (1 - this.Q2) * 1000 : 0;
        this.queuePending(1, Math.max(wait, bottomRemain, q1Remain + q2Remain, 120));
        return false;
      }
      // Execute 3 -> 4
      this.clearPendingTimer();
      this.pending = null;
      this.state = 4;
      this.lastStep = now;
      this.cb.stopLenis();
      const baseDur = this.reducedMotion ? 0.5 : 1.75;
      this.anim = {
        prop: 'P3',
        from: this.P3,
        to: 1,
        dur: baseDur * Math.abs(1 - this.P3),
        elapsed: 0,
        unlockLenisOnDone: false,
      };
      return true;
    }

    if (wait > 0) {
      this.queuePending(dir, wait);
      return false;
    }

    this.clearPendingTimer();
    this.pending = null;
    this.lastStep = now;

    if (this.state === 4 && dir > 0) {
      // 4 -> 5
      this.state = 5;
      this.cb.stopLenis();
      const baseDur = this.reducedMotion ? 0.5 : 3.2;
      this.anim = {
        prop: 'P4',
        from: this.P4,
        to: 1,
        dur: baseDur * Math.abs(1 - this.P4),
        elapsed: 0,
        unlockLenisOnDone: false,
      };
      return true;
    }

    if (this.state === 4 && dir < 0) {
      // 4 -> 3 (unlocks Lenis upon landing)
      this.state = 3;
      this.cb.stopLenis();
      const baseDur = this.reducedMotion ? 0.5 : 1.75 * 0.7;
      this.anim = {
        prop: 'P3',
        from: this.P3,
        to: 0,
        dur: baseDur * Math.abs(0 - this.P3),
        elapsed: 0,
        unlockLenisOnDone: true,
      };
      return true;
    }

    if (this.state === 5 && dir < 0) {
      // 5 -> 4
      this.state = 4;
      this.cb.stopLenis();
      const baseDur = this.reducedMotion ? 0.5 : 3.2 * 0.7;
      this.anim = {
        prop: 'P4',
        from: this.P4,
        to: 0,
        dur: baseDur * Math.abs(0 - this.P4),
        elapsed: 0,
        unlockLenisOnDone: false,
      };
      return true;
    }

    return false;
  }

  /**
   * Processes a wheel gesture using the impulse + sustained rule (§7.4).
   * Continuous downward scrolling at the bottom of Section 3 seamlessly advances
   * into Section 4 and Section 5 without requiring a pause.
   */
  handleWheel(
    deltaX: number,
    deltaY: number,
    deltaMode: number,
    innerHeight: number,
    now: number
  ): { preventDefault: boolean; stepped: boolean } {
    const preventDefault = this.isScrollLocked();

    let d = Math.abs(deltaY) >= Math.abs(deltaX) ? deltaY : deltaX;
    if (deltaMode === 1) d *= 33;
    else if (deltaMode === 2) d *= innerHeight;

    const gap = now - this.lastWheelEvt;
    this.lastWheelEvt = now;

    const mag = Math.abs(d);
    if (mag < 1) {
      return { preventDefault, stepped: false };
    }

    if (gap > 180) {
      this.wheelHistory = [];
      this.wheelArmed = true;
    }

    const prev = this.wheelHistory.slice(-4);
    const avg =
      prev.length > 0 ? prev.reduce((a, b) => a + b, 0) / prev.length : 0;
    const previous =
      this.wheelHistory.length > 0
        ? this.wheelHistory[this.wheelHistory.length - 1]
        : 0;

    this.wheelHistory.push(mag);
    if (this.wheelHistory.length > 8) {
      this.wheelHistory.shift();
    }

    if (previous > 0 && mag < previous * 0.97) {
      this.wheelArmed = true;
    }

    const impulse =
      this.wheelArmed && (prev.length === 0 || mag > avg * 1.35 + 2);
    if (impulse) {
      this.wheelArmed = false;
    }

    const sustained =
      this.wheelHistory.length >= 2 &&
      mag >= avg * 0.98 &&
      mag >= 8 &&
      now - this.lastStep >= 1100;

    let stepped = false;
    if (this.state === 3 && !this.anim) {
      if (d > 0 && (impulse || sustained) && this.atBottom) {
        stepped = this.step(1, now);
      }
    } else if (this.state > 3 || this.anim) {
      if (impulse || sustained) {
        stepped = this.step(d > 0 ? 1 : -1, now);
      }
    }

    return { preventDefault, stepped };
  }

  handleDiscreteGesture(dir: 1 | -1, now: number): boolean {
    if (!this.introDone) return false;
    if (this.state > 3 || this.anim) {
      return this.step(dir, now);
    }
    if (dir > 0 && this.atBottom) {
      return this.step(1, now);
    }
    return false;
  }

  nextSection(
    sc: number,
    H: number,
    NAVH: number,
    MAXA: number,
    isMobile: boolean,
    now: number
  ): void {
    if (!this.introDone) return;
    if (this.state === 5 && !this.anim) {
      // On Section 5, clicking the return chevron smoothly rewinds to Section 1
      this.jumpToSection(1, sc, H, MAXA, isMobile, now);
      return;
    }
    if (this.state > 3 || this.anim) {
      this.step(1, now);
      return;
    }
    const sec2Target = isMobile ? H : H - Math.round(0.28 * H);
    const sec2Gate = Math.min(sec2Target, H - NAVH) - 4;
    if (sc < sec2Gate) {
      this.cb.scrollTo(sec2Target, 1.3);
      return;
    }
    if (sc < MAXA - 4) {
      this.cb.scrollTo(MAXA, 1.1);
      return;
    }
    this.step(1, now);
  }

  prevSection(
    sc: number,
    H: number,
    MAXA: number,
    isMobile: boolean,
    now: number
  ): void {
    if (!this.introDone) return;
    if (this.state > 3 || this.anim) {
      this.step(-1, now);
      return;
    }
    const sec2Target = isMobile ? H : H - Math.round(0.28 * H);
    if (sc > sec2Target + 20) {
      this.cb.scrollTo(sec2Target, 1.1);
      return;
    }
    if (sc > 4) {
      this.cb.scrollTo(0, 1.2);
    }
  }

  jumpToSection(
    section: 1 | 2 | 3 | 4 | 5,
    sc: number,
    H: number,
    MAXA: number,
    isMobile: boolean,
    now: number
  ): void {
    if (!this.introDone) return;
    this.clearPendingTimer();
    this.pending = null;
    this.targetScrollAfterExit = null;
    this.targetPhaseBAfterScroll = null;

    const sec2Target = isMobile ? H : H - Math.round(0.28 * H);

    if (section === 1 || section === 2 || section === 3) {
      const targetY = section === 1 ? 0 : section === 2 ? sec2Target : MAXA;
      if (this.state === 3 && !this.anim && this.P3 <= 0 && this.P4 <= 0) {
        this.cb.scrollTo(targetY, 1.2);
        return;
      }
      // Smoothly rewind Phase B then scroll to targetY
      this.targetScrollAfterExit = { y: targetY, duration: 1.2 };
      this.cb.stopLenis();
      this.lastStep = now;
      if (this.P4 > 0) {
        this.state = 4;
        const p4Dur = this.reducedMotion ? 0.35 : 3.2 * 0.55;
        this.anim = {
          prop: 'P4',
          from: this.P4,
          to: 0,
          dur: p4Dur * this.P4,
          elapsed: 0,
          unlockLenisOnDone: false,
          onComplete: () => {
            this.state = 3;
            const p3Dur = this.reducedMotion ? 0.35 : 1.75 * 0.55;
            this.anim = {
              prop: 'P3',
              from: this.P3,
              to: 0,
              dur: p3Dur * this.P3,
              elapsed: 0,
              unlockLenisOnDone: true,
            };
          },
        };
      } else {
        this.state = 3;
        const p3Dur = this.reducedMotion ? 0.35 : 1.75 * 0.6;
        this.anim = {
          prop: 'P3',
          from: this.P3,
          to: 0,
          dur: p3Dur * this.P3,
          elapsed: 0,
          unlockLenisOnDone: true,
        };
      }
      return;
    }

    // Target is section 4 or 5
    if (this.state === 3 && !this.anim) {
      if (sc < MAXA - 3 || this.Q2 < 1) {
        this.targetPhaseBAfterScroll = section;
        this.cb.scrollTo(MAXA, 1.0);
      } else {
        this.stepToPhaseB(section, now);
      }
      return;
    }

    if (section === 4 && this.state === 5) {
      this.step(-1, now);
    } else if (section === 5 && this.state === 4) {
      this.step(1, now);
    }
  }
}
