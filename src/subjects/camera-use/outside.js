import { answer, ask } from '../../story.js';
import { timeline } from '../kit.js';
import { frames, image, press, roles, SCENE } from './kit.js';

const PHOTO = { ...SCENE.legend, write: '사진' };
const TALK = { ask: '요청', answer: '결과' };
const { sensor, ...VIEW } = SCENE.things; // 센서를 뺀 미리보기 배치
const LINES = [['camapp', 'service'], ['service', 'hal'], ['service', 'screen']];
// 메신저가 시스템을 거쳐 카메라 앱에 사진을 맡긴다
const ERRAND = { legend: PHOTO, things: { browser: [0, 0], sysserver: [0, -280], camapp: [0, -560], file: [-290, -560] }, links: [['browser', 'sysserver'], ['sysserver', 'camapp'], ['camapp', 'file']], labels: { browser: '메신저', file: '사진 파일' } };
const errand = [ask('browser', 'sysserver', 0, '찍어 줘'), ask('sysserver', 'camapp', 1.2, '찍어 줘'), image('camapp', 'file', 3.4, '저장'), answer('camapp', 'sysserver', 4.6, '찍었음'), answer('sysserver', 'browser', 5.8, '찍었음')];
const ASKING = { legend: TALK, things: { browser: [0, 0], sysserver: [0, -280], minji: [0, -560] }, links: [['browser', 'sysserver'], ['sysserver', 'minji']], labels: { browser: '메신저' } };

