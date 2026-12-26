import { box, cylinder, onFace, put, svg } from '../../iso.js';
import { design } from './design.js';
import { group } from './group.js';
import { join } from './join.js';
import { kinds } from './kinds.js';
import { knowhow } from './knowhow.js';
import { real } from './real.js';
import { safe } from './safe.js';
import { schema } from './schema.js';
import { shared } from './shared.js';
import { sql } from './sql.js';
import { tables } from './tables.js';
import { why } from './why.js';


export const database = {
  id: 'database',
  title: '데이터베이스',
  summary: '데이터를 안전하게 저장하고, 필요한 것만 꺼내는 방법',
  color: 'var(--violet)', // style.css의 색 이름
  // 섬 위에 올릴 그림. 원점은 섬의 중심이다.
  // 원판을 쌓은 DB 원통과 표
  art: () => [
    ...[0, 25, 50].map((z) => put(-26, -34, 12 + z, cylinder('violet', 44, 20))),
    put(16, 58, 12, box('paper', 50, 6, 64, 6)),
    onFace(-34, 64, 76, svg('path', { class: 'table-head', d: 'M6 7H94V23H6Z' }), svg('path', { class: 'table-line', d: 'M6 23H94M6 36H94M6 49H94M34 7V58M64 7V58' })),
  ],
  look: {
    names: { '모아 둔 데이터': 'papers' },
    tile: (label) => (/책/.test(label) ? 'book' : /주문/.test(label) ? 'sheet' : /고객|회원/.test(label) ? 'disc' : undefined),
    load: () => 'row',
  },
  lessons: [why, tables, sql, join, group, design, safe, shared, knowhow, schema, kinds, real],
  soon: [],
};
