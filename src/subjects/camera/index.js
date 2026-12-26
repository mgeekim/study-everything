import { box, onFace, put, svg } from '../../iso.js';
import { aaa } from './aaa.js';
import { api } from './api.js';
import { app } from './app.js';
import { bringup } from './bringup.js';
import { buffer } from './buffer.js';
import { debug } from './debug.js';
import { hal } from './hal.js';
import { hardware } from './hardware.js';
import { inside } from './inside.js';
import { map } from './map.js';
import { multi } from './multi.js';
import { photo } from './photo.js';
import { preview } from './preview.js';
import { request } from './request.js';
import { service } from './service.js';
import { shared } from './shared.js';
import { shot } from './shot.js';
import { stream } from './stream.js';
import { words } from './words.js';


export const camera = {
  id: 'camera',
  title: '안드로이드 카메라',
  summary: '앱에서 프레임워크, HAL, 센서까지 사진 한 장이 지나가는 길',
  color: 'var(--green)',
  // 뒷면의 카메라가 보이게 세운 폰
  art: () => [
    put(6, 14, 12, box('green', 52, 9, 112, 13)),
    onFace(-46, 23, 124,
      svg('rect', { class: 'bump', x: 9, y: 9, width: 70, height: 66, rx: 15 }),
      ...[[28, 27], [28, 57], [58, 42]].map(([x, y]) => svg('g', { class: 'lens', transform: `translate(${x} ${y})` }, svg('circle', { r: 13 }), svg('circle', { r: 7 }), svg('circle', { r: 2, cx: -2.5, cy: -2.5 }))),
      svg('circle', { class: 'flash', cx: 59, cy: 20, r: 4 })),
  ],
  look: {
    names: { CameraX: 'camera', '카메라 확장': 'frame', VTS: 'lens' },
    tile: (label) => (/버퍼|이미지|프레임|미리보기|찍힌|메모리$/.test(label) ? 'photo' : undefined),
    load: (p) => p.load ?? (/^(sensor|isp)/.test(p.from) ? 'photo' : 'ticket'), // 층 사이에는 이미지가 아니라 번호표가 오간다
  },
  lessons: [map, photo, words, api, app, preview, service, request, buffer, stream, hal, inside, shared, hardware, bringup, aaa, shot, multi, debug],
  soon: [],
};
