// LLM 위키 레슨들이 함께 쓰는 배치와 도구. 예시는 커피 내리는 법을 공부하는 민지의 위키다
import { write } from '../../story.js';

export const legend = { ask: '부탁', answer: '답', write: '글' };
export const text = write;

// 민지가 LLM에게 부탁하고, LLM이 원문을 읽어 위키를 고친다
export const DESK = {
  things: { minji: [0, 0], controller: [0, -280], file: [-290, -280], docs: [0, -570] },
  links: [['minji', 'controller'], ['controller', 'file'], ['controller', 'docs']],
  labels: { controller: 'LLM', file: '원문', docs: '위키' },
};
// 위키가 없을 때
export const BARE = { things: { minji: [0, 0], controller: [0, -280], file: [0, -570] }, links: [['minji', 'controller'], ['controller', 'file']], labels: { controller: 'LLM', file: '원문' } };
