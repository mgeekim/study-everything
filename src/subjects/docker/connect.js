import { answer, ask } from '../../story.js';
import { legend, move, row } from './kit.js';

const OUT = { ...row('customer', 'server', 'shop'), labels: { server: '내 컴퓨터', shop: 'shop' } };
const DATA = { ...row('app', 'store', 'volume'), labels: { store: 'db 컨테이너', volume: 'shop-data 볼륨' } };
const NET = { ...row('shop', 'store'), labels: { shop: 'shop', store: 'db' } };
const BOOKS = ['1번 주문: 파도의 시간', '2번 주문: 별을 읽는 법'];

export const connect = {
  id: 'connect',
  title: '연결하고 보관하기',
  summary: '포트로 문을 열고, 볼륨에 데이터를 남기고, 네트워크로 잇습니다',
  legend,
  steps: [
    {
      kind: '문제', short: '닫힌 문', title: '켰는데 접속이 되지 않습니다',
      body: ['포트는 한 컴퓨터 안에서 프로그램마다 나눠 쓰는 문 번호입니다. 컨테이너 안의 앱은 3000번 포트에서 접속을 기다리고 있습니다. 그런데 손님이 브라우저로 내 컴퓨터의 8080번 포트에 접속하면 열리지 않습니다.', '컨테이너는 자기만의 네트워크를 가집니다. 그 안의 포트는 <strong>따로 열어 주지 않으면</strong> 내 컴퓨터의 포트로 이어지지 않습니다.'],
      ...OUT, packets: [ask('customer', 'server', 0, '8080'), { ...ask('server', 'shop', 1.2, '8080'), stop: 0.5 }, answer('server', 'customer', 2.4, '연결 거부')],
      notes: [{ on: 'server', at: 1.8, text: '이어진 곳이 없음', tone: 'bad' }],
      code: 'docker run -d --name shop my-shop:1.0',
      cards: [{ title: '포트 연결', cols: ['내 컴퓨터', '컨테이너'], lines: [{ cells: ['8080', '없음'], then: [{ at: 1.8, state: 'bad', note: '연결 안 됨' }] }] }],
    },
    {
      kind: '해결', short: '포트 연결', title: '바깥 포트와 안쪽 포트를 잇습니다',
      body: ['<code>-p 8080:3000</code>은 “내 컴퓨터의 8080번으로 오면 컨테이너의 3000번으로 보내라”는 뜻입니다. <strong>바깥:안쪽</strong> 순서입니다.', '이렇게 열면 보통 다른 컴퓨터에서도 접속할 수 있습니다. 내 컴퓨터에서만 쓰려면 <code>-p 127.0.0.1:8080:3000</code>처럼 적습니다. <code>127.0.0.1</code>은 내 컴퓨터 자신을 가리키는 주소입니다.'],
      ...OUT, packets: [ask('customer', 'server', 0, '8080'), ask('server', 'shop', 1.1, '3000'), answer('shop', 'server', 2.4), answer('server', 'customer', 3.5, '서점 화면')],
      code: 'docker run -d --name shop \\\n  -p 8080:3000 my-shop:1.0',
      cards: [{ title: '포트 연결', cols: ['내 컴퓨터', '컨테이너'], lines: [{ cells: ['8080', '3000'], then: [{ at: 1.1, state: 'new', note: '연결됨' }] }] }],
    },
    {
      kind: '문제', short: '사라진 주문', title: 'DB 컨테이너를 바꾸니 주문이 없습니다',
      body: ['DB를 새 버전으로 바꾸려고 컨테이너를 지우고 다시 만들었습니다. 새 컨테이너는 <strong>빈 상태</strong>로 시작합니다.', '이전 데이터가 이름 없는 임시 보관소에 남아 있을 수는 있습니다. 하지만 새 컨테이너는 그곳을 쓰지 않습니다. 이렇게 컨테이너를 지울 때마다 쓰던 데이터를 잃게 되는 것이 문제입니다. 코드의 <code>…</code>은 다른 옵션을 줄인 표시입니다.'],
      ...row('app', 'store'), labels: { store: 'db 컨테이너' }, off: { store: [1.4, 3] },
      packets: [ask('app', 'store', 3.2, '주문 목록'), answer('store', 'app', 4.4, '0건')],
      code: 'docker rm -f db\ndocker run -d --name db … postgres:17',
      cards: [{ title: 'db 컨테이너의 주문', lines: BOOKS.map((text) => ({ text, then: [{ at: 1.4, state: 'lost', note: '없음' }] })) }],
    },
    {
      kind: '해결', short: '볼륨', title: '데이터는 컨테이너 밖에 둡니다',
      body: ['<strong>볼륨</strong>은 Docker가 관리하는 보관 공간으로, 컨테이너를 지워도 남습니다. <code>-v 볼륨 이름:컨테이너 안의 폴더</code>로 붙입니다.', 'DB가 그 폴더에 쓴 데이터는 볼륨에 저장됩니다. 새 컨테이너에 <strong>같은 볼륨을 붙이면</strong> 그대로 이어집니다.', '컨테이너 안의 어느 폴더에 붙일지는 이미지마다 다릅니다. 예시는 PostgreSQL 17의 폴더이고, 18부터는 <code>/var/lib/postgresql</code>입니다. <code>--env-file</code>은 비밀번호 같은 설정을 파일에서 읽습니다.', '볼륨은 백업이 아니니, 중요한 데이터는 따로 백업해 두세요.'],
      ...DATA, off: { store: [2.8, 4.2] },
      packets: [ask('app', 'store', 0, '주문'), ask('store', 'volume', 1.1, '저장'), ask('app', 'store', 4.4, '주문 목록'), ask('store', 'volume', 5.5, '읽기'), answer('volume', 'store', 6.6), answer('store', 'app', 7.7, '2건')],
      notes: [{ on: 'store', at: 2.8, until: 4.2, text: '지우고 새로 만듦' }],
      code: 'docker run -d --name db \\\n  --env-file db.env \\\n  -v \\\n  shop-data:/var/lib/postgresql/data \\\n  postgres:17',
      cards: [{ title: 'shop-data 볼륨', lines: [{ text: BOOKS[0] }, { text: BOOKS[1], at: 2.1, state: 'new', note: '저장됨', then: [{ at: 4.2, state: 'new', note: '남아 있음' }] }] }],
    },
    {
      kind: '개념', short: '내 폴더 붙이기', title: '개발할 때는 내 폴더를 붙입니다',
      body: ['<code>-v</code> 앞에 볼륨 이름 대신 <strong>폴더 경로</strong>를 적으면 내 폴더가 컨테이너 안에 그대로 보입니다. 이것을 <strong>바인드 마운트</strong>라고 합니다. 코드의 <code>$(pwd)</code>는 지금 폴더의 경로입니다.', '코드를 고칠 때마다 이미지를 다시 만들 필요가 없어 개발할 때 편합니다. 바뀐 코드를 앱이 다시 읽게 하는 설정은 따로 필요합니다.', '컨테이너가 이 폴더의 파일을 바꾸면 <strong>내 파일도 바뀝니다</strong>.'],
      ...row('file', 'shop'), labels: { file: '내 src 폴더', shop: 'shop' }, packets: [move('file', 'shop', 1, '고친 코드')],
      code: 'docker run -d --name shop \\\n  -p 8080:3000 \\\n  -v "$(pwd)/src:/app/src" \\\n  my-shop:1.0',
      cards: [{ title: 'src/title.js', cols: ['보는 곳', '내용'], lines: [{ cells: ['내 컴퓨터', '서점'], then: [{ at: 0.8, state: 'checking', note: '고침', cells: ['내 컴퓨터', '작은 서점'] }] }, { cells: ['컨테이너', '서점'], then: [{ at: 2, state: 'new', note: '바로 보임', cells: ['컨테이너', '작은 서점'] }] }] }],
    },
    {
      kind: '문제', short: 'localhost 함정', title: '컨테이너의 localhost는 자기 자신입니다',
      body: ['서점 앱을 컨테이너로 옮겼더니 DB에 연결하지 못합니다. 설정에는 여전히 DB 주소가 <code>localhost:5432</code>라고 적혀 있습니다. <code>localhost</code>는 ‘지금 이 컴퓨터’를 뜻하는 주소이고, 5432는 DB가 쓰는 포트입니다.', '컨테이너 안에서 <code>localhost</code>는 내 컴퓨터도, 다른 컨테이너도 아닌 <strong>그 컨테이너 자신</strong>입니다. 서점 컨테이너 안에는 DB가 없습니다.'],
      ...NET, packets: [{ ...ask('shop', 'store', 0.6, 'localhost'), stop: 0.25 }], notes: [{ on: 'shop', at: 1, text: '내 안에는 DB가 없음', tone: 'bad' }],
      code: 'DB_HOST=localhost\nDB_PORT=5432',
      cards: [{ title: 'shop에서 본 주소', cols: ['주소', '가리키는 곳'], lines: [{ cells: ['localhost', 'shop 자신'], then: [{ at: 1, state: 'bad', note: '실패' }] }] }],
    },
    {
      kind: '해결', short: '네트워크', title: '같은 네트워크에서는 이름으로 부릅니다',
      body: ['네트워크를 하나 만들어 두 컨테이너를 넣습니다. 그러면 <strong>컨테이너 이름이 곧 주소</strong>가 됩니다. 서점 앱에 <code>-e DB_HOST=db</code>로 새 DB 주소를 넘기면 <code>db:5432</code>로 연결됩니다.', '컨테이너끼리는 <code>-p</code> 없이도 통합니다. DB 포트를 바깥에 열지 않아도 되니 더 안전합니다.'],
      ...NET, zones: [{ label: 'shop-net 네트워크', at: [-90, -370, 90, 90] }],
      packets: [ask('shop', 'store', 0.6, 'db:5432'), answer('store', 'shop', 2, '연결됨')],
      code: 'docker network create shop-net\ndocker run -d --name db \\\n  --network shop-net … postgres:17\ndocker run -d --name shop \\\n  --network shop-net \\\n  -e DB_HOST=db my-shop:1.0',
      cards: [{ title: 'shop에서 본 주소', cols: ['주소', '가리키는 곳'], lines: [{ cells: ['db', 'db 컨테이너'], then: [{ at: 1.6, state: 'new', note: '성공' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '컨테이너를 바깥과 잇는 세 가지',
      body: ['<dl class="terms"><dt>포트 -p 바깥:안쪽</dt><dd>밖에서 들어오는 문을 엽니다</dd><dt>볼륨 -v 이름:폴더</dt><dd>컨테이너가 사라져도 데이터를 남깁니다</dd><dt>네트워크 --network</dt><dd>컨테이너끼리 이름으로 부르게 합니다</dd></dl>', '명령이 점점 길어지고 있습니다. 다음 레슨에서 파일 하나로 정리합니다.'],
      ...row('shop', 'store', 'volume'), labels: { shop: 'shop', store: 'db' }, zones: [{ label: 'shop-net 네트워크', at: [-90, -370, 90, 90] }],
      packets: [ask('shop', 'store', 0, 'db:5432'), ask('store', 'volume', 1.1, '저장'), answer('store', 'shop', 2.4)],
    },
  ],
};
