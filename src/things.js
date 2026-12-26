// 무대에 놓을 수 있는 물체. 새 주제에 필요한 물체는 여기에 더한다.
import { box, crate, cylinder, iso, onFace, paper, person, plate, put, svg } from './iso.js';
import { SHAPES } from './shapes.js';

const scaled = (k, shape) => svg('g', { transform: `scale(${k})` }, ...shape);
// 받침 위의 모형. 주제의 look.names가 물체의 모양을 바꿀 때도 쓴다
export const model = (tone, shape) => [box('sand', 46, 46, 10, 10), put(0, 0, 10, scaled(1.18, SHAPES[shape](tone)))];
const name = (y, value) => svg('text', { class: 'name', y }, value);
const cargo = (tone) => ({ label: ['컨테이너', -132], front: 68, back: 116, size: [95, 190, 60], draw: () => [crate(tone, 44, 54, 62)] });
// 이름이 받침 위에 적힌 물체. 모형은 받침 뒤쪽에 선다
const part = (tone, title, shape) => ({ front: 68, back: 118, size: [100, 160, 60], draw: () => [box(tone, 56, 56, 26, 14), put(-24, -24, 26, scaled(0.8, SHAPES[shape](tone))), name(8, title)] });
const lens = (title) => ({ label: [title, -132], front: 62, back: 100, size: [95, 190, 60], draw: () => [box('sand', 50, 50, 18, 10), put(0, 0, 18, cylinder('blue', 32, 24)), put(0, 0, 42, cylinder('violet', 19, 8))] });
// 이름표가 위에 떠 있는 모형. labels로 이름을 바꿀 수 있다
const tower = (title, tone, shape) => ({ tone, label: [title, -132], front: 60, back: 116, size: [95, 190, 55], draw: () => model(tone, shape) });
const table = () => ({ label: ['표', -118], front: 60, back: 90, size: [100, 170, 50], draw: () => [box('violet', 50, 46, 26, 9), svg('path', { class: 'icon', d: `M${iso(-50, -18, 26)}L${iso(50, -18, 26)}M${iso(-50, 14, 26)}L${iso(50, 14, 26)}M${iso(-14, -46, 26)}L${iso(-14, 46, 26)}` })] });
// 받침 위의 컨테이너. 쿠버네티스의 파드
const pod = (tone) => ({ label: ['파드', -132], front: 72, back: 116, size: [100, 190, 62], draw: () => [box('sand', 56, 56, 12, 14), put(0, 0, 12, crate(tone, 38, 42, 52))] });
const antenna = () => svg('path', { class: 'icon antenna', d: [-28, 0, 28].map((x) => `M${iso(x, -36, 22)}v-46`).join('') });
const notebook = (title) => ({ label: [title, 84], front: 60, back: 118, size: [105, 125, 118], draw: () => [put(0, -40, 8, box('blue', 62, 5, 62, 6)), onFace(-62, -35, 70, svg('path', { class: 'paint white', d: 'M6 6h112v50h-112z' }), svg('path', { class: 'icon', d: 'M16 18l9 8-9 8M32 34h16' }), svg('g', { 'data-move': 'blink', 'data-phase': 0 }, svg('path', { class: 'icon', d: 'M56 34h10' }))), box('sand', 66, 44, 8, 10), svg('path', { class: 'icon faint', d: [-18, -4, 10].map((y) => `M${iso(-50, y, 8)}L${iso(50, y, 8)}`).join('') })] });
// 데이터베이스를 뜻하는, 띠를 두른 원통
const drum = (tone, h, n) => [cylinder(tone, 44, h), svg('path', { class: 'icon', d: Array.from({ length: n }, (_, i) => `M-53.9 ${-(h * (i + 1)) / (n + 1)}a53.9 31.1 0 0 0 107.8 0`).join('') })];
const seat = (tone) => () => [box('sand', 54, 54, 12, 12), put(0, 0, -5, scaled(1.4, [person(tone, 0, 0)]))];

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
  // 여러 물체가 함께 보는 메모리의 바닥. 칸은 레슨의 trays로 그 위에 놓는다
  memory: { flat: true, front: 88, side: 130, back: 88, size: [190, 110, 140], draw: () => [svg('g', { class: 'zone' }, plate('', -124, -66, 124, 92, 14))] },
  volume: { label: ['볼륨', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => [cylinder('green', 44, 74)] },
  store: cargo('violet'), // DB가 든 컨테이너
  // 안드로이드 카메라: 하드웨어가 뒤, 앱이 앞
  sensorC: lens('이미지 센서'),
  sensorB: lens('이미지 센서'),
  isp: { label: ['ISP', -132], front: 66, back: 104, size: [95, 190, 60], draw: () => [box('sand', 54, 54, 12, 6), put(0, 0, 12, box('gold', 36, 36, 18, 6))] },
  sensor: lens('이미지 센서'),
  screen: { label: ['화면', -132], front: 66, back: 110, size: [95, 190, 60], draw: () => [put(0, 0, 0, box('sand', 48, 26, 8, 8)), put(0, 0, 8, box('blue', 52, 6, 82, 7)), onFace(-52, 6, 90, svg('path', { class: 'paint white', d: 'M7 7h90v66h-90z' }), svg('path', { class: 'paint sky', d: 'M14 14h34v30h-34z' }), svg('path', { class: 'icon', d: 'M58 18h30M58 29h30M58 40h20M14 55h74M14 64h50' }))] },
  codec: part('sand', '인코더', 'reels'),
  init: part('gold', 'init', 'power'),
  driver: part('sand', '드라이버', 'connector'),
  halB: part('green', 'HAL', 'plug'),
  hal: part('green', 'HAL', 'plug'),
  service: part('gold', '카메라 서비스', 'clerk'),
  fwk: part('violet', 'Camera2 API', 'braces'),
  // 안드로이드 시스템
  kernel: part('sand', '커널', 'cog'),
  registry: tower('서비스 관리자', 'gold', 'cabinet'),
  flinger: tower('SurfaceFlinger', 'gold', 'layers'),
  zygote: part('gold', 'Zygote', 'egg'),
  sysserver: part('violet', '시스템 서버', 'building'),
  maps: part('green', '지도 앱', 'map'),
  photos: part('blue', '사진 앱', 'frame'),
  phone: part('red', '통화 앱', 'callPhone'),
  camapp: part('blue', '카메라 앱', 'camera'),
  hub: { label: ['레지스트리', -132], front: 74, back: 116, size: [105, 160, 70], draw: () => [box('sand', 60, 60, 26, 10), put(-28, -22, 26, crate('violet', 20, 26, 28)), put(26, -22, 26, crate('gold', 20, 26, 28)), put(0, 34, 26, crate('blue', 26, 20, 28))] },
  shop: cargo('blue'),
  spare: cargo('blue'),
  engine: part('gold', 'Docker', 'ship'),
  manager: part('gold', '관리 도구', 'console'),
  dbms: part('gold', 'DBMS', 'clerk'),
  db: { label: ['데이터베이스', -132], front: 58, back: 72, size: [80, 225, 40], draw: () => drum('violet', 74, 2) },
  docs: { label: ['문서 DB', -132], front: 58, back: 72, size: [80, 170, 40], draw: () => drum('green', 74, 2) },
  stage: tower('스테이지', 'gold', 'carton'),
  // 운영체제
  disk: { label: ['디스크', -132], front: 60, back: 90, size: [85, 190, 50], draw: () => model('sand', 'platter') },
  cpu: tower('CPU', 'pink', 'chip'),
  ram: tower('메모리', 'violet', 'stick'),
  browser: tower('브라우저', 'green', 'browser'),
  music: tower('음악 앱', 'blue', 'notePhone'),
  // 쿠버네티스
  etcd: { label: ['etcd', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => drum('violet', 60, 3) },
  scheduler: tower('스케줄러', 'gold', 'clock'),
  controller: tower('컨트롤러', 'gold', 'console'),
  svcB: tower('서비스', 'violet', 'sign'),
  pod: pod('blue'),
  podB: pod('blue'),
  kubelet: tower('kubelet', 'green', 'robot'),
  svc: tower('서비스', 'violet', 'sign'),
  gateway: tower('게이트웨이', 'gold', 'gate'),
  api: part('gold', 'API 서버', 'clerk'),
  k8s: part('gold', '쿠버네티스', 'helm'),
  // 네트워크와 시스템 설계
  dns: tower('DNS 서버', 'gold', 'directory'),
  cache: { label: ['캐시', -132], front: 58, back: 72, size: [80, 190, 40], draw: () => [cylinder('gold', 44, 50), svg('path', { class: 'paint white', d: 'M4-22l-18 25h12l-6 19 20-27h-13z' })] },
  queue: tower('메시지 큐', 'violet', 'belt'),
  worker: part('green', '처리 앱', 'cog'),
  app: part('blue', '서점 앱', 'store'),
  ledger: part('green', '정산 앱', 'calculator'),
  serverC: tower('서버', 'sand', 'rack'),
  serverB: tower('서버', 'sand', 'rack'),
  server: tower('서버', 'sand', 'rack'),
  router: { label: ['공유기', -132], front: 64, back: 100, size: [95, 190, 60], draw: () => [antenna(), box('gold', 50, 50, 22, 10)] },
  balancer: tower('로드 밸런서', 'gold', 'scale'),
  firewall: tower('방화벽', 'orange', 'wall'),
  laptop: notebook('내 컴퓨터'),
  laptopB: notebook('동료 컴퓨터'),
  attacker: { label: ['공격자', 82], front: 68, back: 68, size: [100, 70, 118], draw: () => [box('sand', 54, 54, 12, 12), put(0, 0, -5, scaled(1.4, SHAPES.hooded()))] },
  junho: { label: ['준호', 82], front: 68, back: 68, size: [100, 70, 118], draw: seat('orange') },
  customer: { label: ['손님', 122], front: 102, back: 102, size: [155, 100, 158], draw: () => [box('sand', 88, 88, 12, 14), person('green', -40, 24), person('orange', 6, -34), person('blue', 40, 18), person('orange', -4, 42)] },
};
