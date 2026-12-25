// 안드로이드 시스템 레슨들이 함께 쓰는 배치와 도구
import { send } from '../../story.js';

export const legend = { ask: '부탁', answer: '답', write: '데이터' };
export const data = (from, to, at, tag) => send(from, to, at, 'write', { tag });
// 물체 하나를 감싸는 프로세스 구역. n은 row에서 몇 번째인지.
export const room = (label, n = 0) => ({ label, at: [-88, n * -280 - 88, 88, n * -280 + 88], side: true });
