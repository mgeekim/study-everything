// 카메라 레슨들이 함께 쓰는 배치와 도구
import { send } from '../../story.js';

export const legend = { ask: '요청', answer: '결과', write: '이미지' };
export const image = (from, to, at, tag) => send(from, to, at, 'write', { tag });

// 앞(앱 쪽)에서 뒤(하드웨어 쪽)로 한 줄
export const row = (...ids) => ({
  things: Object.fromEntries(ids.map((id, i) => [id, [0, i * -280]])),
  links: ids.slice(1).map((id, i) => [ids[i], id]),
});
// 가운데 하나에 둘이 이어진 모양
export const fork = (center, left, right) => ({ things: { [center]: [0, 0], [left]: [-290, 0], [right]: [0, -290] }, links: [[center, left], [center, right]] });
// 요청은 층을 따라 내려가고, 이미지는 HAL에서 화면으로 바로 간다
export const PREVIEW = {
  things: { camapp: [0, 0], service: [0, -280], hal: [0, -560], screen: [-290, -560] },
  links: [['camapp', 'service'], ['service', 'hal'], ['hal', 'screen']],
};
// row의 from번째부터 to번째까지를 감싸는 프로세스 구역
export const process = (label, from, to = from) => ({ label, at: [-88, to * -280 - 88, 88, from * -280 + 88], side: true });

export const LAYERS = ['하드웨어', '커널', 'HAL', '서비스', '프레임워크', '앱'];
// 카메라 시스템의 층. 지금 다루는 층만 색을 바꾼다.
export const tower = (...now) => [{ label: '카메라 시스템', at: [0, 0], stack: true, lines: LAYERS.map((name) => ({ cells: [name], state: now.includes(name) ? 'new' : '' })) }];

// 시각마다 한 줄씩: [칸들, 시각, 메모, 상태]
export const timeline = (rows) => rows.map(([cells, at, note = '', state = 'new']) => ({ cells: [cells].flat(), at, note, state }));
// 처음부터 보이다가 시각이 되면 색이 바뀌는 줄
export const marked = (rows) => rows.map(([cells, at, note = '', state = 'new']) => ({ cells: [cells].flat(), then: [{ at, note, state }] }));
export const still = (...rows) => rows.map((cells) => ({ cells: [cells].flat() }));
