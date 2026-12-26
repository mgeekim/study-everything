// 무대에 놓을 수 있는 물체. 새 주제에 필요한 물체는 여기에 더한다.
import { box, crate, cylinder, g, iso, paper, person, plate, svg } from './iso.js';

const name = (y, value) => svg('text', { class: 'name', y }, value);
const server = () => svg('path', { class: 'icon', d: 'M-15-84h30v11h-30zM-15-70h30v11h-30zM-9-78.5h2M-9-64.5h2' });
const gear = () => svg('path', { class: 'icon', d: 'M-13-80h26M-13-71h26M-13-62h26M-5-84v8M6-75v8M-3-66v8' });
const plug = () => svg('path', { class: 'icon', d: 'M-5-87v8M5-87v8M-11-79h22v6a11 11 0 0 1-22 0zM0-62v7' });
const rack = () => svg('path', { class: 'icon', d: [0, 1, 2].map((i) => `M${iso(-32, 46, 54 - i * 18)}L${iso(12, 46, 54 - i * 18)}M${iso(26, 46, 54 - i * 18)}l.1 0`).join('') });
const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);
const cargo = (tone) => ({ label: ['컨테이너', -132], front: 68, back: 116, size: [95, 190, 60], draw: () => [crate(tone, 44, 54, 62)] });
const part = (tone, title, icon = () => '') => ({ front: 68, back: 118, size: [100, 160, 60], draw: () => [box(tone, 56, 56, 66, 14), icon(), name(-32, title)] });
const aperture = () => svg('path', { class: 'icon', d: 'M-16-82h7l4-5h10l4 5h7v19h-32zM6-72.5a6 6 0 1 1-12 0a6 6 0 1 1 12 0' });
const lens = (title) => ({ label: [title, -132], front: 62, back: 100, size: [95, 190, 60], draw: () => [box('sand', 50, 50, 18, 10), put(0, 0, 18, cylinder('blue', 32, 24)), put(0, 0, 42, cylinder('violet', 19, 8))] });
// 이름표가 위에 떠 있는 상자. labels로 이름을 바꿀 수 있다
const tower = (title, tone, icon) => ({ label: [title, -132], front: 60, back: 116, size: [95, 190, 55], draw: () => [box(tone, 46, 46, 68, 10), icon()] });
const table = () => ({ label: ['표', -118], front: 60, back: 90, size: [100, 170, 50], draw: () => [box('violet', 50, 46, 26, 9), svg('path', { class: 'icon', d: `M${iso(-50, -18, 26)}L${iso(50, -18, 26)}M${iso(-50, 14, 26)}L${iso(50, 14, 26)}M${iso(-14, -46, 26)}L${iso(-14, 46, 26)}` })] });
const chip = () => svg('path', { class: 'icon', d: `M${[[-20, -20], [20, -20], [20, 20], [-20, 20]].map(([x, y]) => iso(x, y, 68)).join('L')}z` });
// 받침 위의 컨테이너. 쿠버네티스의 파드
const pod = (tone) => ({ label: ['파드', -132], front: 72, back: 116, size: [100, 190, 62], draw: () => [box('sand', 56, 56, 12, 14), put(0, 0, 12, crate(tone, 38, 42, 52))] });
// 상자 왼쪽 앞면의 벽돌 줄눈
const bricks = () => svg('path', { class: 'icon', d: [17, 34, 51].map((z) => `M${iso(-46, 46, z)}L${iso(46, 46, z)}`).concat([[-15, 0], [15, 0], [0, 17], [-15, 34], [15, 34], [0, 51]].map(([x, z]) => `M${iso(x, 46, z)}L${iso(x, 46, z + 17)}`)).join('') });
const antenna = () => svg('path', { class: 'icon antenna', d: [-28, 0, 28].map((x) => `M${iso(x, -36, 22)}v-46`).join('') });
const notebook = (title) => ({ label: [title, 84], front: 60, back: 118, size: [105, 125, 118], draw: () => [put(0, -40, 8, box('blue', 62, 5, 62, 6)), box('sand', 66, 44, 8, 10)] });
const seat = (tone) => () => [box('sand', 54, 54, 12, 12), person(tone, 0, 0)];

