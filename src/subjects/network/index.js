import { box, iso, put, svg } from '../../iso.js';
import { address } from './address.js';
import { fast } from './fast.js';
import { home } from './home.js';
import { http } from './http.js';
import { memory } from './memory.js';
import { origin } from './origin.js';
import { packets } from './packets.js';
import { proxy } from './proxy.js';
import { secure } from './secure.js';
import { talk } from './talk.js';
import { why } from './why.js';

const wire = (d) => svg('path', { class: 'icon', d });
const at = (x, y) => iso(x, y, 12).join(' ');

export const network = {
  id: 'network',
  title: '네트워크와 HTTP',
  summary: '주소창에 입력한 뒤 화면이 뜰 때까지, 컴퓨터들이 주고받는 이야기',
  color: 'var(--gold)',
  // 가운데 공유기에 이어진 네 기기
  art: () => [
    wire(`M${at(-62, -62)}L${at(62, 62)}M${at(62, -62)}L${at(-62, 62)}`),
    put(-62, -62, 12, box('violet', 20, 20, 44, 7)),
    put(62, -62, 12, box('blue', 20, 20, 44, 7)),
    wire(`M${iso(-14, -14, 40)}v-34M${iso(14, -14, 40)}v-34`),
    put(0, 0, 12, box('gold', 28, 28, 18, 8)),
    put(-62, 62, 12, box('green', 20, 20, 24, 7)),
    put(62, 62, 12, box('red', 20, 20, 24, 7)),
  ],
  lessons: [why, address, home, packets, http, secure, memory, origin, fast, talk, proxy],
  soon: [],
};
