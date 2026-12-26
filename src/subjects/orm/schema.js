import { ask } from '../../story.js';
import { APPLY, CALL, file, flow, legend, marked, row, still, talk, timeline } from './kit.js';

const COLUMNS = [['id', 'id', '번호', '자동'], ['title', 'title', '글자', '꼭 있음'], ['price', 'price', '정수', '꼭 있음']];
const table = flow('books 표', '세 열', ['열', '타입', '규칙'], COLUMNS);
const INSTALL = { ...row('laptop', 'file'), labels: { file: '프로젝트 폴더' } };

export const schema = {
  id: 'schema',
  title: '표를 코드로 적기',
  summary: '설치, 스키마, 빈 값과 기본값, 표 사이의 관계, 연결',
  legend,
  steps: [
    {
      kind: '개념', short: 'Prisma 설치', title: '명령 하나가 파일을 만들어 줍니다',
      body: ['프로젝트 폴더에서 명령 두 줄을 실행하고, 어떤 DB를 쓸지 물으면 PostgreSQL을 고릅니다. <code>orm init</code>이 필요한 꾸러미(남이 만들어 둔 코드 묶음)를 설치하고 <strong>시작 파일을 만들어</strong> 줍니다.', 'Prisma 8을 쓰려면 Node.js(서버에서 코드를 실행하는 프로그램)도 22.18 이상의 최신 버전이어야 합니다. 이미 Prisma 7을 쓰는 프로젝트에서 이 명령을 그대로 따라 하면 7과 8이 섞입니다. 그때는 설치할 버전을 <code>prisma@7</code>로 고정하거나, 7에서 8로 옮기는 공식 안내를 따릅니다.'],
      ...INSTALL, packets: [file('laptop', 'file', 0.2, '설정'), file('laptop', 'file', 0.8, '스키마'), file('laptop', 'file', 1.4, '연결')],
      code: 'npm install --save-dev prisma\nnpx prisma orm init --write-env',
      cards: [{ title: '생기는 파일', cols: ['파일', '담는 것'], lines: timeline([[['prisma.config.ts', '도구 설정'], 1.2], [['contract.prisma', '스키마'], 1.8], [['db.ts', 'DB 연결'], 2.4]]) }],
    },
    {
      kind: '개념', short: 'Drizzle 설치', title: '꾸러미를 설치하고 파일 셋을 만듭니다',
      body: ['<code>drizzle-orm</code>은 앱이 쓰는 라이브러리이고, <code>drizzle-kit</code>은 마이그레이션을 만드는 도구입니다. <code>pg</code>는 PostgreSQL과 실제로 통신하는 <strong>드라이버</strong>, <code>dotenv</code>는 <code>.env</code>를 읽는 도구입니다.', '시작 파일은 직접 만듭니다. 파일 셋의 역할은 Prisma와 똑같습니다. 폴더 위치는 설정 파일에 적기 나름이고, 카드는 공식 안내의 예와 같습니다.'],
      ...INSTALL, packets: [file('laptop', 'file', 0.2, '설정'), file('laptop', 'file', 0.8, '스키마'), file('laptop', 'file', 1.4, '연결')],
      code: 'npm install drizzle-orm pg dotenv\nnpm install -D drizzle-kit @types/pg',
      cards: [{ title: '만들 파일', cols: ['파일', '담는 것'], lines: timeline([[['drizzle.config.ts', '도구 설정'], 1.2], [['src/db/schema.ts', '스키마'], 1.8], [['src/db/index.ts', 'DB 연결'], 2.4]]) }],
    },
    {
      kind: '개념', short: 'Prisma 스키마', title: 'model 하나가 표 하나입니다',
      body: ['<code>contract.prisma</code>에 <strong>model</strong>을 적습니다. 한 줄이 열 하나이고, 이름, 타입, 규칙 순서로 적습니다. <code>@id</code>는 행을 구별하는 기본키, <code>autoincrement()</code>는 번호를 자동으로 매기라는 뜻입니다.', '코드에서는 <code>Book</code>, DB에서는 <code>books</code>로 부르고 싶어 <code>@@map</code>으로 표 이름을 정했습니다. 저장한 뒤 <code>npx prisma contract emit</code>을 실행하면 이 모양이 타입스크립트의 타입이 됩니다. 아직 DB에는 표가 없습니다.'],
      ...table,
      code: 'model Book {\n  id Int @id @default(autoincrement())\n  title String\n  price Int\n\n  @@map("books")\n}',
    },
    {
      kind: '개념', short: 'Drizzle 스키마', title: '같은 표를 타입스크립트로 적습니다',
      body: ['<code>schema.ts</code>에서 <code>pgTable</code>로 표를 적습니다. <strong>평범한 타입스크립트 코드</strong>라서 타입을 만드는 명령을 따로 실행하지 않아도 됩니다.', '긴 이름의 <code>generatedAlwaysAsIdentity()</code>는 번호를 DB가 자동으로 매기라는 뜻입니다. 여기도 마찬가지로 적기만 했을 뿐, 아직 DB에는 표가 없습니다.'],
      ...table,
      code: "export const books = pgTable('books', {\n  id: integer().primaryKey()\n    .generatedAlwaysAsIdentity(),\n  title: text().notNull(),\n  price: integer().notNull(),\n});",
    },
    {
      kind: '개념', short: '빈 값, 기본값', title: '아무것도 안 적으면 뜻이 반대입니다',
      body: ['열마다 “비어 있어도 되는가”를 정해야 합니다. 그런데 <strong>아무것도 적지 않으면</strong> 두 ORM은 반대로 받아들입니다. Prisma에서는 꼭 있어야 하는 열이 되고, Drizzle에서는 비어도 되는 열이 됩니다. 그림은 이름과 타입만 적은 <code>title</code> 열이 필수인지 선택인지 보여 줍니다.', '그래서 Drizzle에서 <code>.notNull()</code>을 빠뜨리면 제목 없는 책이 저장될 수 있습니다. 코드에서도 값이 <code>null</code>(비어 있음)일 수 있는 타입이 됩니다. 카드의 아래 두 줄은 같은 값이 두 번 들어가지 못하게 하는 규칙과, 값을 주지 않으면 0을 넣는 기본값입니다.'],
      things: {}, trays: [{ label: 'Prisma', at: [0, 0], lines: [{ cells: ['필수'], at: 0.4, state: 'new' }] }, { label: 'Drizzle', at: [0, -230], back: true, lines: [{ cells: ['선택'], at: 1, state: 'checking' }] }],
      cards: [{ title: '적는 법', cols: ['뜻', 'Prisma', 'Drizzle'], lines: timeline([[['꼭 있음', 'String', 'text().notNull()'], 0.4], [['비어도 됨', 'String?', 'text()'], 1, '', 'checking'], [['겹침 없음', '@unique', '.unique()'], 1.6, '', ''], [['없으면 0', '@default(0)', '.default(0)'], 2.2, '', '']]) }],
    },
    {
      kind: '개념', short: '관계', title: '주문이 책의 번호를 가리킵니다',
      body: ['주문 표(<code>orders</code>)에는 책의 제목을 베끼지 않고 <strong>책의 번호</strong>만 적습니다. 그 번호의 책이 정말 있는지 DB가 검사하고, 없으면 저장을 거절하게 하는 규칙이 외래키입니다. Drizzle은 <code>references</code>, Prisma는 <code>@relation</code>으로 적습니다.', '코드의 <code>bookId</code>를 DB의 <code>book_id</code>에 잇는 것도 여기서 정합니다. Prisma는 외래키 열에 인덱스(책 뒤의 찾아보기처럼 빨리 찾게 해 주는 목록)도 만들어 주지만 Drizzle은 만들지 않습니다. 주문이 많아질 표라면 <code>index()</code>를 직접 적어 둡니다.'],
      things: { tableA: [0, 0], tableB: [0, -290] }, links: [['tableA', 'tableB']], labels: { tableA: 'orders', tableB: 'books' },
      code: "// Prisma: model Order 안에\nbook   Book @relation(\n  fields: [bookId], references: [id])\nbookId Int  @map(\"book_id\")\n\n// Drizzle: orders 표 안에\nbookId: integer('book_id').notNull()\n  .references(() => books.id),",
      cards: [{ title: 'orders의 book_id', cols: ['넣으려는 값', 'DB의 대답'], lines: timeline([[['1 (있는 책)', '저장'], 0.8], [['99 (없는 책)', '거절'], 1.8, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '타입 검사', title: '오타가 손님에게 가기 전에 멈춥니다',
      body: ['앞 레슨의 오타 <code>titel</code>을 이번에는 ORM으로 적었습니다. 스키마에 없는 이름이므로 편집기가 <strong>바로 빨간 줄</strong>을 긋습니다. 가격에 글자를 넣어도 마찬가지입니다.', '다만 타입 검사는 스키마 파일을 믿을 뿐, 진짜 DB를 들여다보지는 않습니다. 스키마만 고치고 마이그레이션을 잊으면 검사는 통과해도 실행할 때 오류가 납니다.'],
      ...APPLY, packets: [{ ...ask('laptop', 'db', 1.2, '오타'), stop: 0.35 }],
      notes: [{ on: 'laptop', at: 0.4, text: '빨간 줄', tone: 'bad' }],
      cards: [{ title: '오타를 언제 알게 되나', lines: marked([['코드를 쓸 때', 0.6, '바로 앎'], ['서버에 올릴 때', 1.8, '이미 고침', 'passed'], ['손님이 화면을 열 때', 2.4, '이미 고침', 'passed']]) }],
    },
    {
      kind: '개념', short: '연결 파일', title: '연결은 한 곳에서 만들어 나눠 씁니다',
      body: ['연결을 만드는 코드는 <strong>한 파일에만</strong> 두고, 필요한 곳에서 <code>db</code>를 가져다 씁니다. Prisma는 <code>db.ts</code>를 만들어 주고, Drizzle은 코드에 보이는 대로 직접 적습니다.', '이 <code>db</code>는 연결 몇 개를 열어 두고 돌려쓰는 <strong>커넥션 풀</strong>을 갖고 있습니다. 화면을 열 때마다 <code>db</code>를 새로 만들면 풀도 그만큼 늘어나, DB가 받아 줄 수 있는 연결을 다 써 버립니다.'],
      ...CALL, packets: [0, 0.7, 1.4].flatMap((d, i) => talk(d, `요청 ${i + 1}`)),
      code: "// src/db/index.ts (Drizzle)\nimport 'dotenv/config';\nimport { drizzle } from\n  'drizzle-orm/node-postgres';\nimport * as schema from './schema';\nexport const db = drizzle(\n  process.env.DATABASE_URL!,\n  { schema });",
      cards: [{ title: '요청 100개가 올 때 (예)', cols: ['db를', 'DB 연결'], lines: still(['한 번만 만듦', '10개를 돌려씀'], ['요청마다 만듦', '100개를 엶']) }],
    },
    {
      kind: '요약', short: '정리', title: '스키마가 기준입니다',
      body: ['<dl class="terms"><dt>스키마</dt><dd>Prisma는 model, Drizzle은 pgTable로 적습니다</dd><dt>빈 값</dt><dd>적지 않았을 때의 뜻이 서로 반대입니다</dd><dt>관계</dt><dd>번호로 가리키고 외래키로 지킵니다</dd><dt>연결</dt><dd>한 파일에서 한 번만 만듭니다</dd></dl>', '아직 DB는 텅 비어 있습니다. 적은 모양을 실제 표로 만드는 마이그레이션으로 넘어갑니다.'],
      ...CALL, packets: talk(0, '책 목록'),
    },
  ],
};
