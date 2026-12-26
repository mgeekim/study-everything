import { box, iso, put, svg } from '../../iso.js';
import { file } from './file.js';
import { io } from './io.js';
import { memory } from './memory.js';
import { process } from './process.js';
import { schedule } from './schedule.js';
import { talk } from './talk.js';
import { thread } from './thread.js';
import { why } from './why.js';

const pins = [-36, -12, 12, 36].flatMap((v) => [`M${iso(v, 62, 8)}L${iso(v, 82, 8)}`, `M${iso(62, v, 8)}L${iso(82, v, 8)}`, `M${iso(v, -62, 8)}L${iso(v, -82, 8)}`, `M${iso(-62, v, 8)}L${iso(-82, v, 8)}`]).join('');

export const os = {
  id: 'os',
  title: '운영체제',
  summary: '여러 앱이 CPU와 메모리와 디스크를 나눠 쓰면서도 서로 부딪치지 않는 까닭',
  color: 'var(--pink)',
  // 다리가 달린 칩 위에 앉은 창 두 개
  art: () => [
    svg('path', { class: 'icon antenna', d: pins }),
    put(0, 0, 0, box('pink', 62, 62, 18, 8)),
    put(-26, -14, 18, box('blue', 20, 34, 26, 6)),
    put(28, 10, 18, box('green', 20, 34, 16, 6)),
  ],
  look: {
    names: { 자식: 'terminal', '민지의 앱': 'gridPhone', '준호의 앱': 'gridPhone', '손님 1': 'browser', '손님 2': 'browser', 셸: 'terminal', cat: 'terminal', ls: 'terminal', sort: 'terminal', '잠금 A': 'lock', '잠금 B': 'lock', '음악 앱의 장부': 'papers', '브라우저의 장부': 'papers', '스레드 1': 'cog', '스레드 2': 'cog' },
    tile: (label) => (/폴더/.test(label) ? 'sheet' : undefined),
  },
  lessons: [why, process, thread, schedule, memory, file, talk, io],
  soon: [],
};
