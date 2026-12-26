// 아이소메트릭 도형. x는 오른쪽 아래, y는 왼쪽 아래, z는 위로 향한다.
const COS = Math.sqrt(3) / 2;
export const iso = (x, y, z = 0) => [(x - y) * COS, (x + y) / 2 - z];

export function svg(tag, attrs = {}, ...children) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...children);
  return e;
}
export const g = (cls, ...children) => svg('g', { class: cls }, ...children);
// 도형을 (x, y, z) 자리로 옮긴다
export const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);

// 모서리를 둥글린 다각형 경로
function round(points, r) {
  const toward = (a, b) => {
    const k = Math.min(r / Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5);
    return `${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k}`;
  };
  return points
    .map((p, i) => `${i ? 'L' : 'M'}${toward(p, points.at(i - 1))}Q${p.join(' ')} ${toward(p, points[(i + 1) % points.length])}`)
    .join('') + 'Z';
}
const path = (cls, points, r = 0) => svg('path', { class: cls, d: round(points, r || 0.01) });
export const plate = (cls, x0, y0, x1, y1, r) => path(cls, [iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)], r);

let clips = 0;
// 바닥 중심이 원점인 상자. 바깥선은 둥글고, 세 면은 그 안쪽에만 칠한다.
export function box(tone, a, b, h, r) {
  const [T, R, F, L] = [iso(-a, -b, h), iso(a, -b, h), iso(a, b, h), iso(-a, b, h)];
  const down = ([x, y]) => [x, y + h];
  const outline = [T, R, down(R), down(F), down(L), L];
  const id = `clip${clips++}`;
  const faces = g('', path('left', outline), path('right', [R, down(R), down(F), F]), path('top', [T, R, F, L]),
    svg('path', { class: 'shine', d: `M${L}L${F}L${R}M${F}L${down(F)}` }));
  faces.setAttribute('clip-path', `url(#${id})`);
  return g(`solid ${tone}`, path('shadow', [iso(-a, -b), iso(a, -b), iso(a, b), iso(-a, b)].map(([x, y]) => [x, y + 10]), r),
    svg('clipPath', { id }, path('', outline, r)), faces, path('outline', outline, r));
}

// 화물 컨테이너. 앞의 두 면에 세로 홈을 넣는다.
export function crate(tone, a, b, h) {
  const groove = (x, y) => `M${iso(x, y, h - 7)}L${iso(x, y, 7)}`;
  const at = [-0.6, -0.2, 0.2, 0.6];
  return g('', box(tone, a, b, h, 5), svg('path', { class: 'groove', d: at.map((k) => groove(k * a, b) + groove(a, k * b)).join('') }));
}

export function cylinder(tone, r, h) {
  const [rx, ry] = [r * Math.SQRT2 * COS, r / Math.SQRT2]; // 바닥 원의 투영
  const top = { cx: 0, cy: -h, rx, ry };
  const body = `M${-rx} ${-h}V0A${rx} ${ry} 0 0 0 ${rx} 0V${-h}`;
  return g(`solid ${tone}`, svg('ellipse', { class: 'shadow', cx: 0, cy: 10, rx, ry }),
    svg('path', { class: 'left', d: `${body}Z` }),
    svg('path', { class: 'right', d: `M${rx * 0.3} ${-h}V${ry * 0.95}A${rx} ${ry} 0 0 0 ${rx} 0V${-h}Z` }),
    svg('ellipse', { class: 'top', ...top }), svg('path', { class: 'outline', d: body }), svg('ellipse', { class: 'outline', ...top }));
}

// 세워 둔 문서. 앞면의 가로줄은 x축을 따라 기운다.
export function paper(a, h) {
  const lines = [22, 36, 50, 64].map((y, i) => `M14 ${y}H${i === 3 ? a * 1.2 : a * 2 - 14}`).join('');
  const [x, y] = iso(-a, 8, h);
  return g('', box('paper', a, 8, h, 7), svg('path', { class: 'ruled', d: lines, transform: `matrix(${COS} .5 0 1 ${x} ${y})` }));
}

// 상자의 왼쪽 앞면에 붙이는 그림. (x, z)가 (0, 0)인 자리에서 가로는 x축, 세로는 아래를 따른다.
export const onFace = (x, y, z, ...children) => svg('g', { transform: `matrix(${COS} .5 0 1 ${iso(x, y, z)})` }, ...children);

export function person(tone, x, y) {
  const [px, py] = iso(x, y, 12);
  return svg('g', { class: `person ${tone}`, transform: `translate(${px} ${py})` },
    svg('path', { d: 'M-10 0V-20A10 10 0 0 1 10-20V0A10 5 0 0 1-10 0Z' }), svg('circle', { cy: -35, r: 8.5 }));
}

// 한글은 넓고 영문은 좁다. 글꼴이 늦게 와도 흔들리지 않도록 글자 수로 너비를 정한다.
export function pill(value, x, y, cls = '') {
  const w = [...value].reduce((sum, c) => sum + (c > '\u2e80' ? 14.5 : 9), 26);
  const r = { x: -w / 2, y: -15, width: w, height: 30, rx: 15 };
  return svg('g', { class: `pill ${cls}`, transform: `translate(${x} ${y})` },
    svg('rect', { ...r, y: -12, class: 'lip' }), svg('rect', r), svg('text', { y: 5.5 }, value));
}
