import { answer, ask } from '../../story.js';
import { along, marked, row, stack, still, timeline } from '../kit.js';
import { cast, data, legend, PAIR } from './kit.js';

const TALK = cast({ things: { registry: [0, 0], junho: [-290, 0], laptop: [0, -290], minji: [0, 290] }, links: [['junho', 'registry'], ['laptop', 'registry'], ['minji', 'registry']] }, { registry: '평가하는 자리', laptop: '설계자' });

export const choose = {
  id: 'choose',
  title: '저울질하고 결정 남기기',
  summary: '부딪치는 전술, 민감점과 절충점, 유틸리티 트리, ATAM, 전술 질문지, 결정 기록',
  legend,
  steps: [
    {
      kind: '문제', short: '부딪칠 때', title: '지키려고 했더니 느려졌습니다',
      body: ['진료 기록을 칸마다 하나씩 암호화했습니다. 디스크를 도둑맞아도 안전합니다. 그런데 의사가 환자의 10년 치 기록을 열자 수천 칸을 하나씩 푸느라 14초가 걸렸습니다. “의사는 10초 안에 기록을 본다”는 목표를 어겼습니다.', '보안 전술이 성능의 응답을 나쁘게 만든 것입니다. 둘 다 틀린 결정이 아닙니다. 다만 <strong>둘을 함께 놓고 정하지 않았을 뿐입니다</strong>. 이렇게 하나를 좋게 하면 다른 하나가 나빠지는 것을 <strong>절충</strong>(tradeoff)이라고 합니다.'],
      ...cast(row('junho', 'server', 'db'), { db: '진료 기록' }), packets: [ask('junho', 'server', 0, '10년 치'), ask('server', 'db', 1.2, '10년 치'), answer('db', 'server', 2.4, '암호 글'), answer('server', 'junho', 5.8, '기록')], notes: [{ on: 'server', at: 3.5, until: 5.7, text: '하나씩 푸는 중' }],
      cards: [{ title: '칸마다 암호화한 뒤 (예)', cols: ['시나리오', '목표', '잰 값'], lines: timeline([[['훔친 디스크', '못 읽음', '못 읽음'], 2.4, '지킴'], [['기록 보기', '10초', '14초'], 6.8, '어김', 'bad']]) }],
    },
    {
      kind: '개념', short: '사본과 일치', title: '나누어 두면 서로 달라집니다',
      body: ['빨리 읽으려고 예약 DB의 사본을 두었습니다. 환자가 10시를 예약하면 원본에 먼저 적히고, 사본에는 조금 뒤에 옮겨집니다. 그 사이에 다른 환자가 사본에서 10시를 보면 “비었음”입니다. 사본마다 같은 답을 하는 성질을 <strong>일관성</strong>(consistency)이라고 합니다.', '사본에 다 적힐 때까지 기다렸다가 “예약됐어요”라고 하면 늘 같지만 느려지고, 사본이 멈추면 예약도 못 합니다. 정답은 <strong>일마다 다릅니다</strong>. 병원 소개는 조금 늦게 바뀌어도 되고, 마지막 한 자리는 원본에서 확인해야 합니다.'],
      ...cast({ things: { minji: [0, 0], db: [0, -290], docs: [-300, -290], browser: [-300, 0] }, links: [['minji', 'db'], ['db', 'docs'], ['browser', 'docs']] }, { db: '원본', docs: '사본', browser: '다른 환자' }), packets: [ask('minji', 'db', 0, '10시 예약'), ask('browser', 'docs', 1.2, '10시?'), answer('docs', 'browser', 2.4, '비었음'), data('db', 'docs', 3.8, '10시 참')],
      cards: [{ title: '10시 자리', cols: ['어디', '적힌 것'], lines: [{ cells: ['원본', '비었음'], then: [{ at: 1, state: 'new', cells: ['원본', '찼음'] }] }, { cells: ['사본', '비었음'], then: [{ at: 1.2, state: 'bad', note: '옛것' }, { at: 4.8, state: 'new', cells: ['사본', '찼음'], note: '같아짐' }] }] }],
    },
    {
      kind: '개념', short: '민감점', title: '조금만 돌려도 크게 바뀌는 손잡이',
      body: ['하트비트 간격은 “멈춘 서버를 얼마 만에 알아채나”를 크게 좌우합니다. 두 번 연달아 안 오면 멈췄다고 보기로 했다면, 간격이 5초일 때는 10초 안팎, 30초일 때는 1분 안팎이 걸립니다. 이렇게 <strong>어떤 품질의 응답이 거기에 크게 달려 있는 결정</strong>을 <strong>민감점</strong>(sensitivity point)이라고 합니다.', '민감점에는 “함부로 바꾸지 마시오”라는 표시를 붙입니다. 통신을 아끼려고 누군가 간격을 30초로 늘리면 가용성 목표가 조용히 깨지기 때문입니다. 반대로 <strong>바꿔도 별 차이 없는 값</strong>을 두고 오래 다툴 필요는 없습니다.'],
      ...cast(row('controller', 'server')), legend: { write: '살아 있다는 신호' }, packets: [data('server', 'controller', 0, '박동'), data('server', 'controller', 1.2, '박동')], off: { server: 2.3 }, notes: [{ on: 'controller', at: 3.6, text: '간격이 정한다' }],
      cards: [{ title: '두 번 안 오면 멈춤으로 (예)', cols: ['간격', '알아채기까지'], lines: timeline([[['1초', '약 2초'], 2.8], [['5초', '약 10초'], 3.3], [['30초', '약 1분'], 3.8, '목표를 어김', 'bad']]) }],
    },
    {
      kind: '개념', short: '절충점', title: '여러 품질이 함께 걸린 손잡이',
      body: ['암호화를 얼마나 촘촘히 할지는 보안의 민감점이면서 성능의 민감점이기도 합니다. 이렇게 <strong>둘 이상의 품질이 함께 달려 있는 결정</strong>을 <strong>절충점</strong>(tradeoff point)이라고 합니다. 한쪽만 보고 돌리면 다른 쪽이 나빠지므로 가장 조심할 곳입니다.', '절충점을 찾으면 <strong>가운데 자리</strong>를 재 볼 수 있습니다. 칸마다 하는 대신 환자 한 명의 기록을 한 덩어리로 암호화하니 훔친 디스크는 여전히 못 읽고, 의사는 3초 만에 봅니다. 대신 한 칸만 고쳐도 덩어리를 다시 암호화해야 합니다. 드물게 고치는 진료 기록에는 괜찮은 값입니다.'],
      things: {}, trays: [{ label: '암호화하는 단위', at: [0, 0], lines: [{ cells: ['안 함'], then: [{ at: 0.6, state: 'bad' }] }, { cells: ['환자'], then: [{ at: 2.6, state: 'new' }] }, { cells: ['칸'], then: [{ at: 1.6, state: 'bad' }] }] }],
      cards: [{ title: '한 손잡이, 두 품질 (예)', cols: ['단위', '훔친 디스크', '기록 보기'], lines: marked([[['안 함', '읽힘', '2초'], 0.6, '보안을 어김', 'bad'], [['환자마다', '못 읽음', '3초'], 2.6, '둘 다 지킴'], [['칸마다', '못 읽음', '14초'], 1.6, '성능을 어김', 'bad']]) }],
    },
    {
      kind: '개념', short: '무엇이 먼저', title: '중요하고 어려운 것부터 봅니다',
      body: ['시나리오가 쉰 개면 다 따질 수 없습니다. 그래서 품질마다 시나리오를 가지처럼 적고, 하나하나에 점수 둘을 매깁니다. <strong>병원에 얼마나 중요한가</strong>와 <strong>이루기 얼마나 어려운가</strong>를 상, 중, 하로 적습니다. 이 그림을 <strong>유틸리티 트리</strong>(utility tree)라고 합니다.', '먼저 볼 것은 <strong>둘 다 “상”</strong>인 시나리오입니다. 중요하지만 쉬운 것은 그냥 하면 되고, 어렵지만 중요하지 않은 것은 미루거나 버립니다. 중요도는 개발자가 혼자 정하지 않고 병원과 환자의 사정을 아는 사람이 정합니다.'],
      things: {}, trays: [{ label: '시나리오', at: [0, 0], lines: [['몰림', 'new'], ['훔침', 'new'], ['멈춤', 'passed'], ['색깔', 'passed']].map(([n, state], i) => ({ cells: [n], then: [{ at: 0.6 + i * 0.7, state: 'checking' }, { at: 1.2 + i * 0.7, state }] })) }],
      cards: [{ title: '점수 매기기 (예)', cols: ['시나리오', '중요', '어려움'], lines: marked([[['월요일 아침 2초 안에', '상', '상'], 1.2, '먼저'], [['훔친 디스크 못 읽게', '상', '상'], 1.9, '먼저'], [['서버 한 대 멈춤', '상', '하'], 2.6, '그냥 하기', 'passed'], [['화면 색을 바로 바꿈', '하', '중'], 3.3, '미룸', 'passed']]) }],
    },
    {
      kind: '개념', short: 'ATAM', title: '함께 앉아 결정을 따져 봅니다',
      body: ['설계자 혼자서는 자기 설계의 빈틈을 보기 어렵습니다. <strong>ATAM</strong>(Architecture Tradeoff Analysis Method)은 카네기멜런 대학의 SEI가 만든 평가 방법입니다. 설계자, 서비스를 쓰거나 책임지는 사람들, 평가를 이끄는 사람이 모입니다. 유틸리티 트리로 중요한 시나리오를 고른 뒤, <strong>“이 결정이 그 장면에서 어떻게 되나요?”</strong>를 하나씩 따집니다.', '나오는 것은 점수가 아니라 목록입니다. 문제가 될 수 있는 결정(위험), 따져 보니 괜찮은 결정(비위험), 민감점, 절충점입니다.', '제대로 하면 사나흘이 걸립니다. 작은 서비스라면 <strong>한나절로 줄여</strong> 해도 됩니다. 코드를 다 짜기 전에 합니다.'],
      ...TALK, packets: [ask('minji', 'registry', 0, '금방 되나요?'), ask('junho', 'registry', 1, '기록은요?'), data('laptop', 'registry', 2.2, '설계 그림')], notes: [{ on: 'registry', at: 3.5, text: '하나씩 따짐' }],
      cards: [{ title: '모임이 끝나고 남은 것 (예)', cols: ['종류', '내용'], lines: timeline([[['위험', '감시자가 하나뿐임'], 3.8, '', 'bad'], [['비위험', '서버 둘이면 몰려도 됨'], 4.3], [['민감점', '하트비트 간격'], 4.8, '', 'checking'], [['절충점', '암호화하는 단위'], 5.3, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '전술 질문지', title: '목록을 질문으로 바꿔 훑습니다',
      body: ['전술 목록은 그대로 점검표가 됩니다. “하트비트를 쓰나요?”, “어디에서 쓰나요?”, “그 결정에 어떤 위험이 있나요?”, “왜 그렇게 했나요?”를 전술마다 묻습니다. 이것이 <strong>전술 질문지</strong>(tactics-based questionnaire)입니다. 혼자서도 한두 시간이면 <strong>생각조차 안 해 본 곳</strong>을 찾을 수 있습니다.', '“아니요”가 많다고 나쁜 설계는 아닙니다. 투표를 안 쓰는 것은 예약 서비스에 필요 없기 때문입니다. 찾으려는 것은 “안 씀”이 아니라 <strong>“왜 안 쓰는지 아무도 모름”</strong>입니다.'],
      things: {}, trays: [stack('가용성 질문지', [0, 0], ['하트비트', '여분', '투표', '섀도'].map((n, i) => ({ cells: [n], at: 0.4 + i * 0.8, state: i === 3 ? 'bad' : i === 2 ? 'passed' : 'new' })))],
      cards: [{ title: '가용성 질문지 (예)', cols: ['전술', '쓰나', '까닭'], lines: timeline([[['하트비트', '네', '빨리 알아채려고'], 0.4], [['여분', '네', '웜, 1분이면 됨'], 1.2], [['투표', '아니요', '틀려도 고칠 수 있음'], 2, '괜찮음', 'passed'], [['섀도', '아니요', '모름'], 2.8, '따져 볼 것', 'bad']]) }],
    },
    {
      kind: '해결', short: '결정 기록', title: '왜 그랬는지를 남깁니다',
      body: ['1년 뒤 새로 온 개발자가 묻습니다. “왜 환자마다 암호화했어요? 칸마다가 더 안전한데요.” 아는 사람이 떠났다면 같은 실수를 되풀이합니다. 그래서 결정마다 짧은 글을 남깁니다. <strong>어떤 상황에서, 무엇을 골랐고, 무엇을 버렸고, 대가가 무엇인지</strong>를 적습니다. 이런 글을 흔히 결정 기록(ADR, Architecture Decision Record)이라고 합니다.', '“언제 다시 볼지”도 적어 둡니다. 결정이 틀려서가 아니라 <strong>상황이 바뀌면</strong> 답도 바뀌기 때문입니다. 모든 결정을 적으면 아무도 안 읽으니, 되돌리기 어려운 결정과 절충점만 적습니다.'],
      ...cast(row('laptop', 'file'), { laptop: '개발자', file: '결정 기록' }), packets: [data('laptop', 'file', 0, '7번 결정'), ask('laptop', 'file', 2.8, '왜 이렇게?'), answer('file', 'laptop', 4, '까닭과 대가')], notes: [{ on: 'file', at: 1.4, until: 3.4, text: '1년 뒤' }],
      code: '7번. 환자마다 암호화한다\n상황: 훔친 디스크를 못 읽어야 하고\n      기록은 10초 안에 보여야 한다\n버린 것: 칸마다 암호화 (14초)\n대가: 한 칸만 고쳐도 통째로 다시 함\n다시 볼 때: 하루 수정이 만 건을 넘으면',
    },
    {
      kind: '요약', short: '정리', title: '좋은 구조는 이유를 말할 수 있습니다',
      body: ['<dl class="terms"><dt>민감점</dt><dd>한 품질의 응답이 크게 달려 있는 결정</dd><dt>절충점</dt><dd>둘 이상의 품질이 함께 달려 있는 결정</dd><dt>ATAM</dt><dd>여럿이 모여 중요한 장면으로 결정을 따져 보는 방법</dd><dt>전술 질문지, 결정 기록</dt><dd>빠뜨린 것을 찾고, 고른 까닭을 남김</dd></dl>', '처음의 “빨라야 한다”로 돌아가 봅시다. 이제는 <strong>어떤 장면에서, 얼마나, 무엇을 치르고</strong>라고 되물을 수 있습니다. 지금 만드는 것에서 가장 중요한 장면 하나를 여섯 부분으로 적어 보세요.'],
      ...PAIR, packets: [...along(['customer', 'balancer', 'serverB'], 0, '예약 1'), ...along(['customer', 'balancer', 'server'], 0.7, '예약 2')], notes: [{ on: 'balancer', at: 3.2, text: '95%가 2초 안' }],
      cards: [{ title: '결정하기 전에 묻기', lines: still('어떤 장면의 무엇을 재나?', '전술을 안 쓰면 정말 안 되나?', '무엇을 치르나?', '어느 품질이 함께 움직이나?', '까닭을 적어 두었나?') }],
    },
  ],
};
