// 네트워크 레슨들이 함께 쓰는 배치와 도구
import { write } from '../../story.js';
import { fork, row } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '패킷' };
export const packet = write;

export const PAIR = ['laptop', 'server'];
export const DIRECT = row(...PAIR);
export const VIA = row('laptop', 'router', 'server');
export const LOOKUP = fork('laptop', 'dns', 'server');
// 공유기에 두 기기가 붙은 집. 공유기 뒤로 인터넷이 이어진다
export const HOME = { things: { router: [0, 0], laptop: [0, 290], screen: [-290, 0], server: [0, -290] }, links: [['laptop', 'router'], ['screen', 'router'], ['router', 'server']], labels: { screen: '텔레비전' } };
export const HOUSE = [{ label: '우리 집', at: [-385, -95, 95, 385] }];
export const NET = ['laptop', 'router', 'server'];
