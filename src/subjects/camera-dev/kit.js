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
// 클래스들을 상자로 놓고 이름을 붙인다. from번째부터 to번째까지가 label 프로세스 안에 있다.
// 긴 클래스 이름을 가리지 않게 점의 이름표를 점 아래에 단다(low)
export const inside = (label, ids, from, to, labels) => ({ ...row(...ids), zones: [process(label, from, to)], labels, low: true });
