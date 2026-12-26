import { answer, ask } from '../../story.js';
import { data, fork, legend, PARTS, still, timeline } from './kit.js';

const ALONE = { ...fork('screen', 'db', 'server'), labels: { screen: '화면 코드', db: '폰 안의 DB' } };
const TWO = { ...fork('registry', 'browser', 'screen'), labels: { registry: '저장소', browser: '상세 화면', screen: '목록 화면' } };

export const parts = {
  id: 'parts',
  title: '앱 안의 일 나누기',
  summary: '화면과 ViewModel과 저장소, 화면 상태, 한 방향 흐름, 한 곳의 진실, 의존성 주입',
  legend,
  steps: [
    {
      kind: '문제', short: '한곳에 다', title: '화면이 사라지면 일도 사라집니다',
      body: ['화면을 그리는 코드 안에서 서버도 부르고 DB에도 저장했습니다. 처음에는 짧고 편합니다.', '그런데 책 목록을 기다리는 사이 사용자가 폰을 돌리면, 시스템은 화면을 없애고 새로 만듭니다. 답이 왔을 때 부탁한 화면은 이미 없습니다. 게다가 이 코드를 시험하려면 화면과 서버와 DB가 모두 있어야 합니다.'],
      ...ALONE, packets: [ask('screen', 'server', 0, '책 목록'), { ...answer('server', 'screen', 2.4, '목록'), stop: 0.6 }], off: { screen: 1.4 }, notes: [{ on: 'screen', at: 1.4, text: '회전, 사라짐', tone: 'bad' }],
      cards: [{ title: '화면 코드가 맡은 일', lines: still('화면 그리기', '서버에 묻기', 'DB에 저장하기', '오류 처리하기') }],
    },
    {
      kind: '해결', short: '세 역할', title: '그리기, 판단, 데이터를 나눕니다',
      body: ['<strong>화면</strong>은 그리기만 합니다. <strong>ViewModel</strong>은 화면에 보여 줄 값을 갖고, 버튼이 눌리면 무엇을 할지 정합니다. 폰을 돌려 화면이 새로 만들어져도 ViewModel은 남아 있습니다. <strong>저장소</strong>(Repository)는 데이터를 서버나 DB에서 가져오고 보관합니다.', '저장소에 책 목록을 부탁한 쪽은 화면이 아니라 ViewModel입니다. 그래서 기다리는 사이 화면이 사라져도 답을 받을 수 있습니다. 새 화면은 ViewModel이 가진 값을 받아 이어서 그립니다.'],
      ...PARTS, packets: [ask('screen', 'controller', 0, '목록 열기'), ask('controller', 'registry', 1.2, '책 목록'), data('registry', 'controller', 3.4, '책 3권'), data('controller', 'screen', 4.6, '책 3권')], off: { screen: [1.6, 2.8] }, notes: [{ on: 'screen', at: 1.6, until: 2.8, text: '회전 중' }],
      cards: [{ title: '맡은 일', cols: ['부분', '하는 일'], lines: still(['화면', '받은 값을 그린다'], ['ViewModel', '보여 줄 값을 갖고 판단한다'], ['저장소', '데이터를 가져오고 보관한다']) }],
    },
    {
      kind: '개념', short: '화면 상태', title: '가능한 모습을 미리 적어 둡니다',
      body: ['목록 화면이 보여 줄 수 있는 모습을 셋으로 정해 둡니다. 불러오는 중, 성공(책이 보임), 실패입니다. ViewModel은 이것을 <strong>화면 상태</strong>라는 값 하나로 만들어 화면에 줍니다.', '“불러오는 중인가”와 “실패했나”를 두 값으로 따로 두면, 둘 다 “예”가 되어 불러오면서 실패한 이상한 화면이 생길 수 있습니다. 값 하나로 묶으면 그런 일이 없고, 실패했을 때 무엇을 보여 줄지도 빠뜨리지 않습니다. 다만 책을 보여 주면서 새로 불러오는 화면이라면, “불러오는 중”을 따로 두는 편이 맞습니다.'],
      ...PARTS, packets: [ask('screen', 'controller', 0, '목록 열기'), data('controller', 'screen', 1.2, '불러오는 중'), ask('controller', 'registry', 1.5, '책 목록'), data('registry', 'controller', 3.4, '책 3권'), data('controller', 'screen', 4.6, '책 3권')],
      cards: [{ title: '화면이 받은 상태', cols: ['상태', '보이는 것'], lines: [{ cells: ['불러오는 중', '도는 동그라미'], at: 2.2, state: 'checking', then: [{ at: 5.6, state: 'passed', note: '끝' }] }, { cells: ['성공', '책 3권'], at: 5.6, state: 'new', note: '지금' }, { cells: ['실패', '다시 시도 버튼'], state: 'passed' }] }],
    },
    {
      kind: '개념', short: '한 방향', title: '일은 올라가고 값은 내려옵니다',
      body: ['저장소를 위, 화면을 아래라고 해 봅시다. “찜하기 하트를 눌렀다”처럼 사용자가 한 일은 화면에서 ViewModel, 저장소로 <strong>올라갑니다</strong>. 바뀐 값은 저장소에서 ViewModel, 화면으로 <strong>내려옵니다</strong>. 이것을 <strong>한 방향 흐름</strong>이라고 합니다.', '화면이 자기가 보여 주는 값을 몰래 고치지 않으니, 값이 이상할 때 찾아볼 곳이 줄어듭니다. 하트도 누르자마자 화면이 켜는 것이 아니라, 저장소에 찜이 기록되고 그 값이 화면까지 내려와야 켜집니다.'],
      ...PARTS, packets: [ask('screen', 'controller', 0, '찜하기'), ask('controller', 'registry', 1.2, '저장'), data('registry', 'controller', 2.6, '찜함'), data('controller', 'screen', 3.8, '찜함')],
      cards: [{ title: '하트를 누르면', cols: ['차례', '일어나는 일'], lines: timeline([[['1. 화면', '눌렸다고 알린다'], 0.2], [['2. ViewModel', '저장을 부탁한다'], 1.2], [['3. 저장소', '찜을 기록한다'], 2.2], [['4. 화면', '하트를 켠다'], 4.8]]) }],
    },
    {
      kind: '문제', short: '저마다 사본', title: '같은 책의 하트가 다릅니다',
      body: ['목록 화면과, 책 한 권을 자세히 보여 주는 상세 화면이 같은 책의 정보를 <strong>따로</strong> 갖고 있습니다. 사용자가 상세 화면에서 하트를 누르자, 상세 화면은 자기가 가진 사본만 고쳤습니다.', '뒤로 돌아온 목록 화면에는 하트가 꺼져 있습니다. 둘 중 어느 쪽이 맞는지 앱도 알 수 없습니다.'],
      ...TWO, notes: [{ on: 'browser', at: 0.6, text: '하트 켜짐' }, { on: 'screen', at: 1.8, text: '하트 꺼짐', tone: 'bad' }],
      cards: [{ title: '같은 책의 하트', cols: ['누가 가진 값', '하트'], lines: [{ cells: ['상세 화면의 사본', '꺼짐'], then: [{ at: 0.6, state: 'new', cells: ['상세 화면의 사본', '켜짐'], note: '고침' }] }, { cells: ['목록 화면의 사본', '꺼짐'], then: [{ at: 1.8, state: 'bad', note: '그대로' }] }] }],
    },
    {
      kind: '해결', short: '한 곳의 진실', title: '주인은 하나, 나머지는 받아 봅니다',
      body: ['찜 정보의 <strong>주인을 저장소 하나로</strong> 정합니다. 고치는 일도 주인만 합니다. 두 화면은 주인이 주는 값을 받아 그리기만 합니다. 이렇게 정한 주인을 <strong>한 곳의 진실</strong>(single source of truth)이라고 합니다.', '상세 화면에서 누르면 저장소가 바뀌고, 저장소가 두 화면 모두에 새 값을 줍니다. 화면과 저장소 사이에 있는 ViewModel은 그림에서 뺐습니다.'],
      ...TWO, packets: [ask('browser', 'registry', 0, '찜하기'), data('registry', 'browser', 1.8, '찜함'), data('registry', 'screen', 1.8, '찜함')], notes: [{ on: 'registry', at: 1, text: '여기만 고침' }],
      cards: [{ title: '같은 책의 하트', cols: ['어디', '하트'], lines: [{ cells: ['저장소 (주인)', '꺼짐'], then: [{ at: 1, state: 'new', cells: ['저장소 (주인)', '켜짐'], note: '고침' }] }, ...['상세 화면', '목록 화면'].map((c) => ({ cells: [c, '꺼짐'], then: [{ at: 2.8, state: 'new', cells: [c, '켜짐'], note: '받음' }] }))] }],
    },
    {
      kind: '개념', short: '밖에서 받기', title: '필요한 것은 만들지 말고 받습니다',
      body: ['ViewModel이 저장소를 직접 만들면, 시험할 때도 진짜 서버를 부릅니다. 그래서 ViewModel은 “저장소가 필요하다”고만 적고, 만드는 일은 밖에서 해 줍니다. 이것이 <strong>의존성 주입</strong>입니다.', '실제 앱에서는 진짜 저장소를, 테스트에서는 늘 같은 답을 주는 가짜 저장소를 넣습니다. ViewModel의 코드는 그대로입니다. 앱이 커지면 Hilt 같은 도구가 대신 만들어 끼워 줍니다.'],
      ...fork('controller', 'serverB', 'registry'), labels: { controller: 'ViewModel', serverB: '가짜 저장소', registry: '진짜 저장소' }, low: true, packets: [ask('controller', 'registry', 0, '책 목록'), answer('registry', 'controller', 1.4, '책 3권'), ask('controller', 'serverB', 3, '책 목록'), answer('serverB', 'controller', 4.4, '늘 2권')], notes: [{ on: 'registry', at: 0.6, until: 2.6, text: '앱에서' }, { on: 'serverB', at: 3.2, text: '테스트에서' }],
      code: 'class BooksViewModel(\n  private val books: BookRepository\n) : ViewModel()',
    },
    {
      kind: '요약', short: '정리', title: '맡은 일이 하나면 고칠 곳도 하나',
      body: ['<dl class="terms"><dt>ViewModel</dt><dd>보여 줄 값을 갖고 판단하는 부분</dd><dt>저장소</dt><dd>데이터를 가져오고 보관하는 부분</dd><dt>한 방향 흐름</dt><dd>사용자가 한 일은 저장소로 올라가고, 바뀐 값은 화면으로 내려오기</dd><dt>한 곳의 진실</dt><dd>데이터마다 하나뿐인 주인</dd><dt>의존성 주입</dt><dd>필요한 것을 밖에서 넣어 주기</dd></dl>', '저장소는 어떻게 값이 바뀔 때마다 화면까지 알려 줄까요? 다음에는 계속 흘러오는 값을 다룹니다.'],
      ...PARTS, packets: [ask('screen', 'controller', 0, '찜하기'), ask('controller', 'registry', 1.2, '저장'), data('registry', 'controller', 2.6, '찜함'), data('controller', 'screen', 3.8, '찜함')],
    },
  ],
};
