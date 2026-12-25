// 카메라 레슨들이 함께 쓰는 배치와 도구
import { send } from '../../story.js';

export { fork, marked, row, still, timeline } from '../kit.js';

export const legend = { ask: '요청', answer: '결과', write: '이미지' };
export const image = (from, to, at, tag) => send(from, to, at, 'write', { tag });

// 요청은 층을 따라 내려가고, HAL이 채운 버퍼는 카메라 서비스가 받아 화면에 넘긴다
export const PREVIEW = {
  things: { camapp: [0, 0], service: [0, -280], hal: [0, -560], screen: [-290, -280] },
  links: [['camapp', 'service'], ['service', 'hal'], ['service', 'screen']],
};
// 첫 이미지가 at에 HAL을 떠나 at + 2.1에 받는 곳에 닿는다
export const frames = (at, count, gap, tag = '', to = 'screen') => Array.from({ length: count }, (_, i) => at + i * gap).flatMap((t, i) => [image('hal', 'service', t, i ? '' : tag), image('service', to, t + 1.1, i ? '' : tag)]);
// row의 from번째부터 to번째까지를 감싸는 프로세스 구역
export const process = (label, from, to = from) => ({ label, at: [-88, to * -280 - 88, 88, from * -280 + 88], side: true });

export const LAYERS = ['하드웨어', '커널', 'HAL', '서비스', 'Camera2 API', '앱'];
// 카메라 시스템의 층. 지금 다루는 층만 색을 바꾼다.
export const tower = (...now) => [{ label: '카메라 시스템', at: [0, 0], stack: true, lines: LAYERS.map((name) => ({ cells: [name], state: now.includes(name) ? 'new' : '' })) }];
