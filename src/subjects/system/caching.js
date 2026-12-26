import { answer, ask } from '../../story.js';
import { marked, timeline } from '../kit.js';
import { ASIDE, copy, legend } from './kit.js';

const MISS = [ask('app', 'cache', 0, '3번 책?'), answer('cache', 'app', 1.2, '없음'), ask('app', 'db', 2.4, '3번 책?'), answer('db', 'app', 3.6, '책'), copy('app', 'cache', 4.8, '담기')];
const KEYS = ['1번 책', '2번 책', '3번 책', '4번 책'];

export const caching = {
  id: 'caching',
  title: '가까이 두고 다시 쓰기',
  summary: '캐시 어사이드, 적중률, 만료와 무효화, 내보내기, 몰림',
  legend,
  steps: [
    {
      kind: '문제', short: '같은 질문', title: '똑같은 것을 천 번 묻습니다',
      body: ['인기 있는 3번 책을 천 명이 봅니다. 앱은 DB에 묻는 말인 SQL을 똑같이 천 번 보내고, DB는 <strong>같은 답을 천 번</strong> 찾습니다.', '책 정보는 하루에 한 번 바뀔까 말까 합니다. 방금 찾은 답을 옆에 적어 두면 어떨까요?'],
      things: { app: [0, 0], db: [0, -290] }, links: [['app', 'db']], packets: [0, 1, 2].flatMap((i) => [ask('app', 'db', i * 0.5, '3번 책?'), answer('db', 'app', 1.3 + i * 0.5)]),
      cards: [{ title: 'DB가 한 일', lines: timeline([['3번 책 찾기', 1, '첫 번째', ''], ['3번 책 찾기', 1.5, '또', 'bad'], ['3번 책 찾기', 2, '또', 'bad']]) }],
    },
    {
      kind: '해결', short: '캐시', title: '없으면 찾아서 담아 둡니다',
      body: ['<strong>캐시</strong>는 자주 쓰는 답을 메모리에 두는 저장소입니다. 앱은 캐시를 먼저 보고, 없으면 DB에서 찾아 <strong>캐시에 담아</strong> 둡니다. 3번 책은 <code>book:3</code>처럼 이름을 붙여 담고, 다음에 그 이름으로 찾습니다.', '이렇게 앱이 옆의 캐시를 직접 챙기는 방법이 <strong>캐시 어사이드</strong>입니다. 캐시로는 값을 메모리에 두어 빨리 꺼내는 Redis를 많이 씁니다.'],
      ...ASIDE, packets: MISS,
      cards: [{ title: '캐시', cols: ['이름', '값'], lines: [{ cells: ['book:3', '별을 읽는 법'], at: 5.8, state: 'new', note: '담음' }] }],
    },
    {
      kind: '개념', short: '적중률', title: '얼마나 자주 캐시에서 찾았나',
      body: ['캐시에 있으면 <strong>적중</strong>(hit), 없으면 <strong>실패</strong>(miss)입니다. 캐시에서 찾은 비율이 적중률입니다. 열 번 중 아홉 번 적중하면(적중률 90%) DB로 가는 요청이 10분의 1로 줄어듭니다.', '사람마다 다르고 금방 바뀌는 값은 적중이 적습니다. 많이 읽고 드물게 바뀌는 것부터 담습니다.'],
      ...ASIDE, packets: [0, 1, 2].flatMap((i) => [ask('app', 'cache', i * 0.6, ['인기 책', '인기 책', '덜 찾는 책'][i]), answer('cache', 'app', 1.3 + i * 0.6)]).concat([ask('app', 'db', 3.8, '덜 찾는 책')]),
      cards: [{ title: '세 번의 요청', cols: ['요청', '결과'], lines: timeline([[['1. 인기 책', '적중'], 2.3, '빠름'], [['2. 인기 책', '적중'], 2.9, '빠름'], [['3. 덜 찾는 책', '실패'], 3.5, 'DB로', 'checking']]) }],
    },
    {
      kind: '문제', short: '옛날 값', title: '원본이 바뀌면 캐시는 거짓말을 합니다',
      body: ['가격을 바꿨는데 손님에게는 옛날 가격이 보입니다. 캐시는 <strong>복사본</strong>이라서 원본이 바뀐 줄 모릅니다.', '빠르게 하려고 복사본을 두면 따라오는 문제입니다. 옛날 값이 얼마 동안 보여도 괜찮은지를 먼저 정해야 합니다.'],
      ...ASIDE, packets: [copy('app', 'db', 0, '15000원'), ask('app', 'cache', 1.8, '가격?'), answer('cache', 'app', 3, '12000원')],
      cards: [{ title: '3번 책의 가격', cols: ['어디', '가격'], lines: [{ cells: ['데이터베이스', '12000원'], then: [{ at: 1, state: 'new', cells: ['데이터베이스', '15000원'], note: '바뀜' }] }, { cells: ['캐시', '12000원'], then: [{ at: 3, state: 'bad', note: '옛날 값' }] }] }],
    },
    {
      kind: '해결', short: '만료와 지우기', title: '시간이 지나면 버리고, 바뀌면 지웁니다',
      body: ['담을 때 <strong>만료 시간</strong>(TTL)을 정합니다. 60초로 하면 옛날 값이 남아 있어도 1분쯤 뒤에는 버려지고 새 값으로 바뀝니다.', '더 빨리 맞추려면 DB를 바꾼 뒤 캐시의 값을 <strong>지웁니다</strong>(무효화). 그러면 다음 요청 때 앱이 DB에서 새 값을 찾아 담습니다. 값을 읽는 일과 바꾸는 일이 거의 동시에 일어나면 옛날 값이 다시 담길 수 있어, 지우더라도 만료 시간을 함께 둡니다.'],
      ...ASIDE, packets: [copy('app', 'db', 0, '15000원'), ask('app', 'cache', 1.1, '지우기'), ask('app', 'cache', 2.4, '가격?'), answer('cache', 'app', 3.4, '없음'), ask('app', 'db', 4.4, '가격?'), answer('db', 'app', 5.4, '15000원'), copy('app', 'cache', 6.4, '담기')],
      cards: [{ title: '3번 책의 가격', cols: ['어디', '가격'], lines: [{ cells: ['데이터베이스', '12000원'], then: [{ at: 1, state: 'new', cells: ['데이터베이스', '15000원'], note: '바뀜' }] }, { cells: ['캐시', '12000원'], then: [{ at: 2.1, state: 'lost', note: '지움' }, { at: 7.4, state: 'new', cells: ['캐시', '15000원'], note: '새로 담음' }] }] }],
    },
    {
      kind: '개념', short: '내보내기', title: '자리가 차면 안 쓰는 것부터',
      body: ['메모리는 비싸고 좁습니다. 캐시가 가득 차면 무언가를 <strong>내보내야</strong> 새것을 담습니다.', '흔한 방법은 가장 오랫동안 쓰지 않은 것을 버리는 <strong>LRU</strong>입니다. 원본은 DB에 있으니 버려도 괜찮습니다. 다시 필요하면 또 찾아 담으면 됩니다.'],
      things: {}, trays: [{ label: '캐시 (세 칸)', at: [0, 0], lines: KEYS.map((_, i) => (i === 3 ? { cells: [4], at: 2.4, state: 'new' } : { cells: [i + 1], then: i === 1 ? [{ at: 1.6, state: 'lost' }] : [{ at: 0.4 + i * 0.3, state: 'checking' }, { at: 1.2 + i * 0.1, state: '' }] })) }],
      cards: [{ title: '마지막으로 쓴 때', cols: ['이름', '언제'], lines: KEYS.map((k, i) => (i === 3 ? { cells: [k, '지금'], at: 2.4, state: 'new', note: '담음' } : { cells: [k, ['1분 전', '3시간 전', '5분 전'][i]], then: i === 1 ? [{ at: 1.6, state: 'lost', note: '내보냄' }] : [] })) }],
    },
    {
      kind: '문제', short: '한꺼번에 몰림', title: '인기 책의 캐시가 만료되는 순간',
      body: ['모두가 보는 책의 캐시가 사라지면, 그 순간의 요청이 <strong>모두 DB로</strong> 몰립니다. 이것을 캐시 스탬피드라고 합니다.', '그래서 한 요청만 DB에 가고 나머지는 잠깐 기다리게 하거나, 만료되기 전에 미리 새로 담습니다. 여러 책이 한꺼번에 만료되지 않게 책마다 만료 시간을 조금씩 다르게 두기도 합니다.'],
      ...ASIDE, packets: [ask('app', 'cache', 0, '3번 책?'), answer('cache', 'app', 1.2, '없음'), ...[0, 1, 2, 3].map((i) => ask('app', 'db', 2.5 + i * 0.25, '3번 책?'))], notes: [{ on: 'db', at: 4, text: '몰림', tone: 'bad' }],
      cards: [{ title: '막는 방법', lines: marked([['한 요청만 DB로 보내기', 4.4], ['만료 시간을 흩어 놓기', 4.8], ['만료 전에 미리 담기', 5.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '빠른 대신 조금 옛날일 수 있습니다',
      body: ['<dl class="terms"><dt>캐시 어사이드</dt><dd>캐시를 먼저 보고, 없으면 찾아 담습니다</dd><dt>적중률</dt><dd>캐시에서 찾은 비율</dd><dt>TTL과 무효화</dt><dd>시간이 지나면 버리고, 바뀌면 지웁니다</dd><dt>LRU</dt><dd>오래 안 쓴 것부터 내보냅니다</dd></dl>', '읽기는 가벼워졌습니다. 하지만 데이터가 DB 한 대에 다 들어가지 않는다면요?'],
      ...ASIDE, packets: MISS,
    },
  ],
};
