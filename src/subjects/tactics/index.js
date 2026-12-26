import { person, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { change } from './change.js';
import { choose } from './choose.js';
import { detect } from './detect.js';
import { guard } from './guard.js';
import { people } from './people.js';
import { prevent } from './prevent.js';
import { recover } from './recover.js';
import { ship } from './ship.js';
import { speed } from './speed.js';
import { why } from './why.js';

export const tactics = {
  id: 'tactics',
  title: '아키텍처 전술',
  summary: '빠르고, 멈추지 않고, 고치기 쉬운 시스템을 만드는 작은 결정들',
  color: 'var(--tan)',
  // 병원 앞에 세운 저울. 하나를 얻으면 하나를 치른다
  art: () => [
    put(-58, 6, 12, svg('g', { transform: 'scale(1.25)' }, ...SHAPES.hospital('gold'))),
    put(38, -44, 12, svg('g', { transform: 'scale(1.35)' }, ...SHAPES.scale('blue'))),
    person('green', 44, 62),
  ],
  look: {
    names: {
      의사: 'doctor', '접수 창구': 'clerk', '알림 서버': 'bell', '결제 회사': 'bank', 감시자: 'console',
      '투표 받는 곳': 'funnel', '추천 서버': 'heartPhone', '병원 달력': 'papers', '알림 창구': 'clerk', '문자 회사': 'chatPhone', '앱 알림': 'bell', 중개자: 'plug', '가 보험사': 'building', '나 보험사': 'building',
      '예약 화면': 'listPhone', 병원: 'hospital', '새 병원': 'hospital', '옛 병원': 'hospital', '문 하나': 'gate', '확인 창구': 'clerk', '진료 기록': 'cabinet', '감사 기록': 'papers',
      '시험 도구': 'robot', '가짜 알림': 'bell', '가짜 결제': 'bank', 시계: 'clock', '금요일 녹화': 'reels', '배포 도구': 'truck', '약 넣는 기계': 'drip', '환자 휴대폰': 'battery',
      '평가하는 자리': 'scale', '결정 기록': 'papers', '느린 길': 'sign', '빠른 길': 'sign', '계산기 1': 'calculator', '계산기 2': 'calculator', '계산기 3': 'calculator', '다른 환자': 'listPhone',
    },
    tile: (label) => (/예약$|순서대로|요청/.test(label) ? 'envelope' : /코드|디스크|시나리오|모습/.test(label) ? 'sheet' : undefined),
    load: (p) => (p.tag === '박동' ? 'heart' : /버전|꾸러미/.test(p.tag) ? 'crate' : 'sheet'),
  },
  lessons: [why, detect, recover, prevent, speed, change, guard, ship, people, choose],
  soon: [],
};
