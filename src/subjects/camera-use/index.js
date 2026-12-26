import { box, onFace, put, svg } from '../../iso.js';
import { adjust } from './adjust.js';
import { outside } from './outside.js';
import { shoot } from './shoot.js';


export const cameraUse = {
  id: 'camera-use',
  title: '안드로이드 카메라 (사용 사례)',
  summary: '화면을 누르고 셔터를 누르고 메신저로 보낼 때 폰 안에서 차례로 일어나는 일',
  color: 'var(--slab)',
  // 초점 네모와 셔터 버튼이 보이는 카메라 앱 화면
  art: () => [
    put(6, 14, 12, box('blue', 52, 9, 116, 13)),
    onFace(-46, 23, 128,
      svg('rect', { class: 'glass', x: 7, y: 8, width: 90, height: 100, rx: 9 }),
      svg('path', { class: 'icon', d: 'M34 36v-9h9M61 27h9v9M70 54v9h-9M43 63h-9v-9' }),
      svg('circle', { class: 'app-icon gold', cx: 52, cy: 45, r: 7 }),
      svg('circle', { class: 'app-icon red', cx: 52, cy: 88, r: 11 })),
  ],
  look: {
    names: { 메신저: 'chatPhone', '미디어 저장소': 'cabinet' },
    load: (p) => (/^(sensor|isp)/.test(p.from) ? 'photo' : 'ticket'),
  },
  lessons: [adjust, shoot, outside],
  soon: [],
};
