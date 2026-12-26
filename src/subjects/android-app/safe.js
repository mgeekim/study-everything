import { answer, ask } from '../../story.js';
import { data, fork, legend, row, still, timeline } from './kit.js';

const PAY = { ...row('app', 'server', 'gateway'), labels: { server: '서점 서버', gateway: '결제 회사' } };
const DOOR = { ...fork('app', 'attacker', 'customer'), labels: { attacker: '나쁜 앱', customer: '사용자' } };
const PRICE = { ...row('attacker', 'server'), labels: { attacker: '고친 앱', server: '서점 서버' } };

export const safe = {
  id: 'safe',
  title: '남의 손에 있는 앱',
  summary: '앱에 넣은 비밀, 서버의 확인, Keystore, 열린 문, 앱 링크, 덜 요청하기, 흘리지 않기',
  legend,
  steps: [
    {
      kind: '문제', short: '숨긴 열쇠', title: '앱에 넣은 비밀은 꺼낼 수 있습니다',
      body: ['결제 회사를 부르려면 비밀 열쇠가 필요합니다. 편하게 앱 코드 안에 적어 두었습니다. 그런데 앱 파일(APK)은 <strong>누구나 내려받아 열어 볼 수</strong> 있습니다.', '이름을 알아보기 어렵게 바꾸거나 여러 조각으로 나눠 두어도 시간이 조금 더 걸릴 뿐입니다. 꺼낸 열쇠로 누군가 우리 이름으로 결제 회사를 부릅니다.'],
      ...row('app', 'attacker', 'gateway'), labels: { gateway: '결제 회사' }, packets: [data('app', 'attacker', 0, 'APK'), ask('attacker', 'gateway', 2.6, '열쇠')], notes: [{ on: 'attacker', at: 1.1, until: 2.5, text: '열어 봄', tone: 'bad' }, { on: 'gateway', at: 3.6, text: '믿어 버림', tone: 'bad' }],
      cards: [{ title: '앱 파일 안에서 나온 것', lines: timeline([['화면과 그림', 1.4, '', ''], ['서버 주소', 1.8, '', ''], ['결제 비밀 열쇠', 2.2, '새어 나감', 'bad']]) }],
    },
    {
      kind: '해결', short: '서버에 두기', title: '비밀은 우리 서버만 갖습니다',
      body: ['비밀 열쇠를 <strong>우리 서버</strong>로 옮깁니다. 앱은 로그인한 사용자로서 서버에 부탁하고, 서버가 확인한 뒤 결제 회사를 부릅니다.', '앱에는 열쇠가 없으니 열어 봐도 나올 것이 없습니다. 앱에 꼭 넣어야 하는 지도 서비스 열쇠 같은 것은, 그 서비스의 설정에서 우리 앱만 쓸 수 있게 제한합니다.'],
      ...PAY, packets: [ask('app', 'server', 0, '결제'), ask('server', 'gateway', 1.6, '열쇠'), answer('gateway', 'server', 2.8, '승인'), answer('server', 'app', 4, '됐어요')], notes: [{ on: 'server', at: 1, until: 2.6, text: '누군지 확인' }],
    },
    {
      kind: '개념', short: '다시 확인', title: '앱이 보낸 값을 그대로 믿지 않습니다',
      body: ['앱은 사용자의 폰에서 돕니다. 폰의 주인이 마음먹으면 앱을 고치거나, 앱인 척 직접 요청을 보낼 수 있습니다. 가격을 1원으로 적어 보내는 것도 어렵지 않습니다.', '그래서 앱에서 하는 확인은 사용자의 <strong>실수를 줄이는 친절</strong>이고, 진짜 확인은 <strong>서버가</strong> 합니다. 앱은 어떤 책인지만 보내고, 가격은 서버가 자기 DB에서 찾습니다.'],
      ...PRICE, packets: [ask('attacker', 'server', 0, '1원'), answer('server', 'attacker', 2, '원래 값')], notes: [{ on: 'server', at: 1, text: 'DB의 값을 씀' }],
      cards: [{ title: '주문을 받은 서버', cols: ['값', '어디 것을 쓰나'], lines: timeline([[['책 번호 3', '앱이 보낸 것'], 1, '있는 책'], [['가격 1원', '앱이 보낸 것'], 1.3, '버림', 'bad'], [['가격 12,000원', '서버의 DB'], 1.7, '씀']]) }],
    },
    {
      kind: '개념', short: 'Keystore', title: '열쇠를 꺼내지 않고 씁니다',
      body: ['로그인 표시처럼 폰에 꼭 두어야 하는 비밀도 있습니다. 앱 전용 공간은 다른 앱이 볼 수 없고, 안드로이드 10부터는 암호화도 되어 있어 보통은 여기에 두면 됩니다.', '더 단단히 지키려면 암호화해서 두고, 그 열쇠를 <strong>Keystore</strong>에 맡깁니다. 금고 직원에게 “이것을 잠가 주세요”라고 부탁하는 것과 같습니다. 열쇠는 <strong>앱의 메모리에 들어오지 않습니다</strong>. 많은 폰은 열쇠를 분리된 안전한 하드웨어에 둡니다.'],
      ...row('app', 'registry'), labels: { registry: 'Keystore' }, packets: [ask('app', 'registry', 0, '잠그기'), answer('registry', 'app', 2, '암호문')], notes: [{ on: 'registry', at: 1.1, text: '열쇠는 여기에' }],
      cards: [{ title: '앱이 갖는 것', cols: ['무엇', '앱에'], lines: [{ cells: ['잠근 로그인 표시', '-'], then: [{ at: 3, state: 'new', cells: ['잠근 로그인 표시', '있음'] }] }, { cells: ['열쇠', '없음'], state: 'passed' }] }],
    },
    {
      kind: '개념', short: '열린 문', title: '남이 열 수 있는 화면을 정합니다',
      body: ['다른 앱이 인텐트로 우리 앱의 화면을 열 수 있습니다. 어떤 화면을 열어 줄지는 매니페스트의 <code>android:exported</code>로 정합니다. <code>true</code>면 <strong>다른 앱도</strong> 열 수 있습니다.', '홈에서 여는 첫 화면은 <code>true</code>여야 합니다. “주문 확정” 같은 안쪽 화면은 <code>false</code>로 닫습니다. 열어 둔 화면은 로그인을 건너뛰고 바로 열릴 수 있으니, 받은 값을 스스로 확인합니다.'],
      ...DOOR, packets: [ask('customer', 'app', 0, '첫 화면'), { ...ask('attacker', 'app', 1.4, '주문 확정'), stop: 0.6 }], notes: [{ on: 'app', at: 2.1, text: '남에겐 닫힘' }],
      code: '<activity\n  android:name=".ConfirmActivity"\n  android:exported="false" />',
    },
    {
      kind: '개념', short: '앱 링크', title: '우리 주소는 우리 앱이 엽니다',
      body: ['메시지 속 주소를 누르면 앱의 책 화면이 바로 열리게 할 수 있습니다. 이것이 <strong>딥 링크</strong>입니다. 그런데 다른 앱도 “그 주소는 내가 열겠다”고 나설 수 있습니다. 그래서 안드로이드 12부터는 주인을 확인하지 못한 웹 주소를 보통 브라우저로 엽니다.', '<strong>앱 링크</strong>(App Links)는 이 주소의 주인이 우리임을 확인한 딥 링크입니다. 우리 웹사이트에 “이 앱이 우리 앱입니다”라고 적은 파일을 두면 안드로이드가 읽어 봅니다. 주소에 담긴 값은 누구나 지어낼 수 있으므로, 앱은 그 값도 확인하고 씁니다.'],
      ...row('registry', 'server'), labels: { registry: '안드로이드', server: '서점 웹사이트' }, packets: [ask('registry', 'server', 0, '앱 이름?'), answer('server', 'registry', 1.4, '파일')], notes: [{ on: 'registry', at: 2.5, text: '주인이 맞음' }],
      cards: [{ title: 'assetlinks.json에 적힌 것', cols: ['무엇', '왜'], lines: timeline([[['앱의 이름', '어느 앱인지'], 2.4], [['서명 지문', '같은 이름의 가짜 거르기'], 2.8]]) }],
    },
    {
      kind: '개념', short: '덜 요청하기', title: '권한 없이 되는 길부터 찾습니다',
      body: ['프로필 사진 한 장을 고르려고 모든 사진을 볼 권한을 달라고 하면, 사용자는 불안해서 거절합니다. <strong>사진 선택기</strong>(photo picker)를 쓰면 시스템이 고르는 화면을 보여 주고, 앱은 <strong>고른 사진만</strong> 받습니다. 권한이 필요 없습니다.', '꼭 필요한 권한은 앱을 켜자마자가 아니라 그 기능을 쓰려는 순간에 묻습니다. 거절해도 나머지 기능은 쓸 수 있게 합니다. 안드로이드 13부터는 알림을 보내는 데도 허락이 필요합니다.'],
      ...fork('gateway', 'app', 'customer'), labels: { gateway: '사진 선택기', customer: '사용자' }, packets: [ask('app', 'gateway', 0, '사진 1장'), ask('gateway', 'customer', 1.2, '고르기'), answer('customer', 'gateway', 2.8, '3번'), answer('gateway', 'app', 4, '3번만')],
      cards: [{ title: '앱이 볼 수 있는 사진', cols: ['사진', '앱이'], lines: [{ cells: ['1번, 2번', '볼 수 없음'], state: 'passed' }, { cells: ['3번', '-'], then: [{ at: 5, state: 'new', cells: ['3번', '볼 수 있음'], note: '받음' }] }] }],
    },
    {
      kind: '개념', short: '흘리지 않기', title: '무심코 남긴 기록을 조심합니다',
      body: ['문제를 찾으려고 로그인 표시나 주소를 <strong>로그</strong>에 찍어 두고 잊는 일이 많습니다. 오류를 모으는 도구로 함께 나가기도 합니다. 비밀번호, 카드 번호, 로그인 표시는 처음부터 기록하지 않습니다.', '서버와는 HTTPS로만 이야기합니다. 안드로이드 9 이상에 맞춘 앱은 암호화하지 않은 HTTP 연결이 <strong>기본으로 막혀</strong> 있습니다. 시험할 때 잠깐 열어 둔 설정이 실제 앱에 섞여 나가지 않게 합니다.'],
      ...row('app', 'server'), labels: { server: '오류 모음' }, packets: [data('app', 'server', 0, '기록')],
      cards: [{ title: '남겨도 되는 기록', cols: ['기록', ''], lines: timeline([[['주문 화면에서 멈춤', '남김'], 1], [['안드로이드 16, 앱 2.1', '남김'], 1.5], [['로그인 표시 eyJh…', '지움'], 2, '빼기', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '앱은 남의 손, 비밀은 우리 손',
      body: ['<dl class="terms"><dt>서버의 확인</dt><dd>앱이 보낸 값은 서버가 다시 봅니다</dd><dt>Keystore</dt><dd>열쇠를 꺼내지 않고 쓰게 하는 금고</dd><dt>exported</dt><dd>다른 앱이 열 수 있는지 정하는 표시</dd><dt>앱 링크</dt><dd>주인을 확인한 웹 주소로 앱 열기</dd><dt>사진 선택기</dt><dd>고른 사진만 받는, 권한 없는 길</dd></dl>', '이제 안전하게 돌아갑니다. 다음에는 빠르고 가볍게 돌아가는지 재어 봅니다.'],
      ...PAY, packets: [ask('app', 'server', 0, '결제'), ask('server', 'gateway', 1.4, '열쇠'), answer('gateway', 'server', 2.6, '승인'), answer('server', 'app', 3.8, '됐어요')],
      cards: [{ title: '어디에 둘까', cols: ['무엇', '어디에'], lines: still(['결제 비밀 열쇠', '우리 서버'], ['가격 확인', '우리 서버'], ['로그인 표시', '앱 전용 공간']) }],
    },
  ],
};
