import { box, onFace, put, svg } from '../../iso.js';
import { control } from './control.js';
import { flow } from './flow.js';
import { gate } from './gate.js';
import { lifecycle } from './lifecycle.js';
import { promise } from './promise.js';
import { quality } from './quality.js';
import { walkAaa } from './walk-aaa.js';
import { walkBoot } from './walk-boot.js';
import { walkBuffer } from './walk-buffer.js';
import { walkDriver } from './walk-driver.js';
import { walkFmq } from './walk-fmq.js';
import { walkHal } from './walk-hal.js';
import { walkMetadata } from './walk-metadata.js';
import { walkOpen } from './walk-open.js';
import { walkRequest } from './walk-request.js';
import { walkResult } from './walk-result.js';
import { walkShot } from './walk-shot.js';


export const cameraDev = {
  id: 'camera-dev',
  title: '안드로이드 카메라 (개발자)',
  summary: '앱, 프레임워크, HAL 개발자의 자리에 차례로 앉아 보는 깊은 이야기',
  color: 'var(--olive)',
  // 세 개발자가 맡은 층
  art: () => [
    put(0, 0, 0, box('green', 56, 56, 20, 10)),
    put(0, 0, 24, box('gold', 56, 56, 20, 10)),
    put(0, 0, 48, box('blue', 56, 56, 20, 10)),
    onFace(-56, 56, 68,
      ...[10, 34, 58].map((y) => svg('path', { class: 'icon', d: `M44 ${y - 5}l-6 5l6 5M62 ${y - 5}l6 5l-6 5` }))),
  ],
  look: {
    names: { CameraService: 'clerk', CameraProviderManager: 'classcard', ProcessBlock: 'cog', RequestProcessor: 'cog', AidlCameraDevice: 'plug', AidlCameraDeviceSession: 'plug', controller: 'classcard', scheduler: 'cog', stage: 'belt', 'imx219.c': 'connector', CameraFlashlight: 'power', CameraMetadataNative: 'papers', 'CaptureRequest.Builder': 'papers', CaptureResult: 'papers', 'adb shell': 'terminal', ImageReader: 'frame', ZslBufferManager: 'frame', PreviewFrameSpacer: 'clock', mResultQueue: 'belt', CameraManager: 'braces', '앱의 콜백': 'bell' },
    tile: (label) => (/버퍼|장 |장$|미리보기|JPEG|^$/.test(label) ? 'photo' : undefined),
    load: (p) => (/^(sensor|isp)/.test(p.from) ? 'photo' : 'ticket'),
  },
  lessons: [lifecycle, control, flow, gate, promise, quality, walkOpen, walkRequest, walkResult, walkHal, walkBoot, walkMetadata, walkFmq, walkBuffer, walkAaa, walkShot, walkDriver],
  soon: [],
};
