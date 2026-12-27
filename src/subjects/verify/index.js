import { box, iso, person, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { ci } from './ci.js';
import { evals } from './evals.js';
import { review } from './review.js';
import { spec } from './spec.js';
import { test } from './test.js';
import { whole } from './whole.js';
import { why } from './why.js';

const at = (x, y, z = 12) => iso(x, y, z).join(' ');

export const verify = {
  id: 'verify',
  title: 'AI가 짠 코드 검증하기',
  summary: '약속, 테스트, 리뷰, 자동 검사, 평가로 그럴듯한 코드가 맞는지 확인하는 방법',
  color: 'var(--sky)',
  // 로봇이 내민 코드에 붙은 확인 표시와 사람
  art: () => [
    put(-50, -30, 12, svg('g', { transform: 'scale(1.2)' }, ...SHAPES.robot('blue'))),
    svg('path', { class: 'icon', d: `M${at(-26, -10)}L${at(-2, 8)}` }),
    put(14, 6, 12, box('green', 46, 46, 14, 8)),
    svg('path', { class: 'icon', d: `M${at(2, 8, 26)}L${at(12, 16, 26)}L${at(28, -8, 26)}` }),
    put(62, 58, 12, person('orange')),
  ],
  look: {
    names: {
      'AI 에이전트': 'robot', '코드 저장소': 'cabinet', '코드 변경': 'papers', '검사 기계': 'console', 테스트: 'scale', '새 서버': 'rack', '옛 서버': 'rack', 출구: 'gate',
      '패키지 창고': 'store', '안내 봇': 'robot', '부탁하는 글': 'directory', '채점 모델': 'robot', 문제집: 'books', '비밀 금고': 'safe', 울타리: 'wall', '리뷰 도우미': 'lens', '정답 규칙': 'scale',
    },
    tile: (label) => (/파일|테스트|코드/.test(label) ? 'sheet' : undefined),
    load: (p) => (/패키지|나쁜/.test(p.tag ?? '') ? 'crate' : p.kind === 'write' ? 'sheet' : undefined),
  },
  lessons: [why, spec, test, review, ci, evals, whole],
  soon: [],
};
