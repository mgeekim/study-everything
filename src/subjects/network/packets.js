import { answer, ask } from '../../story.js';
import { along, marked, still, timeline } from '../kit.js';
import { DIRECT, legend, NET, packet, VIA } from './kit.js';

const got = (n, at, state = 'new') => ({ cells: [n], at, state });
const TRAY = [-300, -330];

export const packets = {
  id: 'packets',
  title: '나눠 보내고 다시 맞추기',
  summary: '패킷과 라우팅, TCP의 연결과 순서와 재전송, UDP',
  legend: { ...legend, ask: '제어', answer: '확인' },
  steps: [
    {
      kind: '개념', short: '패킷', title: '큰 데이터는 잘게 나눕니다',
      body: ['책 표지 그림은 통째로 가지 않습니다. 보통 1,500바이트 안쪽의 작은 조각, <strong>패킷</strong>으로 나눠 보냅니다. 봉투에 적는 주소와 번호도 자리를 차지해, 그림은 한 조각에 1,460바이트쯤 담깁니다.', '이렇게 하면 한 사람의 큰 파일이 길을 오래 막지 않고, 하나를 잃어버려도 그 조각만 다시 보내면 됩니다.'],
      ...DIRECT, packets: [1, 2, 3].map((n, i) => packet('server', 'laptop', 0.3 + i * 0.5, `${n}번`)),
      trays: [{ label: '받은 조각', at: TRAY, lines: [1, 2, 3].map((n, i) => got(n, 1.3 + i * 0.5)) }],
      cards: [{ title: '4,000바이트 그림 (예)', cols: ['조각', '크기(바이트)'], lines: [['1번', '1,460'], ['2번', '1,460'], ['3번', '1,080']].map((c, i) => ({ cells: c, at: 1.3 + i * 0.5, state: 'new', note: '도착' })) }],
    },
    {
      kind: '개념', short: '라우팅', title: '길목마다 다음 길을 고릅니다',
      body: ['패킷은 <strong>라우터</strong>에서 라우터로 건너갑니다. 라우터는 받는 주소를 보고, “203.0.113으로 시작하면 서점 쪽”처럼 적힌 표에서 다음 길을 고릅니다.', '전체 길을 아는 곳은 없습니다. 한 길이 끊기면 표를 고쳐 다른 길로 보냅니다. 이렇게 길을 고르는 일이 라우팅입니다.'],
      things: { laptop: [0, 0], router: [0, -280], serverB: [-290, -280], server: [0, -570] }, links: [['laptop', 'router'], ['router', 'serverB'], ['router', 'server']], labels: { router: '라우터', serverB: '다른 네트워크', server: '서점' },
      packets: along(['laptop', 'router', 'server'], 0, '203…', 'write'),
      cards: [{ title: '라우터의 표 (예)', cols: ['받는 주소', '다음 길'], lines: marked([[['198.51.100.*', '다른 네트워크'], 1, '', 'passed'], [['203.0.113.*', '서점 쪽'], 1.1, '맞음']]) }],
    },
    {
      kind: '문제', short: '약속 없음', title: '도착한다는 약속이 없습니다',
      body: ['IP는 최선을 다해 보내 볼 뿐입니다. 길이 붐비면 라우터가 패킷을 <strong>버리기도</strong> 하고, 조각마다 지나는 길이 달라 도착하는 순서가 바뀌기도 합니다.', '받은 대로 이어 붙이면 그림이 깨집니다. 보낸 쪽은 잃어버린 줄도 모릅니다.'],
      ...DIRECT, packets: [packet('server', 'laptop', 0.3, '1번'), { ...packet('server', 'laptop', 0.8, '2번'), stop: 0.5 }, packet('server', 'laptop', 1.3, '3번')],
      trays: [{ label: '받은 조각', at: TRAY, lines: [got(1, 1.3), got(2, 1.9, 'lost'), got(3, 2.3)] }],
      cards: [{ title: '받은 조각', lines: [{ cells: ['1번'], at: 1.3, state: 'new', note: '도착' }, { cells: ['2번'], at: 1.9, state: 'lost', note: '사라짐' }, { cells: ['3번'], at: 2.3, state: 'new', note: '도착' }] }],
    },
    {
      kind: '해결', short: '연결 맺기', title: 'TCP는 먼저 세 번 인사합니다',
      body: ['<strong>TCP</strong>는 데이터를 보내기 전에 서로 듣고 있는지 확인합니다. “들려요?”, “들려요, 그쪽은요?”, “저도 들려요.” 이 세 번의 인사가 <strong>3-way handshake</strong>(세 번 악수)입니다.', '이때 조각에 붙일 순서 번호를 몇 번부터 셀지도 정합니다. 대신 데이터를 보내기 전에 한 번 오가는 시간이 듭니다.'],
      ...DIRECT, packets: [ask('laptop', 'server', 0, 'SYN'), answer('server', 'laptop', 1.3, 'SYN-ACK'), ask('laptop', 'server', 2.6, 'ACK')],
      cards: [{ title: '연결하는 순서', cols: ['', '뜻'], lines: timeline([[['SYN', '들려요?'], 1], [['SYN-ACK', '들려요, 그쪽은요?'], 2.3], [['ACK', '저도 들려요'], 3.6, '연결됨']]) }],
    },
    {
      kind: '해결', short: '다시 보내기', title: '확인이 없으면 다시 보냅니다',
      body: ['TCP는 조각마다 순서를 알 수 있게 번호를 붙이고, 받은 쪽은 어디까지 받았는지 <strong>확인(ACK)</strong>을 보냅니다.', '2번의 확인이 오지 않으면 보낸 쪽이 2번을 다시 보냅니다. 받은 쪽은 번호대로 맞춘 뒤에 앱에 넘깁니다. 앱에는 늘 빠짐없이, 순서대로 도착합니다.'],
      ...DIRECT, packets: [packet('server', 'laptop', 0.3, '1번'), { ...packet('server', 'laptop', 0.8, '2번'), stop: 0.5 }, packet('server', 'laptop', 1.3, '3번'), answer('laptop', 'server', 2.6, '1번까지'), packet('server', 'laptop', 3.9, '2번')],
      trays: [{ label: '받은 조각', at: TRAY, lines: [got(1, 1.3), { cells: [2], at: 1.9, state: 'lost', then: [{ at: 4.9, state: 'new' }] }, got(3, 2.3)] }],
      cards: [{ title: '받은 조각', lines: [{ cells: ['1번'], at: 1.3, state: 'new', note: '도착' }, { cells: ['2번'], at: 1.9, state: 'lost', note: '사라짐', then: [{ at: 4.9, state: 'new', note: '다시 받음' }] }, { cells: ['3번'], at: 2.3, state: 'new', note: '도착' }] }],
    },
    {
      kind: '개념', short: '속도 맞추기', title: '받을 수 있는 만큼만 보냅니다',
      body: ['조각 하나를 보낼 때마다 확인을 기다리면 느립니다. 그래서 여러 조각을 한꺼번에 보내되, 받는 쪽이 <strong>감당할 양</strong>을 넘기지 않습니다.', '길이 붐비는지도 살핍니다. 조금씩 늘려 보내다가 잃어버리는 조각이 생기면 줄입니다. 받는 쪽의 형편에 맞추는 것이 <strong>흐름 제어</strong>, 길의 형편에 맞추는 것이 <strong>혼잡 제어</strong>입니다.'],
      ...DIRECT, packets: [packet('server', 'laptop', 0), answer('laptop', 'server', 1.2, 'ACK'), ...[0, 1].map((i) => packet('server', 'laptop', 2.4 + i * 0.25)), answer('laptop', 'server', 3.9, 'ACK'), ...[0, 1, 2, 3].map((i) => packet('server', 'laptop', 5.1 + i * 0.25))],
      cards: [{ title: '한 번에 보내는 양 (예)', cols: ['차례', '조각'], lines: timeline([[['첫 번째', '1개'], 1], [['두 번째', '2개'], 3.65], [['세 번째', '4개'], 6.85, '늘어남']]) }],
    },
    {
      kind: '개념', short: 'UDP', title: '늦느니 버리는 편이 나을 때',
      body: ['화상 통화에서는 1초 전 화면을 다시 받아도 쓸모가 없습니다. <strong>UDP</strong>는 인사도 확인도 없이 보내기만 해서 기다림이 없습니다.', '잃어버린 조각은 앱이 알아서 건너뜁니다. DNS 질문처럼 짧은 대화나 게임, 통화에 많이 씁니다.'],
      ...DIRECT, packets: [0, 1, 2, 3].map((i) => (i === 1 ? { ...packet('server', 'laptop', 0.3 + i * 0.5), stop: 0.5 } : packet('server', 'laptop', 0.3 + i * 0.5))),
      labels: { server: '친구' }, notes: [{ on: 'laptop', at: 1.9, text: '2번은 건너뜀' }],
      cards: [{ title: 'TCP와 UDP', cols: ['', 'TCP', 'UDP'], lines: still(['연결', '먼저 맺음', '없음'], ['순서와 재전송', '맡아 줌', '없음'], ['어울리는 곳', '웹, 파일', '통화, 게임']) }],
    },
    {
      kind: '요약', short: '정리', title: '불안한 길 위의 믿을 만한 대화',
      body: ['<dl class="terms"><dt>패킷</dt><dd>잘게 나눈 데이터 조각</dd><dt>라우팅</dt><dd>길목마다 다음 길을 고르는 일</dd><dt>TCP</dt><dd>연결을 맺고, 빠짐없이 순서대로 전합니다</dd><dt>UDP</dt><dd>확인 없이 바로 보냅니다</dd></dl>', '이제 글을 빠짐없이 전할 수 있습니다. 다음에는 그 글에 무엇을 적는지 봅니다.'],
      ...VIA, packets: [...along(NET, 0, '1번', 'write'), ...along(NET, 0.5, '2번', 'write'), answer('server', 'router', 3, 'ACK'), answer('router', 'laptop', 4.2, 'ACK')],
    },
  ],
};
