import { box, crate, iso, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { attack } from './attack.js';
import { choose } from './choose.js';
import { proof } from './proof.js';
import { recall } from './recall.js';
import { update } from './update.js';
import { version } from './version.js';
import { why } from './why.js';

const at = (x, y) => iso(x, y, 12).join(' ');

export const supply = {
  id: 'supply',
  title: '가져다 쓰는 코드와 공급망',
  summary: '남이 만든 코드를 고르고, 똑같이 받고, 나쁜 것이 섞였을 때 빨리 빼내는 방법',
  color: 'var(--clay)',
  // 여러 곳에서 온 상자가 로봇 하나로 모인다. 하나는 빨갛다
  art: () => [
    svg('path', { class: 'icon', d: `M${at(-50, -50)}L${at(20, 20)}M${at(6, -56)}L${at(20, 20)}M${at(-56, 6)}L${at(20, 20)}` }),
    ...[[-50, -50, 'blue'], [10, -56, 'red'], [-56, 10, 'gold']].map(([x, y, tone]) => put(x, y, 12, crate(tone, 18, 18, 20))),
    put(26, 26, 12, box('sand', 32, 32, 10, 8)),
    put(26, 26, 22, svg('g', { transform: 'scale(1.1)' }, ...SHAPES.robot('green'))),
  ],
  look: {
    names: {
      '만든 이': 'clerk', '조립 기계': 'belt', '로봇 앱': 'robot', '시계 앱': 'clock', 목소리: 'soundPhone', 불빛: 'power', '소리 섞기': 'console', '숫자 다듬기': 'calculator', '다듬기 1': 'calculator', '다듬기 2': 'calculator',
      '옛 버튼': 'power', 목쇼리: 'soundPhone', '사내 창고': 'cabinet', '열쇠 상자': 'safe', '신분 창구': 'gate', '잠금 파일': 'lock', 성분표: 'receipt', '구멍 목록': 'directory', '갱신 도구': 'truck', 시험: 'lens',
    },
    load: (p) => (/열쇠|표$|증명|비밀번호|조건/.test(p.tag ?? '') ? 'ticket' : /번호|이름|받은|든 것|날|뒤|코드|고칠|통과|한 줄|인사말|고정|바로/.test(p.tag ?? '') ? 'sheet' : 'crate'),
  },
  lessons: [why, version, choose, update, attack, proof, recall],
  soon: [],
};
