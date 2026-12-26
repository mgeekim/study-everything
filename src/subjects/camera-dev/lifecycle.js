import { answer, ask } from '../../story.js';
import { along, DOWN, handles, image, legend, marked, mine, still, timeline, trip, UP } from './kit.js';

const LINE = mine(DOWN, 0);
const PAIR = mine(['camapp', 'service'], 0);
// 열어 달라고 한 뒤 답이 오기 전에 화면을 떠난다
const LATE = [...along(DOWN, 0, '열기'), ...along(UP, 3.2, '열림', 'answer')];
const LEFT = { on: 'camapp', at: 1.4, until: 4.2, text: '화면 떠남' };
// 미리보기가 흐르는 앱. 화면의 자리(Surface)는 앱이 만든다
const VIEW = { things: { camapp: [0, 0], service: [0, -280], hal: [0, -560], screen: [-290, -280] }, links: [['camapp', 'service'], ['service', 'hal'], ['service', 'screen']], zones: LINE.zones };

export const lifecycle = {
  id: 'lifecycle',
  title: '앱 개발자: 안전하게 켜고 끄기',
  summary: '늦게 온 열림, 콜백 스레드, 사라진 화면, 멈추는 세 방법, 다시 열기',
  legend,
  steps: [
    {
      kind: '개념', short: '세 개발자', title: '같은 카메라를 셋이 나눠 만듭니다',
      body: ['카메라 하나에 세 종류의 개발자가 일합니다. <strong>앱 개발자</strong>는 카메라를 부탁해 쓰고, <strong>프레임워크 개발자</strong>는 Camera2 API와 카메라 서비스를 만들고, <strong>HAL 개발자</strong>는 그 폰의 부품을 움직입니다.', '서로의 코드를 고칠 수 없으니 약속만 믿고 일합니다. 이 주제는 두 레슨씩 자리를 옮겨 앉아 봅니다. 그림의 <strong>“내 코드”</strong> 구역이 지금 앉은 자리입니다. Camera2 API는 프레임워크 개발자가 만들지만 앱 안에서 실행되므로, 그림에서는 카메라 앱 상자에 합쳐 그렸습니다.'],
      ...LINE, packets: trip(DOWN, 0, '촬영', '결과'),
      cards: [{ title: '누가 무엇을 걱정하나', cols: ['개발자', '가장 큰 걱정'], lines: timeline([[['앱', '언제든 끊기는 카메라'], 0], [['프레임워크', '모든 앱과 폰에서 되게 하기'], 1], [['HAL', '제때, 좋은 화질로 찍기'], 2.2]]) }],
    },
    {
      kind: '문제', short: '늦게 온 열림', title: '떠난 뒤에 카메라가 켜집니다',
      body: ['카메라를 여는 데는 시간이 걸립니다. 민지가 앱을 켜자마자 뒤로 가기를 눌렀습니다. 앱은 닫으려 했지만, 아직 받은 카메라가 없어 <strong>닫을 것이 없습니다</strong>.', '잠시 뒤 “열렸다”는 답이 옵니다. 앱은 이미 화면을 떠났으니 아무도 이 카메라를 닫지 않습니다. 카메라가 <strong>켜진 채로 남아</strong> 배터리를 쓰고 다른 앱을 막습니다.'],
      ...LINE, packets: LATE, notes: [LEFT, { on: 'camapp', at: 5.4, text: '켜진 채로', tone: 'bad' }],
      cards: [{ title: '앱에서 일어난 일', cols: ['때', '앱이 한 일'], lines: timeline([[['화면 켜짐', '열어 달라고 함'], 0], [['화면 떠남', '닫을 것이 없음'], 1.4, '그냥 감', 'passed'], [['열림 도착', '아무것도 안 함'], 5.4, '안 닫힘', 'bad']]) }],
    },
    {
      kind: '해결', short: '열리면 닫기', title: '떠났는지 적어 두고 확인합니다',
      body: ['화면을 떠날 때 <strong>“이제 필요 없음”</strong>이라고 적어 둡니다. 코드의 <code>closing</code>이 이 표시입니다. 열렸다는 답이 오면 가장 먼저 이것을 확인하고, 필요 없으면 받자마자 닫습니다.', '카메라는 부탁과 답 사이에 언제나 틈이 있습니다. 그래서 앱은 “지금 열려 있나”뿐 아니라 <strong>여는 중, 닫는 중</strong>도 상태로 기억해야 합니다. 세션을 만들 때도 똑같은 틈이 있습니다.'],
      ...LINE, packets: [...LATE, ask('camapp', 'service', 5.7, '닫기')], notes: [LEFT],
      code: 'override fun onOpened(\n    d: CameraDevice) {\n  if (closing) d.close()\n  else startSession(d)\n}',
      cards: [{ title: '앱에서 일어난 일', cols: ['때', '앱이 한 일'], lines: timeline([[['화면 켜짐', '열어 달라고 함'], 0], [['화면 떠남', '필요 없음 표시'], 1.4, '적어 둠'], [['열림 도착', '바로 닫음'], 5.4, '닫음']]) }],
    },
    {
      kind: '개념', short: '콜백 스레드', title: '알림은 한 줄로 서서 기다립니다',
      body: ['카메라는 셔터, 결과, 오류를 <strong>콜백</strong>으로 알립니다. 콜백은 “일이 생기면 이 함수를 불러 줘”라고 맡겨 둔 함수입니다. 어느 스레드가 부를지는 앱이 카메라를 열 때 고릅니다. <code>CameraDeviceImpl</code>은 콜백과 스레드를 <code>CaptureCallbackHolder</code> 하나에 묶어 기억합니다.', '스레드 하나를 맡기면 알림이 <strong>한 줄로</strong> 처리됩니다. 한 콜백에서 사진을 저장하느라 오래 걸리면 뒤의 알림이 모두 밀립니다. 콜백에서는 적어 두기만 하고, 무거운 일은 다른 스레드로 넘깁니다.'],
      things: {}, trays: [{ label: '콜백을 기다리는 알림', at: [0, 0], lines: [1, 2, 3, 4].map((n, i) => ({ cells: [n], then: i ? [{ at: 3 + i * 0.5, state: 'new' }] : [{ at: 0.4, state: 'checking' }, { at: 3, state: 'new' }] })) }],
      cards: [{ title: '알림마다 한 일 (예)', cols: ['알림', '한 일'], lines: [{ cells: ['1번', '사진 저장'], then: [{ at: 0.4, state: 'checking', note: '오래 걸림' }, { at: 3, state: 'new', note: '끝' }] }, ...marked([[['2번', '적기'], 3.5, '밀림'], [['3번', '적기'], 4, '밀림'], [['4번', '적기'], 4.5, '밀림']])] }],
    },
    {
      kind: '문제', short: '사라진 화면', title: '카메라보다 화면이 먼저 사라집니다',
      body: ['미리보기를 받을 자리는 앱의 화면이 만든 <strong>Surface</strong>입니다. 화면이 없어지면 Surface도 함께 없어집니다. 그런데 카메라는 이를 모른 채 다음 장을 넣으려 합니다.', '로그에는 “버려진 큐”라는 오류가 남습니다. 이미지를 넣던 줄의 받는 쪽이 사라졌다는 뜻입니다. 카메라 서비스의 <code>checkAndStopRepeatingRequest</code>가 스트림마다 <code>isAbandoned</code>, 곧 “버려졌나”를 묻고 하나라도 그러면 반복 요청을 지웁니다. 이런 오류를 피하려면 앱은 화면이 없어질 때 불리는 <code>surfaceDestroyed</code>에서 <strong>카메라부터 멈춰야</strong> 합니다.'],
      ...VIEW, legend: handles, packets: [image('hal', 'service', 0, '번호표'), image('service', 'screen', 1.1, '번호표'), image('hal', 'service', 3, '번호표'), { ...image('service', 'screen', 4.2, '번호표'), stop: 0.5 }],
      off: { screen: 2.6 }, notes: [{ on: 'screen', at: 2.6, text: '화면 없어짐', tone: 'bad' }, { on: 'service', at: 5, text: '받을 곳 없음', tone: 'bad' }],
      cards: [{ title: '화면을 떠나는 바른 순서', lines: still('1. 반복 요청을 멈춘다', '2. 카메라를 닫는다', '3. 화면이 없어진다') }],
    },
    {
      kind: '개념', short: '멈추는 세 방법', title: '얼마나 급하게 멈출지 고릅니다',
      body: ['<code>stopRepeating</code>은 <strong>새 주문만 그만</strong> 넣습니다. 이미 보낸 요청은 끝까지 찍습니다. <code>abortCaptures</code>는 이미 보낸 것도 되도록 버립니다. <code>close</code>는 카메라 자체를 돌려줍니다. 이 셋은 카메라 서비스의 <code>cancelRequest</code>, <code>flush</code>, <code>disconnect</code>로 이어집니다. 앱의 이름과 안쪽 이름이 다르니 소스를 찾을 때는 뒤의 이름을 씁니다.', '버리는 쪽이 늘 빠른 것은 아닙니다. 처리 중이던 장을 다 버리면, 다음 장은 노출부터 모든 단계를 새로 거쳐야 나오므로 그동안 <strong>화면이 잠깐 끊깁니다</strong>. 저장 중인 사진이 있다면 버리지 말고 기다려야 합니다.'],
      things: {}, trays: [{ label: 'stopRepeating', at: [0, 0], lines: [1, 2, 3].map((n, i) => ({ cells: [n], then: [{ at: 1 + i * 0.5, state: 'new' }] })) }, { label: 'abortCaptures', at: [0, 210], lines: [1, 2, 3].map((n, i) => ({ cells: [n], then: [i ? { at: 1, state: 'lost' } : { at: 1, state: 'new' }] })) }],
      cards: [{ title: '처리 중이던 세 장은', cols: ['부르는 것', '세 장', '쓰는 때'], lines: timeline([[['stopRepeating', '모두 나옴', '잠깐 멈출 때'], 2.2, '', ''], [['abortCaptures', '되도록 버림', '급히 바꿀 때'], 2.6, '', ''], [['close', '버림', '떠날 때'], 3, '', '']]) }],
    },
    {
      kind: '개념', short: '세션 바꾸기', title: '옛 세션은 닫지 않고 바꿉니다',
      body: ['사진 모드에서 동영상 모드로 바꾸면 이미지를 받을 곳이 달라져 <strong>세션</strong>을 새로 만듭니다. 이때 옛 세션을 먼저 닫을 필요가 없습니다. 새 세션을 만들면 옛것은 저절로 닫힙니다. 새 세션을 만드는 코드가 옛 세션의 <code>replaceSessionClose</code>를 불러 주기 때문입니다.', 'HAL은 새로 정한 받을 곳에 맞춰 이미지를 처리할 길을 다시 준비합니다. 이때 미리보기처럼 두 모드에서 함께 쓰는 받을 곳은 <strong>다시 쓸 수 있어</strong>, 닫고 새로 여는 것보다 빠릅니다. 떠날 때도 마찬가지로 세션을 닫지 말고 카메라를 바로 닫는 편이 빠릅니다. 세션만 닫는 것은 카메라를 켠 채 쉬게 할 때 씁니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '새 세션'), ask('service', 'hal', 2.4, '새 스트림'), ...along(UP, 4.6, '준비됨', 'answer')], notes: [{ on: 'service', at: 1.1, until: 2.3, text: '앞 장 끝내기' }, { on: 'hal', at: 3.4, until: 4.5, text: '길 다시 준비' }],
      cards: [{ title: '받을 곳 (예)', cols: ['', '사진 모드', '동영상 모드'], lines: [{ cells: ['미리보기', '있음', '있음'], then: [{ at: 3.4, state: 'new', note: '다시 씀' }] }, { cells: ['사진', '있음', '없음'], then: [{ at: 3.4, state: 'passed', note: '뺌' }] }, { cells: ['인코더', '없음', '있음'], then: [{ at: 3.4, state: 'new', note: '더함' }] }] }],
    },
    {
      kind: '개념', short: '화면은 나중에', title: '화면을 기다리지 않고 시작합니다',
      body: ['앱을 켜면 카메라 열기와 화면 만들기가 함께 진행됩니다. 화면이 늦으면 세션도 늦어집니다. 그래서 <strong>크기와 종류만 먼저</strong> 알려 주고 세션을 만들 수 있습니다. 진짜 Surface는 준비되는 대로 끼워 넣습니다.', '이렇게 나중에 채우는 출력을 <strong>지연 출력</strong>이라고 합니다. 첫 화면이 빨리 뜹니다. 가장 낮은 LEGACY 등급의 카메라에서는 쓸 수 없습니다. 카메라 서비스에서는 <code>createDeferredSurfaceStreamLocked</code>가 빈 스트림을 만들고, 나중에 <code>setConsumerSurfaces</code>가 Surface를 채웁니다.'],
      ...PAIR, packets: [ask('camapp', 'service', 0, '크기만'), answer('service', 'camapp', 1.6, '세션'), ask('camapp', 'service', 3.7, 'Surface')], notes: [{ on: 'camapp', at: 2.7, until: 3.6, text: '화면 준비됨' }],
      code: 'val out = OutputConfiguration(\n  size, SurfaceHolder::class.java)\n// 세션을 만들고, 화면이 준비되면\nout.addSurface(holder.surface)\nsession.finalizeOutputConfigurations(\n  listOf(out))',
    },
    {
      kind: '개념', short: '다시 열기', title: '빼앗기는 것도 정상입니다',
      body: ['더 급한 앱이 카메라를 가져가면 <code>onDisconnected</code>가 옵니다. 앱의 잘못이 아닙니다. 할 일은 <strong>바로 닫고 기다리는 것</strong>입니다. 곧바로 다시 여는 일을 되풀이하면 또 거절당합니다.', '언제 다시 열지는 카메라 서비스가 알려 줍니다. <code>onCameraAvailable</code>은 카메라가 비었다는 뜻이고, <code>onCameraAccessPrioritiesChanged</code>는 어느 앱이 더 급한지가 바뀌었으니 <strong>다시 해 볼 만하다</strong>는 뜻입니다. 두 알림은 카메라 서비스가 <code>ICameraServiceListener</code>로 <code>CameraManager</code>에 보낸 것입니다.'],
      ...PAIR, packets: [ask('camapp', 'service', 0, '열기'), answer('service', 'camapp', 1.2, '열림'), answer('service', 'camapp', 3, '빼앗김'), ask('camapp', 'service', 4.2, '닫기'), answer('service', 'camapp', 6, '비었음'), ask('camapp', 'service', 7.2, '다시 열기')], notes: [{ on: 'service', at: 2.2, until: 3.9, text: '통화 앱이 옴' }],
      cards: [{ title: '알림과 할 일', cols: ['알림', '앱이 할 일'], lines: timeline([[['onDisconnected', '닫고 기다림'], 4, '', 'bad'], [['onError', '닫고 이유 확인'], 4.4, '', 'bad'], [['onCameraAvailable', '다시 엶'], 7]]) }],
    },
    {
      kind: '요약', short: '정리', title: '부탁과 답 사이의 틈을 챙깁니다',
      body: ['<dl class="terms"><dt>늦게 온 열림</dt><dd>떠났으면 받자마자 닫습니다</dd><dt>콜백 스레드</dt><dd>알림이 한 줄로 처리되니 무거운 일은 넘깁니다</dd><dt>Surface</dt><dd>카메라를 먼저 멈추고 없앱니다</dd><dt>세션 바꾸기</dt><dd>닫지 말고 새로 만듭니다</dd></dl>', '이제 원하는 값으로 찍어 봅니다. 앱이 적은 값은 왜 가끔 무시될까요?'],
      ...LINE, packets: trip(DOWN, 0, '열기', '열림'),
    },
  ],
};
