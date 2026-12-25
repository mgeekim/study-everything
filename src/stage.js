// 무대: 물체, 연결선, 점, 카메라를 그리고 이야기를 재생한다.
import { g, iso, pill, svg } from './iso.js';
import { ending, HOP, REST } from './story.js';
import { THINGS } from './things.js';

const clamp = (k) => Math.min(1, Math.max(0, k));
const mix = (a, b, k) => a + (b - a) * k;
const inOut = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const settle = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // 살짝 지나쳤다가 내려앉는다

export function createStage(root, onTime) {
  const grid = g('grid');
  for (let i = -1600; i <= 1600; i += 40) grid.append(svg('path', { d: `M${iso(i, -1900)}L${iso(i, 1300)}M${iso(-1600, i - 300)}L${iso(1600, i - 300)}` }));
  const things = Object.entries(THINGS).map(([id, def]) => {
    const label = g('');
    return { ...def, id, text: def.label?.[0], tag: label, el: g(id, ...def.draw(), label), now: { x: 0, y: 0, on: 0 } };
  });
  const [wires, dots, notes] = [g('wires'), g('packets'), g('notes')];
  const world = g('world', grid, ...things.filter((x) => x.flat).map((x) => x.el), wires, ...things.filter((x) => !x.flat).map((x) => x.el), dots, notes);
  root.append(world);

  // u는 단계가 바뀐 뒤 흐른 시간, t는 이야기의 시각이다
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = matchMedia('(min-width: 1000px)');
  let step, u = 0, t = 0, paused = still, cam, camFrom, links = {};

  function line(from, to) {
    const [a, b] = [step.things[from], step.things[to]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [dx, dy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const [m, n] = [THINGS[from][dx + dy < 0 ? 'back' : 'front'], THINGS[to][dx + dy > 0 ? 'back' : 'front']];
    return [[a[0] + dx * m, a[1] + dy * m], [b[0] - dx * n, b[1] - dy * n]];
  }

  function wire([a, b]) {
    const [p, q] = [iso(...a), iso(...b)];
    const turn = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
    const tip = ([x, y], angle) => svg('path', { d: 'M0 0L-14-6.5V6.5Z', transform: `translate(${x} ${y}) rotate(${angle})` });
    return g('wire', svg('path', { class: 'line', d: `M${p}L${q}` }), tip(q, turn), tip(p, turn + 180));
  }

  function target() {
    const { clientWidth: W, clientHeight: H } = root;
    const ends = Object.entries(step.things).map(([id, at]) => {
      const [x, y] = iso(...at), [w, up, down, right = w] = THINGS[id].size;
      return [x - w, y - up, x + right, y + down];
    });
    const [x0, y0] = [0, 1].map((i) => Math.min(...ends.map((e) => e[i])));
    const [x1, y1] = [2, 3].map((i) => Math.max(...ends.map((e) => e[i])));
    const s = Math.max(Math.min((W - 40) / (x1 - x0), (H - 40) / (y1 - y0), 1.25), 0.05);
    // 카드가 무대 오른쪽 아래에 겹쳐 놓이는 화면에서는 그림을 왼쪽으로 붙여 자리를 비운다
    const x = step.card && overlay.matches ? 20 + (W - 40 - s * (x1 - x0)) * 0.1 - s * x0 : W / 2 - (s * (x0 + x1)) / 2;
    return { x, y: H / 2 - (s * (y0 + y1)) / 2, s };
  }

  function show(next) {
    const before = links;
    step = next;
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
      const text = step.labels?.[x.id] ?? x.text;
      if (at && text && x.shown !== text) x.tag.replaceChildren(pill((x.shown = text), 0, x.label[1]));
    }
    links = {};
    for (const [from, to] of step.links) {
      const ends = line(from, to);
      const key = `${from} ${to} ${ends}`;
      links[key] = before[key] ?? wire(ends);
      links[key].fresh = !before[key];
    }
    wires.replaceChildren(...Object.values(links));
    dots.replaceChildren(...step.packets.map((p) => {
      p.path = line(p.from, p.to);
      const shape = p.kind === 'write' ? svg('rect', { class: 'dot', x: -7, y: -7, width: 14, height: 14, rx: 3 }) : svg('circle', { class: 'dot', r: 7 });
      return g(p.kind, svg('circle', { class: 'ring' }), shape, g('', ...(p.tag ? [pill(p.tag, 0, -26, 'small')] : [])));
    }));
    notes.replaceChildren(...(step.notes ?? []).map((n) => {
      return pill(n.text, 0, 0, n.tone);
    }));
    draw();
  }

  function draw() {
    if (!step) return;
    const to = target();
    const k = inOut(clamp(u / 0.9));
    cam = camFrom ? { x: mix(camFrom.x, to.x, k), y: mix(camFrom.y, to.y, k), s: mix(camFrom.s, to.s, k) } : to;
    world.setAttribute('transform', `translate(${cam.x} ${cam.y}) scale(${cam.s})`);
    const big = Math.min(Math.max(0.8 / cam.s, 1), 1.7); // 작은 화면에서도 이름표는 읽히게 키우고, 커진 만큼 물체에서 떼어 놓는다
    world.style.setProperty('--label', big);
    const away = 14 * (big - 1);

    for (const x of things) {
      const p = clamp((u - x.delay) / (x.to.on ? 0.7 : 0.35));
      for (const key of ['x', 'y', 'on']) x.now[key] = mix(x.was[key], x.to[key], key === 'on' ? p : inOut(p));
      const z = x.to.on ? 60 * (1 - settle(p)) * (1 - x.was.on) : -20 * p * x.was.on;
      x.el.setAttribute('transform', `translate(${iso(x.now.x, x.now.y, x.flat ? 0 : z)})`);
      if (x.label) x.tag.setAttribute('transform', `translate(0 ${Math.sign(x.label[1]) * away})`);
      x.el.style.opacity = clamp(x.now.on * 1.6);
      x.el.style.display = x.now.on ? '' : 'none';
      x.el.dataset.state = t >= (step.off?.[x.id] ?? Infinity) ? 'off' : '';
    }
    for (const w of wires.children) w.style.opacity = w.fresh ? clamp((u - 0.75) / 0.3) : 1;

    step.packets.forEach((p, i) => {
      const el = dots.children[i];
      const [ring, dot, tag] = el.children;
      const way = (t - p.at) / HOP;
      const lost = p.stop && way > p.stop; // 도착하지 못하고 사라진 점
      const after = p.stop ? (way - p.stop) * 3 : (t - p.end) / 0.45; // 도착하면 고리가 퍼진다
      el.style.display = way < 0 || after > 1 ? 'none' : '';
      const e = inOut(clamp(lost ? p.stop : way));
      const [a, b] = p.path;
      el.setAttribute('transform', `translate(${iso(mix(a[0], b[0], e), mix(a[1], b[1], e))})`);
      tag.setAttribute('transform', `translate(0 ${-away})`);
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
    onTime(step, t, paused);
  }

  let last = performance.now();
  requestAnimationFrame(function loop(time) {
    const dt = Math.min((time - last) / 1000, 0.05); // 다른 탭에 다녀와도 건너뛰지 않는다
    last = time;
    if (!paused && step) {
      u += dt;
      t += dt;
      if (t > ending(step) + REST) t = 0;
      draw();
    }
    requestAnimationFrame(loop);
  });
  new ResizeObserver(draw).observe(root);

  return {
    show(next) {
      paused = still;
      show(next);
    },
    // 레슨을 떠날 때 비워 두면 다음 레슨은 빈 무대에서 시작한다
    close() {
      step = cam = undefined;
      links = {};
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
