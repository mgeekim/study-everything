// 무대: 물체, 연결선, 점, 카메라를 그리고 이야기를 재생한다.
import { box, g, iso, pill, plate, svg } from './iso.js';
import { ending, HOP, linesAt, REST } from './story.js';
import { LOADS, MOVES, TILES } from './shapes.js';
import { model, THINGS } from './things.js';

const clamp = (k) => Math.min(1, Math.max(0, k));
const mix = (a, b, k) => a + (b - a) * k;
const inOut = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const settle = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // 살짝 지나쳤다가 내려앉는다

// 표(tray)는 점선 판 위에 놓인 블록이다. 블록 하나가 행 하나이고, 상태에 따라 높이가 달라진다.
// stack이면 블록을 옆으로 늘어놓지 않고 아래부터 층층이 쌓는다.
const GAP = 62;
const LIFT = { hidden: 70, checking: 20, new: 12, bad: 12, passed: -4, lost: -8 };
const SEEN = { hidden: 0, lost: 0.5 };
const LAYER = 28;
const JOLT = 0.35; // 점이 닿은 물체가 튀는 시간
const tileAt = ({ at: [x, y], stack }, i) => (stack ? [x, y, i * LAYER] : [x + i * GAP, y, 0]);
// 점선 판의 네 변 [왼쪽 x, 뒤 y, 오른쪽 x, 앞 y]
const frame = ({ at: [x, y], stack, lines, slots = 0 }) => (stack ? [x - 76, y - 76, x + 76, y + 76] : [x - 44, y - 46, x + (Math.max(lines.length, slots) - 1) * GAP + 44, y + 46]);
const framesOf = (step) => [...(step.trays ?? []).map((tray) => ({ ...tray, frame: frame(tray) })), ...(step.zones ?? []).map((z) => ({ ...z, frame: z.at }))];
// side: 이름을 구역의 오른쪽 변을 따라 적는다. 앞뒤로 지나는 연결선과 겹치지 않는다.
const titled = (area) => svg('text', { transform: area.side ? `matrix(.866 -.5 .866 .5 ${iso(area.frame[2] + 24, area.frame[3] - 6)})` : `matrix(.866 .5 -.866 .5 ${nameAt(area)})` }, area.label);
const nameAt = ({ frame: [x0, y0, , y1], back }) => iso(x0 + 10, back ? y0 - 38 : y1 + 22); // back: 이름을 표 뒤쪽에 적는다

const movesIn = (body) => [...body.querySelectorAll('[data-move]')].map((el) => [el, MOVES[el.dataset.move], +el.dataset.phase]);

