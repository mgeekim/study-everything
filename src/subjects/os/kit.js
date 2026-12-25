// 운영체제 레슨들이 함께 쓰는 배치와 도구
import { send } from '../../story.js';
import { fork, row } from '../kit.js';

export const legend = { ask: '부탁', answer: '답', write: '데이터' };
export const data = (from, to, at, tag) => send(from, to, at, 'write', { tag });

export const CALL = row('music', 'kernel', 'disk');
export const TWO = fork('kernel', 'music', 'browser');
export const TURNS = fork('cpu', 'music', 'browser');
export const MEMORY = fork('ram', 'music', 'browser');

// CPU나 메모리를 칸으로 나눠 보여 주는 줄. [글자, 시각, 상태]
export const cells = (label, list, more) => ({ label, at: [0, 0], lines: list.map(([tile, at, state = 'new']) => ({ cells: [tile], tile, ...(at == null ? { state } : { at, state }) })), ...more });
// 글자 하나가 CPU를 한 칸 쓴다
export const run = (label, order, gap = 0.4) => cells(label, [...order].map((id, i) => [id, 0.3 + i * gap, { A: 'new', B: 'checking', C: '' }[id]]));
