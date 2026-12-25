import { timeline } from '../kit.js';
import { commit, legend, main, push } from './kit.js';

export const inside = {
  id: 'inside',
  title: '커밋의 속 들여다보기',
  summary: '내용으로 만든 번호, blob과 tree, 부모, 브랜치와 HEAD는 이름표',
  legend,
  steps: [
    {
      kind: '개념', short: '번호', title: '번호는 내용에서 나옵니다',
      body: ['Git은 내용을 계산해 40자리 번호를 만듭니다. 이것이 <strong>해시</strong>입니다. 순서대로 매긴 번호가 아닙니다.', '한 글자만 달라도 전혀 다른 번호가 나오고, 같은 내용이면 누구의 컴퓨터에서든 같은 번호가 나옵니다. 보통 앞의 7자리만 씁니다.'],
      things: { file: [0, 0], db: [0, -290] }, links: [['file', 'db']], labels: { file: 'a.txt', db: '저장소' }, packets: [push('file', 'db', 0.4, 'hello')],
      cards: [{ title: '내용과 번호', cols: ['내용', '번호'], lines: timeline([[['hello', 'ce01362'], 1.4], [['hello (다른 파일)', 'ce01362'], 2, '똑같음'], [['hellp', '전혀 다른 번호'], 2.6, '', 'checking']]) }],
    },
    {
      kind: '개념', short: 'blob', title: '파일의 내용만 담습니다',
      body: ['파일의 내용은 <strong>blob</strong>이라는 덩어리로 저장합니다. 여기에는 이름도 폴더도 없고, 오직 내용만 있습니다.', '내용이 같은 파일 둘은 번호가 같으니 <strong>한 번만</strong> 저장됩니다. 이름은 다른 곳에 적어 둡니다.'],
      things: {}, trays: [{ label: '파일', at: [0, 190], lines: [{ cells: ['a', 'ce01362'], tile: 'a' }, { cells: ['b', 'ce01362'], tile: 'b' }] }, { label: 'blob', at: [31, 0], back: true, lines: [{ cells: ['ce01362'], tile: 'ce0', at: 0.6, state: 'new' }] }], joins: [{ from: [0, 0], to: [1, 0], at: 1.2 }, { from: [0, 1], to: [1, 0], at: 1.8 }],
      cards: [{ title: '두 파일, 내용은 하나', cols: ['파일', 'blob'], lines: timeline([[['a.txt', 'ce01362'], 1.2], [['b.txt', 'ce01362'], 1.8, '같은 것']]) }],
    },
    {
      kind: '개념', short: 'tree', title: '이름과 자리는 목록에 적습니다',
      body: ['<strong>tree</strong>는 폴더 하나의 목록입니다. 어떤 이름이 어떤 blob을 가리키는지, 안에 어떤 폴더(tree)가 있는지 적습니다.', '파일 이름을 바꾸면 tree만 새로 만들어지고 blob은 그대로입니다.'],
      things: {}, trays: [{ label: 'tree', at: [0, 190], lines: [{ cells: ['a', 'ce0'], tile: 'a' }, { cells: ['b', 'ce0'], tile: 'b' }, { cells: ['src', 'a80'], tile: 'src' }] }, { label: 'blob과 tree', at: [31, 0], back: true, lines: [{ cells: ['ce0'], tile: 'ce0' }, { cells: ['a80'], tile: 'a80' }] }], joins: [{ from: [0, 0], to: [1, 0], at: 0.6 }, { from: [0, 1], to: [1, 0], at: 1.1 }, { from: [0, 2], to: [1, 1], at: 1.6 }],
      cards: [{ title: '맨 위 폴더의 tree', cols: ['이름', '종류', '번호'], lines: timeline([[['a.txt', 'blob', 'ce01362'], 0.6], [['b.txt', 'blob', 'ce01362'], 1.1], [['src', 'tree', 'a80fd2e'], 1.6]]) }],
    },
    {
      kind: '개념', short: '커밋', title: '커밋은 짧은 글 한 장입니다',
      body: ['커밋에는 맨 위 폴더의 <strong>tree 번호</strong>, <strong>부모 커밋의 번호</strong>, 만든 사람과 시각, 메시지가 적혀 있습니다.', '파일이 통째로 들어 있지 않고 번호로 가리킵니다. 바뀌지 않은 파일은 앞 커밋과 같은 blob을 함께 씁니다.'],
      things: { file: [0, 0], db: [0, -290] }, links: [['file', 'db']], labels: { file: '커밋 B', db: '저장소' }, packets: [push('file', 'db', 0.4, 'B')],
      code: 'tree   57eb159\nparent 03f8f94\nauthor 민지\n\n책 목록 추가',
      cards: [{ title: '적힌 것', cols: ['이름', '가리키는 것'], lines: timeline([[['tree', '그때의 폴더 전체'], 1.4], [['parent', '바로 앞 커밋'], 1.9], [['author', '누가, 언제'], 2.4]]) }],
    },
    {
      kind: '개념', short: '부모', title: '저마다 앞 커밋을 가리킵니다',
      body: ['C는 B를, B는 A를 부모로 적고 있습니다. 이렇게 이어진 줄이 <strong>역사</strong>입니다. 과거로만 갈 수 있고, A는 B가 생긴 줄 모릅니다.', '앞 커밋을 고치면 번호가 바뀌고, 그것을 적어 둔 뒤 커밋의 번호도 모두 바뀝니다. 그래서 기록을 <strong>몰래 고칠 수 없습니다</strong>.'],
      things: {}, trays: [main(['A', 'B', 'C'].map((id, i) => ({ ...commit(id), then: [{ at: 1.8 - i * 0.6, state: 'checking' }, { at: 2.4 - i * 0.6, state: 'new' }] })))],
      cards: [{ title: 'C에서 거슬러 가기', cols: ['커밋', '부모'], lines: timeline([[['C', 'B'], 0.6], [['B', 'A'], 1.2], [['A', '없음'], 1.8, '첫 커밋']]) }],
    },
    {
      kind: '개념', short: '브랜치', title: '브랜치는 커밋에 붙인 이름표',
      body: ['<strong>브랜치</strong>는 커밋을 담은 상자가 아닙니다. 커밋 번호 <strong>하나를 적어 둔 이름표</strong>일 뿐입니다.', '새로 커밋하면 이름표가 새 커밋으로 옮겨 갑니다. 그래서 브랜치를 만드는 일은 아주 가볍고 빠릅니다.'],
      things: {}, trays: [{ label: '이름표', at: [62, 190], lines: [{ cells: ['main', 'B'], tile: 'main', tone: 'gold', then: [{ at: 1.8, state: 'passed' }] }, { cells: ['main', 'C'], tile: 'main', tone: 'gold', at: 1.8, state: '' }] }, { label: '커밋', at: [0, 0], back: true, lines: [commit('A'), commit('B'), commit('C', null, 1)] }], joins: [{ from: [0, 0], to: [1, 1], at: 0.3 }, { from: [0, 1], to: [1, 2], at: 2 }],
      cards: [{ title: '.git/refs/heads/main', cols: ['', '적힌 번호'], lines: [{ cells: ['main', 'B'], then: [{ at: 1.8, state: 'new', cells: ['main', 'C'], note: '옮겨 감' }] }] }],
    },
    {
      kind: '개념', short: 'HEAD', title: '지금 내가 있는 곳',
      body: ['<strong>HEAD</strong>는 “나는 지금 여기”라는 표시입니다. 보통 브랜치 이름을 가리키고, 커밋하면 <strong>그 브랜치가</strong> 앞으로 나아갑니다.', '브랜치가 아닌 커밋을 직접 보면 detached HEAD입니다. 여기서 만든 커밋은 이름표가 없어 잃어버리기 쉬우니 브랜치를 만들어 둡니다.'],
      things: {}, trays: [{ label: 'HEAD → main', at: [124, 190], lines: [{ cells: ['HEAD', 'C'], tile: 'HEAD', tone: 'gold' }] }, { label: '커밋', at: [0, 0], back: true, lines: [commit('A'), commit('B'), commit('C')] }], joins: [{ from: [0, 0], to: [1, 2], at: 0.6 }],
      code: '$ cat .git/HEAD\nref: refs/heads/main',
      cards: [{ title: '따라가기', lines: timeline([['HEAD → main', 0.6], ['main → C', 1.1], ['C → B → A', 1.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '내용의 번호와, 거기 붙인 이름표',
      body: ['<dl class="terms"><dt>blob과 tree</dt><dd>파일의 내용과, 폴더의 목록</dd><dt>커밋</dt><dd>tree와 부모를 가리키는 글 한 장</dd><dt>브랜치</dt><dd>커밋 하나를 가리키는 이름표</dd><dt>HEAD</dt><dd>지금 내가 있는 곳</dd></dl>', '이름표를 하나 더 붙이면 역사를 둘로 갈라 볼 수 있습니다. 다음은 브랜치입니다.'],
      things: {}, trays: [{ label: 'HEAD → main', at: [124, 190], lines: [{ cells: ['HEAD', 'C'], tile: 'HEAD', tone: 'gold' }] }, { label: '커밋', at: [0, 0], back: true, lines: [commit('A'), commit('B'), commit('C')] }], joins: [{ from: [0, 0], to: [1, 2], at: 0.6 }],
    },
  ],
};
