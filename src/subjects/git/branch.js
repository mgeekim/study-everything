import { timeline } from '../kit.js';
import { branch as side, commit, commits, legend, line, main, OFF, pointer } from './kit.js';

const D = commit('D', 'B');
const E = commit('E', 'D');
const names = (rows) => [{ title: '이름표', cols: ['브랜치', '커밋'], lines: rows }];

export const branch = {
  id: 'branch',
  title: '갈라지고 합쳐지기',
  summary: '브랜치 만들고 옮기기, 빨리 감기, 세 갈래 병합, 충돌',
  legend,
  steps: [
    {
      kind: '문제', short: '반만 된 기능', title: '만드는 중인데 급한 일이 왔습니다',
      body: ['장바구니를 반쯤 만들었는데, 배포된 서점에서 오타를 급히 고쳐 달라고 합니다. main 한 줄에서만 일하면 덜 만든 장바구니 D 위에 오타를 고친 C가 쌓입니다. C를 배포하면 <strong>덜 만든 장바구니</strong>까지 손님에게 나갑니다.', '하던 일은 그대로 두고, 멀쩡한 곳에서 다시 시작할 길이 필요합니다.'],
      things: {}, trays: [main([...line('A', 'B'), commit('D', null, 0.6, 'checking'), commit('C', null, 1.6, 'bad')])],
      cards: [{ title: 'main 한 줄로만 일하면', cols: ['커밋', '내용'], lines: timeline([[['D', '장바구니 (덜 만듦)'], 0.6, '', 'checking'], [['C', '오타 고치기'], 1.6, 'D도 배포됨', 'bad']]) }],
    },
    {
      kind: '해결', short: '만들기', title: '이름표를 하나 더 붙입니다',
      body: ['<code>git switch -c cart</code>는 지금 커밋 B에 cart라는 <strong>새 이름표</strong>(브랜치)를 붙이고, 내가 일하는 브랜치를 cart로 바꿉니다. 파일을 복사하지 않아 순식간에 끝납니다.', '이제부터 커밋하면 cart 이름표만 새 커밋으로 옮겨 갑니다. main은 B에 그대로 있습니다.'],
      things: {}, trays: [side('cart', 2, [{ ...D, at: 1.4, state: 'new' }], 2), main(line('A', 'B'), 4)], joins: [{ from: [0, 0], to: [1, 1], at: 1.8 }], code: 'git switch -c cart',
      cards: names([{ cells: ['main', 'B'], note: '그대로' }, { cells: ['cart', 'B'], at: 0.4, state: 'new', note: '새로 생김', then: [{ at: 1.4, state: 'new', cells: ['cart', 'D'], note: '나아감' }] }]),
    },
    {
      kind: '개념', short: '옮겨 다니기', title: '브랜치를 바꾸면 폴더도 바뀝니다',
      body: ['<code>git switch main</code>을 하면 작업 폴더의 파일이 <strong>main의 모습으로</strong> 바뀝니다. 장바구니 코드는 사라진 것이 아니라 cart에 있습니다.', '여기서 오타를 고쳐 C를 만듭니다. 두 줄은 B에서 갈라져 서로 방해하지 않습니다.'],
      things: {}, trays: [side('cart', 2, [D], 2), main([...line('A', 'B'), commit('C', null, 1.4)], 4)], joins: [OFF], code: 'git switch main',
      cards: names([{ cells: ['main', 'B'], then: [{ at: 0.4, state: 'checking', note: '지금 여기' }, { at: 1.4, state: 'new', cells: ['main', 'C'], note: '지금 여기' }] }, { cells: ['cart', 'D'], note: '그대로' }]),
    },
    {
      kind: '개념', short: '빨리 감기', title: '앞으로 옮기기만 하면 될 때',
      body: ['cart에서 D와 E를 만드는 동안 main에 새 커밋이 없었다면 합치기는 쉽습니다. main 이름표를 cart가 있는 곳까지 <strong>앞으로 옮기면</strong> 끝입니다.', '새 커밋이 생기지 않습니다. 이것을 <strong>빨리 감기</strong>(fast-forward)라고 합니다.'],
      things: {}, trays: [commits(line('A', 'B', 'D', 'E')), { label: '이름표', at: [62, 190], lines: [pointer('main', 'B', { then: [{ at: 1.2, state: 'passed' }] }), { cells: ['', ''], tile: '', state: 'hidden' }, pointer('main', 'E', { at: 1.2, state: '' })] }], joins: [{ from: [1, 0], to: [0, 1], at: 0.2 }, { from: [1, 2], to: [0, 3], at: 1.5 }], code: 'git merge cart',
      cards: names([{ cells: ['main', 'B'], then: [{ at: 1.2, state: 'new', cells: ['main', 'E'], note: '앞으로 옮김' }] }, { cells: ['cart', 'E'] }]),
    },
    {
      kind: '개념', short: '병합 커밋', title: '갈라졌다면 커밋 셋을 견줍니다',
      body: ['main에도 새 커밋 C가 있다면, Git은 <strong>갈라진 곳 B</strong>와 양쪽 끝 C, E를 견줍니다. B와 비교해 한쪽만 바꾼 곳은 바꾼 쪽을 따릅니다. 그래서 main에서 고친 오타와 cart에서 만든 장바구니가 모두 결과에 들어갑니다.', '결과는 부모가 둘인 <strong>병합 커밋</strong> M이 됩니다. 두 줄의 역사가 모두 남습니다.'],
      things: {}, trays: [side('cart', 2, [D, E], 2), main([...line('A'), { ...commit('B'), then: [{ at: 0.6, state: 'checking' }, { at: 2.4, state: '' }] }, { ...commit('C'), then: [{ at: 1.1, state: 'checking' }, { at: 2.4, state: '' }] }, commit('M', 'E', 2.4)], 4)], joins: [OFF, { from: [1, 3], to: [0, 1], at: 2.8 }],
      cards: [{ title: '세 곳을 견주기', cols: ['내용', 'B', 'C', 'E', '결과 M'], lines: timeline([[['오타', '있음', '고침', '있음', '고침'], 1.6], [['장바구니', '없음', '없음', '있음', '있음'], 2]]) }],
    },
    {
      kind: '개념', short: '충돌', title: '같은 곳을 다르게 고쳤다면',
      body: ['main은 배송비를 3000으로, cart는 2500으로 바꿨습니다. 어느 쪽이 맞는지 Git은 모릅니다. 이것이 <strong>충돌</strong>입니다. 누가 잘못한 것이 아니라, 어느 쪽을 쓸지 사람이 정해야 한다는 뜻입니다.', 'Git은 파일에 양쪽을 모두 적어 두고, 사람이 고르기를 기다립니다. <code>=======</code> 위쪽이 지금 있는 브랜치(HEAD) main의 값이고, 아래쪽이 cart의 값입니다.'],
      things: {}, trays: [side('cart', 2, [D, { ...E, then: [{ at: 0.6, state: 'bad' }] }], 2), main([...line('A', 'B'), { ...commit('C'), then: [{ at: 0.6, state: 'bad' }] }], 4)], joins: [OFF],
      code: '<<<<<<< HEAD\nconst fee = 3000;\n=======\nconst fee = 2500;\n>>>>>>> cart',
      cards: [{ title: '배송비', cols: ['', '값'], lines: timeline([[['갈라진 곳 (B)', '2800'], 0.2, '', ''], [['main (C)', '3000'], 0.6, '바꿈', 'bad'], [['cart (E)', '2500'], 0.6, '바꿈', 'bad']]) }],
    },
    {
      kind: '개념', short: '충돌 풀기', title: '사람이 고르고 커밋합니다',
      body: ['Git이 넣어 둔 <code>=======</code> 같은 표시 줄을 지우고 원하는 내용으로 고칩니다. 한쪽을 고를 수도, 둘을 섞을 수도 있습니다. <code>git add</code>로 “정했다”고 알리고 커밋하면 병합이 끝납니다.', '자주 합칠수록 충돌은 작아집니다. 아직 커밋하기 전에 마음이 바뀌면 <code>git merge --abort</code>로 합치기 전으로 돌아갑니다.'],
      things: {}, trays: [side('cart', 2, [D, E], 2), main([...line('A', 'B', 'C'), commit('M', 'E', 2)], 4)], joins: [OFF, { from: [1, 3], to: [0, 1], at: 2.4 }], code: 'git add fee.js\ngit commit',
      cards: [{ title: '배송비', cols: ['', '값'], lines: [{ cells: ['fee.js', '3000 / 2500'], state: 'bad', note: '충돌', then: [{ at: 0.8, state: 'checking', cells: ['fee.js', '2500'], note: '사람이 고름' }, { at: 2, state: 'new', cells: ['fee.js', '2500'], note: 'M에 남음' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '가볍게 가르고, 자주 합칩니다',
      body: ['<dl class="terms"><dt>switch</dt><dd>브랜치를 만들거나 옮겨 갑니다</dd><dt>빨리 감기</dt><dd>이름표만 앞으로 옮깁니다</dd><dt>병합 커밋</dt><dd>부모가 둘인 커밋으로 두 줄을 잇습니다</dd><dt>충돌</dt><dd>같은 곳을 다르게 고쳐, 사람이 골라야 합니다</dd></dl>', '잘못 합쳤다면요? 다음에는 되돌리는 여러 방법을 봅니다.'],
      things: {}, trays: [side('cart', 2, [D, E], 2), main([...line('A', 'B', 'C'), commit('M', 'E', 0.8)], 4)], joins: [OFF, { from: [1, 3], to: [0, 1], at: 1.2 }],
    },
  ],
};
