// 모든 레슨이 함께 쓰는 이야기 시간표 도구. 화면은 시각 t(초)만으로 정해지므로 멈춤과 다시 보기가 저절로 맞는다.
export const HOP = 1; // 점이 연결선 하나를 지나는 시간

export const send = (from, to, at, kind, more) => ({ from, to, at, end: at + HOP, kind, ...more });
export const ask = (from, to, at, tag) => send(from, to, at, 'ask', { tag });
export const answer = (from, to, at, tag) => send(from, to, at, 'answer', { tag });
export const write = (from, to, at, tag) => send(from, to, at, 'write', { tag });

// 이야기가 끝나는 시각. 잠시 멈춰 결과를 보여 준 뒤 처음으로 돌아간다.
export function ending(step) {
  const lines = step.card?.lines ?? [];
  return Math.max(...step.packets.map((p) => p.end), ...lines.flatMap((l) => [l.at ?? 0, ...(l.then ?? []).map((c) => c.at)])) + 0.5;
}
export const REST = 2.5;

// 시각 t에 카드의 각 줄이 보이는 모습
export const linesAt = (step, t) =>
  (step.card?.lines ?? []).map((line) => {
    if (t < (line.at ?? -Infinity)) return { text: line.text, state: 'hidden', note: '' };
    const { state = '', note = '' } = (line.then ?? []).findLast((c) => t >= c.at) ?? line;
    return { text: line.text, state, note };
  });
