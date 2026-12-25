import { box, iso, onFace, svg } from '../../iso.js';
import { binder } from './binder.js';
import { boot } from './boot.js';
import { draw } from './draw.js';
import { launch } from './launch.js';
import { life } from './life.js';
import { map } from './map.js';
import { rest } from './rest.js';
import { thread } from './thread.js';

const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);
const icon = (x, y, tone) => svg('rect', { class: `app-icon ${tone}`, x, y, width: 20, height: 20, rx: 6 });

export const android = {
  id: 'android',
  title: '안드로이드 시스템',
  summary: '전원 버튼부터 앱이 뜨고 화면이 그려져 잠들 때까지, 폰 안의 하루',
  color: 'var(--orange)',
  // 앱 아이콘이 보이게 세운 폰
  art: () => [
    put(6, 14, 12, box('sand', 52, 9, 116, 13)),
    onFace(-46, 23, 128,
      svg('rect', { class: 'glass', x: 7, y: 8, width: 90, height: 100, rx: 9 }),
      ...['blue', 'green', 'gold', 'red', 'violet', 'orange'].map((tone, i) => icon(15 + (i % 3) * 27, 18 + Math.floor(i / 3) * 28, tone)),
      svg('path', { class: 'icon', d: 'M38 98h28' })),
  ],
  lessons: [map, boot, launch, binder, life, thread, draw, rest],
  soon: [],
};