export const outside = {
  id: 'outside',
  title: '카메라 앱 밖에서 일어나는 일',
  summary: '메신저, 권한, 잠금 화면, 카메라 차단, 화면 돌리기, 갤러리까지',
  legend: SCENE.legend,
  steps: [
    {
      kind: '개념', short: '맡기기', title: '메신저가 카메라 앱에 부탁합니다',
      body: ['민지가 메신저에서 카메라 버튼을 누르니 카메라 앱이 열립니다. 메신저가 직접 찍지 않고 <strong>“사진 한 장 찍어 줘”</strong>라고 맡긴 것입니다. 앱이 다른 앱에 일을 맡기는 이런 쪽지를 <strong>인텐트</strong>라고 합니다.', '쪽지는 안드로이드의 시스템 서버를 거쳐 카메라 앱에 갑니다. 카메라 앱은 메신저가 알려 준 자리에 사진을 저장하고 “찍었다”고 답합니다. Android 11부터 이 부탁은 <strong>폰에 처음부터 들어 있던</strong> 카메라 앱만 받습니다. 카메라 앱이 사진을 찍는 과정은 그림에서 줄였습니다.'],
      ...ERRAND, packets: errand, notes: [{ on: 'camapp', at: 2.3, until: 4.4, text: '민지가 찍음' }],
      cards: roles(['메신저', '저장할 자리를 주며 부탁', 0], ['시스템 서버', '카메라 앱을 열어 줌', 1], ['카메라 앱', '찍어서 저장', 2.2], ['메신저', '그 자리의 사진을 읽음', 6.8]),
    },
    {
      kind: '개념', short: '직접 열기', title: '앱 안에서 바로 찍기도 합니다',
      body: ['다른 메신저는 카메라 앱으로 넘어가지 않고, 대화창 안에서 바로 찍습니다. 이때는 메신저가 카메라 서비스에 <strong>직접 부탁해</strong> 카메라를 엽니다. 앞 레슨에서 카메라 앱이 한 일을 메신저가 모두 합니다.', '화면을 마음대로 꾸밀 수 있지만 할 일이 많고, <strong>카메라 권한</strong>도 받아야 합니다. 맡기는 방식은 카메라 앱이 대신 찍으므로 보통 권한이 필요 없습니다. 열렸다는 답과 센서는 그림에서 줄였습니다.'],
      things: { browser: [0, 0], service: [0, -280], hal: [0, -560], screen: [-290, -280] }, links: [['browser', 'service'], ['service', 'hal'], ['service', 'screen']], labels: { browser: '메신저' },
      packets: [ask('browser', 'service', 0, '열기'), ask('service', 'hal', 1.1, '열기'), ask('browser', 'service', 2.4, '반복 요청'), ask('service', 'hal', 3.5, '반복 요청'), ...frames(4.8, 3, 0.5, '번호표')], notes: [{ on: 'service', at: 1, until: 2.1, text: '권한 확인' }],
      cards: [{ title: '두 가지 방법', cols: ['', '맡기기', '직접 열기'], lines: [['찍는 화면', '카메라 앱의 것', '메신저의 것'], ['카메라 권한', '보통 필요 없음', '필요함'], ['메신저가 할 일', '적음', '많음']].map((cells) => ({ cells })) }],
    },
    {
      kind: '개념', short: '권한 창', title: '허락은 시스템이 대신 묻습니다',
      body: ['메신저가 카메라를 직접 열려면 먼저 민지의 허락을 받아야 합니다. “사진을 찍도록 허용할까요?”라는 창은 메신저가 만든 것이 아닙니다. 메신저가 부탁하면 <strong>시스템이 띄웁니다</strong>. 그래서 앱이 창의 내용을 바꾸거나 허락받은 척할 수 없습니다.', '“이번만”을 고르면 앱을 떠나고 얼마 뒤 허락이 사라집니다. 창을 띄우는 일은 시스템 안에서도 권한을 맡은 앱이 하지만, 그림에서는 시스템 서버 하나로 줄였습니다.'],
      ...ASKING, packets: [ask('browser', 'sysserver', 0, '권한 주세요'), ask('sysserver', 'minji', 1.2, '허용할까요?'), answer('minji', 'sysserver', 3.2, '허용'), answer('sysserver', 'browser', 4.4, '허용됨')], notes: [{ on: 'minji', at: 2.2, until: 3.1, text: '고르는 중' }],
      cards: [{ title: '민지가 고를 수 있는 것', cols: ['고르면', '언제까지'], lines: [{ cells: ['앱 사용 중에만', '끌 때까지'], then: [{ at: 3.2, state: 'new', note: '고름' }] }, { cells: ['이번만', '떠나고 잠시 뒤까지'] }, { cells: ['허용 안 함', '못 엶'] }] }],
    },
    {
      kind: '문제', short: '거절하면', title: '두 번 거절하면 창이 안 뜹니다',
      body: ['민지가 “허용 안 함”을 눌렀습니다. 메신저가 다시 부탁할 수는 있지만, Android 11부터는 <strong>두 번 거절하면</strong> 시스템이 더 묻지 않고 바로 거절합니다. 싫다는 사람을 계속 조르지 못하게 한 것입니다.', '이제 켜려면 민지가 <strong>설정에서 직접</strong> 바꿔야 합니다. 그래서 앱은 왜 카메라가 필요한지 먼저 설명하고, 거절해도 글 보내기 같은 나머지 기능은 그대로 쓸 수 있게 둡니다.'],
      ...ASKING, packets: [ask('browser', 'sysserver', 0, '권한 주세요'), answer('sysserver', 'browser', 1.6, '거절')], notes: [{ on: 'sysserver', at: 1, text: '묻지 않음', tone: 'bad' }],
      cards: [{ title: '메신저가 부탁할 때마다', cols: ['차례', '시스템이 하는 일'], lines: [{ cells: ['첫 번째', '창을 띄움'], note: '거절' }, { cells: ['두 번째', '창을 띄움'], note: '거절' }, { cells: ['세 번째', '바로 거절'], at: 1.6, state: 'bad', note: '창 없음' }] }],
    },
    {
      kind: '개념', short: '잠금 화면', title: '잠긴 채로 카메라만 열립니다',
      body: ['민지가 잠긴 폰의 전원 버튼을 두 번 눌러 카메라를 켭니다. 폰의 잠금이 풀린 것이 아닙니다. 카메라 앱의 화면 하나가 <strong>잠금 화면 위에</strong> 뜬 것입니다.', '이때 시스템은 “잠긴 상태로 열어 줘”라고 따로 적어 보냅니다. 그러면 카메라 앱은 <strong>지금 찍은 사진만</strong> 보여 주고, 전에 찍은 사진은 잠금을 풀어야 보여 줍니다. 남이 폰을 주워 카메라를 켜도 앨범은 볼 수 없는 까닭입니다. 버튼으로 켜는 방법은 폰마다 다릅니다.'],
      legend: TALK, things: { sysserver: [0, 0], camapp: [0, -280], service: [0, -560], hal: [0, -840] }, links: [['sysserver', 'camapp'], ['camapp', 'service'], ['service', 'hal']],
      packets: [ask('sysserver', 'camapp', 0, '잠긴 채로'), ...press(1.2, '열기'), answer('hal', 'service', 3.5, '열림'), answer('service', 'camapp', 4.6, '열림')], notes: [{ on: 'camapp', at: 5.7, text: '촬영 가능' }],
      cards: [{ title: '잠긴 채로 볼 수 있나', cols: ['사진', '보이나'], lines: timeline([[['방금 찍은 사진', '보임'], 5.7], [['전에 찍은 사진', '잠금을 풀어야'], 6.1, '가림', 'passed']]) }],
    },
    {
      kind: '개념', short: '초록 표시', title: '누가 카메라를 쓰는지 알려 줍니다',
      body: ['Android 12부터는 앱이 카메라를 쓰는 동안 화면 위쪽에 <strong>초록 표시</strong>가 뜹니다. 빠른 설정을 내려 이 표시를 누르면 어느 앱이 쓰는지 나옵니다.', '표시는 앱이 띄우는 것이 아닙니다. 카메라 서비스가 “이 앱이 쓰기 시작했다”고 시스템 서버에 적으면, 시스템이 그것을 보고 띄웁니다. 그래서 <strong>앱이 숨길 수 없습니다</strong>. 화면 위쪽을 그리는 시스템 UI는 그림에서 줄였습니다.'],
      legend: TALK, things: { camapp: [0, 0], service: [0, -280], sysserver: [0, -560], screen: [-290, -560] }, links: [['camapp', 'service'], ['service', 'sysserver'], ['sysserver', 'screen']],
      packets: [ask('camapp', 'service', 0, '열기'), ask('service', 'sysserver', 1.2, '쓰기 시작'), ask('sysserver', 'screen', 2.4, '표시 켜기')], notes: [{ on: 'screen', at: 3.4, text: '초록 표시' }],
      cards: roles(['앱', '카메라 열기 부탁', 0], ['카메라 서비스', '누가 쓰는지 알림', 1.1], ['시스템 서버', '사용 기록에 적음', 2.2], ['화면', '초록 표시가 보임', 3.4]),
    },
    {
      kind: '개념', short: '카메라 차단', title: '스위치를 끄면 검은 화면만 갑니다',
      body: ['민지가 빠른 설정에서 <strong>카메라 차단</strong>을 켭니다. 권한은 앱 하나를 막지만, 이 스위치는 모든 앱을 한꺼번에 막습니다. Android 12부터이고 지원하는 폰에만 있습니다.', '쓰고 있던 앱이 꼭 꺼지는 것은 아닙니다. 카메라 서비스가 진짜 장면 대신 <strong>검은 이미지</strong>가 가게 합니다. 앱은 오류를 받지 않을 수 있어서, 고장으로 여기기 쉽습니다. 차단한 채로 카메라를 쓰는 앱을 열면 시스템이 “차단되어 있다”고 알려 줍니다.'],
      things: { ...VIEW, sysserver: [290, -280] }, links: [...LINES, ['sysserver', 'service']],
      packets: [...frames(0, 1, 0, '평소 장'), ask('sysserver', 'service', 1.6, '차단'), ask('service', 'hal', 2.8, '검게'), ...frames(4.1, 2, 0.6, '검은 장')], notes: [{ on: 'screen', at: 6.2, text: '검은 화면' }],
      cards: [{ title: '카메라를 막는 두 가지', cols: ['', '권한', '차단 스위치'], lines: [['막는 앱', '고른 앱 하나', '모든 앱'], ['앱이 겪는 일', '열지 못함', '검은 이미지']].map((cells) => ({ cells })) }],
    },
    {
      kind: '개념', short: '돌리고 펼치기', title: '화면이 바뀌면 다시 맞춥니다',
      body: ['민지가 폰을 옆으로 돌립니다. 접는 폰이라면 펼쳐서 큰 화면으로 옮겨 갑니다. 시스템은 화면의 방향과 크기가 바뀌었다고 알리고, 따로 정해 두지 않은 앱은 <strong>화면을 새로 만듭니다</strong>. 이때 카메라도 닫았다가 다시 여는 앱이 많아 잠깐 끊깁니다.', '센서는 폰에 붙은 채 그대로이므로, 앱은 이미지를 <strong>몇 도 돌리고 어떻게 자를지</strong> 다시 계산합니다. 이것을 빠뜨리면 미리보기가 눕거나 길쭉해집니다. 카메라를 켜 둔 채 화면만 바꾸도록 만든 앱은 덜 끊깁니다. 다시 여는 과정은 한 번으로 줄였습니다.'],
      things: { ...VIEW, sysserver: [-290, 0] }, links: [...LINES, ['sysserver', 'camapp']],
      packets: [ask('sysserver', 'camapp', 0, '화면 바뀜'), ...press(2.4, '다시 열기'), ...frames(4.9, 2, 0.6, '새 장면')], notes: [{ on: 'camapp', at: 1.1, until: 2.3, text: '화면 새로' }, { on: 'screen', at: 3.4, until: 6.9, text: '잠깐 끊김' }],
      cards: roles(['시스템 서버', '방향과 크기를 알림', 0], ['앱', '화면을 새로 만듦', 1], ['앱', '돌릴 각도 다시 계산', 1.6], ['앱', '카메라를 다시 엶', 2.4], ['화면', '바르게 선 미리보기', 7]),
    },
    {
      kind: '개념', short: '갤러리', title: '다 쓴 사진만 갤러리에 보입니다',
      body: ['찍은 사진은 갤러리 앱에 저절로 나타납니다. 카메라 앱이 갤러리에 직접 보내는 것이 아닙니다. 둘 사이에는 폰의 사진과 동영상 목록을 맡은 <strong>미디어 저장소</strong>(MediaStore)가 있습니다.', '카메라 앱은 먼저 자리를 만들고 <strong>“아직 쓰는 중”</strong>이라고 표시합니다. 다 쓰고 표시를 지우면 그때부터 다른 앱에도 보입니다. 반쯤 저장된 사진이 갤러리에 뜨지 않는 까닭입니다. 갤러리는 목록이 바뀌었다는 알림을 받고 새 사진을 읽습니다.'],
      legend: PHOTO, things: { camapp: [0, 0], docs: [0, -280], photos: [0, -560] }, links: [['camapp', 'docs'], ['docs', 'photos']], labels: { docs: '미디어 저장소' },
      packets: [ask('camapp', 'docs', 0, '새 자리'), answer('docs', 'camapp', 1.2, '여기'), image('camapp', 'docs', 2.4, '사진'), ask('camapp', 'docs', 3.7, '다 씀'), ask('docs', 'photos', 4.9, '목록 바뀜'), image('docs', 'photos', 6.4, '새 사진')],
      cards: [{ title: '미디어 저장소의 목록', cols: ['사진', '다른 앱에'], lines: [{ cells: ['어제 사진', '보임'] }, { cells: ['방금 사진', '안 보임'], at: 1, state: 'checking', note: '쓰는 중', then: [{ at: 4.7, state: 'new', cells: ['방금 사진', '보임'], note: '다 씀' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '앱 사이는 시스템이 이어 줍니다',
      body: ['<dl class="terms"><dt>인텐트</dt><dd>다른 앱에 일을 맡기는 쪽지</dd><dt>권한 창</dt><dd>시스템이 묻고, 두 번 거절하면 더 묻지 않습니다</dd><dt>차단 스위치</dt><dd>모든 앱에 검은 이미지만 가게 합니다</dd><dt>미디어 저장소</dt><dd>다 쓴 사진만 다른 앱에 보여 줍니다</dd></dl>', '카메라 서비스와 HAL의 속이 궁금하다면 “안드로이드 카메라” 주제로 이어 가세요.'],
      ...ERRAND, packets: errand,
    },
  ],
};
