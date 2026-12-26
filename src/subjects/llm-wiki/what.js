import { answer, ask } from '../../story.js';
import { still, timeline } from '../kit.js';
import { BARE, DESK, legend, text } from './kit.js';

export const what = {
  id: 'what',
  title: 'LLM 위키란 무엇인가',
  summary: '매번 처음부터 찾는 문제, RAG, 정리해 쌓는 위키, 사람과 LLM의 역할, 어울리는 곳',
  legend,
  steps: [
    {
      kind: '문제', short: '잊는 LLM', title: '어제 읽은 글을 오늘 또 읽습니다',
      body: ['<strong>LLM</strong>은 글을 읽고 글을 쓰는 인공지능입니다. 챗GPT나 Claude 같은 서비스 안에서 일합니다. 민지는 커피 내리는 법을 공부하며 모은 글을 LLM에게 읽히고 질문합니다.', '그런데 LLM은 대화가 끝나면 읽은 내용을 스스로 간직하지 않습니다. 다음 날 새 대화에서 물으면 같은 글을 <strong>처음부터 다시</strong> 읽어야 합니다. 어제 알아낸 것도 대화 기록 속에 묻힙니다.'],
      ...BARE, packets: [ask('minji', 'controller', 0, '물 온도?'), text('file', 'controller', 1.2, '글 5개'), answer('controller', 'minji', 2.5, '92도'), ask('minji', 'controller', 4, '굵기는?'), text('file', 'controller', 5.2, '글 5개')],
      notes: [{ on: 'controller', at: 3.6, until: 4.9, text: '다 잊음', tone: 'bad' }],
      cards: [{ title: 'LLM이 읽은 양', cols: ['날', '읽은 글'], lines: timeline([[['어제', '5개'], 2.2, '', ''], [['오늘', '같은 5개'], 6.2, '또 읽음', 'bad']]) }],
    },
    {
      kind: '개념', short: 'RAG', title: '질문과 가까운 조각만 찾아 읽습니다',
      body: ['글이 많으면 매번 모두 읽힐 수 없습니다. 그래서 글을 작은 조각으로 잘라 두고, 질문이 오면 <strong>뜻이 비슷한 조각만 찾아</strong> LLM에게 건넵니다. 이 방법을 <strong>RAG</strong>(검색으로 보탠 답 만들기)라고 합니다.', '파일을 올리고 질문하는 서비스가 많이 쓰는 방법입니다. “물은 몇 도?”처럼 답이 한 곳에 적힌 질문에 잘 맞습니다.'],
      ...BARE, packets: [ask('minji', 'controller', 0, '물 온도?'), ask('controller', 'file', 1.2, '찾기'), text('file', 'controller', 2.5, '조각'), answer('controller', 'minji', 3.8, '92도')],
      cards: [{ title: '찾은 조각 (예)', cols: ['어느 글', '내용'], lines: timeline([[['글 2의 조각', '물은 92도가 알맞다'], 2.2, '가까움'], [['글 4의 조각', '주전자를 고르는 법'], 2.4, '', 'passed']]) }],
    },
    {
      kind: '문제', short: '쌓이지 않음', title: '이어 붙이는 일을 매번 다시 합니다',
      body: ['“볶은 정도에 따라 온도와 굵기를 어떻게 바꿔?”라고 물었습니다. 답은 글 다섯 곳에 흩어져 있습니다. LLM은 조각을 모으고, 견주고, 서로 다른 말을 정리해 답합니다.', '그 수고가 <strong>남지 않습니다</strong>. 비슷한 질문이 오면 모으고 견주는 일을 처음부터 다시 합니다. 필요한 조각을 하나 못 찾으면 어제와 다른 답이 나오기도 합니다.'],
      ...BARE, packets: [ask('minji', 'controller', 0, '볶기별?'), ...[1, 2, 3].map((n, i) => text('file', 'controller', 1.2 + i * 0.4, `조각 ${n}`)), answer('controller', 'minji', 3.6, '정리한 답')],
      cards: [{ title: '이어 붙인 결과는', cols: ['어디에', '남았나'], lines: timeline([[['대화 기록', '스크롤 위 어딘가'], 4.6, '묻힘', 'bad'], [['다음 질문', '처음부터 다시'], 5.2, '', 'bad']]) }],
    },
    {
      kind: '해결', short: 'LLM 위키', title: '읽을 때 정리해 두고, 그것을 씁니다',
      body: ['<strong>LLM 위키</strong>는 LLM이 글을 읽을 때마다 핵심을 뽑아 <strong>서로 이어진 페이지로 정리해 두는</strong> 지식 창고입니다. 위키백과처럼 주제마다 페이지가 있고, 링크로 이어집니다. 질문이 오면 원문 대신 정리된 페이지부터 읽습니다.', '책을 읽을 때마다 책장을 뒤지는 것과, 읽으면서 공책에 정리해 두는 것의 차이입니다. 2026년 4월 안드레이 카파시가 이 방식을 글로 정리하면서 이름이 널리 알려졌습니다. 특정 제품이 아니라 <strong>일하는 방식의 이름</strong>입니다.'],
      ...DESK, packets: [text('file', 'controller', 0, '새 글'), text('controller', 'docs', 1.4, '정리'), ask('minji', 'controller', 2.8, '볶기별?'), text('docs', 'controller', 4, '페이지'), answer('controller', 'minji', 5.2, '답')],
      cards: [{ title: '위키에 있는 페이지', lines: timeline([['물 온도', 2.4, '정리됨'], ['분쇄 굵기', 2.6, '정리됨'], ['볶은 정도', 2.8, '정리됨']]) }],
    },
    {
      kind: '개념', short: '쌓이는 지식', title: '새 글은 있던 페이지를 고칩니다',
      body: ['새 글이 들어오면 옆에 하나 더 쌓아 두는 것이 아니라 <strong>이미 있는 페이지에 녹여 넣습니다</strong>. 온도 이야기는 “물 온도”에, 굵기 이야기는 “분쇄 굵기”에 더합니다. 없던 주제면 새 페이지를 만듭니다.', '그래서 글이 늘수록 페이지가 자세해지고 링크도 촘촘해집니다. 단순히 요약을 모아 둔 폴더와 다른 점입니다.'],
      things: {}, trays: [{ label: '새 글', at: [0, 210], lines: [{ cells: ['글 6'], at: 0.2, state: 'new' }] }, { label: '위키', at: [0, 0], lines: [{ cells: ['온도'], then: [{ at: 1.2, state: 'checking' }] }, { cells: ['굵기'], then: [{ at: 1.7, state: 'checking' }] }, { cells: ['볶기'] }, { cells: ['물맛'], at: 2.3, state: 'new' }] }],
      cards: [{ title: '글 6이 바꾼 것 (예)', cols: ['페이지', '바뀐 점'], lines: timeline([[['물 온도', '연하게 볶은 콩은 더 뜨겁게'], 1.2, '고침', 'checking'], [['분쇄 굵기', '예시 하나 더함'], 1.7, '고침', 'checking'], [['물맛', '물에 든 성분 이야기'], 2.3, '새로 만듦']]) }],
    },
    {
      kind: '개념', short: '역할', title: '사람은 고르고 묻고, LLM은 정리합니다',
      body: ['위키가 버려지는 까닭은 대개 읽기나 생각이 아니라 <strong>뒷정리</strong>입니다. 링크를 고치고, 요약을 새로 쓰고, 어긋난 곳을 맞추는 일은 끝이 없고 지루합니다. 이 일을 LLM이 맡습니다.', '사람은 믿을 만한 글을 고르고, 좋은 질문을 하고, 결과가 맞는지 봅니다. “LLM이 알아서 다 해 준다”는 뜻이 아닙니다. <strong>무엇을 넣을지와 무엇을 믿을지</strong>는 사람의 몫입니다.'],
      ...DESK, packets: [text('minji', 'controller', 0, '고른 글'), text('controller', 'docs', 1.4, '정리'), ask('minji', 'controller', 2.8, '맞나요?')],
      cards: [{ title: '누가 무엇을', cols: ['누가', '하는 일'], lines: still(['민지', '글 고르기, 질문하기, 확인하기'], ['LLM', '요약, 링크, 고쳐 쓰기, 목록 관리']) }],
    },
    {
      kind: '개념', short: 'RAG와 견주기', title: '어느 쪽이 늘 이기는 것은 아닙니다',
      body: ['지금까지 나온 작은 실험들은 대체로 비슷한 그림을 보여 줍니다. <strong>여러 글을 이어야 하는 질문</strong>에는 위키가, <strong>한 곳에 적힌 사실을 묻는 질문</strong>에는 RAG가 조금 나았습니다. 요약하면서 자세한 내용이 빠질 수 있기 때문입니다.', '비용도 따져야 합니다. 논문 24편으로 한 실험에서는 위키가 질문 하나에 LLM을 약 21배 많이 썼습니다. 페이지를 여러 장 넘겨 읽어서입니다. 자료와 만드는 방법에 따라 결과가 달라지니, 둘을 <strong>함께 쓰는</strong> 곳도 많습니다.'],
      ...DESK, packets: [ask('minji', 'controller', 0, '질문'), text('docs', 'controller', 1.2, '페이지'), text('file', 'controller', 1.6, '조각'), answer('controller', 'minji', 3, '답')],
      cards: [{ title: '작은 실험들에서 나온 경향', cols: ['', 'RAG', 'LLM 위키'], lines: still(['한 곳에 적힌 사실', '조금 나음', '빠질 수 있음'], ['여러 글을 잇는 질문', '놓치기 쉬움', '나음'], ['글을 넣을 때', '자르고 담기', 'LLM이 정리']) }],
    },
    {
      kind: '개념', short: '어울리는 곳', title: '오래 쌓아 갈 주제에 잘 맞습니다',
      body: ['몇 주, 몇 달 동안 <strong>한 주제를 파고들 때</strong> 빛납니다. 공부, 연구, 책 읽기, 팀의 회의록과 결정 모으기가 그렇습니다. 글끼리 서로 이어지고 같은 질문을 자주 하기 때문입니다.', '한 번 묻고 말 일이라면 정리하는 수고가 아깝습니다. 재고나 가격처럼 <strong>분마다 바뀌는 값</strong>은 위키에 적지 말고 원래 있는 곳에서 바로 읽는 편이 맞습니다. 한 글자도 틀리면 안 되는 계약서는 정리본이 아니라 원문을 봅니다.'],
      things: {}, trays: [{ label: '맡길 일', at: [0, 0], lines: [['공부', 'new'], ['회의록', 'new'], ['재고', 'passed'], ['계약', 'passed']].map(([c, state], i) => ({ cells: [c], then: [{ at: 0.5 + i * 0.6, state }] })) }],
      cards: [{ title: 'LLM 위키에 맡길까', cols: ['일', '까닭'], lines: timeline([[['커피 공부', '오래 쌓인다'], 0.5, '좋음'], [['팀 회의록', '서로 이어진다'], 1.1, '좋음'], [['오늘의 재고', '계속 바뀐다'], 1.7, '원래 곳', 'passed'], [['계약서 문구', '그대로여야 한다'], 2.3, '원문', 'passed']]) }],
    },
    {
      kind: '요약', short: '정리', title: '매번 찾지 말고, 정리해 쌓아 둡니다',
      body: ['<dl class="terms"><dt>LLM</dt><dd>글을 읽고 쓰는 인공지능</dd><dt>RAG</dt><dd>질문할 때 가까운 조각을 찾아 읽는 방법</dd><dt>LLM 위키</dt><dd>읽을 때 이어진 페이지로 정리해 쌓는 방법</dd><dt>사람의 몫</dt><dd>글을 고르고, 묻고, 확인하기</dd></dl>', '좋은 생각이지만 아무렇게나 쌓으면 금세 뒤죽박죽이 됩니다. 다음에는 제 역할을 하려면 어떤 구조여야 하는지 봅니다.'],
      ...DESK, packets: [text('file', 'controller', 0, '새 글'), text('controller', 'docs', 1.4, '정리'), ask('minji', 'controller', 2.8, '질문'), text('docs', 'controller', 4, '페이지'), answer('controller', 'minji', 5.2, '답')],
    },
  ],
};
