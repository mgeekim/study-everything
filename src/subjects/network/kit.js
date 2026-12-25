// 네트워크 레슨들이 함께 쓰는 배치와 도구
import { send } from '../../story.js';
import { fork, row } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '패킷' };
export const packet = (from, to, at, tag) => send(from, to, at, 'write', { tag });

export const DIRECT = row('laptop', 'server');
export const VIA = row('laptop', 'router', 'server');
export const LOOKUP = fork('laptop', 'dns', 'server');
export const NET = ['laptop', 'router', 'server'];
