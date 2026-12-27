import { person, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { more } from './more.js';
import { oauth } from './oauth.js';
import { oidc } from './oidc.js';
import { password } from './password.js';
import { right } from './right.js';
import { session } from './session.js';
import { why } from './why.js';

const grown = (k, shape, tone) => svg('g', { transform: `scale(${k})` }, ...SHAPES[shape](tone));

export const auth = {
  id: 'auth',
  title: '로그인과 권한',
  summary: '누구인지 확인하고, 무엇을 해도 되는지 정하고, 다른 앱에 조금만 빌려주는 방법',
  color: 'var(--honey)',
  // 자물쇠를 채운 사진첩과, 들어가려는 사람
  art: () => [put(-18, -52, 12, grown(1.4, 'frame', 'gold')), put(46, 6, 12, grown(1.1, 'lock', 'violet')), person('green', -34, 58)],
  look: {
    names: {
      사진첩: 'frame', '사진 창고': 'frame', '가짜 사진첩': 'frame', '로그인 창구': 'clerk', '사진첩 창구': 'clerk', '다른 창구': 'clerk', '로그인 확인': 'lock', '권한 확인': 'gate',
      '인화 가게': 'store', 쇼핑몰: 'cartPhone', '퀴즈 앱': 'chatPhone', '해시 함수': 'cog', '유출 목록': 'papers', 휴대폰: 'gridPhone', '민지의 휴대폰': 'gridPhone', '사진첩 앱': 'gridPhone', '사진첩 화면': 'browser', '일정 앱': 'listPhone', '문서 앱': 'papers',
    },
    load: (p) => (/사진/.test(p.tag) ? 'photo' : /표|권|코드|번$/.test(p.tag) ? 'ticket' : undefined),
  },
  lessons: [why, password, more, session, right, oauth, oidc],
  soon: [],
};
