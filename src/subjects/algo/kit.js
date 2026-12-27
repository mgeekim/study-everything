// 자료구조와 알고리즘 레슨들이 함께 쓰는 도구. 예시는 민지와 준호가 일하는 택배 분류 센터다
import { actors } from '../kit.js';

// 앞에 놓이는 것이 뒤에 그려지도록 THINGS의 차례에 맞춰 골랐다
export const { place, call, say } = actors({
  '45번': 'svcB', '17번': 'svc', '31번': 'queue',
  '라 센터': 'svcB', '다 센터': 'svc', '나 센터': 'gateway', '가 센터': 'server',
});

const MARK = { '?': 'checking', '+': 'new', '!': 'bad', '~': 'passed', _: 'lost' };
const EMPTY = { cells: [''], state: 'hidden' };

// 장면: [시각, '31? 17 - 45+']. 칸마다 글자 하나이고, -는 빈칸, 끝의 기호는 MARK의 상태다.
// 칸마다 그 자리에 차례로 놓이는 블록들을 돌려준다. 글자가 바뀌면 앞의 블록은 들려 나가고 새 블록이 내려온다.
function lanes(scenes) {
  const rows = scenes.map(([at, text]) => [at, text.split(' ').map((x) => (x === '-' ? [] : [x.replace(/(?<=.)[?+!~_]$/, ''), MARK[x.slice(1).at(-1)] ?? '']))]);
  return rows[0][1].map((_, i) => {
    const tiles = [];
    let was = [];
    rows.forEach(([at, cells], n) => {
      const [text, state] = cells[i];
      if (text !== was[0]) {
        if (was[0]) tiles.at(-1).then.push({ at, state: 'hidden' });
        if (text) tiles.push({ cells: [text], state, then: [], ...(n && { at }) });
      } else if (state !== was[1]) tiles.at(-1).then.push({ at, state });
      was = cells[i];
    });
    return tiles;
  });
}

// 장면대로 블록이 옮겨지는 선반 하나. 한 칸에 블록이 여러 번 바뀌면 같은 자리에 판을 겹친다
export function film(label, at, scenes, rest) {
  const slots = lanes(scenes);
  return Array.from({ length: Math.max(1, ...slots.map((s) => s.length)) }, (_, k) => ({ label: k ? '' : label, at, ...rest, lines: slots.map((s) => s[k] ?? EMPTY) }));
}

// 점과 선. spots는 [화면에서 가로로 비킨 거리, 층]이라 층이 화면의 위아래로 보인다. links는 [위 번호, 아래 번호, 시각]이고 선은 바로 아래층으로만 간다. more는 함께 놓을 선반
export function net(spots, links, scenes, ...more) {
  const slots = lanes(scenes);
  const tray = ([x, y], tile = EMPTY) => ({ label: '', at: [y * 135 + x / 1.732, y * 135 - x / 1.732], lines: [{ ...tile, tile: tile.cells[0], cells: [y, y + 1] }] });
  return {
    things: {},
    trays: [...spots.map((spot, i) => tray(spot, slots[i][0])), ...spots.flatMap((spot, i) => slots[i].slice(1).map((tile) => tray(spot, tile))), ...more.flat()],
    joins: links.map(([a, b, at = 0]) => ({ from: [a, 0], to: [b, 0], at })),
  };
}

// 값이 시각마다 바뀌는 카드 줄: [처음 칸들], [시각, 칸들, 메모, 상태]…
export const tally = (cells, ...then) => ({ cells, then: then.map(([at, next, note = '', state = 'checking']) => ({ at, cells: next, note, state })) });
// 아래부터 한 층씩 쌓이는 횟수. texts는 층마다 적을 글
export const pile = (label, at, texts, from = 0.4, step = 0.4, state = '') => ({ label, at, stack: true, lines: texts.map((text, i) => ({ cells: [text], at: from + i * step, state })) });
export const times = (n, text) => Array.from({ length: n }, (_, i) => text ?? `${i + 1}번`);
// text의 칸을 order대로 하나씩 들여다보는 장면들. 마지막 칸은 last로 남는다
export function scan(text, order, from = 0.4, step = 0.6, last = '+') {
  const boxes = text.split(' ');
  return [[0, text], ...order.map((_, n) => [from + n * step, boxes.map((b, i) => (i === order[n] ? b + (n === order.length - 1 ? last : '?') : order.slice(0, n).includes(i) ? `${b}~` : b)).join(' ')])];
}
