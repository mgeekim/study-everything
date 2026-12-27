import { still, timeline } from '../kit.js';
import { back, call, give, legend, line, place, say, split, TRIANGLE } from './kit.js';

const FOUR = place({ '로그인 창구': [-290, 0], '사진 창고': [0, -290], 민지: [-290, 290], '인화 가게': [0, 0] }, ['민지', '인화 가게'], ['민지', '로그인 창구'], ['인화 가게', '로그인 창구'], ['인화 가게', '사진 창고']);

export const oauth = {
  id: 'oauth',
  title: '비밀번호 없이 빌려주기',
  summary: 'OAuth의 네 역할, 허락과 범위, 잠깐 쓰는 코드, 입장권, PKCE, 돌아갈 주소',
  legend,
  steps: [
    {
      kind: '문제', short: '비밀번호 주기', title: '사진 세 장에 집 열쇠를 줍니다',
      body: ['민지는 사진 세 장을 뽑으려고 인화 가게 사이트에 들어갔습니다. 가게가 “가족 사진첩의 비밀번호를 알려 주시면 저희가 가져올게요”라고 합니다. 비밀번호를 주면 가게는 민지로 로그인합니다. 사진첩에는 <strong>진짜 민지와 똑같아 보입니다</strong>.', '그러면 가게는 세 장뿐 아니라 모든 사진을 보고, 지우고, 비밀번호까지 바꿀 수 있습니다. 가게가 착해도 가게의 DB가 새면 끝입니다. 그만 쓰게 하려면 비밀번호를 바꿔야 하는데, 그러면 비밀번호를 준 다른 곳도 모두 끊깁니다. <strong>조금만, 잠깐만, 언제든 거둘 수 있게</strong> 빌려주는 방법이 필요합니다.'],
      ...line('민지', '인화 가게', '사진첩'), packets: [give('민지', '인화 가게', 0, '비밀번호'), call('인화 가게', '사진첩', 1.4, '비밀번호'), give('사진첩', '인화 가게', 2.7, '사진')], notes: [say('사진첩', 2.5, '민지로 앎')],
      cards: [{ title: '인화 가게가 할 수 있는 일', cols: ['일', '필요한가'], lines: timeline([[['고른 사진 세 장 보기', '필요함'], 2.6], [['다른 사진 모두 보기', '아님'], 3, '되어 버림', 'bad'], [['사진 지우기', '아님'], 3.4, '되어 버림', 'bad'], [['비밀번호 바꾸기', '아님'], 3.8, '되어 버림', 'bad']]) }],
    },
    {
      kind: '개념', short: '네 역할', title: '주인, 가게, 창구, 창고',
      body: ['<strong>OAuth</strong>는 비밀번호를 주지 않고 할 수 있는 일의 일부만 다른 앱에 빌려주는 약속입니다. 네 역할이 나옵니다. 사진의 주인은 민지, 빌리려는 앱(클라이언트)은 인화 가게입니다. 가족 사진첩은 두 역할로 나뉩니다. 민지에게 허락을 받고 표를 주는 <strong>로그인 창구</strong>(인가 서버)와, 표를 보고 사진을 내주는 <strong>사진 창고</strong>(리소스 서버)입니다.', '큰 흐름은 이렇습니다. 민지가 창구에서 허락하면, 가게는 창구에서 입장권(액세스 토큰)을 받아 창고에 냅니다. <strong>민지의 비밀번호는 창구에만</strong> 갑니다. 그림은 큰 흐름만 보여 줍니다. 허락이 가게까지 어떻게 전해지는지는 이제부터 하나씩 봅니다.'],
      ...FOUR, packets: [call('민지', '로그인 창구', 0.2, '허락'), give('로그인 창구', '인화 가게', 1.6, '입장권'), call('인화 가게', '사진 창고', 3, '입장권'), give('사진 창고', '인화 가게', 4.3, '사진')],
      cards: [{ title: '누가 무엇을 하나', cols: ['그림', '하는 일'], lines: timeline([[['민지', '허락한다'], 0.2, '', ''], [['로그인 창구', '표를 준다'], 1.6, '', ''], [['인화 가게', '표를 받아 쓴다'], 2.6, '', ''], [['사진 창고', '표를 보고 내준다'], 4, '', '']]) }],
    },
    {
      kind: '개념', short: '허락과 범위', title: '무엇을 빌려줄지 보여 줍니다',
      body: ['민지가 가게에서 “사진첩에서 가져오기”를 누르면, 가게는 민지의 브라우저를 로그인 창구로 보냅니다. 여기부터는 <strong>사진첩의 화면</strong>입니다. 민지는 창구에 로그인하고 “인화 가게가 고른 사진을 보려고 합니다. 허락할까요?”라는 물음을 봅니다. 가게는 이 화면에서 민지가 적는 것을 보지 못합니다.', '빌려주는 일의 크기를 <strong>범위</strong>(scope)라고 합니다. 가게는 “사진 보기”만 부탁했으니, 받은 표로 사진을 지우지는 못합니다. 범위는 필요한 만큼만 부탁합니다. 세 장을 뽑는 가게가 지우기까지 부탁한다면 민지가 의심해야 합니다. 허락은 나중에 창구에서 거둘 수 있습니다.'],
      ...TRIANGLE, packets: [call('민지', '인화 가게', 0, '가져오기'), back('인화 가게', '민지', 1.2, '창구로'), call('민지', '로그인 창구', 2.4, '로그인'), back('로그인 창구', '민지', 3.6, '허락할까요?'), call('민지', '로그인 창구', 5, '허락')],
      cards: [{ title: '인화 가게가 부탁한 범위', cols: ['할 일', '부탁했나'], lines: [{ cells: ['고른 사진 보기', '예'], at: 3.4, state: 'checking', then: [{ at: 6, state: 'new', note: '허락' }] }, { cells: ['사진 올리기', '아니요'], at: 3.4, state: 'passed' }, { cells: ['사진 지우기', '아니요'], at: 3.4, state: 'passed' }] }],
    },
    {
      kind: '개념', short: '잠깐 쓰는 코드', title: '브라우저에는 교환권만 맡깁니다',
      body: ['민지가 허락하면 창구는 가게에 알려야 합니다. 창구는 민지의 브라우저를 가게로 돌려보내면서, 주소 끝에 짧은 값을 붙입니다. 이것이 <strong>인가 코드</strong>입니다. 입장권이 아니라 입장권으로 바꿀 수 있는 <strong>교환권</strong>입니다.', '왜 입장권을 바로 주지 않을까요? 주소는 방문 기록이나 서버의 기록에 남아 새기 쉽기 때문입니다. 그래서 새어도 덜 위험한 것을 보냅니다. 코드는 <strong>한 번만</strong> 쓸 수 있고 금방 끝납니다. 표준은 길어도 10분을 넘기지 말라고 권합니다. 예전에는 입장권을 주소에 바로 붙이는 방식도 있었지만, 이제는 피하라고 합니다.'],
      ...TRIANGLE, packets: [call('민지', '로그인 창구', 0, '허락'), give('로그인 창구', '민지', 1.4, '코드'), give('민지', '인화 가게', 2.8, '코드')], notes: [say('인화 가게', 4, '아직 입장권 없음')],
      code: 'https://print.example/back\n  ?code=SplxlOBe…\n  &state=xyz…',
      cards: [{ title: '두 가지 값', cols: ['', '코드', '입장권'], lines: still(['지나는 길', '브라우저', '서버끼리'], ['쓰는 횟수', '한 번', '끝날 때까지 여러 번'], ['내는 곳', '창구', '사진 창고']) }],
    },
    {
      kind: '개념', short: '입장권 받기', title: '코드를 창구에 내고 바꿉니다',
      body: ['코드를 받은 가게의 서버는 이제 브라우저를 거치지 않고 <strong>창구에 직접</strong> 연결합니다. 코드와 함께, 미리 등록할 때 받은 가게만의 비밀도 냅니다. 창구는 “이 가게에 준 코드가 맞고 아직 안 썼다”라는 것을 확인하고 입장권을 줍니다.', '가게는 입장권을 사진 창고에 내고 사진을 받습니다. 창고는 입장권이 살아 있는지, 범위에 “사진 보기”가 있는지 봅니다. 그리고 앞 레슨에서처럼 <strong>민지가 봐도 되는 사진인지</strong>도 봅니다. 범위는 민지가 할 수 있는 일을 줄일 뿐, 민지도 못 하는 일을 가게가 하게 해 주지는 않습니다.'],
      ...split('인화 가게', '로그인 창구', '사진 창고'), packets: [call('인화 가게', '로그인 창구', 0, '코드'), give('로그인 창구', '인화 가게', 1.5, '입장권'), call('인화 가게', '사진 창고', 3, '입장권'), give('사진 창고', '인화 가게', 4.5, '사진')], notes: [say('로그인 창구', 1.1, '처음 온 코드', 2.7), say('사진 창고', 4.1, '보기 범위 맞음')],
      code: 'POST /token\nAuthorization: Basic (가게의 비밀)\n\ngrant_type=authorization_code\n&code=SplxlOBe…\n&redirect_uri=(돌아갈 주소)',
    },
    {
      kind: '해결', short: 'PKCE', title: '코드를 가로채도 못 바꾸게 합니다',
      body: ['가게가 휴대폰 앱이라면 문제가 있습니다. 앱은 누구나 내려받아 뜯어볼 수 있어서 가게만의 비밀을 숨길 곳이 없습니다. 그러면 돌아오는 길에 코드를 가로챈 공격자도 창구에서 입장권으로 바꿀 수 있습니다. 그래서 <strong>PKCE</strong>(픽시)를 씁니다.', '가게는 시작할 때마다 긴 값을 새로 뽑아 간직하고, 창구에는 그 값의 <strong>해시만</strong> 먼저 보냅니다. 나중에 코드를 바꿀 때 원래 값을 냅니다. 창구는 그 값을 해시해서 처음 받은 것과 견줍니다. 공격자는 코드가 있어도 원래 값을 몰라 막힙니다. 비밀을 숨길 수 없는 앱은 <strong>반드시</strong> 써야 하고, 서버가 있는 가게에도 권합니다.'],
      ...split('로그인 창구', '공격자', '인화 가게'), packets: [call('인화 가게', '로그인 창구', 0, '해시'), { ...give('로그인 창구', '인화 가게', 1.4, '코드'), stop: 0.55 }, call('공격자', '로그인 창구', 3, '훔친 코드'), back('로그인 창구', '공격자', 4.6, '거절')],
      notes: [say('공격자', 2, '코드 가로챔', undefined, 'bad'), say('로그인 창구', 4.1, '원래 값이 없음')],
      code: {
        JavaScript: "const url = 'base64url';\nconst verifier =\n  randomBytes(32).toString(url);\nconst hash = createHash('sha256')\n  .update(verifier).digest(url);",
        Python: "verifier = token_urlsafe(32)\nhash = urlsafe_b64encode(\n  sha256(verifier.encode()).digest()\n).rstrip(b'=')",
        Java: 'var url = Base64.getUrlEncoder()\n  .withoutPadding();\nvar raw = new byte[32];\nnew SecureRandom().nextBytes(raw);\nvar verifier = url.encodeToString(raw);\nvar hash = url.encodeToString(\n  MessageDigest.getInstance("SHA-256")\n    .digest(verifier.getBytes()));',
        Kotlin: 'val url = Base64.getUrlEncoder()\n  .withoutPadding()\nval raw = ByteArray(32)\nSecureRandom().nextBytes(raw)\nval verifier = url.encodeToString(raw)\nval hash = url.encodeToString(\n  MessageDigest.getInstance("SHA-256")\n    .digest(verifier.toByteArray()))',
      },
      cards: [{ title: '코드를 바꾸러 온 사람', cols: ['누구', '코드', '원래 값'], lines: timeline([[['공격자', '있음'], 4.1, '거절', 'bad'], [['인화 가게', '있음'], 5.1, '통과']]).map((l, i) => ({ ...l, cells: [...l.cells, i ? '있음' : '없음'] })) }],
    },
    {
      kind: '해결', short: '돌아갈 주소', title: '등록한 주소로만 돌려보냅니다',
      body: ['가게는 민지를 창구로 보낼 때 “끝나면 이 주소로 돌려보내 주세요”라고 적습니다. 누가 이 주소를 자기 사이트로 바꿔 놓으면, 코드가 그리로 갑니다. 그래서 가게는 돌아갈 주소를 창구에 <strong>미리 등록</strong>합니다. 창구는 부탁에 적힌 주소가 등록된 것과 글자 하나까지 같을 때만 돌려보냅니다.', '“앞부분만 같으면 된다”처럼 너그럽게 보면 빈틈이 생깁니다. 가게도 확인할 것이 있습니다. 민지를 보낼 때 뽑아 둔 값(<code>state</code>)이 돌아온 주소에 그대로 있는지 봅니다. <strong>방금 이 브라우저에서 시작한 일</strong>이 맞는지 확인하는 것입니다. PKCE를 제대로 쓰면 이 확인을 겸할 수 있습니다.'],
      ...TRIANGLE, packets: [call('민지', '로그인 창구', 0, '바뀐 주소'), back('로그인 창구', '민지', 1.3, '거절'), call('민지', '로그인 창구', 2.8, '등록된 주소'), give('로그인 창구', '민지', 4.1, '코드'), give('민지', '인화 가게', 5.3, '코드')],
      cards: [{ title: '등록: print.example/back', cols: ['부탁에 적힌 주소'], lines: timeline([[['evil.example/back'], 1.2, '거절', 'bad'], [['print.example/back/more'], 1.7, '거절', 'bad'], [['print.example/back'], 4, '돌려보냄']]) }],
    },
    {
      kind: '요약', short: '정리', title: '조금만, 잠깐만, 거둘 수 있게',
      body: ['<dl class="terms"><dt>OAuth</dt><dd>비밀번호 없이 할 일의 일부만 빌려주는 약속</dd><dt>범위</dt><dd>빌려주는 일의 크기</dd><dt>인가 코드</dt><dd>브라우저로 보내는 한 번짜리 교환권</dd><dt>PKCE</dt><dd>시작한 쪽만 코드를 바꿀 수 있게 하는 확인</dd></dl>', '우리 화면이 우리 서버만 부른다면 OAuth 없이 세션이면 됩니다. 그런데 인화 가게는 “<strong>사진첩 계정으로 로그인</strong>”도 되게 하고 싶답니다. 같은 입장권으로 될까요?'],
      ...FOUR, packets: [call('민지', '로그인 창구', 0.2, '허락'), give('로그인 창구', '인화 가게', 1.6, '입장권'), call('인화 가게', '사진 창고', 3, '입장권'), give('사진 창고', '인화 가게', 4.3, '사진')],
      cards: [{ title: '비밀번호를 줄 때와 다른 점', cols: ['', '비밀번호', 'OAuth'], lines: still(['할 수 있는 일', '모두', '사진 보기만'], ['쓰는 기간', '바꿀 때까지', '정한 동안'], ['거두기', '비밀번호 바꾸기', '그 가게만']) }],
    },
  ],
};
