// 라이트/다크 전환. 처음 테마는 index.html의 <head>에서 정한다.
import { $ } from './dom.js';

const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');

function apply(theme) {
  root.dataset.theme = theme;
  $('theme').ariaLabel = $('theme').title = theme === 'dark' ? '라이트 테마로 바꾸기' : '다크 테마로 바꾸기';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
}

$('theme').addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  apply(theme);
  try { localStorage.setItem('theme', theme); } catch {} // 저장이 막힌 브라우저에서도 전환은 된다
});
// 직접 고르기 전에는 기기 설정이 바뀌면 따라간다
system.addEventListener('change', () => {
  let saved;
  try { saved = localStorage.getItem('theme'); } catch {}
  if (!saved) apply(system.matches ? 'dark' : 'light');
});
apply(root.dataset.theme);
