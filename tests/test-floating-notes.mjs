import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Window} from 'happy-dom';
const source=fs.readFileSync('src/features/notes.js','utf8');
const key='bulei-global-notes-v2',oldKey='bulei-global-notes-v1';
function setup(storage={},platform='macos'){
 const win=new Window({url:'http://localhost/notes-test'});win.innerWidth=1100;win.innerHeight=800;
 const frames=new Map();let frameId=0;win.requestAnimationFrame=fn=>{frames.set(++frameId,fn);return frameId};win.cancelAnimationFrame=id=>frames.delete(id);const flush=()=>{const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn(0))};
 const capture=new WeakMap();win.HTMLElement.prototype.setPointerCapture=function(id){capture.set(this,id)};win.HTMLElement.prototype.hasPointerCapture=function(id){return capture.get(this)===id};win.HTMLElement.prototype.releasePointerCapture=function(){capture.delete(this)};
 for(const[k,v]of Object.entries(storage))win.localStorage.setItem(k,v);
 win.eval(source+';window.makeNotes=createBuleiNotes;');let command,catalog=[],listeners=[],rev=0;const recordings=[];let mode='okay';
 const shortcuts={catalog:{getSnapshot:()=>catalog,subscribe:fn=>{listeners.push(fn);return()=>listeners=listeners.filter(x=>x!==fn)}},config:{getSnapshot:()=>({revision:rev,status:'ready'})},fixedCatalog:{getSnapshot:()=>[{id:'reserved.action',label:'已有操作'}]},register:c=>{command=c;catalog=[{id:c.id,keys:[],binding:null}];return()=>command=null},recording:async v=>{recordings.push(v)},describeBinding:b=>({binding:b,keys:b?['⌘','Y']:[],issue:mode==='issue'?'reserved':null,conflicts:mode==='conflict'?['reserved.action']:[]}),edit:async (op,revision)=>{assert.equal(revision,rev);rev++;catalog=[{id:command.id,binding:op.binding,keys:op.binding?['⌘','Y']:[]}];listeners.forEach(fn=>fn());return {status:'saved'}}};
 shortcuts.platform=platform;
 const doc=win.document,button=doc.createElement('button');doc.body.append(button);const api=win.makeNotes(doc,{shortcuts});api.attach(button);
 const q=s=>doc.querySelector(s),all=()=>[...doc.querySelectorAll('.bulei-floating-note')],saved=()=>JSON.parse(win.localStorage.getItem(key));
 const point=(el,type,x,y)=>el.dispatchEvent(new win.PointerEvent(type,{bubbles:true,pointerId:1,button:0,clientX:x,clientY:y}));
 return {frames,flush,win,doc,api,button,q,all,saved,point,command:()=>command,recordings,mode:v=>mode=v,close:()=>{api.dispose();win.happyDOM.abort()}};
}
const legacy=JSON.stringify([{id:'one',text:'原有笔记',createdAt:1,updatedAt:2},{id:'two',text:'第二张',createdAt:3,updatedAt:4}]);
const t=setup({[oldKey]:legacy});
assert.equal(t.win.localStorage.getItem(oldKey),legacy);assert.equal(t.win.localStorage.getItem(oldKey+'-before-floating'),legacy);assert.equal(t.saved().notes.length,2);assert.equal(t.all().length,2);assert.equal(Object.keys(t.command().defaults).length,0);
const field=t.q('textarea');field.focus();field.value='中文输入测试\n第二行';field.selectionStart=3;field.selectionEnd=4;field.dispatchEvent(new t.win.CompositionEvent('compositionstart',{bubbles:true}));field.dispatchEvent(new t.win.Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,430));assert.equal(t.saved().notes[0].text,'原有笔记');assert.equal(t.q('textarea'),field);assert.equal(field.selectionStart,3);field.dispatchEvent(new t.win.CompositionEvent('compositionend',{bubbles:true}));assert.equal(t.saved().notes[0].text,field.value);
let grip=t.q('.note-grip'),before=t.saved();t.point(grip,'pointerdown',100,100);t.point(grip,'pointermove',240,200);assert.deepEqual(t.saved(),before,'drag preview cannot persist');t.point(grip,'pointercancel',240,200);assert.deepEqual(t.saved(),before);assert.equal(parseFloat(t.all()[0].style.left),before.notes[0].x);
t.point(grip,'pointerdown',100,100);t.point(grip,'pointermove',240,200);t.point(grip,'pointerup',240,200);assert.equal(t.saved().notes.find(n=>n.id==='one').x,before.notes[0].x+140);assert.equal(t.q('textarea'),field);
const paintCard=t.doc.querySelector('[data-note-id=one]'),paintGrip=paintCard.querySelector('.note-grip'),paintBefore=t.win.localStorage.getItem(key),paintLeft=paintCard.style.left;
t.point(paintGrip,'pointerdown',100,100);for(let i=1;i<=50;i++)t.point(paintGrip,'pointermove',100+i,100+i);assert.equal(t.frames.size,1,'pointer bursts must queue one frame');assert.equal(paintCard.style.left,paintLeft);assert.equal(paintCard.style.transform,'');t.flush();assert.ok(paintCard.style.transform.includes('translate3d(50px,50px'));assert.equal(paintCard.style.left,paintLeft);assert.equal(t.win.localStorage.getItem(key),paintBefore);t.point(paintGrip,'pointercancel',150,150);assert.equal(t.frames.size,0);assert.equal(paintCard.style.transform,'');assert.equal(paintCard.style.willChange,'');assert.equal(t.win.localStorage.getItem(key),paintBefore);
const one=t.doc.querySelector('[data-note-id=one]'),handle=one.querySelector('.note-resize');before=t.saved();t.point(handle,'pointerdown',200,200);t.point(handle,'pointermove',300,250);t.point(handle,'pointerup',300,250);assert.equal(t.saved().notes.find(n=>n.id==='one').w,before.notes.find(n=>n.id==='one').w+100);assert.equal(t.q('textarea').value,field.value);
const settled=t.win.localStorage.getItem(key),positions=t.all().map(n=>n.style.cssText);
for(let i=0;i<10;i++){
 t.win.innerWidth=400;t.win.innerHeight=320;t.win.dispatchEvent(new t.win.Event('resize'));
 for(const card of t.all()){assert.ok(parseFloat(card.style.left)>=8);assert.ok(parseFloat(card.style.left)+parseFloat(card.style.width)<=392);assert.ok(parseFloat(card.style.top)+parseFloat(card.style.height)<=312);}
 t.win.innerWidth=1100;t.win.innerHeight=800;t.win.dispatchEvent(new t.win.Event('resize'));assert.deepEqual(t.all().map(n=>n.style.cssText),positions);assert.equal(t.win.localStorage.getItem(key),settled);
 t.doc.body.classList.toggle('test-sidebar');t.doc.body.classList.toggle('test-bottom');
 t.q('[data-toggle]').click();assert.equal(t.q('.bulei-notes-world').hidden,true);t.q('[data-toggle]').click();assert.equal(t.q('.bulei-notes-world').hidden,false);
}
t.button.click();assert.equal(t.q('.bulei-notes').hidden,false);t.q('[data-toggle]').click();assert.equal(t.saved().hidden,true);t.q('[data-add]').click();assert.equal(t.saved().hidden,false);assert.equal(t.q('.bulei-notes').hidden,true);assert.equal(t.all().length,3);assert.equal(t.doc.activeElement,t.all()[2].querySelector('textarea'));assert.equal(t.q('textarea'),field);
t.all()[2].querySelector('.note-delete').click();assert.equal(t.all().length,2);t.q('.bulei-notes-notice button').click();assert.equal(t.all().length,3);assert.equal(t.q('textarea'),field);
t.button.click();await t.q('[data-shortcut]').onclick();assert.ok(t.recordings.includes(true));assert.match(t.q('.notes-shortcut-status').textContent,/Command/);t.mode('conflict');t.doc.dispatchEvent(new t.win.KeyboardEvent('keydown',{bubbles:true,key:'y',code:'KeyY',metaKey:true}));await new Promise(r=>setTimeout(r,0));assert.match(t.q('.notes-shortcut-status').textContent,/已有操作/);t.mode('okay');t.doc.dispatchEvent(new t.win.KeyboardEvent('keydown',{bubbles:true,key:'y',code:'KeyY',metaKey:true}));await new Promise(r=>setTimeout(r,0));assert.ok(t.q('[data-shortcut]').textContent.includes('⌘'));assert.equal(t.recordings.at(-1),false);
const oldHidden=t.saved().hidden;t.command().resolve({modal:null}).run();assert.equal(t.saved().hidden,!oldHidden);assert.equal(t.command().resolve({modal:'settings'}).status,'pass');
await t.q('[data-clear-shortcut]').onclick();await new Promise(r=>setTimeout(r,0));assert.equal(t.q('[data-shortcut]').textContent,'设置快捷键');
const modal=t.doc.createElement('div');modal.setAttribute('aria-modal','true');t.doc.body.append(modal);await new Promise(r=>setTimeout(r,0));assert.ok(t.q('.bulei-notes-world').classList.contains('modal-covered'));modal.remove();await new Promise(r=>setTimeout(r,0));assert.ok(!t.q('.bulei-notes-world').classList.contains('modal-covered'));
const restored=t.win.localStorage.getItem(key);t.close();assert.equal(t.doc.querySelector('[data-bulei-owned]'),null);assert.equal(t.command(),null);
const windows=setup({},'windows');
windows.button.click();await windows.q('[data-shortcut]').onclick();
assert.match(windows.q('.notes-shortcut-status').textContent,/Ctrl、Alt 或 Win/);
windows.mode('conflict');
windows.doc.dispatchEvent(new windows.win.KeyboardEvent('keydown',{bubbles:true,key:'n',code:'KeyN',ctrlKey:true}));
assert.match(windows.q('.notes-shortcut-status').textContent,/已有操作/);
windows.doc.dispatchEvent(new windows.win.KeyboardEvent('keydown',{bubbles:true,key:'Escape',code:'Escape'}));
assert.equal(windows.q('.notes-shortcut-status').textContent,'');
windows.close();
const r=setup({[key]:restored});assert.deepEqual(r.saved(),JSON.parse(restored));assert.equal(r.all().length,3);r.close();
const bad=setup({[key]:'{broken'});assert.equal(bad.q('[data-add]').disabled,true);bad.q('[data-add]').click();bad.close();assert.equal(bad.win.localStorage.getItem(key),'{broken');
const failed=setup();failed.q('[data-add]').click();const failingField=failed.q('textarea');const originalStorage=failed.win.localStorage;Object.defineProperty(failed.win,'localStorage',{configurable:true,value:{getItem:k=>originalStorage.getItem(k),setItem:()=>{throw Error('quota')}}});failingField.value='保存失败也保留';failingField.dispatchEvent(new failed.win.Event('input'));failed.q('[data-close]').click();assert.equal(failingField.value,'保存失败也保留');assert.ok(failed.q('footer').textContent.includes('保存失败'));failed.close();
console.log('PASS: legacy backup/migration, IME and stable input/selection, drag/resize commit/cancel, 10 window/panel/visibility cycles, delete/undo, native shortcut conflict/save/clear, modal cover, reload persistence and cleanup');
