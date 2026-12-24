/**
 * Three churches seen from the front, drawn in a box of 400 x 420 with the ground at 400: a Byzantine church with onion
 * domes, a Coptic monastery church with two bell towers and a Gothic cathedral. Each part is a [kind, path]:
 * mass (walls), roof (domes and spires), line (engraving), glass (windows with light) and door.
 */
import type { CrossKind } from './crosses';
export type Part = ['mass' | 'roof' | 'line' | 'glass' | 'door', string];
export interface ChurchDrawing { parts: Part[]; crosses: { x: number; y: number; h: number }[] }

const range = (k: number) => Array.from({ length: k }, (_, i) => i);
const box = (x: number, y: number, w: number, b = 400) => `M${x} ${y}h${w}V${b}h${-w}z`;
const h = (x: number, y: number, w: number) => `M${x} ${y}h${w}`;
/** A window or door with a round head: [y] is the top of the arch, [b] the sill. */
const round = (cx: number, y: number, w: number, b: number) => `M${cx - w / 2} ${b}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${b}z`;
/** The same with a Gothic, pointed head. */
const lancet = (cx: number, y: number, w: number, b: number) => `M${cx - w / 2} ${b}V${y + w}Q${cx - w / 2} ${y + w * 0.35} ${cx} ${y}Q${cx + w / 2} ${y + w * 0.35} ${cx + w / 2} ${y + w}V${b}z`;
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;
const both = (d: (x: number) => string, dx: number) => d(200 - dx) + d(200 + dx);

function byzantine(): ChurchDrawing {
  const onion = (cx: number, y: number, r: number) => `M${cx - r * 0.72} ${y}C${cx - r * 1.5} ${y - r * 0.75} ${cx - r * 1.05} ${y - r * 1.5} ${cx - r * 0.45} ${y - r * 1.95}Q${cx - r * 0.08} ${y - r * 2.25} ${cx} ${y - r * 2.75}Q${cx + r * 0.08} ${y - r * 2.25} ${cx + r * 0.45} ${y - r * 1.95}C${cx + r * 1.05} ${y - r * 1.5} ${cx + r * 1.5} ${y - r * 0.75} ${cx + r * 0.72} ${y}z`;
  const ribs = (cx: number, y: number, r: number) => [-0.62, 0, 0.62].map((k) => `M${cx + r * 0.72 * k} ${y}C${cx + r * 1.5 * k} ${y - r * 0.75} ${cx + r * 1.05 * k} ${y - r * 1.5} ${cx + r * 0.12 * k} ${y - r * 2.15}`).join('');
  const domes = [[200, 166, 42, 52], [122, 206, 27, 36], [278, 206, 27, 36], [66, 246, 21, 28], [334, 246, 21, 28]];
  const parts: Part[] = [];
  // The drums and domes at the back first.
  [3, 4, 1, 2, 0].forEach((i) => {
    const [cx, y, r, drum] = domes[i], w = r * 1.32;
    parts.push(['mass', box(cx - w / 2, y, w, y + drum + 40)], ['roof', onion(cx, y, r)]);
    parts.push(['line', ribs(cx, y, r) + h(cx - w / 2 - 3, y, w + 6) + h(cx - w / 2 - 3, y + 6, w + 6)]);
    const k = i ? 2 : 4;
    parts.push(['glass', range(k).map((j) => round(cx - w / 2 + ((j + 0.5) * w) / k, y + 14, w / k / 2.2, y + drum - 4)).join('')]);
  });
  // The gables: rounded, one per bay, the middle one higher.
  const gable = (cx: number, y: number, w: number) => `M${cx - w / 2} 400V${y}a${w / 2} ${w / 2} 0 0 1 ${w} 0V400z`;
  parts.push(['mass', gable(76, 300, 78) + gable(324, 300, 78)], ['mass', gable(152, 268, 76) + gable(248, 268, 76)], ['mass', gable(200, 252, 92)]);
  parts.push(['line', [[76, 300, 62], [324, 300, 62], [152, 268, 58], [248, 268, 58], [200, 252, 74]].map(([cx, y, w]) => `M${cx - w / 2} ${y + 4}a${w / 2} ${w / 2} 0 0 1 ${w} 0`).join('')]);
  parts.push(['line', [312, 318].map((y) => h(37, y, 77) + h(286, y, 77)).join('') + [290, 296].map((y) => h(114, y, 40) + h(246, y, 40)).join('')]);
  parts.push(['line', range(6).map((i) => h(37, 390 - i * 5, i % 2 ? 77 : 126) + h(286 - (i % 2 ? 0 : 49), 390 - i * 5, i % 2 ? 77 : 126)).join('')]);
  parts.push(['glass', both((x) => round(x, 326, 14, 366), 124) + both((x) => round(x, 304, 12, 350), 63) + circle(76, 290, 9) + circle(324, 290, 9)]);
  // The mosaic above the door, and the porch on two columns.
  parts.push(['glass', circle(200, 247, 19)], ['line', circle(200, 247, 24) + `M200 232v30M190 242h20`]);
  parts.push(['mass', `M154 400V326a46 46 0 0 1 92 0V400z`], ['line', `M159 326a41 41 0 0 1 82 0M154 330h92M159 334v66M164 334v66M236 334v66M241 334v66`]);
  parts.push(['door', round(200, 318, 52, 400)], ['line', round(200, 312, 62, 400) + 'M200 318V400M180 352h12M208 352h12M180 376h12M208 376h12']);
  parts.push(['line', 'M140 400h120M134 396h132']);
  return { parts, crosses: domes.map(([x, y, r], i) => ({ x, y: y - r * 2.75, h: i ? (i < 3 ? 28 : 22) : 42 })) };
}

