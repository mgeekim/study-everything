// 홈에 보이는 주제 목록. 새 주제는 폴더를 만들고 여기에 더한다.
import { android } from './android/index.js';
import { camera } from './camera/index.js';
import { database } from './database/index.js';
import { docker } from './docker/index.js';
import { network } from './network/index.js';

export const subjects = [database, network, docker, android, camera];
