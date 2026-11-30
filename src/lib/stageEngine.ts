import { BEATS } from "./content";
import { buildStageFrag, FOOTER_FRAG, FOOTER_VERT, STAGE_VERT } from "./shaders";

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const smoothstep01 = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

const easeOutCubic = (x: number) => 1 - (1 - clamp(x, 0, 1)) ** 3;

const EASE_CURVES: Array<(t: number) => number> = [
  (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2),
  (e) => 1 - (1 - e) ** 3,
  (e) => {
    const t = 1 - e;
    return 1 - t * t * t * (2.7 * t - 1.7);
  },
  (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2),
  (e) => e,
];

const STAR_PATH_D =
  "M12 0Q13.1 10.9 24 12Q13.1 13.1 12 24Q10.9 13.1 0 12Q10.9 10.9 12 0Z";

// Timeline ratios (from pear.no's 5350vh budget)
const T = 1200 / 5350;
const E = 600 / 5350;
const NE = 300 / 5350;
const RE = 900 / 5350;
const IE = 300 / 5350;
const AE = 600 / 5350;
const OE = 500 / 5350;
const SE = 250 / 5350;
const CE = 700 / 5350;
const D_HERO = 0.04;
const O_REEL = 0.76;

const BURN = {
  at: 0.775,
  len: 0.14,
  x: 0.5,
  y: 0.5,
  ax: 2.35,
  ay: 1.1,
  noise: 0.295,
  grain: 0.125,
  dither: 0.052,
  hash: 0.15,
  char: 0,
  charW: 0.31,
  glowW: 0.006,
  glowH: 5,
  split: 0.4,
  e0: -0.16,
  e1: 1.3,
  fx: 1,
  fxAt: 0,
  fxLen: 0.75,
  zoom: 0,
  zoomPan: 0.34,
  zoomAt: 0.25,
  shape: 1,
  dx: 0,
  dy: 0,
  seam: 0.85,
  seamW: 0.2,
  seamH: 0.62,
  seamSoft: 0.055,
  reelZ: 0.6,
  zAt: 0.8,
  zLin: 0.38,
};

const RULE_ANIM = {
  over: 0.1,
  len: 0.105,
  w: 6.45,
  h: 15.7,
  ret: 0.26,
  retLen: 0.82,
  e: 0,
  auto: 0,
  lead: -0.04,
  ease: 2.25,
};

const TEAR_PUSH = {
  zoom: 2,
  at: 0.59,
  lin: 0.96,
  spin: 0.13,
  part: 0.05,
  lag: 0.58,
};

const TEAR_DRIFT = {
  driftX: 0.03,
  driftY: -0.018,
  mblur: 0.012,
  edgeBl: 0.01,
  edgeAt: 0.55,
};

const PAPER = {
  speed: 2.6,
  drift: 1.65,
  jiggle: 2.25,
  scale: 2.6,
  depth: 0.085,
  breathe: 2.5,
  rake: 0.35,
  cycle: 1.85,
  pulp: 0.075,
  fibre: 0.04,
  tooth: 0.025,
  fleck: 0,
  lag: 0.055,
  lagD: 0.16,
  smear: 0.3,
  keyX: 0.255,
  keyY: 0.5,
  keyS: 0.46,
  zoom: 1,
  panX: 0,
  panY: 0,
  // Sampled median RGB from f4-parchment.jpg
  r: 228,
  g: 219,
  b: 203,
};

const CLOSE_BURN = {
  noise: 0.06,
  grain: 0.17,
  dither: 0.01,
  hash: 0.1,
  charW: 0.055,
  charBack: 1.5,
  char: 0.62,
  glowW: 0.01,
};

const FE_PLAN = 420 / 5350;
const PE_PLAN = 1.26;
const ME_PLAN = [0.4, 0.3] as const;
const HE_OPEN = 0.425;
const GE_INK = 0.72;
const _E_SPREAD = 420 / 900;
const VE_TIME = 0.45;
const YE_MAP = 0.12;
const CE_EXIT = 0.26;
const WE_EXIT = 0.24;
const P_SCALE = 1.62;
const QE_PHONE = 1.45;
const JE_SIGN = 0.718;
const F_SIGN = 0.62;

const mapTermsTime = (e: number) =>
  e < VE_TIME
    ? (e / VE_TIME) * YE_MAP
    : YE_MAP + ((e - VE_TIME) / (1 - VE_TIME)) * (1 - YE_MAP);

const XE_CODA = 0.1;
const SE_FLAT = 0.65;

const FORM_CFG = {
  at: 0.69,
  span: 0.3,
  stagger: 0.18,
  each: 0.34,
  blur: 9.5,
  fill: 0.08,
  rim: 0.48,
  bev: 5,
  bev2: 0.25,
  spec: 0.34,
  sat: 1.1,
  px: -8,
  py: -128,
  scale: 0.95,
  hold: 0.35,
  run: 0.65,
  ease: 0,
  rx: 6,
  ry: 9,
  rz: 1.6,
  rxIn: 9,
  ryIn: 22,
  rzIn: 4,
  persp: 1700,
  ins: 0.35,
  insB: 6,
  insY: 1,
  pop: 64,
  push: 26,
  bgScale: 1,
  bgX: 0,
  bgY: 50,
};

const FOOTER_CFG = {
  mode: 1,
  at: 0.74,
  span: 0.18,
  noise: 74,
  scaleB: 1.018,
  radius: 0.9,
  width: 0.35,
  je: 0.62,
};

const PHONE_KEY_PLAN = { x: 0.5, y: 0.735, s: 0.78, join: 0.655 };
const PHONE_FLYSKY = { x: 20, from: 0, span: 1 };
const PHONE_TRANS = { at: 0.12, span: 0.6 };
const PHONE_FORM_BOX = { w: 0.905, x: 0, y: 0 };
const PHONE_FOOTER_SCALE = 3;
const PLATE_W = 1328;
const PLATE_H = 3515;
const PLATE_GROUP_Y = [0, 1200, 1780];
const TICK_STEP = PLATE_H / 34;

// Binary stride load order so key scrubbing frames arrive before neighbors
function strideOrder(count: number, offset = 0): number[] {
  const out: number[] = [];
  const seen = new Set<number>();
  for (let step = 32; step >= 1; step >>= 1) {
    for (let i = 0; i < count; i += step) {
      const idx = offset + i;
      if (!seen.has(idx)) {
        seen.add(idx);
        out.push(idx);
      }
    }
  }
  return out;
}

type FrameSeq = {
  ready: boolean;
  loaded: number;
  count: number;
  readonly version: number;
  near: (idx: number) => HTMLImageElement | HTMLVideoElement | null;
  aim: (idx: number) => void;
};

