import { still, timeline } from '../kit.js';
import { give, place, say, split } from './kit.js';

const PIPE = place({ '결제 서버': [-290, 0], '주문 서버': [0, 290], 수집기: [0, 0], '가 회사': [0, -290] }, ['주문 서버', '수집기'], ['결제 서버', '수집기'], ['수집기', '가 회사']);

export const otel = {
  id: 'otel',
  title: 'OpenTelemetry: 하나의 약속',
  summary: '도구에 묶인 코드, 공통 표준, API와 SDK, 자동 계측, Collector, 이름의 약속',
  legend: { write: '기록' },
  steps: [
    {
      kind: '문제', short: '도구에 묶임', title: '회사를 바꾸려면 코드를 다 고칩니다',
      body: ['가 회사의 관측 도구를 쓰려고 그 회사가 준 라이브러리로 기록을 남겼습니다. 주문 서버에도, 결제 서버에도 그 회사의 함수가 수백 번 나옵니다. 값이 올라 나 회사로 옮기려니 <strong>기록을 남기는 코드를 모두 다시</strong> 써야 합니다.', '쓰고 있는 웹 프레임워크나 DB 라이브러리도 문제입니다. 만든 사람이 회사마다 다른 도구를 모두 지원해 줄 수는 없습니다. 그래서 결국 직접 붙여야 합니다.'],
      ...split('주문 서버', '가 회사', '나 회사'), packets: [give('주문 서버', '가 회사', 0, '가의 모양'), { ...give('주문 서버', '나 회사', 1.6, '가의 모양'), stop: 0.6 }], notes: [say('나 회사', 2.3, '못 읽음', undefined, 'bad')],
      code: {
        JavaScript: "// 가 회사의 함수가 곳곳에 있습니다\ngaTool.startSpan('결제');\ngaTool.count('주문');",
        Python: "# 가 회사의 함수가 곳곳에 있습니다\nga_tool.start_span('결제')\nga_tool.count('주문')",
        Java: '// 가 회사의 함수가 곳곳에 있습니다\ngaTool.startSpan("결제");\ngaTool.count("주문");',
        Kotlin: '// 가 회사의 함수가 곳곳에 있습니다\ngaTool.startSpan("결제")\ngaTool.count("주문")',
      },
    },
    {
      kind: '해결', short: '공통 표준', title: '기록하는 법을 함께 정했습니다',
      body: ['<strong>OpenTelemetry</strong>는 로그, 지표, 추적을 <strong>어떤 모양으로 만들고 보낼지</strong> 정한 표준과, 그것을 해 주는 도구 모음입니다. 줄여서 OTel이라고 합니다. 특정 회사의 것이 아니라 쿠버네티스를 맡은 재단(CNCF)에서 여럿이 함께 만듭니다.', '이제 코드는 OTel의 모양으로 한 번만 남기고, 보낼 곳만 바꿉니다. OTel은 기록을 <strong>저장하거나 그래프로 보여 주지는 않습니다</strong>. 만들고, 모으고, 보내는 데까지만 맡습니다. 저장하고 보여 주는 도구는 따로 고릅니다.'],
      ...split('주문 서버', '가 회사', '나 회사'), packets: [give('주문 서버', '가 회사', 0, 'OTel 모양'), give('주문 서버', '나 회사', 1.6, 'OTel 모양')], notes: [say('나 회사', 2.7, '바로 읽음')],
      cards: [{ title: 'OTel이 맡는 일', cols: ['일', '누가'], lines: timeline([[['기록 만들기', 'OTel'], 0.2], [['모아서 보내기', 'OTel'], 1], [['저장하고 보여 주기', '고른 도구'], 2.7, '', 'checking']]) }],
    },
    {
      kind: '개념', short: 'API와 SDK', title: '부르는 말과 하는 일을 나눴습니다',
      body: ['OTel은 두 겹입니다. <strong>API</strong>는 “스팬을 시작해 줘” 같은 부르는 말만 정해 둔 얇은 겹입니다. <strong>SDK</strong>는 실제로 기록을 만들고, 골라내고, 보내는 두꺼운 겹입니다.', '웹 프레임워크 같은 라이브러리는 API만 부릅니다. 앱이 SDK를 켜지 않았다면 그 부름은 <strong>아무 일도 하지 않고 바로 돌아옵니다</strong>. 그래서 라이브러리를 만드는 사람은 누가 어떤 도구를 쓸지 몰라도 마음 놓고 넣을 수 있습니다. SDK는 앱이 시작할 때 한 곳에서만 켭니다.'],
      things: {}, trays: [{ label: '주문 서버 안', at: [0, 0], stack: true, lines: ['SDK', 'API', '라이브러리', '우리 코드'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.6, state: i === 0 ? 'checking' : i === 1 ? 'new' : '' })) }],
      code: {
        JavaScript: "const t = trace.getTracer('order');\nt.startActiveSpan('쿠폰 확인', (s) => {\n  checkCoupon();\n  s.end();\n});",
        Python: "t = trace.get_tracer('order')\nwith t.start_as_current_span('쿠폰 확인'):\n  check_coupon()",
        Java: 'var t = GlobalOpenTelemetry\n  .getTracer("order");\nvar s = t.spanBuilder("쿠폰 확인")\n  .startSpan();\ntry (var on = s.makeCurrent()) {\n  checkCoupon();\n} finally { s.end(); }',
        Kotlin: 'val t = GlobalOpenTelemetry\n  .getTracer("order")\nval s = t.spanBuilder("쿠폰 확인")\n  .startSpan()\ntry {\n  s.makeCurrent().use { checkCoupon() }\n} finally { s.end() }',
      },
    },
    {
      kind: '개념', short: '자동 계측', title: '코드를 고치지 않아도 많은 것이 남습니다',
      body: ['요청을 받고, 다른 서버를 부르고, DB에 묻는 일은 어느 서비스나 합니다. 이런 일의 스팬은 <strong>라이브러리를 감싸는 방법으로 저절로</strong> 만들 수 있습니다. 이것을 자동 계측이라고 합니다. 시작할 때 몇 줄만 더하면 됩니다. 언어에 따라 되는 범위가 다릅니다.', '하지만 자동 계측은 “DB에 물었다”는 알아도 “쿠폰을 확인했다”는 모릅니다. 우리 서비스에서만 뜻이 있는 일은 <strong>직접</strong> 스팬을 만들고 이름을 붙입니다. 먼저 자동으로 깔고, 궁금한 곳에만 손으로 더하는 순서가 편합니다.'],
      things: {}, trays: [{ label: '주문 하나의 스팬', at: [0, 0], lines: [['받기', ''], ['쿠폰', 'new'], ['DB', ''], ['결제', '']].map(([n, state], i) => ({ cells: [n], at: i === 1 ? 2.4 : 0.3 + i * 0.5, state })) }],
      cards: [{ title: '누가 남겼나', cols: ['스팬', '만든 쪽'], lines: timeline([[['POST /orders', '자동'], 0.3, '', ''], [['SELECT coupons', '자동'], 1.3, '', ''], [['POST /pay', '자동'], 1.8, '', ''], [['쿠폰 확인', '우리가 직접'], 2.4, '더함']]) }],
    },
    {
      kind: '개념', short: 'Collector', title: '가운데에서 받아 다듬어 보냅니다',
      body: ['서버마다 저장소로 바로 보내지 않고 <strong>Collector</strong>라는 수집기를 가운데 둡니다. 그림의 수집기가 그것입니다. 수집기는 기록을 받고(receiver), 다듬고(processor), 내보냅니다(exporter). 기록을 주고받는 말은 <strong>OTLP</strong>라는 OTel의 규칙입니다.', '카드 번호를 가리거나, 느린 추적만 고르거나, 여러 개를 묶어 보내는 일을 여기서 합니다. 서버의 코드를 고치지 않고 <strong>수집기의 설정만</strong> 바꾸면 됩니다. 작은 서비스라면 수집기 없이 바로 보내도 됩니다. 돌볼 것이 하나 늘기 때문입니다.'],
      ...PIPE, packets: [give('주문 서버', '수집기', 0, 'OTLP'), give('결제 서버', '수집기', 0.4, 'OTLP'), give('수집기', '가 회사', 2.8, '묶어서')], notes: [say('수집기', 1.5, '카드 번호 가림', 2.7)],
      cards: [{ title: '수집기 안의 세 칸', cols: ['칸', '하는 일'], lines: timeline([[['receiver', '받기'], 1], [['processor', '가리고 묶기'], 1.6], [['exporter', '보내기'], 2.8]]) }],
    },
    {
      kind: '해결', short: '보낼 곳 바꾸기', title: '수집기의 설정 한 곳만 고칩니다',
      body: ['이제 나 회사로 옮겨 봅시다. 주문 서버와 결제 서버는 <strong>한 줄도 고치지 않습니다</strong>. 수집기에게 “나 회사에도 보내”라고 적으면 됩니다. 한동안 두 곳에 함께 보내며 견줘 보고, 괜찮으면 가 회사를 지웁니다.', '아래 설정은 수집기의 설정 파일에서 추적이 지나는 길만 뽑은 것입니다. 받는 곳, 다듬는 것, 보내는 곳을 순서대로 적습니다.'],
      ...place({ '주문 서버': [0, 290], '가 회사': [-290, 0], 수집기: [0, 0], '나 회사': [0, -290] }, ['주문 서버', '수집기'], ['수집기', '가 회사'], ['수집기', '나 회사']),
      packets: [give('주문 서버', '수집기', 0, 'OTLP'), give('수집기', '가 회사', 1.4), give('수집기', '나 회사', 1.4)],
      code: 'service:\n  pipelines:\n    traces:\n      receivers: [otlp]\n      processors: [batch]\n      exporters: [otlp/ga, otlp/na]',
    },
    {
      kind: '개념', short: '이름의 약속', title: '같은 것은 같은 이름으로 부릅니다',
      body: ['주문 서버는 <code>method</code>, 결제 서버는 <code>http_method</code>라고 적으면 함께 찾을 수 없습니다. OTel은 자주 쓰는 정보의 이름을 정해 두었습니다. HTTP 요청의 방법은 <code>http.request.method</code>, 서비스의 이름은 <code>service.name</code>입니다. 이것을 <strong>시맨틱 컨벤션</strong>, 뜻에 관한 약속이라고 합니다.', '이름이 같으니 언어가 다른 서버의 기록도 한 화면에서 견줄 수 있고, 도구는 처음 보는 서비스의 기록도 바로 그래프로 그립니다. <strong>우리 서비스만의 정보</strong>는 <code>shop.coupon</code>처럼 앞에 우리 이름을 붙여 섞이지 않게 합니다.'],
      ...split('수집기', '주문 서버', '결제 서버'), packets: [give('주문 서버', '수집기', 0), give('결제 서버', '수집기', 0.4)],
      cards: [{ title: '이름을 맞추면', cols: ['정보', '정해진 이름'], lines: timeline([[['서비스', 'service.name'], 1.4], [['HTTP 방법', 'http.request.method'], 1.8], [['응답 코드', 'http.response.status_code'], 2.2], [['우리 쿠폰', 'shop.coupon'], 2.8, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '네 번째 기록', title: '코드의 어느 줄이 바빴는지 봅니다',
      body: ['추적은 “쿠폰 확인에 1.7초”까지 알려 줍니다. 그 안에서 어느 함수가 CPU를 썼는지는 <strong>프로파일</strong>이 알려 줍니다. 1초에 수십 번씩 “지금 어느 함수를 실행 중이지?”를 찍어 모은 기록입니다. 자주 찍힌 함수가 오래 일한 함수입니다.', 'OTel은 프로파일을 네 번째 기록으로 더하고 있습니다. 이 글을 쓰는 2026년 말에는 <strong>아직 시험 단계</strong>(알파)입니다. 추적, 지표, 로그부터 쓰고, CPU 값이 많이 드는 서비스라면 따로 살펴볼 만합니다.'],
      things: {}, trays: [{ label: '찍힌 함수', at: [0, 0], lines: ['글자', '비교', '비교', '비교', '저장', '비교'].map((n, i) => ({ cells: [n], at: 0.2 + i * 0.35, state: n === '비교' ? 'checking' : '' })) }],
      cards: [{ title: '찍힌 횟수 (예)', cols: ['함수', '횟수'], lines: timeline([[['쿠폰 비교', '4 / 6'], 2.4, '가장 바쁨', 'bad'], [['글자 다듬기', '1 / 6'], 2.7, '', ''], [['저장', '1 / 6'], 3, '', '']]) }],
    },
    {
      kind: '요약', short: '정리', title: '코드는 한 번, 도구는 언제든지',
      body: ['<dl class="terms"><dt>OpenTelemetry</dt><dd>기록을 만들고 보내는 방법의 공통 표준</dd><dt>API와 SDK</dt><dd>부르는 말, 실제로 기록하는 부분</dd><dt>Collector</dt><dd>받아서 다듬고 보내는 가운데의 수집기</dd><dt>OTLP</dt><dd>기록을 주고받는 규칙</dd><dt>시맨틱 컨벤션</dt><dd>같은 정보를 같은 이름으로 부르는 약속</dd></dl>', '기록이 잘 모입니다. 그렇다고 하루 종일 그래프를 쳐다볼 수는 없습니다. <strong>언제 사람을 깨워야 할까요?</strong>'],
      ...PIPE, packets: [give('주문 서버', '수집기', 0), give('결제 서버', '수집기', 0.4), give('수집기', '가 회사', 1.8)],
      cards: [{ title: '시작하는 순서', lines: still('자동 계측을 켠다', '서비스 이름을 정한다', '궁금한 일에만 스팬을 더한다', '필요해지면 수집기를 둔다') }],
    },
  ],
};
