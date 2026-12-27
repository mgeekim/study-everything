// 주제의 내용을 드러내는 작은 모형. 바닥 중심이 원점이고, 반지름 34와 높이 60 안에 그린다.
// tone은 받침과 어울리는 주된 색이다. 움직이는 부분은 move()로 감싸고, 움직임은 MOVES에 적는다.
import { box, crate, cylinder, g, iso, onFace, person, put, svg } from './iso.js';

const paint = (tone, d) => svg('path', { class: `paint ${tone}`, d });
const icon = (d) => svg('path', { class: 'icon', d });
const shade = (rx, ry = rx / 2) => svg('ellipse', { class: 'shadow', cy: 6, rx, ry });
const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const ring = (x, y, r) => `M${x + r} ${y}a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0z`;
const move = (kind, phase, ...children) => svg('g', { 'data-move': kind, 'data-phase': phase }, ...children);
const at = (x, y, ...children) => svg('g', { transform: `translate(${x} ${y})` }, ...children);
const right = (x, y, z, ...children) => svg('g', { transform: `matrix(.866 -.5 0 1 ${iso(x, y, z)})` }, ...children); // 오른쪽 앞면
const over = (x, y, z, ...children) => svg('g', { transform: `matrix(.866 .5 -.866 .5 ${iso(x, y, z)})` }, ...children); // 윗면
const lamp = (x, y, phase, tone = 'green') => move('blink', phase, paint(tone, ring(x, y, 3)));

// 시각 t에 움직이는 부분의 모습. 부분의 원점이 회전의 중심이다.
export const MOVES = {
  turn: (t) => [`rotate(${(t * 40) % 360})`],
  back: (t) => [`rotate(${(-t * 40) % 360})`],
  sway: (t, k) => [`rotate(${7 * Math.sin(t * 1.8 + k)})`],
  bob: (t, k) => [`translate(0 ${2.5 * Math.sin(t * 1.6 + k)})`],
  blink: (t, k) => ['', Math.sin(t * 3 + k * 1.7) > -0.3 ? 1 : 0.25],
  belt: (t, k) => {
    const way = (t / 5 + k / 3) % 1;
    return [`translate(${iso(0, 28 - 56 * way)})`, Math.min(1, way * 8, (1 - way) * 8)];
  },
};

function toothed(r, teeth) {
  const step = Math.PI / teeth;
  return Array.from({ length: teeth * 2 }, (_, i) => {
    const [k, a] = [i % 2 ? r * 0.76 : r, i * step];
    return [a - step * 0.3, a + step * 0.3].map((q) => `${(k * Math.cos(q)).toFixed(1)} ${(k * Math.sin(q)).toFixed(1)}`).join('L');
  }).reduce((d, p, i) => `${d}${i ? 'L' : 'M'}${p}`, '') + 'z';
}
// 눕힌 톱니바퀴. 얇은 판을 겹쳐 두께를 만든다.
const gear = (tone, x, y, z, r, kind) => g('', ...[0, 3, 6, 9].map((h) => over(x, y, z + h, move(kind, 0, paint(tone, toothed(r, 8)), ...(h === 9 ? [paint('white', ring(0, 0, r * 0.3))] : [])))));

// 세운 전화기. 화면에 적는 그림만 다르다.
const PHONE = {
  note: 'M-6 9V-9L8-12V6M-6 9a4 3 0 1 1-1-2M8 6a4 3 0 1 1-1-2',
  chat: 'M-11-10h22v14h-12l-6 7v-7h-4zM-6-5h12M-6 0h7',
  call: 'M-9-9q0 18 18 18l1-6-6-3-3 3q-4-2-6-6l3-3-3-6z',
  list: 'M-10-13h5v5h-5zM0-10h10M-10-3h5v5h-5zM0 0h10M-10 7h5v5h-5zM0 10h10',
  grid: 'M-10-14h7v7h-7zM3-14h7v7h-7zM-10-3h7v7h-7zM3-3h7v7h-7zM-10 8h7v7h-7zM3 8h7v7h-7z',
  book: 'M0-9q-6-5-11-2v18q5-3 11 2q6-5 11-2v-18q-5-3-11 2zM0-9v18',
  cart: 'M-13-10h5l4 13h11l4-9h-17M-2 9a2 2 0 1 1-1-1M8 9a2 2 0 1 1-1-1',
  heart: 'M0 11L-10 0q-4-7 2-10q5-2 8 4q3-6 8-4q6 3 2 10z',
  sound: 'M-11-4h5l7-7v22l-7-7h-5zM6-5q4 5 0 10M10-9q7 9 0 18',
};
const phone = (kind) => (tone) => [box(tone, 21, 5, 58, 6), onFace(-21, 5, 58, paint('white', rect(4, 6, 34, 44)), at(21, 28, icon(PHONE[kind])))];
const slab = (tone, w, h, ...children) => [box(tone, w, 5, h, 5), onFace(-w, 5, h, ...children)];
const stripes = (w, n) => Array.from({ length: n }, (_, i) => paint(i % 2 ? 'white' : 'red', rect((i * w) / n, 0, w / n, 13)));

