import { answer, ask } from '../../story.js';
import { fork, row, stack, timeline } from '../kit.js';
import { data, legend } from './kit.js';

const START = { things: { sysserver: [0, 0], screen: [0, 290], zygote: [-290, 0], photos: [0, -290] }, links: [['screen', 'sysserver'], ['sysserver', 'zygote'], ['sysserver', 'photos']], labels: { screen: '홈 앱' } };
const RANK = [['보고 있는 앱', '맨 마지막'], ['일부만 보이는 앱', '거의 마지막'], ['화면 없이 일하는 앱', '두 번째'], ['안 쓰는 앱', '가장 먼저']];

export const launch = {
  id: 'launch',
  title: '앱이 실행되기까지',
  summary: 'APK와 설치, fork, ART의 컴파일, 콜드 스타트, 메모리 부족과 우선순위',
  legend,
  steps: [
    {
      kind: '개념', short: 'APK', title: '앱은 압축 파일 하나입니다',
      body: ['설치 파일 <strong>APK</strong>에는 코드, 그림과 글, 설명서인 매니페스트, 그리고 서명이 들어 있습니다.', '개발자가 자바나 코틀린으로 쓴 코드는 <strong>DEX</strong>라는 형식으로 바뀌어 들어갑니다. DEX는 CPU가 바로 알아듣는 말이 아니어서, 실행할 때 ART가 풀어 주어야 합니다.'],
      things: {}, trays: [stack('photos.apk', [0, 0], ['서명', '매니페스트', '그림과 글', 'DEX 코드'].map((name, i) => ({ cells: [name], at: 0.3 + i * 0.5, state: '' })))],
      cards: [{ title: 'APK 안에 있는 것', cols: ['이름', '쓰임'], lines: [['서명', '누가 만들었나'], ['매니페스트', '구성 요소와 권한'], ['그림과 글', '화면에 쓰는 자료'], ['DEX 코드', 'ART가 실행할 코드']].map((cells, i) => ({ cells, at: 0.3 + i * 0.5 })) }],
    },
    {
      kind: '개념', short: '설치', title: '확인하고, 번호를 주고, 방을 만듭니다',
      body: ['앱을 설치할 때 시스템 서버의 패키지 관리자는 <strong>서명</strong>이 맞는지 봅니다. 업데이트라면 전과 같은 사람이 서명했는지도 확인해, 남이 앱을 바꿔치기하지 못합니다.', '통과하면 앱에 번호(UID)를 정해 주고, 그 번호를 가진 앱만 열 수 있는 폴더를 만들어 줍니다.'],
      ...row('file', 'sysserver'), labels: { file: 'photos.apk' }, packets: [data('file', 'sysserver', 0.2, 'APK')],
      cards: [{ title: '설치하는 순서', lines: timeline([['서명 확인', 1.4, '맞음'], ['UID 정하기', 2, '10148'], ['전용 폴더 만들기', 2.6], ['매니페스트 기억하기', 3.2]]) }],
    },
    {
      kind: '개념', short: '아이콘 누르기', title: '홈 앱은 부탁만 합니다',
      body: ['아이콘을 누르면 홈 앱은 “사진 앱을 띄워 달라”는 인텐트를 보냅니다. 시스템 서버는 그 앱의 프로세스가 있는지 살핍니다.', '없으면 <strong>Zygote에 새 프로세스를</strong> 만들어 달라고 부탁합니다. 프로세스가 생기면 그 프로세스에 어떤 화면을 만들지 알려 줍니다.'],
      ...START, packets: [ask('screen', 'sysserver', 0, '사진 앱!'), ask('sysserver', 'zygote', 1.4, '새 프로세스'), answer('zygote', 'sysserver', 2.8, '만듦'), ask('sysserver', 'photos', 4.1, '열기')], off: { photos: [-9, 2.4] },
      cards: [{ title: '시스템 서버가 하는 일', lines: timeline([['프로세스가 있나?', 1.1, '없음', 'checking'], ['Zygote에 부탁', 2.4], ['첫 화면을 만들라고 알림', 5.1]]) }],
    },
    {
      kind: '개념', short: 'fork', title: '복제해도 메모리는 함께 씁니다',
      body: ['프로세스가 자기와 똑같은 프로세스를 하나 더 만드는 일을 <strong>fork</strong>라고 합니다. Zygote의 복제본은 앱에 필요한 것을 이미 다 읽어 둔 상태로 시작하므로 빨리 켜집니다.', '메모리도 곧바로 두 배가 되지 않습니다. 같은 내용은 한 벌을 함께 보다가, 한쪽이 <strong>고치는 순간에만</strong> 그 부분을 따로 복사합니다. 이것을 copy-on-write(쓸 때 복사)라고 합니다.'],
      ...fork('zygote', 'photos', 'maps'), packets: [ask('zygote', 'photos', 0.2, 'fork'), ask('zygote', 'maps', 0.8, 'fork')],
      cards: [{ title: '누구의 메모리인가', cols: ['내용', '누가 쓰나'], lines: timeline([[['프레임워크 클래스', 'Zygote와 두 앱'], 1.8, '한 벌'], [['사진 앱의 코드', '사진 앱만'], 2.4, '', ''], [['지도 앱의 코드', '지도 앱만'], 2.9, '', '']]) }],
    },
    {
      kind: '개념', short: 'ART', title: '자주 쓰는 코드부터 번역합니다',
      body: ['처음에는 <strong>ART</strong>가 DEX 코드를 한 줄씩 해석하며 실행해서 느립니다. 그러다 자주 불리는 함수를 알아내, CPU가 바로 알아듣는 기계어로 앱이 도는 중에 번역하고(JIT), 어떤 함수였는지 목록에 적어 둡니다.', '폰이 쉬며 충전될 때는 목록에 있는 함수를 <strong>미리 번역해</strong> 저장합니다(AOT). 그래서 앱은 쓸수록 빨라집니다. 앱을 설치할 때 앱 스토어가 이 목록을 함께 주기도 합니다.'],
      things: {}, trays: [{ label: '함수', at: [0, 0], lines: ['열기', '그리기', '설정', '넘기기'].map((name, i) => ({ cells: [i + 1], state: '', then: i === 2 ? [] : [{ at: 1 + i * 0.4, state: 'checking' }, { at: 3 + i * 0.3, state: 'new' }] })) }],
      cards: [{ title: '함수마다 실행하는 법', cols: ['함수', '실행하는 법'], lines: ['1. 열기', '2. 그리기', '3. 설정', '4. 넘기기'].map((name, i) => ({ cells: [name, '해석'], then: i === 2 ? [] : [{ at: 1 + i * 0.4, state: 'checking', note: '자주 씀' }, { at: 3 + i * 0.3, state: 'new', cells: [name, '기계어'], note: '번역함' }] })) }],
    },
    {
      kind: '개념', short: '세 가지 시작', title: '남아 있는 것이 많을수록 빨리 뜹니다',
      body: ['앱을 열 때 프로세스부터 새로 만들면 <strong>콜드 스타트</strong>입니다. 프로세스는 남아 있고 화면만 새로 만들면 웜 스타트, 화면까지 남아 있어 앞으로 가져오기만 하면 핫 스타트입니다.', '그래서 방금 쓴 앱은 바로 뜨고, 오랜만에 여는 앱은 잠시 기다리게 됩니다.'],
      ...row('sysserver', 'photos'), packets: [ask('sysserver', 'photos', 0.2, '띄우기')],
      cards: [{ title: '새로 해야 하는 일', cols: ['', '프로세스', '화면'], lines: timeline([[['콜드', '만듦', '만듦'], 1.3, '느림', 'checking'], [['웜', '있음', '만듦'], 1.9], [['핫', '있음', '있음'], 2.5, '빠름']]) }],
    },
    {
      kind: '개념', short: '메모리 부족', title: '덜 중요한 앱부터 내보냅니다',
      body: ['앱을 떠나도 프로세스는 바로 없어지지 않습니다. 다시 열 때 빨리 뜨도록 <strong>남겨 둡니다</strong>.', '메모리가 모자라면 시스템은 사용자에게 덜 중요한 프로세스부터 끝냅니다. 보고 있는 앱은 마지막까지 남깁니다. 그래서 앱을 만드는 사람은 앱이 언제든 끝날 수 있다고 생각해야 합니다.'],
      things: {}, trays: [{ label: '남아 있는 프로세스', at: [0, 0], lines: RANK.map((_, i) => ({ cells: [i + 1], then: i === 3 ? [{ at: 1.2, state: 'checking' }, { at: 2.2, state: 'lost' }] : [] })) }],
      cards: [{ title: '메모리가 모자랄 때', cols: ['프로세스', '끝나는 차례'], lines: RANK.map(([a, b], i) => ({ cells: [`${i + 1}. ${a}`, b], then: i === 3 ? [{ at: 1.2, state: 'checking', note: '' }, { at: 2.2, state: 'lost', note: '끝냄' }] : [] })) }],
    },
    {
      kind: '요약', short: '정리', title: '복제로 태어나 자리가 없으면 떠납니다',
      body: ['<dl class="terms"><dt>APK와 DEX</dt><dd>앱 묶음과, 그 안의 실행용 코드</dd><dt>fork</dt><dd>미리 준비해 둔 Zygote를 복제합니다</dd><dt>ART</dt><dd>자주 쓰는 코드를 기계어로 번역합니다</dd><dt>우선순위</dt><dd>덜 중요한 프로세스부터 끝냅니다</dd></dl>', '여기까지 프로세스들은 서로 여러 번 부탁했습니다. 서로의 메모리를 볼 수 없는데 어떻게 말을 전했을까요?'],
      ...START, packets: [ask('screen', 'sysserver', 0, '앱 열기'), ask('sysserver', 'zygote', 1.3, '프로세스'), answer('zygote', 'sysserver', 2.5), ask('sysserver', 'photos', 3.8, '화면 시작')],
    },
  ],
};
