/* ============================================================================
   The geometry of the pencil line on /story (see StoryPath.tsx).

   Pure functions: boxes in, path data and a scroll schedule out. Nothing
   random: the wobble is a fixed function of distance along the line, so the
   same layout always draws the same line and a resize only moves it.
   ========================================================================== */

export interface Box {
  r: number;
  t: number;
  b: number;
  l: number;
}

export interface Layout {
  /** Width of the overlay (the page). */
  width: number;
  /** The letter's text blocks, in page order. */
  cols: Box[];
  /** Pictures in the letter. */
  pics: Box[];
  /** Small drawings beside the letter (the flower on the portrait, the bee). */
  arts: Box[];
  /** The signature row, the typeset name in it, and the pugs beside it. */
  sign: Box | null;
  name: Box | null;
  pugs: Box | null;
  /** Where the line must lift (a section that is not the letter sits there):
   *  the pen comes off above `from` and goes back on below `to`. */
  lifts: { from: number; to: number }[];
  /** Phone: only the flourish at the signature. */
  short: boolean;
}

type Pt = { y: number; x: number };

/* ── The route ──────────────────────────────────────────────────────────── */

/** A cursive loop: leaves `e` travelling along `d`, swings round to side `n`
 *  and comes back across its own line a little further on, the way a pencil
 *  loops without lifting. */