function coptic(): ChurchDrawing {
  const dome = (cx: number, y: number, r: number) => `M${cx - r} ${y}C${cx - r} ${y - r * 0.9} ${cx - r * 0.45} ${y - r * 1.12} ${cx} ${y - r * 1.3}C${cx + r * 0.45} ${y - r * 1.12} ${cx + r} ${y - r * 0.9} ${cx + r} ${y}z`;
  const ribs = (cx: number, y: number, r: number, ks: number[]) => ks.map((k) => `M${cx + r * k} ${y}C${cx + r * k} ${y - r * 0.9} ${cx + r * 0.45 * k} ${y - r * 1.12} ${cx} ${y - r * 1.3}`).join('');
  const crown = (x: number, y: number, k: number, s: number) => `M${x} ${y}${range(k).map(() => `v${-s}h${s / 2}v${-s / 2}h${s}v${s / 2}h${s / 2}v${s}h${s}`).join('')}V${y + 8}H${x}z`;
  const parts: Part[] = [];
  // The great dome on its drum.
  parts.push(['mass', box(136, 170, 128, 260)], ['roof', dome(200, 170, 62)], ['line', ribs(200, 170, 62, [-0.66, -0.33, 0, 0.33, 0.66]) + h(130, 170, 140) + h(130, 177, 140)]);
  parts.push(['glass', range(7).map((i) => round(146 + i * 18, 186, 9, 214)).join('')]);
  // The nave with its crown.
  parts.push(['mass', box(96, 236, 208)], ['mass', crown(98, 236, 10, 6.7)], ['line', h(96, 244, 208) + h(96, 250, 208) + range(13).map((i) => `M${104 + i * 16} 250l8 8l8-8`).join('')]);
  // Two bell towers.
  [62, 338].forEach((cx) => {
    parts.push(['mass', box(cx - 34, 250, 68)], ['mass', box(cx - 28, 168, 56, 250)], ['mass', box(cx - 20, 116, 40, 168)], ['roof', dome(cx, 116, 20)]);
    parts.push(['line', ribs(cx, 116, 20, [-0.45, 0.45]) + [116, 121].map((y) => h(cx - 23, y, 46)).join('') + [168, 174].map((y) => h(cx - 32, y, 64)).join('') + [250, 256].map((y) => h(cx - 38, y, 76)).join('')]);
    parts.push(['glass', round(cx - 8, 128, 9, 160) + round(cx + 8, 128, 9, 160) + round(cx, 186, 24, 238)], ['line', round(cx, 180, 36, 242) + `M${cx - 5} 206h10l3 14h-16zM${cx} 188v18`]);
    parts.push(['glass', round(cx, 280, 15, 322) + round(cx, 340, 15, 382)], ['line', round(cx, 274, 27, 326) + round(cx, 334, 27, 386) + h(cx - 34, 330, 68)]);
  });
  // The portal: arch within arch in striped stone, a medallion above it.
  parts.push(['mass', `M150 400V304a50 50 0 0 1 100 0V400z`], ['line', `M156 400V304a44 44 0 0 1 88 0V400M164 400V306a36 36 0 0 1 72 0V400`]);
  parts.push(['line', range(9).map((i) => { const a = Math.PI + ((i + 0.5) * Math.PI) / 9, c = (r: number) => `${(200 + Math.cos(a) * r).toFixed(1)} ${(304 + Math.sin(a) * r).toFixed(1)}`; return `M${c(37)}L${c(49)}`; }).join('') + range(5).map((i) => h(150, 318 + i * 17, 14) + h(236, 318 + i * 17, 14)).join('')]);
  parts.push(['door', round(200, 278, 58, 400)], ['line', 'M200 278V400M171 318h58' + range(3).map((i) => `M186 ${328 + i * 24}l7 8l-7 8l-7-8zM214 ${328 + i * 24}l7 8l-7 8l-7-8z`).join('')]);
  parts.push(['glass', both((x) => round(x, 288, 13, 340), 77) + both((x) => circle(x, 272, 6), 77)], ['line', both((x) => round(x, 282, 24, 344), 77) + 'M140 400h120M132 396h136']);
  return { parts, crosses: [{ x: 200, y: 89.4, h: 46 }, { x: 62, y: 90, h: 34 }, { x: 338, y: 90, h: 34 }] };
}

