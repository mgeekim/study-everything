import { execSync } from 'node:child_process';

const git = (args) => execSync(`git ${args}`, { encoding: 'utf8' }).trim();

export default {
  // 홈 아래에 보이는 버전. 커밋하지 않은 변경이 있으면 -dirty가 붙고, 태그를 달면 태그 이름이 앞에 온다
  define: { __VERSION__: JSON.stringify(`${git('log -1 --format=%cs')} (${git('describe --tags --always --dirty')})`) },
};
