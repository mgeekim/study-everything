import { still, timeline } from '../kit.js';
import { back, call, give, legend, line, say, split } from './kit.js';

const RUN = split('셸', '민지', 'tidy.sh');
const PARTS = ['sop', 'alto', 'ten', 'bass'];

export const script = {
  id: 'script',
  title: '적어 두고 다시 쓰기',
  summary: '스크립트, 받은 값과 되풀이, 종료 코드, 실패하면 멈추기, 두 번 돌려도 같은 결과, 옮길 때',
  legend,
  steps: [
    {
      kind: '문제', short: '빠뜨린 한 줄', title: '매주 치는 열 줄에서 하나를 잊습니다',
      body: ['민지는 연습이 끝날 때마다 같은 명령 열 줄을 칩니다. 폴더를 만들고, 파트별로 옮기고, 목록을 적고, 복사본을 남깁니다. 이번 주에는 전화를 받다가 <strong>복사본 남기는 줄을 빠뜨렸습니다</strong>.', '아무 오류도 나지 않으니 잊은 줄도 모릅니다. 준호가 대신 맡는 날에는 순서를 말로 설명해야 합니다. 외워서 하는 일은 <strong>사람이 바뀌거나 바쁠 때</strong> 어긋납니다.'],
      ...line('민지', '셸'), packets: ['폴더', '옮기기', '목록'].map((t, i) => call('민지', '셸', i * 1.1, t)), notes: [say('민지', 3.3, '전화 받음', 4.6), say('셸', 4.8, '복사본 없음', undefined, 'bad')],
      cards: [{ title: '이번 주에 한 일', lines: [...timeline([['폴더 만들기', 1, '함'], ['파트별로 옮기기', 2.1, '함'], ['목록 적기', 3.2, '함']]), { cells: ['복사본 남기기'], then: [{ at: 4.8, state: 'bad', note: '잊음' }] }] }],
    },
    {
      kind: '해결', short: '스크립트', title: '칠 줄을 파일에 순서대로 적습니다',
      body: ['터미널에 칠 줄을 파일에 그대로 적어 둔 것이 <strong>셸 스크립트</strong>입니다. <code>./tidy.sh</code> 한 번이면 셸이 위에서부터 한 줄씩 읽어 실행합니다. 이제 준호도 같은 일을 똑같이 할 수 있습니다.', '첫 줄의 <code>#!/bin/bash</code>는 “이 파일은 bash로 읽어 달라”는 표시입니다. 셸마다 문법이 조금씩 달라서 적어 둡니다. 그 밖에 <code>#</code>으로 시작하는 글은 사람을 위한 설명이고 셸은 건너뜁니다. 스크립트는 글 파일이라 <strong>git에 넣어 바뀐 까닭</strong>까지 남길 수 있습니다.'],
      ...RUN, packets: [call('민지', '셸', 0, './tidy.sh'), ...['폴더', '옮기기', '복사본'].map((t, i) => give('tidy.sh', '셸', 1.3 + i * 0.9, t)), back('셸', '민지', 4.6, '끝')],
      code: '#!/bin/bash\n# 소프라노 녹음을 나눠 담는다\nmkdir sop\nmv rec/*sop*.m4a sop/\ncp -r sop backup/',
    },
    {
      kind: '개념', short: '값과 되풀이', title: '바뀌는 것은 받고, 같은 일은 돌립니다',
      body: ['날짜는 매주 바뀝니다. 파일을 고치는 대신 실행할 때 건넵니다. <code>./tidy.sh 0503</code>이라고 치면 스크립트 안에서 <code>$1</code>이 <strong>첫 번째로 받은 값</strong>인 0503이 됩니다.', '파트 네 개에 똑같은 일을 하는 줄은 <code>for</code>로 한 번만 적습니다. <code>part</code>에 sop, alto, ten, bass가 <strong>차례로 담기며</strong> 가운데 줄이 네 번 실행됩니다. 새 파트가 생기면 목록에 낱말 하나만 더합니다. 변수는 큰따옴표로 감싸고, 별표는 펼쳐져야 하니 따옴표 밖에 둡니다.'],
      things: {}, trays: [{ label: 'part에 담긴 값', at: [0, 0], stack: true, lines: PARTS.map((n, i) => ({ cells: [n], then: [{ at: 0.4 + i, state: 'checking' }, { at: 1.3 + i, state: 'new' }] })) }],
      code: 'day=$1\nfor part in sop alto ten bass; do\n  mv rec/"$day-$part"-* "$part"/\ndone',
      cards: [{ title: './tidy.sh 0503', cols: ['옮긴 파일', '간 곳'], lines: timeline(PARTS.map((n, i) => [[`0503-${n}-*`, `${n}/`], 1.3 + i])) }],
    },
    {
      kind: '개념', short: '종료 코드', title: '프로그램은 끝날 때 숫자를 남깁니다',
      body: ['프로그램은 끝나면서 셸에 숫자 하나를 돌려줍니다. 이것이 <strong>종료 코드</strong>입니다. <strong>0은 성공이고 나머지는 실패</strong>입니다. 실패하는 까닭은 여럿이라 0이 아닌 숫자를 여러 개 쓸 수 있게 했습니다. 바로 앞 명령의 숫자는 <code>$?</code>에 들어 있습니다.', '셸은 화면의 글이 아니라 이 숫자로 판단합니다. <code>&amp;&amp;</code>는 앞이 0일 때만 뒤를 실행하고, <code>||</code>는 0이 아닐 때만 실행합니다. 숫자의 뜻은 프로그램마다 다릅니다. <code>grep</code>의 1은 고장이 아니라 “맞는 줄이 없다”입니다.'],
      ...line('셸', 'grep'), packets: [call('셸', 'grep', 0, 'sop 찾기'), back('grep', '셸', 1.2, '0'), call('셸', 'grep', 2.8, 'solo 찾기'), back('grep', '셸', 4, '1')], notes: [say('셸', 2.3, '다음 줄로', 3.6), say('셸', 5.1, '없다고 알림')],
      code: "grep solo list.txt || echo '없음'",
      cards: [{ title: '돌려받은 숫자', cols: ['찾은 글', '$?'], lines: timeline([[['sop', '0'], 2.2, '있음'], [['solo', '1'], 5, '없음', 'checking']]) }],
    },
    {
      kind: '문제', short: '멈추지 않음', title: '한 줄이 실패해도 다음 줄로 갑니다',
      body: ['스크립트에 “old 폴더로 들어가서, 거기 있는 m4a를 모두 지워라”라고 적었습니다. 그런데 이번 주에는 old 폴더가 없습니다. <code>cd</code>는 실패하지만 셸은 <strong>아무렇지 않게 다음 줄</strong>을 실행합니다.', '들어가지 못했으니 셸은 원래 폴더에 그대로 서 있습니다. 그래서 다음 줄은 <strong>지우면 안 되는 새 녹음</strong>을 지웁니다. 첫 실패보다 그 뒤에 이어진 줄이 더 큰 일을 냅니다.'],
      ...line('셸', 'rm', '새 녹음'), packets: [call('셸', 'rm', 1.8, '실행'), call('rm', '새 녹음', 3, '*.m4a')], notes: [say('셸', 0.4, 'old가 없음', 1.6, 'bad'), say('셸', 1.8, '그냥 다음 줄'), say('새 녹음', 4.1, '모두 지워짐', undefined, 'bad')],
      code: 'cd old       # 실패\nrm *.m4a     # 그래도 실행됨',
    },
    {
      kind: '해결', short: '실패하면 멈춤', title: '맨 위에 멈추는 규칙을 적습니다',
      body: ['스크립트 앞에 <code>set -euo pipefail</code>을 적습니다. <code>-e</code>는 실패한 명령이 있으면 <strong>거기서 끝내라</strong>, <code>-u</code>는 없는 변수를 쓰면 멈춰라, <code>-o pipefail</code>은 파이프 중간의 실패도 실패로 치라는 뜻입니다. 이제 <code>cd</code>가 실패하면 <code>rm</code>까지 가지 않습니다.', '만능은 아닙니다. <code>if</code>의 조건이나 <code>||</code>의 앞에서 난 실패에는 멈추지 않습니다. grep이 못 찾은 것처럼 괜찮은 1에도 멈춥니다. 위험한 줄에는 <code>cd old || exit 1</code>처럼 <strong>직접 적어 두는 편</strong>이 확실합니다.'],
      ...line('셸', 'rm', '새 녹음'), off: { kubelet: 1.8 }, notes: [say('셸', 0.4, 'old가 없음', 1.6, 'bad'), say('셸', 1.8, '여기서 끝냄'), say('새 녹음', 2.4, '그대로 있음')],
      code: '#!/bin/bash\nset -euo pipefail\ncd old       # 실패, 여기서 끝\nrm *.m4a     # 실행 안 됨',
      cards: [{ title: '실행한 줄', cols: ['줄', '결과'], lines: timeline([[['cd old', '실패'], 0.6, '', 'bad'], [['rm *.m4a', '가지 않음'], 1.9, '안전', 'passed']]) }],
    },
    {
      kind: '해결', short: '두 번 돌려도', title: '다시 돌려도 결과가 같게 적습니다',
      body: ['중간에 멈춘 스크립트는 고친 뒤 처음부터 다시 돌립니다. 그런데 <code>mkdir sop</code>는 두 번째에 “이미 있다”며 실패합니다. <code>&gt;&gt;</code>로 적은 목록은 같은 내용이 두 번 쌓입니다.', '<code>mkdir -p</code>는 폴더가 이미 있으면 그냥 넘어갑니다. 목록은 <code>&gt;</code>로 매번 새로 씁니다. “만들어라”가 아니라 “<strong>이런 상태가 되게 하라</strong>”로 적는 것입니다. 한 번을 하든 여러 번을 하든 결과가 같은 성질을 <strong>멱등성</strong>이라고 합니다.'],
      things: {}, trays: [
        { label: '> 두 번', at: [0, -200], back: true, stack: true, lines: [{ cells: ['목록'], at: 0.6, state: 'new', then: [{ at: 2.6, state: 'checking' }, { at: 3.2, state: 'new' }] }] },
        { label: '>> 두 번', at: [0, 0], stack: true, lines: [{ cells: ['목록'], at: 0.6, state: '' }, { cells: ['목록'], at: 2.6, state: 'bad' }] },
      ],
      code: 'mkdir -p sop\nls sop > sop-list.txt',
      cards: [{ title: '두 번째로 돌리면', cols: ['적은 줄', '결과'], lines: timeline([[['mkdir sop', '실패'], 2.4, '', 'bad'], [['mkdir -p sop', '그대로'], 3], [['>> 목록', '두 번 쌓임'], 3.4, '', 'bad'], [['> 목록', '하나'], 3.8]]) }],
    },
    {
      kind: '개념', short: '너무 커지면', title: '계산이 늘면 다른 언어로 옮깁니다',
      body: ['셸은 프로그램을 차례로 부르는 일에 알맞습니다. 표를 다루거나, 웹에서 받은 자료를 풀거나, 시험을 붙여 오래 고칠 일이라면 파이썬 같은 언어가 낫습니다. 빈칸과 따옴표를 걱정할 일도 줄어듭니다.', '작은 스크립트도 검사는 받습니다. <strong>ShellCheck</strong> 같은 도구는 따옴표를 빠뜨린 변수나 실패를 확인하지 않은 <code>cd</code>를 실행하기 전에 짚어 줍니다. 남이 준 스크립트나 AI가 써 준 스크립트도 돌리기 전에 <strong>무엇을 지우고 어디에 쓰는지</strong> 읽습니다.'],
      things: {}, trays: [{ label: '점점 커진 tidy.sh', at: [0, 0], stack: true, lines: [['옮기기', 'new'], ['복사', 'new'], ['목록', 'new'], ['표 계산', 'checking'], ['웹 자료', 'bad']].map(([n, state], i) => ({ cells: [n], at: 0.4 + i * 0.6, state })) }],
      cards: [{ title: '어디에 적을까?', cols: ['일', '알맞은 곳'], lines: timeline([[['명령을 차례로 부르기', '셸'], 1.6], [['표 계산, 웹 자료', '다른 언어'], 2.8, '', 'checking'], [['시험이 필요한 규칙', '다른 언어'], 3.3, '', 'checking']]) }],
    },
    {
      kind: '요약', short: '정리', title: '외우지 않고 적어서 맡깁니다',
      body: ['<dl class="terms"><dt>셸 스크립트</dt><dd>칠 명령을 순서대로 적어 둔 파일</dd><dt>종료 코드</dt><dd>끝날 때 남기는 숫자. 0이면 성공</dd><dt>set -e</dt><dd>실패한 명령에서 스크립트를 끝내는 설정</dd><dt>멱등성</dt><dd>여러 번 해도 결과가 같은 성질</dd></dl>', '스크립트를 민지의 노트북에서 돌리면 노트북을 덮을 때 멈춥니다. 다음에는 <strong>늘 켜져 있는 멀리 있는 컴퓨터</strong>에서 일을 시킵니다.'],
      ...RUN, packets: [call('민지', '셸', 0, './tidy.sh'), give('tidy.sh', '셸', 1.3, '줄마다'), back('셸', '민지', 2.7, '0')],
      cards: [{ title: '스크립트를 쓰고 나서', lines: still('실패하면 멈추는가?', '두 번 돌려도 괜찮은가?', '변수를 따옴표로 감쌌는가?', '준호도 읽을 수 있는가?') }],
    },
  ],
};