function latin(): ChurchDrawing {
  const spire = (cx: number, y: number, w: number, t: number) => `M${cx - w / 2} ${y}L${cx} ${t}L${cx + w / 2} ${y}z`;
  const pinnacle = (cx: number, y: number, t: number) => box(cx - 4, y - 16, 8, y) + spire(cx, y - 16, 12, t);
  const parts: Part[] = [];
  // The nave and its gable between the towers.
  parts.push(['mass', box(136, 214, 128)], ['roof', 'M134 214L200 128L266 214z'], ['line', 'M146 210L200 140L254 210M134 214h132M134 220h132'], ['glass', circle(200, 186, 9)], ['line', circle(200, 186, 13)]);
  [96, 304].forEach((cx) => {
    parts.push(['roof', spire(cx, 160, 62, 44)], ['line', `M${cx} 48V160M${cx - 15} 160L${cx} 50L${cx + 15} 160` + [136, 112, 88].map((y) => h(cx - (y - 44) * 0.267, y, (y - 44) * 0.534)).join('')]);
    parts.push(['mass', box(cx - 40, 160, 80)], ['roof', pinnacle(cx - 36, 162, 116) + pinnacle(cx + 36, 162, 116)]);
    parts.push(['line', [160, 166, 238, 244, 306, 312].map((y) => h(cx - 44, y, 88)).join('') + `M${cx - 30} 166V400M${cx + 30} 166V400`]);
    parts.push(['glass', lancet(cx - 12, 176, 15, 230) + lancet(cx + 12, 176, 15, 230) + lancet(cx, 254, 26, 300)], ['line', lancet(cx, 170, 54, 234) + lancet(cx, 247, 36, 302) + `M${cx} 262V300`]);
    // Side portals: arch within arch, under a gable.
    parts.push(['mass', spire(cx, 344, 66, 318)], ['door', lancet(cx, 346, 28, 400)], ['line', lancet(cx, 340, 40, 400) + lancet(cx, 334, 52, 400) + `M${cx} 352V400`]);
  });
  // The rose window.
  const at = (i: number, k: number, r: number): [string, string] => { const a = (i / k) * 2 * Math.PI; return [(200 + Math.cos(a) * r).toFixed(1), (260 + Math.sin(a) * r).toFixed(1)]; };
  parts.push(['glass', circle(200, 260, 36)], ['line', circle(200, 260, 41) + circle(200, 260, 36) + circle(200, 260, 9) + range(12).map((i) => `M${at(i, 12, 9).join(' ')}L${at(i, 12, 26).join(' ')}`).join('') + range(12).map((i) => circle(Number(at(i + 0.5, 12, 30)[0]), Number(at(i + 0.5, 12, 30)[1]), 6)).join('')]);
  // The gallery and the main portal.
  parts.push(['line', h(136, 316, 128) + h(136, 322, 128)]);
  parts.push(['mass', spire(200, 350, 92, 306)], ['line', spire(200, 346, 76, 313)]);
  parts.push(['mass', lancet(200, 322, 76, 400)], ['line', lancet(200, 322, 76, 400) + lancet(200, 330, 64, 400)], ['door', lancet(200, 338, 52, 400)], ['line', 'M200 352V400M182 378h12M206 378h12M174 366h52M130 400h140M124 396h152']);
  return { parts, crosses: [{ x: 200, y: 130, h: 30 }, { x: 96, y: 46, h: 30 }, { x: 304, y: 46, h: 30 }] };
}

export const CHURCHES: Record<CrossKind, ChurchDrawing> = { byzantine: byzantine(), coptic: coptic(), latin: latin() };
/** The small cross standing on (x, y), [h] high. */
export const standing = (x: number, y: number, h: number) => `translate(${x - (h * 24) / 60} ${y - (h * 62) / 60}) scale(${h / 60})`;
