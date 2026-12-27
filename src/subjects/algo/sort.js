import { still, timeline } from '../kit.js';
import { film, pile, tally, times } from './kit.js';

const JUMBLED = '31 17 45 12 58 23 62 19';
const SORTED = '12 17 19 23 31 45 58 62';

// 이웃한 둘을 견줘 뒤바뀌었으면 자리를 바꾸는 장면들을 실제로 정렬하며 만든다
function bubble(text, from, step) {
  const [boxes, scenes, rows] = [text.split(' '), [[0, text]], []];
  const show = (marks = {}) => boxes.map((b, i) => b + (marks[i] ?? '')).join(' ');
  let at = from;
  for (let end = boxes.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      const swap = +boxes[i] > +boxes[i + 1];
      scenes.push([at, show({ [i]: '?', [i + 1]: '?' })]);
      if (swap) {
        [boxes[i], boxes[i + 1]] = [boxes[i + 1], boxes[i]];
        scenes.push([at + step / 2, show({ [i]: '?', [i + 1]: '?' })]);
      }
      rows.push([swap, at]);
      at += step;
    }
  }
  scenes.push([at, boxes.map((b) => `${b}+`).join(' ')]);
  return { scenes, rows };
}
const PAIRS = bubble('31 17 45 12', 0.4, 0.9);

// 줄 선 두 묶음의 맨 앞끼리 견줘 작은 것을 옮기는 장면들
function merge(left, right, from, step) {
  const [a, b] = [left, right].map((t) => t.split(' '));
  const [out, sides, moves] = [[], [[[0, left]], [[0, right]]], [[0, times(a.length + b.length, '-').join(' ')]]];
  let [i, j, compared, at] = [0, 0, 0, from];
  const show = (list, k, busy) => list.map((x, n) => (n < k ? '-' : n === k && busy ? `${x}?` : x)).join(' ');
  while (out.length < a.length + b.length) {
    const both = i < a.length && j < b.length;
    sides[0].push([at, show(a, i, both)]);
    sides[1].push([at, show(b, j, both)]);
    compared += both;
    const takeLeft = j >= b.length || (i < a.length && +a[i] <= +b[j]);
    out.push(takeLeft ? a[i++] : b[j++]);
    sides[takeLeft ? 0 : 1].push([at + step / 2, takeLeft ? show(a, i) : show(b, j)]);
    moves.push([at + step / 2, times(a.length + b.length, '-').map((x, n) => (n < out.length ? `${out[n]}+` : x)).join(' '), compared]);
    at += step;
  }
  return { sides, moves };
}
const MERGED = merge('12 17 31 45', '19 23 58 62', 0.4, 0.75);

