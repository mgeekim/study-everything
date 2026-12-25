// 모든 레슨이 함께 쓰는 이야기 시간표 도구. 화면은 시각 t(초)만으로 정해지므로 멈춤과 다시 보기가 저절로 맞는다.
export const HOP = 1; // 점이 연결선 하나를 지나는 시간

export const send = (from, to, at, kind, more) => ({ from, to, at, end: at + HOP, kind, ...more });
export const ask = (from, to, at, tag) => send(from, to, at, 'ask', { tag });
export const answer = (from, to, at, tag) => send(from, to, at, 'answer', { tag });
export const write = (from, to, at, tag) => send(from, to, at, 'write', { tag });

// 줄 하나의 변화: 처음 모습, 나타나는 순간(at), 그 뒤의 변화(then)
const changes = (line) => {
  const start = { state: line.state ?? '', note: line.note ?? '', cells: line.cells ?? [line.text] };
  const first = line.at == null ? [{ at: -Infinity, ...start }] : [{ at: -Infinity, ...start, state: 'hidden', note: '' }, { at: line.at, ...start }];
  return (line.then ?? []).reduce((all, c) => [...all, { note: '', cells: all.at(-1).cells, ...c }], first);
};

// 시각 t에 각 줄이 보이는 모습. before와 since는 블록이 이전 상태에서 부드럽게 넘어가는 데 쓴다.
export const linesAt = (lines, t) =>
  lines.map((line) => {
    const all = changes(line);
    const i = all.findLastIndex((c) => t >= c.at);
    return { ...all[i], before: all[Math.max(i - 1, 0)].state, since: t - all[i].at };
  });

// 이야기가 끝나는 시각. 잠시 멈춰 결과를 보여 준 뒤 처음으로 돌아간다.
export function ending({ packets = [], cards = [], trays = [], joins = [] }) {
  const lines = [...cards, ...trays].flatMap((x) => x.lines.flatMap(changes)).map((c) => c.at).filter(Number.isFinite);
  return Math.max(1, ...packets.map((p) => p.end), ...lines, ...joins.map((j) => j.at)) + 0.5;
}
export const REST = 2.5;
