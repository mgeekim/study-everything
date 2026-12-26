import { answer, ask } from '../../story.js';
import { row, timeline } from '../kit.js';
import { CALL, cells, data, legend, MEMORY } from './kit.js';

const WALK = row('music', 'cpu', 'ram');
// 앱이 쓴 가상 주소는 CPU를 지나며 진짜 주소로 바뀐다
const MAPPED = { things: { browser: [0, 280], music: [-290, 0], cpu: [0, 0], ram: [0, -280] }, links: [['cpu', 'music'], ['browser', 'cpu'], ['cpu', 'ram']] };
const mapped = [data('music', 'cpu', 0.2, '1000'), data('cpu', 'ram', 1.3, '7000'), data('browser', 'cpu', 2.8, '1000'), data('cpu', 'ram', 3.9, '3000')];
const page = (tile, to) => ({ cells: [tile, to], tile });

export const memory = {
  id: 'memory',
  title: '저마다 넓은 메모리',
  summary: '가상 주소, 페이지 테이블, TLB, 페이지 폴트, 스왑, 쓸 때 복사',
  legend,
  steps: [
    {
      kind: '문제', short: '같은 주소', title: '둘 다 1000번지에 쓰려고 합니다',
      body: ['메모리는 자리마다 번호가 있고, 이 번호를 주소라고 합니다. 앱이 진짜 메모리 주소를 그대로 쓴다면, 음악 앱과 브라우저가 둘 다 1000번 자리(1000번지)를 골랐을 때 <strong>같은 자리</strong>에 써서 서로의 데이터를 망칩니다.', '남의 비밀번호를 읽을 수도 있습니다. 그렇다고 앱을 만들 때 어느 자리가 빌지 미리 알 수도 없습니다.'],
      ...MEMORY, packets: [data('music', 'ram', 0.2, '노래'), data('browser', 'ram', 1.6, '웹')],
      cards: [{ title: '메모리', cols: ['주소', '내용'], lines: [{ cells: ['1000', '비어 있음'], then: [{ at: 1.2, state: 'new', cells: ['1000', '노래'], note: '음악 앱' }, { at: 2.6, state: 'bad', cells: ['1000', '웹'], note: '노래가 사라짐' }] }] }],
    },
    {
      kind: '해결', short: '가상 주소', title: '저마다 가짜 주소를 씁니다',
      body: ['앱이 보는 주소는 <strong>가상 주소</strong>입니다. CPU가 메모리에 닿기 전에 앱마다 다른 <strong>진짜 주소</strong>로 바꿔 줍니다.', '둘 다 1000번지에 써도 음악 앱의 것은 진짜 7000번지에, 브라우저의 것은 진짜 3000번지에 놓입니다. 앱이 어떤 주소를 써도 남의 자리로는 바뀌지 않으니, 남의 데이터에 닿을 수 없습니다.'],
      ...MAPPED, packets: mapped,
      cards: [{ title: '메모리', cols: ['앱의 주소', '진짜 주소', '내용'], lines: timeline([[['음악 앱 1000', '7000', '노래'], 2.3], [['브라우저 1000', '3000', '웹'], 4.9, '따로']]) }],
    },
    {
      kind: '개념', short: '페이지', title: '같은 크기로 잘라 옮겨 담습니다',
      body: ['주소를 바꾸려면 “이 가짜 주소는 저 진짜 주소”라고 적은 표가 필요합니다. 주소마다 한 줄씩 적으면 표가 너무 큽니다. 그래서 메모리를 <strong>페이지</strong>라는 덩어리로 잘라, 덩어리마다 한 줄만 적습니다. 한 덩어리는 보통 4KB입니다. 진짜 메모리도 같은 크기의 칸으로 나누고, 이 칸을 프레임이라고 합니다.', '페이지는 아무 빈 칸에나 들어갑니다. 그림에서는 0번 페이지가 2번 칸에, 1번 페이지가 0번 칸에 들어갔습니다. 앱에게는 이어져 보여도 실제로는 흩어져 있습니다.'],
      things: {}, trays: [{ label: '음악 앱의 페이지', at: [0, 190], lines: [page('0', '2'), page('1', '0'), page('2', '3')] }, { ...cells('메모리의 칸', [['0', null, ''], ['1', null, 'passed'], ['2', null, ''], ['3', null, '']]), back: true }], joins: [{ from: [0, 0], to: [1, 2], at: 0.4 }, { from: [0, 1], to: [1, 0], at: 1 }, { from: [0, 2], to: [1, 3], at: 1.6 }],
      cards: [{ title: '어디에 담겼나', cols: ['페이지', '칸'], lines: timeline([[['0번', '2번'], 0.4], [['1번', '0번'], 1], [['2번', '3번'], 1.6]]) }],
    },
    {
      kind: '개념', short: '페이지 테이블', title: '바꾸는 표는 프로세스마다 하나',
      body: ['어느 페이지가 어느 칸에 있는지 적은 표가 <strong>페이지 테이블</strong>입니다. 커널이 프로세스마다 하나씩 만들어 줍니다.', '표에는 <strong>권한</strong>도 적혀 있습니다. 코드 페이지는 읽기와 실행만, 데이터 페이지는 읽기와 쓰기만 허락합니다. 그래서 음악 앱이 데이터인 1번 페이지에 쓰는 것은 되지만, 코드인 0번 페이지에 쓰려고 하면 CPU가 막습니다.'],
      ...WALK, packets: [ask('music', 'cpu', 0, '1번에 쓰기'), ask('cpu', 'ram', 2, '0번 칸'), ask('music', 'cpu', 3.6, '0번에 쓰기')], notes: [{ on: 'cpu', at: 4.7, text: '막음', tone: 'bad' }],
      cards: [{ title: '음악 앱의 페이지 테이블', cols: ['페이지', '칸', '권한'], lines: [{ cells: ['0 (코드)', '2', '읽기, 실행'], then: [{ at: 4.6, state: 'bad', note: '쓰기 안 됨' }] }, { cells: ['1 (데이터)', '0', '읽기, 쓰기'], then: [{ at: 1, state: 'new', note: '쓰기 됨' }] }] }],
    },
    {
      kind: '개념', short: 'TLB', title: '방금 찾은 주소는 외워 둡니다',
      body: ['표도 메모리에 있으니, 한 번 읽을 때마다 표까지 보면 메모리를 <strong>여러 번</strong> 다녀와야 합니다.', '그래서 CPU 안에 “1번 페이지는 0번 칸”처럼 최근에 찾은 결과를 적어 두는 작은 캐시가 있습니다. 이것이 <strong>TLB</strong>입니다. 프로그램은 방금 쓴 곳의 근처를 또 쓸 때가 많아서, 대부분 표까지 가지 않고 여기서 찾습니다.'],
      ...row('cpu', 'ram'), packets: [ask('cpu', 'ram', 0, '표 보기'), answer('ram', 'cpu', 1.2, '0번 칸'), ask('cpu', 'ram', 2.4, '읽기'), answer('ram', 'cpu', 3.5, '데이터'), ask('cpu', 'ram', 4.9, '읽기'), answer('ram', 'cpu', 6, '데이터')],
      cards: [{ title: '1번 페이지 읽기', cols: ['때', 'TLB', '메모리에서 읽은 것'], lines: timeline([[['처음', '없음', '표 + 데이터'], 4.5, '느림', 'checking'], [['두 번째', '있음', '데이터만'], 7, '빠름']]) }],
    },
    {
      kind: '개념', short: '페이지 폴트', title: '실제로 쓸 때 채워 줍니다',
      body: ['앱을 켜도 전부 메모리에 올리지 않습니다. 앱이 아직 메모리에 없는 페이지를 쓰려고 하면 CPU가 커널을 부릅니다. 이것을 <strong>페이지 폴트</strong>라고 합니다.', '커널은 디스크에서 그 페이지만 가져와 표를 고치고, 멈췄던 명령을 <strong>다시</strong> 하게 합니다. 폴트(fault)는 잘못이라는 뜻이지만, 이때는 고장이 아니라 늘 있는 일입니다. 앱은 눈치채지 못합니다.'],
      ...CALL, packets: [ask('music', 'kernel', 0, '2번 없음'), ask('kernel', 'disk', 1.2, '2번'), answer('disk', 'kernel', 2.4, '내용'), answer('kernel', 'music', 3.6, '다시 해')],
      cards: [{ title: '음악 앱의 페이지', cols: ['페이지', '어디에'], lines: [{ cells: ['0번', '메모리'] }, { cells: ['1번', '메모리'] }, { cells: ['2번', '디스크'], then: [{ at: 1, state: 'checking', note: '가져오는 중' }, { at: 3.4, state: 'new', cells: ['2번', '메모리'], note: '채움' }] }] }],
    },
    {
      kind: '개념', short: '스왑', title: '모자라면 안 쓰는 것을 내보냅니다',
      body: ['메모리가 꽉 차면 커널은 <strong>오래 쓰지 않은</strong> 페이지를 고릅니다. 디스크에 똑같은 내용이 있으면 메모리에서 지우기만 하고, 없으면 디스크의 <strong>스왑</strong> 공간에 적어 둔 뒤 지웁니다.', '디스크는 메모리보다 훨씬 느립니다. 내보내고 가져오기만 되풀이해 일이 나아가지 않는 상태를 스래싱이라고 합니다.'],
      ...row('ram', 'disk'), packets: [data('ram', 'disk', 0.8, '사진'), data('disk', 'ram', 3, '사진')],
      cards: [{ title: '메모리에 있는 페이지', cols: ['페이지', '마지막으로 쓴 때'], lines: [{ cells: ['노래', '방금'] }, { cells: ['웹', '1초 전'] }, { cells: ['사진', '10분 전'], then: [{ at: 0.4, state: 'checking', note: '고름' }, { at: 1.8, state: 'passed', note: '디스크로' }, { at: 4, state: 'new', cells: ['사진', '방금'], note: '다시 가져옴' }] }] }],
    },
    {
      kind: '개념', short: '함께 쓰기', title: '바꿀 때까지는 하나로 충분합니다',
      body: ['여러 프로세스의 페이지 테이블이 메모리의 같은 칸을 가리키게 하면 모두 그 <strong>한 칸을 함께</strong> 씁니다. 같은 라이브러리는 메모리에 한 벌만 있으면 됩니다.', '<code>fork</code>로 자식을 만들 때도 메모리를 바로 다 복사하지 않습니다. 부모와 자식이 같은 칸을 함께 보다가, 어느 한쪽이 <strong>쓰려는 순간</strong> 그 페이지만 복사합니다. 이것을 쓸 때 복사(copy-on-write)라고 합니다.'],
      things: {}, trays: [{ label: '자식', at: [0, 190], lines: [page('0', '4'), { ...page('1', '6'), then: [{ at: 1, state: 'checking' }, { at: 1.8, state: 'new' }] }] }, { label: '메모리의 칸', at: [0, 0], back: true, lines: [{ cells: ['4'], tile: '4' }, { cells: ['5'], tile: '5' }, { cells: ['6'], tile: '6', at: 1.8, state: 'new' }] }], joins: [{ from: [0, 0], to: [1, 0], at: 0.2 }, { from: [0, 1], to: [1, 2], at: 2 }],
      cards: [{ title: '1번 페이지가 있는 칸', cols: ['누구의', '칸'], lines: [{ cells: ['부모', '5번'] }, { cells: ['자식', '5번'], then: [{ at: 1, state: 'checking', note: '쓰려고 함' }, { at: 1.8, state: 'new', cells: ['자식', '6번'], note: '복사함' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '앱마다 메모리를 혼자 쓰는 줄 압니다',
      body: ['<dl class="terms"><dt>가상 주소</dt><dd>앱이 보는 주소. CPU가 진짜 주소로 바꿔 줍니다</dd><dt>페이지 테이블</dt><dd>페이지가 어느 칸에 있는지 적은 표</dd><dt>페이지 폴트</dt><dd>없는 페이지를 건드려 커널이 채우는 일</dd><dt>스왑</dt><dd>안 쓰는 페이지를 디스크로 내보냅니다</dd></dl>', '메모리는 전원이 꺼지면 사라집니다. 다음은 오래 남는 파일입니다.'],
      ...MAPPED, packets: mapped,
    },
  ],
};