export const sort = {
  id: 'sort',
  title: '줄 세우고 반씩 줄이기',
  summary: '둘씩 견주기, 병합 정렬, 안정 정렬, 이진 탐색, 정렬하는 값어치',
  legend: {},
  steps: [
    {
      kind: '문제', short: '뒤섞인 상자', title: '20번대만 달라는데 다 봐야 합니다',
      body: ['준호가 “20번대 상자가 있나요?”라고 묻습니다. 상자가 뒤섞여 있으면 어디에 있을지 짐작할 수 없습니다. 23번을 찾은 뒤에도 뒤에 27번이 있을지 모르니 <strong>끝까지 다 봐야</strong> 합니다. 가장 작은 번호를 찾거나 겹친 번호를 고를 때도 그렇습니다.', '작은 번호부터 차례로 서 있다면 다릅니다. 20번대는 한곳에 모여 있고, 31번이 나오는 순간 그 뒤에는 20번대가 없다는 것을 압니다. 이렇게 값의 순서대로 줄 세우는 일을 <strong>정렬</strong>이라고 합니다.'],
      things: {}, trays: [
        ...film('뒤섞인 줄', [0, -190], [[0, JUMBLED], ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [0.4 + n * 0.4, JUMBLED.split(' ').map((b, i) => (i > n ? b : i === n ? `${b}${b === '23' ? '+' : '?'}` : `${b}${b === '23' ? '+' : '~'}`)).join(' ')]), [3.7, JUMBLED.split(' ').map((b) => b + (b === '23' ? '+' : '~')).join(' ')]], { back: true }),
        ...film('번호순으로 선 줄', [0, 0], [[0, SORTED], [4.3, SORTED.replace('23', '23+')], [4.9, SORTED.replace('23 31', '23+ 31~')]]),
      ],
      cards: [{ title: '20번대 찾기', cols: ['줄', '알게 된 것'], lines: timeline([[['뒤섞인 줄', '8개를 다 봐야 끝'], 3.7, '', 'bad'], [['번호순 줄', '31에서 멈춤'], 4.9, '모여 있음']]) }],
    },
    {
      kind: '개념', short: '둘씩 견주기', title: '이웃끼리 바꾸면 너무 많이 견줍니다',
      body: ['가장 먼저 떠오르는 방법은 이웃한 두 상자를 견주어, 큰 것이 앞에 있으면 자리를 바꾸는 것입니다. 앞에서 뒤로 한 번 훑으면 가장 큰 45번이 맨 뒤로 갑니다. 남은 상자로 이 일을 되풀이하면 줄이 섭니다. 상자 네 개에 <strong>여섯 번</strong> 견줬습니다.', '문제는 상자가 늘 때입니다. 여덟 개면 28번, 천 개면 약 50만 번입니다. 상자가 두 배가 되면 견주는 일이 약 네 배가 되는 O(n²)입니다. 상자 하나가 <strong>거의 모든 상자와 견주어지기</strong> 때문입니다. 백만 개라면 약 5천억 번이라 쓸 수 없습니다.'],
      things: {}, trays: film('상자 네 개', [0, 0], PAIRS.scenes),
      cards: [{ title: '이웃끼리 견준 횟수', cols: ['상자', '횟수'], lines: [tally(['4개', '0번'], ...PAIRS.rows.map(([swap, at], i) => [at, ['4개', `${i + 1}번`], swap ? '바꿈' : '그대로', i === PAIRS.rows.length - 1 ? 'new' : 'checking'])), ...still(['8개', '28번'], ['1천 개', '약 50만 번'], ['100만 개', '약 5천억 번'])] }],
    },
    {
      kind: '개념', short: '반으로 나누기', title: '하나짜리는 이미 줄 서 있습니다',
      body: ['다른 길이 있습니다. 상자를 반으로 나누고, 나눈 것을 또 반으로 나눕니다. 한 묶음에 상자가 <strong>하나만</strong> 남으면 더 할 일이 없습니다. 하나짜리 줄은 언제나 순서가 맞기 때문입니다.', '이제 거꾸로 둘씩 합칩니다. 31과 17을 합쳐 17, 31을 만들고, 45와 12를 합쳐 12, 45를 만듭니다. 큰 문제를 <strong>같은 모양의 작은 문제로 나눠</strong> 풀고 답을 합치는 방법을 분할 정복이라고 합니다. 나누는 일은 쉽고, 진짜 일은 합칠 때 합니다.'],
      things: {}, trays: [
        ...film('한 묶음', [62, -380], [[0, '31 17 45 12'], [1, '31 17 - -'], [1.3, '- - - -']]),
        ...film('두 묶음', [0, -190], [[0, '- -'], [1, '31 17'], [2.3, '31 -'], [2.4, '- -'], [4.4, '17+ 31+']]), ...film('', [186, -190], [[0, '- -'], [1.3, '45 12'], [2.6, '45 -'], [2.7, '- -'], [5.3, '12+ 45+']]),
        ...[31, 17, 45, 12].map((n, i) => film(i ? '' : '하나씩', [i * 110 - 41, 0], [[0, '-'], [2.3 + (i >> 1) * 0.3, `${n}`], [3.5 + (i >> 1) * 0.9, `${n}?`], [4.4 + (i >> 1) * 0.9, '-']])).flat(),
      ],
      cards: [{ title: '작은 묶음 합치기', cols: ['합친 둘', '결과'], lines: timeline([[['31과 17', '17, 31'], 4.4, '1번 견줌'], [['45와 12', '12, 45'], 5.3, '1번 견줌']]) }],
    },
    {
      kind: '해결', short: '합치기', title: '맨 앞의 둘만 견주면 됩니다',
      body: ['줄 선 두 묶음을 하나로 합칩니다. 두 묶음의 <strong>맨 앞만</strong> 견주어 작은 것을 내려놓습니다. 12와 19를 견주면 12가 먼저입니다. 뒤의 상자는 볼 필요가 없습니다. 묶음마다 이미 줄이 서 있어 맨 앞이 가장 작기 때문입니다. 왼쪽이 다 나가면 남은 58과 62는 견주지 않고 그대로 옮깁니다.', '이렇게 나눠서 합치는 방법이 <strong>병합 정렬</strong>입니다. 여덟 개를 하나짜리부터 합치면 모두 16번 견줍니다. 이웃끼리 바꾸면 28번입니다. 상자가 많을수록 차이가 벌어집니다. 백만 개라면 5천억 번이 아니라 2천만 번쯤입니다. 모양은 O(n log n)입니다. 대신 옮겨 놓을 자리가 더 있어야 합니다.'],
      things: {}, trays: [...film('왼쪽 묶음', [0, -190], MERGED.sides[0], { back: true }), ...film('오른쪽 묶음', [310, -190], MERGED.sides[1], { back: true }), ...film('합친 줄', [30, 0], MERGED.moves.map(([at, text]) => [at, text]))],
      cards: [{ title: '마지막으로 합칠 때', lines: [tally(['견준 횟수', '0번'], ...MERGED.moves.slice(1).filter(([, , n], i, all) => n !== all[i - 1]?.[2]).map(([at, , n]) => [at, ['견준 횟수', `${n}번`], '', n === 6 ? 'new' : 'checking'])), ...still(['여기까지 모두', '16번'])] }],
    },
    {
      kind: '개념', short: '안정 정렬', title: '값이 같으면 앞뒤를 지킵니다',
      body: ['상자가 온 차례로 서 있습니다. 1번은 서울, 2번은 부산, 3번은 서울, 4번은 부산으로 갑니다. 이것을 가나다순으로 정렬하면 부산 상자가 앞에 모입니다. 이때 부산 상자끼리는 <strong>먼저 온 2번이 여전히 4번보다 앞</strong>에 있습니다. 서울도 1번이 3번보다 앞입니다.', '이렇게 값이 같은 것끼리 원래 순서를 지키는 정렬을 <strong>안정 정렬</strong>이라고 합니다. 온 차례로 세운 뒤 지역으로 다시 정렬하면, 지역별로 모이면서도 그 안은 온 차례가 됩니다. 지키지 않는 정렬도 있으니 쓰는 도구의 설명을 확인합니다. 파이썬의 <code>sorted</code>는 안정 정렬이라고 문서에 적혀 있습니다.'],
      things: {}, trays: [...film('온 차례', [0, 0], [[0, '서1 부2 서3 부4'], [0.6, '서1 부2? 서3 부4'], [1.2, '서1 - 서3 부4'], [1.8, '서1 - 서3 -'], [2.8, '- - 서3 -'], [3.4, '- - - -']]), ...film('지역으로 정렬한 줄', [0, -190], [[0, '- - - -'], [1.2, '부2+ - - -'], [1.8, '부2+ 부4+ - -'], [2.8, '부2+ 부4+ 서1? -'], [3.4, '부2+ 부4+ 서1? 서3?']], { back: true })],
      code: {
        Python: "boxes = [('서울', 1), ('부산', 2),\n         ('서울', 3), ('부산', 4)]\nsorted(boxes, key=lambda b: b[0])\n# 부산 2, 부산 4, 서울 1, 서울 3",
        JavaScript: "const boxes = [['서울', 1], ['부산', 2],\n               ['서울', 3], ['부산', 4]];\nboxes.toSorted(\n  (a, b) => a[0].localeCompare(b[0]));\n// 부산 2, 부산 4, 서울 1, 서울 3",
        Java: 'record Box(String to, int no) {}\nvar boxes = List.of(\n  new Box("서울", 1), new Box("부산", 2),\n  new Box("서울", 3), new Box("부산", 4));\nboxes.stream()\n  .sorted(comparing(Box::to)).toList();\n// 부산 2, 부산 4, 서울 1, 서울 3',
        Kotlin: 'val boxes = listOf(\n  "서울" to 1, "부산" to 2,\n  "서울" to 3, "부산" to 4)\nboxes.sortedBy { it.first }\n// 부산 2, 부산 4, 서울 1, 서울 3',
      },
    },
    {
      kind: '개념', short: '이진 탐색', title: '볼 때마다 절반을 버립니다',
      body: ['번호순으로 선 줄에서 58번을 찾습니다. 맨 앞이 아니라 <strong>가운데</strong>인 23을 봅니다. 58은 23보다 크니 23과 그 앞은 볼 필요가 없습니다. 남은 넷의 가운데 45를 보고 또 앞을 버립니다. 세 번째에 58을 찾았습니다. 앞에서부터 읽었다면 일곱 번입니다.', '이 방법이 <strong>이진 탐색</strong>입니다. 볼 때마다 남은 상자가 반으로 줄어 O(log n)입니다. 백만 개라도 많아야 <strong>20번</strong>입니다. 단, 줄이 순서대로 서 있어야 합니다. 뒤섞인 줄에서 하면 있는 상자도 없다고 답합니다. 가운데로 바로 가야 하니 나란히 놓인 배열이어야 합니다.'],
      things: {}, trays: film('번호순으로 선 줄', [0, 0], [[0, SORTED], [0.6, '12 17 19 23? 31 45 58 62'], [1.6, '12~ 17~ 19~ 23~ 31 45 58 62'], [2.2, '12~ 17~ 19~ 23~ 31 45? 58 62'], [3.2, '12~ 17~ 19~ 23~ 31~ 45~ 58 62'], [3.8, '12~ 17~ 19~ 23~ 31~ 45~ 58+ 62']]),
      cards: [{ title: '58번 찾기', cols: ['본 상자', '남은 상자'], lines: timeline([[['23', '4개'], 1.6, '뒤쪽으로', 'checking'], [['45', '2개'], 3.2, '뒤쪽으로', 'checking'], [['58', '1개'], 3.8, '찾음']]) }],
    },
    {
      kind: '개념', short: '값어치', title: '여러 번 찾을 때 정렬이 이깁니다',
      body: ['정렬에도 일이 듭니다. 상자 백만 개를 정렬하려면 약 2천만 번 견줍니다. 하나씩 뒤지면 가장 나쁠 때 백만 번입니다. <strong>한 번만</strong> 찾을 거라면 정렬하지 않는 편이 낫습니다. 그림에서 한 층은 5백만 번입니다.', '스무 번을 찾으면 하나씩 뒤지는 쪽도 2천만 번이 되어 비슷해지고, 그 뒤로는 정렬이 이깁니다. 정렬해 두면 찾을 때마다 스무 번만 더 보면 되기 때문입니다. 정렬은 <strong>미리 한 번 내는 값</strong>입니다. 다만 새 상자가 자꾸 들어오면 줄을 지키느라 뒤를 매번 밀어야 하니 다시 따져 봅니다.'],
      things: {}, trays: [
        { label: '하나씩 뒤지기', at: [0, -310], stack: true, lines: [10, 10, 20, 20, 40, 40, 40, 40].map((n, i) => ({ cells: ['5백만'], at: { 10: 0.6, 20: 2, 40: 3.4 }[n] + (i % 2) * 0.2 + (i > 5 ? 0.4 : 0), state: n === 40 ? 'bad' : '' })) },
        pile('정렬해 두기', [0, 0], times(4, '5백만'), 0.2, 0.1, 'new'),
      ],
      cards: [{ title: '상자 100만 개, 가장 나쁠 때(대략)', cols: ['찾기', '하나씩', '정렬해 두고'], lines: timeline([[['10번', '1천만', '2천만'], 1, '하나씩', ''], [['20번', '2천만', '2천만'], 2.4, '비슷함', 'checking'], [['40번', '4천만', '2천만'], 4.2, '정렬']]) }],
    },
    {
      kind: '개념', short: '있는 것 쓰기', title: '정렬은 직접 만들지 않습니다',
      body: ['언어마다 잘 다듬은 정렬이 이미 들어 있습니다. 파이썬에는 <code>sorted</code>와 이진 탐색을 해 주는 <code>bisect</code>가 있습니다. 직접 만들면 상자가 없을 때나 같은 번호가 있을 때를 빠뜨리기 쉽습니다. 이 레슨은 만드는 법이 아니라 <strong>무엇을 부탁하는지 알기 위한 것</strong>입니다.', '들어 있는 정렬은 사정도 봐 줍니다. 파이썬의 정렬은 <strong>이미 줄 선 부분을 알아보고</strong> 그대로 씁니다. 처음부터 번호순인 여덟 개를 주면 이웃끼리 일곱 번만 견주고 끝냅니다. 우리가 정할 것은 무엇을 기준으로 줄 세울지, 그리고 정말 정렬이 필요한지입니다.'],
      things: {}, trays: film('이미 번호순인 줄', [0, 0], [[0, SORTED], ...times(7, '').map((_, n) => [0.4 + n * 0.6, SORTED.split(' ').map((b, i) => (i < n ? `${b}+` : i <= n + 1 ? `${b}?` : b)).join(' ')]), [4.6, SORTED.split(' ').map((b) => `${b}+`).join(' ')]]),
      code: {
        Python: 'from bisect import bisect_left\nline = sorted([31, 17, 45, 12])\nline      # [12, 17, 31, 45]\nbisect_left(line, 31)  # 2번 칸',
        Java: 'int[] line = {31, 17, 45, 12};\nArrays.sort(line);\n// line은 [12, 17, 31, 45]\nArrays.binarySearch(line, 31); // 2번 칸',
        Kotlin: 'val line =\n  listOf(31, 17, 45, 12).sorted()\nline // [12, 17, 31, 45]\nline.binarySearch(31) // 2번 칸',
      },
      cards: [{ title: '파이썬이 견준 횟수', lines: [tally(['번호순 여덟 개', '0번'], ...times(7, '').map((_, n) => [0.4 + n * 0.6, ['번호순 여덟 개', `${n + 1}번`], '', n === 6 ? 'new' : 'checking']))] }],
    },
    {
      kind: '요약', short: '정리', title: '한 번 줄 세우면 반씩 줄입니다',
      body: ['<dl class="terms"><dt>정렬</dt><dd>값의 순서대로 줄 세우기. 좋은 방법은 O(n log n)</dd><dt>병합 정렬</dt><dd>반으로 나눠 줄 세우고, 맨 앞끼리 견줘 합치기</dd><dt>안정 정렬</dt><dd>값이 같으면 원래 앞뒤를 지키는 정렬</dd><dt>이진 탐색</dt><dd>순서대로 선 줄의 가운데를 보고 절반을 버리기. O(log n)</dd></dl>', '반씩 줄이는 힘은 좋지만, 새 상자가 올 때마다 줄을 미는 것이 부담입니다. 다음에는 자리를 밀지 않고도 갈래를 따라 반씩 줄이는 방법을 봅니다.'],
      things: {}, trays: film('번호순으로 선 줄', [0, 0], [[0, '12~ 17~ 19~ 23~ 31~ 45~ 58+ 62']]),
      cards: [{ title: '고르는 기준', lines: still(['한 번만 찾기', '하나씩 보기'], ['여러 번, 범위도 찾기', '정렬해 두기'], ['하나만 콕 집기', '해시 표']) }],
    },
  ],
};
