import {Window} from 'happy-dom';import fs from 'node:fs';import assert from 'node:assert/strict';
const w=new Window({url:'http://localhost/'}),d=w.document;w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};
d.body.innerHTML='<div data-rightbar-collapsed><div data-conversation-content data-content-phase="hero"><div class="bulei-hero"></div><div data-v8-chat-view></div><div data-composer-seat><div data-composer-card></div></div></div></div>';
d.body.insertAdjacentHTML('beforeend', `
  <section data-sidebar-right-guide>
    <div data-slot="sidebar.right.tab.guide.entry">
      <div data-sidebar-right-guide-entry="terminal">
        <button data-terminal-launch aria-label="新建终端 在会话工作区运行命令"></button>
        <span>›_</span>
        <span>新建终端 <button data-terminal-shell aria-haspopup="menu">选择终端</button></span>
      </div>
    </div>
    <div data-slot="sidebar.right.tab.guide.entry">
      <button data-legacy-guide-entry>工作区文件</button>
    </div>
  </section>
`);
const box=(x,y,width,height)=>({left:x,top:y,right:x+width,bottom:y+height,width,height});
Object.defineProperties(w.HTMLElement.prototype,{clientWidth:{configurable:true,get(){return 1000}},clientHeight:{configurable:true,get(){return 700}}});
w.HTMLElement.prototype.getBoundingClientRect=function(){return this.hasAttribute('data-composer-card')?box(240,550,700,152):box(220,80,760,650)};
let api;const cleanups=[],ctx={effect:fn=>{const c=fn();if(typeof c==='function')cleanups.push(c)},theme:{overrideTokens:()=>()=>{}},slots:{inject:()=>{}},sessions:{list:{getSnapshot:()=>({ids:[],byId:{}}),subscribe:()=>()=>{}}},uiWorkspace:{},uiConversation:{}};
let registered;ctx.shortcuts={register:c=>{registered=c;return()=>registered=null},catalog:{getSnapshot:()=>[],subscribe:()=>()=>{}},config:{getSnapshot:()=>({revision:0})}};
w.__ModuleLoader__={load:spec=>api=spec.factory(()=>({createElement:()=>({})}))};
w.eval(fs.readFileSync('client.js','utf8'));api.apply(ctx);
const guideKey = 'dairy-dsh-theme-bookmark-guide-seen';
const bookmarkGuide = d.querySelector('.bulei-bookmark-guide');
assert.ok(bookmarkGuide);
assert.equal(w.localStorage.getItem(guideKey), '1');
d.querySelector('.bulei-bookmark-search').dispatchEvent(new w.MouseEvent('click', {bubbles:true}));
assert.equal(d.querySelector('.bulei-bookmark-guide'), null);
d.querySelector('.bulei-bookmark-search').click();
for (const cleanup of cleanups.splice(0).reverse()) cleanup();
api.apply(ctx);
assert.equal(d.querySelector('.bulei-bookmark-guide'), null);
assert.ok(d.querySelector('[data-sidebar-right-guide-entry]').hasAttribute('data-bulei-paper-surface'));
assert.ok(d.querySelector('[data-legacy-guide-entry]').hasAttribute('data-bulei-paper-surface'));
for (const control of d.querySelectorAll('[data-terminal-launch], [data-terminal-shell]')) {
  assert.equal(control.hasAttribute('data-bulei-paper-surface'), false, 'Guide controls keep native layout and styling');
  assert.equal(control.hasAttribute('data-bulei-popup-fitted'), false);
}

const green=d.querySelector('.bulei-bookmark-materials'),blue=d.querySelector('.bulei-bookmark-search');assert.ok(green.querySelector('svg'));green.click();const lib=d.querySelector('.bulei-v2-library');assert.equal(lib.hidden,false);const choices=[...lib.querySelectorAll('.asset-grid button')];assert.equal(choices.length,40);assert.equal(choices[0].getAttribute('aria-label'),'添加布蕾抱饼干');assert.equal(choices[4].getAttribute('aria-label'),'添加布蕾伸懒腰');assert.equal(choices[5].getAttribute('aria-label'),'添加比熊');assert.equal(choices[9].getAttribute('aria-label'),'添加雪纳瑞');assert.ok([...lib.querySelectorAll('.asset-grid img')].every(img=>img.src.startsWith('data:image/webp;base64,')));blue.click();assert.equal(lib.hidden,true);green.click();
lib.querySelector('[data-edit]').click();assert.equal(lib.hidden,true);assert.equal(d.querySelector('.v2-controls').hidden,false);assert.equal(d.querySelector('.v2-more'),null);assert.equal(d.querySelector('[data-op=up]').textContent,'向上一层');
green.click();lib.querySelector('[aria-label="添加两朵小花"]').click();assert.equal(d.querySelectorAll('.v2-node').length,2);d.querySelector('[data-op=copy]').click();assert.equal(d.querySelectorAll('.v2-node').length,3);d.querySelector('[data-op=delete]').click();d.querySelector('[data-op=undo]').click();assert.equal(d.querySelectorAll('.v2-node').length,3);d.querySelector('[data-op=done]').click();assert.ok(w.localStorage.getItem('bulei-sketchbook-shared-v8'));assert.equal(w.localStorage.getItem('bulei-sketchbook-shared-v6'),null);assert.equal(d.querySelector('.v2-controls').hidden,true);
const card=d.querySelector('[data-conversation-content]');card.dataset.contentPhase='active';green.click();assert.equal(d.querySelectorAll('.v2-node').length,1);assert.ok(d.querySelector('.v2-node img').alt.includes('探头'));
const pink=d.querySelector('.bulei-bookmark-notes');assert.ok(pink);pink.click();assert.equal(d.querySelector('.bulei-notes').hidden,false);assert.equal(d.querySelector('.bulei-v2-library').hidden,true);d.querySelector('[data-add]').click();assert.equal(d.querySelector('.bulei-notes').hidden,true);assert.equal(d.querySelectorAll('.bulei-floating-note').length,1);assert.equal(registered.id,'bulei.notes.toggle');pink.click();blue.click();assert.equal(d.querySelector('.bulei-notes').hidden,true);assert.equal(d.querySelectorAll('.bulei-floating-note').length,1);for(const f of cleanups.reverse())f();assert.equal(registered,null);assert.equal(d.querySelector('.bulei-floating-note'),null);assert.equal(d.querySelector('[data-bulei-owned]'),null);assert.equal(d.querySelector('.sticker-v2'),null);assert.equal(d.querySelector('[data-bulei-style]'),null);w.happyDOM.abort();console.log('PASS: staged DSH module, 3 native bookmarks, exclusive pickers, floating notes, shortcut registration, existing sticker actions and complete cleanup');
