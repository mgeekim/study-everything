import { box, iso, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { agent } from './agent.js';
import { ask } from './ask.js';
import { mcp } from './mcp.js';
import { rag } from './rag.js';
import { safe } from './safe.js';
import { token } from './token.js';
import { tool } from './tool.js';
import { why } from './why.js';

const at = (x, y) => iso(x, y, 12).join(' ');

export const llmApp = {
  id: 'llm-app',
  title: 'LLM으로 앱 만들기',
  summary: '다음 말을 이어 쓰는 모델에게 자료와 도구를 주어, 믿고 쓸 기능으로 만드는 방법',
  color: 'var(--rose)',
  // 모델과, 모델에게 건네는 자료와 도구
  art: () => [
    svg('path', { class: 'icon', d: `M${at(-14, -14)}L${at(-58, 34)}M${at(-14, -14)}L${at(52, 40)}` }),
    put(-14, -26, 12, svg('g', { transform: 'scale(1.35)' }, ...SHAPES.robot('gold'))),
    ...[0, 14, 28].map((z, i) => put(-52, 42, 12 + z, box(['violet', 'blue', 'green'][i], 22, 22, 11, 5))),
    put(46, 46, 12, svg('g', { transform: 'scale(.9)' }, ...SHAPES.cog('blue'))),
  ],
  look: {
    names: {
      '안내 앱': 'chatPhone', '여행 앱': 'map', '손님 화면': 'browser', 모델: 'robot', '낱말 봇': 'listPhone', 안내문: 'papers', '손님 후기': 'heartPhone', '조각 창고': 'cabinet',
      '요금 계산': 'calculator', '값 검사': 'gate', 확인하기: 'lens', '한도 검사': 'scale', '거르는 모델': 'funnel', '분류하기': 'funnel', '초안 쓰기': 'receipt',
      클라이언트: 'plug', '클라이언트 1': 'plug', '클라이언트 2': 'plug', '날씨 서버': 'thermometer', '남의 서버': 'carton',
    },
    tile: (label) => (/조각/.test(label) ? 'sheet' : undefined),
    load: (p) => (/후기|안내문|조각|글|쪽|요금|지시|대목/.test(p.tag ?? '') ? 'sheet' : undefined),
  },
  lessons: [why, token, ask, rag, tool, agent, mcp, safe],
  soon: [],
};
