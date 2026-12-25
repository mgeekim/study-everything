// 무대에 놓을 수 있는 물체. 새 주제에 필요한 물체는 여기에 더한다.
import { box, cylinder, g, iso, paper, person, plate, svg } from './iso.js';

const name = (y, value) => svg('text', { class: 'name', y }, value);
const server = () => svg('path', { class: 'icon', d: 'M-15-84h30v11h-30zM-15-70h30v11h-30zM-9-78.5h2M-9-64.5h2' });
const gear = () => svg('path', { class: 'icon', d: 'M-13-80h26M-13-71h26M-13-62h26M-5-84v8M6-75v8M-3-66v8' });
const seat = (tone) => () => [box('sand', 54, 54, 12, 12), person(tone, 0, 0)];

// front/back: 물체 중심에서 연결선 끝까지의 거리. 뒤로 가는 선은 물체에 가려지므로 더 멀리서 시작한다.
// size: 카메라가 담을 범위 [왼쪽, 위, 아래, 오른쪽(왼쪽과 다를 때)]. 뒤에 있는 것부터 적는다.
export const THINGS = {
  zone: { flat: true, size: [180, 105, 235, 405], draw: () => [plate('', -100, -110, 350, 100, 14), svg('text', { transform: `matrix(.866 .5 -.866 .5 ${iso(50, 126)})` }, '흔히 “DB”라고 부르는 것')] },
  minji: { label: ['민지', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('green') },
  file: { label: ['orders.txt', -132], front: 24, back: 60, size: [70, 225, 30], draw: () => [paper(44, 88)] },
  dbms: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('gold', 56, 56, 66, 14), gear(), name(-32, 'DBMS')] },
  db: { label: ['데이터베이스', -132], front: 58, back: 72, size: [80, 225, 40], draw: () => [cylinder('violet', 44, 74)] },
  docs: { label: ['문서 DB', -132], front: 58, back: 72, size: [80, 170, 40], draw: () => [cylinder('green', 44, 74)] },
  app: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('blue', 56, 56, 66, 14), server(), name(-32, '서점 앱')] },
  junho: { label: ['준호', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('orange') },
  customer: { label: ['손님', 122], front: 102, back: 102, size: [155, 100, 158], draw: () => [box('sand', 88, 88, 12, 14), person('green', -40, 24), person('orange', 6, -34), person('blue', 40, 18), person('orange', -4, 42)] },
};
