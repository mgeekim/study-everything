// 무대에 놓을 수 있는 물체. 새 주제에 필요한 물체는 여기에 더한다.
import { box, crate, cylinder, g, iso, paper, person, plate, svg } from './iso.js';

const name = (y, value) => svg('text', { class: 'name', y }, value);
const server = () => svg('path', { class: 'icon', d: 'M-15-84h30v11h-30zM-15-70h30v11h-30zM-9-78.5h2M-9-64.5h2' });
const gear = () => svg('path', { class: 'icon', d: 'M-13-80h26M-13-71h26M-13-62h26M-5-84v8M6-75v8M-3-66v8' });
const rack = () => svg('path', { class: 'icon', d: [0, 1, 2].map((i) => `M${iso(-32, 46, 54 - i * 18)}L${iso(12, 46, 54 - i * 18)}M${iso(26, 46, 54 - i * 18)}l.1 0`).join('') });
const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);
const cargo = (tone) => ({ label: ['컨테이너', -132], front: 68, back: 116, size: [95, 190, 60], draw: () => [crate(tone, 44, 54, 62)] });
const seat = (tone) => () => [box('sand', 54, 54, 12, 12), person(tone, 0, 0)];

// front/back: 물체 중심에서 연결선 끝까지의 거리. 뒤로 가는 선은 물체에 가려지므로 더 멀리서 시작한다.
// size: 카메라가 담을 범위 [왼쪽, 위, 아래, 오른쪽(왼쪽과 다를 때)]. 뒤에 있는 것부터 적는다.
export const THINGS = {
  zone: { flat: true, size: [180, 105, 235, 405], draw: () => [plate('', -100, -110, 350, 100, 14), svg('text', { transform: `matrix(.866 .5 -.866 .5 ${iso(50, 126)})` }, '흔히 “DB”라고 부르는 것')] },
  minji: { label: ['민지', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('green') },
  file: { label: ['orders.txt', -132], front: 24, back: 60, size: [70, 225, 30], draw: () => [paper(44, 88)] },
  volume: { label: ['볼륨', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => [cylinder('green', 44, 74)] },
  store: cargo('violet'), // DB가 든 컨테이너
  hub: { label: ['레지스트리', -132], front: 74, back: 116, size: [105, 160, 70], draw: () => [box('sand', 60, 60, 26, 10), put(-28, -22, 26, crate('violet', 20, 26, 28)), put(26, -22, 26, crate('gold', 20, 26, 28)), put(0, 34, 26, crate('blue', 26, 20, 28))] },
  shop: cargo('blue'),
  spare: cargo('blue'),
  engine: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('gold', 56, 56, 66, 14), gear(), name(-32, 'Docker')] },
  manager: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('gold', 56, 56, 66, 14), gear(), name(-32, '관리 도구')] },
  dbms: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('gold', 56, 56, 66, 14), gear(), name(-32, 'DBMS')] },
  db: { label: ['데이터베이스', -132], front: 58, back: 72, size: [80, 225, 40], draw: () => [cylinder('violet', 44, 74)] },
  docs: { label: ['문서 DB', -132], front: 58, back: 72, size: [80, 170, 40], draw: () => [cylinder('green', 44, 74)] },
  app: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('blue', 56, 56, 66, 14), server(), name(-32, '서점 앱')] },
  ledger: { front: 68, back: 118, size: [100, 170, 60], draw: () => [box('green', 56, 56, 66, 14), server(), name(-32, '정산 앱')] },
  server: { label: ['서버', -132], front: 60, back: 116, size: [90, 190, 55], draw: () => [box('sand', 46, 46, 68, 10), rack()] },
  laptop: { label: ['내 컴퓨터', 84], front: 60, back: 118, size: [105, 125, 118], draw: () => [put(0, -40, 8, box('blue', 62, 5, 62, 6)), box('sand', 66, 44, 8, 10)] },
  junho: { label: ['준호', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('orange') },
  customer: { label: ['손님', 122], front: 102, back: 102, size: [155, 100, 158], draw: () => [box('sand', 88, 88, 12, 14), person('green', -40, 24), person('orange', 6, -34), person('blue', 40, 18), person('orange', -4, 42)] },
};
