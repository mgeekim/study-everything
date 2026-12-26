import { ask } from '../../story.js';
import { data, legend, marked, row, stack, still, timeline } from './kit.js';

const SHIP = { ...row('laptop', 'hub', 'customer'), labels: { laptop: '개발자', hub: 'Google Play', customer: '사용자' }, low: true };
const ROLL = [['1%', '100명'], ['10%', '1,000명'], ['100%', '10,000명']];

export const release = {
  id: 'release',
  title: '내보내기 전과 뒤',
  summary: '테스트, 세 가지 SDK 버전, R8, 서명과 앱 번들, 버전 번호, 단계적 출시, 지켜보기',
  legend: { ...legend, write: '앱 파일' },
  steps: [
    {
      kind: '문제', short: '거둘 수 없음', title: '웹사이트처럼 바로 고칠 수 없습니다',
      body: ['웹사이트는 서버만 고치면 모두가 새것을 봅니다. 앱은 <strong>사용자의 폰에 설치</strong>되어 있습니다. 잘못된 버전(그림의 2.0)이 나가면 고친 버전(2.1)을 다시 올려 심사를 받고, 사용자가 업데이트할 때까지 기다려야 합니다.', '몇 달 동안 업데이트하지 않는 사람도 있습니다. 그래서 내보내기 전에 거르고, 조금씩 내보내고, 내보낸 뒤에 지켜봅니다.'],
      ...SHIP, packets: [data('laptop', 'hub', 0, '2.0'), data('hub', 'customer', 1.2, '2.0'), data('laptop', 'hub', 3.2, '2.1')],
      cards: [{ title: '고친 2.1을 올린 날 (예)', cols: ['사용자의 버전', '비율'], lines: timeline([[['2.0', '100%'], 2.2, '앱이 멈춤', 'bad'], [['2.1', '아직 0%'], 4.2, '기다림', 'checking']]) }],
    },
    {
      kind: '개념', short: '테스트', title: '작은 것은 많이, 큰 것은 조금',
      body: ['<strong>테스트</strong>는 앱이 약속대로 움직이는지 코드로 확인하는 일입니다. “책 두 권이면 합계가 맞나” 같은 작은 테스트는 내 컴퓨터에서 금방 끝나므로 많이 둡니다.', '앱을 실제로 켜서 “검색하고 담고 주문하기”를 끝까지 눌러 보는 큰 테스트는 사용자와 가장 비슷하지만, 느리고 가끔 까닭 없이 실패합니다. 그래서 <strong>꼭 되어야 하는 흐름</strong>에만 조금 둡니다.'],
      things: {}, trays: [stack('테스트', [0, 0], [{ cells: ['작은 것'], at: 0.4, state: 'new' }, { cells: ['중간'], at: 1, state: '' }, { cells: ['큰 것'], at: 1.6, state: 'checking' }])],
      code: '@Test fun total() {\n  val cart = Cart(listOf(12000, 18000))\n  assertEquals(30000, cart.total)\n}',
      cards: [{ title: '테스트의 크기', cols: ['크기', '확인하는 것', '개수'], lines: timeline([[['작은 것', '합계 계산'], 0.4], [['중간', '화면과 ViewModel'], 1, '', ''], [['큰 것', '검색부터 주문까지'], 1.6, '', 'checking']]).map((l, i) => ({ ...l, cells: [...l.cells, ['많이', '적당히', '조금'][i]] })) }],
    },
    {
      kind: '개념', short: '세 버전', title: '어디까지 되고, 무엇에 맞췄나',
      body: ['앱에는 안드로이드 버전을 셋 적습니다. 이때 버전마다 붙은 다른 번호를 씁니다. 안드로이드 8은 26, 16은 36입니다. <code>minSdk</code>는 설치할 수 있는 <strong>가장 오래된</strong> 버전입니다. <code>compileSdk</code>는 앱을 만들 때 어느 버전의 기능까지 쓸 수 있는지 정합니다.', '<code>targetSdk</code>는 “이 버전에 맞춰 <strong>확인해 봤다</strong>”는 뜻입니다. 시스템은 이 값을 보고 새 규칙을 앱에 적용할지 정합니다. 그래서 값만 올리면 안 되고 달라진 점을 살펴봐야 합니다. Google Play는 targetSdk가 너무 낮은 앱을 받아 주지 않고, 그 기준을 해마다 올립니다.'],
      things: {}, trays: [{ label: '안드로이드', at: [0, 0], lines: [['7', 'passed'], ['8', 'new'], ['15', 'new'], ['16', 'checking']].map(([c, state], i) => ({ cells: [c], then: [{ at: 0.4 + i * 0.5, state }] })) }],
      cards: [{ title: '서점 앱의 설정 (예)', cols: ['이름', '값', '뜻'], lines: timeline([[['minSdk', '26', '안드로이드 8부터 설치'], 0.9], [['compileSdk', '36', '16의 기능까지 씀'], 1.4], [['targetSdk', '36', '16의 규칙에 맞춤'], 1.9, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '없는 기능', title: '옛 폰에서는 다른 길을 줍니다',
      body: ['새 버전에만 있는 기능을 옛 폰에서 부르면 앱이 멈춥니다. 그래서 부르기 전에 <strong>폰의 버전을 확인</strong>하고, 없는 기능이면 다른 방법을 쓰거나 감춥니다. 예를 들어 배경 화면에 맞춰 앱의 색을 바꾸는 기능은 안드로이드 12(코드의 31)부터 있습니다.', '많은 경우는 <strong>Jetpack</strong>(AndroidX)이 대신해 줍니다. 앱에 함께 담기는 구글의 도구 모음이라, 옛 폰에서도 비슷하게 동작하게 해 줍니다. 그림의 폰은 안드로이드 8이라, 앱이 정해 둔 기본 색을 씁니다.'],
      ...row('app', 'screen'), labels: { screen: '안드로이드 8' }, packets: [ask('app', 'screen', 0.8, '기본 색')], notes: [{ on: 'app', at: 0, until: 2.6, text: '버전 확인' }],
      code: 'if (Build.VERSION.SDK_INT >= 31) {\n  dynamicLightColorScheme(context)\n} else {\n  lightColorScheme()\n}',
      cards: [{ title: '배경 화면에 맞춘 색', cols: ['폰', '앱의 색'], lines: marked([[['안드로이드 12 이상', '배경 화면을 따라감'], 0.4, '해당 없음', 'passed'], [['안드로이드 8', '정해 둔 기본 색'], 1.8, '이쪽']]) }],
    },
    {
      kind: '개념', short: 'R8', title: '안 쓰는 것을 빼고 줄입니다',
      body: ['가져다 쓴 도구에는 우리가 부르지 않는 코드도 많습니다. <strong>R8</strong>은 출시용 앱을 만들 때 쓰지 않는 코드를 빼고, 긴 이름을 짧게 바꿔 앱을 작게 만듭니다.', '두 가지를 챙깁니다. 실행 중에 이름으로 찾아 쓰는 코드는 R8이 안 쓰는 줄 알고 빼 버릴 수 있으니, <strong>남길 것을 규칙으로</strong> 적습니다. 그리고 오류 기록에도 짧은 이름이 찍히므로, 원래 이름을 되찾는 <code>mapping.txt</code>를 버전마다 보관합니다. 내보내기 전 확인도 R8로 줄인 앱으로 합니다.'],
      things: {}, trays: [{ label: '앱의 코드', at: [0, 0], lines: [{ cells: ['주문'], then: [{ at: 1.4, state: 'new' }] }, { cells: ['검색'], then: [{ at: 1.4, state: 'new' }] }, { cells: ['안 씀'], then: [{ at: 0.6, state: 'lost' }] }] }],
      cards: [{ title: 'R8이 한 일', cols: ['원래 이름', '바뀐 이름'], lines: [...['OrderScreen', 'SearchScreen'].map((c, i) => ({ cells: [c, '-'], then: [{ at: 1.4, state: 'new', cells: [c, 'ab'[i]], note: '줄임' }] })), { cells: ['OldChart', '-'], then: [{ at: 0.6, state: 'lost', note: '빠짐' }] }] }],
    },
    {
      kind: '개념', short: '서명과 번들', title: '도장을 찍어 한 묶음으로 올립니다',
      body: ['<strong>서명</strong>은 누가 만든 앱인지 증명하는 도장입니다. 업데이트는 보통 같은 도장이어야 설치됩니다. 도장을 바꾸려면 옛 도장으로 새 도장을 인정했다는 증명이 있어야 합니다. 지금은 보통 도장을 둘로 나눕니다. 개발자는 올릴 때 쓰는 도장인 <strong>업로드 키</strong>를 찍어 올리고, 사용자에게 갈 앱의 도장은 Google Play가 보관하며 찍습니다. 업로드 키는 잃어버려도 다시 등록할 수 있습니다.', '올리는 것은 APK가 아니라 <strong>앱 번들</strong>(AAB)입니다. 모든 언어의 글과 여러 화면에 맞춘 그림을 담아 올리면, Google Play가 폰마다 필요한 것만 골라 APK로 만들어 줍니다.'],
      ...SHIP, packets: [data('laptop', 'hub', 0, '번들'), data('hub', 'customer', 2.4, 'APK')], notes: [{ on: 'hub', at: 1.1, until: 2.3, text: '골라서 서명' }],
      cards: [{ title: '이 폰에 가는 것 (예)', cols: ['번들에 든 자료', '받나'], lines: marked([[['한국어 글', '받음'], 1.4, '골라짐'], [['독일어 글', '안 받음'], 1.7, '', 'passed'], [['촘촘한 화면용 그림', '받음'], 2, '골라짐']]) }],
    },
    {
      kind: '개념', short: '버전 번호', title: '사람이 볼 것과 기계가 볼 것',
      body: ['<code>versionName</code>은 “2.1”처럼 <strong>사람에게</strong> 보이는 이름입니다. <code>versionCode</code>는 <strong>기계가</strong> 어느 것이 새것인지 견주는 정수입니다. 올릴 때마다 커져야 하고, 한 번 쓴 값은 다시 쓸 수 없습니다.', '폰은 보통 더 작은 번호로 되돌리는 설치를 막습니다. 그래서 문제가 생겨 옛 코드로 돌아갈 때도, <strong>더 큰 번호</strong>를 붙여 새 버전으로 올립니다.'],
      things: {}, trays: [{ label: 'versionCode', at: [0, 0], lines: [{ cells: ['20'], at: 0.4, state: 'passed' }, { cells: ['21'], at: 1.2, state: 'bad' }, { cells: ['22'], at: 2.4, state: 'new' }] }],
      cards: [{ title: '올린 버전 (예)', cols: ['번호', '이름', '담긴 코드'], lines: timeline([[['20', '2.0', '잘 되던 코드'], 0.4, '', 'passed'], [['21', '2.1', '문제가 있는 코드'], 1.2, '멈춤', 'bad'], [['22', '2.2', '2.0의 코드'], 2.4, '되돌림']]) }],
    },
    {
      kind: '개념', short: '단계적 출시', title: '조금씩 내보내며 살핍니다',
      body: ['업데이트를 모두에게 한꺼번에 보내지 않고, 받는 사용자를 전체의 1%, 10%, 100%로 늘려 갑니다. 이것이 <strong>단계적 출시</strong>입니다. 처음 1%에서 문제가 보이면 거기서 멈춥니다.', '멈추면 새로 받는 사람은 없어지지만, <strong>이미 받은 사람은 그 버전에 그대로</strong> 있습니다. 그들에게는 고친 새 버전을 보내야 합니다. 문제가 될 만한 새 기능에는 서버에서 끌 수 있는 스위치를 달아 두기도 합니다.'],
      ...SHIP, packets: [data('laptop', 'hub', 0, '2.2'), data('hub', 'customer', 1.3, '1%'), data('hub', 'customer', 2.9, '10%'), data('hub', 'customer', 4.5, '100%')],
      cards: [{ title: '10,000명에게 내보내기 (예)', cols: ['비율', '받은 사람'], lines: timeline(ROLL.map((cells, i) => [cells, 2.3 + i * 1.6, i < 2 ? '괜찮음' : '모두에게'])) }],
    },
    {
      kind: '개념', short: '지켜보기', title: '내보낸 뒤에도 숫자를 봅니다',
      body: ['Google Play의 <strong>Android vitals</strong>는 동의한 사용자의 폰에서 앱이 갑자기 꺼지거나(멈춤), 눌러도 답이 없거나(응답 없음), 배터리를 많이 쓰는 일을 겪은 사용자의 비율을 모아 보여 줍니다. 내 폰에서는 한 번도 못 본 문제가 여기서 보입니다.', '정해진 기준을 넘으면 Google Play에서 앱이 <strong>덜 보이게</strong> 될 수 있습니다. 어느 버전, 어느 폰에서 늘었는지 보고 다음에 고칠 것을 정합니다.'],
      ...row('customer', 'hub', 'laptop'), labels: { customer: '사용자', hub: 'Google Play', laptop: '개발자' }, legend: { write: '기록' }, packets: [data('customer', 'hub', 0, '멈춤'), data('hub', 'laptop', 1.4, '비율')],
      cards: [{ title: '하루에 문제를 겪은 사용자 비율', cols: ['문제', '우리 앱 (예)', 'Play 기준'], lines: timeline([[['멈춤', '0.6%', '1.09%'], 2.4, '괜찮음'], [['응답 없음', '0.7%', '0.47%'], 2.9, '넘음', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '거르고, 조금씩, 지켜봅니다',
      body: ['<dl class="terms"><dt>targetSdk</dt><dd>어느 버전의 규칙에 맞췄는지 알리는 값</dd><dt>R8</dt><dd>안 쓰는 코드를 빼고 이름을 줄이는 도구</dd><dt>앱 번들</dt><dd>폰마다 필요한 것만 골라 주도록 올리는 묶음</dd><dt>versionCode</dt><dd>올릴 때마다 커지는 정수</dd><dt>단계적 출시</dt><dd>적은 사람부터 차례로 내보내기</dd></dl>', '상태로 그리고, 일을 나누고, 인터넷 없이도 되게 하고, 비밀을 지키고, 속도를 재고, 조심스럽게 내보냅니다. 앱은 이 과정을 되풀이하며 자랍니다.'],
      ...SHIP, packets: [data('laptop', 'hub', 0, '번들'), data('hub', 'customer', 1.4, '1%'), data('hub', 'customer', 2.8, '100%')],
      cards: [{ title: '내보내기 전에', lines: still('테스트가 모두 통과했나', '줄인 앱으로 눌러 봤나', '옛 버전에서 업데이트해 봤나', 'versionCode를 올렸나') }],
    },
  ],
};
