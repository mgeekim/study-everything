import { box, cylinder, iso, svg } from '../../iso.js';
import { aaa } from './aaa.js';
import { app } from './app.js';
import { buffer } from './buffer.js';
import { debug } from './debug.js';
import { hal } from './hal.js';
import { hardware } from './hardware.js';
import { map } from './map.js';
import { multi } from './multi.js';
import { request } from './request.js';
import { service } from './service.js';
import { shot } from './shot.js';

const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);

export const camera = {
  id: 'camera',
  title: '안드로이드 카메라',
  summary: '앱에서 프레임워크, HAL, 센서까지 사진 한 장이 지나가는 길',
  color: 'var(--green)',
  art: () => [put(0, 0, 12, box('sand', 62, 62, 22, 12)), put(0, 0, 34, cylinder('blue', 44, 30)), put(0, 0, 64, cylinder('violet', 26, 10))],
  lessons: [map, app, service, request, buffer, hal, hardware, aaa, shot, multi, debug],
  soon: [],
};
