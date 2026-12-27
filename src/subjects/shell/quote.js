import { still, timeline } from '../kit.js';
import { back, call, give, legend, line, place, say, split, words } from './kit.js';

const READ = line('민지', '셸', 'ls');

export const quote = {
  id: 'quote',
  title: '셸이 먼저 읽습니다',
  summary: '빈칸에서 나뉘는 낱말, 변수, 별표 펼치기, 큰따옴표와 작은따옴표, 남이 준 글',
  legend,
  steps: [
    {
      kind: '문제', short: '갈라진 이름', title: '이름 하나가 둘로 갈라졌습니다',
      body: ['민지에게 “봄 노래”라는 폴더가 있습니다. <code>ls 봄 노래</code>를 치니 봄도 없고 노래도 없다는 답이 두 번 옵니다. 폴더는 하나인데 <strong>프로그램은 이름을 둘</strong> 받았습니다.', '보는 명령이라 다행입니다. 옆에 “노래”라는 다른 폴더가 있을 때 <code>rm -r 봄 노래</code>를 쳤다면, 지우려던 “봄 노래”는 남고 <strong>엉뚱한 “노래”가 사라집니다</strong>.'],
      things: {}, trays: [words('ls가 받은 낱말', [['ls', ''], ['봄', 'bad'], ['노래', 'bad']])],
      code: '$ ls 봄 노래',
      cards: [{ title: 'ls의 답', cols: ['찾은 이름', '결과'], lines: timeline([[['봄', '없음'], 1.4, '', 'bad'], [['노래', '없음'], 1.8, '', 'bad']]) }],
    },
    {
      kind: '개념', short: '낱말 나누기', title: '셸이 빈칸에서 잘라 건넵니다',
      body: ['민지가 친 글은 <code>ls</code>에 바로 가지 않습니다. <strong>셸이 먼저 읽고</strong> 빈칸에서 잘라 낱말로 나눕니다. 그런 다음 첫 낱말의 프로그램을 실행하면서 나머지 낱말을 하나씩 건넵니다.', '그래서 <code>ls</code>는 민지가 원래 어떻게 쳤는지 모릅니다. “봄”과 “노래”라는 낱말 둘을 받았을 뿐입니다. 빈칸이 이름의 일부인지, 낱말의 경계인지는 <strong>셸에 알려 주어야</strong> 합니다.'],
      ...READ, packets: [give('민지', '셸', 0, 'ls 봄 노래'), give('셸', 'ls', 2, '봄'), give('셸', 'ls', 2.9, '노래')], notes: [say('셸', 1.1, '빈칸에서 자름', 3), say('ls', 4, '이름이 둘')],
    },
    {
      kind: '개념', short: '변수 채우기', title: '달러 표시 자리에 값을 넣습니다',
      body: ['자주 쓰는 글에 이름을 붙여 둔 것이 <strong>변수</strong>입니다. <code>part=sop</code>라고 적으면 part라는 이름에 sop가 담깁니다. 등호 양쪽에는 빈칸을 두지 않습니다. 줄에 <code>$part</code>가 있으면 셸이 그 자리를 sop로 바꾼 뒤 프로그램에 건넵니다.', '없는 이름을 쓰면 bash는 보통 오류를 내지 않고 <strong>빈 글로 바꿉니다</strong>. <code>rm -r "$prat"/*</code>처럼 이름을 잘못 적으면 경로 앞부분이 사라져 <code>/*</code>, 곧 뿌리 아래의 모든 것을 가리킵니다. <code>set -u</code>를 켜 두면 없는 변수를 쓸 때 멈춥니다.'],
      ...split('셸', '변수', 'ls'), packets: [call('셸', '변수', 0, '$part?'), back('변수', '셸', 1.2, 'sop'), give('셸', 'ls', 2.6, 'sop')],
      code: 'part=sop\nls "$part"',
      cards: [{ title: '셸이 채운 글', cols: ['적은 글', '바뀐 글'], lines: timeline([[['$part', 'sop'], 2.2], [['$prat', '(빈 글)'], 4, '잘못 적음', 'bad']]) }],
    },
    {
      kind: '개념', short: '별표 펼치기', title: '별표도 셸이 이름으로 바꿉니다',
      body: ['<code>ls *.m4a</code>에서 별표를 읽는 것도 셸입니다. 셸이 폴더를 살펴 맞는 이름을 모두 찾고, 별표 자리를 <strong>그 이름들로 바꿔</strong> 건넵니다. 프로그램은 별표를 본 적이 없습니다. 그래서 어떤 프로그램에나 별표를 쓸 수 있습니다.', '맞는 이름이 하나도 없으면 bash는 보통 별표가 든 글을 <strong>그대로 건넵니다</strong>. 그래서 “<code>*.m4a</code>라는 파일이 없다”는 이상한 답을 보게 됩니다. 셸마다 달라서, 실행하지 않고 오류를 내는 셸도 있습니다. 무엇으로 바뀔지 궁금하면 <code>echo *.m4a</code>를 쳐 봅니다.'],
      ...split('셸', '지금 폴더', 'ls'), packets: [call('셸', '지금 폴더', 0, '*.m4a?'), back('지금 폴더', '셸', 1.2, '이름 둘'), give('셸', 'ls', 2.6, 'a.m4a'), give('셸', 'ls', 3.5, 'b.m4a')], notes: [say('ls', 4.6, '별표는 못 봄')],
      code: '$ echo *.m4a\na.m4a b.m4a',
    },
    {
      kind: '해결', short: '큰따옴표', title: '값은 채우되 자르지 않습니다',
      body: ['큰따옴표로 감싸면 그 안의 빈칸에서 자르지 않습니다. 별표도 펼치지 않습니다. 하지만 <strong><code>$dir</code> 같은 변수는 채웁니다</strong>. 변수에 든 값에 빈칸이 있어도 낱말 하나로 갑니다.', '따옴표 없이 <code>ls $dir</code>이라고 쓰면, bash는 값을 채운 다음 <strong>그 값을 빈칸에서 또 자릅니다</strong>. 그림의 앞줄이 따옴표가 없을 때, 뒷줄이 있을 때입니다. 그래서 변수를 쓸 때는 큰따옴표로 감싸는 것을 버릇으로 들입니다.'],
      things: {}, trays: [words('큰따옴표로', [['ls', ''], ['봄 노래', 'new']], [0, -190], 2.2, true), words('따옴표 없이', [['ls', ''], ['봄', 'bad'], ['노래', 'bad']])],
      code: "dir='봄 노래'\nls $dir     # 봄, 노래\nls \"$dir\"   # 봄 노래",
    },
    {
      kind: '개념', short: '작은따옴표', title: '적은 글자를 하나도 바꾸지 않습니다',
      body: ['작은따옴표 안에서는 달러 표시도, 별표도 <strong>그냥 글자</strong>입니다. 셸은 따옴표만 벗기고 안의 글을 그대로 건넵니다.', '<code>echo "참가비 $5"</code>를 치면 셸은 <code>$5</code>를 변수로 알고 채우려 합니다. 값이 없으니 금액이 사라집니다. <code>\'참가비 $5\'</code>라고 쓰면 그대로 나옵니다. <strong>변수를 채우고 싶으면 큰따옴표, 글자 그대로면 작은따옴표</strong>입니다. 문서에서 복사한 둥근 따옴표 “ ”는 셸이 따옴표로 읽지 않으니 곧은 것으로 바꿉니다.'],
      ...line('셸', '화면'), packets: [give('셸', '화면', 0.4, '참가비'), give('셸', '화면', 2.4, '참가비 $5')], notes: [say('셸', 0, '$5를 채움', 1.4, 'bad'), say('셸', 2, '그대로 둠')],
      code: "echo \"참가비 $5\"\necho '참가비 $5'",
      cards: [{ title: '화면에 나온 글', cols: ['따옴표', '나온 글'], lines: timeline([[['큰따옴표', '참가비'], 1.4, '금액 없음', 'bad'], [['작은따옴표', '참가비 $5'], 3.4, '그대로']]) }],
    },
    {
      kind: '문제', short: '남이 준 글', title: '남의 글을 명령에 이어 붙이지 않습니다',
      body: ['신청 앱이 단원에게 폴더 이름을 받아 <code>ls</code>를 실행한다고 합시다. 앱이 받은 글을 명령 한 줄에 이어 붙여 셸에 넘기면, 셸은 그 글에 든 기호까지 풀이합니다. <strong>이름이어야 할 글이 명령으로 읽힐</strong> 수 있습니다. 이것이 명령 주입입니다.', '막는 방법은 <strong>셸을 거치지 않고 낱말을 따로 건네는 것</strong>입니다. 아래 코드는 프로그램 이름과 낱말 목록을 나눠 넘깁니다. 받은 글은 끝까지 글 하나입니다. <code>--</code>는 “이 뒤는 옵션이 아니다”라는 표시입니다. 정해 둔 이름만 받도록 먼저 확인하면 더 좋습니다.'],
      ...place({ 민지: [0, 290], '신청 앱': [0, 0], 셸: [-290, 0], ls: [0, -290] }, ['민지', '신청 앱'], ['신청 앱', 'ls'], ['신청 앱', '셸', undefined, [-Infinity, 1.4]]), packets: [give('민지', '신청 앱', 0, '받은 이름'), give('신청 앱', 'ls', 2, '--'), give('신청 앱', 'ls', 2.8, '받은 이름')], off: { controller: 1.4 }, notes: [say('셸', 1.6, '거치지 않음'), say('ls', 3.9, '이름으로만 읽음')],
      code: {
        JavaScript: "// Node.js\nexecFile('ls', ['--', name], done);",
        Python: "subprocess.run(['ls', '--', name])",
        Java: 'new ProcessBuilder("ls", "--", name)\n  .start();',
        Kotlin: 'ProcessBuilder("ls", "--", name)\n  .start()',
      },
    },
    {
      kind: '요약', short: '정리', title: '프로그램은 셸이 바꾼 글을 받습니다',
      body: ['<dl class="terms"><dt>낱말 나누기</dt><dd>셸이 빈칸을 경계로 글을 자르는 일</dd><dt>펼치기</dt><dd>변수와 별표를 실제 값과 이름으로 바꾸는 일</dd><dt>큰따옴표</dt><dd>변수는 채우고, 자르거나 별표를 펼치지 않음</dd><dt>작은따옴표</dt><dd>모든 글자를 그대로 둠</dd></dl>', '이제 셸이 글을 읽는 방법을 알았습니다. 다음에는 프로그램이 <strong>내놓은 글</strong>을 파일로 보내고, 다른 프로그램에 이어 줍니다.'],
      ...READ, packets: [give('민지', '셸', 0, '친 글'), give('셸', 'ls', 1.6, '바뀐 글')], notes: [say('셸', 1.1, '먼저 읽음')],
      cards: [{ title: '무엇으로 감쌀까?', cols: ['쓰려는 것', '감싸기'], lines: still(['변수의 값', '큰따옴표'], ['글자 그대로', '작은따옴표'], ['별표로 여럿', '감싸지 않음']) }],
    },
  ],
};
