import { answer, ask } from '../../story.js';
import { along, fork, marked, row, timeline } from '../kit.js';
import { cast, CROWD, legend, PAIR, talk } from './kit.js';

const STORE = cast(row('server', 'db'));
const NEAR = cast(fork('server', 'cache', 'db'));
const THREE = cast({ things: { server: [0, 0], svcB: [-290, 0], gateway: [0, -290], serverC: [0, 290] }, links: [['server', 'svcB'], ['server', 'gateway'], ['server', 'serverC']] }, { serverC: '병원 달력' });
// 줄 선 요청이 앞에서부터 하나씩 끝난다
const line = (label, rows, y = 0) => ({ label, at: [0, y], back: y < 0, lines: rows.map(([name, at, state = 'new']) => ({ cells: [name], then: [{ at, state }] })) });

export const speed = {
  id: 'speed',
  title: '몰려도 빠르게',
  summary: '성능, 기다리는 시간, 들어오는 일 조절, 우선순위, 부담 줄이기, 동시에 하기, 사본, 큐 크기',
  legend,
  steps: [
    {
      kind: '문제', short: '느린 까닭', title: '일하는 시간보다 줄 선 시간이 깁니다',
      body: ['예약 서버가 예약 하나를 처리하는 데 0.2초가 걸립니다. 그런데 월요일 아침 환자는 1초를 기다렸다고 합니다. 앞에 네 명이 서 있었기 때문입니다. 걸린 시간은 <strong>일하는 시간</strong>과 <strong>막혀서 기다리는 시간</strong>을 더한 것입니다.', '정해진 시간 안에 응답하는 성질을 <strong>성능</strong>(performance)이라고 합니다. 성능 전술은 두 갈래입니다. <strong>할 일을 줄이거나</strong>(자원 수요 조절), <strong>일손을 잘 쓰는 것</strong>(자원 관리)입니다. 자원이란 CPU, 메모리, DB 연결처럼 일을 하는 데 필요하지만 한정된 것입니다.'],
      things: {}, trays: [line('줄 선 예약', [['1', 0.8], ['2', 1.6], ['3', 2.4], ['4', 3.2], ['나', 4]])],
      cards: [{ title: '다섯 번째 환자의 1초 (예)', cols: ['한 일', '걸린 시간'], lines: timeline([[['앞의 네 명을 기다림', '0.8초'], 3.2, '', 'bad'], [['내 예약을 처리함', '0.2초'], 4], [['모두', '1초'], 4.4, '느낀 시간', 'checking']]) }],
    },
    {
      kind: '개념', short: '들어오는 일', title: '받을 만큼만 받습니다',
      body: ['예약 앱이 빈 시간을 1초마다 새로 물어보고 있었습니다. 사람이 1초마다 화면을 다시 읽지는 않으니 10초마다 물어도 충분합니다. 이것만으로 요청이 <strong>10분의 1</strong>로 줄어듭니다.', '그래도 많으면 한 사람이 1분에 보낼 수 있는 수를 정해 두고, 넘으면 “잠시 뒤에 다시 해 주세요”라고 바로 답합니다. 이렇게 들어오는 양을 다루는 전술을 <strong>들어오는 일 조절</strong>(manage work requests)이라고 합니다.', '대가는 <strong>빈 시간이 최대 10초 늦게 보이고, 거절당하는 사람이 생기는 것</strong>입니다. 거절보다는 덜 묻게 하는 쪽을 먼저 씁니다.'],
      ...cast(row('minji', 'server')), packets: [0, 0.5, 1, 1.5].map((t) => ask('minji', 'server', t, '빈 시간?')).concat([ask('minji', 'server', 4, '빈 시간?'), answer('server', 'minji', 5.2, '10시')]), notes: [{ on: 'server', at: 2.7, until: 4.8, text: '10초마다 묻게' }],
      cards: [{ title: '환자 100명이 화면을 켜 두면 (예)', cols: ['묻는 간격', '1초에 오는 요청'], lines: timeline([[['1초마다', '100건'], 2.5, '', 'bad'], [['10초마다', '10건'], 5, '줄어듦']]) }],
    },
    {
      kind: '개념', short: '우선순위', title: '급한 일을 먼저 합니다',
      body: ['줄에 통계, 통계, 예약, 응급이 차례로 섰습니다. 온 순서대로 하면 응급 예약이 통계 뒤에서 기다립니다. 일마다 급한 정도를 정해 급한 것부터 하는 전술이 <strong>우선순위 매기기</strong>(prioritize events)입니다. 자원을 누구에게 언제 내줄지 정하는 <strong>일정 정하기</strong>(schedule resources)와 짝을 이룹니다. 온 순서대로, 급한 순서대로, 마감이 가까운 순서대로가 모두 일정 정하는 방법입니다.', '조심할 것은 급한 일이 계속 오면 <strong>통계가 영영 차례를 못 받는다</strong>는 점입니다. 오래 기다린 일의 순위를 조금씩 올려 막습니다. 모두가 “내 일이 급하다”고 하면 순위는 아무 뜻이 없습니다.'],
      things: {}, trays: [line('온 순서대로', [['통계', 1], ['통계', 2], ['예약', 3], ['응급', 4, 'bad']]), line('급한 순서대로', [['응급', 1], ['예약', 2], ['통계', 3], ['통계', 4]], -190)],
      cards: [{ title: '하나에 1초씩 걸린다면 (예)', cols: ['응급 예약이', '끝난 때'], lines: timeline([[['급한 순서대로', '1초'], 1], [['온 순서대로', '4초'], 4, '늦음', 'bad']]) }],
    },
    {
      kind: '개념', short: '부담 줄이기', title: '같은 일을 더 적은 걸음으로',
      body: ['예약 화면을 만들려고 예약 서버가 예약 DB에 세 번 묻고 있었습니다. 의사 이름, 빈 시간, 지난 예약을 따로따로입니다. 계산보다 <strong>오가는 시간</strong>이 더 걸렸습니다. 한 번에 묶어 물으면 두 번의 왕복이 사라집니다. 이렇게 곁가지 일을 덜어 내는 전술이 <strong>부담 줄이기</strong>(reduce computational overhead)입니다.', '찾는 방법 자체를 바꿀 수도 있습니다. 색인을 만들어 표를 처음부터 끝까지 읽지 않게 하는 것은 <strong>자원 쓰는 효율 높이기</strong>(increase efficiency)입니다.', '대가는 고치기 쉬움입니다. 묶을수록 <strong>질문이 복잡해지고</strong>, 중간 단계를 없앨수록 서로 직접 얽힙니다.'],
      ...STORE, packets: [...[0, 1, 2].flatMap((i) => [ask('server', 'db', i * 1.6, ['의사?', '빈 시간?', '지난 예약?'][i]), answer('db', 'server', i * 1.6 + 1)]), ask('server', 'db', 5.6, '셋 다?'), answer('db', 'server', 6.8, '셋 다')],
      cards: [{ title: '예약 화면 하나에 (예)', cols: ['묻는 법', '오간 횟수', '걸린 시간'], lines: timeline([[['따로따로', '3번', '60ms'], 5.2, '', 'bad'], [['한 번에', '1번', '25ms'], 7.8]]) }],
    },
    {
      kind: '개념', short: '시간 제한', title: '완벽한 답보다 제때 온 답',
      body: ['“내 일정에 가장 잘 맞는 시간”을 찾으려면 병원 수백 곳의 빈 시간을 다 견줘야 합니다. 다 보면 8초가 걸립니다. 그래서 <strong>1초까지만 찾고, 그때까지 찾은 것 가운데 가장 좋은 것</strong>을 보여 줍니다. 이것이 <strong>실행 시간 제한</strong>(bound execution times)입니다.', '대가는 정확도입니다. 그림에서는 꼭 맞는 9시 반을 보기 전에 시간이 끝났습니다. 추천이라면 괜찮지만 <strong>진료비 계산에는 쓸 수 없습니다</strong>. 덜 정확해도 되는 일에만 씁니다.'],
      things: {}, trays: [{ label: '찾아본 시간', at: [0, 0], lines: [{ cells: ['14시'], then: [{ at: 0.5, state: 'checking' }, { at: 1.1, state: 'passed' }] }, { cells: ['11시'], then: [{ at: 1.2, state: 'checking' }, { at: 1.8, state: 'passed' }] }, { cells: ['10시'], then: [{ at: 1.9, state: 'checking' }, { at: 3.2, state: 'new' }] }, { cells: ['9:30'] }, { cells: ['…'] }] }],
      cards: [{ title: '환자가 바란 때는 9시 반 (예)', cols: ['찾은 시간', '차이'], lines: [...timeline([[['14시', '4시간 반'], 0.8, '', 'passed'], [['11시', '1시간 반'], 1.5, '', 'passed']]), { cells: ['10시', '30분'], at: 2.2, state: 'checking', note: '지금까지 최고', then: [{ at: 3.2, state: 'new', note: '1초 됨, 이것으로' }] }] }],
    },
    {
      kind: '개념', short: '일손 늘리기', title: '더 센 서버, 아니면 더 많은 서버',
      body: ['줄일 만큼 줄였는데도 모자라면 일손을 늘립니다. 더 빠른 CPU나 더 큰 메모리로 바꾸는 것이 <strong>자원 늘리기</strong>(increase resources)입니다. 프로그램을 고치지 않아도 되지만 살 수 있는 가장 센 서버보다 더 세게는 못 합니다.', '같은 일을 하는 서버를 여러 대 두고 나눠 맡기는 것이 <strong>계산의 사본</strong>(multiple copies of computations)입니다. 앞에서 여분은 고장에 대비한 사본이었습니다. 이번에는 <strong>둘 다 서로 다른 예약을 처리</strong>합니다.', '서버만 늘려도 소용없을 때가 있습니다. 줄이 예약 DB 앞에 서 있다면, 서버를 늘릴수록 <strong>DB 앞의 줄만 길어집니다.</strong> 어디에 줄이 섰는지 먼저 봅니다.'],
      ...PAIR, packets: [0, 1, 2, 3].flatMap((i) => along(['customer', 'balancer', i % 2 ? 'server' : 'serverB'], i * 0.7, `예약 ${i + 1}`)),
      cards: [{ title: '누가 처리했나 (예)', cols: ['예약 서버 1', '예약 서버 2'], lines: timeline([[['예약 1', '예약 2'], 2.9], [['예약 3', '예약 4'], 4.3], [['1초에 5건', '1초에 5건'], 4.8, '모두 10건', 'checking']]) }],
    },
    {
      kind: '개념', short: '동시에 하기', title: '기다리는 동안 다른 일을 합니다',
      body: ['예약 하나를 마치려면 결제 회사, 병원 달력, 알림 서버에 각각 물어야 하고 하나에 0.3초씩 걸립니다. 차례로 하면 0.9초입니다. 그런데 예약 서버는 그 시간 대부분을 <strong>답을 기다리며 놀고</strong> 있습니다. 셋을 한꺼번에 보내면 0.3초 남짓이면 됩니다. 이것이 <strong>동시에 하기</strong>(introduce concurrency)입니다.', '서로 순서가 상관없는 일만 이렇게 할 수 있습니다. 결제가 실패했는데 “예약됐다”는 알림이 이미 나가면 곤란합니다. 그리고 두 일이 <strong>같은 빈자리를 동시에 고치면</strong> 결과가 꼬이므로 잠금이 필요하고, 잠금이 많아지면 다시 줄을 서게 됩니다.'],
      ...THREE, packets: ['serverC', 'svcB', 'gateway'].flatMap((id, i) => talk('server', id, i * 0.15, ['비었나?', '알림 준비', '결제 준비'][i], '됨')),
      cards: [{ title: '세 곳에 묻는 시간 (예)', cols: ['방법', '걸린 시간'], lines: timeline([[['차례로', '0.3 + 0.3 + 0.3초'], 0.3, '0.9초', 'passed'], [['한꺼번에', '가장 늦은 하나만큼'], 2.6, '0.3초']]) }],
    },
    {
      kind: '개념', short: '데이터 사본', title: '자주 보는 것은 가까이 둡니다',
      body: ['병원 소개와 진료 시간은 하루에 수만 번 읽지만 한 달에 한 번 바뀝니다. 그래서 예약 DB까지 가지 않고 예약 서버 가까이에 <strong>베껴 둡니다</strong>. 이런 사본을 두는 전술이 <strong>데이터의 사본</strong>(multiple copies of data)입니다. 자주 쓰는 것을 빠른 곳에 잠시 두는 것이 캐시이고, DB를 통째로 여러 벌 두는 것이 복제입니다.', '대가는 <strong>사본이 옛것일 수 있다</strong>는 점입니다. 병원이 오늘 휴진으로 바꿨는데 사본에는 “진료함”이 남아 있습니다. 그래서 잠깐 틀려도 되는 병원 소개에는 쓰고, 마지막 한 자리가 남은 빈 시간에는 쓰지 않거나 저장하기 직전에 원본을 다시 봅니다.'],
      ...NEAR, packets: [ask('server', 'cache', 0, '진료함?'), answer('cache', 'server', 1.2, '진료함'), ask('server', 'db', 3.2, '진료함?'), answer('db', 'server', 4.6, '휴진')], notes: [{ on: 'cache', at: 2.4, text: '아직 옛것', tone: 'bad' }],
      cards: [{ title: '어디서 읽을까 (예)', cols: ['', '캐시', '예약 DB'], lines: timeline([[['걸린 시간', '1ms', '20ms'], 2.2], [['오늘 진료', '진료함', '휴진'], 5.6, '서로 다름', 'bad']]) }],
    },
    {
      kind: '개념', short: '큐 크기', title: '줄이 끝없이 길어지지 않게',
      body: ['처리하는 것보다 빨리 들어오면 요청은 줄을 섭니다. 이 줄을 <strong>큐</strong>(queue)라고 합니다. 큐를 끝없이 늘리면 친절해 보이지만, 1분 뒤에 차례가 온 환자는 이미 앱을 껐습니다. 서버는 <strong>아무도 기다리지 않는 답</strong>을 만드느라 바쁩니다. 쌓인 줄이 메모리를 다 채우면 서버까지 멈춥니다.', '그래서 줄의 길이를 정해 둡니다. 이것이 <strong>큐 크기 제한</strong>(bound queue sizes)입니다. 넘치면 새로 온 요청을 바로 돌려보낼지, 덜 급한 것을 뺄지 정합니다.', '대가는 거절입니다. 버리면 안 되는 예약 취소 같은 일은 디스크에 적어 두고 나중에 처리합니다.'],
      ...cast(row('customer', 'queue', 'server'), { queue: '예약 큐' }), packets: [ask('customer', 'queue', 0, '예약 1'), ask('customer', 'queue', 0.6, '예약 2'), ask('customer', 'queue', 1.2, '예약 3'), answer('queue', 'customer', 2.4, '나중에'), ask('queue', 'server', 3.4, '예약 1')],
      cards: [{ title: '두 자리짜리 예약 큐 (예)', cols: ['온 요청', '기다릴 시간'], lines: timeline([[['예약 1', '0.2초'], 1, '받음'], [['예약 2', '0.4초'], 1.6, '받음'], [['예약 3', '자리 없음'], 2.2, '바로 거절', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '할 일을 줄이고, 일손을 잘 씁니다',
      body: ['<dl class="terms"><dt>자원 수요 조절</dt><dd>들어오는 일 조절, 우선순위, 부담 줄이기, 시간 제한</dd><dt>자원 관리</dt><dd>자원 늘리기, 동시에 하기, 계산과 데이터의 사본, 큐 크기 제한, 일정 정하기</dd><dt>성능의 대가</dt><dd>정확도, 최신 값, 거절, 복잡한 코드</dd></dl>', '먼저 <strong>어디서 기다리는지 재고</strong>, 싼 쪽인 할 일 줄이기부터 해 봅니다. 그런데 병원이 “문자 대신 앱 알림으로 바꿔 주세요”라고 하자 개발자가 한숨을 쉽니다. 다음은 고치기 쉬움입니다.'],
      ...CROWD, packets: [...along(['customer', 'server', 'db'], 0, '예약'), answer('db', 'server', 2.6, '됨'), answer('server', 'customer', 3.8, '됨')],
      cards: [{ title: '줄이 어디에 섰나', cols: ['기다리는 곳', '먼저 볼 전술'], lines: marked([[['요청이 너무 많음', '들어오는 일 조절'], 1], [['서버가 바쁨', '부담 줄이기, 사본'], 1.6], [['DB가 바쁨', '데이터의 사본'], 2.2], [['답을 기다리며 놂', '동시에 하기'], 2.8]]) }],
    },
  ],
};
