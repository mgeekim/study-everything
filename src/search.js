// 검색: 주제와 레슨, 단계의 글을 모아 낱말이 모두 든 것을 찾는다. DOM을 쓰지 않는다
import { codesOf } from './code.js';

const nfc = (s) => String(s).normalize('NFC');
const ENTITIES = { lt: '<', gt: '>', amp: '&' };
const plain = (html) => html.replace(/<\/d[dt]>/g, ' ').replace(/<[^>]+>/g, '').replace(/&(lt|gt|amp);/g, (_, name) => ENTITIES[name]);

const cardText = ({ title, cols = [], types = [], lines }) =>
  [title, ...cols, ...types, ...new Set(lines.flatMap((l) => [l, ...(l.then ?? [])]).flatMap((l) => [...(l.cells ?? [l.text ?? '']).map((v) => v ?? 'NULL'), l.note ?? '']))].filter((v) => v !== '').join(' ');

function entry(href, where, name, title, text = '') {
  [name, title, text] = [name, title, text].map(nfc);
  const inName = name.toLowerCase();
  const inTitle = `${inName}\n${title.toLowerCase()}`;
  const all = `${inTitle}\n${text.toLowerCase()}`;
  return { href, where, name, title, text, ranks: [inName, inTitle, all, `${all}\n${nfc(where).toLowerCase()}`] };
}

export const collect = (subjects) => subjects.flatMap((s) => [
  entry(`#/${s.id}`, '주제', s.title, s.summary),
  ...s.lessons.flatMap((l) => [
    entry(`#/${s.id}/${l.id}/1`, `${s.title} › 레슨`, l.title, l.summary),
    ...l.steps.map((step, i) => entry(`#/${s.id}/${l.id}/${i + 1}`, `${s.title} › ${l.title}`, step.short, step.title,
      [...step.body.map(plain), ...(step.cards ?? []).map(cardText), ...Object.values(codesOf(step))].join('\n'))),
  ]),
]);

export const wordsOf = (query) => nfc(query).toLowerCase().split(/\s+/).filter(Boolean);

// 이름, 제목이나 요약, 본문, 속한 주제와 레슨의 이름까지 넣어 맞은 순서. 같은 급은 원래 순서
export function search(entries, words) {
  const found = [[], [], [], []];
  for (const e of entries) found[e.ranks.findIndex((text) => words.every((w) => text.includes(w)))]?.push(e);
  return found.flat();
}

// 한글을 조합하는 중에는 '프로세스'가 잠깐 '프롯'이 된다. 덜 쓴 끝 글자에서 홀로 있는 자모나 받침을 뗀다
export function withoutTail(query) {
  const text = nfc(query);
  const code = text.charCodeAt(text.length - 1);
  if (code >= 0x3131 && code <= 0x3163) return text.slice(0, -1);
  if (code >= 0xac00 && code <= 0xd7a3) return text.slice(0, -1) + String.fromCharCode(code - ((code - 0xac00) % 28));
  return text;
}

// 맞은 낱말에서 글을 나눈다. 홀수 번째 조각이 맞은 낱말이다
export function split(text, words) {
  const low = text.toLowerCase();
  const parts = [];
  for (let i = 0; ; ) {
    const [hit] = words.map((w) => ({ at: low.indexOf(w, i), size: w.length })).filter((h) => h.at >= 0).sort((a, b) => a.at - b.at || b.size - a.size);
    if (!hit) return [...parts, text.slice(i)];
    parts.push(text.slice(i, hit.at), text.slice(hit.at, (i = hit.at + hit.size)));
  }
}

// 맞은 낱말의 앞뒤 글. 이름이나 제목에만 맞았으면 빈 글이다
export function excerpt(text, words) {
  const [before, hit] = split(text, words);
  if (hit === undefined) return '';
  const from = Math.max(0, before.length - 30);
  const to = before.length + 90;
  return (from ? '…' : '') + text.slice(from, to) + (to < text.length ? '…' : '');
}
