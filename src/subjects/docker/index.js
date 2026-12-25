import { box, crate, iso, onFace, svg } from '../../iso.js';
import { build } from './build.js';
import { compose } from './compose.js';
import { connect } from './connect.js';
import { real } from './real.js';
import { run } from './run.js';
import { why } from './why.js';

const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);

export const docker = {
  id: 'docker',
  title: 'Docker',
  summary: '앱을 필요한 것과 함께 담아, 어디서나 똑같이 실행하는 방법',
  color: 'var(--blue)',
  // 컨테이너를 싣고 가는 고래
  art: () => [
    put(-84, 0, 44, box('blue', 14, 36, 12, 9)),
    put(-72, 0, 14, box('blue', 14, 12, 34, 8)),
    put(12, 0, 12, box('blue', 70, 38, 40, 20)),
    onFace(-58, 38, 52, svg('circle', { class: 'eye', cx: 104, cy: 15, r: 4.5 }), svg('path', { class: 'icon', d: 'M90 26q12 9 24 3' })),
    ...[['violet', -20], ['gold', 16], ['green', 52]].map(([tone, x]) => put(x, 0, 52, crate(tone, 16, 27, 26))),
    put(16, 0, 78, crate('red', 16, 27, 26)),
  ],
  lessons: [why, run, build, connect, compose, real],
  soon: [],
};
