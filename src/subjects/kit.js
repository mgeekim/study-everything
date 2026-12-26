// 여러 주제가 함께 쓰는 배치와 도구
import { send } from '../story.js';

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