export const SHAPES = {
  // 컴퓨터와 부품
  rack: (tone) => [box(tone, 25, 25, 58, 6),
    onFace(-25, 25, 58, ...[0, 1, 2].flatMap((i) => [paint('white', rect(6, 9 + i * 16, 38, 10)), lamp(37, 14 + i * 16, i), icon(`M11 ${14 + i * 16}h14`)])),
    right(25, 25, 58, icon([14, 22, 30, 38].map((y) => `M12 ${y}h26`).join('')))],
  browser: (tone) => slab(tone, 34, 56, paint('white', rect(5, 14, 58, 36)), ...['red', 'gold', 'green'].map((c, i) => paint(c, ring(10 + i * 8, 8, 2.6))), icon('M12 23h26M12 32h42M12 41h34')),
  terminal: (tone) => slab(tone, 34, 56, paint('dark', rect(5, 7, 58, 42)), svg('path', { class: 'glow', d: 'M12 17l8 7-8 7M12 40h18' }), move('blink', 0, svg('path', { class: 'glow', d: 'M26 31h10' }))),
  tv: (tone) => [icon(`M${iso(-22, 0)}L${iso(-10, 0, 14)}M${iso(22, 0)}L${iso(10, 0, 14)}`), put(0, 0, 12, g('', ...slab(tone, 36, 44, paint('white', rect(5, 5, 62, 34)), paint('red', 'M29 12L46 22L29 32z'))))],
  chip: (tone) => [box('sand', 33, 33, 9, 5), icon([-18, 0, 18].map((k) => `M${iso(k, 25, 9)}L${iso(k, 32, 9)}M${iso(25, k, 9)}L${iso(32, k, 9)}M${iso(k, -25, 9)}L${iso(k, -32, 9)}M${iso(-25, k, 9)}L${iso(-32, k, 9)}`).join('')), put(0, 0, 9, box(tone, 24, 24, 16, 4)), over(0, 0, 25, move('blink', 0, paint('gold', rect(-11, -11, 22, 22))))],
  stick: (tone) => slab(tone, 36, 44, ...[0, 1, 2, 3].map((i) => paint('dark', rect(6 + i * 16, 8, 11, 18))), paint('gold', rect(5, 34, 62, 7)), icon([13, 21, 29, 37, 45, 53, 61].map((x) => `M${x} 34v7`).join(''))),
  platter: (tone) => [box(tone, 34, 34, 14, 7), put(0, 0, 14, cylinder('paper', 25, 6)), over(0, 0, 20, move('turn', 0, icon('M9 0h11M-9 0h-11M0 9v11'), paint('gold', ring(0, 0, 6)))), icon(`M${iso(28, 28, 18)}L${iso(8, 12, 22)}`)],
  connector: (tone) => [box(tone, 30, 16, 34, 5), onFace(-30, 16, 34, paint('dark', rect(8, 8, 44, 18)), ...[0, 1, 2, 3, 4].map((i) => paint('gold', rect(12 + i * 8, 12, 4, 10)))), svg('path', { class: 'icon antenna', d: `M${iso(0, -14, 34)}q0-22 26-16` })],
  plug: (tone) => [box(tone, 25, 22, 30, 7), ...[-11, 11].map((x) => put(x, 0, 30, box('paper', 4, 4, 18, 2))), onFace(-25, 22, 30, paint('white', ring(25, 15, 9)), icon('M21 12v6M29 12v6'))],
  power: (tone) => [box('sand', 32, 32, 12, 8), put(0, 0, 12, cylinder(tone, 24, 13)), over(0, 0, 25, move('blink', 0, icon('M-8-10a13 13 0 1 0 16 0M0-16v14')))],
  cog: (tone) => [box('sand', 32, 32, 14, 6), gear(tone, -8, -8, 16, 22, 'turn'), gear('paper', 18, 18, 16, 14, 'back')],
  console: (tone) => [put(0, -18, 0, g('', ...slab(tone, 32, 50, paint('dark', rect(6, 6, 52, 25)), svg('path', { class: 'glow', d: 'M10 24l9-9 8 6 9-10 8 9 9-5' })))), put(0, 12, 0, box('sand', 32, 18, 16, 5)), over(0, 12, 16, icon('M-24-8v16M-14-8v16'), paint('red', ring(-24, -3, 4)), paint('gold', ring(-14, 4, 4))), over(0, 12, 16, lamp(4, 0, 0), lamp(14, 0, 2, 'gold'), lamp(24, 0, 4, 'red'))],
  robot: (tone) => [box(tone, 20, 15, 26, 7), put(0, 0, 28, box('paper', 18, 14, 22, 7)), onFace(-18, 14, 50, move('blink', 2, paint('dark', ring(11, 9, 3.4) + ring(25, 9, 3.4))), icon('M12 17h12')), onFace(-20, 15, 26, paint('white', rect(10, 7, 20, 11))), svg('path', { class: 'icon antenna', d: `M${iso(0, 0, 50)}v-9` }), at(0, -61, move('blink', 0, paint('red', ring(0, 0, 4))))],
  // 길과 문
  gate: (tone) => [put(0, 0, 0, box('sand', 34, 14, 6, 3)), put(-25, 0, 6, box(tone, 8, 9, 34, 3)), put(25, 0, 6, box(tone, 8, 9, 34, 3)), put(0, 0, 40, box(tone, 35, 11, 13, 4)), onFace(-35, 11, 53, lamp(35, 7, 0))],
  wall: (tone) => [box(tone, 35, 9, 50, 3), onFace(-35, 9, 50, icon('M0 12.5h70M0 25h70M0 37.5h70M23 0v12.5M47 0v12.5M12 12.5v12.5M35 12.5v12.5M58 12.5v12.5M23 25v12.5M47 25v12.5M12 37.5v12.5M35 37.5v12.5M58 37.5v12.5'))],
  sign: (tone) => [shade(16), paint('sand', rect(-3, -60, 6, 62)), at(0, 0, paint(tone, 'M-24-58h42l9 8-9 8h-42z'), paint('white', 'M24-36h-42l-9 8 9 8h42z')), icon('M-16-50h26M-10-28h24')],
  scale: (tone) => [box('sand', 18, 18, 8, 5), paint(tone, 'M-3-56h6v52h-6z'), at(0, -54, move('sway', 0, paint('white', 'M-34 0l-9 24h18zM34 0l-9 24h18z'), paint(tone, rect(-36, -2.5, 72, 5)), paint(tone, 'M-45 24h22q-3 9-11 9t-11-9z'), paint(tone, 'M23 24h22q-3 9-11 9t-11-9z'), paint('gold', ring(0, 0, 5))))],
  funnel: (tone) => [shade(14), paint(tone, 'M-36-52L-7-20V-2L7 4V-20L36-52A36 11 0 0 1-36-52z'), svg('ellipse', { class: 'paint white', cy: -52, rx: 36, ry: 11 }), icon('M-22-56l18 9M-8-60l22 12M22-57l-20 10M8-61l-24 12')],
  cloud: (tone) => [shade(36, 10), move('bob', 0, ...[0, -6].map((y) => at(0, y, paint(y ? 'white' : tone, 'M-28-12a15 15 0 0 1 1-29a21 21 0 0 1 40-4a16 16 0 0 1 14 33z'))))],
  belt: (tone) => [box('sand', 19, 34, 16, 6), icon([-20, 0, 20].map((y) => `M${iso(-19, y, 16)}L${iso(19, y, 16)}`).join('')), ...[0, 1, 2].map((i) => put(0, 0, 16, move('belt', i, box(tone, 10, 7, 15, 3))))],
  truck: (tone) => [put(0, -10, 6, box(tone, 18, 23, 34, 4)), put(0, 24, 6, box('paper', 17, 10, 22, 4)), onFace(-17, 34, 28, paint('blue', rect(5, 4, 24, 9))), ...[-20, 20].map((y) => right(18, y, 6, paint('dark', ring(0, 1, 7)), paint('white', ring(0, 1, 2.5))))],
  ship: (tone) => [move('bob', 0, box(tone, 34, 18, 16, 8), put(-22, 0, 16, box('paper', 8, 12, 28, 3)), put(0, 0, 16, crate('blue', 11, 13, 15)), put(24, 0, 16, crate('red', 10, 13, 15)), put(0, 0, 31, crate('green', 11, 13, 14)))],
  helm: (tone) => [box('sand', 22, 10, 8, 4), at(0, -36, move('turn', 0, ...Array.from({ length: 8 }, (_, i) => paint(tone, ring(27 * Math.cos((i * Math.PI) / 4), 27 * Math.sin((i * Math.PI) / 4), 3.4))), paint('white', ring(0, 0, 22)), icon('M-15 0h30M0-15v30M-11-11l22 22M11-11l-22 22'), svg('path', { class: `paint ${tone}`, 'fill-rule': 'evenodd', d: ring(0, 0, 22) + ring(0, 0, 14) }), paint('white', ring(0, 0, 6))))],
  // 보관과 정리
  cabinet: (tone) => [box(tone, 25, 22, 58, 4), onFace(-25, 22, 58, ...[0, 1, 2].flatMap((i) => [paint('white', rect(5, 5 + i * 18, 40, 13)), icon(`M20 ${12 + i * 18}h10`)]))],
  directory: (tone) => [box(tone, 26, 10, 54, 4), onFace(-26, 10, 54, paint('white', rect(8, 8, 36, 14)), icon('M13 15h20M10 32h30M10 40h22')), right(26, 10, 54, ...['red', 'gold', 'blue', 'green'].map((c, i) => paint(c, rect(8, 6 + i * 12, 9, 9))))],
  books: (tone) => [['sand', 32, 26, 14, 0], [tone, 28, 24, 13, 14], ['gold', 30, 22, 13, 27]].map(([c, a, b, h, z]) => put(0, 0, z, g('', box(c, a, b, h, 3), right(a, b, h, paint('white', rect(4, 3, b * 2 - 6, h - 6)))))),
  papers: () => [put(-12, -14, 0, box('paper', 24, 3, 54, 4)), put(-2, -2, 0, box('paper', 24, 3, 50, 4)), put(8, 10, 0, g('', box('paper', 24, 3, 46, 4), onFace(-24, 3, 46, icon('M8 11h30M8 20h32M8 29h22'))))],
  carton: (tone) => [box(tone, 27, 27, 30, 3), paint('dark', `M${iso(-24, -24, 30)}L${iso(24, -24, 30)}L${iso(24, 24, 30)}L${iso(-24, 24, 30)}z`), paint(tone, `M${iso(-27, 27, 30)}L${iso(27, 27, 30)}l-12 18l${-54 * 0.866} -27z`), paint(tone, `M${iso(27, -27, 30)}L${iso(27, 27, 30)}l14 16l${54 * 0.866} -27z`)],
  safe: (tone) => [box(tone, 27, 24, 56, 5), onFace(-27, 24, 56, paint('white', rect(6, 7, 42, 41)), at(27, 27, paint(tone, ring(0, 0, 12)), move('turn', 0, icon('M-8 0h16M0-8v16'))), icon('M44 18v18'))],
  lock: (tone) => [svg('path', { class: 'shackle', d: 'M-14-34v-12a14 14 0 0 1 28 0v16' }), box(tone, 24, 11, 32, 6), onFace(-24, 11, 32, paint('dark', ring(24, 13, 4.5) + 'M22 15h4l2 10h-8z'))],
  bin: (tone) => [cylinder(tone, 22, 44), icon('M-14-24l3 38M0-20v40M14-24l-3 38')],
  layers: (tone) => ['sand', tone, 'white'].map((c, i) => over(0, 0, 8 + i * 18, move('blink', -9, paint(c, 'M-26-32h52q6 0 6 6v52q0 6-6 6h-52q-6 0-6-6v-52q0-6 6-6z')), ...(i === 2 ? [icon('M-20-18h26M-20-4h38M-20 10h30')] : []))),
  // 건물과 사람
  building: (tone) => [box(tone, 25, 22, 48, 3), put(0, 0, 48, box('sand', 27, 24, 5, 3)), onFace(-25, 22, 48, ...[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => move('blink', r * 2 + c * 5, paint('gold', rect(6 + c * 14, 6 + r * 13, 9, 8)))))), right(25, 22, 48, paint('white', rect(8, 6, 9, 8) + rect(26, 6, 9, 8) + rect(8, 19, 9, 8) + rect(26, 19, 9, 8)))],
  bank: (tone) => [box('sand', 34, 22, 7, 3), put(0, -4, 7, box(tone, 27, 13, 28, 2)), ...[-25, -8, 9, 26].map((x) => put(x, 16, 7, cylinder('paper', 3.4, 27))), put(0, 0, 35, box('sand', 34, 22, 6, 3)), onFace(-34, 22, 41, paint(tone, 'M0 0L34-19L68 0z'), paint('gold', ring(34, -7, 4)))],
  store: (tone) => [box('sand', 32, 24, 42, 4), onFace(-32, 24, 42, paint('blue', rect(8, 17, 24, 17)), paint(tone, rect(40, 15, 16, 27))), right(32, 24, 42, paint('white', rect(10, 17, 28, 14))), onFace(-34, 30, 46, ...stripes(68, 6)), right(34, 30, 46, ...stripes(54, 4))],
  clerk: (tone) => [person('blue', -2, -12), put(0, 12, 0, g('', box(tone, 33, 13, 26, 5), onFace(-33, 13, 26, paint('white', rect(8, 7, 26, 11)), icon('M13 12h16')))), at(...iso(18, 10, 26), paint('gold', 'M-7 0a7 7 0 0 1 14 0z'))],
  hooded: () => [person('red', 0, 0), paint('dark', 'M-9-51a9 9 0 0 1 18 0l2 7q-11-4-22 0z')],
  // 화면과 사진
  ...Object.fromEntries(Object.keys(PHONE).map((kind) => [`${kind}Phone`, phone(kind)])),
  camera: (tone) => [put(-12, 0, 38, box('sand', 9, 8, 9, 3)), box(tone, 33, 13, 40, 7), onFace(-33, 13, 40, paint('dark', ring(35, 20, 15)), paint('white', ring(35, 20, 10)), paint('blue', ring(35, 20, 6)), lamp(9, 9, 0, 'gold'))],
  frame: (tone) => slab(tone, 33, 52, paint('white', rect(5, 5, 56, 42)), paint('sky', rect(9, 9, 48, 34)), paint('gold', ring(20, 18, 5)), paint('green', 'M9 43L26 26L36 36L45 24L57 38V43z')),
  map: (tone) => [over(0, 0, 4, paint('white', rect(-33, -33, 66, 66)), icon('M-11-33v66M11-33v66M-33 8q20-20 30 0t36-8')), move('bob', 0, paint(tone, 'M0-6C-14-24-16-30-16-37a16 16 0 0 1 32 0C16-30 14-24 0-6z'), paint('white', ring(0, -37, 6)))],
  reels: (tone) => [box(tone, 34, 11, 26, 5), onFace(-34, 11, 26, paint('white', rect(8, 8, 24, 10)), lamp(56, 12, 0, 'red')), ...[-17, 17].map((x) => onFace(x, 4, 41, move('turn', 0, svg('path', { class: 'paint white', 'fill-rule': 'evenodd', d: ring(0, 0, 15) }), paint('dark', ring(0, -8, 3.4) + ring(7, 4, 3.4) + ring(-7, 4, 3.4)))))],
  // 도구
  clock: (tone) => [box('sand', 22, 12, 7, 4), onFace(3, -3, 34, paint('sand', ring(0, 0, 26))), onFace(0, 3, 34, paint(tone, ring(0, 0, 26)), paint('white', ring(0, 0, 20)), icon('M0-17v4M0 17v-4M-17 0h4M17 0h-4'), move('turn', 0, icon('M0 0V-13')), icon('M0 0h8'))],
  bell: (tone) => [shade(22), at(0, -50, move('sway', 0, paint('gold', ring(0, 44, 5)), paint(tone, 'M-24 40q6-6 6-20a18 20 0 0 1 36 0q0 14 6 20z'), paint('gold', ring(0, -2, 3.4))))],
  braces: (tone) => slab(tone, 34, 52, paint('white', rect(5, 5, 58, 42)), icon('M25 12q-7 0-7 7t-6 7q6 0 6 7t7 7M43 12q7 0 7 7t6 7q-6 0-6 7t-7 7M30 26h.1M34 26h.1M38 26h.1')),
  classcard: (tone) => slab(tone, 30, 56, paint('white', rect(4, 16, 52, 36)), icon('M12 9h30M10 25h24M10 33h34M4 40h52M10 46h20')),
  calculator: (tone) => slab(tone, 24, 58, paint('white', rect(6, 6, 36, 12)), ...[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => paint(c === 2 ? 'gold' : 'white', rect(6 + c * 13, 24 + r * 10, 9, 7))))),
  lens: (tone) => [shade(22, 9), at(-4, -34, move('sway', 0, paint(tone, 'M11 18l7-6 16 20-7 6z'), paint(tone, ring(0, 0, 23)), paint('white', ring(0, 0, 17)), icon('M-9-5a11 11 0 0 1 9-7')))],
  egg: (tone) => [box('sand', 22, 22, 8, 7), move('sway', 0, paint(tone, 'M0-62C16-62 24-38 24-26A24 21 0 0 1-24-26C-24-38-16-62 0-62z'), icon('M-23-32l9 6 8-8 8 8 8-8 8 8 5-5'), paint('white', 'M-9-51q-7 7-7 12q5-3 7-12z'))],
  // 카페
  cup: (tone) => [shade(18), paint('white', 'M-19-48L-13 2A13 6 0 0 0 13 2L19-48z'), paint(tone, 'M-17.4-34L-14.6-10A14.6 6 0 0 0 14.6-10L17.4-34A17.4 6 0 0 1-17.4-34z'), svg('ellipse', { class: `paint ${tone}`, cy: -50, rx: 21, ry: 8 }), svg('ellipse', { class: 'paint white', cy: -53, rx: 15, ry: 5 })],
  ice: (tone) => [box('white', 32, 32, 5, 14), ...[[-9, -9, 5], [13, 5, 5], [-7, 14, 5], [1, 2, 25]].map(([x, y, z]) => put(x, y, z, box(tone, 11, 11, 20, 4)))],
  thermometer: (tone) => [shade(16), paint('white', 'M-8-20V-54a8 8 0 0 1 16 0V-20a13 13 0 1 1-16 0z'), paint(tone, ring(0, -9, 7.5)), paint(tone, rect(-2.5, -42, 5, 28)), icon('M12-50h7M12-41h5M12-32h7')],
  receipt: (tone) => [shade(22, 8), onFace(-23, 0, 62, paint('white', 'M0 0h46v60l-5.75-6-5.75 6-5.75-6-5.75 6-5.75-6-5.75 6-5.75-6-5.75 6z'), paint(tone, rect(7, 7, 32, 9)), icon('M8 24h18M34 24h4M8 32h14M34 32h4M8 42h30'))],
  coupon: (tone) => [shade(28, 9), at(0, -30, move('sway', 0, paint(tone, 'M-32-17h64v10a7 7 0 0 0 0 14v10h-64v-10a7 7 0 0 0 0-14z'), icon('M14-17v5M14-6v5M14 6v5M-20 9L-2-9'), paint('white', ring(-18, -6, 4) + ring(-4, 6, 4))))],
  machine: (tone) => [box('sand', 30, 24, 8, 4), put(0, -12, 8, box(tone, 28, 11, 34, 3)), put(0, 2, 38, box(tone, 30, 22, 16, 4)), onFace(-30, 24, 54, lamp(10, 8, 0, 'red'), lamp(20, 8, 2)), at(...iso(4, 14, 8), paint('dark', 'M-4-30h8v7h-8z'), paint('white', 'M-9-15h18l-3 15h-12z'))],
  cookie: () => [box('white', 32, 32, 5, 14), put(0, 0, 5, cylinder('gold', 22, 9)), over(0, 0, 14, ...[[-9, -8], [8, -11], [1, 3], [-11, 9], [11, 9]].map(([x, y]) => paint('dark', ring(x, y, 3.2))))],
  // 병원
  doctor: () => [person('blue', 0, 0), paint('white', 'M-10-12v-8a10 10 0 0 1 20 0v20q-4 3.5-10 5q-6-1.5-10-5z'), icon('M-5-29l5 9 5-9M0-20V4M3-8h4')],
  hospital: (tone) => [box('white', 27, 22, 50, 3), put(0, 0, 50, box(tone, 28, 23, 5, 3)), onFace(-27, 22, 50, paint('red', 'M22 5h10v7h7v10h-7v7h-10v-7h-7v-10h7z'), paint('blue', rect(20, 35, 14, 15))), right(27, 22, 50, paint('blue', rect(8, 9, 9, 9) + rect(26, 9, 9, 9) + rect(8, 26, 9, 9) + rect(26, 26, 9, 9)))],
  drip: (tone) => [box('sand', 22, 22, 7, 7), paint('sand', rect(-2.5, -72, 5, 70)), paint('sand', rect(-2.5, -72, 24, 5)), at(18, -66, move('sway', 0, paint(tone, 'M-10 0h20v26q0 6-10 9q-10-3-10-9z'), paint('white', rect(-6, 5, 12, 9)), icon('M0 35v20')))],
  battery: (tone) => [cylinder('sand', 21, 12), put(0, 0, 12, cylinder(tone, 21, 30)), put(0, 0, 42, cylinder('sand', 21, 6)), put(0, 0, 48, cylinder('paper', 8, 6)), move('blink', 0, paint('gold', 'M4-40l-14 20h9l-5 16 16-22h-10z'))],
};

