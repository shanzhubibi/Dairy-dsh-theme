import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
execFileSync(process.execPath,['scripts/build.mjs']);const before=['client.js','theme.css'].map(hash);execFileSync(process.execPath,['scripts/build.mjs']);assert.deepEqual(['client.js','theme.css'].map(hash),before);
execFileSync(process.execPath,['--check','client.js']);execFileSync(process.execPath,['--check','index.js']);
for(const p of ['client.js','theme.css','README.md','ARTWORK-LICENSE.md','THIRD_PARTY_NOTICES.md','licenses/OFL-WenKai.txt']){const s=fs.readFileSync(p,'utf8');assert.ok(!s.includes('\uFFFD'),'Replacement character: '+p);assert.ok(!/\/Users\/|codex-clipboard-|profiles\/default|__[A-Z]+__/.test(s),'Private path or unresolved token: '+p);}
for(const p of Object.values(JSON.parse(fs.readFileSync('src/art.json'))))assert.ok(fs.statSync(path.join('src',p)).size>0);
const {catalog}=await import('../src/legacy/model.mjs');assert.equal(Object.keys(catalog).filter(k=>/^sketch\d+$/.test(k)).length,40);
assert.ok(fs.readFileSync('ARTWORK-LICENSE.md','utf8').includes('单独'));assert.ok(fs.readFileSync('licenses/OFL-WenKai.txt','utf8').includes('SIL OPEN FONT LICENSE'));
console.log('PASS: deterministic build, syntax, 40 catalog entries, asset references, notices, Unicode and private-path guards');
