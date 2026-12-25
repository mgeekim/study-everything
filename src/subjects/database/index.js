import { box, cylinder, iso, svg } from '../../iso.js';
import { why } from './why.js';

const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);

export const database = {
  id: 'database',
  title: '데이터베이스',
  summary: '데이터를 안전하게 저장하고, 필요한 것만 꺼내는 방법',
  color: 'var(--violet)', // style.css의 색 이름
  // 섬 위에 올릴 그림. 원점은 섬의 중심이다.
  art: () => [put(-24, -24, 12, cylinder('violet', 40, 62)), ...[-52, 0, 52].map((x, i) => put(x, 58, 12, box(['green', 'gold', 'blue'][i], 20, 20, 14, 7)))],
  lessons: [why],
  soon: ['표 이해하기', 'SQL로 대화하기', '표 연결하기', '안전하고 빠르게', '실제로 쓰기'],
};
