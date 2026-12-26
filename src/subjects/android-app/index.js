import { box, onFace, put, svg } from '../../iso.js';
import { devices } from './devices.js';
import { fast } from './fast.js';
import { flow } from './flow.js';
import { parts } from './parts.js';
import { release } from './release.js';
import { safe } from './safe.js';
import { state } from './state.js';
import { store } from './store.js';

const part = (tone, x, y, width, height) => svg('rect', { class: `app-icon ${tone}`, x, y, width, height, rx: 5 });

export const androidApp = {
  id: 'android-app',
  title: '안드로이드 앱 만들기',
  summary: '화면 그리기부터 데이터, 안전, 속도, 출시까지 앱을 만들 때 신경 쓸 것들',
  color: 'var(--aqua)',
  // 화면 조각을 맞춰 가는 폰. 마지막 조각은 아직 밖에 있다
  art: () => [
    put(6, 14, 12, box('sand', 52, 9, 116, 13)),
    onFace(-46, 23, 128,
      svg('rect', { class: 'glass', x: 7, y: 8, width: 90, height: 100, rx: 9 }),
      part('blue', 14, 15, 76, 14), part('gold', 14, 35, 35, 28), part('green', 55, 35, 35, 28),
      svg('path', { class: 'icon', d: 'M16 74h72M16 84h50', 'stroke-dasharray': '6 6' })),
    put(50, 68, 12, box('orange', 34, 12, 16, 6)),
  ],
  lessons: [state, parts, flow, store, devices, safe, fast, release],
  soon: [],
};
