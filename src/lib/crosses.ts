/** The crosses of the three Churches as one outline each, so they can be filled, engraved and drawn line by line. */
export type CrossKind = 'latin' | 'byzantine' | 'coptic';
type End = 'flare' | 'trefoil' | 'bud';
interface Arms { up: number; right: number; down: number; left: number }

const n = (x: number) => Math.round(x * 100) / 100;

/**
 * A cross around (cx, cy). Every arm leaves the heart with half width [w], widens in a curve to [f], and closes with a
 * flared tip, a trefoil (three lobes, for the Trinity) or a pointed bud.
 */
export function cross(cx: number, cy: number, arms: Arms, w: number, f: number, end: End): string {
  const dirs: [number, number, number][] = [[0, -1, arms.up], [1, 0, arms.right], [0, 1, arms.down], [-1, 0, arms.left]];
  let d = '';
  dirs.forEach(([ux, uy, len], i) => {
    // (s, t): s to the right hand of the arm, t outwards along it.
    const p = (s: number, t: number) => `${n(cx - uy * s + ux * t)} ${n(cy + ux * s + uy * t)}`;
    const lobe = (r: number, s: number, t: number) => `A${n(r)} ${n(r)} 0 1 1 ${p(s, t)}`;
    const e = end === 'trefoil' ? f * 0.6 : f;
    d += `${i ? 'L' : 'M'}${p(-w, w)}Q${p(-w, len * 0.72)} ${p(-e, len)}`;
    if (end === 'flare') d += `Q${p(0, len - f * 0.45)} ${p(f, len)}`;
    if (end === 'bud') d += `Q${p(-f * 0.75, len + f * 0.35)} ${p(-f * 0.62, len + f * 0.8)}Q${p(-f * 0.45, len + f * 1.7)} ${p(0, len + f * 2.4)}Q${p(f * 0.45, len + f * 1.7)} ${p(f * 0.62, len + f * 0.8)}Q${p(f * 0.75, len + f * 0.35)} ${p(f, len)}`;
    if (end === 'trefoil') d += `${lobe(f * 0.62, -f * 0.55, len + f * 0.95)}${lobe(f * 0.68, f * 0.55, len + f * 0.95)}${lobe(f * 0.62, f * 0.6, len)}`;
    d += `Q${p(w, len * 0.72)} ${p(w, w)}`;
  });
  return `${d}z`;
}

/** A bar with flared ends, centred on (cx, cy), lowered by [drop] from left to right. */
export function bar(cx: number, cy: number, half: number, h: number, f: number, drop = 0): string {
  const y = (x: number) => cy + (drop * (x - cx)) / (2 * half);
  const l = cx - half, r = cx + half, a = cx - half * 0.55, b = cx + half * 0.55;
  return `M${n(l)} ${n(y(l) - f)}Q${n(a)} ${n(y(a) - h)} ${n(cx)} ${n(cy - h)}Q${n(b)} ${n(y(b) - h)} ${n(r)} ${n(y(r) - f)}`
    + `Q${n(r - f * 0.5)} ${n(y(r))} ${n(r)} ${n(y(r) + f)}Q${n(b)} ${n(y(b) + h)} ${n(cx)} ${n(cy + h)}Q${n(a)} ${n(y(a) + h)} ${n(l)} ${n(y(l) + f)}Q${n(l + f * 0.5)} ${n(y(l))} ${n(l)} ${n(y(l) - f)}z`;
}

/** Small crosses in a box of 48 x 64, for beside a line of text. The footrest rises on the viewer's left, to the good thief. */
export const SMALL: Record<CrossKind, string> = {
  latin: cross(24, 22, { up: 19, right: 18, down: 39, left: 18 }, 2.6, 4.4, 'flare'),
  byzantine: cross(24, 24, { up: 22, right: 19, down: 38, left: 19 }, 2.5, 4.2, 'flare') + bar(24, 11.5, 9.5, 1.9, 2.9) + bar(24, 46.5, 12, 2.1, 3.1, 7),
  coptic: cross(24, 32, { up: 14.5, right: 14.5, down: 14.5, left: 14.5 }, 2.6, 5, 'trefoil'),
};
