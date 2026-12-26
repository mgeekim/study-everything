import { box, iso, put, svg } from '../../iso.js';
import { branch } from './branch.js';
import { commit } from './commit.js';
import { history } from './history.js';
import { inside } from './inside.js';
import { remote } from './remote.js';
import { undo } from './undo.js';
import { why } from './why.js';

const at = (x, y) => iso(x, y, 14).join(' ');

export const git = {
  id: 'git',
  title: 'Git',
  summary: '바꾼 이유를 남기고, 언제든 돌아가고, 여럿이 함께 고치는 방법',
  color: 'var(--teal)',
  // 한 줄에서 갈라졌다가 다시 만나는 커밋
  art: () => [
    svg('path', { class: 'icon', d: `M${at(-78, -30)}L${at(78, -30)}M${at(-30, -30)}L${at(-8, 42)}L${at(38, 42)}L${at(78, -30)}` }),
    ...[-78, -26, 26, 78].map((x) => put(x, -30, 12, box(x === 78 ? 'green' : 'teal', 17, 17, 20, 7))),
    ...[-8, 38].map((x) => put(x, 42, 12, box('gold', 17, 17, 20, 7))),
  ],
  look: {
    names: { '원격 저장소': 'cloud', GitHub: 'cloud', '원래 저장소': 'cloud', '내 fork': 'cloud', '공유 폴더': 'cabinet', stash: 'cabinet', '작업 폴더': 'papers' },
    tile: (label) => (/^(main|cart|옛|새|커밋|merge|rebase)/.test(label) ? 'disc' : /파일|폴더|blob|tree/.test(label) ? 'sheet' : undefined), // 커밋은 원판
    load: (p) => (/\./.test(p.tag) ? 'sheet' : 'block'),
  },
  lessons: [why, commit, inside, branch, undo, remote, history],
  soon: [],
};