export function createStage(root, cards, onTime) {
  const grid = g('grid');
  for (let i = -1600; i <= 1600; i += 40) grid.append(svg('path', { d: `M${iso(i, -1900)}L${iso(i, 1300)}M${iso(-1600, i - 300)}L${iso(1600, i - 300)}` }));
  const things = Object.entries(THINGS).map(([id, def]) => {
    const [label, body] = [g(''), g('', ...def.draw())];
    return { ...def, id, text: def.label?.[0], tag: label, body, moves: movesIn(body), el: g(id, body, label), now: { x: 0, y: 0, on: 0 } };
  });
  const [wires, dots, notes, plates, joins, tiles] = ['wires', 'packets', 'notes', 'plates', 'joins', 'tiles'].map((cls) => g(cls));
  const world = g('world', grid, ...things.filter((x) => x.flat).map((x) => x.el), plates, joins, wires, tiles, ...things.filter((x) => !x.flat).map((x) => x.el), dots, notes);
  root.append(world);

  // u는 단계가 바뀐 뒤 흐른 시간, t는 이야기의 시각이다
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = matchMedia('(min-width: 1000px)');
  let step, look = {}, life = 0, u = 0, t = 0, paused = still, cam, camFrom, links = {}, trayKey = '', traysFresh;

  // lane: 같은 두 물체 사이에 선을 여럿 놓을 때 옆으로 비키는 거리
  function line(from, to, lane = 0) {
    const [a, b] = [step.things[from], step.things[to]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [dx, dy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const gap = (id, behind) => THINGS[id][behind ? 'back' : dx && THINGS[id].side ? 'side' : 'front'];
    const [m, n] = [gap(from, dx + dy < 0), gap(to, dx + dy > 0)];
    const [sx, sy] = [Math.abs(dy) * lane, Math.abs(dx) * lane];
    return [[a[0] + dx * m + sx, a[1] + dy * m + sy], [b[0] - dx * n + sx, b[1] - dy * n + sy]];
  }

  function wire([a, b]) {
    const [p, q] = [iso(...a), iso(...b)];
    const turn = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
    const tip = ([x, y], angle) => svg('path', { d: 'M0 0L-14-6.5V6.5Z', transform: `translate(${x} ${y}) rotate(${angle})` });
    return g('wire', svg('path', { class: 'line', d: `M${p}L${q}` }), tip(q, turn), tip(p, turn + 180));
  }

  // 모든 물체와 표를 가장 크게, 가운데에 놓되 카드에 가리지 않게 한다
  function target() {
    const { clientWidth: W, clientHeight: H } = root;
    const ends = Object.entries(step.things).map(([id, at]) => {
      const [x, y] = iso(...at), [w, up, down, right = w] = THINGS[id].size;
      return [x - w, y - up, x + right, y + down];
    });
    for (const tray of step.trays ?? []) {
      for (let i = 0; i < Math.max(tray.lines.length, tray.slots ?? 0); i++) {
        const [x, y] = iso(...tileAt(tray, i));
        ends.push(tray.stack ? [x - 135, y - 110, x + 135, y + 80] : [x - 80, y - 60, x + 80, y + 50]);
      }
    }
    for (const area of framesOf(step)) {
      const [x, y] = area.side ? iso(area.frame[2] + 24, area.frame[3] - 6) : nameAt(area);
      ends.push(area.side ? [x - 16, y - 80, x + 135, y + 12] : [x - 16, y - 16, x + 125, y + 80]);
    }
    for (const { at: [x0, y0, x1, y1] } of step.zones ?? []) {
      for (const k of [0, 0.25, 0.5, 0.75, 1]) {
        for (const [x, y] of [iso(mix(x0, x1, k), y0), iso(x1, mix(y0, y1, k)), iso(mix(x0, x1, k), y1), iso(x0, mix(y0, y1, k))]) ends.push([x, y, x, y]);
      }
    }
    // 카드의 모서리는 두 물체 사이의 연결선만 가릴 수도 있다
    for (const [from, to, lane] of step.links ?? []) {
      const [p, q] = line(from, to, lane).map((at) => iso(...at));
      for (let k = 0; k <= 1; k += 0.125) {
        const [x, y] = [mix(p[0], q[0], k), mix(p[1], q[1], k)];
        ends.push([x, y, x, y]);
      }
    }
    const [x0, y0] = [0, 1].map((i) => Math.min(...ends.map((e) => e[i])));
    const [x1, y1] = [2, 3].map((i) => Math.max(...ends.map((e) => e[i])));
    const most = Math.max(Math.min((W - 40) / (x1 - x0), (H - 40) / (y1 - y0), 1.25), 0.05);
    const place = (s, kx, ky) => ({ x: 20 + (W - 40 - s * (x1 - x0)) * kx - s * x0, y: 20 + (H - 40 - s * (y1 - y0)) * ky - s * y0, s });
    if (cards.hidden || !overlay.matches) return place(most, 0.5, 0.5);
    const [view, card] = [root, cards].map((el) => el.getBoundingClientRect());
    const [left, top] = [card.left - view.left - 12, card.top - view.top - 12];
    const fit = (kx) => {
      for (let s = most; s > 0.05; s *= 0.97) {
        for (const ky of [0.5, 0.35, 0.2, 0.1]) {
          const spot = place(s, kx, ky);
          if (ends.every((e) => spot.x + s * e[2] < left || spot.y + s * e[3] < top)) return spot;
        }
      }
      return place(0.05, kx, 0);
    };
    // 가로로는 한가운데가 먼저다. 카드가 커서 그림이 많이 작아질 때만 덜 비켜난 자리부터 찾는다
    const spots = [0.5, 0.35, 0.2, 0].map(fit);
    const best = Math.max(...spots.map((spot) => spot.s));
    return spots.find((spot) => spot.s >= best * 0.8);
  }

  // 주제의 look.names는 이름표나 물체 id로 모양을 고른다. 이름을 바꿔 단 물체는 이름표가 먼저다
  function dress(x) {
    const shape = look.names?.[step.labels?.[x.id] ?? x.text] ?? look.names?.[x.id];
    if (!x.label || x.shape === shape) return;
    x.shape = shape;
    x.body.replaceChildren(...(shape ? model(x.tone ?? 'violet', shape) : x.draw()));
    x.moves = movesIn(x.body);
  }

  function show(next, dressing) {
    const before = links;
    step = next;
    look = dressing;
    camFrom = cam;
    u = still ? 99 : 0;
    t = still ? ending(step) : -1;
    let order = 0;
    for (const x of things) {
      const at = step.things[x.id];
      const fresh = at && x.now.on < 0.05;
      if (fresh) [x.now.x, x.now.y] = at;
      x.was = { ...x.now };
      x.to = at ? { x: at[0], y: at[1], on: 1 } : { ...x.now, on: 0 };
      x.delay = fresh ? 0.2 + order++ * 0.12 : 0;
      if (at) dress(x);
      const text = step.labels?.[x.id] ?? x.text;
      if (at && text && x.shown !== text) x.tag.replaceChildren(pill((x.shown = text), 0, x.label[1]));
    }
    links = {};
    for (const [from, to, lane, shown = []] of step.links ?? []) {
      const ends = line(from, to, lane);
      const id = `${from} ${to} ${ends} ${shown}`;
      links[id] = before[id] ?? wire(ends);
      links[id].fresh = !before[id];
      links[id].shown = shown; // 길이 보이는 동안 [생기는 시각, 사라지는 시각]
    }
    wires.replaceChildren(...Object.values(links));
    const trays = step.trays ?? [];
    const areas = framesOf(step);
    const key = areas.map((x) => [x.label, x.frame]).join();
    traysFresh = key !== trayKey;
    trayKey = key;
    plates.replaceChildren(...areas.map((x) => g('zone', plate('', ...x.frame, 14), titled(x))));
    tiles.replaceChildren(...trays.flatMap((x) => x.lines.map((line) => {
      const text = line.tile ?? line.cells[0];
      return x.stack
        ? g('tile', box('violet', 60, 60, LAYER, 8), svg('text', { transform: `matrix(.866 .5 0 1 ${iso(0, 60, LAYER / 2 - 5)})` }, text)) // 이름은 앞면에 적는다
        : g('tile', ...(TILES[look.tile?.(x.label)]?.(line.tone ?? 'violet') ?? [box(line.tone ?? 'violet', 25, 25, 16, 8)]), svg('text', { class: 'name', y: -11 }, text));
    })));
    joins.replaceChildren(...(step.joins ?? []).map(({ from, to }) => {
      const [a, b] = [tileAt(trays[from[0]], from[1]), tileAt(trays[to[0]], to[1])];
      const up = a[1] > b[1]; // 뒤쪽 표로 가는 선은 블록 높이에 가려지는 만큼 더 뒤에서 시작한다
      const path = wire([[a[0], a[1] + (up ? -46 : 30)], [b[0], b[1] + (up ? 30 : -46)]]);
      path.lastChild.remove();
      return path;
    }));
    dots.replaceChildren(...(step.packets ?? []).map((p) => {
      p.path = line(p.from, p.to, p.lane);
      const shape = p.kind === 'write' ? g('', ...LOADS[look.load?.(p) ?? 'block']()) : svg('circle', { class: 'dot', r: 7 });
      return g(p.kind, svg('circle', { class: 'ring' }), shape, g('', ...(p.tag ? [pill(p.tag, 0, step.low ? 26 : -26, 'small')] : [])));
    }));
    notes.replaceChildren(...(step.notes ?? []).map((n) => {
      return pill(n.text, 0, 0, n.tone);
    }));
    draw();
  }

  function draw() {
    if (!step) return;
    onTime(step, t, paused); // 카드가 채워져야 그 크기를 피해 그림을 놓을 수 있다
    const to = target();
    const k = inOut(clamp(u / 0.9));
    cam = camFrom ? { x: mix(camFrom.x, to.x, k), y: mix(camFrom.y, to.y, k), s: mix(camFrom.s, to.s, k) } : to;
    world.setAttribute('transform', `translate(${cam.x} ${cam.y}) scale(${cam.s})`);
    const big = Math.min(Math.max(0.8 / cam.s, 1), 1.7); // 작은 화면에서도 이름표는 읽히게 키우고, 커진 만큼 물체에서 떼어 놓는다
    world.style.setProperty('--label', big);
    const away = 14 * (big - 1);

    const hits = (step.packets ?? []).filter((p) => !p.stop && t > p.end && t < p.end + JOLT);
    for (const x of things) {
      const p = clamp((u - x.delay) / (x.to.on ? 0.7 : 0.35));
      for (const key of ['x', 'y', 'on']) x.now[key] = mix(x.was[key], x.to[key], key === 'on' ? p : inOut(p));
      const hit = hits.findLast((h) => h.to === x.id); // 점이 닿으면 살짝 튄다
      const z = (x.to.on ? 60 * (1 - settle(p)) * (1 - x.was.on) : -20 * p * x.was.on) + (hit ? 6 * Math.sin((Math.PI * (t - hit.end)) / JOLT) : 0);
      x.el.setAttribute('transform', `translate(${iso(x.now.x, x.now.y, x.flat ? 0 : z)})`);
      if (x.label) x.tag.setAttribute('transform', `translate(0 ${Math.sign(x.label[1]) * away})`);
      x.el.style.opacity = clamp(x.now.on * 1.6);
      x.el.style.display = x.now.on ? '' : 'none';
      const [offAt, onAt = Infinity] = [step.off?.[x.id] ?? Infinity].flat(); // 꺼진 시각, 또는 [꺼진 시각, 다시 켜진 시각]
      const off = t >= offAt && t < onAt;
      x.el.dataset.state = off ? 'off' : '';
      if (!x.now.on || off) continue; // 꺼진 물체는 움직이지 않는다
      for (const [el, how, phase] of x.moves) {
        const [transform, seen = 1] = how(life, phase);
        el.setAttribute('transform', transform);
        el.style.opacity = seen;
      }
    }
    for (const w of wires.children) {
      const [from = -Infinity, until = Infinity] = w.shown;
      w.style.opacity = Math.min(w.fresh ? clamp((u - 0.75) / 0.3) : 1, clamp((t - from) / 0.4), clamp((until - t) / 0.4));
    }

    let n = 0;
    const arrived = traysFresh ? clamp((u - 0.4) / 0.4) : 1;
    plates.style.opacity = arrived;
    for (const tray of step.trays ?? []) {
      linesAt(tray.lines, t).forEach((line, i) => {
        const tile = tiles.children[n++];
        const e = inOut(clamp(line.since / 0.35));
        const [x, y, z] = tileAt(tray, i);
        const lift = (state) => (tray.stack && state !== 'hidden' ? 0 : LIFT[state] ?? 0); // 층이 떠오르면 위층이 이름을 가린다
        tile.dataset.state = line.state;
        tile.style.opacity = arrived * mix(SEEN[line.before] ?? 1, SEEN[line.state] ?? 1, e);
        tile.setAttribute('transform', `translate(${iso(x, y, z + mix(lift(line.before), lift(line.state), e))})`);
      });
    }
    (step.joins ?? []).forEach((j, i) => (joins.children[i].style.opacity = clamp((t - j.at) / 0.3)));

    (step.packets ?? []).forEach((p, i) => {
      const el = dots.children[i];
      const [ring, dot, tag] = el.children;
      const way = (t - p.at) / HOP;
      const lost = p.stop && way > p.stop; // 도착하지 못하고 사라진 점
      const after = p.stop ? (way - p.stop) * 3 : (t - p.end) / 0.45; // 도착하면 고리가 퍼진다
      el.style.display = way < 0 || after > 1 ? 'none' : '';
      const e = inOut(clamp(lost ? p.stop : way));
      const [a, b] = p.path;
      el.setAttribute('transform', `translate(${iso(mix(a[0], b[0], e), mix(a[1], b[1], e))})`);
      tag.setAttribute('transform', `translate(0 ${step.low ? away : -away})`);
      dot.style.opacity = tag.style.opacity = clamp(Math.min(way * 6, 1 - after * 3));
      ring.setAttribute('r', 7 + 16 * clamp(after));
      ring.style.opacity = after > 0 && !p.stop ? 1 - after : 0;
    });
    (step.notes ?? []).forEach((n, i) => {
      const [x, y] = iso(...step.things[n.on]);
      const up = THINGS[n.on].label ? 132 + away + 34 * big : 112 + 16 * big;
      notes.children[i].setAttribute('transform', `translate(${x} ${y - up})`);
      notes.children[i].style.opacity = clamp(Math.min((t - n.at) / 0.2, ((n.until ?? Infinity) - t) / 0.2));
    });
  }

  let last = performance.now();
  requestAnimationFrame(function loop(time) {
    const dt = Math.min((time - last) / 1000, 0.05); // 다른 탭에 다녀와도 건너뛰지 않는다
    last = time;
    if (!paused && step) {
      u += dt;
      life += dt; // 톱니와 불빛의 시계. 단계가 바뀌어도 이어진다
      t += dt;
      if (t > ending(step) + REST) t = 0;
      draw();
    }
    requestAnimationFrame(loop);
  });
  new ResizeObserver(draw).observe(root);

  return {
    show(next, dressing = {}) {
      paused = still;
      show(next, dressing);
    },
    // 레슨을 떠날 때 비워 두면 다음 레슨은 빈 무대에서 시작한다
    close() {
      step = cam = undefined;
      links = {};
      trayKey = '';
      for (const x of things) x.now.on = 0;
    },
    pause() {
      paused = !paused;
      draw();
    },
    replay() {
      t = 0;
      paused = false;
    },
  };
}
