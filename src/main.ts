import './styles.css';
import {
  computeExt,
  computeFrameVisuals,
  computeLayout,
  computePlacement,
  computeShadow,
  type LayoutMetrics,
  type SectionVars,
} from './story/math';
import { StoryEngine } from './story/engine';
import { BarRenderer } from './video/renderer';

interface LenisInstance {
  scroll: number;
  velocity: number;
  raf: (time: number) => void;
  stop: () => void;
  start: () => void;
  scrollTo: (target: number, options?: { duration?: number; immediate?: boolean }) => void;
  resize: () => void;
}

declare global {
  interface Window {
    Lenis: new (opts: {
      duration: number;
      easing: (t: number) => number;
      smoothWheel: boolean;
      wheelMultiplier: number;
      autoRaf: boolean;
    }) => LenisInstance;
  }
}

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

function applySectionVars(el: HTMLElement, vars: SectionVars): void {
  el.style.setProperty('--hy', `${vars.hy}px`);
  el.style.setProperty('--cb', `${vars.cb}px`);
  el.style.setProperty('--db', `${vars.db}px`);
  el.style.setProperty('--chb', `${vars.chb}px`);
  el.style.setProperty('--cy', `${vars.cy}px`);
}

function setPanelTransform(el: HTMLElement, y: number, visible: boolean): void {
  if (visible) {
    el.style.visibility = 'visible';
    el.style.transform = `translate3d(0, ${y}px, 0)`;
  } else {
    el.style.visibility = 'hidden';
  }
}

