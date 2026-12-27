import { answer, ask } from '../../story.js';
import { data, fork, legend, process, row, still, timeline } from './kit.js';

// Android Studio가 adb를 거쳐 폰과 이야기한다. 앞의 둘은 내 컴퓨터 안에 있다
const BRIDGE = { ...row('laptop', 'controller', 'screen'), labels: { laptop: 'Android Studio', controller: 'adb', screen: '내 폰' }, zones: [{ ...process('내 컴퓨터', 0, 1), side: false }] };
const RUN = { ...BRIDGE, packets: [data('laptop', 'controller', 1.3, 'APK'), data('controller', 'screen', 2.5, 'APK'), ask('laptop', 'controller', 3.8, '켜기'), ask('controller', 'screen', 5, '켜기')] };

export const start = {
  id: 'start',
  title: '첫 앱을 폰에 띄우기',
  summary: 'Android Studio, SDK와 JDK, 프로젝트, Gradle과 APK, 에뮬레이터, USB 디버깅, adb, Logcat',
  legend: { ...legend, write: '파일' },
  steps: [
    {
      kind: '문제', short: '코드는 글', title: '폰은 코드 파일을 실행하지 못합니다',
      body: ['온라인 서점 앱을 만들려고 합니다. 앱이 할 일을 컴퓨터에게 시키는 글을 <strong>코드</strong>라고 하고, 안드로이드 앱의 코드는 보통 <strong>코틀린</strong>(Kotlin)이라는 언어로 씁니다. “화면에 ‘안녕하세요’라고 보여 줘”를 정해진 문법으로 적는 것입니다.', '그런데 코드는 사람이 읽고 고치기 좋게 쓴 글입니다. 이 파일을 폰에 그대로 보내면 폰은 글자가 담긴 파일로만 볼 뿐, 앱으로 켜지 못합니다. 요리법을 보냈다고 음식이 되지 않는 것과 같습니다. 코드를 앱으로 바꿔 폰에 넣어 줄 도구가 필요합니다.'],
      ...row('laptop', 'screen'), labels: { screen: '내 폰' }, packets: [data('laptop', 'screen', 0.4, '코드')], notes: [{ on: 'screen', at: 1.6, text: '켤 수 없음', tone: 'bad' }],
      code: 'Text("안녕하세요, 서점입니다")',
      cards: [{ title: '폰이 받은 것', cols: ['파일', '폰이 보기에'], lines: timeline([[['MainActivity.kt', '글자가 담긴 파일'], 1.4, '앱이 아님', 'bad']]) }],
    },
    {
      kind: '해결', short: 'Android Studio', title: '앱을 만드는 작업실입니다',
      body: ['<strong>Android Studio</strong>는 앱을 만드는 데 필요한 도구를 한 창에 모은 프로그램입니다. 구글이 무료로 나눠 줍니다. 부엌에 도마와 불과 그릇이 함께 있듯이, 여기에는 코드를 쓰는 편집기, 코드를 앱으로 바꾸는 단추, 폰에서 켜 보는 단추, 앱이 남긴 기록을 보는 창이 함께 있습니다.', '이렇게 개발 도구를 한데 모은 프로그램을 <strong>IDE</strong>(통합 개발 환경)라고 부릅니다. 폰이 아니라 <strong>내 컴퓨터에</strong> 설치합니다. 앱은 컴퓨터에서 만들고, 완성된 것만 폰으로 보냅니다.'],
      things: {}, trays: [{ label: 'Android Studio', at: [0, 0], lines: ['편집', '빌드', '실행', '기록'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.6, state: 'new' })) }],
      cards: [{ title: '한 창에서 하는 일', cols: ['도구', '내가 하는 일'], lines: timeline([[['편집', '코드를 쓴다'], 0.4], [['빌드', '코드를 앱으로 바꾼다'], 1], [['실행', '폰에서 켜 본다'], 1.6], [['기록', '앱에 생긴 일을 읽는다'], 2.2]]) }],
    },
    {
      kind: '개념', short: 'SDK와 JDK', title: '작업실에 채워 넣는 도구 상자',
      body: ['서점 앱이 알림을 띄우거나 카메라를 쓰려면, 안드로이드에 부탁하는 방법을 알아야 합니다. <strong>Android SDK</strong>는 그 방법을 모은 목록과, 앱을 만들고 폰에 넣는 도구를 담은 상자입니다. SDK는 “소프트웨어 개발 도구 모음”의 줄임말입니다. Android Studio를 처음 켜면 설치 마법사가 내려받아 줍니다.', '<strong>JDK</strong>는 자바 언어의 개발 도구 모음입니다. 안드로이드의 빌드 도구는 자바로 돌아가는 프로그램이라, 컴퓨터에 JDK가 있어야 움직입니다. Android Studio에 하나가 들어 있어 따로 설치하지 않아도 됩니다. 둘 다 <strong>만드는 동안 컴퓨터에서</strong> 쓰는 것이고, 앱을 쓰는 사람에게는 필요 없습니다.'],
      things: {}, trays: [{ label: 'SDK', at: [0, -210], back: true, lines: ['기능', '도구'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.5, state: 'new' })) }, { label: 'JDK', at: [0, 0], lines: [{ cells: ['자바'], at: 1.8, state: 'new' }] }],
      cards: [{ title: '무엇이 들어 있나', cols: ['상자', '든 것', '누가 가져오나'], lines: timeline([[['SDK', '안드로이드의 기능 목록', '설치 마법사'], 0.4], [['SDK', '앱을 만들고 넣는 도구', '설치 마법사'], 0.9], [['JDK', '빌드 도구를 돌리는 자바', '이미 들어 있음'], 1.8]]) }],
    },
    {
      kind: '개념', short: '프로젝트', title: '앱 하나의 재료를 모은 폴더입니다',
      body: ['<strong>프로젝트</strong>는 앱 하나를 만드는 데 드는 파일을 모두 모은 폴더입니다. Android Studio의 New Project에서 Empty Activity를 고르면, 인사말 한 줄이 보이는 앱의 파일을 미리 만들어 줍니다. 빈 폴더가 아니라 <strong>바로 켤 수 있는 견본</strong>에서 시작하는 셈입니다. 액티비티(Activity)는 앱의 화면을 담는 틀입니다.', '파일은 많지만 처음에는 네 가지만 알면 됩니다. 화면을 그리는 코드, 앱에 쓰는 글과 그림(리소스), 앱의 이름과 화면을 시스템에 알리는 소개서인 <strong>매니페스트</strong>, 그리고 앱을 어떻게 만들지 적은 빌드 설정입니다. 처음에는 거의 코드 파일만 고칩니다.'],
      things: {}, trays: [{ label: '서점 프로젝트', at: [0, 0], lines: ['코드', '자료', '소개서', '설정'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.6, state: i ? '' : 'new' })) }],
      cards: [{ title: '프로젝트에서 찾아볼 것', cols: ['이름', '담긴 것'], lines: timeline([[['MainActivity.kt', '화면의 코드'], 0.4, '여기부터'], [['res', '글과 그림'], 1, '', ''], [['AndroidManifest.xml', '앱의 소개서'], 1.6, '', ''], [['build.gradle.kts', '빌드 설정'], 2.2, '', '']]) }],
    },
    {
      kind: '개념', short: '빌드와 APK', title: '재료를 앱 파일 하나로 묶습니다',
      body: ['<strong>빌드</strong>는 프로젝트의 파일로 폰에 설치할 수 있는 앱을 만드는 일입니다. 안드로이드에서는 <strong>Gradle</strong>(그레이들)이라는 도구가 맡습니다. 요리사가 요리법을 보고 재료를 손질하듯, Gradle은 빌드 설정을 읽고 필요한 도구를 차례로 불러 코드를 폰이 실행할 수 있는 모양으로 번역하고 그림, 글과 함께 묶습니다.', '그 결과가 <strong>APK</strong>입니다. 앱 하나가 통째로 든 설치 파일입니다. 첫 빌드는 오래 걸릴 수 있습니다. Gradle 자신과, 앱이 가져다 쓰는 남이 만든 코드(라이브러리)를 인터넷에서 내려받기 때문입니다. 내려받은 것은 컴퓨터에 남겨 두고 다시 씁니다.'],
      ...row('registry', 'controller', 'stage'), labels: { registry: '프로젝트', controller: 'Gradle', stage: 'APK' }, zones: [process('내 컴퓨터', 0, 2)],
      packets: [data('registry', 'controller', 0.2, '코드'), data('registry', 'controller', 0.8, '자료'), data('controller', 'stage', 3.4, 'APK')], notes: [{ on: 'controller', at: 1.9, until: 3.3, text: '번역하고 묶기' }],
      cards: [{ title: 'Gradle이 하는 일', cols: ['차례', '하는 일'], lines: timeline([[['1. 읽기', '설정과 재료를 모은다'], 1.2], [['2. 번역', '코드를 폰이 실행할 모양으로'], 2], [['3. 묶기', '그림, 글과 한 파일로'], 2.7], [['4. 완성', 'APK가 나온다'], 4.4]]) }],
    },
    {
      kind: '개념', short: '에뮬레이터', title: '컴퓨터 안에 만든 가짜 폰입니다',
      body: ['만든 앱을 켜 볼 폰이 있어야 합니다. <strong>에뮬레이터</strong>는 폰을 흉내 내는 프로그램입니다. 내 컴퓨터 화면에 폰이 하나 뜨고, 그 안에서 진짜 안드로이드가 돌아갑니다. 폰이 없어도 되고, 작은 폰, 태블릿, 옛 버전의 안드로이드를 골라 만들 수 있습니다. 이렇게 만들어 둔 가짜 폰 하나하나를 가상 기기(AVD)라고 합니다.', '대신 컴퓨터의 메모리를 많이 씁니다. 공식 문서는 16GB 이상을 권합니다. 메모리가 모자라면 <strong>실제 폰</strong>을 연결하는 편이 낫습니다. 손에 쥐었을 때의 느낌이나 실제 속도도 진짜 폰에서 봐야 압니다. 같은 앱을 둘 다에 넣을 수 있으니 하나로 시작하면 됩니다.'],
      ...fork('laptop', 'browser', 'screen'), labels: { laptop: 'Android Studio', browser: '에뮬레이터', screen: '내 폰' }, zones: [{ label: '내 컴퓨터', at: [-378, -88, 88, 88] }],
      packets: [data('laptop', 'browser', 0.4, 'APK'), data('laptop', 'screen', 1.8, 'APK')],
      cards: [{ title: '어디서 켜 볼까', cols: ['견줄 것', '에뮬레이터', '실제 폰'], lines: still(['준비', '가상 기기 만들기', '폰 연결하기'], ['컴퓨터 메모리', '많이 씀', '덜 씀'], ['잘 맞는 일', '여러 화면과 버전', '실제 속도와 느낌']) }],
    },
    {
      kind: '개념', short: 'USB 디버깅', title: '폰이 내 컴퓨터를 믿게 합니다',
      body: ['아무 컴퓨터나 케이블만 꽂으면 폰에 앱을 넣을 수 있다면 위험합니다. 그래서 폰은 이 문을 닫아 둡니다. 문을 여는 설정이 <strong>USB 디버깅</strong>입니다. 디버깅은 앱의 잘못을 찾아 고치는 일을 뜻합니다. 이 설정을 켜면 컴퓨터가 케이블로 앱을 넣고 앱의 기록을 읽을 수 있습니다.', '이 설정은 <strong>개발자 옵션</strong>이라는 숨은 메뉴에 있습니다. 폰의 설정에서 빌드 번호를 찾아 일곱 번 누르면 메뉴가 나타납니다. 빌드 번호의 자리는 폰마다 다르지만 보통 “휴대전화 정보” 안에 있습니다. 그다음 케이블을 꽂으면 폰이 “이 컴퓨터를 허용할까요?”라고 묻고, 폰의 주인이 <strong>직접 눌러 허용해야</strong> 연결됩니다. 에뮬레이터만 쓴다면 이 과정은 필요 없습니다.'],
      ...row('laptop', 'screen'), labels: { screen: '내 폰' }, packets: [ask('laptop', 'screen', 1.8, '연결'), answer('screen', 'laptop', 4.4, '허용')], notes: [{ on: 'screen', at: 2.9, until: 4.3, text: '허용할까요?' }],
      cards: [{ title: '폰에서 할 일', cols: ['차례', '하는 일'], lines: timeline([[['1. 메뉴 꺼내기', '빌드 번호 일곱 번 누르기'], 0.3], [['2. 문 열기', 'USB 디버깅 켜기'], 1], [['3. 믿는다고 답하기', '이 컴퓨터 허용하기'], 4.4]]) }],
    },
    {
      kind: '개념', short: 'Run과 adb', title: '단추 하나로 폰에서 앱이 켜집니다',
      body: ['Android Studio 위쪽의 세모 모양 <strong>Run</strong> 단추를 누르면 APK를 만들고, 폰에 설치하고, 앱을 켜는 일이 이어집니다. 그림에서는 Gradle이 하는 일을 Android Studio 안의 “빌드”로 줄여 그렸습니다.', '컴퓨터와 폰 사이의 심부름은 <strong>adb</strong>(안드로이드 디버그 브리지)가 합니다. 브리지는 다리라는 뜻입니다. SDK에 든 프로그램으로, “이 앱을 설치해 줘”, “켜 줘” 같은 부탁을 폰에 전하고 답을 받아 옵니다. 에뮬레이터에도 똑같이 전합니다. 평소에는 Android Studio가 알아서 부릅니다. 카드의 명령을 직접 치면 지금 연결된 폰을 보여 줍니다.'],
      ...RUN, notes: [{ on: 'laptop', at: 0.1, until: 1.2, text: '빌드' }, { on: 'screen', at: 6, text: '앱 켜짐' }],
      code: 'adb devices',
      cards: [{ title: 'Run을 누르면', cols: ['차례', '누가'], lines: timeline([[['1. APK 만들기', 'Gradle'], 1.2], [['2. 폰에 설치하기', 'adb가 전하고 폰이 설치'], 3.5], [['3. 앱 켜기', 'adb가 전하고 폰이 켬'], 6]]) }],
    },
    {
      kind: '개념', short: 'Logcat', title: '앱이 멈춘 까닭이 적혀 있습니다',
      body: ['앱이 갑자기 꺼지면 폰 화면에는 까닭이 잘 보이지 않습니다. 하지만 폰은 안에서 생긴 일을 한 줄씩 적어 둡니다. 이런 기록을 <strong>로그</strong>라고 합니다. 비행기의 블랙박스와 비슷합니다. <strong>Logcat</strong>(로그캣)은 폰의 로그를 가져와 보여 주는 Android Studio의 창입니다. 이 기록도 adb가 나릅니다.', '서점 앱이 책이 하나도 없는 목록에서 첫 책을 꺼내려다 멈췄다고 해 봅시다. 로그에는 무슨 일이 생겼는지와, 코드의 <strong>어느 파일 몇째 줄</strong>에서 생겼는지가 남습니다. 카드의 <code>:21</code>은 21째 줄이라는 뜻입니다. 이렇게 멈추게 한 문제를 <strong>예외</strong>(Exception)라고 부릅니다.'],
      ...BRIDGE, legend: { write: '기록' }, packets: [data('screen', 'controller', 1.2, '로그'), data('controller', 'laptop', 2.4, '로그')], notes: [{ on: 'screen', at: 0.2, text: '앱이 멈춤', tone: 'bad' }],
      cards: [{ title: 'Logcat에 보이는 것 (예)', cols: ['적힌 말', '뜻'], lines: timeline([[['FATAL EXCEPTION', '앱이 멈췄다'], 3.4, '', 'bad'], [['IndexOutOfBounds…', '없는 책을 꺼냈다'], 3.9, '무엇이', ''], [['MainActivity.kt:21', '이 파일의 21째 줄'], 4.4, '어디서']]) }],
    },
    {
      kind: '요약', short: '정리', title: '쓰고, 묶고, 보내고, 읽습니다',
      body: ['<dl class="terms"><dt>Android Studio</dt><dd>앱을 만드는 작업실</dd><dt>SDK</dt><dd>기능 목록과 개발 도구를 담은 상자</dd><dt>Gradle</dt><dd>프로젝트를 APK로 묶는 도구</dd><dt>adb</dt><dd>컴퓨터와 폰을 잇는 다리</dd><dt>Logcat</dt><dd>폰의 기록을 보여 주는 창</dd></dl>', '이제 코드를 고치고 Run을 누르면 폰에서 볼 수 있습니다. 그런데 견본은 왜 코틀린으로 쓰여 있을까요? 다음에는 앱을 쓰는 언어와 화면 도구를 알아봅니다.'],
      ...RUN,
    },
  ],
};
