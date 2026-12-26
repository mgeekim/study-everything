// ORM 레슨들이 함께 쓰는 배치와 도구
import { answer, ask, write } from '../../story.js';
import { fork, row, timeline } from '../kit.js';

export { fork, marked, row, still, timeline } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '파일' };
export const file = write;

// 서버 안의 서점 앱이 ORM을 거쳐 DB와 이야기한다
export const CALL = { ...row('app', 'registry', 'db'), labels: { registry: 'ORM' } };
export const SITE = { ...row('browser', 'app', 'registry', 'db'), labels: { registry: 'ORM' }, zones: [{ label: '서버', at: [-92, -652, 92, -188], side: true }] };
// 앱이 부탁하면 ORM이 SQL로 바꿔 묻고, 답을 객체로 바꿔 준다. at + 4.6에 끝난다
export const talk = (at, tag, back = '객체', sql = 'SQL') => [ask('app', 'registry', at, tag), ask('registry', 'db', at + 1.1, sql), answer('db', 'registry', at + 2.5, '행'), answer('registry', 'app', at + 3.6, back)];

// 내 컴퓨터와 서버가 저마다의 DB를 쓴다
export const PLACES = {
  things: { laptop: [0, 0], db: [0, -290], server: [-290, 0], docs: [-290, -290] },
  links: [['laptop', 'db'], ['server', 'docs']],
  labels: { db: '내 DB', docs: '운영 DB', server: '운영 서버' },
};

// 내 컴퓨터에서 하는 일: 파일 받기, DB에 바로 맞추기, ORM 명령으로 파일 만들기와 DB에 적용하기
export const DESK = { ...row('hub', 'laptop', 'db'), labels: { hub: 'Git 저장소', db: '내 DB' } };
export const APPLY = { ...row('laptop', 'db'), labels: { db: '내 DB' } };
export const MAKE = { ...row('laptop', 'registry', 'file'), labels: { registry: 'ORM 명령', file: '마이그레이션' } };
export const RUN = { ...row('laptop', 'registry', 'db'), labels: { registry: 'ORM 명령', db: '내 DB' } };
export const DEPLOY = { ...fork('server', 'hub', 'docs'), labels: { server: '배포 도구', hub: 'Git 저장소', docs: '운영 DB' } };

// 순서대로 나타나는 블록과, 같은 시각에 채워지는 카드
export const flow = (label, title, cols, rows, each = 0.7) => ({
  things: {}, trays: [{ label, at: [0, 0], lines: rows.map(([name], i) => ({ cells: [name], at: 0.4 + i * each, state: 'new' })) }],
  cards: [{ title, cols, lines: timeline(rows.map(([, ...cells], i) => [cells, 0.4 + i * each])) }],
});
