import { answer, ask } from '../../story.js';
import { fork, row, timeline } from '../kit.js';
import { data, legend } from './kit.js';

const BOOT = [['부트로더', '커널을 확인하고 켬'], ['커널', '하드웨어를 준비'], ['init', '밑바탕 프로그램들을 켬'], ['Zygote', '앱의 틀을 준비'], ['시스템 서버', '관리자들을 켬'], ['홈 앱', '첫 화면을 그림']];
const FAMILY = fork('init', 'registry', 'zygote');

export const boot = {
  id: 'boot',
  title: '전원에서 홈 화면까지',
  summary: '부트로더와 검증 부팅, 커널, init, Zygote, 시스템 서버, 홈 앱',
  legend,
  steps: [
    {
      kind: '개념', short: '여섯 걸음', title: '먼저 켜진 것이 다음 것을 켭니다',
      body: ['전원을 켜면 모든 것이 한꺼번에 켜지지 않습니다. 작고 단순한 프로그램이 <strong>다음 프로그램을 켜는</strong> 일을 되풀이합니다.', '뒤로 갈수록 할 수 있는 일이 많아지고, 마지막에 홈 화면이 뜹니다. 이 레슨은 한 걸음씩 따라갑니다.'],
      things: {}, trays: [{ label: '켜지는 순서', at: [0, 0], lines: BOOT.map((_, i) => ({ cells: [i + 1], at: 0.4 + i * 0.5, state: 'new' })) }],
      cards: [{ title: '전원에서 홈 화면까지', cols: ['차례', '하는 일'], lines: BOOT.map(([a, b], i) => ({ cells: [`${i + 1}. ${a}`, b], at: 0.4 + i * 0.5, state: 'new' })) }],
    },
    {
      kind: '개념', short: '검증 부팅', title: '켜기 전에 바뀌지 않았는지 봅니다',
      body: ['<strong>부트로더</strong>는 커널을 불러 켜는 작은 프로그램입니다. 켜기 전에, 커널이 담긴 파일인 부트 이미지의 서명을 확인합니다. 서명은 만든 쪽만 찍을 수 있는 도장 같은 값이라, 내용이 바뀌면 맞지 않습니다.', '부트로더 자신은 하드웨어에 넣어 둔, 바꿀 수 없는 값으로 먼저 확인받습니다. 이렇게 확인된 프로그램이 다음 것을 확인하고 켜는 방식이 <strong>검증 부팅</strong>입니다. 누군가 시스템을 몰래 바꾸면 여기서 드러납니다.'],
      ...row('server', 'file', 'kernel'), labels: { server: '부트로더', file: '부트 이미지' }, packets: [ask('server', 'file', 0, '서명?'), answer('file', 'server', 1.3, '맞음'), ask('server', 'file', 2.6, '켜기'), ask('file', 'kernel', 3.8, '시작')],
      cards: [{ title: '확인하는 순서', lines: timeline([['하드웨어의 값 → 부트로더', 0, '확인'], ['부트로더 → 커널', 2.3, '확인'], ['커널 → 시스템 파일', 4.8, '읽을 때마다']]) }],
    },
    {
      kind: '개념', short: '커널', title: '커널이 부품들을 깨웁니다',
      body: ['커널은 여러 프로그램이 메모리와 CPU를 나눠 쓰도록 준비합니다. 그리고 부품마다 다루는 법을 아는 프로그램인 <strong>드라이버</strong>로 화면과 저장소 같은 부품을 깨웁니다.', '준비가 끝나면 첫 번째 프로세스인 <strong>init</strong>을 켭니다. 프로세스 번호(PID)는 1번이고, 커널 밖에서 도는 다른 프로세스는 모두 init에서 갈라져 나옵니다.'],
      ...fork('kernel', 'driver', 'init'), packets: [ask('kernel', 'driver', 0, '깨우기'), answer('driver', 'kernel', 1.3, '준비됨'), ask('kernel', 'init', 2.6, '시작')],
      cards: [{ title: '커널이 하는 일', lines: timeline([['메모리와 CPU 나누기', 0.2], ['드라이버 깨우기', 2.3], ['init 켜기', 3.6, 'PID 1']]) }],
    },
    {
      kind: '개념', short: 'init', title: '적힌 대로 서비스들을 켭니다',
      body: ['<strong>init</strong>은 <code>.rc</code> 파일에 적힌 차례대로 저장소를 쓸 수 있게 연결하고, 서비스들을 켭니다. 여기서 서비스는 화면 없이 뒤에서 도는 시스템 프로그램입니다. 서비스마다 필요한 권한만 줍니다.', '어떤 서비스가 있는지 적어 두는 서비스 관리자, 여러 앱의 화면을 한 장으로 합치는 SurfaceFlinger, 그리고 앱의 틀이 될 Zygote가 이때 켜집니다. 코드는 <code>.rc</code> 파일에서 Zygote를 켜라고 적은 부분입니다.'],
      ...FAMILY, packets: [ask('init', 'registry', 0.2, '켜기'), ask('init', 'zygote', 1, '켜기')], code: 'service zygote /system/bin/app_process\n  class main\n  user root',
      cards: [{ title: 'init이 켠 것 (일부)', lines: timeline([['서비스 관리자', 1.2], ['Zygote', 2], ['HAL 서비스들', 2.5]]) }],
    },
    {
      kind: '개념', short: 'Zygote', title: '앱의 틀을 미리 준비해 둡니다',
      body: ['<strong>Zygote</strong>는 모든 앱이 함께 쓰는 코드 묶음(클래스)과 그림을 미리 읽어 둡니다. 그리고 “새 앱을 만들어 달라”는 부탁을 기다립니다.', '앱을 켤 때마다 이것을 다시 읽지 않고, 준비를 마친 Zygote를 틀로 삼아 그대로 복제합니다. Zygote는 “수정란”이라는 뜻입니다. 모든 세포가 수정란 하나에서 나오듯, 앱은 모두 Zygote에서 나옵니다.'],
      ...row('init', 'zygote'), packets: [ask('init', 'zygote', 0, '켜기')], notes: [{ on: 'zygote', at: 1.2, text: '틀 준비 중' }],
      cards: [{ title: '미리 읽어 두는 것', lines: timeline([['ART 실행 환경', 1.3], ['프레임워크 클래스', 1.9], ['공용 그림과 색', 2.5]]) }],
    },
    {
      kind: '개념', short: '시스템 서버', title: '첫 복제본이 시스템 서버입니다',
      body: ['Zygote가 자기를 복제해 맨 먼저 만드는 것이 <strong>시스템 서버</strong>입니다. 앞 레슨에서 본 관리자들이 이 안에서 차례로 켜집니다.', '관리자는 저마다 준비되면 앞에서 켜진 서비스 관리자에 <code>activity</code>, <code>window</code> 같은 자기 이름을 등록합니다. 이제 다른 프로세스가 이 이름으로 관리자를 찾아 부탁할 수 있습니다.'],
      ...row('zygote', 'sysserver', 'registry'), packets: [ask('zygote', 'sysserver', 0, '복제'), data('sysserver', 'registry', 1.8, 'activity'), data('sysserver', 'registry', 2.3, 'window'), data('sysserver', 'registry', 2.8, 'power')],
      cards: [{ title: '등록된 이름', cols: ['이름', '맡은 것'], lines: timeline([[['activity', '앱과 화면'], 2.8], [['window', '창'], 3.3], [['power', '전원'], 3.8]]) }],
    },
    {
      kind: '개념', short: '홈 화면', title: '홈 화면도 앱입니다',
      body: ['관리자들이 준비되면 시스템 서버는 “홈 화면을 띄워 달라”는 인텐트를 보냅니다. 이 인텐트를 받아 홈 화면을 보여 주는 홈 앱을 <strong>런처</strong>라고도 합니다.', '홈 앱도 보통 앱처럼 Zygote를 복제해 켜집니다. 보통 앱이므로 다른 런처를 설치해 바꿀 수도 있습니다. 첫 화면이 그려지면 켜지는 동안 보이던 부팅 애니메이션이 사라집니다.'],
      off: { screen: [-9, 1.4] }, ...fork('sysserver', 'zygote', 'screen'), labels: { screen: '홈 앱' }, packets: [ask('sysserver', 'zygote', 0, '홈 앱!'), answer('zygote', 'sysserver', 1.4, '만듦'), ask('sysserver', 'screen', 2.8, '홈 띄우기')],
      cards: [{ title: '부팅의 마지막', lines: timeline([['홈 앱의 프로세스 만들기', 1.4], ['홈 화면 띄우기', 3.8], ['앱들에 “부팅 끝” 알리기', 4.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '확인하고, 켜고, 복제하고',
      body: ['<dl class="terms"><dt>검증 부팅</dt><dd>다음 프로그램을 확인한 뒤에 켭니다</dd><dt>init</dt><dd>첫 프로세스. 적힌 대로 서비스를 켭니다</dd><dt>Zygote</dt><dd>복제할 앱의 틀</dd><dt>시스템 서버</dt><dd>Zygote의 첫 복제본. 관리자들이 모여 있습니다</dd></dl>', '이제 폰이 켜졌습니다. 다음에는 앱 아이콘을 눌러 봅니다.'],
      ...row('init', 'zygote', 'sysserver'), packets: [ask('init', 'zygote', 0, '켜기'), ask('zygote', 'sysserver', 1.3, '복제')],
    },
  ],
};
