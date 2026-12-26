import { answer, ask } from '../../story.js';
import { CALL, file, flow, fork, legend, marked, PLACES, row, SITE, still, talk, timeline } from './kit.js';

const SQL = row('app', 'db');

export const start = {
  id: 'start',
  title: '웹페이지에 DB 들이기',
  summary: 'DB가 필요한 순간, ORM이 하는 일, 처음에 준비할 것',
  legend,
  steps: [
    {
      kind: '문제', short: '코드 속 목록', title: '서버를 다시 켜면 주문이 사라집니다',
      body: ['서점 웹페이지를 처음 만들 때는 책 목록을 코드에 적어 두고, 주문은 서버의 변수에 담아도 돌아갑니다.', '하지만 책 한 권을 더하려 해도 코드를 고쳐 다시 올려야 합니다. 그리고 서버를 다시 켜는 순간 <strong>변수에 담긴 주문은 사라집니다</strong>. 이렇게 서버가 꺼져도 남아야 할 데이터가 생기면, 데이터를 따로 저장해 두는 프로그램인 DB(데이터베이스)를 들일 때입니다.'],
      ...row('browser', 'app'), packets: [ask('browser', 'app', 0, '주문'), answer('app', 'browser', 1.2, '완료'), ask('browser', 'app', 4.4, '내 주문?'), answer('app', 'browser', 5.6, '없음')],
      off: { app: [2.6, 4] }, notes: [{ on: 'app', at: 2.6, until: 4, text: '다시 켜는 중' }],
      code: 'const books = ["파도의 시간", …];\nconst orders = [];',
      cards: [{ title: 'orders 변수', lines: [{ cells: ['민지의 주문'], at: 1, state: 'new', note: '추가됨', then: [{ at: 2.6, state: 'lost', note: '사라짐' }] }] }],
    },
    {
      kind: '개념', short: '일하는 넷', title: '브라우저는 DB를 직접 만나지 않습니다',
      body: ['DB를 들이면 넷이 일을 나눠 맡습니다. 브라우저는 서점 앱에 부탁하고, 앱은 <strong>ORM</strong>이라는 라이브러리를 거쳐 DB에 묻습니다. ORM은 앱의 부탁을 DB가 알아듣는 말인 SQL로 바꿔 보내고, DB가 찾아 준 표의 한 줄(행)을 코드에서 쓰는 값(객체)으로 바꿔 돌려줍니다.', '앱과 ORM은 모두 <strong>서버에서</strong> 돕니다. 브라우저로 보낸 코드는 누구나 열어 볼 수 있으므로, DB의 주소와 암호를 거기에 두면 안 됩니다. 이 주제는 타입스크립트로 만든 서버를 예로 듭니다.'],
      ...SITE, packets: [ask('browser', 'app', 0, '책 목록'), ...talk(1.1, '책 목록'), answer('app', 'browser', 5.8, '화면')],
      cards: [{ title: '누가 무엇을 하나', cols: ['누가', '하는 일'], lines: timeline([[['브라우저', '화면을 보여 줌'], 0], [['서점 앱', '무엇이 필요한지 정함'], 1], [['ORM', 'SQL로 바꿔 물음'], 2.1], [['DB', '찾아서 돌려줌'], 3.2]]) }],
    },
    {
      kind: '문제', short: '글자로 쓴 SQL', title: '오타를 손님이 먼저 만납니다',
      body: ['ORM 없이 SQL을 글자로 적어 보낼 수도 있습니다. 그런데 책 제목이 담긴 열의 이름 <code>title</code>을 <code>titel</code>로 잘못 적었습니다. 타입스크립트가 보기에는 <strong>그냥 글자</strong>라서 아무 말도 하지 않습니다.', '틀렸다는 것은 그 SQL을 실제로 보내는 순간에 드러납니다. 시험하지 않은 화면이라면 손님이 그 오류를 먼저 봅니다. 돌아온 값이 어떤 모양인지도 타입스크립트는 모릅니다.'],
      ...SQL, packets: [ask('app', 'db', 2.4, '오타 SQL'), answer('db', 'app', 3.8, '오류')],
      sql: 'SELECT titel FROM books;', error: /no such column: titel/,
      cards: [{ title: '오타를 언제 알게 되나', lines: marked([['코드를 쓸 때', 0.6, '모름', 'passed'], ['서버에 올릴 때', 1.4, '모름', 'passed'], ['손님이 화면을 열 때', 4.8, '오류', 'bad']]) }],
    },
    {
      kind: '해결', short: 'ORM', title: '표를 타입스크립트의 말로 다룹니다',
      body: ['<strong>ORM</strong>(Object-Relational Mapping)은 표의 행과 코드의 객체를 서로 바꿔 주는 도구입니다. 외국어를 옮겨 주는 통역사와 같습니다. 앱은 타입스크립트로 말하고, ORM이 SQL로 옮깁니다.', '표의 모양을 ORM에 알려 두면 열 이름과 타입(숫자인지 글자인지)을 타입스크립트도 압니다. 그래서 <strong>오타는 코드를 쓰는 동안</strong> 빨간 줄로 드러납니다. SQL을 몰라도 된다는 뜻은 아닙니다. 느린 이유를 찾으려면 SQL을 읽어야 합니다.'],
      ...CALL, packets: talk(0, '책 목록'),
      cards: [{ title: '서로 어떻게 이어지나', cols: ['DB', '타입스크립트'], lines: timeline([[['표 books', '모델 Book'], 0.6], [['열 price', '속성 price'], 1.2], [['열의 타입 integer', '타입 number'], 1.8], [['행 하나', '객체 하나'], 4.6]]) }],
    },
    {
      kind: '개념', short: 'Prisma, Drizzle', title: '하는 일은 같고 말투가 다릅니다',
      body: ['타입스크립트에서 많이 쓰는 ORM이 <strong>Prisma</strong>와 <strong>Drizzle</strong>입니다. 둘 다 스키마(표의 모양을 적은 파일)를 읽고 SQL을 만들어 줍니다.', 'Prisma는 전용 문법으로 표를 적고 객체를 다루듯 조회합니다. 조회는 DB에서 필요한 것을 찾아 읽는 일입니다. Drizzle은 타입스크립트로 표를 적고 SQL과 닮은 모양으로 조회합니다. 이 주제는 <strong>Prisma 8과 Drizzle 0.45</strong>를 PostgreSQL에서 쓰는 방법입니다. Prisma 7까지는 파일 이름과 명령이 다릅니다.'],
      ...fork('registry', 'file', 'db'), labels: { registry: 'ORM', file: '스키마' }, packets: [file('file', 'registry', 0, '표의 모양'), ask('registry', 'db', 1.4, 'SQL'), answer('db', 'registry', 2.8, '행')],
      cards: [{ title: '두 ORM', cols: ['', 'Prisma', 'Drizzle'], lines: still(['스키마', '전용 문법', '타입스크립트'], ['파일', 'contract.prisma', 'schema.ts'], ['조회', '객체 다루듯', 'SQL과 닮음']) }],
    },
    {
      kind: '개념', short: '들이는 순서', title: '여섯 걸음이면 첫 조회까지 갑니다',
      body: ['처음 DB를 들일 때의 순서입니다. 앞의 셋은 <strong>한 번만</strong> 하는 준비이고, 뒤의 셋은 표를 바꿀 때마다 되풀이합니다.', '<strong>마이그레이션</strong>은 스키마에 적은 모양대로 실제 표를 만들거나 바꾸는 일입니다. 스키마를 고쳤다고 DB가 저절로 바뀌지는 않습니다. 다음 단계부터 하나씩 따라갑니다.'],
      ...flow('순서', '처음 들일 때', ['번호', '할 일'], [['DB', '1', 'DB 준비하기'], ['주소', '2', '접속 주소 적기'], ['설치', '3', 'ORM 설치하기'], ['모양', '4', '스키마 적기'], ['적용', '5', '마이그레이션'], ['조회', '6', '코드에서 쓰기']], 0.6),
    },
    {
      kind: '개념', short: 'DB 준비', title: '연습용과 손님용을 따로 둡니다',
      body: ['DB는 적어도 <strong>둘</strong>이 필요합니다. 마음껏 망가뜨려도 되는 내 DB와, 손님의 진짜 데이터가 있는 운영 DB입니다. 하나로 같이 쓰면 연습하다 손님의 주문을 지울 수 있습니다.', '내 DB는 PostgreSQL을 직접 설치하거나 Docker(프로그램을 따로 담아 실행하는 도구)로 켭니다. 운영 DB는 백업과 업데이트를 대신해 주는 <strong>관리형 서비스</strong>를 빌리는 경우가 많습니다. 둘의 PostgreSQL 버전은 맞추는 편이 안전합니다.'],
      ...PLACES, packets: [ask('laptop', 'db', 0, '연습'), answer('db', 'laptop', 1.2, '됨'), ask('server', 'docs', 0.6, '진짜 주문'), answer('docs', 'server', 1.8, '저장됨')],
      cards: [{ title: '두 DB', cols: ['', '내 DB', '운영 DB'], lines: still(['데이터', '가짜', '손님의 것'], ['망가지면', '다시 만듦', '큰일'], ['흔한 방법', 'Docker', '관리형 서비스']) }],
    },
    {
      kind: '개념', short: '접속 주소', title: '주소는 코드가 아니라 환경 변수에',
      body: ['DB에 접속하려면 어디에 있는 어떤 DB인지, 누가 접속하는지, 암호는 무엇인지를 알려 줘야 합니다. 이것을 한 줄로 적은 것이 <strong>접속 주소</strong>이고, 보통 <code>DATABASE_URL</code>이라는 이름의 <strong>환경 변수</strong>에 둡니다. 환경 변수는 프로그램을 켤 때 코드 밖에서 건네주는 값입니다.', '내 컴퓨터에서는 <code>.env</code> 파일에 적습니다. 암호가 들어 있으니, Git에 올리지 않을 파일을 적는 <code>.gitignore</code>에 넣어 둡니다. 대신 값을 비운 틀만 <code>.env.example</code>로 올립니다. 코드에는 <code>DATABASE_URL</code>이라는 이름만 적혀 있으므로, 같은 코드가 내 컴퓨터에서는 내 DB에, 운영 서버에서는 운영 DB에 붙습니다.'],
      ...SQL, packets: [ask('app', 'db', 0, '주소, 암호'), answer('db', 'app', 1.4, '연결됨')],
      code: '# .env\nDATABASE_URL="postgresql://\n  사용자:암호@localhost:5432/shop"\n# 실제로는 한 줄로 이어 적습니다',
      cards: [{ title: 'Git에 올리나요?', lines: marked([['.env', 1.2, '올리지 않음', 'bad'], ['.env.example', 2, '올림'], ['.gitignore', 2.8, '.env를 적어 올림']]) }],
    },
    {
      kind: '요약', short: '정리', title: '앱과 DB 사이의 통역사',
      body: ['<dl class="terms"><dt>ORM</dt><dd>표의 행과 코드의 객체를 서로 바꿉니다</dd><dt>스키마</dt><dd>표의 모양을 적은 파일입니다</dd><dt>마이그레이션</dt><dd>적은 모양대로 실제 표를 바꿉니다</dd><dt>접속 주소</dt><dd>환경 변수에 두고 Git에 올리지 않습니다</dd></dl>', '준비가 끝났습니다. 이제 ORM을 설치하고 첫 표를 코드로 적어 봅시다.'],
      ...SITE, packets: [ask('browser', 'app', 0, '책 목록'), ...talk(1.1, '책 목록'), answer('app', 'browser', 5.8, '화면')],
    },
  ],
};
