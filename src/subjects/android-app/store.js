import { answer, ask } from '../../story.js';
import { data, legend, row, STORE, timeline } from './kit.js';

const ONLY = { ...row('screen', 'registry', 'server'), labels: { registry: '저장소' } };
const ORDER = row('app', 'server', 'db');
const orders = (...lines) => [{ title: '서버의 주문', cols: ['주문한 책', '요청 번호'], lines }];

export const store = {
  id: 'store',
  title: '인터넷이 없어도',
  summary: '저장할 곳 고르기, 오프라인 우선, Room, 보낼 일 적어 두기, 요청 번호, 마이그레이션',
  legend,
  steps: [
    {
      kind: '문제', short: '터널 안', title: '어제 본 책도 볼 수 없습니다',
      body: ['서점 앱이 책 목록을 늘 서버에서만 가져옵니다. 지하철이 터널에 들어가자 연결이 끊기고, 화면이 텅 빕니다.', '어제 이미 받아 본 목록인데도 폰에 남겨 두지 않았기 때문입니다. 저장소와 화면 사이에 있는 ViewModel은 그림에서 뺐습니다.'],
      ...ONLY, packets: [ask('screen', 'registry', 0, '책 목록'), { ...ask('registry', 'server', 1.2, '책 목록'), stop: 0.5 }, answer('registry', 'screen', 2.6, '실패')], notes: [{ on: 'screen', at: 3.6, text: '빈 화면', tone: 'bad' }],
    },
    {
      kind: '해결', short: '오프라인 우선', title: '폰 안의 것부터 보여 줍니다',
      body: ['화면은 언제나 <strong>폰 안의 DB</strong>에 있는 목록을 봅니다. 그래서 연결이 없어도 어제의 목록이 바로 뜹니다. 이것이 <strong>오프라인 우선</strong>입니다.', '서버에서 새 목록이 오면 화면에 바로 주지 않고 <strong>먼저 DB에 저장</strong>합니다. 화면은 DB가 바뀐 것을 보고 따라 바뀝니다. 화면이 보는 곳이 하나라서, 연결이 있을 때와 없을 때의 코드가 같습니다.'],
      ...STORE, packets: [ask('screen', 'registry', 0, '구독'), ask('registry', 'db', 1.1, '있는 목록?'), data('db', 'registry', 2.2, '어제 목록'), data('registry', 'screen', 3.3, '어제 목록'), ask('registry', 'server', 1.4, '새 목록?'), answer('server', 'registry', 3.4, '새 목록'), data('registry', 'db', 4.5, '저장'), data('db', 'registry', 5.6, '새 목록'), data('registry', 'screen', 6.7, '새 목록')],
      cards: [{ title: '화면에 보이는 것', cols: ['때', '목록'], lines: timeline([[['바로', '어제 받은 목록'], 4.3, '', ''], [['서버가 답한 뒤', '새 목록'], 7.7, '바뀜']]) }],
    },
    {
      kind: '개념', short: '저장할 곳', title: '크기와 쓰임에 맞춰 고릅니다',
      body: ['폰 안에는 다른 앱이 볼 수 없는 <strong>앱 전용 공간</strong>이 있고, 그 안에도 저장할 곳이 여럿입니다. “어두운 화면 사용” 같은 작은 설정은 DataStore에 둡니다. 예전의 SharedPreferences를 대신하는 도구입니다. 책과 주문처럼 찾고 정렬할 목록은 Room(DB)에, 표지 이미지처럼 큰 덩어리는 파일로 둡니다.', '파일 가운데 내려받은 표지처럼 서버에서 다시 받을 수 있는 것은 <strong>캐시 폴더</strong>에 둡니다. 폰의 공간이 모자라면 시스템이 이 폴더를 지울 수 있습니다. 거꾸로, 사용자가 쓴 글처럼 잃으면 안 되는 것을 캐시에 두면 안 됩니다.'],
      things: {}, trays: [{ label: '앱 전용 공간', at: [0, 0], lines: ['설정', '책', '표지'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.6, state: i === 2 ? '' : 'new', then: i === 2 ? [{ at: 3, state: 'lost' }] : [] })) }],
      cards: [{ title: '어디에 둘까', cols: ['무엇', '어디에'], lines: [...timeline([[['어두운 화면 설정', 'DataStore'], 0.4], [['책, 주문 목록', 'Room (DB)'], 1]]), { cells: ['내려받은 표지', '캐시 폴더'], at: 1.6, state: '', then: [{ at: 3, state: 'lost', note: '지워질 수 있음' }] }] }],
    },
    {
      kind: '개념', short: 'Room', title: '표가 바뀌면 화면까지 알려 줍니다',
      body: ['폰에는 작은 DB인 SQLite가 들어 있습니다. <strong>Room</strong>은 이것을 코틀린 코드로 편하게 쓰게 해 줍니다. DB에 내리는 명령인 SQL을 함수 위에 적어 두면 그 함수를 부를 때 실행되고, 틀린 SQL은 앱을 <strong>만들 때</strong> 바로 알려 줍니다.', '함수가 Flow를 돌려주게 적으면, 책을 담은 표가 바뀔 때마다 새 결과가 흘러나옵니다. “오프라인 우선” 단계에서 DB가 바뀌자 화면도 따라 바뀐 것이 이 덕분입니다.'],
      ...row('app', 'db'), labels: { db: '폰 안의 DB' }, packets: [ask('app', 'db', 0, '구독'), data('db', 'app', 1.2, '책 2권'), data('app', 'db', 2.6, '새 책'), data('db', 'app', 3.9, '책 3권')],
      code: '@Query("SELECT * FROM books")\nfun books(): Flow<List<Book>>\n\n@Insert\nsuspend fun add(book: Book)',
    },
    {
      kind: '개념', short: '보낼 일 적기', title: '못 보낸 일은 적어 두었다 보냅니다',
      body: ['터널에서 하트를 눌렀습니다. 앱은 사용자를 기다리게 하지 않고, 폰 안의 DB에 찜을 먼저 적어 하트를 켭니다. 그리고 “서버에 보낼 일”도 함께 적어 둡니다.', '보내는 일은 <strong>WorkManager</strong>에 맡깁니다. “연결되면 해 줘”라고 조건을 달아 두면, 앱을 닫아도 연결이 돌아온 뒤에 보냅니다. 서버가 거절하면 하트를 되돌리고 알려야 합니다.'],
      ...STORE, packets: [ask('screen', 'registry', 0, '찜하기'), data('registry', 'db', 1.1, '찜'), data('registry', 'screen', 2.2, '하트'), ask('registry', 'server', 4.2, '찜'), answer('server', 'registry', 5.3, '저장됨')], notes: [{ on: 'server', at: 0.4, until: 4, text: '연결 없음', tone: 'bad' }],
      cards: [{ title: '터널에서 하트를 누르면', cols: ['어디', '상태'], lines: [{ cells: ['폰 안의 DB', '-'], then: [{ at: 2.1, state: 'new', cells: ['폰 안의 DB', '찜함'] }] }, { cells: ['보낼 일', '-'], then: [{ at: 2.1, state: 'checking', cells: ['보낼 일', '1개'], note: '기다림' }, { at: 6.3, state: 'new', cells: ['보낼 일', '없음'], note: '보냄' }] }] }],
    },
    {
      kind: '문제', short: '두 번 주문', title: '답을 못 받으면 알 수가 없습니다',
      body: ['주문을 보냈는데 답이 오지 않았습니다. 주문이 서버에 닿지 못한 걸까요, 닿았는데 답만 사라진 걸까요? 앱은 <strong>구별할 수 없습니다</strong>.', '그래서 다시 보냈더니, 사실은 처음 주문도 서버에 저장되어 있었습니다. 같은 주문이 두 개가 되어, 책 한 권을 사려던 손님에게 두 권이 갑니다.'],
      ...ORDER, packets: [ask('app', 'server', 0, '주문'), data('server', 'db', 1.1, '저장'), { ...answer('server', 'app', 2.3, '됐어요'), stop: 0.5 }, ask('app', 'server', 4, '주문'), data('server', 'db', 5.1, '저장')],
      cards: orders({ cells: ['별을 읽는 법', '없음'], at: 2.1, state: 'new', note: '저장됨' }, { cells: ['별을 읽는 법', '없음'], at: 6.1, state: 'bad', note: '또 저장' }),
    },
    {
      kind: '해결', short: '요청 번호', title: '같은 번호면 한 번만 처리합니다',
      body: ['주문할 때 앱이 “a7”처럼 다른 주문과 겹치지 않는 <strong>요청 번호</strong>를 만들어 함께 보냅니다. 다시 보낼 때도 <strong>같은 번호</strong>를 씁니다.', '서버는 이미 처리한 번호면 새로 저장하지 않고 “그 주문은 됐어요”라고만 답합니다. 그래서 앱은 마음 놓고 다시 보낼 수 있습니다. 앱 혼자서는 안 되고 서버와 함께 정해야 하는 약속입니다.'],
      ...ORDER, packets: [ask('app', 'server', 0, 'a7 주문'), data('server', 'db', 1.1, '저장'), { ...answer('server', 'app', 2.3, '됐어요'), stop: 0.5 }, ask('app', 'server', 4, 'a7 주문'), answer('server', 'app', 5.4, '됐어요')], notes: [{ on: 'server', at: 5, text: '이미 있음' }],
      cards: orders({ cells: ['별을 읽는 법', 'a7'], at: 2.1, state: 'new', note: '한 번만' }),
    },
    {
      kind: '개념', short: '마이그레이션', title: '업데이트해도 옛 표가 남아 있습니다',
      body: ['앱의 새 버전에서 책 표에 저자를 적는 칸인 “저자” 열을 더했습니다. 하지만 앱을 업데이트해도 사용자의 폰에는 <strong>옛 버전이 만든 표</strong>와 데이터가 그대로 있습니다. 바꾸는 방법을 알려 주지 않으면 Room은 표를 열지 못하고 앱이 멈춥니다.', '그래서 표의 모양이 바뀔 때마다 번호를 붙입니다. 옛 표가 1번, 저자 열이 생긴 표가 2번입니다. 그리고 “1번을 2번으로 바꾸는 방법”을 앱에 함께 넣습니다. 이것이 <strong>마이그레이션</strong>입니다. 옛 표를 지우고 새로 만들면 아직 서버에 보내지 못한 것까지 사라집니다. 나중에 3번이 나와도 1번 표가 남은 폰이 있을 수 있으니, 1번에서 3번까지 바꾸는 방법도 이어져 있어야 합니다.'],
      things: {}, trays: [{ label: '표의 모양', at: [0, 0], lines: [{ cells: ['1번'], then: [{ at: 1, state: 'passed' }] }, { cells: ['2번'], at: 1, state: 'checking', then: [{ at: 2, state: 'passed' }] }, { cells: ['3번'], at: 2, state: 'new' }] }],
      code: '-- 1번 모양에서 2번 모양으로\nALTER TABLE books\n  ADD COLUMN author TEXT;',
      cards: [{ title: '1번 표를 가진 폰의 업데이트', cols: ['표 번호', '달라지는 것'], lines: timeline([[['1 → 2', '저자 열이 생김'], 1], [['2 → 3', '출간일 열이 생김'], 2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '폰 안의 것을 보고, 뒤에서 맞춥니다',
      body: ['<dl class="terms"><dt>오프라인 우선</dt><dd>폰 안의 DB를 보여 주고 서버와는 뒤에서 맞추기</dd><dt>Room</dt><dd>폰 안의 SQLite를 코드로 쓰는 도구</dd><dt>WorkManager</dt><dd>맡긴 일을 조건이 맞을 때 꼭 해 주는 도구</dd><dt>요청 번호</dt><dd>다시 보내도 한 번만 처리되게 하는 번호</dd><dt>마이그레이션</dt><dd>옛 표를 새 모양으로 바꾸는 방법</dd></dl>', '이제 이 데이터를 크기도 모양도 다른 화면들에 보여 줄 차례입니다.'],
      ...STORE, packets: [ask('registry', 'server', 0, '새 목록?'), answer('server', 'registry', 1.4, '새 목록'), data('registry', 'db', 2.6, '저장'), data('db', 'registry', 3.8, '새 목록'), data('registry', 'screen', 5, '새 목록')],
    },
  ],
};
