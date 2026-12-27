import { marked, still, timeline } from '../kit.js';
import { back, call, legend, line, say, split } from './kit.js';

const DESK = line('극장 앱', '예매 창구');

export const shape = {
  id: 'shape',
  title: '이름과 모양',
  summary: '제각각인 이름, 물건으로 짓는 주소, 메서드, 취소, 날짜와 돈, 감출 칸, 창구의 크기',
  legend,
  steps: [
    {
      kind: '문제', short: '제각각 이름', title: '하나를 알아도 다음을 짐작할 수 없습니다',
      body: ['영화 목록은 <code>/getMovieList</code>, 상영 시간은 <code>/show_times</code>, 예매는 <code>/newBooking</code>입니다. 만든 사람도 만든 날도 달라 이름이 제각각입니다. 준호가 상영관 목록을 보려고 이름을 짐작해 봅니다.', '<code>/getTheaterList</code>도, <code>/theaters</code>도 아니었습니다. 이런 창구는 주소를 <strong>하나하나 외우거나 물어봐야</strong> 합니다. 쓰는 사람마다 그 시간을 다시 들입니다.'],
      ...line('준호', '예매 창구'), packets: [call('준호', '예매 창구', 0, '첫 짐작'), back('예매 창구', '준호', 1.2, '없음'), call('준호', '예매 창구', 2.6, '둘째 짐작'), back('예매 창구', '준호', 3.8, '없음')], notes: [say('준호', 4.9, '이름이 뭐지?', undefined, 'bad')],
      cards: [{ title: '이 창구의 주소', cols: ['찾는 것', '주소'], lines: [...still(['영화', '/getMovieList'], ['상영', '/show_times'], ['예매', '/newBooking']), { cells: ['상영관', '?'], then: [{ at: 1, state: 'bad', cells: ['상영관', '/getTheaterList'], note: '없음' }, { at: 3.6, state: 'bad', cells: ['상영관', '/theaters'], note: '없음' }] }] }],
    },
    {
      kind: '해결', short: '물건 이름', title: '주소는 다루는 물건의 이름으로 짓습니다',
      body: ['먼저 극장에서 다루는 물건을 꼽습니다. 영화, 상영, 예매입니다. 주소에는 이 이름만 적습니다. 영화 전체는 <code>/movies</code>, 그중 12번은 <code>/movies/12</code>입니다. 이렇게 주소로 가리키는 물건을 <strong>리소스</strong>라고 합니다.', '규칙이 하나면 <code>/showings/501</code>이 무엇인지 설명 없이도 압니다. 12번 영화의 상영만 볼 때는 <code>/showings?movie=12</code>처럼 물음표 뒤에 조건을 붙입니다. 여러 개를 뜻하는 이름을 쓸지, 낱말을 무엇으로 이을지는 <strong>한 가지로 정해</strong> 끝까지 지킵니다.'],
      things: {}, trays: [{ label: '/movies', at: [0, 0], lines: [['11'], ['12', '501'], ['13']].map((cells, i) => ({ cells, at: 0.3 + i * 0.3, state: '', then: cells[1] ? [{ at: 1.8, state: 'new' }] : [] })) }, { label: '/showings', at: [0, -230], back: true, lines: ['501', '502', '503'].map((n, i) => ({ cells: [n], at: 1.2 + i * 0.2, state: '', then: i ? [] : [{ at: 2.6, state: 'new' }] })) }],
      joins: [{ from: [0, 1], to: [1, 0], at: 2.4 }],
      cards: [{ title: '한 가지 규칙', cols: ['주소', '가리키는 것'], lines: timeline([[['/movies', '영화 전체'], 0.9, '', ''], [['/movies/12', '12번 영화'], 1.8], [['/showings?movie=12', '그 영화의 상영'], 2.6]]) }],
    },
    {
      kind: '개념', short: '일은 메서드', title: '무엇을 할지는 주소 앞에 적습니다',
      body: ['물건의 이름만으로는 보려는 것인지 고치려는 것인지 모릅니다. 그 일은 HTTP에 이미 있는 <strong>메서드</strong>가 말해 줍니다. 읽기는 <code>GET</code>, 새로 맡기기는 <code>POST</code>, 일부를 고치기는 <code>PATCH</code>, 없애기는 <code>DELETE</code>입니다. 그래서 주소에 get이나 new를 넣지 않아도 됩니다.', '<code>GET</code>으로 물건을 바꾸면 안 됩니다. 브라우저나 검색 로봇은 <code>GET</code>이면 읽기만 한다고 믿고 <strong>묻지 않고 부르기도</strong> 합니다. <code>GET /bookings/77/cancel</code>을 만들어 두면 링크를 훑던 로봇이 예매를 취소할 수 있습니다.'],
      ...DESK, packets: [call('극장 앱', '예매 창구', 0, 'POST'), back('예매 창구', '극장 앱', 1.1, '77번'), call('극장 앱', '예매 창구', 2.2, 'GET'), back('예매 창구', '극장 앱', 3.3, '내용'), call('극장 앱', '예매 창구', 4.4, 'PATCH'), back('예매 창구', '극장 앱', 5.5, '고침')],
      trays: [{ label: '/bookings', at: [-90, -520], back: true, lines: [{ cells: ['76'] }, { cells: ['77'], at: 1, state: 'new', then: [{ at: 3.2, state: 'checking' }, { at: 3.8, state: '' }, { at: 5.4, state: 'new' }] }] }],
      cards: [{ title: '메서드와 주소', cols: ['부탁', '일어나는 일'], lines: timeline([[['POST /bookings', '예매가 생김'], 1], [['GET /bookings/77', '읽기만 함'], 3.2, '', ''], [['PATCH /bookings/77', '전화번호를 고침'], 5.4]]) }],
    },
    {
      kind: '개념', short: '취소', title: '고치기로 말하기 어려운 일도 있습니다',
      body: ['예매 취소는 예매를 지우는 일일까요? 취소해도 언제 샀고 얼마를 돌려주었는지는 남아야 합니다. 환불도 뒤따릅니다. <code>DELETE</code>라고 하면 쓰는 사람은 흔적 없이 사라진다고 짐작하기 쉽습니다.', '이럴 때는 <strong>일 자체를 물건으로</strong> 봅니다. “77번 예매의 취소”를 하나 만든다고 생각해 <code>POST /bookings/77/cancellation</code>으로 부탁합니다. 취소한 때와 돌려줄 돈도 이 주소에서 볼 수 있습니다. 모든 일을 억지로 물건으로 바꿀 필요는 없습니다. <code>/cancel</code>처럼 동작을 적기로 했다면 다른 곳에도 같은 방식을 씁니다.'],
      ...DESK, packets: [call('극장 앱', '예매 창구', 0.4, '취소 하나'), back('예매 창구', '극장 앱', 2.8, '환불 예정')],
      trays: [{ label: '77번 예매의 기록', at: [-90, -520], back: true, lines: [{ cells: ['예매'] }, { cells: ['결제'] }, { cells: ['취소'], at: 1.6, state: 'new' }, { cells: ['환불'], at: 2.2, state: 'checking' }] }],
      code: 'POST /bookings/77/cancellation\n\n{ "reason": "일정이 바뀜" }',
    },
    {
      kind: '개념', short: '날짜와 돈', title: '값에는 단위와 기준을 함께 적습니다',
      body: ['상영 시각에는 시간대를 붙입니다. <code>+09:00</code>은 한국 시각이라는 뜻이라, 뉴욕에서 봐도 <strong>같은 순간</strong>으로 바꿀 수 있습니다. 이 모양은 RFC 3339라는 문서에 정해져 있습니다. 돈은 소수점 셈에서 생기는 오차를 피하려고 가장 작은 단위의 정수로 적고, 어느 나라 돈인지 덧붙입니다.', '값이 없을 때도 뜻을 정합니다. 할인이 없다는 뜻의 <code>null</code>과, 칸이 아예 빠진 것과, 빈 글자는 서로 다릅니다. 특히 고치는 부탁에서 빠진 칸은 보통 “그대로 두라”로, <code>null</code>은 “지우라”로 읽습니다. 어느 쪽인지 <strong>문서에 적어</strong> 둡니다.'],
      ...split('예매 창구', '극장 앱', '제휴 사이트'), packets: [call('극장 앱', '예매 창구', 0, '501번'), call('제휴 사이트', '예매 창구', 0.4, '501번'), back('예매 창구', '극장 앱', 1.6, '+09:00'), back('예매 창구', '제휴 사이트', 2, '+09:00')],
      notes: [say('극장 앱', 2.8, '서울 19시'), say('제휴 사이트', 3.2, '뉴욕 5시')],
      code: '"startsAt":\n  "2027-01-08T19:00:00+09:00",\n"price": 14000,\n"currency": "KRW",\n"discount": null',
    },
    {
      kind: '개념', short: '감출 칸', title: '표의 줄을 그대로 내보내지 않습니다',
      body: ['데이터베이스의 한 줄을 통째로 답에 실으면 만들기는 편합니다. 그런데 거기에는 직원만 보는 메모와 영화사에 줄 돈도 들어 있습니다. 앱 화면에 보이지 않아도 <strong>답을 열어 보면 다 보입니다</strong>.', '그래서 내보낼 칸을 하나씩 골라 적습니다. 이름도 밖에서 알아듣게 바꿉니다. 받을 때도 같습니다. 손님이 고쳐도 되는 칸만 받아야, 요청에 <code>price</code>를 끼워 넣어 값을 바꾸는 일을 막습니다. 표와 창구를 떼어 놓으면 나중에 표를 고쳐도 약속은 그대로입니다.'],
      things: {}, trays: [{ label: '표에 있는 칸', at: [0, 0], lines: ['번호', '좌석', '원가', '메모'].map((n, i) => ({ cells: [n], then: [{ at: 0.6 + i * 0.6, state: i < 2 ? 'new' : 'lost' }] })) }],
      cards: [{ title: '예매 한 건', cols: ['표의 칸', '창구의 칸'], lines: marked([[['bk_no', 'id'], 0.6, '내보냄'], [['st_cd', 'seat'], 1.2, '내보냄'], [['cost', '-'], 1.8, '감춤', 'bad'], [['staff_memo', '-'], 2.4, '감춤', 'bad']]) }],
    },
    {
      kind: '문제', short: '너무 잘게', title: '화면 하나에 여러 번 다녀옵니다',
      body: ['예매 화면을 그리려면 영화 제목, 상영 시각, 남은 좌석이 필요합니다. 창구를 너무 잘게 나누면 앱이 세 번 다녀와야 합니다. 앞의 답에서 번호를 얻어야 다음을 물을 수 있으면 <strong>한꺼번에 보낼 수도 없습니다</strong>. 지하철의 느린 전화기에서는 그만큼 오래 기다립니다.', '그래서 늘 함께 쓰는 것은 한 답에 담습니다. 상영 한 건에 영화 제목과 남은 좌석 수를 넣는 식입니다. 그렇다고 출연진과 감상평까지 모두 넣으면 필요 없는 짐이 커집니다. 실제 화면 몇 개를 놓고 <strong>몇 번 다녀오는지</strong> 세어 보며 정합니다.'],
      ...DESK, packets: ['상영', '영화', '좌석'].flatMap((n, i) => [call('극장 앱', '예매 창구', i * 2.1, n), back('예매 창구', '극장 앱', 1 + i * 2.1, n)]),
      cards: [{ title: '한 번에 0.2초라면 (예)', cols: ['나눈 크기', '다녀온 횟수', '기다림'], lines: [{ cells: ['잘게', '0번', '0초'], then: [1, 2, 3].map((n) => ({ at: n * 2.1 - 0.1, state: n < 3 ? 'checking' : 'bad', cells: ['잘게', `${n}번`, `${(n * 2) / 10}초`] })) }, { cells: ['함께 담기', '1번', '0.2초'], at: 6.6, state: 'new' }] }],
    },
    {
      kind: '요약', short: '정리', title: '짐작이 맞는 창구가 쉬운 창구입니다',
      body: ['<dl class="terms"><dt>리소스</dt><dd>주소로 가리키는 물건. 영화, 상영, 예매</dd><dt>메서드</dt><dd>그 물건으로 할 일. GET은 읽기만</dd><dt>값의 기준</dt><dd>시간대, 돈의 단위, 비어 있음의 뜻</dd><dt>고른 칸</dt><dd>표가 아니라 약속한 칸만 주고받기</dd></dl>', '<code>/movies</code>라는 주소는 깔끔하지만 영화가 만 편이면 어떻게 될까요? 다음에는 <strong>많은 것을 나눠 주는</strong> 방법입니다.'],
      ...DESK, packets: [call('극장 앱', '예매 창구', 0, '예매'), back('예매 창구', '극장 앱', 1.4, '77번')],
      cards: [{ title: '이름을 짓고 나서', lines: still('다음 주소도 짐작이 되나?', 'GET이 읽기만 하나?', '시간대와 돈의 단위가 있나?', '감출 칸이 새지 않나?') }],
    },
  ],
};
