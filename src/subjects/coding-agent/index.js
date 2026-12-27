import { box, iso, person, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { context } from './context.js';
import { many } from './many.js';
import { own } from './own.js';
import { power } from './power.js';
import { rules } from './rules.js';
import { task } from './task.js';
import { why } from './why.js';

const at = (x, y, z = 12) => iso(x, y, z).join(' ');

export const codingAgent = {
  id: 'coding-agent',
  title: 'AI 코딩 에이전트와 일하기',
  summary: '코드를 읽고 고치고 실행하는 에이전트에게 알맞은 일과 자료와 권한을 주는 방법',
  color: 'var(--cyan)',
  // 사람이 에이전트에게 맡기고, 에이전트가 파일 더미를 고친다
  art: () => [
    svg('path', { class: 'icon', d: `M${at(-6, 60)}L${at(-6, -60)}` }),
    put(-6, -66, 12, box('violet', 26, 26, 14, 7)),
    put(-6, -66, 26, svg('g', {}, ...SHAPES.papers())),
    put(-6, 0, 12, svg('g', { transform: 'scale(1.25)' }, ...SHAPES.robot('green'))),
    put(-6, 70, 12, person('orange')),
  ],
  look: {
    names: {
      에이전트: 'robot', '어제의 대화': 'robot', '오늘의 대화': 'robot', '에이전트 A': 'robot', '에이전트 B': 'robot', '찾는 에이전트': 'lens', '살피는 에이전트': 'lens',
      '채팅 AI': 'browser', 'AI 모델': 'cloud', 저장소: 'cabinet', 테스트: 'scale', 안내문: 'directory', 메모: 'papers', '코드 변경': 'papers',
      '문자 서비스': 'chatPhone', '가짜 문자': 'terminal', '막는 설정': 'wall', '비밀 금고': 'safe', '앱 서버': 'rack', 'MCP 서버': 'plug', '할 일 목록': 'listPhone',
      '보낼 목록': 'papers', '알림 폴더': 'carton', '엑셀 폴더': 'carton',
    },
    tile: (label) => (/파일/.test(label) ? 'sheet' : undefined),
    load: (p) => (/문구|통$|보내지 마/.test(p.tag ?? '') ? 'envelope' : 'sheet'),
  },
  lessons: [why, context, rules, task, power, many, own],
  soon: [],
};
