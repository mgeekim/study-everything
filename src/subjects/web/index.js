import { box, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { effect } from './effect.js';
import { loop } from './loop.js';
import { page } from './page.js';
import { paint } from './paint.js';
import { react } from './react.js';
import { server } from './server.js';
import { speed } from './speed.js';

export const web = {
  id: 'web',
  title: '브라우저와 React',
  summary: '글이 화면이 되고, 누르면 바뀌고, 상태를 따라 다시 그려지는 일',
  color: 'var(--lemon)',
  // 브라우저 창과 그 앞에 쌓인 화면 조각
  art: () => [
    put(-8, -26, 12, svg('g', { transform: 'scale(1.35)' }, ...SHAPES.browser('gold'))),
    ...[['green', -34], ['blue', 4], ['gold', 42]].map(([color, x]) => put(x, 50, 12, box(color, 15, 15, 14, 4))),
  ],
  look: {
    names: { 브라우저: 'browser', 'HTML 나무': 'directory', 화면: 'frame', '메인 스레드': 'cog', '할 일 줄': 'belt', '급한 줄': 'belt', 타이머: 'clock', 워커: 'cog', 상태: 'papers', 컴포넌트: 'braces', React: 'console', '서버 컴포넌트': 'braces', '채팅 서버': 'chatPhone' },
    load: (p) => (p.kind === 'write' ? 'sheet' : undefined),
  },
  lessons: [page, paint, loop, react, effect, speed, server],
  soon: [],
};
