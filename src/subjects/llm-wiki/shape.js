import { answer, ask } from '../../story.js';
import { marked, stack, still, timeline } from '../kit.js';
import { DESK, legend, text } from './kit.js';

const LAYERS = (at) => stack('위키를 이루는 것', at, [{ cells: ['원문'], at: 0.4, state: 'new' }, { cells: ['위키'], at: 1, state: 'new' }, { cells: ['규칙'], at: 1.6, state: 'new' }]);

export const shape = {
  id: 'shape',
  title: '제 역할을 하는 구조',
  summary: '세 층, 고치지 않는 원문, 페이지의 종류와 속, 링크, 출처, 색인, 기록, 규칙 문서',
  legend,
  steps: [
    {
      kind: '문제', short: '섞인 폴더', title: '무엇이 진짜인지 알 수 없습니다',
      body: ['받은 글과 LLM이 쓴 요약을 한 폴더에 섞어 두었습니다. LLM은 다음번에 <strong>자기가 쓴 요약을 원문처럼</strong> 읽고 다시 요약합니다. 복사본을 또 복사하면 흐려지듯이, 처음의 작은 실수가 점점 굳어집니다.', '어디에 무엇을 적을지 정해 두지 않아, 같은 내용이 이름만 다른 파일 세 개에 흩어집니다. 쌓일수록 쓸모가 줄어드는 위키입니다.'],
      things: {}, trays: [{ label: '한 폴더', at: [0, 0], lines: [{ cells: ['글 1'] }, { cells: ['요약'], at: 0.6, state: '' }, { cells: ['요약2'], at: 1.3, state: 'bad' }, { cells: ['요약3'], at: 2, state: 'bad' }] }],
      cards: [{ title: '물 온도가 바뀌어 간다 (예)', cols: ['파일', '적힌 말'], lines: timeline([[['글 1', '볶기 따라 90~96도'], 0.2, '', ''], [['요약', '92도쯤'], 0.6, '', ''], [['요약2', '92도'], 1.3, '조건 빠짐', 'bad'], [['요약3', '꼭 92도'], 2, '틀림', 'bad']]) }],
    },
    {
      kind: '해결', short: '세 층', title: '원문, 위키, 규칙을 나눕니다',
      body: ['층을 셋으로 나눕니다. 맨 아래는 모아 온 글 그대로인 <strong>원문</strong>, 가운데는 LLM이 쓰는 <strong>위키</strong>, 맨 위는 어떻게 일할지 적은 <strong>규칙 문서</strong>입니다.', '층마다 누가 고치는지가 다릅니다. 원문은 아무도 고치지 않고, 위키는 LLM이 고치고, 규칙은 사람이 LLM과 함께 다듬습니다. 이 구별만 지켜도 “이 말은 누가 한 말인가?”에 늘 답할 수 있습니다. 위키가 잘못되면 원문에서 다시 만들 수도 있습니다.'],
      things: {}, trays: [LAYERS([0, 0])],
      cards: [{ title: '층마다 하는 일', cols: ['층', '사람', 'LLM'], lines: timeline([[['원문', '모은다', '읽기만 한다'], 0.4], [['위키', '읽고 확인한다', '쓰고 고친다'], 1], [['규칙', 'LLM과 함께 다듬는다', '따른다'], 1.6]]) }],
    },
    {
      kind: '개념', short: '원문', title: '한번 넣은 원문은 고치지 않습니다',
      body: ['원문은 어느 말이 맞는지 헷갈릴 때 다시 찾아볼 <strong>기준</strong>입니다. LLM에게 읽기만 허락하고, 오타 하나도 고치지 않게 합니다. 말로만 부탁하지 말고 폴더를 <strong>쓰기 금지</strong>로 해 두면 더 확실합니다.', '웹의 글은 사라지거나 바뀝니다. 링크만 적지 말고 글과 그림을 내려받아, 어디서 언제 받았는지와 함께 둡니다. 같은 글이 고쳐져 다시 나오면 덮어쓰지 말고 새 파일로 더합니다.'],
      ...DESK, packets: [text('file', 'controller', 0, '읽기'), { ...ask('controller', 'file', 1.6, '고치기'), stop: 0.5 }], notes: [{ on: 'file', at: 2.1, text: '읽기만 됨' }],
      cards: [{ title: '원문을 둔 raw 폴더 (예)', cols: ['파일', '받은 날'], lines: still(['water-temp.md', '2026-05-02'], ['grind-guide.pdf', '2026-05-09'], ['roast-talk.txt', '2026-06-01']) }],
    },
    {
      kind: '개념', short: '페이지 종류', title: '무엇을 어디에 적을지 정해 둡니다',
      body: ['페이지의 종류를 몇 가지로 정합니다. 글마다 하나씩 만드는 <strong>요약</strong>, 사람이나 도구처럼 이름이 있는 것을 모은 <strong>대상</strong>, 원리나 용어를 풀어 쓴 <strong>개념</strong>, 두 가지를 견준 <strong>비교</strong>가 흔합니다.', '한 페이지에는 한 가지만 적습니다. 그래야 새 글이 왔을 때 어디를 고칠지 분명하고, 같은 내용이 두 곳에 생기지 않습니다. 종류는 주제에 맞게 정하면 되고, 처음에는 두세 개로 충분합니다.'],
      things: {}, trays: [{ label: '위키', at: [0, 0], lines: ['요약', '대상', '개념', '비교'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.5, state: 'new' })) }],
      cards: [{ title: '커피 위키의 페이지 (예)', cols: ['종류', '페이지'], lines: timeline([[['요약', '글 “물 온도 이야기”의 요약'], 0.4], [['대상', '드리퍼, 그라인더'], 0.9], [['개념', '추출(우려내기), 볶은 정도'], 1.4], [['비교', '종이 필터와 금속 필터'], 1.9]]) }],
    },
    {
      kind: '개념', short: '페이지의 속', title: '맨 위에 프로그램도 읽을 정보를 적습니다',
      body: ['페이지는 <strong>마크다운</strong>으로 씁니다. 제목과 목록을 간단한 기호로 적는 글이라 사람도 LLM도 읽기 쉽고, 어떤 프로그램에서든 열립니다.', '맨 위에는 종류(<code>type</code>), 근거가 된 원문(<code>sources</code>), 고친 날(<code>updated</code>)을 정해진 모양으로 적습니다. 이 부분을 <strong>머리말</strong>(frontmatter)이라고 합니다. 모양이 같으면 “석 달 동안 안 고친 페이지”를 프로그램으로 골라낼 수 있습니다.'],
      things: {}, trays: [stack('물 온도 페이지', [0, 0], [{ cells: ['링크'], at: 1.8, state: 'new' }, { cells: ['본문'], at: 1.1, state: 'new' }, { cells: ['머리말'], at: 0.4, state: 'checking' }])],
      code: '---\ntype: concept\nsources: [water-temp.md]\nupdated: 2026-06-01\n---\n# 물 온도',
    },
    {
      kind: '개념', short: '링크', title: '페이지끼리 이어야 위키입니다',
      body: ['“물 온도” 페이지에 볶은 정도가 나오면 <code>[[볶은 정도]]</code>처럼 적어 그 페이지로 가는 <strong>링크</strong>를 답니다. LLM은 링크를 따라 옆 페이지까지 읽으며 여러 글에 흩어진 것을 한 번에 모읍니다. 위키가 앞에서 본 “여러 글을 이어야 하는 질문”에 강한 까닭입니다.', '어느 페이지에서도 링크하지 않은 페이지는 찾아갈 길이 없어 없는 것과 같습니다. 그래서 새 페이지를 만들 때는 <strong>그 페이지로 오는 링크</strong>도 함께 답니다. 그저 많이 다는 것보다 왜 이어지는지 한마디 적는 편이 낫습니다.'],
      things: {}, trays: [{ label: '위키', at: [0, 0], lines: [{ cells: ['온도'], then: [{ at: 0.5, state: 'checking' }, { at: 1.3, state: 'new' }] }, { cells: ['볶기'], then: [{ at: 1.3, state: 'checking' }, { at: 2.1, state: 'new' }] }, { cells: ['굵기'], then: [{ at: 2.1, state: 'checking' }, { at: 2.9, state: 'new' }] }, { cells: ['주전자'], then: [{ at: 2.9, state: 'passed' }] }] }],
      code: '물 온도는 [[볶은 정도]]에 따라 다르다.\n연하게 볶은 콩에는 더 뜨거운 물을 쓴다.',
      cards: [{ title: '링크를 따라간 길', cols: ['읽은 페이지', '얻은 것'], lines: timeline([[['물 온도', '볶은 정도가 중요하다'], 0.5], [['볶은 정도', '굵기도 함께 바꾼다'], 1.3], [['분쇄 굵기', '연하게 볶을수록 곱게 간다'], 2.1]]) }],
    },
    {
      kind: '개념', short: '출처', title: '문장마다 어디서 왔는지 적습니다',
      body: ['위키의 문장에는 근거가 된 원문을 <strong>문장 가까이</strong> 적습니다. 페이지 끝에 글 이름만 모아 두면, 어느 말이 어느 글에서 왔는지 확인할 수 없습니다. 되도록 몇 번째 줄, 몇 쪽인지까지 적습니다.', 'LLM이 스스로 짐작한 말은 <strong>짐작이라고 표시</strong>합니다. 그래야 글쓴이의 주장, 여러 글을 묶은 결론, 근거 없는 말이 섞이지 않습니다. 출처가 제 역할을 하려면 눌러서 원문의 그 자리로 갈 수 있어야 합니다.'],
      ...DESK, packets: [text('docs', 'controller', 0, '문장'), ask('controller', 'file', 1.3, '어디?'), answer('file', 'controller', 2.6, '12번째 줄')],
      cards: [{ title: '물 온도 페이지의 문장', cols: ['문장', '근거'], lines: marked([[['90~96도를 권한다', '글 1의 12번째 줄'], 3.6, '있음'], [['연하게 볶을수록 뜨겁게', '글 2의 40번째 줄'], 3.9, '있음'], [['신맛이 더 좋아진다', '없음'], 4.2, '짐작', 'checking']]) }],
    },
    {
      kind: '개념', short: '색인과 기록', title: '무엇이 있고, 무슨 일이 있었나',
      body: ['<strong>색인</strong>(<code>index.md</code>)은 모든 페이지의 이름과 한 줄 설명을 모은 차례입니다. LLM은 위키를 통째로 읽지 않고, 색인을 먼저 본 다음 필요한 페이지만 엽니다. 카파시는 글 100개, 페이지 수백 장쯤까지는 색인만으로도 필요한 페이지를 잘 찾았다고 적었습니다. 페이지가 생기거나 없어지면 색인도 <strong>함께 고쳐야</strong> 합니다.', '<strong>기록</strong>(<code>log.md</code>)은 언제 무엇을 넣고 고쳤는지 적은 일기입니다. 지난 줄은 고치지 않고 끝에만 덧붙입니다. 예로 든 기록에서 <code>ingest</code>는 글을 넣은 일, <code>query</code>는 질문에 답한 일입니다. 새 대화에서 시작하는 LLM도 마지막 몇 줄을 읽으면 어디까지 했는지 압니다.'],
      ...DESK, packets: [ask('minji', 'controller', 0, '굵기는?'), text('docs', 'controller', 1.2, '색인'), text('docs', 'controller', 2.6, '굵기'), answer('controller', 'minji', 3.8, '답'), text('controller', 'docs', 4.2, '기록')],
      code: '## [2026-06-01] ingest | 볶기 강연\n## [2026-06-03] query | 굵기',
      cards: [{ title: 'index.md', cols: ['페이지', '한 줄 설명'], lines: marked([[['물 온도', '볶은 정도와 온도'], 2.4, '', 'passed'], [['분쇄 굵기', '굵기가 맛에 주는 영향'], 2.4, '열어 봄'], [['드리퍼', '모양에 따른 차이'], 2.4, '', 'passed']]) }],
    },
    {
      kind: '개념', short: '규칙 문서', title: '구조를 글로 적어야 지켜집니다',
      body: ['지금까지 정한 것을 <strong>규칙 문서</strong>에 적습니다. LLM 도구가 일을 시작할 때 읽는 <code>CLAUDE.md</code>나 <code>AGENTS.md</code> 같은 파일입니다. 이 문서가 없으면 LLM은 대화마다 다른 방식으로 정리합니다.', '처음부터 완벽하게 쓸 수는 없습니다. 써 보다가 어긋난 점이 나올 때마다 한 줄씩 고쳐 갑니다. 너무 길면 LLM도 놓치니, <strong>꼭 지킬 것만</strong> 짧게 적습니다.'],
      things: {}, trays: [LAYERS([0, 0])],
      cards: [{ title: '규칙 문서에 적을 것', lines: still('폴더와 페이지의 종류', '머리말과 링크의 모양', '출처를 적는 방법', '넣고, 묻고, 점검하는 차례', '하지 말아야 할 일') }],
    },
    {
      kind: '요약', short: '정리', title: '원문은 그대로, 위키는 이어지게',
      body: ['<dl class="terms"><dt>원문</dt><dd>고치지 않는 기준</dd><dt>위키</dt><dd>종류, 머리말, 링크, 출처를 갖춘 페이지들</dd><dt>색인과 기록</dt><dd>무엇이 있나, 무슨 일이 있었나</dd><dt>규칙 문서</dt><dd>어떻게 적고 일할지 정한 약속</dd></dl>', '이제 위키의 구조를 다 갖추었습니다. 다음에는 이 위키로 어떤 일을 할 수 있어야 하는지 봅니다.'],
      ...DESK, packets: [text('file', 'controller', 0, '원문'), text('controller', 'docs', 1.4, '페이지')],
    },
  ],
};
