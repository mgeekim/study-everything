import { answer, ask } from '../../story.js';
import { fork, marked, process, row, stack, still, timeline } from '../kit.js';
import { data, legend } from './kit.js';

const LAYERS = [['커널', '메모리, 프로세스, 드라이버'], ['HAL', '부품을 다루는 제조사 코드'], ['ART', '앱의 코드를 실행'], ['프레임워크', '앱이 쓰는 기능의 창구'], ['앱', '홈, 전화, 내가 설치한 앱']];
const SERVICES = [['액티비티 관리', '앱과 화면의 상태'], ['창 관리', '창의 자리와 순서'], ['패키지 관리', '설치된 앱과 권한'], ['전원 관리', '화면과 절전']];

export const map = {
  id: 'map',
  title: '한눈에 보는 안드로이드',
  summary: '다섯 층, 앱마다 따로인 방, 시스템 서버, 네 가지 구성 요소, 인텐트',
  legend,
  steps: [
    {
      kind: '문제', short: '하나뿐인 폰', title: '앱은 수십 개, 화면은 하나',
      body: ['사진 앱도 지도 앱도 화면과 카메라, 배터리를 쓰고 싶어 합니다. 저마다 마음대로 쓰면 서로 가리고, 배터리는 금세 닳습니다.', '누군가 <strong>차례를 정하고 나눠 줘야</strong> 합니다. 안드로이드가 바로 그 일을 합니다.'],
      ...fork('screen', 'photos', 'maps'), packets: [ask('photos', 'screen', 0.3, '그릴래요'), ask('maps', 'screen', 0.6, '그릴래요')], notes: [{ on: 'screen', at: 1.7, text: '누구 먼저?', tone: 'bad' }],
    },
    {
      kind: '개념', short: '다섯 층', title: '리눅스 위에 쌓은 층',
      body: ['맨 아래에는 리눅스 <strong>커널</strong>이 있고, 그 위에 하드웨어를 다루는 HAL, 앱의 코드를 실행하는 ART가 있습니다.', '<strong>프레임워크</strong>는 안드로이드가 앱에 내놓은 기능 모음이고, 앱은 이 기능만 부릅니다. 부품을 다루는 일은 아래층이 맡으므로, 폰마다 부품이 달라도 같은 앱이 돌아갑니다. 여기서는 큰 덩어리만 나눠 그렸습니다.'],
      things: {}, trays: [stack('안드로이드', [0, 0], LAYERS.map(([name], i) => ({ cells: [name], at: 0.4 + i * 0.5, state: '' })))],
      cards: [{ title: '아래층부터', cols: ['층', '맡은 일'], lines: LAYERS.map((cells, i) => ({ cells, at: 0.4 + i * 0.5 })) }],
    },
    {
      kind: '개념', short: '각자의 방', title: '앱은 저마다 자기 방에 삽니다',
      body: ['실행 중인 프로그램을 <strong>프로세스</strong>라고 합니다. 앱은 저마다 다른 프로세스로 돌아가고, 앱을 구별하는 번호(UID)도 다릅니다. 커널이 앱 사이를 벽처럼 막아, 지도 앱은 사진 앱의 메모리도 파일도 볼 수 없습니다.', '이렇게 나눠진 방을 <strong>샌드박스</strong>라고 합니다. 앱 하나가 멈춰도 다른 앱은 그대로 돌아갑니다.'],
      things: { maps: [0, 0], photos: [0, -300] }, links: [['maps', 'photos']], zones: [process('UID 10152', 0), { label: 'UID 10148', at: [-88, -388, 88, -212], side: true }],
      packets: [{ ...ask('maps', 'photos', 0.5, '사진 좀'), stop: 0.45 }], notes: [{ on: 'photos', at: 1.4, text: '커널이 막음' }],
      cards: [{ title: '앱마다 받은 번호 (예)', cols: ['앱', 'UID'], lines: still(['사진 앱', '10148'], ['지도 앱', '10152']) }],
    },
    {
      kind: '해결', short: '시스템 서버', title: '관리자들이 모인 프로세스',
      body: ['폰 안에는 창, 앱, 전원, 알림을 하나씩 맡아 관리하는 프로그램들이 있습니다. 이 관리자들은 <strong>시스템 서버</strong>라는 프로세스 하나에 모여 있습니다.', '앱은 화면을 직접 차지하지 않고, 그림을 그릴 자리인 창을 달라고 관리자에게 부탁합니다. 관리자는 모두의 부탁을 보고 차례와 자리를 정합니다.'],
      ...fork('sysserver', 'photos', 'maps'), packets: [ask('photos', 'sysserver', 0, '창 주세요'), ask('maps', 'sysserver', 0.5, '창 주세요'), answer('sysserver', 'photos', 2, '앞에'), answer('sysserver', 'maps', 2.5, '뒤에')],
      cards: [{ title: '시스템 서버의 관리자 (일부)', cols: ['이름', '맡은 것'], lines: still(...SERVICES) }],
    },
    {
      kind: '개념', short: '구성 요소', title: '앱에는 들어가는 문이 넷입니다',
      body: ['안드로이드 앱에는 시작점이 하나가 아닙니다. 시스템은 필요할 때 앱의 <strong>구성 요소</strong> 하나를 골라 켭니다.', '앱을 만드는 사람은 앱에 있는 구성 요소를 모두 <strong>매니페스트</strong>라는 설명서에 적어 둡니다. 앱이 꺼져 있어도 시스템이 무엇을 켤 수 있는지 알기 위해서입니다.'],
      ...row('sysserver', 'photos'), packets: [ask('sysserver', 'photos', 0.2, '켜 주세요')],
      cards: [{ title: '네 가지 구성 요소', cols: ['이름', '쓰임'], lines: timeline([[['액티비티', '화면 하나'], 1.2], [['서비스', '화면 없이 하는 일'], 1.7], [['리시버', '널리 알린 소식에 반응'], 2.2], [['프로바이더', '다른 앱에 데이터 주기'], 2.7]]) }],
    },
    {
      kind: '개념', short: '인텐트', title: '하고 싶은 일을 적어 보냅니다',
      body: ['지도에 올릴 사진을 사용자가 고르게 하고 싶을 때, 지도 앱이 사진 앱을 직접 부르지 않아도 됩니다. “사진 고르기”라고 적은 쪽지인 <strong>인텐트</strong>를 시스템에 맡깁니다.', '시스템은 그 일을 할 수 있는 앱을 찾아 켜고, 고른 사진을 지도 앱에 돌려줍니다. 어느 앱의 어느 화면을 켤지 콕 집어 적은 것은 명시적 인텐트라고 합니다.'],
      ...row('maps', 'sysserver', 'photos'), packets: [ask('maps', 'sysserver', 0, '사진 고르기'), ask('sysserver', 'photos', 1.8, '켜기'), answer('photos', 'sysserver', 3.4, '사진'), answer('sysserver', 'maps', 4.6, '사진')],
      cards: [{ title: '“사진 고르기”를 할 수 있나?', lines: marked([['사진 앱', 1.4, '있음'], ['시계 앱', 1.4, '없음', 'passed']]) }],
    },
    {
      kind: '개념', short: '권한', title: '중요한 것은 사용자에게 묻습니다',
      body: ['위치나 카메라처럼 민감한 기능은 앱이 <strong>권한</strong>을 받아야 씁니다. 앱은 필요한 권한을 매니페스트에 미리 적어 두고, 그 기능을 쓰려는 순간에 시스템을 통해 사용자에게 묻습니다.', '사용자는 “이번만” 허용하거나, 한번 준 권한을 나중에 거둘 수도 있습니다. 앱은 거절당했을 때도 나머지 기능이 돌아가게 만듭니다.'],
      ...row('maps', 'sysserver', 'minji'), labels: { minji: '사용자' }, packets: [ask('maps', 'sysserver', 0, '위치?'), ask('sysserver', 'minji', 1.2, '괜찮나요?'), answer('minji', 'sysserver', 2.8, '허용'), answer('sysserver', 'maps', 4, '허용')],
      cards: [{ title: '지도 앱의 권한', cols: ['기능', '상태'], lines: [{ cells: ['인터넷', '묻지 않고 허용'] }, { cells: ['위치', '아직 없음'], then: [{ at: 1.2, state: 'checking', note: '', cells: ['위치', '묻는 중'] }, { at: 3.8, state: 'new', note: '허용', cells: ['위치', '사용할 때만'] }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '방은 따로, 부탁은 한곳으로',
      body: ['<dl class="terms"><dt>샌드박스</dt><dd>앱마다 나눠진 프로세스와 UID</dd><dt>시스템 서버</dt><dd>창, 앱, 전원을 맡은 관리자들</dd><dt>구성 요소</dt><dd>시스템이 앱에 들어가는 네 가지 문</dd><dt>인텐트</dt><dd>하고 싶은 일을 적은 쪽지</dd></dl>', '시스템 서버와 관리자들은 언제 켜졌을까요? 다음에는 전원 버튼부터 따라갑니다.'],
      ...fork('sysserver', 'photos', 'maps'), packets: [ask('photos', 'sysserver', 0, '화면 열기'), ask('maps', 'sysserver', 0.5, '위치'), answer('sysserver', 'photos', 1.8), answer('sysserver', 'maps', 2.3), data('sysserver', 'photos', 3.4)],
    },
  ],
};
