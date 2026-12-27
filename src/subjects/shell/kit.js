// 터미널과 셸 레슨들이 함께 쓰는 배치와 도구. 예시는 합창단의 녹음 파일 정리다
import { actors } from '../kit.js';

// 이름표 → 물체. 금색은 폴더와 정해진 때를 맡는 것, 초록은 셸이 실행하는 프로그램, 보라는 글이 적힌 파일이다
export const { place, line, split, call, back, give, pass, say } = actors({
  민지: 'minji', 준호: 'junho', 단원들: 'customer', '내 노트북': 'laptop',
  터미널: 'music', '파일 창': 'music', 화면: 'screen', 셸: 'controller', '서버의 셸': 'controller', '새 셸': 'svc',
  '새 녹음': 'registry', sop: 'dns', 휴지통: 'firewall', '/': 'gateway', home: 'registry', etc: 'dns', 'minji 집': 'balancer', choir: 'stage', 'USB 메모리': 'ram', '~/bin': 'registry', '/usr/bin': 'dns', '지금 폴더': 'stage', 시스템: 'balancer',
  ls: 'kubelet', cut: 'kubelet', grep: 'browser', sort: 'browser', uniq: 'svc', rm: 'kubelet', sudo: 'gateway', 변환: 'kubelet', tmux: 'stage', systemd: 'registry', cron: 'scheduler',
  '명령 기록': 'svcB', 변수: 'svcB', 'list.txt': 'queue', 'ok.txt': 'queue', 'tidy.sh': 'queue', '임시 파일': 'queue', '설정 파일': 'queue', '신청 앱': 'music', 홈페이지: 'serverB', '서버 1': 'serverB', '서버 2': 'server',
});
export const legend = { ask: '시키는 말', answer: '돌아온 답', write: '글이나 파일' };
// 옆으로 놓인 낱말 블록. 프로그램이 받은 낱말 하나가 블록 하나다
export const words = (label, list, at = [0, 0], from = 0.4, back) => ({ label, at, back, lines: list.map(([text, state = 'new'], i) => ({ cells: [text], at: from + i * 0.4, state })) });
