import assert from 'node:assert/strict';import fs from 'node:fs';import {Window} from 'happy-dom';
const source=fs.readFileSync('src/features/notes.js','utf8'),key='bulei-global-notes-v2';
const win=new Window({url:'http://localhost/notes-styles-test'}),doc=win.document;win.innerWidth=1100;win.innerHeight=800;
win.eval(source+';window.makeNotes=createBuleiNotes');const button=doc.createElement('button');doc.body.append(button);let api=win.makeNotes(doc);api.attach(button);
const expected=['pink','fold','grid','ruled','tape','torn'],options=[...doc.querySelectorAll('[data-add]')];assert.deepEqual(options.map(b=>b.dataset.add),expected);
for(const option of options){const id=option.dataset.add;assert.equal(option.querySelector('.note-sample').dataset.noteStyle,id);assert.equal(option.querySelector('.note-sample').textContent,'');assert.equal(option.querySelector('.note-label'),null);button.click();option.click();assert.equal(doc.querySelector('.bulei-notes').hidden,true);const current=doc.querySelector(`.bulei-floating-note[data-note-style=${id}]`);assert.ok(current);const text=current.querySelector('textarea');assert.equal(doc.activeElement,text);text.value='款式测试 '+id;text.dispatchEvent(new win.Event('input'));}
button.click();doc.querySelector('[data-close]').click();const saved=JSON.parse(win.localStorage.getItem(key));assert.deepEqual(saved.notes.map(n=>n.style),expected);assert.deepEqual(saved.notes.map(n=>[n.w,n.h]),expected.map(()=>[240,180]));
api.dispose();api=win.makeNotes(doc);api.attach(button);assert.equal(doc.querySelectorAll('.bulei-floating-note').length,6);for(const id of expected)assert.equal(doc.querySelector(`[data-note-style=${id}].bulei-floating-note textarea`).value,'款式测试 '+id);
const raw=win.localStorage.getItem(key);for(let i=0;i<10;i++){win.innerWidth=400;win.innerHeight=350;win.dispatchEvent(new win.Event('resize'));win.innerWidth=1100;win.innerHeight=800;win.dispatchEvent(new win.Event('resize'));}assert.equal(win.localStorage.getItem(key),raw);
// A window smaller than the normal note minimum must still save a reloadable note.
win.innerWidth=150;win.innerHeight=145;
button.click();doc.querySelector('[data-add=pink]').click();
const tinySaved=JSON.parse(win.localStorage.getItem(key));
assert.deepEqual(tinySaved.notes.map(n=>[n.w,n.h]),Array.from({length:7},()=>[240,180]));
api.dispose();api=win.makeNotes(doc);api.attach(button);
assert.equal(doc.querySelectorAll('.bulei-floating-note').length,7);
api.dispose();win.happyDOM.abort();console.log('PASS: six visual picker samples, correct chosen skin and focus, text/style/size persistence, reload and 10 window cycles without layout changes');
