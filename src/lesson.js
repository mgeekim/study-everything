// 레슨 화면: 설명, 단계 막대, 버튼과 키보드
import { codesOf, languageOf } from './code.js';
import { $, make } from './dom.js';
import { createStage } from './stage.js';
import { linesAt } from './story.js';

// 이야기 시각이 바뀔 때마다 카드의 줄과 멈춤 버튼을 맞춘다
const stage = createStage($('stage'), $('cards'), (step, t, paused) => {
  (step.cards ?? []).forEach((card, c) => linesAt(card.lines, t).forEach((line, i) => {
    const row = $('cards').querySelectorAll('tbody')[c].children[i];
    if (row.at === line.at) return;
    row.at = line.at;
    row.dataset.state = line.state;
    line.cells.forEach((v, k) => (row.children[k].textContent = v ?? 'NULL'));
    row.lastChild.textContent = line.note;
  }));
  const label = paused ? '▶ 재생' : '❚❚ 멈춤';
  if ($('pause').textContent !== label) $('pause').textContent = label;
});

const KEYWORDS = /\b(SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|LIMIT|LIKE|IS NULL|NOT NULL|UNIQUE|CHECK|ALTER TABLE|ADD COLUMN|GRANT|DESC|COUNT|AVG|MAX|AS|INSERT INTO|VALUES|UPDATE|SET|DELETE|CREATE TABLE|CREATE INDEX|PRIMARY KEY|REFERENCES|LEFT JOIN|JOIN|ON|INTEGER|TEXT|BEGIN|COMMIT|ROLLBACK|WORKDIR|COPY|RUN|CMD|USER|ENV|interface|oneway|service|val|override|fun|adb shell|git [a-z-]+|docker(?: compose)? [a-z]+)\b/;
// 여러 언어로 적은 코드에서는 이름을 짓는 낱말만 굵게 한다
const DECLARES = /\b(class|interface|typealias|def|fun|function|const|let|val|var|override)\b/;
const showCode = (code, words = KEYWORDS) => make('pre', {}, ...code.split(words).map((part, i) => (i % 2 ? make('b', { textContent: part }) : part)));

let language; // 직접 고른 언어. 그 언어가 없는 단계를 지나도 그대로 둔다
try { language = localStorage.getItem('language'); } catch {}

function showCodes(codes) {
  const names = Object.keys(codes);
  if (names.length < 2) return names.map((name) => showCode(codes[name]));
  // 모든 언어를 한자리에 겹쳐 두어, 언어를 바꿔도 카드 크기와 그림이 그대로다
  const panes = names.map((name) => Object.assign(showCode(codes[name], DECLARES), { id: `code-${name}`, role: 'tabpanel', ariaLabel: name }));
  const tabs = names.map((name) => make('button', { id: `tab-${name}`, role: 'tab', textContent: name, onclick: () => {
    language = name;
    try { localStorage.setItem('language', name); } catch {}
    select(name);
  } }));
  const select = (name) => names.forEach((n, i) => {
    tabs[i].ariaSelected = n === name;
    tabs[i].tabIndex = n === name ? 0 : -1;
    panes[i].classList.toggle('off', n !== name);
  });
  tabs.forEach((tab, i) => tab.setAttribute('aria-controls', panes[i].id));
  select(languageOf(codes, language));
  const list = make('div', { role: 'tablist', ariaLabel: '코드의 언어', onkeydown: (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = tabs.indexOf(e.target);
    const tab = { ArrowRight: tabs[i + 1] ?? tabs[0], ArrowLeft: tabs.at(i - 1), Home: tabs[0], End: tabs.at(-1) }[e.key];
    if (!tab) return;
    e.preventDefault();
    e.stopPropagation(); // 화살표가 단계까지 넘기지 않게 한다
    tab.focus();
    tab.click();
  } }, ...tabs);
  return [make('div', { className: 'codes' }, list, ...panes)];
}