// front/back: 물체 중심에서 연결선 끝까지의 거리. 뒤로 가는 선은 물체에 가려지므로 더 멀리서 시작한다.
// side: 앞보다 옆이 넓은 물체에만 적는다. 옆(x축)으로 나가는 선이 물체에 가려지지 않게 하는 거리
// size: 카메라가 담을 범위 [왼쪽, 위, 아래, 오른쪽(왼쪽과 다를 때)]. 뒤에 있는 것부터 적는다.
export const THINGS = {
  zone: { flat: true, size: [180, 105, 235, 405], draw: () => [plate('', -100, -110, 350, 100, 14), svg('text', { transform: `matrix(.866 .5 -.866 .5 ${iso(50, 126)})` }, '흔히 “DB”라고 부르는 것')] },
  minji: { label: ['민지', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('green') },
  file: { label: ['orders.txt', -132], front: 24, side: 62, back: 60, size: [70, 225, 30], draw: () => [paper(44, 88)] },
  // 이름표를 바꿔 쓰는 표. DB 설계도에서 뒤에 놓이는 것부터
  tableD: table(),
  tableC: table(),
  tableB: table(),
  tableA: table(),
  volume: { label: ['볼륨', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => [cylinder('green', 44, 74)] },
  store: cargo('violet'), // DB가 든 컨테이너
  // 안드로이드 카메라: 하드웨어가 뒤, 앱이 앞
  sensorC: lens('이미지 센서'),
  sensorB: lens('이미지 센서'),
  isp: { label: ['ISP', -132], front: 66, back: 104, size: [95, 190, 60], draw: () => [box('sand', 54, 54, 12, 6), put(0, 0, 12, box('gold', 36, 36, 18, 6))] },
  sensor: lens('이미지 센서'),
  screen: { label: ['화면', -132], front: 66, back: 110, size: [95, 190, 60], draw: () => [put(0, 0, 0, box('sand', 48, 26, 8, 8)), put(0, 0, 8, box('blue', 52, 6, 82, 7))] },
  codec: part('sand', '인코더'),
  init: part('gold', 'init', gear),
  driver: part('sand', '드라이버', server),
  halB: part('green', 'HAL', plug),
  hal: part('green', 'HAL', plug),
  service: part('gold', '카메라 서비스', gear),
  fwk: part('violet', 'Camera2 API', server),
  // 안드로이드 시스템
  kernel: part('sand', '커널', gear),
  registry: tower('서비스 관리자', 'gold', gear),
  flinger: tower('SurfaceFlinger', 'gold', gear),
  zygote: part('gold', 'Zygote', server),
  sysserver: part('violet', '시스템 서버', server),
  maps: part('green', '지도 앱', server),
  photos: part('blue', '사진 앱', aperture),
  phone: part('red', '통화 앱', server),
  camapp: part('blue', '카메라 앱', aperture),
  hub: { label: ['레지스트리', -132], front: 74, back: 116, size: [105, 160, 70], draw: () => [box('sand', 60, 60, 26, 10), put(-28, -22, 26, crate('violet', 20, 26, 28)), put(26, -22, 26, crate('gold', 20, 26, 28)), put(0, 34, 26, crate('blue', 26, 20, 28))] },
  shop: cargo('blue'),
  spare: cargo('blue'),
  engine: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('gold', 56, 56, 66, 14), gear(), name(-32, 'Docker')] },
  manager: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('gold', 56, 56, 66, 14), gear(), name(-32, '관리 도구')] },
  dbms: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('gold', 56, 56, 66, 14), gear(), name(-32, 'DBMS')] },
  db: { label: ['데이터베이스', -132], front: 58, back: 72, size: [80, 225, 40], draw: () => [cylinder('violet', 44, 74)] },
  docs: { label: ['문서 DB', -132], front: 58, back: 72, size: [80, 170, 40], draw: () => [cylinder('green', 44, 74)] },
  stage: tower('스테이지', 'gold', rack), // Git
  // 운영체제
  disk: { label: ['디스크', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => [cylinder('sand', 44, 50)] },
  cpu: tower('CPU', 'pink', chip),
  ram: tower('메모리', 'violet', rack),
  browser: tower('브라우저', 'green', server),
  music: tower('음악 앱', 'blue', server),
  // 쿠버네티스
  etcd: { label: ['etcd', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => [cylinder('violet', 44, 60)] },
  scheduler: tower('스케줄러', 'gold', gear),
  controller: tower('컨트롤러', 'gold', gear),
  svcB: tower('서비스', 'violet', plug),
  pod: pod('blue'),
  podB: pod('blue'),
  kubelet: tower('kubelet', 'green', gear),
  svc: tower('서비스', 'violet', plug),
  gateway: tower('게이트웨이', 'gold', plug),
  api: part('gold', 'API 서버', gear),
  k8s: part('gold', '쿠버네티스', gear),
  // 네트워크와 시스템 설계
  dns: tower('DNS 서버', 'gold', rack),
  cache: { label: ['캐시', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => [cylinder('gold', 44, 50)] },
  queue: tower('메시지 큐', 'violet', gear),
  worker: part('green', '처리 앱', gear),
  app: { front: 68, back: 118, size: [100, 130, 60], draw: () => [box('blue', 56, 56, 66, 14), server(), name(-32, '서점 앱')] },
  ledger: { front: 68, back: 118, size: [100, 170, 60], draw: () => [box('green', 56, 56, 66, 14), server(), name(-32, '정산 앱')] },
  serverC: tower('서버', 'sand', rack),
  serverB: tower('서버', 'sand', rack),
  server: tower('서버', 'sand', rack),
  router: { label: ['공유기', -132], front: 64, back: 100, size: [95, 190, 60], draw: () => [antenna(), box('gold', 50, 50, 22, 10)] },
  balancer: tower('로드 밸런서', 'gold', gear),
  firewall: tower('방화벽', 'orange', bricks),
  laptop: notebook('내 컴퓨터'),
  laptopB: notebook('동료 컴퓨터'),
  attacker: { label: ['공격자', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('red') },
  junho: { label: ['준호', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('orange') },
  customer: { label: ['손님', 122], front: 102, back: 102, size: [155, 100, 158], draw: () => [box('sand', 88, 88, 12, 14), person('green', -40, 24), person('orange', 6, -34), person('blue', 40, 18), person('orange', -4, 42)] },
};
