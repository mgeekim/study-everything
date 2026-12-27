import { box, iso, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { cost } from './cost.js';
import { iac } from './iac.js';
import { place } from './place.js';
import { rent } from './rent.js';
import { ship } from './ship.js';
import { store } from './store.js';
import { why } from './why.js';

const at = (x, y, z = 12) => iso(x, y, z).join(' ');

export const cloud = {
  id: 'cloud',
  title: '클라우드에 올리기',
  summary: '남의 컴퓨터를 빌려 서비스를 올리고, 그 모습을 글로 적어 똑같이 다시 만드는 방법',
  color: 'var(--cloud)',
  // 구름에서 빌린 서버 두 대
  art: () => [
    svg('path', { class: 'icon', d: `M${at(-10, -40)}L${at(-46, 40)}M${at(-10, -40)}L${at(46, 24)}` }),
    put(-10, -50, 12, svg('g', { transform: 'scale(1.5)' }, ...SHAPES.cloud('blue'))),
    put(-46, 48, 12, box('violet', 20, 20, 34, 5)),
    put(46, 32, 12, box('green', 20, 20, 34, 5)),
  ],
  look: {
    names: {
      '참가자 폰': 'gridPhone', 클라우드: 'cloud', 계량기: 'calculator', 청구서: 'receipt', '접수 함수': 'braces', '접수 앱': 'terminal', '신분 창구': 'lock', '파일 창고': 'cabinet',
      '코드 저장소': 'books', '설계 파일': 'papers', 도구: 'console', '상태 장부': 'directory', '자동 빌드': 'robot', 보관함: 'carton', '예산 알림': 'bell', 시계: 'clock',
    },
    tile: (label) => (/신청서|사진|백업/.test(label) ? 'sheet' : undefined),
    load: (p) => (/v1/.test(p.tag ?? '') ? 'crate' : /사진|원본|작은/.test(p.tag ?? '') ? 'photo' : /표$|열쇠/.test(p.tag ?? '') ? 'ticket' : 'sheet'),
  },
  lessons: [why, rent, place, store, iac, ship, cost],
  soon: [],
};