// 순서와 행을 나타내는 블록. 상태에 따라 .solid의 색이 바뀐다.
const mark = (d) => svg('path', { class: 'mark', d });
const flat = (d) => over(0, 0, 16, mark(d));
export const TILES = {
  disc: (tone) => [cylinder(tone, 22, 16)],
  book: (tone) => [box(tone, 25, 20, 16, 3), right(25, 20, 16, paint('white', rect(3, 4, 34, 8))), flat('M-19-20v40')],
  sheet: (tone) => [box(tone, 21, 27, 16, 2), flat('M7-27v14h14M-14-20h14M-14 21h28')],
  envelope: (tone) => [box(tone, 27, 20, 16, 3), flat('M-27-20L0-5L27-20')],
  crate: (tone) => [crate(tone, 25, 25, 16)],
  photo: (tone) => [box(tone, 27, 22, 16, 2), flat('M-22-17h44v34h-44z')],
  phone: (tone) => [box(tone, 18, 28, 16, 6), flat('M-13-20h26v40h-26zM-3 24h6')],
};

// 연결선을 지나는 점. 무엇을 옮기는지 보여 준다.
const load = (d, line = '') => () => [svg('path', { class: 'dot', d }), svg('path', { class: 'mark', d: line })];
export const LOADS = {
  block: load('M-7-7h14v14h-14z'),
  sheet: load('M-8-10h10l6 6v14h-16z', 'M-4-2h8M-4 3h8'),
  envelope: load('M-12-8h24v16h-24z', 'M-12-8L0 2L12-8'),
  photo: load('M-12-9h24v18h-24z', 'M-9 5l6-7 5 5 3-3 4 5M5-5h.1'),
  ticket: load('M-12-7h24v4a3 3 0 0 0 0 6v4h-24v-4a3 3 0 0 0 0-6z', 'M4-5v10M-7-1h7M-7 3h5'),
  crate: load('M-11-8h22v16h-22z', 'M-6-5v10M-2-5v10M2-5v10M6-5v10'),
  cup: load('M-9-10h18l-3 20h-12z', 'M-8-4h16'),
  row: load('M-14-6h28v12h-28z', 'M-6-6v12M4-6v12'),
  heart: load('M0 11C-18 0-13-13-5-11Q-1-10 0-6Q1-10 5-11C13-13 18 0 0 11z'),
};
