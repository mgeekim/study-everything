import { answer, ask } from '../../story.js';
import { handles, image, inside, legend, marked, mine, timeline } from './kit.js';

const CODE = inside('커널', ['hal', 'controller', 'sensor'], 1, 1, { controller: 'imx219.c' });
const MEET = inside('커널', ['controller', 'registry', 'isp'], 0, 2, { controller: 'imx219.c', registry: 'v4l2-async', isp: '수신 드라이버' });
const BUFFERS = { ...inside('커널', ['hal', 'ram', 'isp'], 1, 2, { ram: 'videobuf2', isp: '수신 드라이버' }), legend: handles };

export const walkDriver = {
  id: 'walk-driver',
  title: '코드로 따라가기: 센서 드라이버',
  summary: '공개된 imx219 드라이버로 보는 센서 찾기, 켜기, 값 쓰기',
  legend,
  steps: [
    {
      kind: '개념', short: '부품 적어 두기', title: '센서가 있다는 것은 글로 알려 줍니다',
      body: ['USB 장치는 꽂으면 스스로 이름을 말하지만, 기판에 붙은 센서는 그러지 못합니다. 그래서 <strong>장치 트리</strong>라는 글에 “몇 번 주소에 어떤 센서가 있고, 전원은 어디서 오는가”를 적어 둡니다. 커널은 켜질 때 이 글을 읽습니다.', '이 레슨은 리눅스에 공개된 소니 <code>imx219</code> 드라이버를 읽습니다. <strong><code>compatible</code></strong>은 부품의 이름, <code>reg</code>는 I2C 주소, <code>-supply</code>는 전원입니다. I2C는 부품에 짧은 명령을 보내는 선이고, 부품마다 주소가 있습니다. 폰 칩 회사는 리눅스의 카메라 공통 틀인 V4L2를 바꿔 쓰거나 다른 틀을 쓰기도 하지만, <strong>적고 찾고 켜는 순서</strong>는 비슷합니다.'],
      ...mine(['kernel', 'sensor'], 0), packets: [ask('kernel', 'sensor', 2, '0x10')], notes: [{ on: 'kernel', at: 0.4, until: 1.9, text: '글 읽기' }],
      code: 'sensor@10 {\n  compatible = "sony,imx219";\n  reg = <0x10>;\n  clocks = <&imx219_clk>;\n  VANA-supply = <&imx219_vana>;\n};',
    },
    {
      kind: '개념', short: '짝 찾기', title: '이름이 같은 드라이버의 probe를 부릅니다',
      body: ['드라이버도 자기가 다룰 부품의 이름을 표에 적어 둡니다. <code>imx219_dt_ids</code>의 <code>"sony,imx219"</code>가 장치 트리의 <code>compatible</code>과 같으면, 커널은 <strong><code>imx219_probe</code></strong>를 부릅니다. probe는 “정말 있는지 살펴보고 쓸 준비를 하는” 함수입니다.', 'probe는 클럭(박자를 맞추는 신호), 전원, 리셋 핀(센서를 재우고 깨우는 선)을 <strong>얻어 두고</strong>(<code>devm_clk_get</code> 등), 센서를 잠깐 켜서 확인한 뒤 다른 드라이버들에게 알립니다. 하나라도 실패하면 한 일을 되돌리고 끝내므로, 카메라 목록에 그 센서가 없습니다. 드라이버 문제는 <strong>probe의 로그</strong>부터 봅니다.'],
      ...inside('커널', ['kernel', 'controller'], 0, 1, { controller: 'imx219.c' }), packets: [ask('kernel', 'controller', 0.6, 'probe')],
      cards: [{ title: 'imx219_probe', cols: ['하는 일', '부르는 것'], lines: timeline([[['연결 확인', 'imx219_check_hwcfg'], 1.6], [['전원 얻기', 'imx219_get_regulators'], 2.2], [['켜기', 'imx219_power_on'], 2.8], [['맞는지 보기', 'imx219_identify_module'], 3.4], [['알리기', 'v4l2_async_register_…'], 4]]) }],
    },
    {
      kind: '개념', short: '켜는 순서', title: '전원, 클럭, 리셋 순서로 켭니다',
      body: ['<strong><code>imx219_power_on</code></strong>은 세 가지를 정해진 순서로 합니다. 먼저 전원 세 개를 켜고, 박자를 맞추는 클럭을 넣고, 리셋 핀의 신호를 풀어 센서를 깨웁니다. 센서 설명서에 적힌 순서라서 바꾸면 켜지지 않거나 가끔 실패합니다.', '깨운 뒤에는 <code>usleep_range</code>로 <strong>6.2ms 넘게 기다립니다</strong>. 센서가 스스로 준비하는 시간입니다. 이 기다림을 빼도 내 책상 위의 폰에서는 켜질 수 있습니다. 하지만 추운 날이나 다른 폰에서는 안 켜지기도 합니다. 클럭에서 실패하면 켰던 전원을 다시 끄고 나갑니다.'],
      ...mine(['driver', 'sensor'], 0), packets: [ask('driver', 'sensor', 0, '전원'), ask('driver', 'sensor', 1.4, '클럭'), ask('driver', 'sensor', 2.8, '리셋')], notes: [{ on: 'sensor', at: 3.9, text: '준비 중' }],
      cards: [{ title: 'imx219_power_on', cols: ['차례', '부르는 것'], lines: timeline([[['전원', 'regulator_bulk_enable'], 0], [['클럭', 'clk_prepare_enable'], 1.4], [['리셋 풀기', 'gpiod_set_value_cansleep'], 2.8], [['기다리기', 'usleep_range'], 3.9]]) }],
    },
    {
      kind: '개념', short: '너는 누구니', title: '칩 번호를 읽어 확인합니다',
      body: ['센서가 켜지면 <strong><code>imx219_identify_module</code></strong>이 I2C로 칩 번호를 읽습니다. <code>0x0219</code>가 아니면 <code>chip id mismatch</code>를 남기고 실패합니다. 장치 트리에 잘못 적었거나 다른 센서를 끼운 것입니다.', '번호를 아예 못 읽으면 <code>failed to read chip id</code>가 나옵니다. 이때는 센서가 <strong>대답을 못 하는</strong> 것이므로 전원, 클럭, 리셋, I2C 주소를 차례로 봅니다. 두 로그가 가리키는 곳이 다르니 구분해 읽습니다. 새 폰에 센서를 처음 붙이는 사람이 가장 자주 보는 두 줄입니다.'],
      ...mine(['driver', 'sensor'], 0), packets: [ask('driver', 'sensor', 0, '번호?'), answer('sensor', 'driver', 1.5, '0x0219')], notes: [{ on: 'driver', at: 2.6, text: '맞음' }],
      cards: [{ title: '로그와 의심할 곳', cols: ['로그', '의심할 곳'], lines: timeline([[['chip id mismatch', '장치 트리, 부품'], 3], [['failed to read', '전원, 클럭, I2C'], 3.6]]) }],
    },
    {
      kind: '개념', short: '서로 기다리기', title: '늦게 온 드라이버를 기다려 줍니다',
      body: ['센서 드라이버와, 이미지를 받는 칩의 드라이버는 <strong>누가 먼저 켜질지 모릅니다</strong>. 그래서 센서는 probe 끝에 <code>v4l2_async_register_subdev_sensor</code>로 이름을 올리고, 받는 쪽은 “이런 센서를 기다린다”는 쪽지(<code>notifier</code>)를 걸어 둡니다.', '<code>v4l2-async.c</code>는 새로 온 센서를 쪽지들과 맞춰 봅니다(<code>v4l2_async_find_match</code>). 맞으면 받는 쪽의 <strong><code>bound</code></strong>를 부르고, 모두 모이면 <code>complete</code>를 부릅니다. 짝이 없으면 목록에 두고 기다립니다. 센서가 하나 빠지면 <code>complete</code>가 안 와서 <strong>카메라 전체가</strong> 안 나올 수 있습니다.'],
      ...MEET, packets: [ask('isp', 'registry', 0, '쪽지'), ask('controller', 'registry', 2, '센서'), ask('registry', 'isp', 3.8, 'bound')], notes: [{ on: 'registry', at: 3.05, until: 3.75, text: '짝 찾음' }],
      cards: [{ title: '쪽지에 적힌 센서 (예)', cols: ['센서', '왔나'], lines: marked([[['imx219', ''], 3.1, 'bound', 'new'], [['망원 센서', ''], 0.5, '기다림', 'checking']]) }],
    },
    {
      kind: '개념', short: '값을 레지스터로', title: '노출은 레지스터에 적는 숫자가 됩니다',
      body: ['HAL이 V4L2로 노출을 바꾸면 <strong><code>imx219_set_ctrl</code></strong>이 불립니다. <code>switch</code>문이 “노출이면 <code>0x015a</code>번 레지스터”처럼 <strong>번역</strong>해 I2C로 씁니다. 레지스터는 부품 안에 있는, 번호 붙은 설정 칸입니다. 이때 노출의 단위는 시간이 아니라 센서가 읽는 <strong>줄의 수</strong>라, 위에서 시간을 줄 수로 바꿔 보냅니다.', '센서가 꺼져 있으면 오류가 아니라 <code>0</code>을 돌려주고 끝냅니다. 값은 커널이 기억했다가 켤 때 한꺼번에 씁니다. 또 노출은 한 장의 줄 수보다 길 수 없습니다. 더 길게 하려면 먼저 <code>VBLANK</code>(이미지를 읽지 않고 쉬는 줄)를 늘려 한 장의 줄 수를 키워야 합니다. “노출이 더 안 길어진다”면 이 순서를 봅니다.'],
      ...CODE, packets: [ask('hal', 'controller', 0, '노출'), ask('controller', 'sensor', 2, '0x015a')], notes: [{ on: 'controller', at: 1.1, until: 1.9, text: '번역' }],
      cards: [{ title: 'imx219_set_ctrl', cols: ['V4L2의 이름', '레지스터'], lines: timeline([[['EXPOSURE', 'EXPOSURE'], 1.3], [['ANALOGUE_GAIN', 'ANALOG_GAIN'], 3.4], [['VBLANK', 'FRM_LENGTH_A'], 4]]) }],
    },
    {
      kind: '개념', short: '내보내기 시작', title: '준비를 다 쓰고 마지막에 켭니다',
      body: ['스트리밍을 시작하면 <code>.s_stream</code>에 이어진 <code>imx219_set_stream</code>이 <strong><code>imx219_start_streaming</code></strong>을 부릅니다. 센서를 켜고, 공통 설정과 데이터를 보낼 선의 수, 이미지 크기를 레지스터에 쓰고, 기억해 둔 노출 같은 값(<code>__v4l2_ctrl_handler_setup</code>)을 씁니다.', '맨 끝에 <strong><code>MODE_SELECT</code></strong> 레지스터에 1을 쓰면 그때부터 이미지가 흘러나옵니다. 순서가 이런 까닭은 흘러나오는 중에 크기를 바꾸면 이미지가 깨지기 때문입니다. 세션을 새로 만들 때 화면이 잠깐 멈추는 이유가 맨 아래에서는 이것입니다.'],
      ...CODE, packets: [ask('hal', 'controller', 0, '시작'), ask('controller', 'sensor', 1.4, '설정'), ask('controller', 'sensor', 3.6, '켜기')],
      cards: [{ title: 'imx219_start_streaming', cols: ['차례', '쓰는 것'], lines: timeline([[['1', '공통 설정, 데이터 선의 수'], 1.4], [['2', '이미지 크기'], 2], [['3', '기억한 노출과 감도'], 2.6], [['4', 'MODE_SELECT = 1'], 3.6, '흐름']]) }],
    },
    {
      kind: '개념', short: '커널의 버퍼 줄', title: '빈 줄과 다 된 줄을 나눠 둡니다',
      body: ['센서가 보낸 데이터는 받는 칩이 메모리에 적습니다. 어느 버퍼에 적을지는 커널의 버퍼 관리 코드인 <strong>videobuf2</strong>가 정리합니다. HAL이 빈 버퍼를 넣으면 <code>vb2_core_qbuf</code>가 <code>queued_list</code>에 세우고 드라이버에 건넵니다.', '한 장이 다 차면 칩이 인터럽트(일이 끝났다고 CPU를 부르는 신호)로 알리고, 드라이버는 <strong><code>vb2_buffer_done</code></strong>을 불러 <code>done_list</code>로 옮기고 기다리던 HAL을 깨웁니다. HAL은 <code>vb2_core_dqbuf</code>로 꺼냅니다. 앞에서 본 <code>BufferQueue</code>와 <strong>생각이 똑같습니다</strong>. 빌려주고, 채우고, 돌려받습니다.'],
      ...BUFFERS, packets: [image('hal', 'ram', 0, '빈 것'), image('ram', 'isp', 1.3, '빈 것'), image('isp', 'ram', 3.4, '채운 것'), image('ram', 'hal', 4.7, '채운 것')], notes: [{ on: 'isp', at: 2.4, until: 3.3, text: '적는 중' }],
      cards: [{ title: 'vb2_queue', cols: ['때', '있는 곳'], lines: timeline([[['qbuf', 'queued_list'], 1], [['적는 중', '드라이버'], 2.3, '', 'checking'], [['buffer_done', 'done_list'], 4.4], [['dqbuf', 'HAL'], 5.7]]) }],
    },
    {
      kind: '요약', short: '정리', title: '적고, 찾고, 켜고, 돌려씁니다',
      body: ['<dl class="terms"><dt>compatible</dt><dd>부품과 드라이버를 잇는 이름</dd><dt>probe</dt><dd>부품을 확인하고 준비하는 함수</dd><dt>set_ctrl</dt><dd>설정을 레지스터 값으로 바꿉니다</dd><dt>videobuf2</dt><dd>커널에서 버퍼를 돌려쓰는 틀</dd></dl>', '앱의 <code>set</code> 한 줄이 번호와 바이트를 거쳐 <strong>레지스터의 숫자</strong>가 되었습니다. 문제가 생기면 값이 마지막으로 맞았던 층부터 읽습니다.'],
      ...CODE, packets: [ask('hal', 'controller', 0, '노출'), ask('controller', 'sensor', 1.2, '0x015a')],
    },
  ],
};
