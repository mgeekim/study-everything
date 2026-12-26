// 카메라 사용 장면 레슨들이 함께 쓰는 배치와 도구
import { answer } from '../../story.js';
import { image, legend, PREVIEW } from '../camera/kit.js';

export { frames, image, press, PREVIEW } from '../camera/kit.js';

// 미리보기 배치에 센서를 더해, 버튼을 누른 순간부터 끝까지를 한 화면에 담는다. RAW는 이미지, 그 뒤는 번호표다
export const SCENE = {
  legend: { ...legend, write: '이미지, 번호표' },
  things: { ...PREVIEW.things, sensor: [-290, -560] },
  links: [...PREVIEW.links, ['hal', 'sensor']],
};
// press의 답이 돌아오는 길
export const reply = (at, tag, to = 'camapp') => [answer('hal', 'service', at, tag), answer('service', to, at + 1.1, tag)];
export const raw = (at, tag = 'RAW', from = 'sensor') => image(from, 'hal', at, tag);
export const roles = (...rows) => [{ title: '누가 무엇을 하나', cols: ['누가', '하는 일'], lines: rows.map(([who, what, at]) => ({ cells: [who, what], at, state: 'new' })) }];
