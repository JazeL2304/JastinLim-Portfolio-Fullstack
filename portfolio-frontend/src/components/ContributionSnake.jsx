import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, MOTION_OK_QUERY } from '../lib/motion';

// A small snake of orange squares that walks the contribution calendar one cell at a time (never
// diagonally) towards days with contributions and "eats" them: the eaten day dims, then slowly comes back.
// Cell positions are read from the calendar's own <rect>s and measured again on resize. It sits on top of
// the calendar without pointer events, so the day tooltips keep working. Runs only while `trigger` is on
// screen. Below 768px the snake is shorter and slower.
const MAX_LENGTH = 6;
const HEAD = '#FF8A5C';
const BODY = '#FF3300';
const TARGETS_PER_RUN = 8;

const key = (c, r) => `${c},${r}`;

// Grid of the calendar: column and row of every day, with its position relative to `host`.
function measure(host) {
  const base = host.getBoundingClientRect();
  const items = [...host.querySelectorAll('rect[data-date]')].map((el) => {
    const r = el.getBoundingClientRect();
    return { el, x: r.left - base.left, y: r.top - base.top, size: r.width, level: Number(el.dataset.level) || 0 };
  });
  if (!items.length) return null;
  const xs = [...new Set(items.map((i) => Math.round(i.x)))].sort((a, b) => a - b);
  const ys = [...new Set(items.map((i) => Math.round(i.y)))].sort((a, b) => a - b);
  const cells = new Map();
  items.forEach((i) => cells.set(key(xs.indexOf(Math.round(i.x)), ys.indexOf(Math.round(i.y))), i));
  return { cells, xs, ys, size: items[0].size };
}

// From `start`, walk to TARGETS_PER_RUN days with contributions, each one picked among the few nearest,
// moving along one axis and then the other. Returns every cell stepped on and when each meal happens.
function plan(grid, start, recent) {
  const targets = [...grid.cells.entries()].filter(([, cell]) => cell.level > 0).map(([k]) => k.split(',').map(Number));
  const path = [start];
  const meals = [];
  let [c, r] = start;
  for (let n = 0; n < TARGETS_PER_RUN; n += 1) {
    let goal;
    const options = targets
      .filter(([tc, tr]) => (tc !== c || tr !== r) && !recent.has(key(tc, tr)))
      .map((t) => [t, Math.abs(t[0] - c) + Math.abs(t[1] - r)])
      .sort((a, b) => a[1] - b[1])
      .slice(0, 4);
    if (options.length) goal = options[Math.floor(Math.random() * options.length)][0];
    else goal = [Math.floor(Math.random() * grid.xs.length), Math.floor(Math.random() * grid.ys.length)];

    const columnsFirst = Math.random() < 0.5;
    const stepCols = () => { while (c !== goal[0]) { c += Math.sign(goal[0] - c); path.push([c, r]); } };
    const stepRows = () => { while (r !== goal[1]) { r += Math.sign(goal[1] - r); path.push([c, r]); } };
    if (columnsFirst) { stepCols(); stepRows(); } else { stepRows(); stepCols(); }

    if (options.length) {
      meals.push({ step: path.length - 1, at: key(c, r) });
      recent.add(key(c, r));
      if (recent.size > 24) recent.delete(recent.values().next().value);
    }
  }
  return { path, meals };
}

function ContributionSnake({ ready, trigger }) {
  const layerRef = useRef(null);
  const segRefs = useRef([]);

  useEffect(() => {
    const layer = layerRef.current;
    const host = layer?.parentElement;
    if (!ready || !host) return undefined;

    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION_OK_QUERY, small: '(max-width: 767px)' }, (ctx) => {
      if (!ctx.conditions.motion) return undefined;
      const small = ctx.conditions.small;
      const length = small ? 4 : MAX_LENGTH;
      const stepTime = small ? 0.17 : 0.1;
      const segs = segRefs.current.slice(0, length);
      segRefs.current.forEach((el, i) => gsap.set(el, { display: i < length ? 'block' : 'none' }));

      let grid = null;
      let tl = null;
      let active = false;
      let history = [];
      const recent = new Set();
      const eaten = new Set();

      const at = (cell) => ({ x: grid.xs[cell[0]] ?? 0, y: grid.ys[cell[1]] ?? 0 });

      const run = (start) => {
        tl?.kill();
        const { path, meals } = plan(grid, start, recent);
        // Cells behind the head: the end of the last run, or the start cell repeated for a fresh snake.
        const lead = history.length ? history : Array.from({ length: length - 1 }, () => start);
        const full = [...lead, ...path.slice(history.length ? 1 : 0)];
        const offset = full.length - path.length;
        const last = path.length - 1;
        const state = { p: 0 };

        const render = () => {
          segs.forEach((seg, k) => {
            const idx = Math.max(0, offset + state.p - k);
            const i0 = Math.floor(idx);
            const f = idx - i0;
            const a = at(full[i0]);
            const b = at(full[Math.min(i0 + 1, full.length - 1)]);
            gsap.set(seg, { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
          });
        };

        tl = gsap.timeline({
          paused: !active,
          onComplete: () => {
            history = full.slice(-length);
            run(path[last]);
          },
        });
        tl.to(state, { p: last, duration: Math.max(last, 1) * stepTime, ease: 'none', onUpdate: render });
        meals.forEach(({ step, at: cellKey }) => {
          tl.call(() => {
            const cell = grid.cells.get(cellKey);
            if (!cell) return;
            eaten.add(cell.el);
            gsap.timeline()
              .to(cell.el, { opacity: 0.15, duration: 0.12, ease: 'power2.out', overwrite: true })
              .to(cell.el, { opacity: 1, duration: 2.6, ease: 'power1.inOut' }, '+=0.5');
          }, null, step * stepTime);
        });
        render();
      };

      const start = () => {
        grid = measure(host);
        if (!grid) return;
        const size = grid.size;
        segs.forEach((seg, k) => gsap.set(seg, {
          width: size,
          height: size,
          backgroundColor: k === 0 ? HEAD : BODY,
          opacity: 1 - (k / length) * 0.45,
          zIndex: length - k,
        }));
        history = [];
        const first = [Math.floor(Math.random() * grid.xs.length), Math.floor(Math.random() * grid.ys.length)];
        run(first);
      };
      start();

      const st = ScrollTrigger.create({
        trigger: trigger?.current || host,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          active = self.isActive;
          if (active) tl?.play();
          else tl?.pause();
        },
      });
      active = st.isActive;
      if (active) tl?.play();

      // Measure again when the calendar changes size (resize, fonts).
      let timer;
      const ro = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(start, 150);
      });
      ro.observe(host);

      return () => {
        clearTimeout(timer);
        ro.disconnect();
        st.kill();
        tl?.kill();
        eaten.forEach((el) => {
          gsap.killTweensOf(el);
          gsap.set(el, { clearProps: 'opacity' });
        });
      };
    });

    return () => mm.revert();
  }, [ready, trigger]);

  return (
    <div ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {Array.from({ length: MAX_LENGTH }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            segRefs.current[i] = el;
          }}
          className="absolute left-0 top-0 block rounded-[2px]"
          style={{ display: 'none' }}
        />
      ))}
    </div>
  );
}

export default ContributionSnake;
