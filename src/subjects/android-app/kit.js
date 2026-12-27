// 앱 개발 레슨들이 함께 쓰는 배치와 도구
import { write } from '../../story.js';
import { process, row } from '../kit.js';

export { fork, marked, process, row, stack, still, timeline } from '../kit.js';

export const legend = { ask: '부탁', answer: '답', write: '데이터' };
export const data = write;

// 서점 앱을 이루는 세 부분
export const PARTS = { ...row('screen', 'controller', 'registry'), labels: { controller: 'ViewModel', registry: '저장소' }, zones: [process('서점 앱', 0, 2)] };
// 저장소가 폰 안의 DB와 서버를 함께 쓴다. ViewModel은 줄였다
export const STORE = {
  things: { screen: [0, 0], registry: [0, -280], db: [-290, -280], server: [0, -560] },
  links: [['screen', 'registry'], ['registry', 'db'], ['registry', 'server']],
  labels: { registry: '저장소', db: '폰 안의 DB' },
};
