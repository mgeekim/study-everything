import { box, put } from '../../iso.js';
import { graph } from './graph.js';
import { hash } from './hash.js';
import { list } from './list.js';
import { pick } from './pick.js';
import { queue } from './queue.js';
import { sort } from './sort.js';
import { tree } from './tree.js';
import { why } from './why.js';

const pack = (x, y, z, tone) => put(x, y, z, box(tone, 19, 19, 15, 6));

export const algo = {
  id: 'algo',
  title: '자료구조와 알고리즘',
  summary: '택배 상자를 어떻게 놓아두느냐에 따라 찾고 꺼내고 줄 세우는 일이 달라지는 까닭',
  color: 'var(--steel)',
  // 뒤에는 쌓은 상자, 앞에는 나란히 놓은 상자. 하나를 골라 들어 올렸다
  art: () => [
    ...['violet', 'gold', 'violet'].map((tone, i) => pack(20, -46, 12 + i * 15, tone)),
    pack(-46, 40, 12, 'violet'), pack(0, 40, 30, 'green'), pack(46, 40, 12, 'violet'),
  ],
  look: { names: { '31번': 'carton', '17번': 'carton', '45번': 'carton', '가 센터': 'store', '나 센터': 'store', '다 센터': 'store', '라 센터': 'store' } },
  lessons: [why, list, hash, queue, sort, tree, graph, pick],
  soon: [],
};