function bootstrap(): void {
  const spacer = getEl<HTMLDivElement>('spacer');
  const bg1 = getEl<HTMLDivElement>('bg1');
  const bg2 = getEl<HTMLDivElement>('bg2');
  const bg3 = getEl<HTMLDivElement>('bg3');
  const bg4 = getEl<HTMLDivElement>('bg4');
  const t1 = getEl<HTMLElement>('t1');
  const t2 = getEl<HTMLElement>('t2');
  const t3 = getEl<HTMLElement>('t3');
  const t4 = getEl<HTMLElement>('t4');
  const g4 = getEl<HTMLDivElement>('g4');
  const g5 = getEl<HTMLDivElement>('g5');
  const h5a = getEl<HTMLHeadingElement>('h5a');
  const h5b = getEl<HTMLHeadingElement>('h5b');
  const shadowEl = getEl<HTMLDivElement>('shadow');
  const navEl = getEl<HTMLElement>('nav');
  const canvas = getEl<HTMLCanvasElement>('gl');

  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Prevent default on all in-page '#' links (§4)
  document.querySelectorAll<HTMLAnchorElement>('a[href="#"]').forEach((a) => {
    a.addEventListener('click', (e) => e.preventDefault());
  });

  // Reset scroll to top on load so the story always opens cleanly at section 1
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  // Initialize Lenis 1.1.13 (§6)
  const lenis = new window.Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    autoRaf: false,
  });
  lenis.stop();

  const engine = new StoryEngine(
    {
      stopLenis: () => lenis.stop(),
      startLenis: () => lenis.start(),
      scrollTo: (targetY, duration) => {
        lenis.scrollTo(targetY, { duration });
      },
      scheduleTimer: (ms, fn) => window.setTimeout(fn, ms),
      clearTimer: (id) => window.clearTimeout(id),
    },
    reducedMotion
  );

  if (autostart && !reducedMotion) {
    engine.completeIntroImmediately();
  }

  let layout: LayoutMetrics = computeLayout(window.innerWidth, window.innerHeight);

  const renderer = new BarRenderer(canvas, {
    onDecodedProgress: (count) => {
      if (count >= 56 && !engine.introStarted && !engine.introDone) {
        engine.startIntro();
      }
    },
  });

  // Load intro text reveal (§7.5)
  const reveals = Array.from(t1.querySelectorAll<HTMLElement>('.reveal'));
  let revealDone = false;

  function forceRevealVisible(): void {
    if (revealDone) return;
    revealDone = true;
    for (const el of reveals) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    }
  }

  if (reducedMotion || autostart) {
    forceRevealVisible();
  } else {
    let revealStarted = false;
    const startReveal = () => {
      if (revealStarted || revealDone) return;
      revealStarted = true;
      reveals.forEach((el, i) => {
        if (typeof el.animate === 'function') {
          el.animate(
            [
              { opacity: 0, transform: 'translateY(14px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            {
              duration: 1000,
              delay: 120 + i * 70,
              easing: 'cubic-bezier(.2,.7,.2,1)',
              fill: 'forwards',
            }
          );
        } else {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      });
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startReveal, startReveal);
    } else {
      startReveal();
    }
    // 2.5s failsafe forces opacity 1 (§7.5)
    window.setTimeout(forceRevealVisible, 2500);
  }

  // 12s & 20s failsafes guarantee intro starts / unlocks scrolling (§7.5)
  window.setTimeout(() => {
    if (!engine.introStarted && !engine.introDone) {
      if (renderer.decodedCount >= 10) {
        engine.startIntro();
      } else {
        engine.completeIntroImmediately();
      }
    }
  }, 12000);

  window.setTimeout(() => {
    if (!engine.introStarted && !engine.introDone) {
      engine.startIntro();
    } else if (!engine.introDone) {
      engine.completeIntroImmediately();
    }
  }, 20000);

  // Resize layout updater (§2, §6, §10)
  function applyLayout(): void {
    const W = window.innerWidth;
    const H = window.innerHeight;
    layout = computeLayout(W, H);

    document.documentElement.classList.toggle('mob', layout.isMobile);
    document.documentElement.style.setProperty('--u', `${layout.u}px`);

    spacer.style.height = `${layout.spacerHeight}px`;

    bg1.style.height = `${H}px`;
    t1.style.height = `${H}px`;
    bg2.style.height = `${layout.H2}px`;
    t2.style.height = `${layout.H2}px`;
    bg3.style.height = `${H}px`;
    t3.style.height = `${H}px`;
    bg4.style.height = `${H}px`;
    t4.style.height = `${H}px`;

    applySectionVars(t1, layout.secMain);
    applySectionVars(t2, layout.sec2);
    applySectionVars(t3, layout.secMain);
    applySectionVars(t4, layout.secMain);

    renderer.resize(W, H);
    lenis.resize();
  }

  applyLayout();
  window.addEventListener('resize', applyLayout);

  // Chevron buttons call nextSection() (§5, §7.4)
  document.querySelectorAll<HTMLButtonElement>('.chev').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.nextSection(
        lenis.scroll,
        layout.H,
        layout.NAVH,
        layout.MAXA,
        layout.isMobile,
        performance.now()
      );
    });
  });

  // Wheel listener ({ passive: false }) (§7.4)
  window.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      const res = engine.handleWheel(
        e.deltaX,
        e.deltaY,
        e.deltaMode,
        window.innerHeight,
        performance.now()
      );
      if (res.preventDefault) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Touch swipe listener (§7.4)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;

  window.addEventListener(
    'touchstart',
    (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchActive = true;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    (e: TouchEvent) => {
      if (engine.isScrollLocked()) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  window.addEventListener(
    'touchend',
    (e: TouchEvent) => {
      if (!touchActive || e.changedTouches.length === 0) return;
      touchActive = false;
      const dx = touchStartX - e.changedTouches[0].clientX;
      const dy = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) {
        engine.handleDiscreteGesture(dy > 0 ? 1 : -1, performance.now());
      }
    },
    { passive: true }
  );

  // Keyboard listener (§7.4)
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    const isForward =
      e.key === 'ArrowDown' || e.key === 'PageDown' || e.code === 'Space' || e.key === ' ';
    const isBack = e.key === 'ArrowUp' || e.key === 'PageUp';
    if (!isForward && !isBack) return;

    if (!engine.introDone) {
      e.preventDefault();
      return;
    }

    if (engine.state > 3 || engine.anim) {
      e.preventDefault();
      engine.handleDiscreteGesture(isForward ? 1 : -1, performance.now());
    } else if (isForward && engine.atBottom) {
      e.preventDefault();
      engine.handleDiscreteGesture(1, performance.now());
    }
  });

  // Main animation loop (§6)
  let prevNow = performance.now();
  let lastNavBg = '';
  let lastNavColor = '';

  function tick(now: number): void {
    lenis.raf(now);

    const dt = Math.min(Math.max((now - prevNow) / 1000, 0), 0.1);
    prevNow = now;

    const sc = lenis.scroll;
    const vel = lenis.velocity;
    const { W, H, H2, NAVH, MAXA, isMobile } = layout;

    engine.update(dt, now, sc, vel, H, H2, MAXA);

    const vis = computeFrameVisuals(sc, H, H2, NAVH, engine.P3, engine.P4);

    // Move background and text panels via translate3d only
    setPanelTransform(bg1, vis.p1Y, vis.p1Vis);
    setPanelTransform(t1, vis.p1Y, vis.p1Vis);
    setPanelTransform(bg2, vis.p2Y, vis.p2Vis);
    setPanelTransform(t2, vis.p2Y, vis.p2Vis);
    setPanelTransform(bg3, vis.p3Y, vis.p3Vis);
    setPanelTransform(t3, vis.p3Y, vis.p3Vis);
    setPanelTransform(bg4, vis.p4Y, vis.p4Vis);
    setPanelTransform(t4, vis.p4Y, vis.p4Vis);

    // Sections 4 & 5 internal copy cross-transitions
    if (vis.p4Vis) {
      g4.style.visibility = vis.g4Vis ? 'visible' : 'hidden';
      g4.style.opacity = String(vis.g4Opacity);
      g4.style.transform = `translate3d(0, ${vis.g4Y}px, 0)`;

      g5.style.visibility = vis.g5Vis ? 'visible' : 'hidden';
      g5.style.opacity = String(vis.g5Opacity);
      g5.style.transform = `translate3d(0, ${vis.g5Y}px, 0)`;

      h5a.style.opacity = String(vis.h5aOpacity);
      h5b.style.opacity = String(vis.h5bOpacity);
    }

    // Instant nav color switch (§8)
    if (vis.navBg !== lastNavBg) {
      navEl.style.background = vis.navBg;
      lastNavBg = vis.navBg;
    }
    if (vis.navColor !== lastNavColor) {
      navEl.style.color = vis.navColor;
      lastNavColor = vis.navColor;
    }

    // Video clip time, placement, extension, and floor shadow (§7.3, §9.2–9.4)
    const ct = engine.getClipTime();
    const { frame, barTarget } = computePlacement(W, H, isMobile, engine.P4);
    const uExt = computeExt(ct, frame.y, frame.h, NAVH);

    const sh = computeShadow(
      barTarget,
      H,
      H2,
      vis.top2,
      vis.c,
      engine.P4,
      engine.introStarted
    );
    shadowEl.style.left = `${sh.left}px`;
    shadowEl.style.top = `${sh.top}px`;
    shadowEl.style.width = `${sh.width}px`;
    shadowEl.style.height = `${sh.height}px`;
    shadowEl.style.opacity = String(sh.opacity);

    renderer.draw(ct, frame, W, H, uExt, vis.c);

    // Expose non-visual state attributes for automated verification
    document.body.dataset.state = String(engine.state);
    document.body.dataset.introDone = engine.introDone ? '1' : '0';
    document.body.dataset.ct = ct.toFixed(2);
    document.body.dataset.decoded = String(renderer.decodedCount);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

bootstrap();
