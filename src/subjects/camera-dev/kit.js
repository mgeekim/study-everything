// 개발자 레슨들이 함께 쓰는 배치. 지금 이야기하는 개발자가 고치는 물체를 "내 코드" 구역으로 감싼다.
import { row } from '../kit.js';
import { process } from '../camera/kit.js';

export { along, marked, still, timeline, trip } from '../kit.js';
export { handles, image } from '../camera/kit.js';

export const DOWN = ['camapp', 'service', 'hal'];
export const UP = DOWN.toReversed();
// ids를 한 줄로 놓고 from번째부터 to번째까지를 내 코드로 표시한다
export const mine = (ids, from, to) => ({ ...row(...ids), zones: [process('내 코드', from, to)] });
export const legend = { ask: '요청', answer: '결과' };
