import { timeline } from '../kit.js';
import { AREAS, commit, legend, line, main, push } from './kit.js';

const then = (id, ...changes) => ({ ...commit(id), then: changes });

export const undo = {
  id: 'undo',
  title: '되돌리는 여러 방법',
  summary: 'restore, amend, reset, revert, reflog, stash를 언제 쓰는가',
  legend,
  steps: [
    {
      kind: '개념', short: '어디까지', title: '고친 것이 어디 있는지부터 봅니다',
      body: ['되돌리기가 헷갈리는 까닭은 방법이 많아서가 아니라 <strong>어디에 있는 것</strong>을 되돌리는지 달라서입니다.', '고친 내용이 작업 폴더에만 있는지, 스테이지에 담았는지, 커밋했는지, 남에게 보냈는지 먼저 봅니다. 남에게 보낸 것일수록 조심스러운 방법을 씁니다.'],
      ...AREAS, packets: [push('file', 'stage', 0.2, 'add'), push('stage', 'db', 1.6, 'commit')],
      cards: [{ title: '있는 곳에 따라', cols: ['어디에', '되돌리는 명령'], lines: timeline([[['작업 폴더', 'restore'], 0.2], [['스테이지', 'restore --staged'], 1.2], [['내 저장소', 'reset, amend'], 2.6], [['남에게 보냄', 'revert'], 3.1]]) }],
    },
    {
      kind: '개념', short: 'restore', title: '스테이지에서 꺼내거나, 버립니다',
      body: ['<code>git restore --staged</code>는 스테이지에서 꺼내기만 하고 작업 폴더의 고친 내용은 그대로 둡니다. 안심하고 써도 됩니다.', '<code>git restore</code>만 쓰면 작업 폴더의 <strong>고친 내용을 버립니다</strong>. 커밋한 적 없는 내용은 Git도 되살릴 수 없습니다.'],
      ...AREAS, packets: [push('db', 'stage', 0.2, '--staged'), push('stage', 'file', 1.8, 'restore')], code: 'git restore --staged cart.js\ngit restore cart.js',
      cards: [{ title: 'cart.js를 고친 내용', cols: ['어디에', '상태'], lines: [{ cells: ['스테이지', '있음'], then: [{ at: 1.2, state: 'passed', cells: ['스테이지', '없음'], note: '꺼냄' }] }, { cells: ['작업 폴더', '있음'], then: [{ at: 2.8, state: 'lost', cells: ['작업 폴더', '없음'], note: '버림' }] }] }],
    },
    {
      kind: '개념', short: 'amend', title: '방금 한 커밋을 새것으로 바꿉니다',
      body: ['메시지를 잘못 썼거나 파일 하나를 빠뜨렸다면 <code>git commit --amend</code>를 씁니다. 고치는 것처럼 보이지만, 실제로는 <strong>새 커밋 C′</strong>를 만들고 이름표를 옮깁니다.', '새 커밋이라 번호가 달라집니다. 이미 받아 간 사람의 기록과 어긋나지 않게, 아직 남에게 보내지 않은 커밋에만 씁니다.'],
      things: {}, trays: [main([...line('A', 'B'), then('C', { at: 0.8, state: 'passed' }), commit('C′', null, 1.2)])], code: 'git commit --amend',
      cards: [{ title: 'main이 가리키는 커밋', cols: ['커밋', '메시지'], lines: [{ cells: ['C', '장바구늬 추가'], then: [{ at: 0.8, state: 'passed', note: '이름표 없음' }] }, { cells: ['C′', '장바구니 추가'], at: 1.2, state: 'new', note: '새 커밋' }] }],
    },
    {
      kind: '개념', short: 'reset', title: '이름표를 과거로 옮깁니다',
      body: ['<code>git reset</code>은 브랜치 이름표를 앞의 커밋으로 옮깁니다. <code>HEAD~1</code>은 지금 커밋 C의 바로 앞, B입니다. C에 담았던 내용을 어디에 남길지는 옵션으로 고릅니다.', '<code>--soft</code>를 붙이면 스테이지에 담아 둔 채로 남깁니다. 그냥 쓰면 작업 폴더에만 남깁니다. <code>--hard</code>는 <strong>작업 폴더까지 되돌립니다</strong>. 이때는 커밋하지 않은 것도 사라집니다.'],
      things: {}, trays: [main([commit('A'), then('B', { at: 1, state: 'new' }), then('C', { at: 0.6, state: 'passed' })])], code: 'git reset HEAD~1',
      cards: [{ title: 'C의 내용이 남는 곳', cols: ['', '스테이지', '작업 폴더'], lines: timeline([[['--soft', '남음', '남음'], 1.2], [['(그냥)', '없음', '남음'], 1.7], [['--hard', '없음', '없음'], 2.2, '조심', 'bad']]) }],
    },
    {
      kind: '개념', short: 'revert', title: '반대로 바꾸는 커밋을 더합니다',
      body: ['이미 함께 쓰는 기록을 지우면 다른 사람의 기록과 어긋납니다. <code>git revert</code>는 C를 지우지 않고, C가 바꾼 것을 <strong>반대로 바꾸는 커밋</strong>을 하나 더합니다. 그림의 -C가 그것입니다.', '기록에는 “했다가 되돌렸다”가 모두 남습니다. 남에게 보낸 커밋은 이 방법으로 되돌립니다.'],
      things: {}, trays: [main([...line('A', 'B'), then('C', { at: 0.6, state: 'checking' }, { at: 1.4, state: '' }), commit('-C', null, 1.4)])], code: 'git revert HEAD',
      cards: [{ title: '배송비', cols: ['커밋', '바뀐 값'], lines: [{ cells: ['C', '3000 → 2500'], then: [{ at: 0.6, state: 'checking', note: '거꾸로 할 것' }, { at: 1.4, state: '', note: '그대로 남음' }] }, { cells: ['-C', '2500 → 3000'], at: 1.4, state: 'new', note: '더함' }] }],
    },
    {
      kind: '개념', short: 'reflog', title: '잃어버린 커밋을 찾습니다',
      body: ['<code>--hard</code>로 되돌렸다가 후회해도 괜찮습니다. 이름표가 떠난 커밋은 바로 없어지지 않습니다. <code>git reflog</code>에 <strong>HEAD가 지나온 자리</strong>가 적혀 있습니다.', '<code>HEAD@{1}</code>은 HEAD가 바로 전에 있던 자리, 곧 C입니다. 그리로 이름표를 다시 옮기면 됩니다. 이 기록은 내 컴퓨터에만 있고, 오래된 것은 지워집니다.'],
      things: {}, trays: [main([...line('A', 'B'), { ...commit('C'), state: 'passed', then: [{ at: 1.2, state: 'checking' }, { at: 2.2, state: 'new' }] }])], code: 'git reflog\ngit reset --hard HEAD@{1}',
      cards: [{ title: 'reflog', cols: ['자리', '커밋', '한 일'], lines: timeline([[['HEAD@{0}', 'B', 'reset'], 0.3, '', ''], [['HEAD@{1}', 'C', 'commit'], 0.7, '여기로']]) }],
    },
    {
      kind: '개념', short: 'stash', title: '하던 일을 잠깐 치워 둡니다',
      body: ['커밋하기에는 이르고, 브랜치는 옮겨야 할 때 <code>git stash</code>를 씁니다. 고친 것을 stash라는 자리에 따로 치워 두고, 작업 폴더를 고치기 전처럼 <strong>깨끗하게</strong> 합니다.', '돌아와서 <code>git stash pop</code>으로 꺼냅니다. 잊기 쉬우니 오래 둘 것은 브랜치에 커밋하는 편이 낫습니다.'],
      things: { file: [0, 0], stage: [0, -290] }, links: [['file', 'stage']], labels: { file: '작업 폴더', stage: 'stash' }, packets: [push('file', 'stage', 0.2, 'cart.js'), push('stage', 'file', 3, 'cart.js')], code: 'git stash\ngit stash pop',
      cards: [{ title: '작업 폴더', cols: ['때', '고친 것'], lines: timeline([[['처음', 'cart.js'], 0, '', ''], [['치운 뒤', '없음'], 1.2, '깨끗함'], [['꺼낸 뒤', 'cart.js'], 4, '돌아옴']]) }],
    },
    {
      kind: '요약', short: '정리', title: '보낸 뒤에는 지우지 말고 더하기',
      body: ['<dl class="terms"><dt>restore</dt><dd>담은 것을 꺼내거나, 고친 것을 버립니다</dd><dt>amend와 reset</dt><dd>아직 보내지 않은 커밋을 바꿉니다</dd><dt>revert</dt><dd>거꾸로 바꾸는 커밋을 더합니다</dd><dt>reflog</dt><dd>지나온 자리에서 잃어버린 커밋을 찾습니다</dd></dl>', '“남에게 보낸다”는 것은 정확히 무엇일까요? 다음은 원격 저장소입니다.'],
      things: {}, trays: [main([...line('A', 'B', 'C'), commit('-C', null, 0.8)])],
    },
  ],
};
