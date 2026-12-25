import { still, timeline } from '../kit.js';
import { cells, data, legend, run, TURNS } from './kit.js';

const WAIT = ['일', '기다린 칸'];

export const schedule = {
  id: 'schedule',
  title: 'CPU를 나눠 쓰는 순서',
  summary: '선점, 먼저 온 순서, 짧은 일 먼저, 라운드 로빈, 우선순위와 기아',
  legend,
  steps: [
    {
      kind: '개념', short: '스케줄러', title: '다음에 누가 쓸지 고릅니다',
      body: ['CPU를 쓰고 싶은 프로세스는 준비 줄에서 기다립니다. CPU가 비면 커널의 <strong>스케줄러</strong>가 하나를 고릅니다.', '좋은 순서는 하나가 아닙니다. 빨리 답하기, 많이 처리하기, 고르게 나누기는 서로 부딪칠 때가 많습니다.'],
      ...TURNS, packets: [data('music', 'cpu', 0.2, '차례'), data('cpu', 'music', 1.6, '비킴'), data('browser', 'cpu', 3, '차례')],
      cards: [{ title: 'CPU를 쓰는 앱', lines: timeline([['음악 앱', 1.2, '', 'passed'], ['브라우저', 4, '지금']]) }],
    },
    {
      kind: '개념', short: '선점', title: '시간이 다 되면 빼앗습니다',
      body: ['앱이 스스로 비켜 주기만 기다리면, 끝없이 도는 앱 하나에 컴퓨터가 멈춥니다. 그래서 커널은 <strong>타이머</strong>를 맞춰 둡니다.', '타이머가 울리면 인터럽트가 걸리고 커널이 CPU를 되찾습니다. 이것이 <strong>선점</strong>이고, 한 번에 쓰는 시간을 타임 슬라이스라고 합니다.'],
      ...TURNS, packets: [data('cpu', 'music', 1.6, '비킴'), data('browser', 'cpu', 3, '차례')], notes: [{ on: 'cpu', at: 0.6, until: 1.8, text: '타이머 울림' }],
      cards: [{ title: 'CPU를 쓰는 앱', cols: ['앱', '하는 일'], lines: timeline([[['음악 앱', '끝없이 돌기'], 0, '빼앗김', 'passed'], [['브라우저', '화면 그리기'], 4, '차례가 옴']]) }],
    },
    {
      kind: '개념', short: '온 순서대로', title: '긴 일 뒤에 서면 오래 기다립니다',
      body: ['일 A는 6칸, B는 2칸, C는 1칸이 필요합니다. <strong>온 순서대로</strong>(FCFS) 끝까지 하면 간단하지만, 한 칸짜리 C가 8칸을 기다립니다.', '계산대에서 물건 하나를 들고 가득 찬 수레 뒤에 선 것과 같습니다.'],
      things: {}, trays: [run('CPU', 'AAAAAABBC')],
      cards: [{ title: '평균 4.7칸 기다림', cols: WAIT, lines: timeline([[['A (6칸)', '0'], 0.3, '', ''], [['B (2칸)', '6'], 2.7, '', ''], [['C (1칸)', '8'], 3.5, '오래 기다림', 'bad']]) }],
    },
    {
      kind: '개념', short: '짧은 일 먼저', title: '짧은 것부터 하면 덜 기다립니다',
      body: ['<strong>짧은 일 먼저</strong>(SJF) 하면 평균으로 기다리는 시간이 가장 짧습니다. 같은 일인데 4.7칸이 1.3칸으로 줄었습니다.', '그런데 일이 얼마나 걸릴지 미리 알 수 없습니다. 그래서 지난 기록으로 짐작합니다. 짧은 일이 계속 오면 긴 A는 끝없이 밀립니다.'],
      things: {}, trays: [run('CPU', 'CBBAAAAAA')],
      cards: [{ title: '평균 1.3칸 기다림', cols: WAIT, lines: timeline([[['C (1칸)', '0'], 0.3], [['B (2칸)', '1'], 0.7], [['A (6칸)', '3'], 1.5, '', '']]) }],
    },
    {
      kind: '개념', short: '라운드 로빈', title: '조금씩 돌아가며 합니다',
      body: ['<strong>라운드 로빈</strong>은 한 칸씩 돌아가며 시킵니다. 누구나 금방 첫 반응을 얻으니 화면을 만지는 앱에 어울립니다.', '칸이 너무 길면 온 순서대로와 같아지고, 너무 짧으면 <strong>문맥 교환</strong>만 하다가 시간이 갑니다.'],
      things: {}, trays: [run('CPU', 'ABCABAAAA')],
      cards: [{ title: '모두 3칸 안에 시작', cols: ['일', '시작까지', '끝난 때'], lines: timeline([[['C (1칸)', '2칸', '3칸'], 1.5], [['B (2칸)', '1칸', '5칸'], 2.3], [['A (6칸)', '0칸', '9칸'], 3.9, '', '']]) }],
    },
    {
      kind: '개념', short: '우선순위', title: '급한 일부터, 그래도 잊지 않게',
      body: ['소리는 조금만 늦어도 끊겨 들립니다. 이런 일에는 높은 <strong>우선순위</strong>를 줍니다. 백업처럼 천천히 해도 되는 일은 낮춥니다.', '낮은 일이 영영 차례를 못 받는 것을 <strong>기아</strong>라고 합니다. 오래 기다릴수록 순위를 조금씩 올려 주면 막을 수 있습니다.'],
      things: {}, trays: [cells('CPU', [['소리', 0.3], ['소리', 0.8], ['화면', 1.3, 'checking'], ['소리', 1.8], ['백업', 2.6, '']])],
      cards: [{ title: '백업의 순위 (예)', cols: ['기다린 때', '순위'], lines: timeline([[['처음', '낮음'], 0.3, '', ''], [['조금 뒤', '보통'], 1.3, '올려 줌', 'checking'], [['오래 뒤', '높음'], 2.3, '차례가 옴']]) }],
    },
    {
      kind: '개념', short: '두 종류의 일', title: '기다리는 일과 계산하는 일',
      body: ['브라우저는 잠깐 계산하고 오래 기다립니다(<strong>입출력 중심</strong>). 동영상 변환은 쉬지 않고 계산합니다(<strong>CPU 중심</strong>).', '스케줄러는 금방 비켜 주는 쪽을 먼저 시킵니다. 어차피 잠깐만 쓰고 대기로 가니, 화면은 빠르고 변환도 거의 손해가 없습니다.'],
      things: {}, trays: [cells('CPU', [['화면', 0.3], ['변환', 0.8, ''], ['변환', 1.3, ''], ['화면', 1.8], ['변환', 2.3, ''], ['변환', 2.8, '']])],
      cards: [{ title: '서로 다른 쓰임', cols: ['일', 'CPU', '기다림'], lines: still(['화면 그리기', '짧게', '길게'], ['동영상 변환', '길게', '거의 없음']) }],
    },
    {
      kind: '개념', short: '고르게 나누기', title: '덜 쓴 쪽에게 먼저 줍니다',
      body: ['요즘 리눅스는 프로세스마다 CPU를 <strong>얼마나 썼는지</strong> 재고, 자기 몫보다 덜 쓴 쪽에 먼저 기회를 줍니다. 우선순위가 높으면 몫이 커집니다.', '코어가 여럿이면 준비 줄도 코어마다 따로 둡니다. 한쪽에만 몰리면 일을 옮겨 고르게 맞춥니다.'],
      ...TURNS, packets: [data('browser', 'cpu', 0.8, '차례'), data('cpu', 'browser', 2.4, '비킴')],
      cards: [{ title: '지금까지 쓴 시간 (예)', cols: ['앱', '쓴 시간'], lines: [{ cells: ['음악 앱', '8ms'] }, { cells: ['브라우저', '5ms'], then: [{ at: 0.4, state: 'checking', note: '덜 씀' }, { at: 2.4, state: 'new', cells: ['브라우저', '8ms'], note: '같아짐' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '짧게 자주, 그러나 고르게',
      body: ['<dl class="terms"><dt>스케줄러</dt><dd>다음에 CPU를 쓸 프로세스를 고릅니다</dd><dt>선점</dt><dd>타이머로 CPU를 되찾습니다</dd><dt>라운드 로빈</dt><dd>조금씩 돌아가며 시킵니다</dd><dt>기아</dt><dd>차례가 끝내 오지 않는 일</dd></dl>', 'CPU는 시간을 나눠 썼습니다. 메모리는 어떻게 나눌까요?'],
      things: {}, trays: [run('CPU', 'ABCABAAAA')],
    },
  ],
};
