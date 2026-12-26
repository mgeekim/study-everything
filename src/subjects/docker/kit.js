// Docker 레슨들이 함께 쓰는 배치와 도구
import { write } from '../../story.js';

export { reveal, row, stack } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '이미지와 파일' };
export const move = write; // 이미지나 파일이 옮겨 간다

// Docker 하나에 같은 컨테이너 둘
export const TWINS = { things: { engine: [0, 0], shop: [-290, 0], spare: [0, -290] }, links: [['engine', 'shop'], ['engine', 'spare']] };
export const NAMES = { shop: 'shop-1', spare: 'shop-2' };

export const list = (...cells) => cells.map((c) => ({ cells: [c].flat() }));
