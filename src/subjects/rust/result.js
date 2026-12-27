import { blocks, still, timeline } from '../kit.js';
import { back, call, checked, legend, line, say, split } from './kit.js';

export const result = {
  id: 'result',
  title: '없음과 실패를 값으로',
  summary: '빈 값 사고, Option, 빠짐없이 나누기, Result와 ?, 멈추는 panic, 있을 수 없는 상태 없애기',
  legend: { ...legend, ask: '부름', answer: '답' },
  steps: [
    {
      kind: '문제', short: '빈 값', title: '없는 일기를 있는 줄 알고 읽습니다',
      body: ['셋째 날의 일기를 찾았는데 없습니다. 많은 언어는 이때 <strong>null</strong>이라는 빈 값을 돌려줍니다. 겉으로는 일기와 똑같이 생겨서, 확인을 깜빡하고 길이를 물으면 그 자리에서 앱이 멈춥니다.', '일기가 없는 것은 잘못이 아닙니다. 문제는 “없을 수도 있다”는 사실이 <strong>어디에도 적혀 있지 않다</strong>는 것입니다. 부르는 사람은 설명서를 읽거나 겪어 봐야 압니다.'],
      ...line('민지', '일기 앱'), packets: [call('민지', '일기 앱', 0, '3일째'), back('일기 앱', '민지', 1.4, 'null'), call('민지', '일기 앱', 2.8, '길이는?')], notes: [say('일기 앱', 3.9, '멈춤', undefined, 'bad')],
      cards: [{ title: '돌려받은 것', cols: ['날', '값', '겉모습'], lines: timeline([[['1일째', '첫날'], 0.2, '', ''], [['3일째', 'null'], 2.4, '똑같아 보임', 'bad']]) }],
    },
    {
      kind: '해결', short: 'Option', title: '상자에 담아 돌려줍니다',
      body: ['Rust에는 null이 없습니다. 없을 수도 있으면 <code>Option</code>이라는 상자에 담습니다. 상자는 <code>Some(일기)</code>이거나 <code>None</code>, 둘 중 하나입니다. 함수의 첫 줄에 적혀 있으니 <strong>없을 수 있다는 것이 보입니다</strong>.', '상자 그대로는 일기로 쓸 수 없습니다. 열어 보고, 비었을 때 어떻게 할지 적어야 합니다. 깜빡하면 프로그램이 멈추는 대신 <strong>만들어지지 않습니다</strong>.'],
      ...line('민지', '일기 앱'), packets: [call('민지', '일기 앱', 0, '3일째'), back('일기 앱', '민지', 1.4, 'None')], notes: [say('민지', 2.5, '없구나')],
      code: 'fn find(day: u32) -> Option<String>\n\nmatch find(3) {\n  Some(page) => println!("{page}"),\n  None => println!("없음"),\n}',
    },
    {
      kind: '개념', short: '빠짐없이', title: '한 가지라도 빠지면 알려 줍니다',
      body: ['정해진 몇 가지 가운데 하나인 값은 <code>enum</code>으로 적습니다. 날씨는 맑음, 비, 눈 가운데 하나입니다. <code>match</code>는 경우마다 할 일을 적는 문장인데, <strong>모든 경우를 다뤄야</strong> 만들어집니다.', '진짜 고마운 때는 나중입니다. 날씨에 “안개”를 더하면, 날씨를 나누던 <strong>모든 곳</strong>에서 컴파일러가 빠졌다고 알려 줍니다. 고칠 곳을 사람이 찾아다니지 않아도 됩니다.'],
      things: {}, trays: [blocks('match가 다룬 날씨', [['맑음', 'new'], ['비', 'new'], ['눈', 'bad']], { step: 0.8, stack: true })],
      code: "match w {\n  Weather::Sun => 's',\n  Weather::Rain => 'r',\n}",
      cards: [checked('컴파일러의 답', ['error[E0004]', 2.4, '', 'bad'], ['Weather::Snow를 다루지 않음', 2.7, '', 'bad'])],
    },
    {
      kind: '개념', short: 'Result', title: '실패한 까닭도 함께 돌려줍니다',
      body: ['파일을 여는 일은 실패할 수 있습니다. 파일이 없거나 권한이 없을 수 있습니다. 이때는 <code>Result</code>를 씁니다. 잘되면 <code>Ok(내용)</code>, 안 되면 <code>Err(까닭)</code>입니다. 많은 언어의 <strong>예외</strong>처럼 갑자기 튀어 오르지 않고, 평범한 답으로 돌아옵니다.', '함수의 첫 줄만 보면 실패할 수 있는 일인지 압니다. 돌려받은 Result를 <strong>쓰지 않고 버리면</strong> 컴파일러가 경고합니다.'],
      ...line('민지', '일기 앱', '파일'), packets: [call('민지', '일기 앱', 0, '열어 줘'), call('일기 앱', '파일', 1.2, '읽기'), back('파일', '일기 앱', 2.4, '없음'), back('일기 앱', '민지', 3.8, 'Err')],
      cards: [{ title: 'Result의 두 모습', cols: ['값', '담긴 것'], lines: timeline([[['Ok', '일기의 글'], 0.2, '', ''], [['Err', '“파일이 없음”'], 4.8, '이번 답', 'bad']]) }],
    },
    {
      kind: '개념', short: '물음표', title: '실패하면 바로 돌려주는 짧은 표시',
      body: ['파일을 읽는 함수가 스스로 해결할 수 없는 실패라면, 자기를 부른 쪽에 그대로 넘깁니다. 줄 끝에 <code>?</code>를 붙이면 됩니다. Ok면 속을 꺼내 계속하고, Err면 <strong>거기서 끝내고 그 Err를 돌려줍니다</strong>.', '짧지만 눈에 보입니다. 물음표가 있는 줄은 모두 “여기서 빠져나갈 수 있다”는 뜻입니다. 앞 레슨의 주인 규칙 덕분에, 도중에 빠져나가도 열어 둔 파일은 닫힙니다.'],
      things: {}, trays: [{ label: 'load의 줄', at: [0, 0], stack: true, lines: [{ cells: ['돌려주기'], state: '', then: [{ at: 1.4, state: 'passed' }] }, { cells: ['다듬기'], state: '', then: [{ at: 1.4, state: 'passed' }] }, { cells: ['읽기 ?'], state: 'checking', then: [{ at: 1.2, state: 'bad' }] }] }],
      code: 'fn load(p: &str)\n  -> io::Result<String> {\n  let text = fs::read_to_string(p)?;\n  Ok(text.trim().to_string())\n}',
      cards: [{ title: '파일이 없을 때', lines: timeline([['읽기가 실패함', 1.2, 'Err', 'bad'], ['다듬기는 건너뜀', 1.4, '', 'passed'], ['부른 쪽이 Err를 받음', 2]]) }],
    },
    {
      kind: '개념', short: 'panic', title: '더 갈 수 없으면 멈춥니다',
      body: ['세 칸짜리 목록에서 열째 칸을 읽으려 하면 어떻게 될까요? 옆 메모리를 읽는 대신 <strong>멈춥니다</strong>. 이것을 panic이라고 합니다. 파일이 없는 것처럼 있을 법한 실패가 아니라, <strong>코드가 틀렸을 때</strong> 씁니다.', '<code>unwrap()</code>은 “실패할 리 없으니 열어 줘, 아니면 panic”이라는 뜻입니다. 연습할 때는 편하지만 손님이 쓰는 코드에 남으면 멈추는 지점이 됩니다. 정말 그럴 리 없다면 <code>expect("까닭")</code>으로 왜 그런지 적어 둡니다.'],
      things: {}, trays: [blocks('목록 v', [['1'], ['2'], ['3']], { step: 0.2 })],
      code: 'let v = vec![1, 2, 3];\nv[10]     // 멈춘다\nv.get(10) // None을 돌려준다',
      cards: [{ title: '열째 칸을 물으면', cols: ['방법', '일어나는 일'], lines: timeline([[['C의 v[10]', '옆 메모리를 읽음'], 1.2, '', 'bad'], [['Rust의 v[10]', '멈춤'], 1.8, '', 'checking'], [['v.get(10)', 'None'], 2.4]]) }],
    },
    {
      kind: '개념', short: '상태를 타입으로', title: '있을 수 없는 일은 적을 수도 없게',
      body: ['일기는 쓰는 중이거나 공개했거나 둘 중 하나입니다. 이것을 참·거짓 칸 둘로 적으면 “쓰는 중이면서 공개됨”도 적을 수 있습니다. 네 가지 가운데 <strong>둘은 말이 안 됩니다</strong>. 코드 곳곳에서 확인해야 합니다.', 'enum으로 적으면 말이 되는 둘만 남습니다. 공개한 날짜도 공개한 일기에만 담깁니다. 틀린 상태를 확인하는 대신 <strong>만들 수 없게</strong> 하는 것입니다. 모든 것을 이렇게 하면 타입이 너무 많아지니, 틀리면 아픈 곳부터 합니다.'],
      things: {}, trays: [blocks('칸 두 개로', [['쓰는 중', 'new'], ['공개', 'new'], ['둘 다', 'bad'], ['둘 다 아님', 'bad']], { stack: true, step: 0.35 })],
      code: 'enum Page {\n  Draft(String),\n  Public { text: String, day: u32 },\n}',
      cards: [{ title: '적을 수 있는 상태', cols: ['방법', '개수'], lines: timeline([[['참·거짓 두 칸', '4'], 1.8, '둘은 엉터리', 'bad'], [['enum', '2'], 2.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '숨기지 않고 답에 적습니다',
      body: ['<dl class="terms"><dt>Option</dt><dd>있거나(Some) 없는(None) 값</dd><dt>Result</dt><dd>성공(Ok)이나 실패(Err)와 그 까닭</dd><dt>?</dt><dd>실패면 바로 부른 쪽에 돌려주는 표시</dd><dt>panic</dt><dd>코드가 틀렸을 때 멈추는 일</dd></dl>', '지금까지는 일기장을 한 번에 한 곳에서만 고쳤습니다. 그런데 일꾼 둘이 <strong>같은 일기장을 동시에</strong> 고쳐야 한다면 어떨까요?'],
      ...split('일기 앱', '민지', '파일'), packets: [call('민지', '일기 앱', 0, '열어 줘'), call('일기 앱', '파일', 1.2, '읽기'), back('파일', '일기 앱', 2.4, 'Ok'), back('일기 앱', '민지', 3.6, 'Ok')],
      cards: [{ title: '무엇을 돌려줄까', cols: ['일', '답'], lines: still(['없을 수 있음', 'Option'], ['실패할 수 있음', 'Result'], ['코드가 틀림', 'panic']) }],
    },
  ],
};
