import { answer, ask } from '../../story.js';
import { fork, marked, row, timeline } from '../kit.js';
import { data, legend } from './kit.js';

const APPS = fork('sysserver', 'photos', 'maps');
const HOURS = ['1시', '2시', '3시', '4시', '5시'];
const awake = (i) => i === 1 || i === 4; // 모아서 일하려고 깨는 시각
const BUCKETS = ['new', 'checking', '', 'passed', 'bad']; // 활성부터 제한됨까지의 색

export const rest = {
  id: 'rest',
  title: '쉬는 시간과 배터리',
  summary: 'Doze, WorkManager, 포그라운드 서비스, 푸시, 앱 대기 버킷',
  legend,
  steps: [
    {
      kind: '문제', short: '저마다 깨우기', title: '앱마다 깨우면 잠들지 못합니다',
      body: ['화면이 꺼지면 폰은 CPU를 재워 전기를 아낍니다. 그런데 앱들이 저마다 새 소식을 확인하려고 <strong>제각각 깨웁니다</strong>.', '한 번 깨면 통신 장치까지 켜지고, 일이 끝나도 바로 잠들지 못합니다. 짧은 일 열 번이 긴 일 한 번보다 더 많은 전기를 씁니다.'],
      ...APPS, packets: [ask('photos', 'sysserver', 0.2, '깨우기'), ask('maps', 'sysserver', 1.4, '깨우기'), ask('photos', 'sysserver', 2.6, '깨우기')], notes: [{ on: 'sysserver', at: 3.6, text: '잠들 틈이 없음', tone: 'bad' }],
      cards: [{ title: '밤사이 깨어난 때', lines: timeline([['사진 앱', 1.2, '깸', 'bad'], ['지도 앱', 2.4, '깸', 'bad'], ['사진 앱', 3.6, '깸', 'bad']]) }],
    },
    {
      kind: '해결', short: 'Doze', title: '모아서 한꺼번에 합니다',
      body: ['화면이 꺼진 채 충전하지 않고 가만히 두면 폰은 <strong>Doze</strong>에 들어갑니다. 앱의 네트워크와 예약한 일을 미뤄 둡니다.', '그러다 가끔 <strong>유지보수 시간</strong>을 열어 밀린 일을 한꺼번에 합니다. 오래 둘수록 이 시간은 드물게 옵니다.'],
      things: {}, trays: [{ label: '밤', at: [0, 0], lines: HOURS.map((_, i) => ({ cells: [i + 1], then: [{ at: 0.4 + i * 0.6, state: awake(i) ? 'new' : 'passed' }] })) }],
      cards: [{ title: '밤사이 (예)', cols: ['시각', '폰'], lines: HOURS.map((h, i) => ({ cells: [h, awake(i) ? '밀린 일 처리' : '잠'], then: [{ at: 0.4 + i * 0.6, state: awake(i) ? 'new' : 'passed', note: awake(i) ? '깸' : '' }] })) }],
    },
    {
      kind: '개념', short: 'WorkManager', title: '언제가 아니라 어떤 때인지 적습니다',
      body: ['사진 백업은 지금 당장이 아니어도 됩니다. <strong>WorkManager</strong>에 “와이파이가 되고 충전 중일 때”라고 조건을 적어 맡깁니다.', '시스템은 여러 앱의 일을 모아 알맞은 때에 켜 줍니다. 앱이 꺼지거나 폰을 다시 켜도 맡긴 일은 <strong>잊지 않습니다</strong>.'],
      ...row('photos', 'sysserver'), packets: [ask('photos', 'sysserver', 0, '백업 예약'), ask('sysserver', 'photos', 3.6, '지금이에요')], off: { photos: [1.4, 3.4] },
      cards: [{ title: '사진 백업의 조건', cols: ['조건', '지금'], lines: [{ cells: ['와이파이', '아님'], then: [{ at: 2.2, state: 'new', cells: ['와이파이', '연결됨'], note: '맞음' }] }, { cells: ['충전 중', '아님'], then: [{ at: 3, state: 'new', cells: ['충전 중', '충전됨'], note: '맞음' }] }] }],
    },
    {
      kind: '개념', short: '알리고 하기', title: '지금 해야 하면 알림을 띄웁니다',
      body: ['음악 재생이나 길 안내는 화면을 떠나도 이어져야 합니다. 이런 일은 <strong>포그라운드 서비스</strong>로 하고, 하는 동안 <strong>알림</strong>을 보여 줍니다.', '사용자가 무엇이 돌고 있는지 알 수 있게 하는 약속입니다. 그 대신 시스템은 이 프로세스를 되도록 끝내지 않습니다.'],
      ...row('maps', 'sysserver', 'screen'), packets: [ask('maps', 'sysserver', 0, '길 안내'), data('sysserver', 'screen', 1.3, '알림')],
      cards: [{ title: '어떤 일인가?', cols: ['일', '맡기는 곳'], lines: timeline([[['길 안내, 음악', '포그라운드 서비스'], 2.3], [['백업, 정리', 'WorkManager'], 2.8, '', ''], [['화면에 있을 때만', '코루틴'], 3.3, '', '']]) }],
    },
    {
      kind: '개념', short: '푸시', title: '묻지 말고 불러 줄 때까지',
      body: ['새 글이 있는지 앱마다 서버에 물으면 그때마다 폰이 깹니다. <strong>푸시</strong>는 폰 전체가 연결 하나만 열어 두고, 소식이 있을 때 받는 방법입니다.', '흔히 쓰는 것이 FCM입니다. <strong>Google Play 서비스</strong>가 연결을 맡고, 메시지가 오면 알맞은 앱에 전합니다. 급한 것이 아니면 다음에 깰 때까지 미루기도 합니다.'],
      things: { server: [0, -570], registry: [0, -280], photos: [0, 0], maps: [-290, -280] }, links: [['server', 'registry'], ['registry', 'photos'], ['registry', 'maps']], labels: { server: '푸시 서버', registry: 'Play 서비스' }, packets: [data('server', 'registry', 0.2, '새 글'), ask('registry', 'photos', 1.4, '새 글')],
      cards: [{ title: '열어 둔 연결', cols: ['방법', '연결'], lines: marked([[['앱마다 묻기', '앱의 수만큼'], 0.2, '', 'passed'], [['푸시', '폰에 하나'], 1.2]]) }],
    },
    {
      kind: '개념', short: '대기 버킷', title: '안 쓰는 앱은 덜 깨웁니다',
      body: ['시스템은 앱을 얼마나 최근에, 자주 쓰는지에 따라 <strong>대기 버킷</strong>으로 나눕니다. 드물게 쓰는 앱일수록 예약한 일을 드물게 실행해 줍니다.', '사용자가 다시 열면 활성으로 돌아옵니다. 앱을 만드는 쪽은 어느 버킷에 있어도 문제없게 만들어야 합니다.'],
      things: {}, trays: [{ label: '앱', at: [0, 0], lines: [1, 2, 3, 4, 5].map((n, i) => ({ cells: [n], then: [{ at: 0.5 + i * 0.5, state: BUCKETS[i] }] })) }],
      cards: [{ title: '다섯 버킷 (Android 12부터)', cols: ['버킷', '예약한 일'], lines: [['1. 활성', '거의 그대로'], ['2. 작업 중', '조금 줄임'], ['3. 자주', '더 줄임'], ['4. 드묾', '많이 줄임'], ['5. 제한됨', '하루에 한 번쯤']].map((cells, i) => ({ cells, then: [{ at: 0.5 + i * 0.5, state: BUCKETS[i], note: '' }] })) }],
    },
    {
      kind: '요약', short: '정리', title: '모으고, 알리고, 기다립니다',
      body: ['<dl class="terms"><dt>Doze</dt><dd>일을 미뤄 두었다가 한꺼번에 합니다</dd><dt>WorkManager</dt><dd>조건을 적어 맡기는 나중 일</dd><dt>포그라운드 서비스</dt><dd>알림을 띄우고 지금 하는 일</dd><dt>푸시</dt><dd>연결 하나로 소식을 받습니다</dd></dl>', '전원 버튼에서 잠들 때까지, 폰의 하루를 모두 따라왔습니다.'],
      ...APPS, packets: [ask('photos', 'sysserver', 0, '예약'), ask('maps', 'sysserver', 0.5, '예약'), answer('sysserver', 'photos', 2.6, '지금'), answer('sysserver', 'maps', 2.6, '지금')],
    },
  ],
};
