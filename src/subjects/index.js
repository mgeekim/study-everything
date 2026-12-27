// 홈에 보이는 주제 목록. 새 주제는 폴더를 만들고 여기에 더한다.
import { androidApp } from './android-app/index.js';
import { android } from './android/index.js';
import { api } from './api/index.js';
import { auth } from './auth/index.js';
import { cameraDev } from './camera-dev/index.js';
import { cameraUse } from './camera-use/index.js';
import { camera } from './camera/index.js';
import { codingAgent } from './coding-agent/index.js';
import { database } from './database/index.js';
import { docker } from './docker/index.js';
import { git } from './git/index.js';
import { kubernetes } from './kubernetes/index.js';
import { llmWiki } from './llm-wiki/index.js';
import { network } from './network/index.js';
import { observe } from './observe/index.js';
import { orm } from './orm/index.js';
import { os } from './os/index.js';
import { patterns } from './patterns/index.js';
import { rust } from './rust/index.js';
import { security } from './security/index.js';
import { shell } from './shell/index.js';
import { supply } from './supply/index.js';
import { system } from './system/index.js';
import { tactics } from './tactics/index.js';
import { verify } from './verify/index.js';
import { web } from './web/index.js';

export const subjects = [git, shell, os, database, orm, network, api, security, auth, docker, kubernetes, patterns, system, tactics, observe, codingAgent, verify, supply, rust, web, android, androidApp, camera, cameraDev, cameraUse, llmWiki];