function loop(e: Pt, d: Pt, n: Pt, R: number, drift = 1.5, stretch = 1.6): Pt[] {
  const out: Pt[] = [];
  const dl = Math.hypot(d.x, d.y) || 1;
  d = { x: d.x / dl, y: d.y / dl };
  const c = { x: e.x + n.x * R, y: e.y + n.y * R };
  const steps = 36;
  for (let i = 1; i <= steps; i++) {
    const f = (i / steps) * (Math.PI * 2 + 0.4);
    const fwd = Math.sin(f) * R * stretch + (drift * R * f) / (Math.PI * 2);
    const side = -Math.cos(f) * R;
    out.push({ x: c.x + n.x * side + d.x * fwd, y: c.y + n.y * side + d.y * fwd });
  }
  return out;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The flourish under the signature: along the ground under the pugs, under
 *  the name, a loop, and a short tail. Travels right to left from `from`. */
function flourish(L: Layout, from: Pt): Pt[] {
  const S = L.sign!;
  const N = L.name ?? { l: S.l, t: S.t, r: S.l + (S.r - S.l) * 0.4, b: S.b };
  const P = L.pugs;
  const gy = S.b + 14;
  const out: Pt[] = [from];
  /* The ground the pugs sit on: a soft rise and fall under them. */
  if (P && P.l > N.r) {
    const pw = P.r - P.l;
    out.push({ x: P.r - pw * 0.25, y: gy + 2 });
    out.push({ x: P.l + pw * 0.5, y: gy + 7 });
    out.push({ x: P.l + pw * 0.12, y: gy + 2 });
  }
  /* Under the name, then the flourish: one long loop below the line, the
     way a signature finishes, and a short tail lifting off. */
  const nw = N.r - N.l;
  const lx = N.l + nw * 0.5;
  const prev = out[out.length - 1];
  if (prev.x > lx + 80) out.push({ x: (prev.x + lx) / 2 + 10, y: gy + 11 });
  const e = { x: lx, y: gy + 6 };
  out.push(e);
  const R = clamp(nw * 0.055, 9, 17);
  out.push(...loop(e, { x: -1, y: 0.12 }, { x: 0, y: 1 }, R, 1.9, 1.45));
  const end = out[out.length - 1];
  out.push({ x: end.x - R * 2.2, y: end.y - R * 0.15 });
  out.push({ x: end.x - R * 3.6, y: end.y - R * 0.75 });
  return out;
}

/** The waypoints of the line, one list per pen-down stretch. */
export function route(L: Layout): Pt[][] {
  if (!L.cols.length && !L.sign) return [];
  const colL = Math.min(...L.cols.map((c) => c.l), L.sign?.l ?? Infinity);
  const colR = Math.max(...L.cols.map((c) => c.r), L.sign?.r ?? -Infinity);
  const top = Math.min(...L.cols.map((c) => c.t), L.sign?.t ?? Infinity);

  if (L.short) {
    if (!L.sign) return [];
    const P = L.pugs;
    const gy = L.sign.b + 16;
    const start = P ? { x: P.r - 2, y: gy - 10 } : { x: colR - 4, y: gy - 4 };
    return [flourish(L, start)];
  }

  const margin = L.width - colR;
  const g = clamp(margin * 0.36, 22, 60);
  const X = colR + g;
  const maxX = L.width - 10;
  const hd = clamp(g * 0.36, 12, 22);
  const R = clamp(g * 0.34, 8, 20);
  const colMid = (colL + colR) / 2;

  /* Drawings that sit in the line's lane; anything else is left alone. */
  const inLane = L.arts.filter((a) => a.l < X + 18 && a.r > X - 18);

  /* Start at the top of the letter, below any drawing that sits there. */
  let y0 = top;
  for (const a of inLane) if (a.t <= y0 + 8 && a.b > y0 - 8) y0 = a.b + 12;

  type Ev = { box: Box; t: number; kind: "art" | "pic-l" | "lift" | "pic-r" };
  const events: Ev[] = [
    ...L.pics.map((p): Ev => {
      const wide = p.r - p.l > (colR - colL) * 0.8;
      return { t: p.t, kind: wide ? "pic-l" : (p.l + p.r) / 2 > colMid ? "pic-r" : "pic-l", box: p };
    }),
    ...inLane.filter((a) => a.t > y0).map((a): Ev => ({ t: a.t, kind: "art", box: a })),
    ...L.lifts.map((k): Ev => ({ t: k.from, kind: "lift", box: { l: X, r: X, t: k.from, b: k.to } })),
  ].sort((a, b) => a.t - b.t);

  const runs: Pt[][] = [];
  /* The first picture on the right is where the pencil goes down: start
     beside it, close in, rather than out in the lane. */
  const first = events.find((e) => e.kind !== "lift");
  const sx = first?.kind === "pic-r" && first.box.t < y0 + 60 ? Math.min(first.box.r + hd + 6, X) : X;
  let run: Pt[] = [{ x: sx + 1, y: y0 }, { x: sx, y: y0 + 14 }];
  const last = () => run[run.length - 1];
  let wave = 0;
  /* A calm meander down the lane to `y`, a few pixels either way. */
  const walk = (y: number, x = X) => {
    const from = last();
    const dist = y - from.y;
    const n = Math.floor(dist / 300);
    for (let i = 1; i <= n; i++) {
      const yy = from.y + (dist * i) / (n + 1);
      wave++;
      run.push({ x: X + (wave % 2 ? 1 : -1) * Math.min(12, g * 0.22) * (0.7 + 0.3 * Math.sin(wave * 2.1)), y: yy });
    }
    if (dist > 12) run.push({ x, y });
  };

  for (const ev of events) {
    const b = ev.box;
    const h = b.b - b.t;
    if (ev.kind === "lift") {
      if (b.t > last().y + 20) walk(b.t - 24);
      const e = last();
      run.push(...loop(e, { x: 0, y: 1 }, { x: 1, y: 0 }, Math.min(R * 0.8, (maxX - e.x) / 2.3), 1));
      runs.push(run);
      run = [{ x: X - 4, y: b.b + 18 }, { x: X, y: b.b + 26 }];
      continue;
    }
    if (b.b < last().y) continue;
    if (ev.kind === "pic-r") {
      const hx = Math.min(b.r + hd, maxX - 2 * R - 4);
      if (b.t - 30 > last().y + 10) walk(b.t - 30);
      run.push({ x: hx + 3, y: Math.max(last().y + 14, b.t + h * 0.18) });
      run.push({ x: hx, y: b.t + h * 0.55 });
      const e = { x: hx + 1, y: b.t + h * 0.86 };
      run.push(e);
      run.push(...loop(e, { x: 0.15, y: 1 }, { x: 1, y: 0 }, Math.min(R, (maxX - e.x) / 2.3)));
      walk(b.b + 40);
    } else if (ev.kind === "pic-l") {
      const m = (b.t + b.b) / 2;
      if (m - 70 > last().y + 10) walk(m - 70);
      const e = { x: X + 2, y: m };
      run.push(e);
      run.push(...loop(e, { x: -0.1, y: 1 }, { x: 1, y: 0 }, Math.min(R * 0.8, (maxX - e.x) / 2.3)));
      walk(m + 80);
    } else {
      /* A drawing in the lane: round its outer side if there is room, else
         its inner side, never through it. */
      const outer = b.r + 24;
      const inner = (b.l + colR) / 2;
      const x = outer < maxX ? outer : inner > colR + 14 ? inner : null;
      if (x === null) continue;
      if (b.t - 36 > last().y + 10) walk(b.t - 36);
      const sgn = x > X ? 1 : -1;
      run.push({ x: (x + X) / 2, y: b.t - 20 });
      run.push({ x: x - sgn * 6, y: b.t + h * 0.1 });
      run.push({ x, y: b.t + h * 0.4 });
      run.push({ x: x - sgn * 2, y: b.t + h * 0.85 });
      run.push({ x: X, y: b.b + 38 });
    }
  }

  if (L.sign) {
    const S = L.sign;
    if (S.t - 40 > last().y + 10) walk(S.t - 40);
    const P = L.pugs;
    const by = Math.max(last().y + 20, S.b - (S.b - S.t) * 0.45);
    run.push({ x: X - 2, y: by });
    /* A wide, easy turn into the ground line: no corner. */
    run.push({ x: X - 8, y: S.b - 18 });
    run.push({ x: X - 30, y: S.b + 8 });
    const corner = { x: Math.min(X - 62, (P?.r ?? colR) + 4), y: S.b + 17 };
    run.push(...flourish(L, corner));
  } else {
    /* No signature: down to the end of the letter, a last loop, and off. */
    walk(Math.max(last().y + 50, Math.max(...L.cols.map((c) => c.b)) - 10));
    const e = last();
    run.push(...loop(e, { x: 0, y: 1 }, { x: 1, y: 0 }, Math.min(R, (maxX - e.x) / 2.3), 1.2));
    const z = last();
    run.push({ x: z.x - 8, y: z.y + 22 });
  }
  runs.push(run);
  return runs.filter((r) => r.length > 1);
}

/* ── From waypoints to a drawn line ─────────────────────────────────────── */

/** Centripetal Catmull-Rom through every waypoint, sampled about every
 *  `step` pixels. Centripetal so a tight loop never overshoots into a cusp. */
function smooth(p: Pt[], step: number): Pt[] {
  if (p.length < 2) return p;
  const pts = [p[0], ...p, p[p.length - 1]];
  const out: Pt[] = [p[0]];
  const tj = (a: Pt, b: Pt) => Math.max(1e-3, Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)));
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    const t1 = tj(p0, p1), t2 = t1 + tj(p1, p2), t3 = t2 + tj(p2, p3);
    const n = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / step));
    for (let k = 1; k <= n; k++) {
      const t = t1 + ((t2 - t1) * k) / n;
      const lerp = (a: Pt, b: Pt, ta: number, tb: number) => {
        const u = (t - ta) / (tb - ta);
        return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
      };
      const a1 = lerp(p0, p1, 0, t1), a2 = lerp(p1, p2, t1, t2), a3 = lerp(p2, p3, t2, t3);
      const b1 = lerp(a1, a2, 0, t2), b2 = lerp(a2, a3, t1, t3);
      out.push(lerp(b1, b2, t1, t2));
    }
  }
  return out;
}