export function initStageEngine(root: HTMLElement): () => void {
  let destroyed = false;
  let rafId = 0;

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  window.scrollTo(0, 0);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  const docEl = document.documentElement;
  const body = document.body;

  // Cleanup registry
  const cleanups: Array<() => void> = [];
  const on = <K extends keyof WindowEventMap>(
    target: Window | Document | HTMLElement,
    type: K | string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ) => {
    target.addEventListener(type, listener, options);
    cleanups.push(() => target.removeEventListener(type, listener, options));
  };

  // Scroll inertia controller
  const maxScroll = () => Math.max(1, docEl.scrollHeight - window.innerHeight);
  const scrollState = {
    target: window.scrollY,
    current: window.scrollY,
    velocity: 0,
    on: !reduced && !coarse,
  };
  let programmaticY = -1;
  const setScroll = (y: number) => {
    programmaticY = y;
    window.scrollTo(0, y);
  };

  // Pointer normalized (-1..1)
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  on(
    window,
    "pointermove",
    ((e: PointerEvent) => {
      ptr.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ptr.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }) as EventListener,
    { passive: true }
  );

  // Mobile scroll remapping
  const phoneSegments = (() => {
    const e = FE_PLAN * PE_PLAN;
    const t: Array<[number, number]> = [
      [D_HERO * T, D_HERO * T],
      [(O_REEL - D_HERO) * T, 0.19149532710280373],
      [(1 - O_REEL) * T, (1 - O_REEL) * T],
      [E, E],
      [NE, NE],
      [e, e - 0.008],
      [0.12538317757009346, 0.11438317757009346],
      [AE, AE - 0.003],
      [OE, OE - 0.008],
      [SE, SE],
      [FOOTER_CFG.je * CE, FOOTER_CFG.je * CE],
    ];
    const n: Array<[number, number]> = [
      [(0.8 - FOOTER_CFG.je) * CE, 0.005],
      [0.2 * CE, 0.012],
    ];
    const r = 0.983 / t.reduce((acc, item) => acc + item[1], 0);
    const pts: Array<[number, number]> = [[0, 0]];
    let a = 0;
    let o = 0;
    for (const [len, wt] of t) {
      o += len;
      a += wt * r;
      pts.push([a, o]);
    }
    for (const [len, wt] of n) {
      o += len;
      a += wt;
      pts.push([a, o]);
    }
    pts[pts.length - 1] = [1, 1];
    return pts;
  })();

  const remapForward = (val: number, isPhone: boolean) => {
    if (!isPhone) return val;
    for (let i = 1; i < phoneSegments.length; i++) {
      if (val <= phoneSegments[i][0]) {
        const [x0, y0] = phoneSegments[i - 1];
        const [x1, y1] = phoneSegments[i];
        return y0 + ((val - x0) * (y1 - y0)) / (x1 - x0);
      }
    }
    return 1;
  };

  const remapInverse = (val: number, isPhone: boolean) => {
    if (!isPhone) return val;
    for (let i = 1; i < phoneSegments.length; i++) {
      if (val <= phoneSegments[i][1]) {
        const [x0, y0] = phoneSegments[i - 1];
        const [x1, y1] = phoneSegments[i];
        return x0 + ((val - y0) * (x1 - x0)) / (y1 - y0);
      }
    }
    return 1;
  };

  // Progressive image sequence loader
  const MAX_CONCURRENT = 8;
  type Feed = (() => ((done: () => void) => void) | null) & {
    hot?: () => boolean;
  };
  const activeQueue: Feed[] = [];
  const pendingFeeds: Array<{ from: number; to: number; feed: Feed }> = [];
  let inFlight = 0;

  const pumpQueue = () => {
    if (destroyed) return;
    let guard = 0;
    while (inFlight < MAX_CONCURRENT && guard < activeQueue.length) {
      const feed = activeQueue.shift()!;
      const burst = feed.hot && feed.hot() ? 2 : 1;
      let started = 0;
      for (let i = 0; i < burst && inFlight < MAX_CONCURRENT; i++) {
        const job = feed();
        if (!job) break;
        started++;
        inFlight++;
        job(() => {
          inFlight--;
          pumpQueue();
        });
      }
      activeQueue.push(feed);
      guard = started ? 0 : guard + 1;
    }
  };

  const activateFeeds = (road: number) => {
    for (let i = pendingFeeds.length - 1; i >= 0; i--) {
      const p = pendingFeeds[i];
      if (road >= p.from && road <= p.to) {
        activeQueue.push(pendingFeeds.splice(i, 1)[0].feed);
        pumpQueue();
      }
    }
  };

  const createSequence = (
    basePath: string,
    count: number,
    warmupThreshold = 2,
    from = 0,
    to = 1
  ): FrameSeq => {
    const imgs: Array<HTMLImageElement | undefined> = new Array(count);
    const done = new Uint8Array(count);
    const retries = new Uint8Array(count);
    const order = strideOrder(count);
    let cursor = 0;
    let aimIdx = -1;
    let hotAt = 0;
    let loadedCount = 0;
    let ready = false;

    const decodeNeighbors = (center: number) => {
      for (let d = 1; d <= 3; d++) {
        for (const k of [center + d, center - d]) {
          const im = k >= 0 && k < count ? imgs[k] : undefined;
          if (im && im.decode) im.decode().catch(() => undefined);
        }
      }
    };

    const feed: Feed = () => {
      if (destroyed) return null;
      let idx = -1;
      if (aimIdx >= 0) {
        scan: for (let d = 0; d <= 24; d++) {
          const candidates = d === 0 ? [aimIdx] : [aimIdx + d, aimIdx - d];
          for (const c of candidates) {
            if (c >= 0 && c < count && !done[c]) {
              idx = c;
              break scan;
            }
          }
        }
      }
      while (idx < 0 && cursor < order.length) {
        const next = order[cursor++];
        if (!done[next]) idx = next;
      }
      if (idx < 0) return null;
      done[idx] = 1;
      return (finish) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          const commit = () => {
            imgs[idx] = img;
            loadedCount++;
            if (loadedCount > warmupThreshold) ready = true;
            finish();
          };
          if (img.decode) img.decode().then(commit, commit);
          else commit();
        };
        img.onerror = img.onabort = () => {
          if (++retries[idx] < 3) {
            done[idx] = 0;
            order.push(idx);
          }
          finish();
        };
        img.src = `${basePath}/f_${String(idx + 1).padStart(3, "0")}.webp`;
      };
    };
    feed.hot = () => hotAt > 0 && performance.now() - hotAt < 500;
    pendingFeeds.push({
      from: Math.max(0, from - 0.1),
      to: Math.min(1, to + 0.1),
      feed,
    });

    return {
      get ready() {
        return ready;
      },
      get loaded() {
        return loadedCount;
      },
      count,
      get version() {
        return loadedCount;
      },
      aim(idx: number) {
        hotAt = performance.now();
        if (idx !== aimIdx) {
          aimIdx = idx;
          decodeNeighbors(idx);
        }
      },
      near(idx: number) {
        this.aim(idx);
        for (let d = 0; d < count; d++) {
          const a = imgs[idx - d];
          if (a && a.naturalWidth) return a;
          const b = imgs[idx + d];
          if (b && b.naturalWidth) return b;
        }
        return null;
      },
    };
  };

  // Query DOM elements
  const stageEl = root.querySelector<HTMLElement>(".stage")!;
  const ovEl = root.querySelector<HTMLElement>(".ov")!;
  const bootImg = root.querySelector<HTMLImageElement>(".boot")!;
  const bootNote = root.querySelector<HTMLElement>(".boot-note");
  const srcVideo = root.querySelector<HTMLVideoElement>(".src")!;
  const glCanvas = root.querySelector<HTMLCanvasElement>(".gl")!;
  const linesCanvas = root.querySelector<HTMLCanvasElement>(".ov .lines");
  const fillRule = root.querySelector<HTMLElement>(".ov .fill");
  const tagEl = root.querySelector<HTMLElement>(".ov .tag");
  const nvsEl = root.querySelector<HTMLElement>(".nvs");
  const menuBtn = root.querySelector<HTMLButtonElement>(".ov .menu");
  const nvmEl = root.querySelector<HTMLElement>("#nvm");

  // Lock scroll during initial boot fade (max 4s fallback)
  let booted = false;
  docEl.style.overflow = "hidden";
  const releaseBoot = () => {
    if (booted || destroyed) return;
    booted = true;
    docEl.style.overflow = "";
    if (bootNote) {
      bootNote.classList.add("off");
      window.setTimeout(() => bootNote.remove(), 800);
    }
  };
  const bootTimer = window.setTimeout(releaseBoot, 15000);
  cleanups.push(() => window.clearTimeout(bootTimer));

  // Scroll event handlers
  if (scrollState.on) {
    on(
      window,
      "wheel",
      ((e: WheelEvent) => {
        if (e.ctrlKey) return;
        e.preventDefault();
        const mult =
          e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
        scrollState.target = clamp(
          scrollState.target + e.deltaY * mult,
          0,
          maxScroll()
        );
      }) as EventListener,
      { passive: false }
    );
    on(window, "keydown", ((e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.isContentEditable ||
          t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT")
      ) {
        return;
      }
      const deltaMap: Record<string, number> = {
        ArrowDown: 90,
        ArrowUp: -90,
        PageDown: window.innerHeight * 0.9,
        PageUp: -window.innerHeight * 0.9,
        " ": window.innerHeight * 0.9,
        Home: -1e7,
        End: 1e7,
      };
      const delta = deltaMap[e.key];
      if (delta !== undefined) {
        e.preventDefault();
        scrollState.target = clamp(scrollState.target + delta, 0, maxScroll());
      }
    }) as EventListener);
    on(
      window,
      "scroll",
      () => {
        if (Math.abs(window.scrollY - programmaticY) > 2) {
          scrollState.target = scrollState.current = window.scrollY;
        }
      },
      { passive: true }
    );
  }

  // Apply / CTA jump to form
  for (const btn of root.querySelectorAll<HTMLElement>(".ov .apply, .ov .cta")) {
    on(btn, "click", ((e: MouseEvent) => {
      e.preventDefault();
      const targetY = clamp(
        remapInverse(1 - CE - SE * 0.7, window.innerWidth <= 720) * maxScroll(),
        0,
        maxScroll()
      );
      setScroll(targetY);
      scrollState.target = scrollState.current = targetY;
    }) as EventListener);
  }

  // Fullscreen menu
  if (menuBtn && nvmEl) {
    let menuOpen = false;
    const setMenu = (open: boolean) => {
      menuOpen = open;
      body.classList.toggle("nav-open", open);
      nvmEl.setAttribute("aria-hidden", open ? "false" : "true");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close" : "Menu");
      nvmEl.style.pointerEvents = open ? "auto" : "none";
      docEl.style.overflow = open ? "hidden" : "";
      if (open) scrollState.target = scrollState.current;
      const setImp = (el: HTMLElement | null, prop: string, val: string) => {
        if (el) el.style.setProperty(prop, val, "important");
      };
      setImp(nvsEl, "opacity", open ? "1" : "0");
      setImp(nvmEl, "opacity", open ? "1" : "0");
      setImp(nvmEl, "visibility", open ? "visible" : "hidden");
      nvmEl.querySelectorAll<HTMLElement>("a").forEach((a, idx) => {
        a.style.transitionDelay = open ? `${(0.05 + idx * 0.07).toFixed(2)}s` : "0s";
        setImp(a, "opacity", open ? "1" : "0");
      });
    };
    setMenu(false);
    on(menuBtn, "click", ((e: MouseEvent) => {
      e.preventDefault();
      setMenu(!menuOpen);
    }) as EventListener);
    on(window, "keydown", ((e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) setMenu(false);
      else if (menuOpen && /^(Arrow|Page|Home|End|Space| )/.test(e.key)) {
        e.preventDefault();
      }
    }) as EventListener);
    const blockScroll = (e: Event) => {
      if (!menuOpen) return;
      e.preventDefault();
      e.stopPropagation();
      scrollState.target = scrollState.current;
    };
    on(window, "wheel", blockScroll, { passive: false, capture: true });
    on(window, "touchmove", blockScroll, { passive: false, capture: true });
    on(nvmEl, "click", ((e: MouseEvent) => {
      if (e.target === nvmEl) setMenu(false);
    }) as EventListener);
    for (const a of nvmEl.querySelectorAll<HTMLAnchorElement>("a")) {
      on(a, "click", ((e: MouseEvent) => {
        e.preventDefault();
        const at = parseFloat(a.dataset.at || "0");
        const ty = at <= 0.001 ? 0 : clamp(at * maxScroll(), 0, maxScroll());
        scrollState.target = ty;
        if (!scrollState.on || ty === 0) {
          setScroll(ty);
          scrollState.current = ty;
        }
        setMenu(false);
      }) as EventListener);
    }
  }

  // Chapter rail
  const railLinks = [...root.querySelectorAll<HTMLAnchorElement>(".rail a")].map(
    (el) => ({
      el,
      at: parseFloat(el.dataset.at || "0"),
      on: false,
    })
  );
  for (const r of railLinks) {
    on(r.el, "click", ((e: MouseEvent) => {
      e.preventDefault();
      const ty = r.at <= 0.001 ? 0 : clamp(r.at * maxScroll(), 0, maxScroll());
      scrollState.target = ty;
      if (!scrollState.on || ty === 0) {
        setScroll(ty);
        scrollState.current = ty;
      }
    }) as EventListener);
  }
  const updateRail = (road: number) => {
    let activeIdx = -1;
    for (let i = 0; i < railLinks.length; i++) {
      if (road >= railLinks[i].at - 0.002) activeIdx = i;
    }
    for (let i = 0; i < railLinks.length; i++) {
      const active = i === activeIdx;
      if (active !== railLinks[i].on) {
        railLinks[i].on = active;
        railLinks[i].el.classList.toggle("on", active);
      }
    }
  };

  // Word/char splitting for headline & standfirst beats
  const splitHeadLine = (el: HTMLElement) => {
    const raw = el.dataset.rawText ?? el.textContent ?? "";
    el.dataset.rawText = raw;
    el.textContent = "";
    const chars: HTMLElement[] = [];
    raw.split(/(\s+)/).forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) {
        el.appendChild(document.createTextNode(tok));
        return;
      }
      const wd = document.createElement("span");
      wd.className = "wd";
      for (const ch of tok) {
        const span = document.createElement("span");
        span.className = "ch";
        span.textContent = ch;
        span.dataset.c = ch;
        wd.appendChild(span);
        chars.push(span);
      }
      el.appendChild(wd);
    });
    return { i: el, chars };
  };

  const splitStand = (el: HTMLElement) => {
    const raw = el.dataset.rawText ?? el.textContent ?? "";
    el.dataset.rawText = raw;
    el.textContent = "";
    const chars: HTMLElement[] = [];
    raw.split(/(\s+)/).forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) {
        el.appendChild(document.createTextNode(tok));
        return;
      }
      const wd = document.createElement("span");
      wd.className = "wd";
      for (const ch of tok) {
        const span = document.createElement("span");
        span.className = "ch";
        span.textContent = ch;
        wd.appendChild(span);
        chars.push(span);
      }
      el.appendChild(wd);
    });
    return chars;
  };

  const beatWindows: Array<[number, number]> = [
    [0, 0.045],
    [0.24, 0.41],
    [0.42, 0.56],
    [0.57, 0.68],
  ];
  const beats = beatWindows.map(([a, b], idx) => {
    const els = [...root.querySelectorAll<HTMLElement>(`.bk[data-beat="${idx}"]`)];
    const heads = els
      .flatMap((el) => [...el.querySelectorAll<HTMLElement>(".ln i")])
      .map(splitHeadLine);
    const chars = els.flatMap((el) =>
      [...el.querySelectorAll<HTMLElement>(".stand")].flatMap(splitStand)
    );
    return { a, b, els, heads, chars, shown: false };
  });

  // Rule/star breakout elements
  const outEls = [...root.querySelectorAll<HTMLElement>(".ov [data-out]")].map(
    (el) => ({
      el,
      role: el.dataset.out || "",
      base: parseFloat(getComputedStyle(el).opacity) || 1,
      x0: 0,
      y0: 0,
      top0: 0,
    })
  );
  const measureRules = () => {
    for (const item of outEls) {
      item.el.style.transform = "";
      const r = item.el.getBoundingClientRect();
      item.x0 = r.left + r.width / 2;
      item.y0 = r.top + r.height / 2;
      if (item.el.classList.contains("gv--r")) {
        item.el.style.top = "";
        item.top0 = item.el.getBoundingClientRect().top;
      }
    }
  };
  on(window, "resize", measureRules);
  requestAnimationFrame(measureRules);

  // 2D rule overlay mask behind hero statue (obsidian void luminance mask)
  const linesCtx = linesCanvas?.getContext("2d") ?? null;
  const maskCanvas = document.createElement("canvas");
  const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
  const ruleLeft = root.querySelector<HTMLElement>(".ov .gv:not(.gv--r)");
  const ruleRight = root.querySelector<HTMLElement>(".ov .gv--r");
  const ruleTop = root.querySelector<HTMLElement>('.ov .gh[data-out="u"]');
  const ruleBot = root.querySelector<HTMLElement>('.ov .gh[data-out="d"]');
  const cornerStars = [
    ...root.querySelectorAll<HTMLElement>(".ov .gx:not(.gx--lock)"),
  ];
  const starPath2D = new Path2D(STAR_PATH_D);
  const starKeyframes: Array<[number, number, number]> = [
    [0, 0, 2.6],
    [0.4, 1, 0.78],
    [0.62, 0.15, 1.14],
    [1, 1, 1],
  ];
  const evalStarCurve = (p: number) => {
    for (let i = 1; i < starKeyframes.length; i++) {
      if (p <= starKeyframes[i][0]) {
        const [t0, a0, s0] = starKeyframes[i - 1];
        const [t1, a1, s1] = starKeyframes[i];
        const k = (p - t0) / (t1 - t0);
        return { a: a0 + (a1 - a0) * k, s: s0 + (s1 - s0) * k };
      }
    }
    return { a: 1, s: 1 };
  };

  let rulesStartMs = -1;
  let introRevealMs = -1;
  let lastMaskUpdate = 0;
  let lastMaskSrc: HTMLVideoElement | HTMLImageElement | null = null;
  let linesAlpha = 0;
  let ovActive = false;

  const drawMaskedRules = (
    videoEl: HTMLVideoElement,
    heroT: number,
    nowMs: number,
    zoomVal: number,
    bootObj: { el: HTMLImageElement; p: number } | null
  ) => {
    if (!linesCanvas || !linesCtx || !maskCtx) return;
    const fade = 1 - clamp(heroT / 0.08, 0, 1);
    const hasVideo = videoEl.readyState >= 2 && videoEl.videoWidth > 0;
    const hasBoot =
      bootObj && bootObj.el && bootObj.el.complete && bootObj.el.naturalWidth > 0;
    const srcEl: HTMLVideoElement | HTMLImageElement | null = hasVideo
      ? videoEl
      : hasBoot
        ? bootObj!.el
        : null;
    linesAlpha = srcEl ? fade : 0;
    if (linesAlpha <= 0.001) {
      if (linesCanvas.style.opacity !== "0") {
        linesCanvas.style.opacity = "0";
        linesCtx.clearRect(0, 0, linesCanvas.width, linesCanvas.height);
      }
      return;
    }
    linesCanvas.style.opacity = linesAlpha.toFixed(3);
    const sw =
      srcEl instanceof HTMLVideoElement ? srcEl.videoWidth : srcEl!.naturalWidth;
    const sh =
      srcEl instanceof HTMLVideoElement ? srcEl.videoHeight : srcEl!.naturalHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(window.innerWidth * dpr);
    const ch = Math.round(window.innerHeight * dpr);
    if (linesCanvas.width !== cw || linesCanvas.height !== ch) {
      linesCanvas.width = cw;
      linesCanvas.height = ch;
    }
    const scale = cw / window.innerWidth;
    const elapsed =
      rulesStartMs < 0 ? -1 : reduced ? 10 : (nowMs - rulesStartMs) / 1000;
    linesCtx.clearRect(0, 0, cw, ch);
    if (elapsed < 0) return;

    const isLight = ovEl.classList.contains("on-light");
    linesCtx.fillStyle = isLight
      ? "rgba(12, 12, 12, 0.2)"
      : "rgba(245, 242, 234, 0.22)";

    const drawRuleLine = (
      el: HTMLElement | null,
      delayS: number,
      vertical: boolean
    ) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      const prog = easeOutCubic((elapsed - delayS) / 1.15);
      if (prog <= 0) return;
      if (vertical) {
        linesCtx.fillRect(r.left * scale, r.top * scale, scale, r.height * scale * prog);
      } else {
        linesCtx.fillRect(r.left * scale, r.top * scale, r.width * scale * prog, scale);
      }
    };

    drawRuleLine(ruleLeft, 0.2, true);
    drawRuleLine(ruleRight, 0.3, true);
    drawRuleLine(ruleTop, 0.25, false);
    drawRuleLine(ruleBot, 0.4, false);

    linesCtx.fillStyle = isLight ? "rgb(12, 12, 12)" : "#c6ab70";
    cornerStars.forEach((starEl, idx) => {
      const r = starEl.getBoundingClientRect();
      if (!r.width) return;
      const prog = clamp((elapsed - (idx ? 1.18 : 1.05)) / 0.72, 0, 1);
      if (prog <= 0) return;
      const { a, s } = evalStarCurve(prog);
      const size = r.width * scale * s;
      const cx = (r.left + r.width / 2) * scale;
      const cy = (r.top + r.height / 2) * scale;
      linesCtx.globalAlpha = a;
      linesCtx.setTransform(size / 24, 0, 0, size / 24, cx - size / 2, cy - size / 2);
      linesCtx.fill(starPath2D);
      linesCtx.setTransform(1, 0, 0, 1, 0, 0);
      linesCtx.globalAlpha = 1;
    });

    if (nowMs - lastMaskUpdate > 40 || srcEl !== lastMaskSrc) {
      lastMaskUpdate = nowMs;
      lastMaskSrc = srcEl;
      const mw = 320;
      const mh = Math.max(1, Math.round((mw * sh) / sw));
      if (maskCanvas.width !== mw || maskCanvas.height !== mh) {
        maskCanvas.width = mw;
        maskCanvas.height = mh;
      }
      try {
        maskCtx.drawImage(srcEl!, 0, 0, mw, mh);
        const imgData = maskCtx.getImageData(0, 0, mw, mh);
        const d = imgData.data;
        // Dark obsidian void keeps rules visible; bright statue/marble hides rules behind it
        for (let i = 0; i < d.length; i += 4) {
          const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
          const alpha = clamp((0.34 - lum) / 0.18, 0, 1);
          d[i + 3] = Math.round(alpha * 255);
        }
        maskCtx.putImageData(imgData, 0, 0);
      } catch {
        return;
      }
    }

    const coverScale = Math.max(cw / sw, ch / sh);
    let dw = sw * coverScale;
    let dh = sh * coverScale;
    let dx = (cw - dw) / 2;
    let dy = (ch - dh) / 2;
    const z = (zoomVal || 1) * (bootObj ? 1.06 - 0.06 * bootObj.p : 1);
    dx = cw / 2 + (dx - cw / 2) * z;
    dy = ch / 2 + (dy - ch / 2) * z;
    dw *= z;
    dh *= z;
    linesCtx.globalCompositeOperation = "destination-in";
    linesCtx.drawImage(maskCanvas, dx, dy, dw, dh);
    linesCtx.globalCompositeOperation = "source-over";
  };

  // Vertical plate section (.pf)
  const pfEl = root.querySelector<HTMLElement>(".pf");
  const pfIn = root.querySelector<HTMLElement>(".pf-in");
  const pfHead = root.querySelector<HTMLElement>(".pf-head");
  const pfGroups = [...root.querySelectorAll<HTMLElement>(".pf-g")];
  const pfHeadLines = pfGroups.map((g) => [
    ...g.querySelectorAll<HTMLElement>(".pf-h .ln i"),
  ]);
  const pfChipBody = pfGroups.map((g) => [
    g.querySelector<HTMLElement>(".pf-chip"),
    g.querySelector<HTMLElement>(".pf-b"),
  ]);
  const pfSmooth = pfGroups.map(() => 0);
  const pfTarget = pfGroups.map(() => 0);
  const pfTicksG = root.querySelector<SVGGElement>(".pf-ticks");
  const pfTicks: Array<{ el: SVGLineElement; y: number; long: boolean; j: number }> = [];
  if (pfTicksG) {
    pfTicksG.innerHTML = "";
    for (let i = 1; i < 34; i++) {
      const y = i * TICK_STEP;
      const long = i % 5 === 0;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", "818");
      line.setAttribute("x2", String(818 + (long ? 13 : 6)));
      line.setAttribute("y1", String(y));
      line.setAttribute("y2", String(y));
      pfTicksG.appendChild(line);
      pfTicks.push({ el: line, y, long, j: -1 });
    }
  }
  let pfPrevMs = 0;

  // Method / Terms section (.fin) + Sign (.sign)
  const finEl = root.querySelector<HTMLElement>(".fin");
  const finFrames = [...root.querySelectorAll<HTMLElement>(".fin-top, .fin-bot")];
  const fin1Top = root.querySelector<HTMLElement>('.fin-g[data-f="1"] .fin-top');
  const fin1Bot = root.querySelector<HTMLElement>('.fin-g[data-f="1"] .fin-bot');
  const finGroups = [...root.querySelectorAll<HTMLElement>(".fin-g")];
  const finLines = finGroups.map((g) => [
    ...g.querySelectorAll<HTMLElement>(".fin-h .ln i"),
  ]);
  const finRest = finGroups.map((g) => [
    ...g.querySelectorAll<HTMLElement>(".fin-l, .fin-chip, .fin-s"),
  ]);
  const finSoaks = finGroups.map((g) => [
    ...g.querySelectorAll<HTMLElement>(".fin-soak"),
  ]);
  const inkDisp = root.querySelector<SVGFEDisplacementMapElement>(
    "#inkf feDisplacementMap"
  );
  const inkFunc = root.querySelector<SVGFEFuncAElement>("#inkf feFuncA");
  if (window.innerWidth <= 720) {
    for (const grp of finSoaks) for (const el of grp) el.style.filter = "none";
  } else {
    for (const el of finSoaks[1] || []) el.style.filter = "none";
  }

  const signEl = root.querySelector<HTMLElement>(".sign");
  const signA = signEl?.querySelector<HTMLElement>(".sg-a") ?? null;
  const signB = signEl?.querySelector<HTMLElement>(".sg-b") ?? null;
  const wobSvgs = [...root.querySelectorAll<SVGSVGElement>(".ov .wob")];
  const wobParents = [...root.querySelectorAll<HTMLElement>(".ov .gv, .ov .gh")];

  // FAQ 3D carousel
  const faqEl = root.querySelector<HTMLElement>(".faq");
  const faqCards = faqEl ? [...faqEl.querySelectorAll<HTMLElement>(".fq")] : [];
  let faqHidden = false;

  // Flysky + 3D Form (.cf)
  const flyCanvas = root.querySelector<HTMLCanvasElement>(".fly");
  const flyWash = root.querySelector<HTMLElement>(".fly-w");
  const cfEl = root.querySelector<HTMLElement>(".cf");
  const cfLead = root.querySelector<HTMLElement>(".cf-lead");
  const cfIn = cfEl?.querySelector<HTMLElement>(".cf-in") ?? null;

  const cfItems = cfIn
    ? [...cfIn.querySelectorAll<HTMLElement>(".cf-f, .cf-cta")]
    : [];
  let cfHoverIdx = -1;
  const cfPopZ: number[] = [];
  cfItems.forEach((item, idx) => {
    const input = item.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea"
    );
    if (input) {
      on(item, "click", () => input.focus());
    }
    on(item, "pointerenter", () => {
      cfHoverIdx = idx;
    });
    on(item, "pointerleave", () => {
      if (cfHoverIdx === idx) cfHoverIdx = -1;
    });
  });

  if (cfIn) {
    on(cfIn, "pointerdown", ((e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("input, textarea, button")) return;
      for (const item of cfItems) {
        const r = item.getBoundingClientRect();
        if (
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
        ) {
          const inp = item.querySelector<HTMLInputElement | HTMLTextAreaElement>(
            "input, textarea"
          );
          if (inp) {
            e.preventDefault();
            inp.focus();
          } else {
            item.click();
          }
          return;
        }
      }
    }) as EventListener);
  }

  // Form submit handler
  const cfCta = root.querySelector<HTMLButtonElement>(".cf-cta");
  if (cfCta) {
    const defaultLabel = cfCta.textContent || "Request Model Access";
    let submitting = false;
    let submitted = false;
    on(cfCta, "click", async () => {
      if (submitting || submitted) return;
      const nameEl = root.querySelector<HTMLInputElement>('.cf-in [data-k="name"]');
      const emailEl = root.querySelector<HTMLInputElement>(
        '.cf-in [data-k="email"]'
      );
      const growEl = root.querySelector<HTMLTextAreaElement>(
        '.cf-in [data-k="grow"]'
      );
      const name = nameEl?.value.trim() || "";
      const email = emailEl?.value.trim() || "";
      const message = growEl?.value.trim() || "";
      if (!name) return nameEl?.focus();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return emailEl?.focus();
      if (!message) return growEl?.focus();

      submitting = true;
      cfCta.textContent = "Sending...";
      try {
        const res = await fetch("/api/apply", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name, email, message, fax: "" }),
        });
        const data = (await res.json().catch(() => ({ ok: false }))) as {
          ok?: boolean;
        };
        if (!res.ok || !data.ok) throw new Error("Failed");
        submitted = true;
        cfCta.textContent = "Request received.";
        cfCta.style.cursor = "default";
      } catch {
        submitting = false;
        cfCta.textContent = "Send failed. Email research@aurea.lab";
        window.setTimeout(() => {
          if (!submitted && !submitting) cfCta.textContent = defaultLabel;
        }, 4000);
      } finally {
        if (!submitted) submitting = false;
      }
    });
  }

  // Deterministic fly-in offsets for the 4 form pieces
  const formOffsets = (() => {
    let seed = 1;
    const rnd = () =>
      ((seed = (seed * 1103515245 + 12345) & 2147483647) / 2147483647);
    return Array.from({ length: 4 }, () => {
      const ang = rnd() * Math.PI * 2;
      const mag = 0.35 + rnd() * 0.9;
      return {
        d: +(rnd() * 0.34).toFixed(3),
        r: +(0.42 + rnd() * 0.58).toFixed(3),
        e: Math.floor(rnd() * EASE_CURVES.length),
        ax: +(Math.cos(ang) * mag).toFixed(3),
        ay: +(Math.sin(ang) * mag * 0.6).toFixed(3),
        rz: +((rnd() - 0.5) * 7).toFixed(2),
      };
    });
  })();

  // Footer elements
  const ftEl = root.querySelector<HTMLElement>(".ft");
  const ftIn = ftEl?.querySelector<HTMLElement>(".ft-in") ?? null;
  const ftRules = ftEl ? [...ftEl.querySelectorAll<HTMLElement>(".ft-r")] : [];
  const ftRect = ftEl?.querySelector<SVGRectElement>(".ft-box rect") ?? null;
  const ftFadeEls = ftEl
    ? [...ftEl.querySelectorAll<HTMLElement>(".ft-st, .ft-mark, .ft-tag, .ft-meta")]
    : [];
  const ftTagLines = ftEl
    ? [...ftEl.querySelectorAll<HTMLElement>(".ft-tag .ln i")]
    : [];
  if (ftRect) ftRect.style.strokeDasharray = String(2 * 1442);

  const transCanvas = root.querySelector<HTMLCanvasElement>(".trans");
  const footVideo = root.querySelector<HTMLVideoElement>(".foot");
  const ftxCanvas = root.querySelector<HTMLCanvasElement>(".ftx");

  // Main WebGL setup
  const gl = glCanvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
  });
  if (!gl) return () => undefined;

  const hasDeriv = !!gl.getExtension("OES_standard_derivatives");
  const compileShader = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("Stage shader error:", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  };
  const prog = gl.createProgram()!;
  const vs = compileShader(gl.VERTEX_SHADER, STAGE_VERT);
  const fs = compileShader(
    gl.FRAGMENT_SHADER,
    buildStageFrag(hasDeriv, window.innerWidth <= 720)
  );
  if (vs) gl.attachShader(prog, vs);
  if (fs) gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("Stage program link error:", gl.getProgramInfoLog(prog));
  }
  gl.useProgram(prog);

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const aPosLoc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPosLoc);
  gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

  type GlTex = WebGLTexture & { _w?: number; _h?: number };
  const makeTex = (unit: number): GlTex => {
    const tex = gl.createTexture() as GlTex;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([12, 12, 12, 255])
    );
    return tex;
  };

  const tex = {
    A: makeTex(0),
    B: makeTex(1),
    C: makeTex(2),
    E: makeTex(3),
    G: makeTex(4),
    P: makeTex(5),
  };

  const uniformNames =
    "uRes.uResA.uResB.uPanPx.uPanY.uZoom.uT.uTime.uMode.uPanG.uZoomE.uPanE.uPanEY.uPlateFit.uDot.uBlk.uScale.uAsc.uHeat.uOrigin.uGlow.uMode2.uT2.uResC.uBurn.uBurnX.uBurnY.uPan.uBurnAB.uBurnFld.uBurnChr.uSplit.uBurnE.uPlateZ.uReelZ.uSeam.uSeamWH.uSeamCol.uSeamSoft.uDrift.uMBlur.uEdgeBl.uSpin.uCoda.uFlat.uResE.uEnd.uEndF.uEndC.uResG.uPaperC.uRay1.uRay2.uPap.uDrag.uScrim.uResP.uPlan.uPlan2.uPlan3.uShape.uAscii.uAsciiSplit.uBurst.uFly".split(
      "."
    );
  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const name of uniformNames) U[name] = gl.getUniformLocation(prog, name);

  gl.uniform1i(gl.getUniformLocation(prog, "uA"), 0);
  gl.uniform1i(gl.getUniformLocation(prog, "uB"), 1);
  gl.uniform1i(gl.getUniformLocation(prog, "uC"), 2);
  gl.uniform1i(gl.getUniformLocation(prog, "uE"), 3);
  gl.uniform1i(gl.getUniformLocation(prog, "uG"), 4);
  gl.uniform1i(gl.getUniformLocation(prog, "uP"), 5);

  const uploadTex = (
    unit: number,
    target: GlTex,
    source: HTMLVideoElement | HTMLImageElement
  ) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, target);
    const w =
      source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
    const h =
      source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
    if (!w || !h) return;
    if (target._w === w && target._h === h) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      target._w = w;
      target._h = h;
    }
  };

  // Vertical plate image
  const plateImg = new Image();
  plateImg.onload = () => {
    if (destroyed) return;
    uploadTex(2, tex.C, plateImg);
    gl.uniform2f(U.uResC, plateImg.naturalWidth, plateImg.naturalHeight);
  };
  plateImg.src = "/art/plate-vertical.jpg";

  gl.uniform1f(U.uDot, 6);
  gl.uniform1f(U.uBlk, 11);
  gl.uniform1f(U.uScale, 3.2);
  gl.uniform1f(U.uAsc, 9);
  gl.uniform1f(U.uHeat, 1);
  // Floating aureate square UV in f0-hero.jpg
  gl.uniform2f(U.uOrigin, 0.699, 0.7);
  gl.uniform1f(U.uGlow, 0.58);

  // Footer WebGL transition setup
  type FooterGl = {
    g: WebGLRenderingContext;
    loc: Record<string, WebGLUniformLocation | null>;
    tA: WebGLTexture;
    tB: WebGLTexture;
  };
  let footerGl: FooterGl | null = null;
  let footerImgUploaded: HTMLImageElement | HTMLVideoElement | null = null;
  let footerImgVersion = -1;
  let footerTexAInit = false;
  let footerVideoTime = -1;
  let footerLastProg = -1;
  let footerW = 0;
  let footerH = 0;
  let footerActive = false;

  const ensureFooterGl = (): FooterGl | null => {
    if (footerGl) return footerGl;
    if (!ftxCanvas) return null;
    const fg = ftxCanvas.getContext("webgl");
    if (!fg) return null;
    const sh = (type: number, src: string) => {
      const s = fg.createShader(type)!;
      fg.shaderSource(s, src);
      fg.compileShader(s);
      return fg.getShaderParameter(s, fg.COMPILE_STATUS) ? s : null;
    };
    const fvs = sh(fg.VERTEX_SHADER, FOOTER_VERT);
    const ffs = sh(fg.FRAGMENT_SHADER, FOOTER_FRAG);
    if (!fvs || !ffs) return null;
    const fp = fg.createProgram()!;
    fg.attachShader(fp, fvs);
    fg.attachShader(fp, ffs);
    fg.linkProgram(fp);
    fg.useProgram(fp);
    const fb = fg.createBuffer();
    fg.bindBuffer(fg.ARRAY_BUFFER, fb);
    fg.bufferData(
      fg.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      fg.STATIC_DRAW
    );
    const aloc = fg.getAttribLocation(fp, "a");
    fg.enableVertexAttribArray(aloc);
    fg.vertexAttribPointer(aloc, 2, fg.FLOAT, false, 0, 0);
    fg.pixelStorei(fg.UNPACK_FLIP_Y_WEBGL, 1);

    const makeFTex = (unit: number) => {
      const t = fg.createTexture()!;
      fg.activeTexture(fg.TEXTURE0 + unit);
      fg.bindTexture(fg.TEXTURE_2D, t);
      fg.texParameteri(fg.TEXTURE_2D, fg.TEXTURE_WRAP_S, fg.CLAMP_TO_EDGE);
      fg.texParameteri(fg.TEXTURE_2D, fg.TEXTURE_WRAP_T, fg.CLAMP_TO_EDGE);
      fg.texParameteri(fg.TEXTURE_2D, fg.TEXTURE_MIN_FILTER, fg.LINEAR);
      fg.texParameteri(fg.TEXTURE_2D, fg.TEXTURE_MAG_FILTER, fg.LINEAR);
      fg.texImage2D(
        fg.TEXTURE_2D,
        0,
        fg.RGBA,
        1,
        1,
        0,
        fg.RGBA,
        fg.UNSIGNED_BYTE,
        new Uint8Array([12, 12, 12, 255])
      );
      return t;
    };
    const tA = makeFTex(0);
    const tB = makeFTex(1);
    const loc: Record<string, WebGLUniformLocation | null> = {};
    for (const k of [
      "progress",
      "grade",
      "scaleB",
      "mode",
      "radius",
      "width",
      "intensity",
      "time",
      "res",
      "img",
    ]) {
      loc[k] = fg.getUniformLocation(fp, k);
    }
    fg.uniform1i(fg.getUniformLocation(fp, "t1"), 0);
    fg.uniform1i(fg.getUniformLocation(fp, "t2"), 1);
    fg.uniform1f(loc.scaleB, FOOTER_CFG.scaleB);
    fg.uniform1f(loc.mode, FOOTER_CFG.mode);
    fg.uniform1f(loc.radius, FOOTER_CFG.radius);
    fg.uniform1f(loc.width, FOOTER_CFG.width);
    fg.uniform1f(loc.intensity, FOOTER_CFG.noise);
    fg.uniform2f(loc.img, 1920, 1080);
    footerGl = { g: fg, loc, tA, tB };
    return footerGl;
  };

  // Video boot & sequences
  srcVideo.src = "/films/hero-loop.mp4";
  srcVideo.muted = true;
  srcVideo.setAttribute("muted", "");
  if (footVideo) {
    footVideo.muted = true;
    footVideo.setAttribute("muted", "");
  }

  let bufferedRatio = 0;
  let bootSmooth = 0;
  let bootPrevMs = 0;
  let bootHidden = false;
  let heroReady = false;

  const updateBuffered = () => {
    try {
      if (srcVideo.duration && srcVideo.buffered.length) {
        bufferedRatio = Math.max(
          bufferedRatio,
          Math.min(
            0.92,
            srcVideo.buffered.end(srcVideo.buffered.length - 1) / srcVideo.duration
          )
        );
      }
    } catch {
      // ignore buffered range error
    }
  };
  on(srcVideo, "progress", updateBuffered);
  on(srcVideo, "loadedmetadata", updateBuffered);
  on(srcVideo, "canplaythrough", () => {
    bufferedRatio = 1;
  });
  on(srcVideo, "playing", () => {
    bufferedRatio = 1;
  });

  const tryPlayHero = () => {
    const p = srcVideo.play();
    if (p && p.catch) p.catch(() => undefined);
  };
  tryPlayHero();
  on(srcVideo, "canplay", tryPlayHero);
  on(srcVideo, "canplay", releaseBoot);
  let heroPlaying = false;
  on(srcVideo, "playing", () => {
    heroPlaying = true;
    tryReleaseBoot();
  });
  on(window, "pointerdown", tryPlayHero, { once: true });

  const hideBoot = () => {
    if (bootHidden) return;
    bootHidden = true;
    bootImg.classList.add("off");
    on(
      bootImg,
      "transitionend",
      () => {
        bootImg.remove();
        heroReady = true;
      },
      { once: true }
    );
  };

  // Frame sequences
  const createVideoSequence = (
    basePath: string,
    count: number
  ): FrameSeq => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";

    let isReady = false;
    let pendingIdx: number | null = null;
    let version = 0;

    const seekTo = (idx: number) => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const targetTime = Math.max(0, Math.min(duration - 0.001, idx / 24));
      if (Math.abs(video.currentTime - targetTime) > 0.01) {
        video.currentTime = targetTime;
      }
    };

    const markReady = () => {
      if (video.readyState >= 2) {
        isReady = true;
        if (version === 0) version = 1;
      }
    };
    on(video, "loadedmetadata", () => {
      if (pendingIdx !== null) {
        const idx = pendingIdx;
        pendingIdx = null;
        seekTo(idx);
      }
    });
    on(video, "loadeddata", markReady);
    on(video, "canplay", markReady);
    on(video, "seeked", () => {
      if (video.readyState >= 2) {
        isReady = true;
        version++;
      }
      if (pendingIdx !== null) {
        const idx = pendingIdx;
        pendingIdx = null;
        seekTo(idx);
      }
    });

    video.src = `${basePath}.webm`;
    video.load();
    cleanups.push(() => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    });

    return {
      get ready() {
        return isReady || video.readyState >= 2;
      },
      get loaded() {
        return this.ready ? count : 0;
      },
      count,
      get version() {
        return version === 0 && video.readyState >= 2 ? 1 : version;
      },
      near(idx: number) {
        this.aim(idx);
        return video.readyState >= 2 ? video : null;
      },
      aim(idx: number) {
        if (video.readyState < 1 || video.seeking) {
          pendingIdx = idx;
          return;
        }
        pendingIdx = null;
        seekTo(idx);
      },
    };
  };

  const reelSeq = createVideoSequence("/films/reel", 159);
  const planSeq = createVideoSequence("/films/plan", 96);
  const codaSeq = createVideoSequence("/films/coda", 89);
  const treeSeq = createVideoSequence("/films/tree", 96);
  const flySeq = createVideoSequence("/films/flysky", 96);
  const transSeq = createVideoSequence("/films/trans", 96);

  const tryReleaseBoot = () => {
    if (booted || destroyed) return;
    if (heroPlaying && reelSeq.ready && planSeq.ready && codaSeq.ready) {
      releaseBoot();
    }
  };
  const bootPoll = window.setInterval(() => {
    if (booted || destroyed) {
      window.clearInterval(bootPoll);
      return;
    }
    tryReleaseBoot();
  }, 150);
  cleanups.push(() => window.clearInterval(bootPoll));

  // Adaptive luminance probe for .ov.on-light
  const probeCanvas = document.createElement("canvas");
  probeCanvas.width = 8;
  probeCanvas.height = 5;
  const probeCtx = probeCanvas.getContext("2d", { willReadFrequently: true });
  let isLightMode = false;
  let lastProbeMs = 0;

  const updateLuminanceTheme = (
    el: HTMLVideoElement | HTMLImageElement | null
  ) => {
    if (!el || !probeCtx) return;
    const w = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth;
    const h = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
    if (!w || !h) return;
    try {
      if (window.innerWidth <= 720) {
        probeCtx.drawImage(el, w * 0.3, h * 0.15, w * 0.4, h * 0.75, 0, 0, 8, 5);
      } else {
        probeCtx.drawImage(el, 0, h * 0.18, w * 0.58, h * 0.68, 0, 0, 8, 5);
      }
      const data = probeCtx.getImageData(0, 0, 8, 5).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      const avg = sum / (data.length / 4);
      const nextLight =
        window.innerWidth <= 720
          ? avg > (isLightMode ? 150 : 185)
          : avg > (isLightMode ? 132 : 168);
      if (nextLight !== isLightMode) {
        isLightMode = nextLight;
        ovEl.classList.toggle("on-light", nextLight);
      }
    } catch {
      // ignore
    }
  };

  // Runtime state vars
  let lastReelImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastReelVer = -1;
  let lastCodaImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastCodaVer = -1;
  let lastTreeImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastTreeVer = -1;
  let lastPlanImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastPlanVer = -1;
  let lastFlyTexImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastFlyTexVer = -1;
  let codaVis = 0;
  let lastFlyIdx = -1;
  let lastFlyImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastFlyVer = -1;
  let flyRoad = 0;
  let flyOffset = [0, 0];
  let flyIconRef: HTMLElement | null = null;
  let flyFormIdle = false;
  let formExitProg = 0;
  let footerWarmup = false;
  let footerPlaying = false;
  let footerEntered = false;
  let lastTransIdx = -1;
  let lastTransImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastDrawnTransImg: HTMLImageElement | HTMLVideoElement | null = null;
  let lastDrawnTransVer = -1;
  let lastInkDisp = -1;
  let lastInkMs = 0;
  let lastMaskSplit = -1;
  let wobbleOn = false;
  let lastWobbleMs = 0;
  let activeBeatTag = -1;
  let spreadExit = 0;
  let termsLit = false;
  const isLowEnd =
    (navigator.hardwareConcurrency || 8) <= 4 ||
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  const dprCap = isLowEnd ? 1 : window.innerWidth <= 720 ? 1.25 : 2;
  let curDpr = dprCap;
  let slowFrames = 0;
  let fastFrames = 0;
  let lastDprAdjust = 0;
  let prevFrameMs = 0;
  const startClock = performance.now();

  const readout = {
    plan: 0,
    p: 0,
    g: 0,
    off: 0,
    lockEnd: 0,
    push: 0,
    burn: 0,
    coda: 0,
    end: 0,
    ink: 0,
    pan: 0,
    raw: 0,
  };

  const draw2DCover = (
    canvas: HTMLCanvasElement,
    img: HTMLImageElement | HTMLVideoElement
  ) => {
    const iw = img instanceof HTMLVideoElement ? img.videoWidth : img.naturalWidth;
    const ih = img instanceof HTMLVideoElement ? img.videoHeight : img.naturalHeight;
    if (canvas.width !== iw || canvas.height !== ih) {
      canvas.width = iw;
      canvas.height = ih;
    }
    canvas.getContext("2d")?.drawImage(img, 0, 0);
  };

  const flyskyBox = (customX?: number, customScale?: number) => {
    const iw = window.innerWidth;
    const ih = window.innerHeight;
    const scale = customScale === undefined ? FORM_CFG.bgScale : customScale;
    const xPct =
      customX === undefined
        ? iw <= 720
          ? 50 +
            (PHONE_FLYSKY.x - 50) *
              clamp((flyRoad - PHONE_FLYSKY.from) / Math.max(0.02, PHONE_FLYSKY.span), 0, 1)
          : 50 +
            (FORM_CFG.bgX - 50) * smoothstep01(clamp((flyRoad - 0.26) / 0.34, 0, 1))
        : customX;
    const cover = Math.max(iw / 1920, ih / 1080);
    const dw = 1920 * cover * scale;
    const dh = 1080 * cover * scale;
    return {
      dw,
      dh,
      ox: (iw - dw) * (xPct / 100),
      oy: (ih - dh) * (FORM_CFG.bgY / 100),
    };
  };

  const updateBeatsAndRules = (heroT: number, nowMs: number) => {
    const panProgress = readout.pan;
    let anyBeat = false;
    for (const beat of beats) {
      const span = beat.b - beat.a;
      const a = clamp((heroT - beat.a) / span, 0, 1);
      const vis = heroT > beat.a - 0.02 && heroT < beat.b + 0.02;
      if (vis !== beat.shown) {
        beat.shown = vis;
        beat.els.forEach((el) => {
          el.style.visibility = vis ? "visible" : "hidden";
        });
      }
      if (!vis) continue;
      anyBeat = true;
      const isFirst = beat === beats[0];
      const opacity = isFirst
        ? smoothstep01(clamp((1 - a) / 0.28, 0, 1))
        : Math.min(
            smoothstep01(clamp(a / 0.09, 0, 1)),
            smoothstep01(clamp((1 - a) / 0.1, 0, 1))
          );

      if (isFirst) {
        const inv = 1 - opacity;
        const sq = inv * inv;
        beat.els.forEach((el) => {
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(${(-sq * 86).toFixed(1)}px,${(-sq * 14).toFixed(1)}px,0) scale(${(1 - sq * 0.04).toFixed(4)})`;
          el.style.filter = inv > 0.02 ? `blur(${(sq * 5).toFixed(2)}px)` : "";
        });
        beat.heads.forEach((hd, idx) => {
          const factor = sq * (1 + idx * 0.16);
          hd.i.style.setProperty("--exitX", `${(-factor * 54).toFixed(2)}px`);
          hd.i.style.setProperty("--exitY", `${(-factor * 7).toFixed(2)}px`);
        });
      } else {
        beat.els.forEach((el) => {
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = "";
          el.style.filter = "";
        });
      }

      const reveal = isFirst
        ? introRevealMs < 0
          ? 0
          : clamp((nowMs - introRevealMs) / 1450, 0, 1)
        : clamp(a / 0.2, 0, 1);

      beat.heads.forEach((hd, idx) => {
        const r = easeOutCubic(clamp((reveal - idx * 0.115) / 0.6, 0, 1));
        hd.i.style.transform = `translate(var(--exitX, 0px), calc(${((1 - r) * 175).toFixed(2)}% + var(--exitY, 0px)))`;
      });

      if (isFirst) {
        const ctaOp = easeOutCubic(clamp((reveal - 0.34) / 0.3, 0, 1));
        const floodT = easeOutCubic(clamp((reveal - 0.52) / 0.22, 0, 1));
        beat.els.forEach((el) => {
          const cta = el.querySelector<HTMLElement>(".cta");
          if (!cta) return;
          cta.style.opacity = ctaOp.toFixed(3);
          cta.style.transform = `translateY(${((1 - ctaOp) * 14).toFixed(1)}px)`;
          const flood = cta.querySelector<HTMLElement>(".flood");
          if (flood) {
            flood.style.clipPath = `inset(${((1 - floodT) * 100).toFixed(2)}% 0 0 0)`;
          }
        });
      }

      if (tagEl) {
        const beatIdx = beats.indexOf(beat);
        if (beatIdx !== activeBeatTag) {
          activeBeatTag = beatIdx;
          tagEl.textContent = BEATS[beatIdx]?.tag ?? BEATS[0].tag;
        }
        const tagOp =
          easeOutCubic(clamp((reveal - (isFirst ? 0.8 : 0.35)) / 0.2, 0, 1)) *
          opacity;
        tagEl.style.opacity = tagOp.toFixed(3);
        tagEl.style.transform = `translateY(${((1 - tagOp) * 10).toFixed(1)}px)`;
      }

      const charProgress =
        clamp(
          isFirst ? (reveal - 0.56) / 0.36 : (a - 0.05) / 0.18,
          0,
          1
        ) *
        (beat.chars.length + 4);
      beat.chars.forEach((ch, idx) => {
        ch.style.opacity = clamp((charProgress - idx) * 2.4, 0, 1).toFixed(2);
      });
    }

    if (tagEl && !anyBeat && activeBeatTag !== -1) {
      activeBeatTag = -1;
      tagEl.style.opacity = "0";
    }

    // Rule convergence onto center tear seam
    const lockEnd = BURN.at + RULE_ANIM.over * BURN.len;
    readout.p = heroT;
    readout.lockEnd = lockEnd;
    const conv = smoothstep01(
      clamp((heroT - (lockEnd - RULE_ANIM.len)) / RULE_ANIM.len, 0, 1)
    );
    const cx = window.innerWidth * BURN.x;
    const cy = window.innerHeight * (1 - BURN.y);
    const ox = window.innerWidth * (RULE_ANIM.w / 100);
    const oy = window.innerHeight * (RULE_ANIM.h / 100);
    const txMap: Record<string, number> = {
      l: cx - ox,
      r: cx + ox,
      ld: cx - ox,
      rd: cx + ox,
      lu: cx - ox,
      ru: cx + ox,
    };
    const tyMap: Record<string, number> = {
      u: cy - oy,
      d: cy + oy,
      ld: cy + oy,
      rd: cy + oy,
      lu: cy - oy,
      ru: cy - oy,
    };
    const burnProg = clamp((heroT - BURN.at) / BURN.len, 0, 1);
    const retVal =
      1 -
      (1 - clamp((burnProg - RULE_ANIM.ret) / RULE_ANIM.retLen, 0, 1)) **
        RULE_ANIM.ease;
    const starFade = smoothstep01(
      clamp((burnProg - (RULE_ANIM.ret - 0.18)) / 0.18, 0, 1)
    );
    const starPulse =
      1 + 0.85 * Math.max(0, Math.sin(Math.PI * clamp((conv - 0.55) / 0.45, 0, 1)));

    const rightRuleX = window.innerWidth * (818 / 1328);
    for (const item of outEls) {
      if (panProgress > 0 && item.el.classList.contains("fill")) continue;
      const isStar = item.el.classList.contains("gx");
      const k = isStar ? conv : conv * (1 - retVal);
      let dx = txMap[item.role] === undefined ? 0 : (txMap[item.role] - item.x0) * k;
      let dy = tyMap[item.role] === undefined ? 0 : (tyMap[item.role] - item.y0) * k;
      const isBotRule =
        item.el.classList.contains("gh") && item.role === "d";
      const isRightRule = item.el.classList.contains("gv--r");
      if (isBotRule) {
        dy += retVal * (window.innerHeight + 24 - item.y0);
      }
      if (isRightRule) {
        const phoneClamp =
          window.innerWidth <= 720
            ? 1 - smoothstep01(clamp((readout.burn - 0.1) / 0.25, 0, 1))
            : 1;
        dx += retVal * phoneClamp * (rightRuleX - item.x0);
      }
      if (isRightRule) {
        const dropCoda =
          window.innerWidth <= 720
            ? 0
            : smoothstep01(clamp((readout.coda - 0.42) / 0.3, 0, 1));
        item.el.style.top = `${(
          item.top0 * (1 - Math.max(k, retVal)) +
          dropCoda * window.innerHeight
        ).toFixed(1)}px`;
      }
      item.el.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)${
        isStar ? ` scale(${starPulse.toFixed(3)})` : ""
      }`;
      const fillOpacity = item.el.classList.contains("fill") ? 1 - conv : 1;
      const lockOpacity = item.el.classList.contains("gx--lock")
        ? smoothstep01(clamp(conv / 0.5, 0, 1))
        : 1;
      const endOp = isStar ? 1 - starFade : isBotRule ? 1 - retVal : 1;
      const maskFade = 1 - linesAlpha;
      item.el.style.opacity = (
        item.base *
        fillOpacity *
        lockOpacity *
        endOp *
        maskFade
      ).toFixed(3);
    }

    readout.g = conv;
    readout.off = retVal;
    readout.burn = burnProg;

    if (termsLit) {
      if (ovEl.style.getPropertyValue("--rule")) {
        ovEl.style.removeProperty("--rule");
        ovEl.style.removeProperty("--cross");
        ovEl.style.removeProperty("--mark");
      }
    } else if (conv > 0.001) {
      const mixC = (a: number, b: number) => Math.round(a + (b - a) * retVal);
      const rgb = `${mixC(245, 245)} ${mixC(242, 242)} ${mixC(234, 234)}`;
      ovEl.style.setProperty(
        "--rule",
        `rgb(${rgb} / ${(0.205 + 0.42 * conv).toFixed(3)})`
      );
      ovEl.style.setProperty(
        "--cross",
        `rgb(198 171 112 / ${(0.45 + 0.45 * conv).toFixed(3)})`
      );
      ovEl.style.setProperty("--mark", "#f5f2ea");
    } else if (ovEl.style.getPropertyValue("--rule")) {
      ovEl.style.removeProperty("--rule");
      ovEl.style.removeProperty("--cross");
      ovEl.style.removeProperty("--mark");
    }

    if (fillRule) {
      if (panProgress > 0) {
        fillRule.style.width = "0";
      } else {
        const wPct = clamp(heroT / 0.04, 0, 1) * 71.88;
        fillRule.style.left = heroT > 0.04 ? `${(71.88 - wPct).toFixed(2)}%` : "0%";
        fillRule.style.width = `${wPct.toFixed(2)}%`;
      }
    }
  };

  const updateVerticalPlate = (
    panT: number,
    plateRatio: number,
    panOffset: number,
    nowMs: number,
    burnT: number
  ) => {
    if (!pfEl || !pfIn) return;
    if (plateRatio <= 0 || burnT <= 0.001) {
      if (pfEl.style.opacity !== "0") pfEl.style.opacity = "0";
      return;
    }
    pfEl.style.opacity = "1";
    const scale = window.innerWidth / PLATE_W;
    const isPhone = window.innerWidth <= 720;
    const ox = isPhone ? window.innerWidth * 0.0475 - 818 * scale : 0;
    const oy =
      window.innerHeight - window.innerHeight * plateRatio * (1 - panOffset);
    pfIn.style.transform = `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px) scale(${scale.toFixed(5)})`;

    const retBound = Math.min(0.8, RULE_ANIM.ret + RULE_ANIM.retLen * 0.85);
    const visFactor = smoothstep01(
      clamp((burnT - retBound) / Math.max(0.06, 1 - retBound), 0, 1)
    );
    const pY = clamp((window.innerHeight * 0.92 - oy) / scale, 0, PLATE_H);
    if (pfHead) {
      pfHead.style.transform = `translateY(${pY.toFixed(1)}px)`;
      pfHead.style.opacity = (
        visFactor * smoothstep01(clamp((1 - panT) / 0.08, 0, 1))
      ).toFixed(3);
      const pct = `${Math.round((pY / PLATE_H) * 100)}%`;
      if (pfHead.firstElementChild && pfHead.firstElementChild.textContent !== pct) {
        pfHead.firstElementChild.textContent = pct;
      }
    }

    let curGroup = 0;
    for (let i = 0; i < PLATE_GROUP_Y.length; i++) {
      if (pY >= PLATE_GROUP_Y[i]) curGroup = i;
    }
    const yStart = PLATE_GROUP_Y[curGroup];
    const yEnd =
      curGroup + 1 < PLATE_GROUP_Y.length ? PLATE_GROUP_Y[curGroup + 1] : PLATE_H;
    let countInGroup = 0;
    for (const tk of pfTicks) {
      tk.j = tk.y >= yStart && tk.y < yEnd ? countInGroup++ : -1;
    }

    for (let i = 0; i < pfTicks.length; i++) {
      const tk = pfTicks[i];
      const passed = clamp((pY - tk.y) / 60, 0, 1);
      const near = Math.exp(-Math.abs(pY - tk.y) / 190);
      const wave = 0.5 + 0.5 * Math.sin(pY * 0.011 + i * 1.7);
      const baseW = tk.long ? 15 : 7;
      let grpBoost = 0;
      if (tk.j >= 0) {
        const stagger = countInGroup > 1 ? 0.62 / (countInGroup - 1) : 0;
        grpBoost = smoothstep01(
          clamp((pfSmooth[curGroup] - tk.j * stagger) / 0.34, 0, 1)
        );
      }
      const len = baseW * (0.55 + 0.75 * wave + 0.9 * near) + grpBoost * (tk.long ? 30 : 23);
      tk.el.setAttribute("x2", (818 + len).toFixed(1));
      tk.el.style.opacity = (
        visFactor *
        Math.max(passed * ((tk.long ? 0.62 : 0.38) + 0.38 * near), grpBoost * 0.96)
      ).toFixed(3);
    }

    const dtMs = pfPrevMs ? Math.min(64, nowMs - pfPrevMs) : 16;
    pfPrevMs = nowMs;
    for (let g = 0; g < pfGroups.length; g++) {
      const thresh = [0, 0.3, 0.6];
      const active = panT >= thresh[g];
      const nextActive = g + 1 < pfGroups.length && panT >= thresh[g + 1];
      const show = visFactor > 0.1 && active && !nextActive;
      const step = dtMs / 320;
      pfTarget[g] = clamp(pfTarget[g] + (show ? step : -step), 0, 1);
      const val = smoothstep01(
        clamp(pfTarget[g] + (show && g === 0 ? 180 / 320 : 0), 0, 1)
      );
      pfSmooth[g] = val;
      const shiftY = isPhone ? 0 : clamp((PLATE_GROUP_Y[g] - pY) * 0.18, -56, 56);
      pfGroups[g].style.opacity = val.toFixed(3);
      pfGroups[g].style.transform = `translateY(${(shiftY + (1 - val) * 10).toFixed(1)}px)`;

      const hLines = pfHeadLines[g];
      for (let k = 0; k < hLines.length; k++) {
        const lt = show ? clamp((val - k * 0.055) / 0.72, 0, 1) : 1;
        hLines[k].style.transform = `translateY(${((1 - lt) * 105).toFixed(2)}%)`;
      }
      const chipOp = clamp(val / 0.42, 0, 1);
      const bodyOp = clamp((val - 0.3) / 0.7, 0, 1);
      const [chip, bodyEl] = pfChipBody[g];
      if (chip) {
        chip.style.opacity = chipOp.toFixed(3);
        chip.style.transform = `translateY(${((1 - chipOp) * 8).toFixed(1)}px)`;
      }
      if (bodyEl) {
        bodyEl.style.opacity = bodyOp.toFixed(3);
        bodyEl.style.transform = `translateY(${((1 - bodyOp) * 10).toFixed(1)}px)`;
      }
    }
  };

  const updateTerms = (termsT: number, closeT: number, nowMs: number): number => {
    if (!finEl) return spreadExit;
    const isPhone = window.innerWidth <= 720;
    const scale = window.innerWidth / 1516;
    if (isPhone) {
      finEl.style.setProperty("--join", `${(PHONE_KEY_PLAN.join * 100).toFixed(1)}%`);
    }
    for (const f of finFrames) {
      if (f !== fin1Top && f !== fin1Bot) {
        f.style.transform = isPhone ? "scale(1)" : `scale(${scale.toFixed(5)})`;
      }
    }
    const inkA = clamp((readout.plan - GE_INK) / (1 - GE_INK), 0, 1);
    spreadExit = clamp((closeT - _E_SPREAD) / (1 - _E_SPREAD), 0, 1);
    readout.ink = inkA;

    const rise = clamp(termsT / VE_TIME, 0, 1);
    const fade1 =
      spreadExit > 0.5 ? smoothstep01(clamp((mapTermsTime(termsT) - CE_EXIT) / WE_EXIT, 0, 1)) : 0;
    const groupOp = [
      smoothstep01(clamp(inkA / 0.22, 0, 1)),
      smoothstep01(clamp(rise / 0.02, 0, 1)) * (1 - fade1),
    ];

    if (fin1Top) {
      const e = smoothstep01(clamp(rise / 0.78, 0, 1));
      const t = easeOutCubic(clamp(isPhone ? e : (e - 0.62) / 0.38, 0, 1));
      let s = 1 + ((isPhone ? QE_PHONE : P_SCALE) - 1) * (1 - t);
      if (isPhone) s = Math.round(s * 100) / 100;
      fin1Top.style.transform = isPhone
        ? `translate(0px,${((1 - e) * 520).toFixed(1)}px) scale(${s.toFixed(4)})`
        : `scale(${scale.toFixed(5)}) translate(0px,${((1 - e) * 1190).toFixed(1)}px) scale(${s.toFixed(4)})`;
      if (fin1Bot) {
        const bt = smoothstep01(clamp((e - 0.55) / 0.4, 0, 1));
        fin1Bot.style.transform = isPhone
          ? `translateY(${((1 - bt) * 110).toFixed(1)}px)`
          : `scale(${scale.toFixed(5)}) translateY(${((1 - bt) * 230).toFixed(1)}px)`;
        fin1Bot.style.opacity = bt.toFixed(3);
      }
    }

    const doneInk = inkA >= 0.999 || inkA <= 0.001;
    if (
      inkDisp &&
      inkFunc &&
      Math.abs(inkA - lastInkDisp) > 5e-4 &&
      (doneInk || window.innerWidth > 720 || nowMs - lastInkMs > 33)
    ) {
      lastInkMs = nowMs;
      lastInkDisp = inkA;
      const e = smoothstep01(inkA);
      if (isPhone) {
        for (const el of finSoaks[0] || []) {
          el.style.filter =
            inkA >= 0.35
              ? "none"
              : `blur(${((1 - e) * 3.4).toFixed(2)}px) contrast(${(1 + (1 - e) * 6).toFixed(2)})`;
          el.style.opacity = clamp(inkA * 1.12, 0, 1).toFixed(3);
        }
      } else {
        inkDisp.setAttribute("scale", ((1 - e) * 6).toFixed(2));
        inkFunc.setAttribute(
          "intercept",
          (-7.4 + 8.4 * clamp(inkA * 1.12, 0, 1)).toFixed(3)
        );
        inkFunc.setAttribute("slope", (9 - 5 * e).toFixed(2));
        for (const el of finSoaks[0] || []) {
          el.style.setProperty("--soak", `${((1 - e) * 3.4).toFixed(2)}px`);
          el.style.setProperty("--bite", (1 + (1 - e) * 6).toFixed(2));
          el.style.filter = inkA >= 0.35 ? "none" : "";
        }
      }
    }

    // Wobble paper rules on light spread
    const wobbleStrength =
      (termsLit ? 1 : 0) * (1 - smoothstep01(clamp((spreadExit - 0.35) / 0.2, 0, 1)));
    const wActive = wobbleStrength > 0.01;
    if (wActive !== wobbleOn) {
      wobbleOn = wActive;
      for (const p of wobParents) p.classList.toggle("warp", wActive);
    }
    if (wActive && nowMs - lastWobbleMs > 32) {
      lastWobbleMs = nowMs;
      const tSec = nowMs * 0.001;
      for (const svg of wobSvgs) {
        const parent = svg.parentElement!;
        const rect = parent.getBoundingClientRect();
        const isV = parent.classList.contains("gv");
        const len = Math.max(1, isV ? rect.height : rect.width);
        const amp = wobbleStrength * 7.5;
        let pathStr = "";
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const pos = u * len;
          const off =
            amp *
            (Math.sin(u * 5.2 + tSec * 1.25) * 0.62 +
              Math.sin(u * 11.4 - tSec * 0.87) * 0.38);
          pathStr +=
            (i ? "L" : "M") +
            (isV
              ? `${(24 + off).toFixed(1)},${pos.toFixed(1)}`
              : `${pos.toFixed(1)},${(24 + off).toFixed(1)}`);
        }
        svg.setAttribute(
          "viewBox",
          isV ? `0 0 49 ${len.toFixed(0)}` : `0 0 ${len.toFixed(0)} 49`
        );
        svg.firstElementChild?.setAttribute("d", pathStr);
      }
    }

    const blur1 = isPhone ? Math.round(fade1 * 26) / 2 : fade1 * 13;
    if (finGroups[1]) {
      finGroups[1].style.filter = blur1 > 0.01 ? `blur(${blur1.toFixed(2)}px)` : "";
    }
    if (Math.abs(spreadExit - lastMaskSplit) > 5e-4 && finGroups[0] && finGroups[1]) {
      lastMaskSplit = spreadExit;
      const splitPct = (1.52 - 2.04 * spreadExit) * 100;
      if (isPhone) {
        finGroups[0].style.clipPath =
          spreadExit > 0.001
            ? `inset(0 0 ${clamp(100 - splitPct, 0, 100).toFixed(2)}% 0)`
            : "";
        finGroups[1].style.clipPath =
          spreadExit > 0.001 && spreadExit < 0.999
            ? `inset(${clamp(splitPct, 0, 100).toFixed(2)}% 0 0 0)`
            : "";
      } else {
        const m0 =
          spreadExit > 0.001
            ? `linear-gradient(to top, rgba(0,0,0,0) ${(100 - splitPct - 1.5).toFixed(1)}%, #000 ${(100 - splitPct + 3).toFixed(1)}%)`
            : "";
        const m1 =
          spreadExit > 0.001 && spreadExit < 0.999
            ? `linear-gradient(to top, #000 ${(100 - splitPct - 1.5).toFixed(1)}%, rgba(0,0,0,0) ${(100 - splitPct + 3).toFixed(1)}%)`
            : "";
        finGroups[0].style.webkitMaskImage = finGroups[0].style.maskImage = m0;
        finGroups[1].style.webkitMaskImage = finGroups[1].style.maskImage = m1;
      }
    }

    finEl.style.opacity = Math.max(groupOp[0], groupOp[1]) > 0.001 ? "1" : "0";
    for (let g = 0; g < finGroups.length; g++) {
      const op = groupOp[g];
      finGroups[g].style.opacity = op.toFixed(3);
      const lines = finLines[g];
      for (let k = 0; k < lines.length; k++) {
        const lt = easeOutCubic(clamp((op - k * 0.12) / 0.62, 0, 1));
        lines[k].style.transform = `translateY(${((1 - lt) * 120).toFixed(1)}%)`;
      }
      for (const r of finRest[g]) {
        r.style.opacity = "1";
        r.style.transform = "translateY(0px)";
      }
    }
    return spreadExit;
  };

  const updateSign = (termsT: number, faqOut: number) => {
    if (!signEl) return;
    const b = Math.round(faqOut * 22) / 2;
    signEl.style.filter = b > 0.01 ? `blur(${b.toFixed(1)}px)` : "";
    const u = clamp((termsT - F_SIGN) / (1 - F_SIGN), 0, 1);
    const e = smoothstep01(clamp((u - 0.3) / 0.7, 0, 1));
    const baseS =
      window.innerWidth <= 720 ? JE_SIGN + (1 - JE_SIGN) * e : 1 - (1 - JE_SIGN) * e;
    const sc = Math.round(baseS * (1 + faqOut * 0.06) * 100) / 100;
    signEl.style.transform = `translate(${(ptr.x * 15).toFixed(1)}px,${(
      -e * window.innerHeight * 0.072 +
      ptr.y * 12 -
      faqOut * window.innerHeight * 0.09
    ).toFixed(1)}px) scale(${sc.toFixed(2)})`;
    signEl.style.opacity = (1 - faqOut).toFixed(3);
    if (signA) {
      signA.style.opacity = smoothstep01(clamp(u / 0.22, 0, 1)).toFixed(3);
    }
    const drawT = smoothstep01(clamp((u - 0.2) / 0.62, 0, 1));
    if (signB) {
      signB.style.opacity = drawT.toFixed(3);
      signB.style.clipPath = `inset(0 ${((1 - drawT) * 100).toFixed(1)}% 0 0)`;
    }
  };

  const updateFaq = (faqT: number) => {
    if (!faqEl) return;
    faqEl.style.opacity = faqT > 0.001 ? "1" : "0";
    if (faqT <= 0.001) {
      if (faqHidden) return;
      faqHidden = true;
    } else {
      faqHidden = false;
    }
    const iw = window.innerWidth;
    const ih = window.innerHeight;
    const n = faqCards.length;
    const l = clamp(faqT / 0.85, 0, 1);
    const p = clamp((l - 0.22) / 0.78, 0, 1);
    const stepDeg = 360 / n;
    const rotOffset = -p * (360 - stepDeg);

    let frontIdx = 0;
    let bestCos = -2;
    for (let i = 0; i < n; i++) {
      const deg = (((i * stepDeg + rotOffset) % 360) + 360) % 360;
      const c = Math.cos((deg * Math.PI) / 180);
      if (c > bestCos) {
        bestCos = c;
        frontIdx = i;
      }
    }

    const isPhone = iw <= 720;
    const radius = isPhone ? iw * 0.42 : Math.min(430, iw * 0.3);
    const cardScale = isPhone ? Math.min(1, iw / 560) : 1;

    for (let i = 0; i < n; i++) {
      const card = faqCards[i];
      const enter = smoothstep01(clamp((l - 0.04 - i * 0.05) / 0.22, 0, 1));
      const deg = (((i * stepDeg + rotOffset) % 360) + 360) % 360;
      const rad = (deg * Math.PI) / 180;
      const depth = (Math.cos(rad) + 1) / 2;
      const isFront = i === frontIdx && depth > 0.9 && enter > 0.92;
      if (isFront !== card.classList.contains("on")) {
        card.classList.toggle("on", isFront);
      }
      card.style.left = "50%";
      card.style.top = `${(ih * 0.602).toFixed(0)}px`;
      const sc = Math.round(enter * cardScale * (0.74 + 0.26 * depth ** 1.2) * 100) / 100;
      card.style.transform = `translate(${(-50 + ptr.x * 2.4).toFixed(2)}%,${(-50 + ptr.y * 2).toFixed(2)}%) rotateY(${deg.toFixed(2)}deg) translateZ(${radius}px) rotateY(${(-deg).toFixed(2)}deg) translateY(${(Math.sin(rad) * 26 - (1 - enter) * 34).toFixed(1)}px) scale(${sc.toFixed(2)})`;
      const blurPx = Math.min(2.5, Math.round((1 - depth) * 5) / 2);
      card.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(1)}px)` : "";
      card.style.zIndex = String(Math.round(depth * 100));
      const pEl = card.querySelector<HTMLElement>("p");
      if (pEl) {
        pEl.style.opacity = clamp((depth - 0.65) / 0.25, 0, 1).toFixed(3);
      }
    }
  };

  const updateFaqExit = (faqT: number): number => {
    if (!faqEl) return 0;
    const out = smoothstep01(clamp((faqT - 0.8) / 0.2, 0, 1));
    faqEl.classList.toggle("out", out > 0.001);
    if (out > 0.001) {
      faqEl.style.setProperty("--go", `${Math.round((80 - out * 80) / 2) * 2}%`);
      faqEl.style.filter = `blur(${(Math.round(out * 18) / 2).toFixed(1)}px)`;
      faqEl.style.transform = `translateY(${(-out * window.innerHeight * 0.06).toFixed(1)}px) scale(${(Math.round((1 + out * 0.05) * 100) / 100).toFixed(2)})`;
    } else {
      faqEl.style.filter = "";
      faqEl.style.transform = "";
    }
    return out;
  };

  const updateFlysky = (flyT: number) => {
    if (!flyCanvas || !flyWash) return;
    flyRoad = flyT;
    if (flyT > 1e-4 && !footerWarmup && footVideo) {
      footerWarmup = true;
      footVideo.load();
    }
    if (flyT <= 1e-4) {
      flyCanvas.style.opacity = "0";
      lastFlyIdx = -1;
      lastFlyVer = -1;
      return;
    }
    const idx = Math.min(flySeq.count - 1, Math.round(flyT * (flySeq.count - 1)));
    flySeq.aim(idx);
    if (flySeq.ready && flySeq.version !== lastFlyVer) {
      const im = flySeq.near(idx);
      if (im) {
        draw2DCover(flyCanvas, im);
        lastFlyImg = im;
        lastFlyVer = flySeq.version;
        lastFlyIdx = idx;
      }
    }
    flyCanvas.style.opacity = smoothstep01(clamp((flyT - 0.21) / 0.05, 0, 1)).toFixed(3);
    flyWash.style.opacity = "0";
    const box = flyskyBox();
    flyCanvas.style.width = `${box.dw.toFixed(1)}px`;
    flyCanvas.style.height = `${box.dh.toFixed(1)}px`;
    flyCanvas.style.left = `${box.ox.toFixed(1)}px`;
    flyCanvas.style.top = `${box.oy.toFixed(1)}px`;
  };

  const updateForm = (holdT: number, flyT: number) => {
    if (!cfEl || !cfIn) return;
    if (holdT <= 5e-4 && formExitProg <= 5e-4 && flyT <= FORM_CFG.at) {
      if (flyFormIdle) return;
      flyFormIdle = true;
    } else {
      flyFormIdle = false;
    }

    const n = clamp((flyT - FORM_CFG.at) / FORM_CFG.span, 0, 1);
    const r = smoothstep01(n);
    if (cfLead) {
      const t = clamp((n - FORM_CFG.hold - 0.1) / 0.46, 0, 1);
      const s = t * t * t * (t * (t * 6 - 15) + 10);
      cfLead.style.opacity = s.toFixed(3);
      cfLead.style.transform = `translateY(${((1 - s) * 11).toFixed(1)}px)`;
    }
    cfEl.style.opacity = r > 0.001 || holdT > 0.001 ? "1" : "0";
    const live = holdT > 0.001 || n > 0.995;
    cfEl.classList.toggle("live", live);
    cfEl.inert = !live;
    cfEl.setAttribute("aria-hidden", String(!live));
    cfEl.style.perspective = `${FORM_CFG.persp}px`;

    const iw = window.innerWidth;
    const ih = window.innerHeight;
    const isPhone = iw <= 720;
    const s = isPhone
      ? Math.min((iw * PHONE_FORM_BOX.w) / 496, (ih - 240) / 378) / FORM_CFG.scale
      : Math.min(iw / 1180, ih / 900);
    const px = isPhone ? PHONE_FORM_BOX.x - 210 * s * FORM_CFG.scale : FORM_CFG.px;
    const sc = s * FORM_CFG.scale;
    const py = isPhone ? 60 - ih / 2 + 232 * sc + PHONE_FORM_BOX.y : FORM_CFG.py;
    const p = Math.max(smoothstep01(clamp((holdT - 0.06) / 0.4, 0, 1)), r);
    const ry = (1 - p) * FORM_CFG.ryIn + FORM_CFG.ry + ptr.x * 5.5;
    const rx = (1 - p) * FORM_CFG.rxIn + FORM_CFG.rx - ptr.y * 4;
    const rz = (1 - p) * FORM_CFG.rzIn + FORM_CFG.rz;

    const box = flyskyBox();
    const targetX = box.ox + 0.3715 * box.dw;
    const targetY = box.oy + 0.148 * box.dh;
    const ee = clamp((n - FORM_CFG.hold) / Math.max(0.02, FORM_CFG.run), 0, 1);
    const S = 1 - EASE_CURVES[FORM_CFG.ease](ee);
    const exitPre =
      formExitProg > 5e-4
        ? `translate3d(0,${(-formExitProg * ih * 1.22).toFixed(1)}px,0) scale(${(1 + formExitProg * 0.1).toFixed(4)}) `
        : "";
    const mkTf = (dx: number, dy: number) =>
      `${exitPre}translate(${(px + dx + ptr.x * 16).toFixed(1)}px, ${(py + dy + (1 - p) * 90 + ptr.y * 12).toFixed(1)}px) scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;

    if (!flyIconRef && cfItems[0]) flyIconRef = cfItems[0].querySelector(".ic");
    if (S > 0.002 && flyIconRef) {
      cfIn.style.transform = mkTf(0, 0);
      const ir = flyIconRef.getBoundingClientRect();
      flyOffset = [targetX - (ir.left + ir.width / 2), targetY - (ir.top + ir.height / 2)];
    }
    cfIn.style.transform = mkTf(flyOffset[0] * S, flyOffset[1] * S);

    for (let i = 0; i < cfItems.length; i++) {
      const item = cfItems[i];
      const off = formOffsets[i % formOffsets.length];
      const op = smoothstep01(clamp((r - i * FORM_CFG.stagger) / FORM_CFG.each, 0, 1));
      item.style.opacity = op.toFixed(3);
      const targetZ =
        cfHoverIdx < 0 ? 0 : i === cfHoverIdx ? FORM_CFG.pop : -FORM_CFG.push;
      cfPopZ[i] = (cfPopZ[i] || 0) + (targetZ - (cfPopZ[i] || 0)) * 0.12;
      const dim = i === cfHoverIdx ? 1 : cfHoverIdx < 0 ? 0 : -1;
      const baseZ = (cfItems.length - 1 - i) * 7;
      const tt = clamp((ee - off.d) / Math.max(0.05, off.r), 0, 1);
      const c = 1 - EASE_CURVES[off.e](tt);
      item.style.transform = `translate3d(${(off.ax * c * 90).toFixed(1)}px, ${(off.ay * c * 90).toFixed(1)}px, ${((1 - op) * -180 + baseZ + cfPopZ[i]).toFixed(1)}px) rotateZ(${(off.rz * c).toFixed(2)}deg)`;
      item.style.filter =
        dim < 0 && iw > 720
          ? `brightness(${(1 - 0.1 * (-cfPopZ[i] / Math.max(1, FORM_CFG.push))).toFixed(3)})`
          : "";
      item.style.setProperty("--blur", `${FORM_CFG.blur}px`);
      item.style.setProperty("--fill", String(FORM_CFG.fill));
      item.style.setProperty("--rim", String(FORM_CFG.rim));
      item.style.setProperty("--bev", `${FORM_CFG.bev}px`);
      item.style.setProperty("--bev2", String(FORM_CFG.bev2));
      item.style.setProperty("--spec", String(FORM_CFG.spec));
      item.style.setProperty("--sat", String(FORM_CFG.sat));
      item.style.setProperty("--ins", String(FORM_CFG.ins));
      item.style.setProperty("--insB", `${FORM_CFG.insB}px`);
      item.style.setProperty("--insY", `${FORM_CFG.insY}px`);
    }
  };

  const updateFooterFrame = (e: number) => {
    if (!ftEl || !ftIn) return;
    ftEl.style.opacity = e > 0.001 ? "1" : "0";
    body.classList.toggle("ft-on", e > 0.02);
    if (e < 0.001) return;
    const scale =
      Math.min(window.innerWidth / 1920, window.innerHeight / 1080) *
      (window.innerWidth <= 720 ? PHONE_FOOTER_SCALE : 1);
    ftIn.style.transform = `scale(${scale.toFixed(5)})`;
    for (let i = 0; i < ftRules.length; i++) {
      const k = smoothstep01(clamp((e - i * 0.04) / 0.26, 0, 1));
      ftRules[i].style.transform = ftRules[i].classList.contains("h")
        ? `scaleX(${k.toFixed(3)})`
        : `scaleY(${k.toFixed(3)})`;
    }
    if (ftRect) {
      const rectP = smoothstep01(clamp((e - 0.1) / 0.42, 0, 1));
      ftRect.style.strokeDashoffset = (2884 * (1 - rectP)).toFixed(1);
    }
    for (let i = 0; i < ftFadeEls.length; i++) {
      const op = smoothstep01(clamp((e - 0.14 - i * 0.045) / 0.26, 0, 1));
      ftFadeEls[i].style.opacity = op.toFixed(3);
    }
    for (let i = 0; i < ftTagLines.length; i++) {
      const ln = easeOutCubic(clamp((e - 0.2 - i * 0.075) / 0.34, 0, 1));
      ftTagLines[i].style.transform = `translateY(${((1 - ln) * 120).toFixed(1)}%)`;
    }
  };

  const renderFooterGl = (
    transProgress: number,
    srcImg: HTMLImageElement | HTMLVideoElement | null,
    srcVer = -1
  ): boolean => {
    const fgObj = ensureFooterGl();
    if (!fgObj || !ftxCanvas || !footVideo) return false;
    const p = clamp((transProgress - FOOTER_CFG.at) / FOOTER_CFG.span, 0, 1);
    if (p <= 5e-4) {
      ftxCanvas.style.opacity = "0";
      footerActive = false;
      return false;
    }
    ftxCanvas.style.opacity = "1";
    footerActive = true;
    const { g, loc } = fgObj;
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 720 ? 1.5 : 2);
    const w = Math.round(window.innerWidth * dpr);
    const h = Math.round(window.innerHeight * dpr);
    if (ftxCanvas.width !== w || ftxCanvas.height !== h) {
      ftxCanvas.width = w;
      ftxCanvas.height = h;
    }
    g.viewport(0, 0, ftxCanvas.width, ftxCanvas.height);

    let dirty = false;
    const srcReady =
      srcImg &&
      (srcImg instanceof HTMLVideoElement
        ? srcImg.readyState >= 2 && srcImg.videoWidth > 0
        : srcImg.complete && srcImg.naturalWidth > 0);
    if (
      srcImg &&
      srcReady &&
      (srcImg !== footerImgUploaded || srcVer !== footerImgVersion)
    ) {
      footerImgUploaded = srcImg;
      footerImgVersion = srcVer;
      dirty = true;
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, fgObj.tA);
      if (footerTexAInit) {
        g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, srcImg);
      } else {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, srcImg);
        footerTexAInit = true;
      }
    }
    if (footVideo.readyState >= 2 && footVideo.currentTime !== footerVideoTime) {
      const first = footerVideoTime < 0;
      footerVideoTime = footVideo.currentTime;
      dirty = true;
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D, fgObj.tB);
      if (first) {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, footVideo);
      } else {
        g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, footVideo);
      }
    }
    if (p !== footerLastProg) {
      footerLastProg = p;
      dirty = true;
    }
    if (ftxCanvas.width !== footerW || ftxCanvas.height !== footerH) {
      footerW = ftxCanvas.width;
      footerH = ftxCanvas.height;
      dirty = true;
    }
    if (!dirty) return true;
    g.uniform1f(loc.progress, p);
    g.uniform1f(loc.grade, 1);
    g.uniform1f(loc.time, performance.now() / 1000);
    g.uniform2f(loc.res, ftxCanvas.width, ftxCanvas.height);
    g.drawArrays(g.TRIANGLES, 0, 3);
    return true;
  };

  const updateFooterClose = (e: number) => {
    if (!footVideo || !transCanvas || !ftxCanvas) return;
    if (e <= 5e-4) {
      updateFooterFrame(0);
      transCanvas.style.opacity = "0";
      footVideo.style.opacity = "0";
      ftxCanvas.style.opacity = "0";
      if (footerEntered) {
        footerEntered = false;
        formExitProg = 0;
        if (cfEl) {
          cfEl.style.transform = "";
          cfEl.style.filter = "";
          cfEl.style.opacity = "";
          cfEl.style.zIndex = "";
        }
        if (cfIn) cfIn.style.filter = "";
        if (cfLead) cfLead.style.opacity = "";
      }
      if (footerPlaying) {
        footerPlaying = false;
        footVideo.pause();
      }
      lastTransIdx = -1;
      lastDrawnTransVer = -1;
      return;
    }

    footerPlaying = true;
    if (footVideo.paused && footVideo.readyState >= 2) {
      const p = footVideo.play();
      if (p && p.catch) p.catch(() => undefined);
    }
    const exitT = smoothstep01(clamp(e / 0.34, 0, 1));
    footerEntered = true;
    formExitProg = exitT;
    if (cfEl) {
      cfEl.style.zIndex = "7";
      cfEl.style.transform = "";
      cfEl.style.filter = "";
      cfEl.style.opacity = exitT > 0.99 ? "0" : "1";
    }
    if (cfIn) cfIn.style.filter = exitT > 0.02 ? `blur(${(exitT * 7).toFixed(2)}px)` : "";
    if (cfLead) cfLead.style.opacity = (1 - smoothstep01(clamp(e / 0.28, 0, 1))).toFixed(3);

    const n = clamp(e / FOOTER_CFG.je, 0, 1);
    const idx = Math.min(transSeq.count - 1, Math.round(n * (transSeq.count - 1)));
    transSeq.aim(idx);
    const transImg = transSeq.ready ? transSeq.near(idx) : null;
    const transVer = transImg ? transSeq.version : -1;
    if (transImg) {
      lastTransImg = transImg;
      lastTransIdx = idx;
    }

    const isPhone = window.innerWidth <= 720;
    const baseX = isPhone
      ? 50 +
        (PHONE_FLYSKY.x - 50) *
          clamp((1 - PHONE_FLYSKY.from) / Math.max(0.02, PHONE_FLYSKY.span), 0, 1)
      : FORM_CFG.bgX;
    const pan = smoothstep01(
      clamp(
        (n - (isPhone ? PHONE_TRANS.at : 0.12)) /
          Math.max(0.02, isPhone ? PHONE_TRANS.span : 0.6),
        0,
        1
      )
    );
    const box = flyskyBox(
      baseX + (50 - baseX) * pan,
      FORM_CFG.bgScale + (1 - FORM_CFG.bgScale) * pan
    );
    transCanvas.style.width = `${box.dw.toFixed(1)}px`;
    transCanvas.style.height = `${box.dh.toFixed(1)}px`;
    transCanvas.style.left = `${box.ox.toFixed(1)}px`;
    transCanvas.style.top = `${box.oy.toFixed(1)}px`;

    const fActive = renderFooterGl(n, lastTransIdx >= 0 ? lastTransImg : null, transVer);
    if (!fActive && lastTransImg && transVer !== lastDrawnTransVer) {
      draw2DCover(transCanvas, lastTransImg);
      lastDrawnTransImg = lastTransImg;
      lastDrawnTransVer = transVer;
    }
    transCanvas.style.opacity = lastTransIdx >= 0 && !fActive ? "1" : "0";
    footVideo.style.opacity = !fActive && n >= 1 ? "1" : "0";
    updateFooterFrame(
      smoothstep01(clamp((e - FOOTER_CFG.je * 0.3) / (1 - FOOTER_CFG.je * 0.3), 0, 1))
    );
  };

  // Main animation loop
  const frame = (nowMs: number) => {
    if (destroyed) return;
    rafId = requestAnimationFrame(frame);

    // Boot image fade/scale
    if (!bootHidden) {
      const dt = bootPrevMs ? Math.min(0.1, (nowMs - bootPrevMs) / 1000) : 0.016;
      bootPrevMs = nowMs;
      bootSmooth = Math.min(bufferedRatio, bootSmooth + dt * 1.8);
      const b = smoothstep01(bootSmooth);
      bootImg.style.filter = `blur(${((1 - b) * 26).toFixed(1)}px) saturate(${(0.75 + 0.25 * b).toFixed(3)}) brightness(${(0.88 + 0.12 * b).toFixed(3)})`;
      bootImg.style.transform = `scale(${((reduced ? 1 : 1.06) * (1.06 - 0.06 * b)).toFixed(4)})`;
      if (bootNote && !booted && bootNote.lastElementChild) {
        bootNote.lastElementChild.textContent = `${Math.round(bootSmooth * 100)}%`;
      }
    }

    if (!booted && scrollState.on) {
      scrollState.target = scrollState.current = 0;
    }
    if (scrollState.on) {
      const prev = scrollState.current;
      scrollState.current += (scrollState.target - scrollState.current) * 0.085;
      if (Math.abs(scrollState.target - scrollState.current) < 0.08) {
        scrollState.current = scrollState.target;
      }
      scrollState.velocity = scrollState.current - prev;
      if (scrollState.current !== prev) setScroll(scrollState.current);
    } else {
      scrollState.velocity = window.scrollY - scrollState.current;
      scrollState.target = window.scrollY;
      scrollState.current += (scrollState.target - scrollState.current) * 0.3;
      if (Math.abs(scrollState.target - scrollState.current) < 0.5) {
        scrollState.current = scrollState.target;
      }
    }

    const dtMs = prevFrameMs ? nowMs - prevFrameMs : 16.7;
    prevFrameMs = nowMs;
    if (window.innerWidth <= 720) {
      if (dtMs > 26) {
        slowFrames++;
        fastFrames = 0;
      } else {
        fastFrames++;
        slowFrames = Math.max(0, slowFrames - 1);
      }
      if (slowFrames > 150 && curDpr > 1 && nowMs - lastDprAdjust > 4000) {
        curDpr = Math.max(1, curDpr - 0.25);
        slowFrames = 0;
        lastDprAdjust = nowMs;
      } else if (fastFrames > 900 && curDpr < dprCap && nowMs - lastDprAdjust > 4000) {
        curDpr = Math.min(dprCap, curDpr + 0.25);
        fastFrames = 0;
        lastDprAdjust = nowMs;
      }
    }

    const dpr = Math.min(window.devicePixelRatio || 1, curDpr);
    let uploadBudget = isLowEnd || window.innerWidth <= 720 ? 1 : 2;
    const cw = Math.round(glCanvas.clientWidth * dpr);
    const ch = Math.round(glCanvas.clientHeight * dpr);
    if (glCanvas.width !== cw || glCanvas.height !== ch) {
      glCanvas.width = cw;
      glCanvas.height = ch;
      gl.viewport(0, 0, cw, ch);
    }

    const plateScale = plateImg.naturalWidth
      ? (plateImg.naturalHeight * glCanvas.clientWidth) /
        (plateImg.naturalWidth * glCanvas.clientHeight)
      : 0;
    const isPhone = window.innerWidth <= 720;
    const roadDenom = Math.max(1, stageEl.offsetHeight - window.innerHeight);
    const road = remapForward(clamp(scrollState.current / roadDenom, 0, 1), isPhone);
    activateFeeds(remapForward(clamp(scrollState.target / roadDenom, 0, 1), isPhone));

    ptr.x += (ptr.tx - ptr.x) * 0.055;
    ptr.y += (ptr.ty - ptr.y) * 0.055;

    const heroT = clamp(road / T, 0, 1);
    const panT = clamp((road - T) / E, 0, 1);
    const codaT = clamp((road - T - E) / NE, 0, 1);
    const closeT = clamp((road - T - E - NE) / RE, 0, 1);
    const lt = RE * 0.25;
    const termsT = clamp((road - T - E - NE - RE + lt) / (IE + lt), 0, 1);
    const faqScrollT = clamp((road - (T + E + NE + RE + IE)) / AE, 0, 1);
    const faqProg = easeOutCubic(clamp(faqScrollT / 0.85, 0, 1));

    const ringT = clamp(heroT / D_HERO, 0, 1);
    const reelT = clamp((heroT - D_HERO) / (O_REEL - D_HERO), 0, 1);
    const burnT = clamp((heroT - BURN.at) / BURN.len, 0, 1);
    readout.pan = panT;
    readout.raw = road;

    const ringSmooth = ringT * ringT * (3 - 2 * ringT);
    if (srcVideo.readyState >= 2) {
      if (ringSmooth < 0.999) {
        uploadTex(0, tex.A, srcVideo);
        gl.uniform2f(U.uResA, srcVideo.videoWidth, srcVideo.videoHeight);
        if (srcVideo.paused) tryPlayHero();
        releaseBoot();
        if (bootSmooth > 0.99) hideBoot();
      } else if (!srcVideo.paused) {
        srcVideo.pause();
      }
    }
    if (ringSmooth >= 0.999) hideBoot();

    const reelIdx = Math.round(reelT * (reelSeq.count - 1));
    reelSeq.aim(reelIdx);
    const reelImg = reelSeq.near(reelIdx);
    if (reelImg && reelSeq.version !== lastReelVer) {
      lastReelImg = reelImg;
      lastReelVer = reelSeq.version;
      uploadTex(1, tex.B, reelImg);
      gl.uniform2f(
        U.uResB,
        reelImg instanceof HTMLVideoElement ? reelImg.videoWidth : reelImg.naturalWidth,
        reelImg instanceof HTMLVideoElement ? reelImg.videoHeight : reelImg.naturalHeight
      );
    }

    gl.uniform2f(U.uRes, cw, ch);
    const zoom = reduced ? 1 : 1.06;
    const bridgeBlend = smoothstep01(clamp((reelIdx + 1 - 65) / 8, 0, 1));
    gl.uniform1f(U.uPanPx, (isPhone ? (-20 / 1179) * cw : 0) * bridgeBlend);
    gl.uniform1f(U.uPanY, 0);
    gl.uniform1f(U.uZoom, zoom + (1 - zoom) * bridgeBlend);
    gl.uniform1f(U.uZoomE, 1);
    gl.uniform1f(U.uPanE, 0);
    gl.uniform1f(U.uPanEY, 0);
    gl.uniform3f(U.uPlateFit, 0, 0, 1);
    gl.uniform1f(U.uPanG, 0);

    drawMaskedRules(
      srcVideo,
      ringT,
      nowMs,
      zoom,
      heroReady ? null : { el: bootImg, p: smoothstep01(bootSmooth) }
    );

    gl.uniform1f(U.uT, ringSmooth);
    gl.uniform1f(U.uTime, nowMs / 1000);
    gl.uniform1i(U.uMode, 5);

    const ringOver = clamp((ringSmooth - 0.4) / 0.6, 0, 1);
    gl.uniform1i(U.uMode2, 5);
    const fxProg = clamp((burnT - BURN.fxAt) / Math.max(0.001, BURN.fxLen), 0, 1);
    const fxRing = Math.sin(Math.PI * ringOver);
    const fxBurn = burnT > 0 && burnT < 1 ? Math.sin(Math.PI * fxProg) * BURN.fx : 0;
    gl.uniform1f(U.uT2, Math.max(fxRing, fxBurn));

    gl.uniform1f(U.uBurn, burnT);
    gl.uniform1f(U.uBurnX, BURN.x + BURN.dx / window.innerWidth);
    gl.uniform1f(U.uBurnY, BURN.y + BURN.dy / window.innerHeight);
    gl.uniform2f(U.uBurnAB, BURN.ax, BURN.ay);
    gl.uniform4f(U.uBurnFld, BURN.noise, BURN.grain, BURN.dither, BURN.hash);
    gl.uniform4f(U.uBurnChr, BURN.char, BURN.charW, BURN.glowW, BURN.glowH);
    gl.uniform1f(U.uSplit, TEAR_PUSH.part * smoothstep01(clamp(burnT / TEAR_PUSH.lag, 0, 1)));
    gl.uniform2f(U.uBurnE, BURN.e0, BURN.e1);

    const pushStart =
      BURN.at + RULE_ANIM.over * BURN.len - RULE_ANIM.len * (1 - easeOutCubic(TEAR_PUSH.at));
    const pushNorm = clamp(
      (heroT - pushStart) / Math.max(1e-4, BURN.at + BURN.len - pushStart),
      0,
      1
    );
    const pushCurve = pushNorm * (TEAR_PUSH.lin + (1 - TEAR_PUSH.lin) * pushNorm * pushNorm);
    readout.push = pushCurve;
    gl.uniform1f(U.uReelZ, 1 + TEAR_PUSH.zoom * pushCurve);
    gl.uniform2f(U.uDrift, TEAR_DRIFT.driftX * pushCurve, TEAR_DRIFT.driftY * pushCurve);
    gl.uniform1f(U.uMBlur, TEAR_DRIFT.mblur * pushCurve);
    gl.uniform1f(U.uSpin, TEAR_PUSH.spin * pushCurve);
    gl.uniform1f(
      U.uEdgeBl,
      TEAR_DRIFT.edgeBl *
        smoothstep01(clamp((burnT - TEAR_DRIFT.edgeAt) / Math.max(0.02, 1 - TEAR_DRIFT.edgeAt), 0, 1))
    );
    gl.uniform1f(
      U.uSeam,
      BURN.seam *
        smoothstep01(clamp(burnT / 0.55, 0, 1)) *
        (1 - smoothstep01(clamp((burnT - 0.55) / 0.4, 0, 1)))
    );
    gl.uniform2f(U.uSeamWH, BURN.seamW, BURN.seamH);
    gl.uniform3f(U.uSeamCol, 0.08, 0.08, 0.075);
    gl.uniform1f(U.uSeamSoft, Math.max(0.002, BURN.seamSoft));

    const plateZoomStart = BURN.at + BURN.zoomAt * BURN.len;
    const plateZoomEase = smoothstep01(
      clamp((heroT - plateZoomStart) / Math.max(1e-4, 1 - plateZoomStart), 0, 1)
    );
    gl.uniform1f(
      U.uPlateZ,
      1 + BURN.zoom * (1 - smoothstep01(burnT)) + BURN.zoomPan * plateZoomEase
    );
    gl.uniform1i(U.uShape, BURN.shape);

    const panOffset = plateScale > 0 ? (1 - 1 / plateScale) * (1 - panT) : 0;
    if (plateScale > 0) gl.uniform1f(U.uPan, panOffset);

    if (codaT <= 0.2) updateVerticalPlate(panT, plateScale, panOffset, nowMs, burnT);

    if (codaT > 0 && spreadExit < 0.999) {
      const idx = Math.min(codaSeq.count - 1, Math.round(codaT * (codaSeq.count - 1)));
      codaSeq.aim(idx);
      if (codaSeq.ready) {
        const im = codaSeq.near(idx);
        if (im && codaSeq.version !== lastCodaVer && uploadBudget > 0) {
          uploadBudget--;
          lastCodaImg = im;
          lastCodaVer = codaSeq.version;
          uploadTex(3, tex.E, im);
          gl.uniform2f(
            U.uResE,
            im instanceof HTMLVideoElement ? im.videoWidth : im.naturalWidth,
            im instanceof HTMLVideoElement ? im.videoHeight : im.naturalHeight
          );
        }
      }
    }
    codaVis = codaSeq.ready ? Math.min(1, codaVis + 0.055) : 0;
    gl.uniform1f(U.uCoda, smoothstep01(clamp(codaT / XE_CODA, 0, 1)) * codaVis);
    gl.uniform1f(U.uFlat, smoothstep01(clamp((codaT - SE_FLAT) / (1 - SE_FLAT), 0, 1)));
    readout.coda = codaT;
    readout.end = closeT;

    if (closeT > 0 && road < 0.749) {
      const mapped = mapTermsTime(termsT);
      const idx = Math.max(
        0,
        Math.min(
          treeSeq.count - 1,
          Math.round(mapped * (treeSeq.count - 1)) - Math.round(faqProg * 36)
        )
      );
      treeSeq.aim(idx);
      if (treeSeq.ready) {
        const im = treeSeq.near(idx);
        if (im && treeSeq.version !== lastTreeVer && uploadBudget > 0) {
          uploadBudget--;
          lastTreeImg = im;
          lastTreeVer = treeSeq.version;
          uploadTex(4, tex.G, im);
          gl.uniform2f(
            U.uResG,
            im instanceof HTMLVideoElement ? im.videoWidth : im.naturalWidth,
            im instanceof HTMLVideoElement ? im.videoHeight : im.naturalHeight
          );
        }
      }
    }

    const finExit = updateTerms(termsT, closeT, nowMs);
    termsLit = codaT > 0.44 && finExit < 0.55;

    gl.uniform3f(U.uPaperC, PAPER.r / 255, PAPER.g / 255, PAPER.b / 255);
    gl.uniform4f(U.uRay1, PAPER.speed, PAPER.drift, PAPER.jiggle, PAPER.scale);
    gl.uniform4f(U.uRay2, PAPER.depth, PAPER.breathe, PAPER.rake, PAPER.cycle);
    gl.uniform4f(U.uPap, PAPER.pulp, PAPER.fibre, PAPER.tooth, PAPER.fleck);
    gl.uniform3f(U.uDrag, PAPER.lag, PAPER.lagD, PAPER.smear);

    const planStart = T + E + NE * 0.92;
    const planT = clamp((road - planStart) / FE_PLAN, 0, 1);
    readout.plan = planT;
    if (road > 0.32 && finExit < 0.999) {
      const pNorm = clamp((road - planStart) / (FE_PLAN * PE_PLAN), 0, 1);
      const idx = Math.min(planSeq.count - 1, Math.round(pNorm * (planSeq.count - 1)));
      planSeq.aim(idx);
      if (planSeq.ready) {
        const im = planSeq.near(idx);
        if (im && planSeq.version !== lastPlanVer && uploadBudget > 0) {
          uploadBudget--;
          lastPlanImg = im;
          lastPlanVer = planSeq.version;
          lastFlyTexImg = null;
          lastFlyTexVer = -1;
          uploadTex(5, tex.P, im);
          gl.uniform2f(
            U.uResP,
            im instanceof HTMLVideoElement ? im.videoWidth : im.naturalWidth,
            im instanceof HTMLVideoElement ? im.videoHeight : im.naturalHeight
          );
        }
      }
    }

    gl.uniform4f(
      U.uPlan2,
      lastPlanImg ? smoothstep01(clamp(planT / HE_OPEN, 0, 1)) : 0,
      0,
      0,
      0
    );
    gl.uniform4f(U.uPlan3, PAPER.zoom, PAPER.panX, PAPER.panY, 0);
    gl.uniform4f(
      U.uPlan,
      smoothstep01(clamp((planT - ME_PLAN[0]) / ME_PLAN[1], 0, 1)),
      isPhone ? PHONE_KEY_PLAN.x : PAPER.keyX,
      isPhone ? PHONE_KEY_PLAN.y : PAPER.keyY,
      isPhone ? PHONE_KEY_PLAN.s : PAPER.keyS
    );

    updateFaq(faqScrollT);
    const faqOut = updateFaqExit(faqScrollT);
    const flyT = clamp((road - (T + E + NE + RE + IE + AE)) / OE, 0, 1);
    const flyBlend = smoothstep01(clamp(flyT / 0.24, 0, 1));
    if (flyT > 0 && flyT <= 0.28) {
      const fIdx = Math.min(flySeq.count - 1, Math.round(flyT * (flySeq.count - 1)));
      flySeq.aim(fIdx);
      if (flySeq.ready) {
        const im = flySeq.near(fIdx);
        if (im && flySeq.version !== lastFlyTexVer && (!lastFlyTexImg || uploadBudget > 0)) {
          if (lastFlyTexImg) uploadBudget--;
          lastFlyTexImg = im;
          lastFlyTexVer = flySeq.version;
          lastPlanImg = null;
          lastPlanVer = -1;
          uploadTex(5, tex.P, im);
          gl.uniform2f(
            U.uResP,
            im instanceof HTMLVideoElement ? im.videoWidth : im.naturalWidth,
            im instanceof HTMLVideoElement ? im.videoHeight : im.naturalHeight
          );
        }
      }
    }
    updateFlysky(flyT);
    updateForm(
      clamp((road - (T + E + NE + RE + IE + AE + OE)) / SE, 0, 1),
      flyT
    );
    updateFooterClose(
      clamp((road - (T + E + NE + RE + IE + AE + OE + SE)) / CE, 0, 1)
    );
    updateSign(termsT, faqOut);

    gl.uniform1f(
      U.uEnd,
      lastTreeImg ? (finExit >= 0.94 ? 1 : finExit) : 0
    );
    gl.uniform1f(
      U.uFly,
      flyT > 0 && lastFlyTexImg ? flyBlend : 0
    );
    gl.uniform1f(
      U.uScrim,
      0.14 * smoothstep01(clamp((heroT - 0.26) / 0.08, 0, 1))
    );
    gl.uniform4f(
      U.uEndF,
      CLOSE_BURN.noise,
      CLOSE_BURN.grain,
      CLOSE_BURN.dither,
      CLOSE_BURN.hash
    );
    gl.uniform4f(
      U.uEndC,
      CLOSE_BURN.charW,
      CLOSE_BURN.charBack,
      CLOSE_BURN.char,
      CLOSE_BURN.glowW
    );

    // Mini-explosion at hands-cords -> fingers-touching transition in reel
    const burstT =
      ringSmooth > 0.95 && burnT < 0.05 && codaT <= 0.001
        ? clamp((reelIdx - 66) / 15, 0, 1)
        : 0;
    gl.uniform1f(U.uBurst, burstT);

    // GPU ASCII shader modulation across key sections & transitions
    const asciiRing =
      ringSmooth > 0.02 && ringSmooth < 0.98
        ? Math.sin(Math.PI * ringSmooth) * 0.72
        : 0;
    let asciiBeat =
      heroT >= 0.26 && heroT <= 0.46 && panT <= 0.001
        ? Math.sin(Math.PI * clamp((heroT - 0.26) / 0.2, 0, 1)) * 0.85
        : 0;
    if (burstT > 0.05 && burstT < 0.95) {
      asciiBeat *= 1 - Math.sin(Math.PI * burstT) * 0.7;
    }
    const asciiCoda =
      codaT > 0.01 && codaT < 0.42
        ? Math.sin(Math.PI * clamp((codaT - 0.01) / 0.41, 0, 1)) * 0.92
        : 0;
    const asciiMethod =
      finExit >= 0.88 && faqScrollT < 0.25
        ? smoothstep01(clamp((finExit - 0.88) / 0.12, 0, 1)) *
          (1 - smoothstep01(clamp(faqScrollT / 0.25, 0, 1))) *
          0.82
        : 0;

    let asciiVal = 0;
    let asciiSplitVal = 0;
    if (asciiCoda > 0.01) {
      asciiVal = asciiCoda;
      asciiSplitVal = 0;
    } else if (asciiRing > 0.01) {
      asciiVal = asciiRing;
      asciiSplitVal = 0;
    } else if (asciiMethod > asciiBeat) {
      asciiVal = asciiMethod;
      asciiSplitVal = 1;
    } else if (asciiBeat > 0.01) {
      asciiVal = asciiBeat;
      asciiSplitVal = 1;
    }
    gl.uniform1f(U.uAscii, asciiVal);
    gl.uniform1f(U.uAsciiSplit, asciiSplitVal);

    if (pfEl && codaT > 0) {
      pfEl.style.opacity = (1 - smoothstep01(clamp(codaT / 0.14, 0, 1))).toFixed(3);
    }

    if (flyT <= 0.28) {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    if (!ovActive && (scrollState.current > 6 || nowMs - startClock > 620)) {
      ovActive = true;
      ovEl.classList.add("go");
      introRevealMs = nowMs + 425;
      rulesStartMs = nowMs;
    }

    updateBeatsAndRules(heroT, nowMs);
    updateRail(road);

    if (nowMs - lastProbeMs > 160) {
      lastProbeMs = nowMs;
      if (termsLit) {
        if (!ovEl.classList.contains("on-light")) {
          isLightMode = true;
          ovEl.classList.add("on-light");
        }
      } else {
        const probeTarget =
          burnT > 0.5
            ? plateImg.naturalWidth
              ? plateImg
              : null
            : ringSmooth < 0.5
              ? srcVideo.readyState >= 2
                ? srcVideo
                : null
              : reelImg;
        updateLuminanceTheme(probeTarget);
      }
    }
  };

  rafId = requestAnimationFrame(frame);

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    for (const cleanup of cleanups) cleanup();
    body.classList.remove("nav-open", "ft-on");
    docEl.style.overflow = "";
    srcVideo.pause();
    footVideo?.pause();
    for (const beat of beats) {
      for (const hd of beat.heads) {
        if (hd.i.dataset.rawText !== undefined) {
          hd.i.textContent = hd.i.dataset.rawText;
        }
      }
      for (const el of beat.els) {
        for (const st of el.querySelectorAll<HTMLElement>(".stand")) {
          if (st.dataset.rawText !== undefined) st.textContent = st.dataset.rawText;
        }
      }
    }
  };
}
