import { still, timeline } from '../kit.js';
import { back, call, give, legend, line, say } from './kit.js';

// 앞의 두 자리(솔트)와 비밀번호를 이어 SHA-256으로 계산한 값의 앞 네 자리. 실제로 계산했다
const MEMBERS = [['민지', '포도나무', '9c3e', 'x7', '758c'], ['준호', '포도나무', '9c3e', 'q2', 'c86f'], ['서연', '바다거북', '4cb2', 'm9', '6e6d']];
const PRECOMPUTED = { label: '미리 계산한 표', at: [0, -190], back: true };

export const password = {
  id: 'password',
  title: '비밀번호 지키기',
  summary: '해시, 솔트, 일부러 느린 계산, 길이와 유출 목록, 이제는 쓰지 않는 규칙',
  legend,
  steps: [
    {
      kind: '문제', short: '그대로 저장', title: '한 번 새면 모두 읽힙니다',
      body: ['가장 쉬운 방법은 회원이 정한 비밀번호를 회원 DB에 <strong>그대로</strong> 적어 두는 것입니다. 로그인할 때 글자가 같은지만 보면 됩니다. 그런데 회원 DB의 복사본이 밖으로 새어 나가면, 가져간 사람은 모든 회원의 비밀번호를 바로 읽습니다. 직원이 몰래 들여다볼 수도 있습니다.', '피해는 사진첩에서 끝나지 않습니다. 같은 비밀번호를 메일이나 쇼핑몰에도 쓰는 사람이 많기 때문입니다. DB가 절대로 새지 않게 할 수는 없으니, <strong>새어 나가도 비밀번호를 알 수 없게</strong> 저장해야 합니다.'],
      ...line('공격자', '회원 DB'), packets: [give('회원 DB', '공격자', 0.6, '복사본')], notes: [say('공격자', 1.8, '모두 읽음', undefined, 'bad')],
      cards: [{ title: '새어 나간 회원 DB', cols: ['회원', '저장된 비밀번호'], lines: MEMBERS.map(([who, pw], i) => ({ cells: [who, pw], then: [{ at: 1.7 + i * 0.3, state: 'bad', note: '읽힘' }] })) }],
    },
    {
      kind: '해결', short: '해시', title: '되돌릴 수 없는 값으로 바꿉니다',
      body: ['글자를 넣으면 뒤섞인 값이 나오는 계산이 있습니다. 같은 글자를 넣으면 늘 같은 값이 나오지만, <strong>나온 값에서 처음 글자로 되돌리는 방법은 없습니다</strong>. 이 계산이 <strong>해시</strong>이고, 나온 값은 해시값이라고 합니다. 사진첩은 비밀번호 대신 해시값만 저장합니다.', '민지가 로그인하면 방금 적은 비밀번호를 다시 해시해서 저장된 값과 견줍니다. 사진첩도 원래 비밀번호는 모릅니다. 그래서 비밀번호를 잊은 회원에게 알려 줄 수 없고, 새로 정하게 합니다. “회원님의 비밀번호는 이것입니다”라고 알려 주는 서비스는 되돌릴 수 있게 저장하고 있는 것입니다.'],
      ...line('민지', '해시 함수', '회원 DB'), packets: [call('민지', '해시 함수', 0, '포도나무'), give('해시 함수', '회원 DB', 1.8, '9c3e…')], notes: [say('해시 함수', 1.1, '뒤섞는 중', 2.6)],
      cards: [{ title: '회원 DB (해시값은 앞 네 자리)', cols: ['회원', '저장된 값'], lines: [{ cells: ['민지', '9c3e…'], at: 2.8, state: 'new', note: '저장' }] }],
    },
    {
      kind: '문제', short: '같은 해시', title: '비밀번호가 같으면 값도 같습니다',
      body: ['되돌릴 수는 없어도 <strong>짐작해서 맞춰 볼</strong> 수는 있습니다. 공격자는 사람들이 자주 쓰는 비밀번호를 미리 모두 해시해 표를 만들어 둡니다. 훔친 해시값을 이 표에서 찾으면, 어떤 비밀번호에서 나온 값인지 바로 압니다.', '게다가 민지와 준호는 우연히 같은 비밀번호를 써서 해시값도 같습니다. 한 사람 것을 알아내면 나머지도 저절로 알게 됩니다. 회원이 백만 명이어도 <strong>표 하나로 한꺼번에</strong> 찾을 수 있다는 것이 문제입니다.'],
      things: {}, trays: [{ label: '훔친 해시값', at: [0, 0], lines: MEMBERS.map(([who, , hash], i) => ({ cells: [who, hash], tile: hash, then: i < 2 ? [{ at: 1 + i * 0.7, state: 'bad' }] : [] })) }, { ...PRECOMPUTED, lines: [['9c3e', '포도나무'], ['71d0', '봄날씨'], ['e25a', '여름밤']].map((cells) => ({ cells, tile: cells[0] })) }],
      joins: [{ from: [0, 0], to: [1, 0], at: 0.8 }, { from: [0, 1], to: [1, 0], at: 1.5 }],
      cards: [{ title: '표에서 찾은 결과', cols: ['회원', '해시값', '비밀번호'], lines: MEMBERS.map(([who, pw, hash], i) => ({ cells: [who, `${hash}…`, '?'], then: i < 2 ? [{ at: 1 + i * 0.7, cells: [who, `${hash}…`, pw], state: 'bad', note: '들킴' }] : [] })) }],
    },
    {
      kind: '해결', short: '솔트', title: '사람마다 다른 값을 섞습니다',
      body: ['회원마다 아무렇게나 뽑은 값을 하나씩 만들어 비밀번호에 섞고, 그다음에 해시합니다. 이 값이 <strong>솔트</strong>입니다. 민지와 준호의 비밀번호는 같지만 솔트가 달라서 저장된 값도 다릅니다. 미리 만든 표에는 솔트를 섞은 값이 없으니 표가 쓸모없어집니다.', '솔트는 비밀이 아닙니다. 로그인할 때 다시 섞어야 하므로 해시값 옆에 그대로 적어 둡니다. 솔트가 함께 새어 나가도, 공격자는 <strong>회원 한 명마다 처음부터 다시</strong> 맞춰 봐야 합니다. 그림의 솔트는 보기 쉽게 두 글자로 줄였고, 실제로는 훨씬 깁니다.'],
      things: {}, trays: [{ label: '저장된 값', at: [0, 0], lines: MEMBERS.map(([, , , , salted], i) => ({ cells: [salted], at: 0.8 + i * 0.6, state: 'new' })) }, { ...PRECOMPUTED, lines: ['9c3e', '71d0', 'e25a'].map((n, i) => ({ cells: [n], then: [{ at: 2.8 + i * 0.2, state: 'passed' }] })) }],
      cards: [{ title: '회원 DB', cols: ['회원', '솔트', '섞어서 해시한 값'], lines: MEMBERS.map(([who, , , salt, salted], i) => ({ cells: [who, salt, `${salted}…`], at: 0.8 + i * 0.6, state: 'new', note: '' })) }],
    },
    {
      kind: '해결', short: '느린 해시', title: '맞춰 보는 일을 비싸게 만듭니다',
      body: ['파일이 바뀌었는지 볼 때 쓰는 보통 해시는 빨라야 좋습니다. 비밀번호에는 이 빠르기가 해롭습니다. 공격자도 1초에 수십만 번씩 맞춰 볼 수 있기 때문입니다. 그래서 비밀번호에는 <strong>일부러 시간과 메모리를 많이 쓰게 만든 해시</strong>를 씁니다. Argon2id, scrypt, bcrypt가 그런 해시입니다.', '회원은 로그인할 때 한 번만 계산하니 0.1초쯤 걸려도 느끼지 못합니다. 수억 번 맞춰 봐야 하는 공격자에게는 큰 부담입니다. 컴퓨터가 빨라지면 더 무겁게 올릴 수 있도록, 얼마나 무겁게 계산했는지도 값과 함께 적어 둡니다. 솔트를 만들고 섞는 일은 보통 이 함수나 라이브러리가 맡습니다.'],
      things: {}, trays: [
        { label: '보통 해시로 맞춰 보기', at: [0, 0], lines: ['가', '나', '다', '라', '마'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.4, state: 'bad' })) },
        { label: '느린 해시로 맞춰 보기', at: [0, -190], back: true, slots: 5, lines: [{ cells: ['가'], at: 0.3, state: 'checking', then: [{ at: 2.6, state: 'passed' }] }] },
      ],
      code: "argon2Sync('argon2id', {\n  message: password, nonce: salt,\n  memory: 19456, passes: 2, // 19MiB\n  parallelism: 1, tagLength: 32 });",
      cards: [{ title: '컴퓨터 한 대가 1초에 (잰 예)', cols: ['해시', '맞춰 본 수'], lines: [{ cells: ['SHA-256', ''], then: [{ at: 2.1, cells: ['SHA-256', '약 70만 번'], state: 'bad' }] }, { cells: ['Argon2id', ''], then: [{ at: 2.6, cells: ['Argon2id', '약 20번'], state: 'new' }] }] }],
    },
    {
      kind: '개념', short: '길이와 목록', title: '길게 받고, 이미 샌 것은 막습니다',
      body: ['느린 해시도 “12345678”은 지키지 못합니다. 맨 먼저 맞춰 볼 값이기 때문입니다. 그래서 정할 때부터 거릅니다. 미국 국립표준기술연구소(NIST)의 2025년 지침은 비밀번호만으로 로그인한다면 <strong>15자 이상</strong>, 다른 확인과 함께 쓴다면 8자 이상을 받으라고 합니다.', '또 자주 쓰이거나 이미 유출된 비밀번호를 모은 목록과 견줘, 목록에 있으면 <strong>까닭을 알려 주고</strong> 다른 것을 고르게 합니다. 로그인 화면에서는 틀린 횟수를 제한해 마구 넣어 보지 못하게 합니다. 긴 비밀번호를 외우기 어려운 회원을 위해, 비밀번호 관리자가 채워 넣거나 붙여 넣는 것도 막지 않습니다.'],
      ...line('민지', '사진첩', '유출 목록'), packets: [call('민지', '사진첩', 0, '첫 번째'), call('사진첩', '유출 목록', 1.2, '있나요?'), back('유출 목록', '사진첩', 2.4, '있음'), back('사진첩', '민지', 3.5, '다른 것으로'), call('민지', '사진첩', 4.7, '두 번째')], notes: [say('사진첩', 5.9, '목록에도 없음')],
      cards: [{ title: '민지가 정하려는 비밀번호', cols: ['차례', '글자'], lines: [{ cells: ['첫 번째', 'password12345678'], at: 1, state: 'checking', then: [{ at: 3.4, state: 'bad', note: '유출됨' }] }, { cells: ['두 번째', '포도나무 아래 졸린 고양이 셋'], at: 5.9, state: 'new', note: '통과' }] }],
    },
    {
      kind: '문제', short: '옛 규칙', title: '까다로운 규칙이 약하게 만듭니다',
      body: ['“특수문자를 꼭 넣으세요”, “석 달마다 바꾸세요” 같은 규칙을 자주 봅니다. 그런데 사람은 귀찮은 규칙을 만나면 <strong>뻔한 방법</strong>으로 넘깁니다. 끝에 느낌표를 붙이고, 바꿀 때가 되면 계절만 고칩니다. 공격자도 이 버릇을 알기 때문에 지난 것을 알면 다음 것을 짐작합니다.', '그래서 NIST는 글자 종류를 섞으라고 강요하지 말고, 때가 되었다고 바꾸게 하지도 말라고 합니다. 대신 비밀번호가 <strong>새어 나간 증거가 있으면</strong> 반드시 바꾸게 합니다.'],
      things: {}, trays: [{ label: '석 달마다 바꾼 비밀번호', at: [0, 0], stack: true, lines: ['Photo봄1!', 'Photo여름1!', 'Photo가을1!', 'Photo겨울1!'].map((n, i) => ({ cells: [n], at: 0.4 + i * 0.7, state: i ? 'bad' : '' })) }],
      cards: [{ title: '규칙을 이렇게 바꿉니다', cols: ['전에는', '이제는'], lines: timeline([[['특수문자 꼭 넣기', '길게 쓰기'], 1.2], [['석 달마다 바꾸기', '새어 나가면 바꾸기'], 2], [['붙여넣기 막기', '비밀번호 관리자 받기'], 2.8]]) }],
    },
    {
      kind: '요약', short: '정리', title: '새어 나갈 때를 대비해 저장합니다',
      body: ['<dl class="terms"><dt>해시</dt><dd>되돌릴 수 없는 값으로 바꾸는 계산</dd><dt>솔트</dt><dd>회원마다 다르게 섞는 값. 한꺼번에 찾기를 막습니다</dd><dt>느린 해시</dt><dd>맞춰 보는 값을 비싸게 만듭니다. Argon2id가 그 예입니다</dd><dt>유출 목록</dt><dd>이미 알려진 비밀번호를 정할 때부터 거릅니다</dd></dl>', '사진첩은 비밀번호를 잘 저장했습니다. 그런데 민지가 같은 비밀번호를 쓰던 다른 쇼핑몰에서 새어 나갔다면 어떨까요? 공격자는 맞는 비밀번호를 들고 옵니다.'],
      things: {}, trays: [{ label: '저장하기까지', at: [0, 0], stack: true, lines: [{ cells: ['긴 비밀번호'] }, { cells: ['솔트'], state: 'checking' }, { cells: ['느린 해시'], state: 'new' }] }],
      cards: [{ title: '막는 것', cols: ['방법', '막는 일'], lines: still(['해시', '바로 읽기'], ['솔트', '한꺼번에 찾기'], ['느린 해시', '빨리 맞춰 보기'], ['유출 목록', '뻔한 비밀번호']) }],
    },
  ],
};
