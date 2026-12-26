import { marked, still, timeline } from '../kit.js';
import { AREAS, commit, legend, line, main, push, TEAM } from './kit.js';

const COMMITS = [['A', '첫 화면 만들기'], ['B', '책 목록 추가'], ['C', '장바구니 추가']];

export const why = {
  id: 'why',
  title: '왜 버전을 관리할까',
  summary: '파일 복사의 한계, 커밋과 스냅샷, 저장소, 분산, Git과 GitHub',
  legend,
  steps: [
    {
      kind: '문제', short: '최종_진짜최종', title: '어느 것이 마지막일까요?',
      body: ['고치기 전에 파일을 복사해 둡니다. 며칠 뒤 폴더에는 비슷한 이름만 가득하고, <strong>무엇이 왜 다른지</strong> 아무도 모릅니다.', '되돌리고 싶어도 어느 파일로 가야 할지 알 수 없습니다.'],
      things: {}, trays: [{ label: '내 폴더', at: [0, 0], lines: [1, 2, 3, 4].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.5, state: i === 3 ? 'checking' : '' })) }],
      cards: [{ title: '내 폴더', cols: ['', '파일'], lines: timeline([[['1', '서점.js'], 0.3, '', ''], [['2', '서점_최종.js'], 0.8, '', ''], [['3', '서점_진짜최종.js'], 1.3, '', ''], [['4', '서점_최종_수정.js'], 1.8, '이게 마지막?', 'checking']]) }],
    },
    {
      kind: '문제', short: '덮어쓰기', title: '둘이 고치면 하나가 사라집니다',
      body: ['민지와 준호가 같은 파일을 각자 고쳐 공유 폴더에 올립니다. 나중에 올린 준호의 파일이 <strong>통째로 덮어써</strong> 민지의 일이 사라집니다.', '언제 누가 덮어썼는지도 남지 않습니다.'],
      ...TEAM, labels: { ...TEAM.labels, server: '공유 폴더' }, packets: [push('laptop', 'server', 0.2, '민지'), push('laptopB', 'server', 1.4, '준호')],
      cards: [{ title: '공유 폴더의 서점.js', lines: [{ cells: ['민지가 고친 것'], at: 1.2, state: 'new', note: '올림', then: [{ at: 2.4, state: 'lost', note: '사라짐' }] }, { cells: ['준호가 고친 것'], at: 2.4, state: 'new', note: '덮어씀' }] }],
    },
    {
      kind: '해결', short: '커밋', title: '의미 있는 순간마다 사진을 찍습니다',
      body: ['<strong>커밋</strong>은 그 순간 프로젝트 전체의 모습에 “왜 바꿨는지”를 적어 남긴 기록입니다. 누가 언제 했는지도 함께 남습니다. 그림의 A, B, C가 커밋 하나씩이고, main은 이 기록 줄의 이름입니다.', '이제 파일은 <code>서점.js</code> 하나면 됩니다. 예전 모습은 복사해 둔 파일이 아니라 <strong>기록</strong>에서 찾습니다.'],
      things: {}, trays: [main(COMMITS.map(([id], i) => commit(id, null, 0.4 + i * 0.7)))],
      cards: [{ title: '기록', cols: ['커밋', '왜'], lines: COMMITS.map((cells, i) => ({ cells, at: 0.4 + i * 0.7, state: 'new' })) }],
    },
    {
      kind: '개념', short: '되돌아가기', title: '언제든 그때로 돌아갑니다',
      body: ['커밋이 있으면 과거의 어느 순간이든 꺼내 볼 수 있습니다. 장바구니를 만들다 망쳐도 그 전에 남긴 커밋 B로 돌아가 다시 시작하면 됩니다.', '그래서 <strong>마음 놓고 실험</strong>할 수 있습니다. 다만 커밋하지 않은 내용은 기록에 없으니 이렇게 꺼내 올 수 없습니다.'],
      things: {}, trays: [main([commit('A'), { ...commit('B'), then: [{ at: 1, state: 'checking' }, { at: 2, state: 'new' }] }, { ...commit('C'), then: [{ at: 1, state: 'passed' }] }])],
      cards: [{ title: '작업 폴더의 모습', cols: ['', '보이는 것'], lines: [{ cells: ['커밋 C', '장바구니까지'], then: [{ at: 1, state: 'passed', note: '' }] }, { cells: ['커밋 B', '책 목록까지'], then: [{ at: 1, state: 'checking', note: '꺼내는 중' }, { at: 2, state: 'new', note: '지금 모습' }] }] }],
    },
    {
      kind: '개념', short: '저장소', title: '기록은 숨은 폴더 하나에 있습니다',
      body: ['<code>git init</code>을 하면 프로젝트 안에 <code>.git</code> 폴더가 생깁니다. 모든 커밋이 여기에 담기고, 이것을 <strong>저장소</strong>라고 합니다.', '우리가 고치는 파일은 그 옆의 <strong>작업 폴더</strong>에 있습니다. <code>.git</code>을 지우면 파일은 남지만 기록은 모두 사라집니다.'],
      things: { file: [0, 0], db: [0, -290] }, links: [['file', 'db']], labels: AREAS.labels, packets: [push('file', 'db', 0.4, '커밋')], code: 'git init',
      cards: [{ title: 'shop 폴더', cols: ['이름', '무엇'], lines: still(['서점.js', '작업 폴더의 파일'], ['.git', '저장소']) }],
    },
    {
      kind: '개념', short: '모두가 전부', title: '저마다 기록 전체를 갖습니다',
      body: ['Git은 기록을 한곳에만 두지 않고 저마다 갖는 <strong>분산</strong> 방식입니다. 인터넷 너머의 서버에 둔 저장소를 원격 저장소라고 합니다. 여기서 저장소를 받으면 지금 모습만이 아니라 모든 기록이 내 컴퓨터에 옵니다.', '그래서 인터넷이 없어도 커밋하고 과거를 볼 수 있습니다. 서버가 망가져도 누군가의 컴퓨터에 기록이 남아 있습니다.'],
      ...TEAM, packets: [push('server', 'laptop', 0.3, 'A B C'), push('server', 'laptopB', 0.3, 'A B C')],
      cards: [{ title: '누가 무엇을 갖고 있나', cols: ['어디', '기록'], lines: [{ cells: ['원격 저장소', 'A B C'] }, { cells: ['민지', 'A B C'], at: 1.3, state: 'new', note: '전부' }, { cells: ['준호', 'A B C'], at: 1.3, state: 'new', note: '전부' }] }],
    },
    {
      kind: '개념', short: 'Git과 GitHub', title: '하나는 프로그램, 하나는 서비스',
      body: ['<strong>Git</strong>은 내 컴퓨터에서 기록을 관리하는 프로그램입니다. <strong>GitHub</strong>는 저장소를 올려 두고 함께 일하는 웹 서비스입니다.', 'GitLab이나 Bitbucket 같은 곳도 있고, 이런 서비스 없이 Git만 써도 됩니다.'],
      ...TEAM, labels: { ...TEAM.labels, server: 'GitHub' }, packets: [push('laptop', 'server', 0.2, '커밋'), push('server', 'laptopB', 1.6, '커밋')],
      cards: [{ title: '어느 쪽이 하는 일인가', cols: ['일', '맡는 쪽'], lines: marked([[['커밋하기, 되돌아가기', 'Git'], 0.4], [['저장소 올려 두기', 'GitHub'], 1.2], [['검토와 의견 나누기', 'GitHub'], 1.7]]) }],
    },
    {
      kind: '요약', short: '정리', title: '이름 대신 기록으로 남깁니다',
      body: ['<dl class="terms"><dt>커밋</dt><dd>그 순간의 모습과 이유를 남긴 기록</dd><dt>저장소</dt><dd>모든 커밋이 담긴 <code>.git</code> 폴더</dd><dt>분산</dt><dd>저마다 기록 전체를 갖습니다</dd><dt>GitHub</dt><dd>저장소를 올려 두고 함께 일하는 곳</dd></dl>', '그런데 고친 것을 모두 한 커밋에 넣어야 할까요? 다음에는 골라 담는 법을 봅니다.'],
      things: {}, trays: [main([...line('A', 'B'), commit('C', null, 0.6)])],
    },
  ],
};
