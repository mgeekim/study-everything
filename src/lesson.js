// 레슨 화면: 설명, 단계 막대, 버튼과 키보드
import { $, make } from './dom.js';
import { createStage } from './stage.js';
import { linesAt } from './story.js';

// 이야기 시각이 바뀔 때마다 카드의 줄과 멈춤 버튼을 맞춘다
const stage = createStage($('stage'), (step, t, paused) => {
  linesAt(step, t).forEach((line, i) => {
    const li = $('lines').children[i];
    if (li.dataset.state === line.state) return;
    li.dataset.state = line.state;
    li.lastChild.textContent = line.note;
  });
  const label = paused ? '▶ 재생' : '❚❚ 멈춤';
  if ($('pause').textContent !== label) $('pause').textContent = label;
});

let steps = [], index = -1, base = '', after;

// after는 마지막 단계 다음에 갈 곳: { href, label }
export function openLesson(subject, lesson, i, next) {
  if (lesson.steps !== steps) {
    stage.close();
    steps = lesson.steps;
    index = -1;
    base = `#/${subject.id}/${lesson.id}`;
    $('steps').replaceChildren(...steps.map((s, k) => make('li', {}, make('a', { href: `${base}/${k + 1}` }, make('b', { textContent: k + 1 }), make('span', { textContent: s.short })))));
    $('legend').replaceChildren(...Object.entries(lesson.legend).flatMap(([kind, text]) => [make('i', { className: kind }), text]));
  }
  after = next;
  i = Math.min(Math.max(i, 0), steps.length - 1);
  if (i === index) return;
  index = i;
  const step = steps[i];
  $('number').textContent = `${i + 1} / ${steps.length}`;
  $('kind').textContent = $('kind').dataset.kind = step.kind;
  $('title').textContent = step.title;
  $('body').innerHTML = step.body.map((b) => (b.startsWith('<dl>') ? b : `<p>${b}</p>`)).join(''); // story.js에 직접 쓴 글만 들어온다
  $('card').hidden = !step.card;
  $('card-title').textContent = step.card?.title ?? '';
  $('lines').replaceChildren(...(step.card?.lines ?? []).map((l) => make('li', {}, make('span', { textContent: l.text }), make('em'))));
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
  stage.show(step);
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
