import { answer, ask } from '../../story.js';
import { APP_DB, legend, still, trayOf } from './shop.js';

const TWO = { things: { minji: [-290, -280], junho: [0, 0], app: [0, -280], db: [0, -560] }, links: [['minji', 'app'], ['junho', 'app'], ['app', 'db']] };
const COPY = { things: { app: [0, 0], db: [0, -290], docs: [-290, 0] }, links: [['app', 'db'], ['app', 'docs'], ['db', 'docs']], labels: { db: '원본', docs: '복제본' } };
const steps = (rows) => rows.map(([cells, at, note = '', state = 'new']) => ({ cells, at, note, state }));
const pool = [1, 2, 3].map((n, i) => ({ cells: [n], then: [{ at: 0.6 + i * 0.5, state: 'checking', note: '사용 중' }, { at: 3 + i * 0.5, state: '', note: '돌려받음' }, ...(i ? [] : [{ at: 4.4, state: 'checking', note: '다시 사용' }])] }));

export const shared = {
  id: 'shared',
  title: '여럿이 함께 쓰는 DB',
  summary: '네 가지 약속, 잠금과 격리 수준, 커넥션 풀, 복제와 백업, 권한',
  legend,
  steps: [
    {
      kind: '개념', short: '네 가지 약속', title: '트랜잭션은 네 가지를 약속합니다',
      body: ['앞에서 본 트랜잭션의 성질을 영어 첫 글자를 따서 <strong>ACID</strong>라고 부릅니다.', '함께 성공하거나 함께 취소되고, 규칙을 어기지 않고, 서로 방해하지 않고, 확정되면 사라지지 않습니다. 이 레슨은 세 번째인 <strong>격리성</strong>에서 시작합니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, 'BEGIN'), ask('app', 'db', 1, '변경'), ask('app', 'db', 2, 'COMMIT'), answer('db', 'app', 3.4, '확정')],
      cards: [{ title: 'ACID', cols: ['', '이름', '약속'], lines: steps([[['A', '원자성', '모두 되거나, 모두 안 되거나'], 1], [['C', '일관성', '정해 둔 규칙을 지킨다'], 1.6], [['I', '격리성', '동시에 해도 서로 덜 방해한다'], 2.2], [['D', '지속성', '확정된 것은 꺼져도 남는다'], 3.4]]) }],
    },
    {
      kind: '개념', short: '잠금', title: '같은 행을 바꿀 때는 차례를 기다립니다',
      body: ['민지의 트랜잭션이 3번 책을 바꾸면, DB는 확정될 때까지 그 행을 <strong>잠급니다</strong>. 준호의 변경은 기다렸다가 이어집니다.', '다른 행을 바꾸는 일은 보통 기다리지 않습니다. 단위는 DB마다 달라, SQLite처럼 쓰기를 한 번에 하나만 하는 DB도 있습니다. 둘이 서로의 잠금을 기다리면 <strong>교착 상태</strong>가 되고, 많은 DB가 한쪽을 취소해 풉니다.'],
      ...TWO, packets: [ask('minji', 'app', 0, '민지'), ask('junho', 'app', 0.4, '준호'), ask('app', 'db', 1.2, '민지'), ask('app', 'db', 1.8, '준호'), answer('db', 'app', 3.4, '확정'), answer('db', 'app', 4.6, '확정'), answer('app', 'minji', 4.6), answer('app', 'junho', 5.8)],
      cards: [{ title: '3번 책을 바꾸는 순서', cols: ['누가', '상태'], lines: [
        { cells: ['민지', '-'], then: [{ at: 2.2, state: 'checking', note: '잠금', cells: ['민지', '바꾸는 중'] }, { at: 3.4, state: 'new', note: '잠금 풀림', cells: ['민지', '확정'] }] },
        { cells: ['준호', '-'], then: [{ at: 2.8, state: 'passed', note: '', cells: ['준호', '기다림'] }, { at: 3.6, state: 'checking', note: '잠금', cells: ['준호', '바꾸는 중'] }, { at: 4.6, state: 'new', note: '잠금 풀림', cells: ['준호', '확정'] }] },
      ] }],
    },
    {
      kind: '개념', short: '격리 수준', title: '남의 변경을 언제부터 볼까요?',
      body: ['한 트랜잭션에서 재고를 두 번 읽는 사이에 다른 트랜잭션이 재고를 바꾸고 확정했습니다. 두 번째에 무엇이 보일지는 <strong>격리 수준</strong>이 정합니다.', '<code>READ COMMITTED</code>는 확정된 새 값을, <code>REPEATABLE READ</code>는 처음과 같은 값을 보여 줍니다. 가장 엄격한 <code>SERIALIZABLE</code>은 하나씩 차례로 실행한 것과 같은 결과를 약속합니다. 기본값은 DB마다 다르고, PostgreSQL은 READ COMMITTED입니다.'],
      ...TWO, packets: [ask('minji', 'app', 0, '민지'), ask('app', 'db', 1, '재고?'), ask('junho', 'app', 1.4, '준호'), ask('app', 'db', 2.5, '2로 변경'), ask('app', 'db', 4, '재고?')],
      cards: [{ title: '민지에게 보이는 재고', cols: ['', '첫 번째', '두 번째'], lines: [
        { cells: ['READ COMMITTED', '', ''], then: [{ at: 2, state: '', cells: ['READ COMMITTED', '3', ''] }, { at: 5, state: 'checking', note: '달라짐', cells: ['READ COMMITTED', '3', '2'] }] },
        { cells: ['REPEATABLE READ', '', ''], then: [{ at: 2, state: '', cells: ['REPEATABLE READ', '3', ''] }, { at: 5, state: 'new', note: '그대로', cells: ['REPEATABLE READ', '3', '3'] }] },
      ] }],
    },
    {
      kind: '개념', short: '커넥션 풀', title: '연결을 미리 열어 두고 돌려 씁니다',
      body: ['DB에 연결하려면 주소를 찾고 비밀번호를 확인하는 준비가 필요합니다. 요청마다 새로 연결하면 <strong>준비만 되풀이</strong>합니다.', '그래서 앱은 연결 몇 개를 열어 두고, 필요할 때 빌려 쓰고 돌려놓습니다. 이것이 <strong>커넥션 풀</strong>입니다. DB가 받을 수 있는 연결 수에는 한계가 있어, 풀의 크기도 정해 둡니다.'],
      ...APP_DB, packets: [0, 1, 2].flatMap((i) => [ask('app', 'db', 0.6 + i * 0.5, 'SQL'), answer('db', 'app', 2 + i * 0.5)]).concat([ask('app', 'db', 4.4, '1번 재사용')]),
      trays: [trayOf('연결', pool)], cards: [{ title: '커넥션 풀', cols: ['연결'], lines: pool.map((l) => ({ ...l, cells: [`${l.cells[0]}번`], then: l.then.map((c) => ({ ...c, at: c.at + 1 })) })) }],
    },
    {
      kind: '개념', short: '실행 계획', title: '찾는 방법은 DB가 고릅니다',
      body: ['SQL에는 원하는 결과만 적었습니다. 어떻게 찾을지는 DB 안의 <strong>옵티마이저</strong>가 정합니다. 인덱스를 쓸지, 표를 모두 읽을지, 어느 표부터 이을지를 비교합니다.', '이렇게 정한 방법을 <strong>실행 계획</strong>이라고 하고, 많은 DB에서 <code>EXPLAIN</code>으로 볼 수 있습니다. 인덱스가 있어도 대부분의 행이 필요하다면 모두 읽는 편이 빨라, 쓰지 않기도 합니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, 'SQL'), answer('db', 'app', 3.4, '결과')], notes: [{ on: 'db', at: 1.1, until: 3.3, text: '방법 비교 중' }],
      cards: [{ title: '책 한 권 찾기 (800만 권일 때)', cols: ['방법', '확인할 곳'], lines: [{ cells: ['표 모두 읽기', '800만 행'], then: [{ at: 1.6, state: 'checking', note: '' }, { at: 2.6, state: 'passed', note: '' }] }, { cells: ['인덱스로 찾기', '수십 번 이내'], then: [{ at: 2.1, state: 'checking', note: '' }, { at: 2.6, state: 'new', note: '선택' }] }] }],
    },
    {
      kind: '개념', short: '복제', title: '똑같은 DB를 하나 더 둡니다',
      body: ['원본에 저장된 변경을 다른 서버의 DB에도 이어서 적용합니다. 이것이 <strong>복제</strong>입니다. 읽기를 나눠 맡기거나, 원본이 멈췄을 때 대신 쓸 수 있습니다.', '쓰기는 보통 원본 한 곳에서 받습니다. 복제가 <strong>조금 늦게</strong> 따라오면, 방금 저장한 주문이 복제본에서는 잠깐 안 보일 수 있습니다.'],
      ...COPY, packets: [ask('app', 'db', 0, '주문 추가'), ask('db', 'docs', 1.6, '변경 전달'), ask('app', 'docs', 3, '주문 목록?'), answer('docs', 'app', 4.2, '5건')],
      cards: [{ title: '5번 주문', cols: ['DB', '상태'], lines: [{ cells: ['원본', '없음'], then: [{ at: 1, state: 'new', cells: ['원본', '저장됨'] }] }, { cells: ['복제본', '없음'], then: [{ at: 1, state: 'checking', note: '조금 늦음' }, { at: 2.6, state: 'new', cells: ['복제본', '저장됨'] }] }] }],
    },
    {
      kind: '개념', short: '백업', title: '복제는 백업이 아닙니다',
      body: ['실수로 주문을 모두 지우면, 그 삭제도 복제본에 <strong>그대로 전달</strong>됩니다. 두 DB가 똑같이 비어 버립니다.', '<strong>백업</strong>은 어느 시점의 모습을 따로 떼어 보관한 것이라 그때로 돌아갈 수 있습니다. 백업 뒤의 변경 기록까지 남겨 두면 원하는 시각으로 되돌리기도 합니다. 되돌리는 연습까지 해 봐야 쓸 수 있는 백업입니다.'],
      ...COPY, packets: [ask('app', 'db', 0, '모두 삭제'), ask('db', 'docs', 1.4, '삭제 전달')],
      notes: [{ on: 'db', at: 1.1, text: '0건', tone: 'bad' }, { on: 'docs', at: 2.4, text: '0건', tone: 'bad' }],
      cards: [{ title: '남은 주문', cols: ['어디', '주문'], lines: [{ cells: ['원본', '5건'], then: [{ at: 1.1, state: 'bad', cells: ['원본', '0건'] }] }, { cells: ['복제본', '5건'], then: [{ at: 2.4, state: 'bad', cells: ['복제본', '0건'] }] }, { cells: ['어제의 백업', '4건'], then: [{ at: 2.9, state: 'new', note: '되돌릴 수 있음' }] }] }],
    },
    {
      kind: '개념', short: '권한', title: '필요한 만큼만 허락합니다',
      body: ['DB에도 사용자가 있고, 사용자마다 할 수 있는 일을 정합니다. 통계를 보는 프로그램에는 <strong>읽기만</strong> 허락하면 됩니다.', '권한을 좁혀 두면 실수나 공격이 있어도 피해가 그 안에 머뭅니다. 서점 앱도 모든 권한을 가진 관리자 계정으로 연결하지 않는 것이 좋습니다.'],
      things: { ledger: [0, 0], db: [0, -280] }, links: [['ledger', 'db']], packets: [ask('ledger', 'db', 0, 'SELECT'), answer('db', 'ledger', 1.2, '결과'), ask('ledger', 'db', 2.8, 'DELETE'), answer('db', 'ledger', 4.2, '거절')],
      code: 'GRANT SELECT ON orders TO report;',
      cards: [{ title: '누가 무엇을', cols: ['사용자', '읽기', '쓰기', '구조 변경'], lines: still([['report (정산)', 'O', 'X', 'X'], ['shop (서점 앱)', 'O', 'O', 'X'], ['admin (관리자)', 'O', 'O', 'O']]) }],
    },
    {
      kind: '요약', short: '정리', title: '함께 써도 믿을 수 있게',
      body: ['<dl class="terms"><dt>잠금과 격리 수준</dt><dd>동시에 써도 서로 어긋나지 않게 합니다</dd><dt>커넥션 풀</dt><dd>연결을 열어 두고 돌려 씁니다</dd><dt>복제</dt><dd>같은 DB를 더 두어 나눠 맡깁니다</dd><dt>백업</dt><dd>지난 시점으로 돌아갈 수 있게 따로 보관합니다</dd><dt>권한</dt><dd>필요한 만큼만 허락합니다</dd></dl>', '다음에는 지금까지 배운 것을 모아, 오래 쓸 표를 설계하는 노하우를 봅니다.'],
      ...COPY, packets: [ask('app', 'db', 0, '쓰기'), ask('db', 'docs', 1.2, '복제'), ask('app', 'docs', 2.4, '읽기'), answer('docs', 'app', 3.6)],
    },
  ],
};
