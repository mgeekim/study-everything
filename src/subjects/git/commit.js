import { ask } from '../../story.js';
import { marked, timeline } from '../kit.js';
import { AREAS, commit as node, legend, main, push } from './kit.js';

const FILES = (rows) => [{ title: '파일의 상태', cols: ['파일', '어디에'], lines: rows }];

export const commit = {
  id: 'commit',
  title: '골라 담아 커밋하기',
  summary: '작업 폴더와 스테이지와 저장소, status와 diff, 메시지, .gitignore, log',
  legend,
  steps: [
    {
      kind: '개념', short: '세 곳', title: '커밋까지 세 곳을 지납니다',
      body: ['파일은 <strong>작업 폴더</strong>에서 고칩니다. 그중 커밋할 것만 골라 <strong>스테이지</strong>에 올립니다. 스테이지는 다음 커밋에 넣을 것을 모아 두는 자리입니다. 커밋하면 <strong>저장소</strong>에 남습니다.', '택배로 치면 책상, 상자, 창고입니다. 상자에 담은 것만 창고로 갑니다.'],
      ...AREAS, packets: [push('file', 'stage', 0.2, 'add'), push('stage', 'db', 1.6, 'commit')],
      cards: [{ title: '옮기는 명령', cols: ['어디서 어디로', '명령'], lines: timeline([[['작업 폴더 → 스테이지', 'git add'], 1.2], [['스테이지 → 저장소', 'git commit'], 2.6]]) }],
    },
    {
      kind: '개념', short: '골라 담기', title: '고친 것 중 일부만 담습니다',
      body: ['장바구니(<code>cart.js</code>)를 만들다가 소개 화면(<code>about.js</code>)의 오타도 고쳤습니다. 둘은 고친 이유가 다르니 따로 커밋하는 편이 좋습니다. <code>cart.js</code>만 스테이지에 올립니다.', '이렇게 <strong>한 커밋에 한 가지 일</strong>을 담으면 나중에 찾기도, 되돌리기도 쉽습니다.'],
      ...AREAS, packets: [push('file', 'stage', 0.4, 'cart.js')], code: 'git add cart.js',
      cards: FILES([{ cells: ['cart.js', '작업 폴더'], then: [{ at: 1.4, state: 'new', cells: ['cart.js', '스테이지'], note: '담음' }] }, { cells: ['about.js', '작업 폴더'] }]),
    },
    {
      kind: '개념', short: '커밋하기', title: '담은 것만 기록이 됩니다',
      body: ['<code>git commit</code>은 스테이지에 있는 것으로 새 커밋을 만듭니다. <code>-m</code> 뒤의 글은 바꾼 이유를 적는 메시지입니다. 담지 않은 <code>about.js</code>는 작업 폴더에 그대로 남아 있습니다.', '커밋마다 <strong>고유한 번호</strong>가 붙습니다. 이 번호로 언제든 다시 찾을 수 있습니다.'],
      ...AREAS, packets: [push('stage', 'db', 0.4, 'cart.js')], code: 'git commit -m "장바구니 추가"',
      cards: FILES([{ cells: ['cart.js', '스테이지'], then: [{ at: 1.4, state: 'new', cells: ['cart.js', '저장소'], note: '커밋됨' }] }, { cells: ['about.js', '작업 폴더'], note: '그대로' }]),
    },
    {
      kind: '개념', short: 'status', title: '지금 어디에 무엇이 있는지 묻기',
      body: ['<code>git status</code>는 세 곳을 견주어 무엇이 다른지 알려 줍니다. 헷갈리면 <strong>먼저 이것부터</strong> 봅니다.', '<code>--short</code>를 붙이면 파일마다 한 줄씩, 이름 앞에 표시 두 칸을 붙여 짧게 보여 줍니다. M은 고쳤다는 뜻입니다. 왼쪽 칸의 M은 스테이지에 이미 담은 변화이고, 오른쪽 칸의 M은 작업 폴더에서 고치기만 한 변화입니다. 카드의 <code>_</code>는 빈칸입니다.'],
      ...AREAS, packets: [ask('file', 'stage', 0, '다른가?'), ask('stage', 'db', 0, '다른가?')], code: 'git status --short',
      cards: [{ title: '나온 결과', cols: ['표시', '파일', '뜻'], lines: timeline([[['M_', 'cart.js', '담았음'], 1.2], [['_M', 'about.js', '고쳤지만 안 담음'], 1.8, '', 'checking'], [['??', 'memo.txt', 'Git이 모르는 새 파일'], 2.4, '', 'passed']]) }],
    },
    {
      kind: '개념', short: 'diff', title: '무엇이 바뀌었는지 줄마다 봅니다',
      body: ['커밋하기 전에 <code>git diff</code>로 바뀐 줄을 읽어 봅니다. <code>-</code>는 없어진 줄, <code>+</code>는 새로 생긴 줄입니다.', '그냥 쓰면 <strong>아직 담지 않은</strong> 변화를, <code>--staged</code>를 붙이면 담아 둔 변화를 보여 줍니다.'],
      ...AREAS, packets: [ask('file', 'stage', 0, 'diff'), ask('stage', 'db', 1.4, '--staged')], code: '- const fee = 3000;\n+ const fee = 2500;',
      cards: [{ title: '무엇과 무엇을 견주나', cols: ['명령', '견주는 곳'], lines: timeline([[['git diff', '작업 폴더와 스테이지'], 1], [['git diff --staged', '스테이지와 저장소'], 2.4]]) }],
    },
    {
      kind: '개념', short: '메시지', title: '무엇을 바꿨나보다 왜 바꿨나',
      body: ['무엇을 바꿨는지는 <code>diff</code>에 다 있습니다. 메시지에는 <strong>왜</strong> 바꿨는지를 적어야 여섯 달 뒤의 내가 이해합니다.', '첫 줄은 짧게 요약하고, 한 줄을 비운 뒤 자세한 이유를 씁니다. 팀에서 메시지 쓰는 형식을 정해 두었으면 그것을 따릅니다.'],
      things: {}, trays: [main([node('A'), node('B'), node('C', null, 0.4)])],
      code: '새 계약에 맞춰 배송비 내림\n\n배송 업체와 새로 계약해\n원가가 낮아졌다.',
      cards: [{ title: '어느 쪽이 도움이 될까', lines: marked([['“수정”', 1, '이유 모름', 'bad'], ['“새 계약에 맞춰 배송비 내림”', 1.6, '이유가 보임']]) }],
    },
    {
      kind: '개념', short: '.gitignore', title: '담지 말아야 할 것도 있습니다',
      body: ['비밀번호가 든 파일(예: <code>.env</code>), 명령으로 다시 만들 수 있는 폴더(예: <code>node_modules</code>)는 저장소에 넣지 않습니다. <code>.gitignore</code> 파일에 그 이름을 적어 두면, 바뀐 파일을 모두 담는 <code>git add .</code>을 해도 Git이 <strong>못 본 척</strong>합니다.', '한 번 커밋한 비밀번호는 파일에서 지워도 예전 커밋에 남습니다. 이미 남에게 보냈다면 지우기보다 <strong>비밀번호를 바꾸는 것</strong>이 먼저입니다.'],
      ...AREAS, packets: [push('file', 'stage', 0.4, 'cart.js'), { ...push('file', 'stage', 1, '.env'), stop: 0.4 }], code: '# .gitignore\n.env\nnode_modules/',
      cards: [{ title: 'git add .', cols: ['이름', '결과'], lines: timeline([[['cart.js', '스테이지'], 1.4, '담음'], [['.env', '작업 폴더'], 1.8, '못 본 척', 'passed'], [['node_modules/', '작업 폴더'], 2.2, '못 본 척', 'passed']]) }],
    },
    {
      kind: '개념', short: 'log', title: '쌓인 기록을 거슬러 읽습니다',
      body: ['<code>git log</code>는 지금 커밋에서 부모(바로 앞 커밋)를 따라 <strong>과거로</strong> 내려가며 보여 줍니다. 그래서 가장 최근 것이 맨 위에 나옵니다.', '파일의 어떤 줄이 언제 왜 바뀌었는지 궁금하면 <code>git blame</code>을 씁니다. 줄마다 그 줄을 마지막으로 바꾼 커밋을 보여 줍니다.'],
      things: {}, trays: [main(['A', 'B', 'C'].map((id, i) => ({ ...node(id), then: [{ at: 1.6 - i * 0.6, state: 'checking' }, { at: 2.2 - i * 0.6, state: 'new' }] })))], code: 'git log --oneline',
      cards: [{ title: '나온 결과', cols: ['커밋', '메시지'], lines: timeline([[['C', '장바구니 추가'], 0.4], [['B', '책 목록 추가'], 1], [['A', '첫 화면 만들기'], 1.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '고치고, 고르고, 남깁니다',
      body: ['<dl class="terms"><dt>add</dt><dd>커밋할 것을 스테이지에 담습니다</dd><dt>commit</dt><dd>담은 것으로 기록을 만듭니다</dd><dt>status와 diff</dt><dd>어디에 무엇이, 어떻게 다른지 봅니다</dd><dt>.gitignore</dt><dd>담지 않을 것을 적어 둡니다</dd></dl>', '커밋 하나에는 정확히 무엇이 들어 있을까요? 다음에는 저장소를 열어 봅니다.'],
      ...AREAS, packets: [push('file', 'stage', 0, 'add'), push('stage', 'db', 1.3, 'commit')],
    },
  ],
};