/** Even spacing along the line, so the wobble is a function of distance. */
function resample(p: Pt[], step: number): Pt[] {
  const out: Pt[] = [p[0]];
  let carry = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    let d = step - carry;
    while (d <= seg) {
      out.push({ x: a.x + ((b.x - a.x) * d) / seg, y: a.y + ((b.y - a.y) * d) / seg });
      d += step;
    }
    carry = seg - (d - step);
  }
  out.push(p[p.length - 1]);
  return out;
}

/** The hand: a slow bow, a smaller waver and a faint tremor, all fixed sine
 *  waves of distance along the line (`phase` picks a different hand for the
 *  second, fainter pass of the pencil). */
function wobble(p: Pt[], step: number, phase: number, base: number): Pt[] {
  return p.map((pt, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    const s = i * step;
    const w =
      base +
      0.95 * Math.sin(s / 47 + 1.3 + phase) +
      0.5 * Math.sin(s / 16.5 + 4.1 + phase * 2.3) +
      0.16 * Math.sin(s / 5.3 + phase * 5.1);
    return { x: pt.x + nx * w, y: pt.y + ny * w };
  });
}

const D = (p: Pt[]) => "M" + p.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("L");

export interface Drawn {
  /** One entry per pen-down stretch. */
  runs: { keyframes: string; ghost: string; main: string }[];
}

