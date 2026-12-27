import { still, timeline } from '../kit.js';
import { back, call, give, legend, line, pass, place, round, say } from './kit.js';

const GATE = line('준호', '권한 확인', '사진첩');

export const right = {
  id: 'right',
  title: '해도 되는 일 정하기',
  summary: '번호만 바꾼 부탁, 기본은 거절, 역할과 관계, 확인을 두는 자리, 숨기기와 막기, 늘어난 규칙',
  legend,
  steps: [
    {
      kind: '문제', short: '번호 바꾸기', title: '주소의 숫자만 바꿨더니 보입니다',
      body: ['준호는 초대받은 여행 앨범에서 1203번 사진을 봅니다. 주소 끝에 1203이 적혀 있습니다. 무심코 1204로 바꿔 보니, 초대받지 않은 앨범의 사진이 열렸습니다. 사진첩은 준호가 로그인했는지만 보고, <strong>그 사진을 봐도 되는지는 보지 않았습니다</strong>.', '해킹 도구도 필요 없고 숫자만 바꾸면 됩니다. 이런 실수를 묶어 접근 통제 실패라고 부르는데, 보안 단체 OWASP가 2025년에 꼽은 웹 앱의 위험 목록에서 1위입니다. 번호를 짐작하기 어려운 긴 값으로 바꾸면 찾기는 어려워집니다. 그래도 링크가 새면 그만이니 <strong>확인을 대신하지는 못합니다</strong>.'],
      ...line('준호', '사진첩'), packets: [call('준호', '사진첩', 0, '1203번'), give('사진첩', '준호', 1.2, '사진'), call('준호', '사진첩', 2.8, '1204번'), give('사진첩', '준호', 4.1, '사진')],
      code: "app.get('/photos/:id', (req, res) => {\n  if (!req.user)\n    return res.sendStatus(401);\n  // 봐도 되는 사진인지 묻지 않았다\n  res.send(findPhoto(req.params.id));\n});",
      cards: [{ title: '사진첩의 확인', cols: ['사진', '로그인', '봐도 되나'], lines: timeline([[['1203', '했음', '묻지 않음'], 1, '', ''], [['1204', '했음', '묻지 않음'], 3.9, '남의 사진', 'bad']]) }],
    },
    {
      kind: '해결', short: '기본은 거절', title: '적어 둔 것만 허락합니다',
      body: ['할 수 있는 일마다 규칙을 적고, <strong>맞는 규칙이 없으면 거절</strong>합니다. 사진첩에는 “보기는 앨범의 가족이면”, “지우기는 올린 사람이면”이라는 규칙이 있습니다. 새로 만든 공유 기능에는 깜빡하고 규칙을 적지 않았습니다. 그러면 아무도 공유하지 못합니다.', '불편하지만 안전한 쪽으로 틀린 것입니다. 쓰는 사람이 “공유가 안 돼요”라고 바로 알려 줍니다. 거꾸로 기본이 허락이라면 누구나 남의 사진을 공유할 수 있고, <strong>아무도 불평하지 않아</strong> 오래도록 모릅니다.'],
      things: {}, trays: [
        { label: '준호의 부탁', at: [0, 0], lines: [{ cells: ['보기'], then: [{ at: 1, state: 'new' }] }, { cells: ['지움'], then: [{ at: 1.8, state: 'bad' }] }, { cells: ['공유'], then: [{ at: 2.6, state: 'bad' }] }] },
        { label: '적어 둔 규칙', at: [0, -190], back: true, slots: 3, lines: [{ cells: ['보기'], then: [{ at: 0.6, state: 'checking' }, { at: 1, state: 'new' }] }, { cells: ['지움'], then: [{ at: 1.4, state: 'checking' }, { at: 1.8, state: '' }] }] },
      ],
      code: {
        JavaScript: 'const rules = {\n  view: (me, p) => p.family.has(me),\n  remove: (me, p) => p.owner === me };\nconst can = (me, act, photo) =>\n  rules[act]?.(me, photo) ?? false;',
        Python: "rules = {\n  'view': lambda m, p: m in p.family,\n  'remove': lambda m, p: p.owner == m }\nno = lambda m, p: False\ndef can(me, act, photo):\n  return rules.get(act, no)(me, photo)",
        Java: 'Map<String, BiPredicate<User, Photo>>\n  rules = Map.of(\n    "view", (me, p) -> p.has(me),\n    "remove", (me, p) -> p.by == me);\nboolean can(User me, String act,\n    Photo p) {\n  return rules.getOrDefault(act,\n    (m, x) -> false).test(me, p); }',
        Kotlin: 'val rules = mapOf<String, Rule>(\n  "view" to { m, p -> m in p.family },\n  "remove" to { m, p -> p.owner == m })\nfun can(me: User, act: String,\n    photo: Photo) =\n  rules[act]?.invoke(me, photo)\n    ?: false',
      },
      cards: [{ title: '민지가 올린 사진에 준호가', cols: ['하려는 일', '규칙'], lines: timeline([[['보기', '가족이면 됨'], 1, '됨'], [['지우기', '올린 사람이면 됨'], 1.8, '안 됨', 'bad'], [['공유', '없음'], 2.6, '안 됨', 'bad']]) }],
    },
    {
      kind: '개념', short: '역할', title: '하는 일이 같은 사람을 묶습니다',
      body: ['사진첩에는 신고를 처리하는 직원도 있고, 구경만 하는 손님도 있습니다. 사람마다 할 수 있는 일을 하나하나 적으면 끝이 없습니다. 그래서 “직원”, “회원”, “손님” 같은 <strong>역할</strong>을 만들고, 할 수 있는 일은 역할에 적습니다. 사람에게는 역할만 줍니다. 이 방법을 <strong>RBAC</strong>라고 부릅니다.', '서연이 직원이 되면 역할만 바꾸면 되고, 그만두면 역할만 거둡니다. 누가 무엇을 할 수 있는지 한눈에 보입니다. 하지만 역할만으로는 답하지 못하는 물음이 있습니다. 민지와 준호는 똑같은 회원인데, <strong>이 사진</strong>을 지워도 되는 사람은 누구일까요?'],
      things: {}, trays: [
        { label: '사람', at: [0, 0], lines: [['서연', '직원'], ['민지', '회원'], ['준호', '회원'], ['유나', '손님']].map((cells) => ({ cells })) },
        { label: '역할', at: [0, -190], back: true, lines: ['직원', '회원', '손님'].map((n, i) => ({ cells: [n], then: [{ at: [0.8, 1.4, 2.6][i], state: ['checking', 'new', ''][i] }] })) },
      ],
      joins: [{ from: [0, 0], to: [1, 0], at: 0.8 }, { from: [0, 1], to: [1, 1], at: 1.4 }, { from: [0, 2], to: [1, 1], at: 2 }, { from: [0, 3], to: [1, 2], at: 2.6 }],
      cards: [{ title: '역할이 할 수 있는 일', cols: ['역할', '할 수 있는 일'], lines: timeline([[['직원', '신고된 사진 가리기'], 0.8, '', 'checking'], [['회원', '앨범 만들기, 올리기'], 1.4], [['손님', '공개 앨범 보기'], 2.6, '', '']]) }],
    },
    {
      kind: '해결', short: '주인과 관계', title: '사람과 사진의 사이를 봅니다',
      body: ['준호가 1203번 사진을 봐도 될까요? 사진첩은 <strong>이어진 길</strong>을 찾습니다. 준호는 여행 앨범의 가족이고, 1203번은 여행 앨범에 들어 있습니다. 길이 이어지니 보여 줍니다. 1204번은 육아 앨범에 있고 준호는 그 앨범의 가족이 아닙니다. 길이 없으니 거절합니다.', '이렇게 사람과 물건의 <strong>관계</strong>로 정하는 방법을 ReBAC라고 합니다. 가장 간단한 관계는 “올린 사람”, 곧 주인입니다. 시간이나 장소처럼 그때그때의 조건까지 넣는 방법은 ABAC라고 합니다. 실제로는 섞어 씁니다. 직원인지는 역할로 보고, 어느 사진인지는 관계로 봅니다.'],
      things: {}, trays: [
        { label: '사람', at: [0, 0], lines: [{ cells: ['준호', '여행'], then: [{ at: 0.4, state: 'checking' }] }] },
        { label: '앨범', at: [0, -170], lines: [{ cells: ['여행', '1203'], then: [{ at: 1, state: 'new' }] }, { cells: ['육아', '1204'], then: [{ at: 2.4, state: 'passed' }] }] },
        { label: '사진', at: [0, -340], back: true, lines: [{ cells: ['1203'], then: [{ at: 1.7, state: 'new' }] }, { cells: ['1204'], then: [{ at: 2.8, state: 'bad' }] }] },
      ],
      joins: [{ from: [0, 0], to: [1, 0], at: 0.7 }, { from: [1, 0], to: [2, 0], at: 1.4 }, { from: [1, 1], to: [2, 1], at: 2.4 }],
      cards: [{ title: '준호가 봐도 되나', cols: ['사진', '이어진 길'], lines: timeline([[['1203', '준호 → 여행 → 1203'], 1.7, '됨'], [['1204', '육아 앨범에서 끊김'], 2.8, '안 됨', 'bad']]) }],
    },
    {
      kind: '해결', short: '한곳에서', title: '들어오는 길마다 확인합니다',
      body: ['사진 보기에 확인을 넣었더니 이번에는 내려받기로 샙니다. 같은 사진에 닿는 길이 여럿이기 때문입니다. 보기, 내려받기, 목록, 작은 그림, 휴대폰 앱이 쓰는 주소가 모두 길입니다. <strong>하나만 빠뜨려도 뚫립니다.</strong> 그래서 확인을 화면마다 따로 적지 않고, 모든 부탁이 지나는 한곳에 둡니다.', '사진을 꺼내는 코드에 확인을 녹이는 것도 좋은 방법입니다. 아래 SQL은 처음부터 부탁한 사람이 가족인 앨범의 사진만 찾습니다. 볼 수 없는 사진은 없는 사진과 똑같이 나옵니다. 이때 <code>404</code>로 답하면 그 번호의 사진이 있는지조차 알려 주지 않습니다.'],
      ...GATE, packets: [...pass(['준호', '권한 확인', '사진첩'], 0, '보기'), ...pass(['준호', '권한 확인', '사진첩'], 1.6, '내려받기'), call('준호', '권한 확인', 3.2, '남의 사진'), back('권한 확인', '준호', 4.5, '404')], notes: [say('권한 확인', 4.3, '길이 달라도 여기')],
      code: 'SELECT p.* FROM photos p\nJOIN family f ON f.album = p.album\nWHERE p.id = ? AND f.person = ?',
      cards: [{ title: '권한 확인을 지난 부탁', cols: ['부탁', '결과'], lines: timeline([[['1203 보기', '사진첩으로'], 1.1], [['1203 내려받기', '사진첩으로'], 2.7], [['1204 내려받기', '돌려보냄'], 4.3, '404', 'bad']]) }],
    },
    {
      kind: '문제', short: '숨긴 단추', title: '안 보인다고 못 하는 것은 아닙니다',
      body: ['화면을 만드는 사람이 준호에게는 “지우기” 단추를 감췄습니다. 준호의 화면에는 단추가 없으니 막은 것처럼 보입니다. 하지만 단추가 하는 일은 결국 <strong>서버에 부탁을 보내는 것</strong>입니다. 화면을 거치지 않고 같은 부탁을 직접 보낼 수도 있습니다. 화면의 코드는 준호의 컴퓨터에서 돌고, 준호가 고칠 수 있습니다.', '단추를 숨기는 것은 헷갈리지 않게 하는 <strong>친절</strong>이고, 막는 일은 서버가 합니다. 서버가 확인하지 않으면 사진은 지워집니다. “화면에서 이미 확인했으니 괜찮다”라는 생각이 가장 위험합니다. 부탁에 함께 온 “나는 관리자” 같은 글도 믿지 말고, 서버가 직접 찾아봅니다.'],
      ...place({ '사진첩 화면': [-290, 0], 준호: [0, 0], 사진첩: [0, -290] }, ['준호', '사진첩 화면'], ['준호', '사진첩']),
      packets: [call('준호', '사진첩 화면', 0, '지우기?'), back('사진첩 화면', '준호', 1.2, '단추 없음'), call('준호', '사진첩', 2.8, '지워 줘'), back('사진첩', '준호', 4.2, '지웠어요')], notes: [say('사진첩', 3.9, '확인 안 함', undefined, 'bad')],
      cards: [{ title: '준호가 지우려는 사진', cols: ['가는 길', '결과'], lines: timeline([[['화면의 단추', '단추가 안 보임'], 1.1, '', 'passed'], [['서버에 직접', '사진이 지워짐'], 3.9, '뚫림', 'bad']]) }],
    },
    {
      kind: '개념', short: '늘어난 규칙', title: '역할이 곱절로 늘면 멈춥니다',
      body: ['역할로 모든 것을 풀려고 하면 이름이 점점 길어집니다. “회원”으로 시작해 “여행 앨범 회원”, “여행 앨범 보기만 하는 회원”이 생깁니다. 앨범마다 역할을 만드는 셈입니다. 이때는 역할을 더 만들지 말고, <strong>어느 앨범인지는 관계로</strong> 옮깁니다.', '규칙은 한 파일에 모으고, 될 일뿐 아니라 <strong>안 되어야 할 일</strong>도 테스트로 적습니다. 거절한 기록을 남기면 번호를 바꿔 가며 훑는 사람도 보입니다. 규칙만 다루는 도구도 있지만 처음부터 들일 필요는 없습니다. 작은 서비스는 역할 두어 개와 주인 확인이면 넉넉합니다.'],
      things: {}, trays: [
        { label: '역할만 쓰면', at: [0, -280], stack: true, lines: ['회원', '여행 회원', '여행 보기만', '육아 회원', '육아 보기만'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.4, state: i ? 'bad' : '' })) },
        { label: '관계와 나누면', at: [0, 0], stack: true, lines: ['회원', '앨범의 가족', '올린 사람'].map((n, i) => ({ cells: [n], at: 2.6 + i * 0.4, state: i ? 'new' : '' })) },
      ],
      cards: [{ title: '앨범이 백 개가 되면', cols: ['방법', '적을 것'], lines: timeline([[['앨범마다 역할', '역할 200개'], 2, '계속 늘어남', 'bad'], [['역할과 관계', '역할 1개, 관계 2가지'], 3.5, '그대로']]) }],
    },
    {
      kind: '요약', short: '정리', title: '서버에서, 매번, 적힌 것만',
      body: ['<dl class="terms"><dt>기본은 거절</dt><dd>맞는 규칙이 없으면 안 됩니다</dd><dt>역할(RBAC)</dt><dd>하는 일이 같은 사람을 묶어 정하기</dd><dt>관계(ReBAC)</dt><dd>주인이나 가족처럼 그 물건과의 사이로 정하기</dd><dt>확인하는 자리</dt><dd>화면이 아니라 서버의 한곳</dd></dl>', '여기까지는 모두 사진첩 안의 사람 이야기였습니다. 그런데 민지가 <strong>다른 회사</strong>인 인화 가게에 사진 몇 장만 보여 주고 싶다면 어떻게 할까요?'],
      ...GATE, packets: round(['준호', '권한 확인', '사진첩'], 0, '1203번', '사진'),
      cards: [{ title: '부탁이 올 때마다', lines: still('누가 부탁했나', '어느 사진인가', '둘 사이에 규칙이 있나', '없으면 거절') }],
    },
  ],
};