function showCard({ title, cols, types, mark = [], lines }) {
  const cells = (tag, values) => values.map((v, i) => make(tag, { className: mark.includes(cols?.[i]) ? 'mark' : '' }, v));
  const head = (c, i) => [c, ...(types ? [make('small', { textContent: types[i] })] : [])];
  // 앞으로 나올 글자를 모두 담는 보이지 않는 줄. 재생 중에 카드 폭이 바뀌지 않게 한다.
  const all = lines.flatMap((l) => [l, ...(l.then ?? [])]);
  const width = (values) => values.map((v) => make('div', { textContent: v ?? 'NULL' }));
  const count = lines.length ? (lines[0].cells ?? [0]).length : 0;
  const sizer = Array.from({ length: count }, (_, i) => make('td', {}, ...width(all.filter((l) => l.cells || l.text).map((l) => (l.cells ?? [l.text])[i]))));
  return make('section', { className: 'card' },
    make('h2', { textContent: title }),
    make('table', {},
      ...(cols ? [make('thead', {}, make('tr', {}, ...cells('th', cols.map((c, i) => make('span', {}, ...head(c, i)))), make('th')))] : []),
      make('tbody', {}, ...lines.map((l) => make('tr', {}, ...cells('td', (l.cells ?? [l.text]).map(() => '')), make('td', { className: 'state' })))),
      make('tfoot', {}, make('tr', {}, ...sizer, make('td', { className: 'state' }, ...width(all.map((l) => l.note ?? ''))))),
    ),
  );
}

let steps = [], index = -1, base = '', after;

// after는 마지막 단계 다음에 갈 곳: { href, label }
export function openLesson(subject, lesson, i, next) {
  if (lesson.steps !== steps) {
    stage.close();
    steps = lesson.steps;
    index = -1;
    base = `#/${subject.id}/${lesson.id}`;
    $('steps').replaceChildren(...steps.map((s, k) => make('li', {}, make('a', { href: `${base}/${k + 1}` }, make('b', { textContent: k + 1 }), make('span', { textContent: s.short })))));
  }
  after = next;
  i = Math.min(Math.max(i, 0), steps.length - 1);
  if (i === index) return;
  index = i;
  const step = steps[i];
  $('legend').replaceChildren(...Object.entries(step.legend ?? lesson.legend).flatMap(([kind, text]) => [make('i', { className: kind }), text]));
  $('number').textContent = `${i + 1} / ${steps.length}`;
  $('kind').textContent = $('kind').dataset.kind = step.kind;
  $('term').textContent = step.short;
  $('title').textContent = step.title;
  $('body').innerHTML = step.body.map((b) => (b.startsWith('<dl') ? b : `<p>${b}</p>`)).join(''); // 레슨 파일에 직접 쓴 글만 들어온다
  const codes = showCodes(codesOf(step));
  $('cards').hidden = !codes.length && !step.cards;
  $('cards').replaceChildren(...codes, ...(step.cards ?? []).map(showCard));
  $('prev').disabled = i === 0;
  $('next').textContent = steps[i + 1] ? `다음: ${steps[i + 1].short} →` : `${after.label} →`;
  [...$('steps').children].forEach((li, k) => {
    li.className = k < i ? 'past' : '';
    if (k === i) li.firstChild.setAttribute('aria-current', 'step');
    else li.firstChild.removeAttribute('aria-current');
  });
  const now = $('steps').children[i];
  $('steps').scrollLeft = now.offsetLeft - ($('steps').clientWidth - now.offsetWidth) / 2;
  $('panel').scrollTop = 0;
  stage.show(step, subject.look);
}


export function closeLesson() {
  stage.close();
  steps = [];
}

const go = (d) => {
  if (steps[index + d]) location.hash = `${base}/${index + d + 1}`;
  else if (d > 0) location.hash = after.href;
};
$('prev').addEventListener('click', () => go(-1));
$('next').addEventListener('click', () => go(1));
$('pause').addEventListener('click', stage.pause);
$('replay').addEventListener('click', stage.replay);
addEventListener('keydown', (e) => {
  if (!steps.length || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight' && steps[index + 1]) go(1);
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'r') stage.replay();
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    stage.pause();
  }
});
