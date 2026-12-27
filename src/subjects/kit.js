// 여러 주제가 함께 쓰는 배치와 도구
import { answer, ask, send, write } from '../story.js';

// 앞에서 뒤로 한 줄: 물체 이름을 앞에 있는 것부터 적는다
export const row = (...ids) => ({
  things: Object.fromEntries(ids.map((id, i) => [id, [0, i * -280]])),
  links: ids.slice(1).map((id, i) => [ids[i], id]),
});
// row의 from번째부터 to번째까지를 감싸는 프로세스 구역
export const process = (label, from, to = from) => ({ label, at: [-88, to * -280 - 88, 88, from * -280 + 88], side: true });
// 가운데 하나에 둘이 이어진 모양
export const fork = (center, left, right) => ({ things: { [center]: [0, 0], [left]: [-290, 0], [right]: [0, -290] }, links: [[center, left], [center, right]] });
// 시각마다 한 줄씩: [칸들, 시각, 메모, 상태]
export const timeline = (rows) => rows.map(([cells, at, note = '', state = 'new']) => ({ cells: [cells].flat(), at, note, state }));
// 간격(each)마다 한 줄씩 나타난다
export const reveal = (rows, at, each) => rows.map((c, i) => ({ cells: [c].flat(), at: at + i * each, state: 'new', note: '' }));
// 처음부터 보이다가 시각이 되면 색이 바뀌는 줄
export const marked = (rows) => rows.map(([cells, at, note = '', state = 'new']) => ({ cells: [cells].flat(), then: [{ at, note, state }] }));
export const still = (...rows) => rows.map((cells) => ({ cells: [cells].flat() }));
// 아래부터 쌓이는 층
export const stack = (label, at, lines) => ({ label, at, lines, stack: true });

// ids를 차례로 지나가는 점
export const along = (ids, at, tag, kind = 'ask') => ids.slice(1).map((id, i) => send(ids[i], id, at + i * 1.2, kind, { tag }));
// 끝까지 갔다가 같은 길로 돌아온다. 물체가 둘이면 at + 2.4에, 셋이면 at + 4.8에 끝난다.
export const trip = (ids, at, tag, back) => [...along(ids, at, tag), ...along(ids.toReversed(), at + (ids.length - 1) * 1.2 + 0.2, back, 'answer')];

// 블록이 차례로 놓이는 트레이. rows는 [글자, 상태]
export const blocks = (label, rows, { from = 0.4, step = 0.6, ...rest } = {}) => ({ label, at: [0, 0], ...rest, lines: rows.map(([text, state = ''], i) => ({ cells: [text], at: from + i * step, state })) });

// 이름표로 물체를 놓고 점을 보내는 도구. cast는 주제에 나오는 이름표 → 물체 표다
export function actors(cast) {
  const id = (name) => cast[name];
  const place = (spots, ...links) => {
    const names = Object.keys(spots);
    // 두 이름이 같은 물체를 쓰면 하나가 조용히 사라지므로 바로 알린다
    if (new Set(names.map(id)).size < names.length || !names.every(id)) throw new Error(`물체가 겹치거나 없음: ${names}`);
    return {
      things: Object.fromEntries(names.map((name) => [id(name), spots[name]])),
      labels: Object.fromEntries(names.map((name) => [id(name), name])),
      links: links.map(([a, b, ...rest]) => [id(a), id(b), ...rest]), // [이름, 이름, 비킬 거리, [생기는 시각, 사라지는 시각]]
    };
  };
  return {
    place,
    // 앞에서 뒤로 한 줄
    line: (...names) => place(Object.fromEntries(names.map((n, i) => [n, [0, i * -280]])), ...names.slice(1).map((n, i) => [names[i], n])),
    // 가운데 하나에서 왼쪽과 뒤로 갈라지는 모양. 선이 보이는 시간을 따로 줄 수 있다
    split: (center, left, back, leftShown, backShown) => place({ [center]: [0, 0], [left]: [-290, 0], [back]: [0, -290] }, [center, left, undefined, leftShown], [center, back, undefined, backShown]),
    call: (from, to, at, tag) => ask(id(from), id(to), at, tag),
    back: (from, to, at, tag) => answer(id(from), id(to), at, tag),
    give: (from, to, at, tag) => write(id(from), id(to), at, tag),
    pass: (names, at, tag) => along(names.map(id), at, tag),
    round: (names, at, tag, result) => trip(names.map(id), at, tag, result),
    say: (on, at, text, until, tone) => ({ on: id(on), at, text, until, tone }),
    off: (name, when) => ({ off: { [id(name)]: when } }),
  };
}
