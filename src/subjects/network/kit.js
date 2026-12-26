// 네트워크 레슨들이 함께 쓰는 배치와 도구
import { write } from '../../story.js';
import { fork, row } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '패킷' };
export const packet = write;

export const PAIR = ['laptop', 'server'];
export const DIRECT = row(...PAIR);
export const VIA = row('laptop', 'router', 'server');
export const LOOKUP = fork('laptop', 'dns', 'server');
export const NET = ['laptop', 'router', 'server'];
