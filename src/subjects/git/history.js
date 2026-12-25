import { still, timeline } from '../kit.js';
import { branch, commit, legend, line, main, push, TEAM } from './kit.js';

const old = (id, parent, at) => ({ ...commit(id, parent), then: [{ at, state: 'passed' }] });
const OFF = { from: [0, 0], to: [1, 1], at: 0.2 };

export const history = {
  id: 'history',
  title: '읽기 좋은 기록 만들기',
  summary: 'rebase와 merge, squash, 다시 쓰면 안 되는 때, cherry-pick, 태그, 작업 흐름',
  legend,
  steps: [
    {
      kind: '개념', short: 'rebase', title: '시작점을 옮겨 다시 쌓습니다',
      body: ['cart는 B에서 갈라졌는데 main은 C까지 갔습니다. <code>git rebase main</code>은 D와 E의 변화를 <strong>C 위에 다시</strong> 만듭니다.', '새로 만든 D′와 E′는 내용이 비슷해도 부모가 달라 <strong>번호가 다른 새 커밋</strong>입니다. 옛 D와 E는 이름표를 잃습니다.'],
      things: {}, trays: [branch('옛 cart', 2, [old('D', 'B', 0.8), old('E', 'D', 1.6)], 2), { ...main([...line('A', 'B', 'C'), commit('D′', null, 0.8), commit('E′', null, 1.6)]), label: '새 cart' }], joins: [OFF], code: 'git rebase main',
      cards: [{ title: 'cart의 커밋', cols: ['옛것', '새것', '부모'], lines: timeline([[['D', 'D′', 'C'], 0.8], [['E', 'E′', 'D′'], 1.6]]) }],
    },
    {
      kind: '개념', short: 'merge와 비교', title: '있었던 그대로, 또는 한 줄로',
      body: ['<strong>merge</strong>는 언제 갈라지고 합쳤는지 그대로 남깁니다. <strong>rebase</strong>는 처음부터 차례로 일한 것처럼 한 줄로 만듭니다.', '마지막 파일의 내용은 대개 같습니다. 무엇을 남기고 싶은지에 따라 고르고, 팀에서 하나로 정해 두면 편합니다.'],
      things: {}, trays: [branch('cart', 2, [commit('D', 'B'), commit('E', 'D')]), { label: 'merge', at: [0, 0], back: true, lines: [...line('A', 'B', 'C'), commit('M', 'E', 0.8)] }, { label: 'rebase', at: [0, 380], lines: [...line('A', 'B', 'C'), commit('D′', null, 1.4), commit('E′', null, 1.8)] }], joins: [OFF, { from: [1, 3], to: [0, 1], at: 1.2 }],
      cards: [{ title: '두 방법', cols: ['', 'merge', 'rebase'], lines: still(['기록의 모양', '갈라짐이 보임', '한 줄'], ['커밋 번호', '그대로', '바뀜'], ['어울리는 때', '함께 쓴 브랜치', '나만 쓴 브랜치']) }],
    },
    {
      kind: '문제', short: '함께 쓴 기록', title: '남이 받아 간 커밋을 바꾸면',
      body: ['민지가 이미 올린 D를 rebase로 D′로 바꿔 억지로 올렸습니다. 준호는 여전히 <strong>옛 D 위에서</strong> 일하고 있습니다.', '준호가 합치면 같은 일이 두 번 나타나고 엉킵니다. 그래서 <strong>남과 함께 쓰는 커밋은 다시 쓰지 않는다</strong>가 약속입니다.'],
      ...TEAM, packets: [push('laptop', 'server', 0, 'D'), push('server', 'laptopB', 1.2, 'D'), push('laptop', 'server', 3, 'D′')],
      cards: [{ title: '같은 일, 다른 커밋', cols: ['어디', '커밋'], lines: [{ cells: ['원격', 'D'], at: 1, state: 'new', then: [{ at: 4, state: 'checking', cells: ['원격', 'D′'], note: '바뀜' }] }, { cells: ['준호', 'D'], at: 2.2, state: 'new', then: [{ at: 4.2, state: 'bad', note: '어긋남' }] }] }],
    },
    {
      kind: '개념', short: 'squash', title: '자잘한 커밋을 하나로 묶습니다',
      body: ['일하다 보면 “오타”, “다시”, “진짜 됨” 같은 커밋이 쌓입니다. 합칠 때 <strong>하나로 뭉치면</strong>(squash) main에는 의미 있는 커밋만 남습니다.', 'GitHub의 “Squash and merge”가 이 일을 합니다. 내 브랜치라면 <code>git rebase -i</code>로 직접 고를 수도 있습니다.'],
      things: {}, trays: [branch('cart', 2, [old('D', 'B', 1), old('E', 'D', 1), old('F', 'E', 1)], 3), main([...line('A', 'B'), commit('S', null, 1.6)], 5)], joins: [OFF],
      cards: [{ title: 'main에 남는 것', cols: ['커밋', '메시지'], lines: [...[['D', '장바구니'], ['E', '오타'], ['F', '진짜 됨']].map((cells) => ({ cells, then: [{ at: 1, state: 'passed', note: '' }] })), { cells: ['S', '장바구니 추가'], at: 1.6, state: 'new', note: '하나로' }] }],
    },
    {
      kind: '개념', short: 'cherry-pick', title: '커밋 하나만 골라 가져옵니다',
      body: ['cart 브랜치에서 고친 오타 E를 <strong>지금 바로</strong> main에도 넣고 싶습니다. 장바구니는 아직인데 말입니다.', '<code>git cherry-pick</code>은 그 커밋의 변화만 지금 자리에 다시 만듭니다. rebase처럼 번호가 다른 새 커밋입니다.'],
      things: {}, trays: [branch('cart', 2, [commit('D', 'B'), { ...commit('E', 'D'), then: [{ at: 0.6, state: 'checking' }, { at: 1.6, state: '' }] }], 2), main([...line('A', 'B', 'C'), commit('E′', null, 1.6)], 4)], joins: [OFF], code: 'git cherry-pick E',
      cards: [{ title: 'main에 들어온 것', cols: ['커밋', '내용'], lines: [{ cells: ['D', '장바구니'], then: [{ at: 0.6, state: 'passed', note: '' }] }, { cells: ['E', '오타 고치기'], then: [{ at: 0.6, state: 'checking', note: '고름' }, { at: 1.6, state: 'new', note: 'E′로 들어옴' }] }] }],
    },
    {
      kind: '개념', short: '태그', title: '움직이지 않는 이름표',
      body: ['브랜치는 커밋할 때마다 옮겨 갑니다. <strong>태그</strong>는 한 커밋에 붙어 움직이지 않습니다. 손님에게 내보낸 버전을 표시하기에 알맞습니다.', '<code>v1.2.0</code>처럼 큰 변화, 기능 추가, 고침 순서로 번호를 매기는 방법을 많이 씁니다. 태그는 따로 올려야 합니다.'],
      things: {}, trays: [{ label: '이름표', at: [62, 190], lines: [{ cells: ['v1.0', 'B'], tile: 'v1.0', tone: 'gold', at: 0.4, state: '' }, { cells: ['', ''], tile: '', state: 'hidden' }, { cells: ['main', 'D'], tile: 'main', tone: 'gold', at: 2, state: '' }] }, { label: '커밋', at: [0, 0], back: true, lines: [...line('A', 'B'), commit('C', null, 1.2), commit('D', null, 1.7)] }], joins: [{ from: [0, 0], to: [1, 1], at: 0.7 }, { from: [0, 2], to: [1, 3], at: 2.3 }], code: 'git tag -a v1.0 -m "첫 배포"\ngit push origin v1.0',
      cards: [{ title: '이름표', cols: ['이름', '커밋'], lines: [{ cells: ['v1.0', 'B'], at: 0.4, state: 'new', note: '그대로' }, { cells: ['main', 'B'], then: [{ at: 2, state: 'checking', cells: ['main', 'D'], note: '옮겨 감' }] }] }],
    },
    {
      kind: '개념', short: '작업 흐름', title: '짧게 가르고 금방 합칩니다',
      body: ['흔한 방법은 이렇습니다. main은 늘 <strong>내보낼 수 있는 상태</strong>로 두고, 일마다 짧은 브랜치를 만들어 풀 리퀘스트로 합칩니다.', '브랜치가 오래 살수록 main과 멀어져 합치기 어렵습니다. 하루 이틀에 끝날 크기로 일을 나눕니다.'],
      things: {}, trays: [branch('cart', 1, [commit('C', 'A', 0.5), commit('D', 'C', 1)], 2), main([commit('A'), commit('B', null, 0.8), commit('M', 'D', 2.4)], 4)], joins: [{ from: [0, 0], to: [1, 0], at: 0.9 }, { from: [1, 2], to: [0, 1], at: 2.8 }],
      cards: [{ title: '일 하나의 흐름', lines: timeline([['main에서 브랜치 만들기', 0.4], ['작게 나눠 커밋하기', 1], ['풀 리퀘스트로 검토받기', 1.7], ['main에 합치고 브랜치 지우기', 2.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '내 것은 다듬고, 함께 쓴 것은 지키기',
      body: ['<dl class="terms"><dt>rebase</dt><dd>커밋을 새 시작점 위에 다시 만듭니다</dd><dt>squash</dt><dd>여러 커밋을 하나로 묶습니다</dd><dt>cherry-pick</dt><dd>커밋 하나만 가져옵니다</dd><dt>태그</dt><dd>움직이지 않는 이름표</dd></dl>', 'Git의 명령은 많지만 하는 일은 둘입니다. 커밋을 만들고, 이름표를 옮깁니다.'],
      things: {}, trays: [branch('옛 cart', 2, [old('D', 'B', 0.8), old('E', 'D', 1.4)], 2), { ...main([...line('A', 'B', 'C'), commit('D′', null, 0.8), commit('E′', null, 1.4)]), label: '새 cart' }], joins: [OFF],
    },
  ],
};
