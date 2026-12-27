import { blocks, still, timeline } from '../kit.js';
import { back, call, give, legend, line, place, say, split } from './kit.js';

const columns = (label, y, lines) => ({ label, at: [0, y], stack: true, side: true, lines });
const VERSIONS = place({ '옛 버전': [-290, 0], '접수 DB': [0, 0], '새 버전': [0, -290] }, ['옛 버전', '접수 DB'], ['접수 DB', '새 버전']);

export const ship = {
  id: 'ship',
  title: '코드가 서비스가 되는 길',
  summary: '노트북에서 올린 버전, 한 번 만들어 끝까지, 연습 환경, 밖에 둔 설정, DB 먼저 넓히기, 기능 스위치, 짧은 길',
  legend,
  steps: [
    {
      kind: '문제', short: '노트북 배포', title: '누구의 코드가 올라갔을까요',
      body: ['민지는 접수 단추를 고친 v12를 <strong>자기 노트북에서</strong> 접수 서버에 바로 올렸습니다. 만든 프로그램을 쓰는 곳에 올려 돌리는 일을 배포라고 합니다. 한 시간 뒤 준호도 자기 노트북에서 올렸습니다. 준호의 코드에는 민지가 고친 것이 없었습니다. 접수 단추가 도로 고장 났습니다.', '노트북마다 가진 코드가 다르고, 깔린 프로그램의 버전도 다릅니다. 그래서 지금 서버에서 도는 것이 <strong>어느 코드로 만든 것인지</strong> 아무도 자신 있게 말하지 못합니다. 문제가 생겨도 무엇으로 되돌려야 할지 모릅니다.'],
      ...place({ '준호 노트북': [-290, 0], '접수 서버': [0, -290], '민지 노트북': [0, 0] }, ['민지 노트북', '접수 서버'], ['준호 노트북', '접수 서버']), packets: [give('민지 노트북', '접수 서버', 0, 'v12'), give('준호 노트북', '접수 서버', 2.4, 'v11?')], notes: [say('접수 서버', 1.1, '단추 고쳐짐', 3.2), say('접수 서버', 3.5, '다시 고장', undefined, 'bad')],
      cards: [{ title: '접수 서버에서 도는 것', cols: ['올린 사람', '버전', '단추'], lines: timeline([[['민지', 'v12', '고쳐짐'], 1], [['준호', '모름', '고장'], 3.4, '덮어씀', 'bad']]) }],
    },
    {
      kind: '해결', short: '한 번 만들기', title: '한곳에서 만들어 번호를 붙입니다',
      body: ['이제 노트북에서는 올리지 않습니다. 코드를 저장소에 합치면 <strong>자동 빌드</strong>가 그 코드로 프로그램을 만들고 v12라는 번호를 붙여 보관함에 넣습니다. 빌드는 코드를 바로 돌릴 수 있는 묶음으로 만드는 일입니다. 서버는 보관함에 있는 것만 가져갑니다.', '한번 보관함에 들어간 v12는 <strong>다시 고치지 않습니다</strong>. 고칠 것이 있으면 v13을 새로 만듭니다. 그래서 v12라고 하면 누구에게나 같은 것이고, 어느 코드에서 나왔는지도 압니다. v13이 말썽이면 보관함에 남아 있는 v12를 다시 켜면 됩니다.'],
      ...line('코드 저장소', '자동 빌드', '보관함', '접수 서버'), packets: [give('코드 저장소', '자동 빌드', 0, '코드'), give('자동 빌드', '보관함', 2, 'v12'), give('보관함', '접수 서버', 3.4, 'v12')], notes: [say('자동 빌드', 1, '만드는 중', 2)],
      cards: [{ title: '보관함', cols: ['버전', '나온 코드'], lines: [...still(['v10', '8c1e…'], ['v11', '41fa…']), ...timeline([[['v12', 'b07d…'], 3, '들어옴']])] }],
    },
    {
      kind: '개념', short: '연습 환경', title: '연습한 그것을 그대로 올립니다',
      body: ['참가자가 쓰는 곳이 진짜 환경(프로덕션), 먼저 해 보는 곳이 <strong>연습 환경</strong>(스테이징)입니다. v12를 연습 서버에 먼저 올려 가짜 신청을 넣어 봅니다. 잘 되면 같은 v12를 진짜 서버에 올립니다.', '진짜 서버용으로 <strong>다시 빌드하지 않는 것</strong>이 핵심입니다. 다시 만들면 그사이 부품 하나의 버전이 달라져, 연습한 것과 다른 것이 올라갈 수 있습니다. 연습 환경은 DB의 종류와 버전까지 진짜와 비슷할수록 쓸모가 있습니다. 하지만 참가자의 진짜 개인정보를 복사해 와서는 안 됩니다.'],
      ...split('보관함', '연습 서버', '진짜 서버', undefined, [2.8]), packets: [give('보관함', '연습 서버', 0, 'v12'), give('보관함', '진짜 서버', 3.4, 'v12')], notes: [say('연습 서버', 1.1, '가짜 신청', 2.2), say('연습 서버', 2.4, '잘 됨')], off: { server: [-9, 2.8] },
      cards: [{ title: 'v12가 지나는 길', cols: ['환경', '누가 쓰나', '버전'], lines: timeline([[['연습', '민지와 준호', 'v12'], 1, '올림'], [['진짜', '참가자 3만 명', 'v12'], 4.4, '올림']]) }],
    },
    {
      kind: '개념', short: '밖에 둔 설정', title: '다른 것은 코드 밖에 둡니다',
      body: ['같은 v12인데 연습 서버는 연습 DB를, 진짜 서버는 진짜 DB를 써야 합니다. DB 주소를 코드에 적으면 환경마다 따로 빌드해야 합니다. 그래서 환경마다 달라지는 값은 <strong>코드 밖에</strong> 두고, 앱이 켜질 때 읽습니다. 흔히 환경 변수를 씁니다. 프로그램을 켤 때 밖에서 건네는 이름 붙은 값입니다.', '확인하는 방법이 있습니다. 이 코드를 <strong>지금 당장 모두에게 공개해도 괜찮은가</strong>를 물어봅니다. 비밀번호가 들어 있어 안 된다면 아직 덜 뺀 것입니다. 비밀번호는 설정 파일에 두지 말고 비밀을 맡는 보관소에 두었다가, 서버가 켜질 때 받게 합니다.'],
      things: {}, trays: [blocks('연습 서버', [['앱 v12', ''], ['연습 DB', 'checking']], { stack: true, side: true, from: 0.3, step: 0.9 }), blocks('진짜 서버', [['앱 v12', ''], ['진짜 DB', 'new']], { stack: true, side: true, from: 2.1, step: 0.9, at: [0, -250] })],
      code: {
        JavaScript: 'const url = process.env.DATABASE_URL;\nif (!url) {\n  throw new Error("DB 주소가 없음");\n}',
        Python: "url = os.environ.get('DATABASE_URL')\nif not url:\n  raise RuntimeError('DB 주소가 없음')",
        Java: 'String url =\n  System.getenv("DATABASE_URL");\nif (url == null)\n  throw new IllegalStateException(\n    "DB 주소가 없음");',
        Kotlin: 'val url = System.getenv("DATABASE_URL")\n  ?: error("DB 주소가 없음")',
      },
      cards: [{ title: 'DATABASE_URL의 값 (예)', cols: ['환경', '값'], lines: timeline([[['연습', 'db.practice/entry'], 1.2, '', 'checking'], [['진짜', 'db.real/entry'], 3]]) }],
    },
    {
      kind: '문제', short: '바뀐 DB', title: '칸 이름을 바꾸자 옛 앱이 멈춥니다',
      body: ['신청 표에는 전화번호가 <code>tel</code>이라는 칸에 있습니다. 민지는 이 이름을 <code>phone</code>으로 바꾸고, <code>phone</code>을 쓰는 v13을 올렸습니다. 그런데 서버가 여러 대라 <strong>한순간에 모두 바뀌지 않습니다</strong>. 아직 v12가 도는 서버가 <code>tel</code>을 찾다가 실패합니다.', '순서를 바꿔 v13을 먼저 올려도 마찬가지입니다. 이번에는 v13이 아직 없는 <code>phone</code>을 찾다가 실패합니다. v13에 문제가 있어 v12로 되돌리려 해도 <code>tel</code>이 이미 없습니다. 코드는 되돌리기 쉽지만 <strong>DB의 모양은 쉽게 되돌아가지 않습니다</strong>.'],
      ...VERSIONS, packets: [call('새 버전', '접수 DB', 0, 'phone'), back('접수 DB', '새 버전', 1.2, '있음'), call('옛 버전', '접수 DB', 2.4, 'tel'), back('접수 DB', '옛 버전', 3.6, '없음')], notes: [say('옛 버전', 4.7, '접수 실패', undefined, 'bad')],
      code: 'ALTER TABLE entry\n  RENAME COLUMN tel TO phone;',
      cards: [{ title: '이름을 바꾼 직후', cols: ['버전', '찾는 칸', '결과'], lines: timeline([[['v13', 'phone', '됨'], 2.2], [['v12', 'tel', '없는 칸'], 4.6, '실패', 'bad']]) }],
    },
    {
      kind: '해결', short: 'DB 먼저 넓히기', title: '더하고, 옮기고, 나중에 뺍니다',
      body: ['이름을 바꾸는 대신 세 번에 나눠 합니다. 먼저 <code>phone</code> 칸을 더합니다. <code>tel</code>이 그대로 있으니 v12는 아무 일 없이 돕니다. 다음으로 v13을 올립니다. v13은 두 칸에 모두 적고, <code>phone</code>이 비었으면 <code>tel</code>을 읽습니다. 모두 v13이 되면 예전 신청의 번호를 <code>phone</code>으로 옮깁니다.', '모든 서버가 <code>phone</code>만 쓰는 v14가 되고, 되돌릴 일도 없겠다 싶을 때 <code>tel</code>을 뺍니다. 이렇게 하면 어느 때에도 옛 버전과 새 버전이 함께 돌 수 있습니다. <strong>넓히고 좁히기</strong>라고 부릅니다. 배포가 세 번으로 늘어나니, 접수를 잠깐 닫아도 되는 때라면 한 번에 바꾸는 편이 쉽습니다.'],
      things: {}, trays: [
        columns('처음', 0, [{ cells: ['이름'] }, { cells: ['tel'] }]),
        columns('넓힌 뒤', -230, [{ cells: ['이름'], at: 0.6, state: '' }, { cells: ['tel'], at: 0.8, state: '' }, { cells: ['phone'], at: 1.1, state: 'new' }]),
        columns('좁힌 뒤', -460, [{ cells: ['이름'], at: 3.4, state: '' }, { cells: ['phone'], at: 3.6, state: 'new' }]),
      ],
      code: 'ALTER TABLE entry  -- 1. 넓히기\n  ADD COLUMN phone TEXT;\nUPDATE entry SET phone = tel; -- 2\nALTER TABLE entry  -- 3. 좁히기\n  DROP COLUMN tel;',
      cards: [{ title: '그때 돌아도 되는 버전', cols: ['때', '버전'], lines: timeline([[['넓힌 뒤', 'v12, v13'], 1.2], [['옮긴 뒤', 'v13, v14'], 2.3], [['좁힌 뒤', 'v14'], 3.7, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '기능 스위치', title: '올려 두고, 여는 날은 따로 정합니다',
      body: ['단체 접수 기능은 3월 1일 10시에 열기로 약속했습니다. 그 시각에 맞춰 배포하다가 실패하면 큰일입니다. 그래서 코드는 며칠 전에 올리되 <strong>스위치로 꺼 둡니다</strong>. 그동안 민지에게만 보이게 해서 진짜 서버에서 시험해 봅니다. 10시가 되면 스위치만 켭니다.', '이렇게 <strong>올리는 일(배포)과 보여 주는 일(공개)을 나눕니다</strong>. 문제가 생기면 다시 배포하지 않고 스위치를 끄면 됩니다. 대신 스위치가 쌓이면 켜고 끈 경우가 너무 많아져 시험하기 어렵습니다. 다 연 기능의 스위치는 곧 코드에서 지웁니다.'],
      ...place({ 참가자들: [0, 0], 민지: [-290, -290], '접수 서버': [0, -290] }, ['참가자들', '접수 서버'], ['민지', '접수 서버']), packets: [call('민지', '접수 서버', 0, '화면'), back('접수 서버', '민지', 1.2, '단체 접수'), call('참가자들', '접수 서버', 1.4, '화면'), back('접수 서버', '참가자들', 2.6, '옛 화면'), call('참가자들', '접수 서버', 4.4, '화면'), back('접수 서버', '참가자들', 5.6, '단체 접수')], notes: [say('접수 서버', 3.8, '10시, 켬')],
      code: {
        JavaScript: 'if (flags.groupEntry || user.isStaff) {\n  showGroupEntry();\n}',
        Python: 'if flags.group_entry or user.is_staff:\n  show_group_entry()',
        Java: 'if (flags.groupEntry()\n    || user.isStaff()) {\n  showGroupEntry();\n}',
        Kotlin: 'if (flags.groupEntry || user.isStaff) {\n  showGroupEntry()\n}',
      },
      cards: [{ title: '단체 접수가 보이나', cols: ['때', '민지', '참가자'], lines: timeline([[['올린 날', '보임', '안 보임'], 3.6, '꺼 둠', 'checking'], [['3월 1일 10시', '보임', '보임'], 6.6, '켬']]) }],
    },
    {
      kind: '개념', short: '짧은 길', title: '작은 서비스는 덜 갖춰도 됩니다',
      body: ['지금까지 본 것을 처음부터 다 갖출 필요는 없습니다. 쓰는 사람이 열 명인 동호회 사이트라면 잠깐 멈춰도 됩니다. 그런 곳에 연습 환경과 스위치까지 두면, 서비스보다 배포하는 장치를 돌보는 데 시간이 더 듭니다.', '그래도 둘은 작을 때부터 지킵니다. <strong>노트북이 아니라 한곳에서 만들어 번호를 붙이는 것</strong>과 <strong>바로 앞 버전으로 되돌릴 수 있는 것</strong>입니다. 처음에 해 두기 쉽고, 사고가 난 날 가장 필요한 것들입니다. 나머지는 멈추면 곤란한 사람이 늘 때 하나씩 더합니다.'],
      things: {}, trays: [blocks('동호회 사이트', [['검사', ''], ['빌드', 'new'], ['진짜', 'new']], { from: 0.2, step: 0.4 }), blocks('마라톤 접수', [['검사', ''], ['빌드', 'new'], ['연습', 'checking'], ['넓힘', 'checking'], ['진짜', 'new'], ['켜기', 'checking']], { from: 1.8, step: 0.4, at: [0, -190], back: true })],
      cards: [{ title: '어디까지 갖출까', cols: ['장치', '동호회', '마라톤'], lines: timeline([[['한곳에서 빌드', '함', '함'], 2.2], [['되돌리기', '함', '함'], 2.6], [['연습 환경', '안 함', '함'], 3, '', 'checking'], [['기능 스위치', '안 함', '함'], 4, '', 'checking']]) }],
    },
    {
      kind: '요약', short: '정리', title: '같은 것을 옮기고, 다른 것은 밖에',
      body: ['<dl class="terms"><dt>빌드</dt><dd>코드를 돌릴 수 있는 묶음으로 만들기</dd><dt>연습 환경</dt><dd>진짜와 비슷하게 두고 먼저 올려 보는 곳</dd><dt>환경 변수</dt><dd>앱을 켤 때 밖에서 건네는 값</dd><dt>넓히고 좁히기</dt><dd>DB에 더하고, 옮기고, 나중에 빼기</dd><dt>기능 스위치</dt><dd>배포와 공개를 나누는 장치</dd></dl>', '접수는 무사히 끝났습니다. 그런데 여섯 달 뒤 청구서를 보니 <strong>아무도 쓰지 않는 연습 서버</strong>의 값이 달마다 나가고 있습니다.'],
      ...line('코드 저장소', '자동 빌드', '보관함', '접수 서버'), packets: [give('코드 저장소', '자동 빌드', 0, '코드'), give('자동 빌드', '보관함', 1.3, 'v14'), give('보관함', '접수 서버', 2.6, 'v14')],
      cards: [{ title: '올리기 전에', lines: still('연습한 것과 같은 묶음인가?', '옛 버전이 함께 돌아도 되나?', '무엇으로 되돌리나?') }],
    },
  ],
};
