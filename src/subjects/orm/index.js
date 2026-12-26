import { box, cylinder, onFace, put, svg } from '../../iso.js';
import { compare } from './compare.js';
import { migrate } from './migrate.js';
import { query } from './query.js';
import { schema } from './schema.js';
import { start } from './start.js';
import { teammate } from './teammate.js';
import { version } from './version.js';


export const orm = {
  id: 'orm',
  title: '타입스크립트 ORM',
  summary: 'Prisma와 Drizzle로 웹페이지에 DB를 들이고, 표를 안전하게 바꾸는 방법',
  color: 'var(--write)',
  // 코드가 적힌 종이와 DB 원통을 잇는 블록
  art: () => [
    put(44, -44, 12, cylinder('violet', 34, 52)),
    put(0, 0, 12, box('gold', 24, 24, 26, 7)),
    put(-34, 46, 12, box('paper', 46, 6, 66, 6)),
    onFace(-80, 52, 78, svg('path', { class: 'icon', d: 'M28 20l-12 13 12 13M64 20l12 13-12 13M52 16L40 50' })),
  ],
  look: {
    names: { registry: 'books', ORM: 'console', 'ORM 명령': 'terminal', 'Git 저장소': 'cloud', '배포 도구': 'truck', '프로젝트 폴더': 'papers' },
    tile: (label) => (/책|books/.test(label) ? 'book' : undefined),
    load: () => 'sheet',
  },
  lessons: [start, schema, migrate, query, version, compare, teammate],
  soon: [],
};