/**
 * The line and its scroll schedule.
 *
 * The schedule: the reader's eye is taken to sit `eye` of the way down the
 * screen. As it moves down the page the line is drawn to the point level with
 * it, so the pencil keeps pace with the reading. A loop or the flourish (where
 * the line travels sideways or back up) is given a little scroll of its own
 * rather than appearing all at once. The result is written as @keyframes on
 * the overlay's view timeline, so the browser runs it with no script on
 * scroll.
 */
export function draw(
  L: Layout,
  view: { top: number; maxScroll: number; vh: number; height: number },
  name: string,
): Drawn {
  const STEP = 4;
  const runs = route(L).map((r) => resample(smooth(r, 3), STEP));
  if (!runs.length) return { runs: [] };

  /* due: where the reader's eye must have reached for each point to be
     drawn. Going down the page is due as the eye gets level with it. Going
     sideways or back up (a loop, the flourish) costs a fifth of its length
     in extra scroll, so a loop draws over a short stretch instead of all at
     once; the line then catches up with the eye over the next straight run,
     at four fifths of the scroll it travels. */
  const lens: number[][] = [];
  const dues: number[][] = [];
  const y0 = runs[0][0].y;
  const totalLen = runs.reduce((t, r) => t + r.reduce((a, q, i) => (i ? a + Math.hypot(q.x - r[i - 1].x, q.y - r[i - 1].y) : 0), 0), 0);
  const K = L.short ? clamp((view.vh * 0.3) / Math.max(1, totalLen), 0.22, 1.5) : 0.22;
  let maxY = y0;
  let lag = 0;
  for (const r of runs) {
    const L1: number[] = [0];
    const D1: number[] = [];
    for (let i = 0; i < r.length; i++) {
      const dl = i ? Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y) : 0;
      if (i) L1.push(L1[i - 1] + dl);
      const inc = Math.max(0, r[i].y - maxY);
      maxY += inc;
      lag = Math.max(0, lag + K * Math.max(0, dl - inc) - (L.short ? 0 : inc * 0.8));
      D1.push(maxY + lag);
    }
    lens.push(L1);
    dues.push(D1);
  }

  /* The eye sits 64% of the way down the screen. It can only get so far down
     a page that ends: if the line would finish past that, its schedule is
     pressed up to finish there. */
  const eye = 0.64;
  const dueEnd = maxY + lag;
  const eyeMax = view.maxScroll + eye * view.vh - view.top - 12;
  const press = dueEnd > eyeMax ? Math.max(0, eyeMax - y0) / Math.max(1, dueEnd - y0) : 1;
  if (press < 1) for (const D1 of dues) for (let i = 0; i < D1.length; i++) D1[i] = y0 + (D1[i] - y0) * press;

  const N = 400;
  const span = view.height + view.vh;
  return {
    runs: runs.map((r, k) => {
      const L1 = lens[k], U1 = dues[k];
      const total = L1[L1.length - 1] || 1;
      const frames: string[] = [];
      let prev = "";
      let prevPct = "";
      for (let j = 0; j <= N; j++) {
        const p = j / N;
        /* The view timeline's progress p, as the eye's place on the page. */
        const target = p * span - view.vh + eye * view.vh;
        let len: number;
        if (target <= U1[0]) len = 0;
        else if (target >= U1[U1.length - 1]) len = total;
        else {
          let lo = 0, hi = U1.length - 1;
          while (hi - lo > 1) {
            const mid = (lo + hi) >> 1;
            if (U1[mid] < target) lo = mid;
            else hi = mid;
          }
          const f = (target - U1[lo]) / (U1[hi] - U1[lo] || 1);
          len = L1[lo] + (L1[hi] - L1[lo]) * f;
        }
        /* 1001 at nothing drawn: the round cap of an empty dash stays off the page. */
        const v = (1001 - (1001 * len) / total).toFixed(1);
        const pct = `${(p * 100).toFixed(3)}%`;
        /* Only the corners of the schedule: a flat stretch needs its ends. */
        if (v !== prev || j === N) {
          if (prevPct && frames.length && !frames[frames.length - 1].startsWith(prevPct)) frames.push(`${prevPct}{stroke-dashoffset:${prev}}`);
          frames.push(`${pct}{stroke-dashoffset:${v}}`);
        }
        prev = v;
        prevPct = pct;
      }
      const main = wobble(r, STEP, 0, 0);
      const ghost = wobble(r, STEP, 2.2, 0.9);
      return {
        main: D(main),
        ghost: D(ghost),
        keyframes: `@keyframes ${name}-${k}{${frames.join("")}}`,
      };
    }),
  };
}
