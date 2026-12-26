import { answer, ask } from '../../story.js';
import { marked, still, timeline } from '../kit.js';
import { DESK, legend, text } from './kit.js';

export const work = {
  id: 'work',
  title: '있어야 하는 기능',
  summary: '넣기, 어긋남 표시, 묻기, 좋은 답 저장하기, 점검, 바뀐 원문 따라가기, 검색, 되돌리기',
  legend,
  steps: [
    {
      kind: '개념', short: '세 가지 일', title: '넣고, 묻고, 점검합니다',
      body: ['LLM 위키의 기본 기능은 셋입니다. 새 글을 읽고 그 내용을 위키의 페이지에 더하는 <strong>넣기</strong>(ingest), 위키를 읽고 답하는 <strong>묻기</strong>(query), 어긋나거나 낡은 곳을 찾는 <strong>점검</strong>(lint)입니다.', '셋 가운데 하나라도 빠지면 오래가지 못합니다. 새 글을 넣지 않으면 위키가 낡고, 묻지 않으면 만들어 둔 쓸모가 없고, 점검하지 않으면 틀린 말이 쌓입니다. 나머지 기능은 이 셋을 돕습니다.'],
      things: {}, trays: [{ label: '되풀이하는 일', at: [0, 0], lines: ['넣기', '묻기', '점검'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.7, state: 'new' })) }],
      cards: [{ title: '언제 하나', cols: ['기능', '때'], lines: timeline([[['넣기', '새 글이 생길 때'], 0.4], [['묻기', '궁금할 때'], 1.1], [['점검', '날을 정해 두고 가끔'], 1.8]]) }],
    },
    {
      kind: '개념', short: '넣기', title: '글 하나를 넣으면 여러 페이지가 바뀝니다',
      body: ['민지가 새 글을 원문 폴더에 두고 “넣어 줘”라고 합니다. LLM은 글을 읽고, 관련된 페이지를 찾아 읽은 뒤, 요약을 만들고 여러 페이지를 고칩니다. 색인과 기록도 함께 고칩니다. 글 하나에 <strong>열 장 넘게</strong> 바뀌기도 합니다.', 'LLM이 곧바로 고치지 않고 <strong>먼저 계획을 보여 주게</strong> 하면 좋습니다. 민지는 “이 페이지를 이렇게 고치겠습니다”라는 계획을 보고 강조할 점을 말해 줄 수 있습니다. 처음에는 글을 한 번에 하나씩 넣는 편이 배우기 좋습니다.'],
      ...DESK, packets: [ask('minji', 'controller', 0, '넣어 줘'), text('file', 'controller', 1.2, '새 글'), text('docs', 'controller', 2.4, '페이지'), text('controller', 'docs', 4, '고침')],
      cards: [{ title: '새 글을 넣고 바뀐 것 (예)', cols: ['곳', '한 일'], lines: timeline([[['새 글의 요약', '새로 만듦'], 5], [['물 온도, 볶은 정도', '고침'], 5.4], [['index.md, log.md', '한 줄씩 더함'], 5.8]]) }],
    },
    {
      kind: '개념', short: '어긋남 표시', title: '서로 다른 말은 덮어쓰지 않습니다',
      body: ['있던 페이지에는 “92도”, 새 글에는 “96도”라고 적혀 있습니다. 새 글로 <strong>조용히 바꿔 버리면</strong> 앞의 근거가 사라집니다. 새 글이 늘 옳은 것도 아닙니다.', '그래서 둘을 나란히 적고 어긋난다고 표시합니다. 누가, 언제, 어떤 조건에서 한 말인지 견주면 <strong>둘 다 맞는 경우</strong>도 많습니다. 여기서는 콩을 볶은 정도가 달랐습니다. 풀리지 않으면 사람이 정할 때까지 표시를 남겨 둡니다.'],
      ...DESK, packets: [text('file', 'controller', 0, '96도'), text('docs', 'controller', 0.4, '92도'), text('controller', 'docs', 3, '둘 다')], notes: [{ on: 'controller', at: 1.5, until: 2.9, text: '서로 다름' }],
      cards: [{ title: '물 온도 페이지', cols: ['적힌 말', '조건', '근거'], lines: [{ cells: ['92도', '-', '글 2'], then: [{ at: 4, state: 'new', cells: ['92도', '진하게 볶은 콩', '글 2'], note: '조건 더함' }] }, { cells: ['96도', '연하게 볶은 콩', '글 6'], at: 4.4, state: 'new', note: '함께 적음' }] }],
    },
    {
      kind: '개념', short: '묻기', title: '페이지를 읽고, 근거를 달아 답합니다',
      body: ['질문이 오면 색인에서 페이지를 고르고, 링크를 따라 읽은 뒤 답합니다. 답에는 <strong>어느 페이지와 어느 원문</strong>에서 왔는지 붙입니다. 숫자나 인용처럼 정확해야 하는 것은 원문까지 내려가 확인합니다.', '위키에 없으면 <strong>“없습니다”라고 답하게</strong> 하는 것도 중요한 기능입니다. LLM이 원래 알던 지식으로 슬쩍 메우면, 위키를 근거로 한 답인지 아닌지 알 수 없습니다. 바깥 지식을 썼다면 그렇다고 밝히게 합니다.'],
      ...DESK, packets: [ask('minji', 'controller', 0, '몇 도?'), text('docs', 'controller', 1.2, '페이지'), text('file', 'controller', 2.5, '확인'), answer('controller', 'minji', 3.8, '답+근거')],
      cards: [{ title: '민지가 물은 것', cols: ['질문', '답'], lines: timeline([[['연한 콩은 몇 도?', '96도 (글 6)'], 4.8, '근거 있음'], [['보관은 몇 도?', '위키에 없습니다'], 5.4, '지어내지 않음', 'checking']]) }],
    },
    {
      kind: '개념', short: '좋은 답 저장', title: '좋은 답은 새 페이지가 됩니다',
      body: ['“종이 필터와 금속 필터를 견줘 줘”에 대한 답이 아주 좋았습니다. 대화창에 두면 사라지니 <strong>비교 페이지로 저장</strong>합니다. 글을 넣을 때뿐 아니라 질문할 때도 위키가 자라는 것입니다.', '모든 답을 넣지는 않습니다. 다시 쓸 만하고 근거가 분명한 것만, <strong>사람이 고른 뒤에</strong> 넣습니다. LLM이 쓴 답이 새 원문 행세를 하지 않도록, 근거는 여전히 처음의 원문을 가리키게 합니다.'],
      ...DESK, packets: [text('docs', 'controller', 0, '두 필터'), text('controller', 'minji', 1.4, '비교'), ask('minji', 'controller', 3.2, '저장!'), text('controller', 'docs', 4.4, '새 페이지')],
      cards: [{ title: '위키', cols: ['페이지', '어디서 왔나'], lines: [{ cells: ['종이 필터', '글 3'] }, { cells: ['금속 필터', '글 5'] }, { cells: ['두 필터 비교', '질문의 답 (글 3, 글 5)'], at: 5.4, state: 'new', note: '새로 생김' }] }],
    },
    {
      kind: '개념', short: '점검', title: '잘못된 곳을 정기적으로 찾습니다',
      body: ['페이지가 늘면 눈으로 다 볼 수 없습니다. 가끔 위키 전체를 훑어 <strong>끊긴 링크, 어느 페이지에서도 링크하지 않은 페이지, 근거 없는 문장, 서로 어긋난 말, 새 글에 밀려 낡은 말</strong>을 찾습니다.', '끊긴 링크나 빠진 머리말은 LLM이 아닌 <strong>일반 프로그램</strong>으로 찾는 편이 빠르고 정확합니다. LLM은 말뜻이 어긋나는 것처럼 읽어야 아는 일에 씁니다. 찾은 것을 한꺼번에 고치게 하지 말고, 목록으로 먼저 받아 봅니다.'],
      things: {}, trays: [{ label: '위키', at: [0, 0], lines: [['온도', 'new'], ['굵기', 'bad'], ['물맛', 'bad'], ['볶기', 'new']].map(([c, state], i) => ({ cells: [c], then: [{ at: 0.4 + i * 0.6, state: 'checking' }, { at: 1 + i * 0.6, state }] })) }],
      cards: [{ title: '점검 결과 (예)', cols: ['페이지', '잘못된 곳', '찾은 쪽'], lines: timeline([[['물 온도', '없음', '-'], 1, '괜찮음'], [['분쇄 굵기', '끊긴 링크', '프로그램'], 1.6, '고칠 것', 'bad'], [['물맛', '글 2와 어긋남', 'LLM'], 2.2, '고칠 것', 'bad'], [['볶은 정도', '없음', '-'], 2.8, '괜찮음']]) }],
    },
    {
      kind: '개념', short: '바뀐 원문', title: '바뀐 글만 다시 읽습니다',
      body: ['원문 백 개 가운데 하나가 바뀌었다고 LLM이 모두 다시 읽으면 돈과 시간이 아깝습니다. 그래서 파일마다 내용으로 계산한 짧은 값, <strong>해시</strong>를 적어 둡니다. 내용이 한 글자만 바뀌어도 이 값이 달라지므로, 적어 둔 값과 지금 값이 다른 파일만 다시 읽습니다.', '원문을 빼는 일도 필요합니다. 믿을 수 없는 글임을 알고 뺐다면, 그 글만 근거로 삼은 문장도 <strong>함께 걷어 내야</strong> 합니다. 문장마다 출처를 적어 두었기 때문에 가능한 일입니다.'],
      ...DESK, packets: [text('file', 'controller', 0.8, '글 2'), text('controller', 'docs', 2.2, '고침')],
      cards: [{ title: '원문의 해시 (예)', cols: ['글', '적어 둔 값', '지금 값'], lines: marked([[['글 1', '3fa1', '3fa1'], 0.3, '건너뜀', 'passed'], [['글 2', '9c07', 'b52e'], 0.6, '다시 읽음'], [['글 3', '71dd', '71dd'], 0.9, '건너뜀', 'passed']]) }],
    },
    {
      kind: '개념', short: '검색', title: '색인이 길어지면 찾아 주는 도구를 씁니다',
      body: ['페이지가 수천 장이 되면 색인만 읽는 데도 한참 걸립니다. 그때는 위키 안에서 찾아 주는 <strong>검색</strong>을 더합니다. 낱말이 같은 것을 찾는 방법과 뜻이 비슷한 것을 찾는 방법을 함께 쓰면, 제품 이름처럼 정확한 낱말로 물어도, 다른 말로 돌려 물어도 잘 찾습니다.', 'LLM이 검색을 <strong>도구로 부를 수 있게</strong> 해 두면 스스로 찾고, 읽고, 모자라면 또 찾습니다. 앞에서 본 RAG의 기술을 정리된 페이지 위에서 쓰는 셈입니다. 위키가 작을 때는 검색이 없어도 됩니다.'],
      things: { minji: [0, 0], controller: [0, -280], scheduler: [-290, -280], docs: [0, -570] }, links: [['minji', 'controller'], ['controller', 'scheduler'], ['controller', 'docs']], labels: { controller: 'LLM', scheduler: '검색', docs: '위키' },
      packets: [ask('minji', 'controller', 0, '쓴맛?'), ask('controller', 'scheduler', 1.2, '쓴맛'), answer('scheduler', 'controller', 2.4, '2장 찾음'), text('docs', 'controller', 3.6, '페이지 2장'), answer('controller', 'minji', 4.8, '답')],
      cards: [{ title: '검색이 찾은 페이지', cols: ['페이지', '찾은 까닭'], lines: timeline([[['쓴맛 줄이기', '낱말이 같음'], 3.4], [['지나치게 우러남', '뜻이 비슷함'], 3.8]]) }],
    },
    {
      kind: '개념', short: '되돌리기', title: '바뀐 곳을 보고, 잘못되면 돌아갑니다',
      body: ['LLM은 한 번에 열 장을 고치기도 합니다. 잘못 고쳤다면 한 번에 되돌릴 수 있어야 합니다. 위키는 글 파일 묶음이라, 파일이 바뀐 내력을 남기는 도구 <strong>Git</strong>으로 관리하기 좋습니다. 글을 한 번 넣을 때마다 바뀐 내용을 기록 하나로 남기는데, 이 기록을 커밋이라고 합니다.', '바뀐 줄만 모아 보여 주는 <strong>diff</strong>로 확인하고, 이상하면 그 커밋만 되돌립니다. 여럿이 쓰는 위키라면 LLM이 고친 것을 바로 반영하지 않고, 사람이 살펴본 뒤 합치게 합니다.'],
      things: {}, trays: [{ label: '커밋', at: [0, 0], lines: [{ cells: ['글 4'] }, { cells: ['글 5'] }, { cells: ['글 6'], at: 0.5, state: 'new', then: [{ at: 1.8, state: 'bad' }] }, { cells: ['되돌림'], at: 3, state: 'new' }] }],
      cards: [{ title: '글 6을 넣은 커밋의 diff (예)', cols: ['', '물 온도 페이지'], lines: timeline([[['-', '90~96도, 볶은 정도에 따라'], 1, '지워짐', 'bad'], [['+', '언제나 96도'], 1.4, '잘못 넣음', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '넣고, 묻고, 점검하기를 되풀이합니다',
      body: ['<dl class="terms"><dt>넣기</dt><dd>새 글의 내용을 여러 페이지에 더하고, 어긋나는 말은 표시하기</dd><dt>묻기</dt><dd>근거를 달아 답하고, 없으면 없다고 하기</dd><dt>점검</dt><dd>끊긴 링크, 링크가 없는 페이지, 낡거나 어긋난 말 찾기</dd><dt>해시</dt><dd>바뀐 글만 다시 읽게 하는 짧은 값</dd><dt>되돌리기</dt><dd>바뀐 곳을 보고 이전으로 돌아가기</dd></dl>', '기능을 다 갖춰도 틀린 말이 그럴듯하게 적혀 있을 수 있습니다. 마지막으로 믿을 수 있게 지키는 방법을 봅니다.'],
      ...DESK, packets: [text('file', 'controller', 0, '새 글'), text('controller', 'docs', 1.3, '고침'), ask('minji', 'controller', 2.7, '질문'), text('docs', 'controller', 3.9, '페이지'), answer('controller', 'minji', 5.1, '답')],
      cards: [{ title: '갖추는 차례', cols: ['때', '기능'], lines: still(['처음부터', '넣기, 묻기, 되돌리기'], ['글이 쌓이면', '점검, 바뀐 원문 찾기'], ['색인이 길어지면', '검색']) }],
    },
  ],
};
