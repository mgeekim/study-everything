// Docker 레슨들이 함께 쓰는 배치와 도구
import { write } from '../../story.js';
import { fork } from '../kit.js';

export { fork, reveal, row, stack, still } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '이미지와 파일' };
export const move = write; // 이미지나 파일이 옮겨 간다

// Docker 하나에 같은 컨테이너 둘
export const TWINS = fork('engine', 'shop', 'spare');
export const NAMES = { shop: 'shop-1', spare: 'shop-2' };

