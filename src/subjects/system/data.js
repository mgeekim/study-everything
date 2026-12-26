import { answer, ask } from '../../story.js';
import { marked, still, timeline } from '../kit.js';
import { copy, legend, SPLIT } from './kit.js';

const COPIES = { ...SPLIT, links: [...SPLIT.links, ['docs', 'db']], labels: { db: '원본', docs: '복제본' } };
const SHARDS = { ...SPLIT, labels: { docs: '샤드 A', db: '샤드 B' } };

export const data = {
  id: 'data',
  title: '데이터 나누기',
  summary: '읽기 복제본, 샤딩, 키 고르기, 쏠림, 일관성과 CAP',
  legend,
  steps: [
    {
      kind: '개념', short: '읽기 복제본', title: '읽기는 복사본이 나눠 맡습니다',
      body: ['서점에서는 책을 보는 일이 사는 일보다 훨씬 많습니다. 데이터를 바꾸는 쓰기는 <strong>원본</strong> DB에만 합니다. 원본은 바뀐 내용을 똑같은 복사본인 <strong>복제본</strong>에 보내고, 데이터를 찾아보는 읽기는 복제본이 나눠 맡습니다.', '복제본을 늘릴수록 읽기를 더 많이 받습니다. 원본이 멈추면 복제본 하나를 원본으로 올릴 수도 있습니다.'],
      ...COPIES, packets: [copy('app', 'db', 0, '주문'), copy('db', 'docs', 1.3, '변경'), ask('app', 'docs', 2.6, '책 목록?'), answer('docs', 'app', 3.8, '목록')],
      cards: [{ title: '누가 맡나', cols: ['일', '어디서'], lines: timeline([[['쓰기', '원본'], 1], [['읽기', '복제본'], 3.6]]) }],
    },
    {
      kind: '문제', short: '늦은 복사', title: '방금 한 주문이 보이지 않습니다',
      body: ['변경이 복제본에 닿기까지 시간이 조금 걸립니다. 그 사이에 복제본을 읽으면 <strong>방금 한 주문이 없습니다</strong>. 이것이 복제 지연입니다.', '그래서 손님이 방금 자기가 바꾼 것을 볼 때는 원본에서 읽게 하기도 합니다. 다른 사람이 쓴 후기가 1초 늦게 보이는 것은 대개 괜찮습니다.'],
      ...COPIES, packets: [copy('app', 'db', 0, '주문'), ask('app', 'docs', 1.2, '내 주문?'), answer('docs', 'app', 2.4, '없음'), copy('db', 'docs', 3.6, '변경')],
      cards: [{ title: '민지의 주문', cols: ['어디', '있나'], lines: [{ cells: ['원본', '없음'], then: [{ at: 1, state: 'new', cells: ['원본', '있음'], note: '바로' }] }, { cells: ['복제본', '없음'], then: [{ at: 2.4, state: 'bad', note: '아직' }, { at: 4.6, state: 'checking', cells: ['복제본', '있음'], note: '늦게 도착' }] }] }],
    },
    {
      kind: '개념', short: '샤딩', title: '데이터를 쪼개 여러 DB에 둡니다',
      body: ['복제본은 모두 같은 내용이라, 몇 대를 두어도 저마다 모든 쓰기를 받아 적고 모든 데이터를 담아야 합니다. 그래서 데이터를 <strong>쪼개서</strong> 여러 DB에 나눠 담습니다. 이것이 <strong>샤딩</strong>이고, 나눠 담은 DB 하나하나가 샤드입니다.', '손님 번호가 짝수면 A, 홀수면 샤드 B로 보내는 식입니다. DB마다 쓰기와 용량을 절반씩 맡습니다.'],
      ...SHARDS, packets: [copy('app', 'docs', 0, '2번 손님'), copy('app', 'db', 0.6, '3번 손님'), copy('app', 'docs', 1.2, '4번 손님'), copy('app', 'db', 1.8, '5번 손님')],
      cards: [{ title: '손님 번호로 나누기', cols: ['손님', '샤드'], lines: timeline([[['2', 'A'], 1], [['3', 'B'], 1.6], [['4', 'A'], 2.2], [['5', 'B'], 2.8]]) }],
    },
    {
      kind: '개념', short: '나누는 기준', title: '무엇으로 나눌지가 가장 중요합니다',
      body: ['나누는 기준이 <strong>샤드 키</strong>입니다. 손님 번호로 나누면 한 손님의 주문이 한 샤드에 모이므로, “내 주문 보기”는 샤드 하나에만 물으면 됩니다.', '날짜로 나누면 오늘 주문이 모두 한 샤드에 쌓입니다. 데이터가 고르게 퍼지고, 자주 찾는 것을 샤드 하나에서 찾을 수 있는 키를 고릅니다. 나중에 키를 바꾸려면 데이터를 다시 나눠 옮겨야 해서 매우 어렵습니다.'],
      ...SHARDS, packets: [ask('app', 'docs', 0, '내 주문?'), answer('docs', 'app', 1.3, '주문')],
      cards: [{ title: '무엇으로 나눌까', cols: ['샤드 키', '퍼진 모양', '내 주문 보기'], lines: marked([[['손님 번호', '대체로 고름', '샤드 하나'], 2.3, '알맞음'], [['날짜', '한쪽에 쏠림', '모든 샤드'], 2.8, '', 'passed']]) }],
    },
    {
      kind: '문제', short: '쏠림', title: '한 샤드만 바쁩니다',
      body: ['이번에는 책 번호로 나눴습니다. 유명한 작가의 3번 책에 주문이 몰리면, 그 책이 있는 샤드 B만 바빠집니다. 이런 곳을 <strong>핫스팟</strong>이라고 합니다. 다른 샤드가 놀고 있어도 도울 수 없습니다.', '이럴 때는 몰리는 책의 주문만 여러 샤드로 더 잘게 나누거나, 앞에 캐시를 두어 책을 보는 요청을 덜어 줍니다.'],
      ...SHARDS, packets: [...[0, 1, 2, 3, 4].map((i) => ask('app', 'db', 0.2 + i * 0.35, '3번 책')), ask('app', 'docs', 1, '2번 책')], notes: [{ on: 'db', at: 2.7, text: '여기만 바쁨', tone: 'bad' }],
      cards: [{ title: '받은 주문 (예)', cols: ['샤드', '1초에'], lines: marked([[['A', '20건'], 2, '한가함', 'passed'], [['B', '900건'], 2.7, '핫스팟', 'bad']]) }],
    },
    {
      kind: '개념', short: '잃는 것', title: '나누면 한 번에 찾기가 어려워집니다',
      body: ['“이번 달에 가장 많이 산 손님”을 알려면 <strong>모든 샤드에 묻고</strong> 앱에서 합쳐야 합니다. 여러 샤드의 표를 이어서 보는 일(조인)과 여러 샤드를 한꺼번에 바꾸는 일(트랜잭션)도 어렵거나 느립니다.', '그래서 샤딩은 마지막에 씁니다. 책의 찾아보기처럼 빨리 찾게 해 주는 인덱스, 더 큰 서버, 캐시, 복제본으로 해결되는지 먼저 봅니다.'],
      ...SHARDS, packets: [ask('app', 'docs', 0, '가장 많이?'), ask('app', 'db', 0, '가장 많이?'), answer('docs', 'app', 1.4, '민지 7권'), answer('db', 'app', 1.8, '준호 9권')], notes: [{ on: 'app', at: 2.9, text: '1등은 준호' }],
      cards: [{ title: '해 볼 차례', cols: ['차례', '방법'], lines: still(['1', '인덱스와 SQL 고치기'], ['2', '더 큰 서버'], ['3', '캐시'], ['4', '읽기 복제본'], ['5', '샤딩']) }],
    },
    {
      kind: '개념', short: '일관성', title: '모두 똑같이, 아니면 곧 똑같이',
      body: ['어디서 읽어도 늘 최신 값이면 <strong>강한 일관성</strong>입니다. 잠깐 달라도 시간이 지나면 같아지는 것은 <strong>최종 일관성</strong>입니다.', '늘 최신 값으로 맞추려면 DB끼리 잘 받았는지 확인하고 나서 답해야 해 느려집니다. 재고와 결제는 강한 일관성, 좋아요 수는 최종 일관성처럼 <strong>값마다</strong> 고릅니다.'],
      ...COPIES, packets: [ask('app', 'db', 0, '저장'), copy('db', 'docs', 1.2, '변경'), answer('docs', 'db', 2.4, '받음'), answer('db', 'app', 3.6, '모두 저장')],
      cards: [{ title: '어느 쪽이 어울리나', cols: ['값', '일관성'], lines: timeline([[['재고, 결제', '강한 일관성'], 2.4], [['좋아요 수', '최종 일관성'], 2.9, '', 'checking'], [['검색 결과', '최종 일관성'], 3.4, '', 'checking']]) }],
    },
    {
      kind: '개념', short: 'CAP', title: '연결이 끊기면 하나를 고릅니다',
      body: ['두 DB 사이의 연결이 끊겼습니다. 이때 요청이 오면 둘 중 하나입니다. 틀릴 수 있으니 <strong>답하지 않거나</strong>(일관성), 옛 값일 수 있어도 <strong>답하거나</strong>(가용성).', '연결이 끊긴 동안에는 둘을 함께 지킬 수 없다는 것이 <strong>CAP 정리</strong>입니다. 연결이 끊기는 일은 피할 수 없으니, 그때 무엇을 지킬지 미리 정해 둡니다.'],
      ...COPIES, packets: [{ ...copy('db', 'docs', 0.2, '변경'), stop: 0.5 }, ask('app', 'docs', 1.6, '값?')], notes: [{ on: 'db', at: 0.9, text: '연결 끊김', tone: 'bad' }, { on: 'docs', at: 2.7, text: '답해도 될까?' }],
      cards: [{ title: '끊겼을 때의 선택', cols: ['지키는 것', '하는 일', '어울리는 곳'], lines: timeline([[['일관성', '답하지 않음', '송금'], 3], [['가용성', '옛 값으로 답함', '글 목록'], 3.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '복제는 읽기를, 샤딩은 쓰기를 나눕니다',
      body: ['<dl class="terms"><dt>복제본</dt><dd>같은 내용을 두어 읽기를 나눕니다</dd><dt>샤딩</dt><dd>쪼개어 쓰기와 용량을 나눕니다</dd><dt>샤드 키</dt><dd>데이터를 어느 샤드에 둘지 정하는 기준</dd><dt>최종 일관성</dt><dd>잠깐 다르지만 곧 같아집니다</dd></dl>', '모든 일을 손님이 기다리는 동안 끝내야 할까요? 다음에는 나중에 해도 되는 일을 떼어 냅니다.'],
      ...SHARDS, packets: [copy('app', 'docs', 0, '2번 손님'), copy('app', 'db', 0.6, '3번 손님')],
    },
  ],
};
