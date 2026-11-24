import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const files=fs.readdirSync('tests').filter(p=>/^test-.*\.mjs$/.test(p)).sort();let failed=0;
for(const file of files){const r=spawnSync(process.execPath,['tests/'+file],{stdio:'inherit'});if(r.status!==0)failed++;}
console.log(`${files.length-failed}/${files.length} suites passed.`);process.exitCode=failed?1:0;
