import { crate, iso, svg } from '../../iso.js';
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
  art: () => [put(-34, -36, 12, crate('violet', 30, 40, 38)), put(38, -36, 12, crate('gold', 30, 40, 38)), put(0, 46, 12, crate('blue', 40, 30, 38)), put(0, -36, 50, crate('green', 30, 40, 38))],
  lessons: [why, run, build, connect, compose, real],
  soon: [],
};
