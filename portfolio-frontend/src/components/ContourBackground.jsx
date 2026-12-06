import { useMemo } from 'react';

// Topographic contour lines behind the pinned About sentences: two centres with seven wobbly loops each.
// Decorative only. AboutIntro moves it: [data-contour] turns and drifts during the pin, [data-contour-lines]
// runs its dash offset, [data-contour-parallax] follows the cursor.
const CENTERS = [
  [380, 330],
  [860, 520],
];
const LOOPS = 7;
const POINTS = 64;

// Closed, smooth path through the points (Catmull-Rom turned into cubic Béziers).
function smoothClosed(pts) {
  const n = pts.length;
  const at = (i) => pts[(i + n) % n];
  const f = (v) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

function contourPaths() {
  const paths = [];
  CENTERS.forEach(([cx, cy], ci) => {
    for (let k = 1; k <= LOOPS; k += 1) {
      const r = 40 + k * 46;
      const pts = Array.from({ length: POINTS }, (_, i) => {
        const t = (i / POINTS) * Math.PI * 2;
        const w = 1 + 0.16 * Math.sin(3 * t + 0.7 * k + ci) + 0.08 * Math.cos(5 * t - k);
        return [cx + Math.cos(t) * r * w * 1.25, cy + Math.sin(t) * r * w * 0.85];
      });
      paths.push(smoothClosed(pts));
    }
  });
  return paths;
}

function ContourBackground() {
  const paths = useMemo(contourPaths, []);
  return (
    <div data-contour-parallax aria-hidden="true" className="pointer-events-none absolute z-0" style={{ inset: '-10%' }}>
      <svg data-contour viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="block h-full w-full">
        <g
          data-contour-lines
          fill="none"
          stroke="#000"
          strokeOpacity="0.13"
          strokeWidth="1.2"
          strokeDasharray="220 12"
          strokeLinecap="round"
        >
          {paths.map((d) => (
            <path key={d} d={d} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>
    </div>
  );
}

export default ContourBackground;
