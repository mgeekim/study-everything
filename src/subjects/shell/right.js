import { still, timeline } from '../kit.js';
import { back, call, give, legend, line, place, say } from './kit.js';

// 권한 글자 아홉 개. 앞에서부터 셋씩 주인, 묶음, 나머지이고 없는 권한은 회색이다. added: 자리 → 그 권한이 생기는 변화
const bits = (text, added = {}) => ({ label: '주인 / 묶음 / 나머지', at: [0, 0], lines: [...text].map((c, i) => ({ cells: ['rwx'[i % 3]], state: c === '-' ? 'passed' : '', then: added[i] })) });

export const right = {
  id: 'right',
  title: '누가 실행하나',
  summary: '주인과 묶음과 나머지, 읽기와 쓰기와 실행, PATH, 환경 변수, 관리자 권한, 모두 열기의 위험',
  legend,
  steps: [
    {
      kind: '문제', short: '안 되는 실행', title: '내가 쓴 파일인데 실행이 안 됩니다',
      body: ['민지는 파일을 정리하는 명령들을 <code>tidy.sh</code>라는 파일에 적었습니다. 실행하려고 <code>./tidy.sh</code>를 치니 “권한이 없다(Permission denied)”는 답이 옵니다. 파일은 있고, 열어서 고칠 수도 있습니다.', '새로 만든 글 파일에는 보통 <strong>실행해도 좋다는 표시</strong>가 없습니다. 읽어도 되는 것과 실행해도 되는 것은 따로 정합니다. 내려받은 파일이 실수로 바로 실행되지 않게 해 주는 고마운 구분입니다.'],
      ...line('민지', '셸', 'tidy.sh'), packets: [call('민지', '셸', 0, './tidy.sh'), call('셸', 'tidy.sh', 1.2, '실행'), back('tidy.sh', '셸', 2.4, '안 됨'), back('셸', '민지', 3.6, '권한 없음')], notes: [say('tidy.sh', 2.2, '실행 표시 없음', undefined, 'bad')],
      code: '$ ./tidy.sh\n./tidy.sh: Permission denied',
    },
    {
      kind: '개념', short: '세 부류', title: '주인, 묶음, 나머지로 나눠 정합니다',
      body: ['파일마다 주인 한 사람과 <strong>묶음</strong>(그룹) 하나가 적혀 있습니다. 민지가 만들었으니 주인은 민지이고, 묶음은 합창단 단원들입니다. 준호는 단원이 아니라 <strong>나머지</strong>입니다. 권한은 이 세 부류에 따로 정합니다.', '누가 파일을 열려고 하면 컴퓨터는 먼저 주인인지 보고, 아니면 묶음에 드는지 보고, 둘 다 아니면 나머지로 다룹니다. 그림의 파일은 주인이 고칠 수 있고, 단원들은 읽을 수만 있고, 나머지에게는 닫혀 있습니다.'],
      ...place({ 단원들: [-290, 0], 'tidy.sh': [0, 0], 민지: [0, 290], 준호: [290, 0] }, ['민지', 'tidy.sh'], ['단원들', 'tidy.sh'], ['준호', 'tidy.sh']),
      packets: [call('민지', 'tidy.sh', 0, '고치기'), back('tidy.sh', '민지', 1.1, '됨'), call('단원들', 'tidy.sh', 2.3, '읽기'), back('tidy.sh', '단원들', 3.4, '됨'), { ...call('준호', 'tidy.sh', 4.6, '읽기'), stop: 0.6 }],
      cards: [{ title: 'tidy.sh의 권한', cols: ['누구', '할 수 있는 일'], lines: timeline([[['주인: 민지', '읽기, 고치기'], 1], [['묶음: 단원들', '읽기'], 3.3], [['나머지: 준호', '없음'], 5.2, '막힘', 'bad']]) }],
    },
    {
      kind: '개념', short: '아홉 글자', title: 'r, w, x 세 글자로 권한을 적습니다',
      body: ['<code>ls -l</code>을 치면 <code>rw-r-----</code> 같은 글자가 보입니다. 셋씩 끊어 앞은 주인, 가운데는 묶음, 뒤는 나머지입니다. r은 읽기, w는 쓰기, x는 <strong>실행</strong>이고 줄표는 없다는 뜻입니다. 그림에서는 없는 권한이 회색입니다. <code>chmod u+x</code>는 주인(u)에게 실행을 더합니다.', '숫자로도 적습니다. r은 4, w는 2, x는 1이고 셋을 더합니다. 주인이 셋 다면 7, 묶음이 읽기만이면 4, 나머지가 없으면 0이라 <code>740</code>입니다. 폴더의 x는 실행이 아니라 <strong>안으로 지나갈 수 있다</strong>는 뜻입니다.'],
      things: {}, trays: [bits('rw-r-----', { 2: [{ at: 1.4, state: 'new' }] })],
      code: 'chmod u+x tidy.sh\n./tidy.sh   # 이제 실행됨',
      cards: [{ title: 'chmod 뒤의 권한', cols: ['누구', '글자', '숫자'], lines: [{ cells: ['주인', 'rw-', '6'], then: [{ at: 1.4, state: 'new', cells: ['주인', 'rwx', '7'], note: 'x 더함' }] }, { cells: ['묶음', 'r--', '4'] }, { cells: ['나머지', '---', '0'] }] }],
    },
    {
      kind: '개념', short: '찾는 길', title: 'PATH에 적힌 폴더만 차례로 봅니다',
      body: ['<code>ls</code>라고만 쳐도 되는 까닭은 셸이 대신 찾아 주기 때문입니다. 셸에는 프로그램을 찾을 폴더의 목록이 있습니다. 이 목록이 <strong>PATH</strong>입니다. 셸은 앞에 적힌 폴더부터 보다가 처음 찾은 것을 실행합니다. 끝까지 없으면 “명령을 찾을 수 없다”고 합니다.', '지금 폴더는 보통 이 목록에 없습니다. 그래서 <code>tidy.sh</code>가 아니라 “여기 있는 것”이라는 뜻으로 <code>./tidy.sh</code>라고 적습니다. 내려받은 폴더에 누가 ls라는 이름의 프로그램을 넣어 두어도 <strong>그것이 대신 실행되지 않게</strong> 하려는 것입니다.'],
      ...place({ '~/bin': [-290, 0], 셸: [0, 0], '/usr/bin': [0, -290], '지금 폴더': [290, 0] }, ['셸', '~/bin'], ['셸', '/usr/bin']), packets: [call('셸', '~/bin', 0, 'ls?'), back('~/bin', '셸', 1.1, '없음'), call('셸', '/usr/bin', 2.3, 'ls?'), back('/usr/bin', '셸', 3.4, '있음')], off: { stage: 0 }, notes: [say('셸', 4.5, '이것을 실행'), say('지금 폴더', 0.4, '안 찾아봄')],
      code: '$ echo $PATH\n/home/minji/bin:/usr/bin',
    },
    {
      kind: '개념', short: '환경 변수', title: '실행한 프로그램에 물려주는 값입니다',
      body: ['셸 안에서 만든 변수는 그 셸만 압니다. <code>export</code>를 붙이면 <strong>환경 변수</strong>가 되어, 이 셸이 실행하는 프로그램이 모두 복사본을 받습니다. PATH도 환경 변수입니다. 접속할 서버의 주소처럼 컴퓨터마다 다른 설정을 프로그램에 알려 줄 때 많이 씁니다.', '물려주기는 <strong>한쪽으로만</strong> 갑니다. 받은 프로그램이 값을 바꿔도 원래 셸의 값은 그대로입니다. 터미널을 닫으면 사라지므로, 늘 쓰려면 <code>.bashrc</code> 같은 설정 파일에 적습니다. 비밀번호를 담으면 그 셸이 실행한 모든 프로그램이 읽을 수 있으니 조심합니다.'],
      ...line('셸', '새 셸'), packets: [give('셸', '새 셸', 0.4, 'CHOIR'), { ...give('새 셸', '셸', 2.8, '바꾼 값'), stop: 0.5 }], notes: [say('새 셸', 1.5, '복사본 받음', 2.7), say('셸', 3.6, '그대로')],
      code: 'part=sop           # 이 셸만\nexport CHOIR=may   # 물려줌\nbash -c \'echo "$CHOIR"\'   # may',
      cards: [{ title: '새 셸이 아는 값', cols: ['이름', '값'], lines: timeline([[['CHOIR', 'may'], 1.4, '받음'], [['part', '(없음)'], 1.9, '', 'passed']]) }],
    },
    {
      kind: '개념', short: '관리자 권한', title: 'sudo는 한 줄만 관리자로 실행합니다',
      body: ['컴퓨터에는 권한 검사를 거의 받지 않는 관리자가 있습니다. 이름은 <strong>root</strong>입니다. 모두가 쓰는 프로그램을 설치하거나 시스템 설정을 바꿀 때는 이 권한이 필요합니다. 명령 앞에 <code>sudo</code>를 붙이면, 허락된 사람인지 확인한 뒤 <strong>그 한 줄만</strong> 관리자로 실행합니다.', '늘 관리자로 지내지 않는 까닭은 실수를 막아 주는 울타리가 없어지기 때문입니다. 권한이 없다는 답을 보고 습관처럼 sudo를 붙이지 않습니다. 왜 막혔는지 먼저 생각합니다. 내 폴더의 일이라면 관리자가 될 까닭이 거의 없습니다.'],
      ...place({ 민지: [-290, 0], sudo: [0, 0], 시스템: [0, -290] }, ['민지', 'sudo'], ['sudo', '시스템']), packets: [call('민지', 'sudo', 0, 'sudo 설치'), call('sudo', '시스템', 2.6, '설치'), back('시스템', 'sudo', 3.8, '끝'), back('sudo', '민지', 5, '끝')], notes: [say('sudo', 1.1, '허락된 사람?', 2.4), say('sudo', 2.6, '관리자로', 4.8), say('민지', 6, '다시 보통 사람')],
      cards: [{ title: '관리자가 필요한가?', cols: ['하려는 일', '권한'], lines: still(['내 파일 정리', '민지면 충분'], ['모두가 쓸 프로그램 설치', '관리자'], ['시스템 설정 고치기', '관리자']) }],
    },
    {
      kind: '문제', short: '모두 열기', title: '777은 문을 떼어 버리는 일입니다',
      body: ['안 될 때마다 <code>chmod 777</code>을 치는 버릇이 있습니다. 세 부류 모두에게 읽기, 쓰기, 실행을 다 주는 것입니다. 당장은 됩니다. 그런데 이제 이 컴퓨터를 쓰는 누구나, 또 컴퓨터에서 도는 어떤 프로그램이나 <strong>tidy.sh의 내용을 바꿀 수</strong> 있습니다.', '바뀐 파일을 민지가 실행하면 남이 적은 명령이 <strong>민지의 권한으로</strong> 돕니다. 필요한 사람에게 필요한 만큼만 줍니다. 나만 쓰면 700, 단원들도 읽고 실행해야 하면 750이면 됩니다.'],
      things: {}, trays: [bits('rwxr-x---', Object.fromEntries([4, 6, 7, 8].map((i, k) => [i, [{ at: 1 + k * 0.4, state: 'bad' }]])))],
      cards: [{ title: '누가 고칠 수 있나?', cols: ['숫자', '고칠 수 있는 사람'], lines: [{ cells: ['700', '민지'] }, { cells: ['750', '민지'] }, { cells: ['777', '아무나'], at: 2.3, state: 'bad', note: '위험' }] }],
    },
    {
      kind: '요약', short: '정리', title: '꼭 필요한 만큼만 엽니다',
      body: ['<dl class="terms"><dt>r, w, x</dt><dd>읽기, 쓰기, 실행을 뜻하는 권한 글자</dd><dt>PATH</dt><dd>프로그램을 찾을 폴더를 차례로 적은 목록</dd><dt>환경 변수</dt><dd>실행하는 프로그램에 복사해 물려주는 값</dd><dt>sudo</dt><dd>한 줄만 관리자 권한으로 실행하는 명령</dd></dl>', 'tidy.sh가 이제 실행됩니다. 다음에는 그 안에 무엇을 어떻게 적어야 <strong>매주 마음 놓고</strong> 돌릴 수 있는지 봅니다.'],
      things: {}, trays: [bits('rwxr-x---')],
      cards: [{ title: '750을 읽는 법', cols: ['누구', '글자', '더하기'], lines: still(['주인', 'rwx', '4+2+1 = 7'], ['묶음', 'r-x', '4+1 = 5'], ['나머지', '---', '0']) }],
    },
  ],
};
