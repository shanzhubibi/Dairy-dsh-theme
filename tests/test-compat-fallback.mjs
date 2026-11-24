import {Window} from 'happy-dom';import fs from 'node:fs';import assert from 'node:assert/strict';
const w=new Window({url:'http://localhost/'}),d=w.document,child=new Window({url:'http://localhost/guizang-design/'});
child.document.body.innerHTML='<p>中文欢迎语 · Bulei 🐾</p><code>const 中文 = 1;</code><i style="font-family:icons">&#xe001;</i>';
const original=child.document.body.innerHTML,make=new Function(fs.readFileSync('src/features/compat.js','utf8')+';return createBuleiPluginCompatibility')(),api=make(d);
const frame=d.createElement('iframe');frame.src='/guizang-design/';Object.defineProperty(frame,'contentDocument',{value:child.document});d.body.append(frame);api.refresh();frame.dispatchEvent(new w.Event('load'));api.refresh();assert.equal(child.document.querySelectorAll('style[data-bulei-plugin-compat]').length,1);assert.match(child.document.querySelector('style').textContent,/PingFang SC/);assert.equal(child.document.body.innerHTML,original);
for(let i=0;i<10;i++){d.body.toggleAttribute('data-ds-dark-theme');api.refresh();assert.equal(child.document.querySelectorAll('style').length,1)}
frame.remove();api.refresh();api.dispose();assert.equal(child.document.querySelector('style'),null);await w.happyDOM.close();await child.happyDOM.close();console.log('PASS: late frame/load, font fallback, unchanged Chinese/emoji/code/icon content, repeated dark sync, cleanup');
