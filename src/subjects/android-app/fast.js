import { ask } from '../../story.js';
import { data, legend, marked, row, still, timeline } from './kit.js';

const START = ['그림 도구 준비', '통계 도구 준비', '추천 책 받기', '첫 화면 그리기'];
// 작업 스레드에서 하는 일은 메인 스레드의 줄에 놓지 않는다
const start = (title, rows) => ({
  things: {}, trays: [{ label: '메인 스레드', at: [0, 0], lines: rows.filter((r) => r[4] !== '작업 스레드').map(([, , at, state], i) => ({ cells: [i + 1], at, state })) }],
  cards: [{ title, cols: ['한 일', '걸린 시간'], lines: timeline(rows.map(([name, ms, at, state, note], i) => [[note === '작업 스레드' ? name : `${i + 1}. ${name}`, ms], at, note, state])) }],
});
const HELD = { ...row('screen', 'music'), labels: { music: '알림 담당', screen: '책 화면' } };

export const fast = {
  id: 'fast',
  title: '빠르고 가볍게',
  summary: '먼저 재기, 앱 시작, 기준 프로필, 메모리 누수, 큰 이미지, 긴 목록 나눠 받기',
  legend,
  steps: [
    {
      kind: '개념', short: '먼저 재기', title: '짐작으로 고치지 않습니다',
      body: ['느리다는 말을 듣고 짐작으로 코드를 고치면, 정작 느린 곳은 그대로인 경우가 많습니다. 먼저 <strong>어디서 시간이 드는지 재고</strong>, 하나를 고친 다음, 같은 방법으로 다시 잽니다.', '잴 때는 사용자가 받을 앱과 똑같이 만든 <strong>출시용 빌드</strong>로 잽니다. 개발 중에 쓰는 디버그 빌드는 오류를 찾기 쉽게 만든 것이라 더 느리게 돕니다. 비싼 새 폰만이 아니라 느린 폰에서도 잽니다.'],
      things: {}, trays: [{ label: '되풀이', at: [0, 0], lines: ['재기', '고치기', '재기'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.8, state: i === 1 ? 'checking' : 'new' })) }],
      cards: [{ title: '책 목록이 열리는 시간 (예, 1000ms = 1초)', cols: ['한 일', '시간'], lines: timeline([[['처음 재기', '900ms'], 0.4, '', ''], [['글꼴 바꾸기', '900ms'], 1.2, '효과 없음', 'passed'], [['이미지 줄이기', '400ms'], 2, '빨라짐']]) }],
    },
    {
      kind: '문제', short: '느린 시작', title: '첫 화면 앞에 일이 줄을 섭니다',
      body: ['앱을 켤 때 필요한 도구를 모두 준비하고 추천 책까지 받습니다. 하나하나는 잠깐이지만, 화면을 맡은 일꾼인 메인 스레드가 혼자 차례로 하니 <strong>모두 더한 만큼</strong> 첫 화면이 늦어집니다.', '사용자는 그동안 빈 시작 화면만 봅니다. 폰이 느릴수록 더 오래 걸립니다.'],
      ...start('앱을 켠 뒤 (예)', [[START[0], '200ms', 0.4, 'passed'], [START[1], '300ms', 1, 'passed'], [START[2], '800ms', 1.9, 'passed'], [START[3], '100ms', 3.6, 'bad', '1.4초에 끝']]),
    },
    {
      kind: '해결', short: '미루기', title: '첫 화면에 필요한 것만 먼저 합니다',
      body: ['<strong>첫 화면을 그리는 데 꼭 필요한가?</strong>를 하나씩 묻습니다. 통계 도구는 화면이 뜬 뒤에 준비해도 됩니다. 추천 책은 메인 스레드와 따로 일하는 작업 스레드에서 받고, 받는 동안에는 폰 안에 있던 목록을 보여 줍니다.', '하는 일의 양은 같아도 사용자가 기다리는 시간은 짧아집니다.'],
      ...start('앱을 켠 뒤 (예)', [[START[0], '200ms', 0.4, 'passed'], [START[3], '100ms', 1, 'new', '0.3초에 끝'], [START[1], '300ms', 1.9, 'passed', '나중에'], [START[2], '800ms', 2.3, 'passed', '작업 스레드']]),
    },
    {
      kind: '개념', short: '기준 프로필', title: '자주 쓰는 길을 미리 번역해 둡니다',
      body: ['앱의 코드는 폰의 CPU가 알아듣는 말로 번역해야 빠르게 돕니다. 설치한 직후에는 앱을 쓰는 동안 그때그때 번역합니다. 그래서 처음 몇 번이 가장 느립니다. 자주 쓰는 코드를 폰이 알아내어 미리 번역하기까지 시간이 걸립니다.', '<strong>기준 프로필</strong>(Baseline Profile)은 “앱 켜기와 목록 넘기기에는 이 코드들을 씁니다”라는 목록입니다. 앱에 함께 넣으면 폰이 미리 번역해 둡니다. 공식 문서는 <strong>첫 실행부터 코드가 약 30% 빨리</strong> 돈다고 말합니다.'],
      ...row('app', 'cpu'), packets: [data('app', 'cpu', 0, '코드 목록')], notes: [{ on: 'cpu', at: 1.1, text: '미리 번역' }],
      cards: [{ title: '설치한 뒤 첫 실행', cols: ['하는 일', '쓰는 코드'], lines: marked([[['앱 켜기', '번역된 코드'], 1.4, '빠름'], [['목록 넘기기', '번역된 코드'], 1.8, '빠름'], [['가끔 여는 설정', '그때그때 번역'], 2.2, '', 'passed']]) }],
    },
    {
      kind: '문제', short: '메모리 누수', title: '떠난 화면을 누군가 붙잡고 있습니다',
      body: ['안드로이드는 앱에서 더는 쓰지 않는 것을 메모리에서 저절로 치웁니다. 하지만 다른 코드가 아직 <strong>붙잡고 있으면</strong> 쓰는 중으로 보고 치우지 않습니다.', '책 화면이 “새 소식이 오면 불러 줘”라며, 앱 안에서 소식을 전하는 코드인 알림 담당에게 자기를 등록했습니다. 알림 담당은 앱이 끝날 때까지 삽니다. 그래서 책 화면을 닫아도 등록이 남아 있어, 책 화면이 메모리에서 치워지지 못합니다. 이것이 <strong>메모리 누수</strong>입니다.'],
      ...HELD, packets: [ask('screen', 'music', 0, '등록')], off: { screen: 1.8 }, notes: [{ on: 'screen', at: 1.8, text: '화면 닫음' }, { on: 'music', at: 2.4, text: '아직 붙잡음', tone: 'bad' }],
      cards: [{ title: '메모리에 남은 책 화면', cols: ['한 일', '남은 화면'], lines: timeline([[['한 번 열고 닫기', '1개'], 2.4, '', 'bad'], [['또 열고 닫기', '2개'], 3, '', 'bad'], [['또 열고 닫기', '3개'], 3.6, '계속 쌓임', 'bad']]) }],
    },
    {
      kind: '해결', short: '놓아주기', title: '떠날 때 등록을 지웁니다',
      body: ['등록했으면 화면을 떠날 때 <strong>반드시 짝을 맞춰 해제</strong>합니다. Compose에서는 <code>DisposableEffect</code>의 <code>onDispose</code>에 해제하는 코드를 적습니다. 화면이 사라질 때 실행되는 자리입니다.', '더 간단한 규칙은 <strong>오래 사는 것이 짧게 사는 것을 붙잡지 않게</strong> 하는 것입니다. ViewModel은 화면보다 오래 살 수 있으니, ViewModel 안에 액티비티(앱의 화면 하나)나 화면 조각을 넣어 두지 않습니다.'],
      ...HELD, packets: [ask('screen', 'music', 0, '등록'), ask('screen', 'music', 1.3, '해제')], off: { screen: 2.5 }, notes: [{ on: 'screen', at: 2.5, text: '화면 닫음' }],
      code: 'DisposableEffect(news) {\n  news.add(listener)\n  onDispose { news.remove(listener) }\n}',
      cards: [{ title: '메모리에 남은 책 화면', cols: ['한 일', '남은 화면'], lines: timeline([[['한 번 열고 닫기', '0개'], 2.9], [['또 열고 닫기', '0개'], 3.4, '치워짐']]) }],
    },
    {
      kind: '개념', short: '큰 이미지', title: '보이는 크기만큼만 풉니다',
      body: ['사진 파일은 압축해 둔 것이라 크기가 작습니다. 화면에 그리려면 압축을 풀어 모든 점의 색을 메모리에 펼쳐야 하고, 점 하나에 보통 4바이트가 듭니다. 가로 2048, 세로 1536인 사진은 <strong>12MB</strong>가 됩니다.', '목록의 작은 칸에 보여 줄 거라면 처음부터 작게 펼칩니다. 가로와 세로를 각각 1/4로 줄이면 점의 수가 1/16이 되어 0.75MB면 됩니다. Coil이나 Glide 같은 이미지 도구는 칸의 크기에 맞춰 줄이고, 한 번 푼 것을 다시 씁니다.'],
      ...row('app', 'ram'), packets: [data('app', 'ram', 0, '원본'), data('app', 'ram', 1.8, '줄인 것')],
      cards: [{ title: '표지 한 장이 쓰는 메모리', cols: ['펼친 크기', '메모리'], lines: timeline([[['2048 × 1536', '12MB'], 1, '너무 큼', 'bad'], [['512 × 384', '0.75MB'], 2.8, '알맞음']]) }],
    },
    {
      kind: '개념', short: '나눠 받기', title: '만 권을 한 번에 받지 않습니다',
      body: ['책 만 권을 모두 받아 두고 보여 주면 시작도 늦고 메모리도 많이 씁니다. 사용자는 대개 앞의 몇십 권만 봅니다.', '그래서 줄을 만드는 일도, 책을 받아 오는 일도 조금씩 나눠서 합니다. <code>LazyColumn</code>은 <strong>화면에 보이는 줄만</strong> 만듭니다. <strong>Paging</strong>은 데이터를 30권씩 묶은 한 쪽(페이지)씩 받아 오고, 끝에 가까워지면 다음 쪽을 미리 부릅니다.'],
      ...row('screen', 'app', 'server'), packets: [ask('app', 'server', 0, '1쪽'), data('server', 'app', 1.2, '30권'), data('app', 'screen', 2.3, '8줄'), ask('app', 'server', 4, '2쪽'), data('server', 'app', 5.2, '30권')], notes: [{ on: 'screen', at: 3.4, text: '아래로 넘김' }],
      cards: [{ title: '책 10,000권의 목록 (예)', cols: ['무엇', '개수'], lines: [{ cells: ['받은 책', '0권'], then: [{ at: 2.2, state: 'new', cells: ['받은 책', '30권'] }, { at: 6.2, state: 'new', cells: ['받은 책', '60권'] }] }, { cells: ['만든 줄', '0줄'], then: [{ at: 3.3, state: 'new', cells: ['만든 줄', '8줄'], note: '보이는 만큼' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '덜 하고, 나중에 하고, 놓아줍니다',
      body: ['<dl class="terms"><dt>먼저 재기</dt><dd>고치기 전과 후를 같은 방법으로 재기</dd><dt>기준 프로필</dt><dd>미리 번역해 둘 코드의 목록</dd><dt>메모리 누수</dt><dd>다 쓴 것을 붙잡고 있어 치우지 못하는 일</dd><dt>Paging</dt><dd>긴 목록을 한 쪽씩 받아 오는 도구</dd></dl>', '이제 사용자에게 보낼 차례입니다. 한번 내보낸 앱은 거두어들이기 어렵습니다.'],
      things: {}, trays: [{ label: '살펴볼 곳', at: [0, 0], lines: ['시작', '목록', '이미지', '메모리'].map((c, i) => ({ cells: [c], at: 0.3 + i * 0.5, state: 'new' })) }],
      cards: [{ title: '스스로 묻기', lines: still('첫 화면에 꼭 필요한가?', '보이는 만큼만 만드나?', '떠날 때 놓아주나?') }],
    },
  ],
};
