import { still, timeline } from '../kit.js';
import { call, give, legend, line, say, split } from './kit.js';

const CHAIN = line('ls', 'grep', '화면');

export const pipe = {
  id: 'pipe',
  title: '작은 명령 잇기',
  summary: '나오는 길 돌리기, 덮어쓰기와 덧붙이기, 오류의 길, 파이프, 거르고 줄 세우고 세기, 그만둘 때',
  legend,
  steps: [
    {
      kind: '문제', short: '지나간 300줄', title: '필요한 줄이 다른 줄에 묻힙니다',
      body: ['민지가 <code>ls rec</code>를 치니 이름 300줄이 한꺼번에 나옵니다. 알고 싶은 것은 “소프라노 녹음이 몇 개인가?” 하나입니다. 화면에서 sop를 눈으로 찾아 세다가 몇 번째였는지 잊어버립니다.', '<code>ls</code>에 “소프라노만 세기” 기능이 있으면 좋겠지만, 사람마다 바라는 기능을 프로그램 하나에 모두 넣을 수는 없습니다. 대신 <strong>나온 글을 다른 프로그램에 넘길</strong> 수 있습니다.'],
      ...line('민지', 'ls', '화면'), packets: [call('민지', 'ls', 0, 'ls rec'), ...[1.2, 1.5, 1.8, 2.1, 2.4, 2.7].map((t) => give('ls', '화면', t))], notes: [say('화면', 3.8, '300줄 지나감', undefined, 'bad')],
      cards: [{ title: '화면에 나온 글', lines: timeline([['0503-alto-1.m4a', 2.2, '', ''], ['0503-sop-1.m4a', 2.5, '', ''], ['0503-ten-1.m4a', 2.8, '', ''], ['… 297줄 더', 3.7, '', '']]) }],
    },
    {
      kind: '개념', short: '길 돌리기', title: '화면으로 가던 글을 파일로 보냅니다',
      body: ['프로그램이 내놓은 글은 따로 말하지 않으면 화면으로 갑니다. 이 길을 <strong>표준 출력</strong>이라고 합니다. 명령 끝에 <code>&gt; list.txt</code>를 붙이면 셸이 길을 돌려, 같은 글이 list.txt 파일로 들어갑니다. 이것이 <strong>리다이렉션</strong>입니다.', '<code>ls</code>는 글을 내놓기만 하고, 그 글이 어디로 갈지는 셸이 프로그램을 시작하기 전에 정합니다. 그래서 어떤 프로그램이든 같은 방법으로 돌릴 수 있습니다. 화면에 아무것도 안 나와도 고장이 아닙니다.'],
      ...split('ls', '화면', 'list.txt', [-Infinity, 1.6], [1.8, Infinity]), packets: [give('ls', '화면', 0, '이름들'), give('ls', 'list.txt', 2.2, '이름들')], off: { screen: 1.6 }, notes: [say('ls', 0, 'ls rec', 1.5), say('ls', 1.8, '> list.txt')],
      code: 'ls rec             # 화면으로\nls rec > list.txt  # 파일로',
    },
    {
      kind: '문제', short: '덮어쓰기', title: '화살표 하나는 먼저 비우고 씁니다',
      body: ['민지는 4월 목록이 든 파일에 5월 목록을 더하려고 <code>&gt;</code>를 썼습니다. 그러자 4월이 사라졌습니다. <code>&gt;</code>는 파일을 <strong>빈 파일로 만든 다음</strong> 씁니다. 뒤에 이어 적으려면 화살표 두 개, <code>&gt;&gt;</code>를 씁니다.', '비우는 일은 프로그램이 시작하기 전에 일어납니다. 그래서 <code>sort list.txt &gt; list.txt</code>처럼 <strong>읽는 파일과 쓰는 파일이 같으면</strong>, 읽기도 전에 비워져 아무것도 남지 않습니다. 다른 이름으로 쓴 뒤 바꿉니다.'],
      things: {}, trays: [
        { label: '>> 덧붙이기', at: [0, -190], back: true, lines: [{ cells: ['4월'] }, { cells: ['5월'], at: 3, state: 'new' }] },
        { label: '> 덮어쓰기', at: [0, 0], lines: [{ cells: ['4월'], then: [{ at: 0.6, state: 'lost' }] }, { cells: ['5월'], at: 1.4, state: 'new' }] },
      ],
      code: 'ls may > list.txt    # 비우고 쓰기\nls may >> list.txt   # 뒤에 쓰기',
      cards: [{ title: 'list.txt에 남은 것', cols: ['화살표', '내용'], lines: timeline([[['>', '5월'], 1.4, '4월 없음', 'bad'], [['>>', '4월, 5월'], 3, '모두 있음']]) }],
    },
    {
      kind: '개념', short: '오류의 길', title: '오류는 다른 길로 나옵니다',
      body: ['<code>ls sop bas &gt; ok.txt</code>라고 쳤습니다. sop 폴더는 있는데 bas는 bass를 잘못 적은 것입니다. sop의 이름들은 ok.txt로 갔는데 “bas가 없다”는 말은 화면에 나옵니다. 프로그램에는 나오는 길이 둘 있기 때문입니다. 결과는 1번인 표준 출력, 오류는 2번인 <strong>표준 오류</strong>로 나옵니다.', '길이 하나라면 오류가 파일 속 결과에 섞여 아무도 모르고 지나갑니다. 오류도 따로 남기려면 <code>2&gt; err.txt</code>를 붙입니다. 보기 싫다고 오류를 버리면 <strong>실패한 줄도 모르게</strong> 됩니다.'],
      ...split('ls', '화면', 'ok.txt'), packets: [give('ls', 'ok.txt', 0.4, '이름들'), give('ls', '화면', 1.8, 'bas 없음')], notes: [say('ok.txt', 1.5, '1번: 결과'), say('화면', 2.9, '2번: 오류', undefined, 'bad')],
      code: 'ls sop bas > ok.txt\nls sop bas > ok.txt 2> err.txt',
    },
    {
      kind: '해결', short: '파이프', title: '나온 글을 다음 프로그램에 넣습니다',
      body: ['두 명령 사이에 세로줄 <code>|</code>을 쓰면 앞 프로그램이 내놓은 글이 <strong>뒤 프로그램으로 바로</strong> 들어갑니다. 이 세로줄이 <strong>파이프</strong>입니다. <code>grep sop</code>는 들어온 줄 가운데 sop가 든 줄만 내보냅니다.', '중간 파일을 만들 필요가 없습니다. 두 프로그램은 함께 돌아서, 앞이 다 끝나기 전에도 뒤가 일을 시작합니다. 파이프로 가는 것은 1번 길의 글뿐입니다. 오류는 여전히 화면에 바로 나옵니다.'],
      ...CHAIN, packets: [give('ls', 'grep', 0, 'alto'), give('ls', 'grep', 0.9, 'sop'), give('ls', 'grep', 1.8, 'ten'), give('grep', '화면', 2.1, 'sop'), give('ls', 'grep', 2.7, 'sop'), give('grep', '화면', 3.9, 'sop')], notes: [say('grep', 1, 'sop만 보냄')],
      code: 'ls rec | grep sop',
    },
    {
      kind: '개념', short: '거르고 세기', title: '넷을 이으면 파트별 개수가 나옵니다',
      body: ['이름은 <code>0503-sop-1.m4a</code>처럼 줄표로 나뉩니다. <code>cut</code>이 줄마다 두 번째 칸인 파트만 남깁니다. <code>sort</code>가 같은 파트끼리 붙게 줄을 세우고, <code>uniq -c</code>가 <strong>이웃한 같은 줄</strong>을 하나로 묶으며 셉니다. 그림에서는 이름을 내놓는 <code>ls</code>를 줄였습니다.', '<code>uniq</code>는 바로 옆줄과만 견줍니다. 그래서 먼저 <code>sort</code>를 하지 않으면 alto가 두 번 따로 세어집니다. 하나하나는 작은 일만 하지만, <strong>글이라는 같은 모양</strong>으로 주고받아 어떤 순서로든 이을 수 있습니다.'],
      ...line('cut', 'sort', 'uniq', '화면'), packets: [give('cut', 'sort', 0.4, '파트만'), give('sort', 'uniq', 2.2, '줄 세움'), give('uniq', '화면', 4, '묶어 셈')],
      code: 'ls rec | cut -d- -f2 | sort | uniq -c',
      cards: [{ title: '지나가며 바뀌는 글 (예)', cols: ['cut 뒤', 'sort 뒤', 'uniq 뒤'], lines: [['alto', 'alto', '2 alto'], ['sop', 'alto', '1 sop'], ['alto', 'sop', '']].map(([a, b, c]) => ({ cells: [a, '', ''], at: 0.4, then: [{ at: 1.8, cells: [a, b, ''], state: 'checking' }, { at: 4, cells: [a, b, c], state: c ? 'new' : 'passed' }] })) }],
    },
    {
      kind: '개념', short: '그만 이을 때', title: '길어지면 프로그램으로 옮깁니다',
      body: ['파이프로 모든 일을 하려다 보면 한 줄에 명령이 열 개씩 붙습니다. 며칠 뒤에는 쓴 사람도 읽지 못합니다. 표의 칸끼리 견주거나, 조건이 여러 갈래이거나, 계산이 많아지면 <strong>파이썬 같은 언어로 옮기는 편</strong>이 낫습니다.', '글의 모양에 기대는 것도 약점입니다. 이름에 줄표가 하나 더 들어가면 <code>cut</code>이 엉뚱한 칸을 고릅니다. 파이프는 <strong>한번 살펴보고 버릴 물음</strong>에 가장 잘 맞습니다. 참고로 PowerShell은 글이 아니라 칸이 나뉜 객체를 넘깁니다.'],
      things: {}, trays: [{ label: '한 줄에 이은 명령', at: [0, 0], stack: true, lines: [['ls', 'new'], ['cut', 'new'], ['sort', 'new'], ['awk', 'checking'], ['sed', 'bad'], ['awk', 'bad']].map(([n, state], i) => ({ cells: [n], at: 0.3 + i * 0.5, state })) }],
      cards: [{ title: '무엇으로 할까?', cols: ['일', '도구'], lines: timeline([[['줄 고르고 세기', '파이프'], 1.3], [['표끼리 견주기', '프로그램'], 2.3, '', 'checking'], [['매달 내는 보고서', '프로그램'], 2.8, '', 'checking']]) }],
    },
    {
      kind: '요약', short: '정리', title: '작은 일들을 글로 이어 붙입니다',
      body: ['<dl class="terms"><dt>표준 출력과 표준 오류</dt><dd>결과가 나오는 1번 길과 오류가 나오는 2번 길</dd><dt>&gt; 와 &gt;&gt;</dt><dd>파일을 비우고 쓰기와 뒤에 덧붙이기</dd><dt>파이프 |</dt><dd>나온 글을 다음 프로그램에 바로 넣는 길</dd></dl>', '자주 쓰는 줄을 파일에 적어 실행했더니 이번에는 “권한이 없다”고 합니다. 다음에는 <strong>누가 무엇을 실행할 수 있는지</strong>를 봅니다.'],
      ...CHAIN, packets: [give('ls', 'grep', 0, '이름들'), give('grep', '화면', 1.4, 'sop만')],
      cards: [{ title: '글이 가는 곳', cols: ['적은 것', '가는 곳'], lines: still(['아무것도 안 적음', '화면'], ['> 파일', '파일(비우고)'], ['>> 파일', '파일(뒤에)'], ['| 명령', '다음 프로그램']) }],
    },
  ],
};
