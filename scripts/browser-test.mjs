import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);fs.mkdirSync('artifacts/browser',{recursive:true});
const server=http.createServer((req,res)=>{let p;try{p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+path.sep))throw Error();const type={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp'}[path.extname(p)]||'application/octet-stream';res.setHeader('Content-Type',type);res.end(fs.readFileSync(p));}catch{res.statusCode=404;res.end('Not found');}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
let browser;const results=[];try{browser=await chromium.launch({headless:true});for(const platform of ['darwin','win32'])for(const scale of [1,1.25,1.5,2]){const context=await browser.newContext({viewport:{width:1440,height:950},deviceScaleFactor:scale});const page=await context.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))external.push(r.url())});await page.goto(origin+'/tests/browser-fixture.html');await page.evaluate(p=>{document.documentElement.dataset.platform=p;document.documentElement.toggleAttribute('data-windows-titlebar',p==='win32');},platform);await page.addScriptTag({url:origin+'/client.js'});await page.evaluate(()=>applyTheme());await page.waitForSelector('.bulei-bookmark-materials');await page.evaluate(async()=>{window.measure=(await import('/src/stickers/adapter.mjs')).measure;window.engineModule=await import('/src/stickers/engine.mjs');});
const bookmarkGuide = page.locator('.bulei-bookmark-guide');
assert.equal(await bookmarkGuide.count(), 0);
await page.evaluate(() => setScene('welcome'));
await bookmarkGuide.waitFor();
const guideBox = await bookmarkGuide.boundingBox();
const bookmarkBox = await page.locator('.bulei-bookmark-search').boundingBox();
assert.ok(guideBox.x + guideBox.width < bookmarkBox.x, 'Guide leaves the bookmark clickable');
if (scale === 1) {
  await page.screenshot({path: `artifacts/browser/${platform}-bookmark-guide.png`, clip: {x: 1100, y: 40, width: 340, height: 175}});
}
await bookmarkGuide.getByRole('button').click();
assert.equal(await bookmarkGuide.count(), 0);
assert.equal(await page.evaluate(() => localStorage.getItem('dairy-dsh-theme-bookmark-guide-seen')), '1');
await page.evaluate(() => setScene('chat'));
await page.evaluate(() => {
  const drawer = document.querySelector('#sidebarCol');
  drawer.setAttribute('role', 'dialog');
  drawer.dataset.shortcutModal = 'sidebar';
  drawer.insertAdjacentHTML('beforeend', '<button id="drawer-menu-trigger" aria-haspopup="menu">More</button><div role="dialog" id="test-dialog"><button id="dialog-menu-trigger" aria-haspopup="menu">Options</button></div>');
});
await page.waitForSelector('#dialog-menu-trigger[data-bulei-popup-fitted]');
for (const target of ['#sidebarCol', '#drawer-menu-trigger']) {
  assert.equal(await page.locator(target).getAttribute('data-bulei-popup-fitted'), null);
  assert.equal(await page.locator(target).getAttribute('data-bulei-paper-surface'), null);
}
assert.equal(await page.locator('#sidebarCol').getAttribute('data-bulei-controls'), null);
await page.evaluate(() => {
  const drawer = document.querySelector('#sidebarCol');
  drawer.removeAttribute('role');
  delete drawer.dataset.shortcutModal;
  for (const id of ['drawer-menu-trigger', 'test-dialog']) document.getElementById(id).remove();
});
const bookEdge = page.locator('.bulei-book-edge');
if (platform === 'win32') {
  const caption = await page.locator('#caption').boundingBox();
  assert.ok(caption, 'Windows caption is visible');
  assert.equal((await bookEdge.boundingBox()).y, caption.y + caption.height);
  const readCaptionColor = () => page.locator('#caption').evaluate(el => getComputedStyle(el).backgroundColor);
  assert.equal(await readCaptionColor(), 'rgb(247, 243, 233)');
  await page.locator('body').evaluate(el => el.setAttribute('data-ds-dark-theme', ''));
  assert.equal(await readCaptionColor(), 'rgb(39, 45, 48)');
  await page.locator('body').evaluate(el => el.removeAttribute('data-ds-dark-theme'));
  assert.equal(await bookEdge.evaluate(el => getComputedStyle(el).borderImageWidth), '15px 23px 23px');
  assert.equal(await bookEdge.evaluate(el => getComputedStyle(el).pointerEvents), 'none');
  await page.evaluate(() => document.documentElement.setAttribute('data-fullscreen', ''));
  assert.equal((await bookEdge.boundingBox()).y, 0);
  assert.equal(await bookEdge.evaluate(el => getComputedStyle(el).borderImageWidth), '23px');
  await page.evaluate(() => document.documentElement.removeAttribute('data-fullscreen'));
} else {
  assert.equal((await bookEdge.boundingBox()).y, 0);
  assert.equal(await page.locator('body').evaluate(el => el.style.getPropertyValue('--dsw-specific-sidebar-fill')), '#F7F3E9');
}
await page.locator('.bulei-bookmark-materials').click();
await page.locator('[data-edit]').click();
const shortcut = await page.evaluate(() => {
  const editKeys = init => !document.body.dispatchEvent(new KeyboardEvent('keydown', {
    bubbles: true, cancelable: true, key: 'z', ...init
  }));
  return [editKeys({ctrlKey:true}),editKeys({metaKey:true}),editKeys({ctrlKey:true,metaKey:true}),
    editKeys({ctrlKey:true,shiftKey:true}),editKeys({metaKey:true,shiftKey:true})];
});
assert.deepEqual(shortcut, [platform==='win32',platform==='darwin',false,false,false]);
await page.locator('[data-op=done]').click();
for(const width of [1440,1024,680]){await page.setViewportSize({width,height:950});for(const kind of ['chat','welcome']){await page.evaluate(kind=>setScene(kind),kind);await page.waitForTimeout(50);await page.locator('.bulei-bookmark-materials').click();assert.equal(await page.locator('.asset-grid button').count(),40);await page.locator('[data-edit]').click();await page.waitForTimeout(30);const b=await page.locator('.v2-controls').boundingBox();assert.ok(b&&b.x>=0&&b.x+b.width<=width+1,'Toolbar clipped');
const state=await page.evaluate(async({kind,platform})=>{const {createRegionEngine,emptyState,nodeFrom}=engineModule;setScene(kind);const base=measure(document),e=createRegionEngine(emptyState(),base,kind),owners=kind==='chat'?['chatLeft','chatRight']:['welcomeLeft','welcomeRight'];for(const owner of owners){const r=base.regions[owner];if(r?.w>0&&r.h>0){const n=nodeFrom('sketch01',0,0,70);e.insert(n,e.fit(n,{x:r.x+r.w/2,y:r.y+r.h/2,scale:1},owner),owner)}}const saved=JSON.stringify(e.snapshot()),view=JSON.stringify([...e.view()]);for(let i=0;i<10;i++){setScene(kind,true,i%2===0);const s=measure(document);e.refresh(s,kind);for(const n of e.all())if(owners.includes(n.owner)&&!e.project(n).hidden)throw Error('Side sticker visible with right pane');if(owners.some(o=>s.regions[o]))throw Error('Side destination enabled');setScene(kind,false,false);e.refresh(measure(document),kind);if(JSON.stringify(e.snapshot())!==saved||JSON.stringify([...e.view()])!==view)throw Error('Canonical layout changed');}if(platform==='win32'&&!base.protected.some(r=>r.y===0&&r.h===document.getElementById('caption').getBoundingClientRect().height))throw Error('Caption not protected');return{regions:Object.keys(base.regions),roundTrips:10};},{kind,platform});
await page.locator('[data-op=done]').click();assert.equal(await page.locator('#flow').textContent(),'合成测试页面中文、标点、emoji 🐶 和代码 ABC 123，原文必须保持完整。此处不包含任何私人会话、头像或账户信息。');results.push({platformMarker:platform,deviceScaleFactor:scale,width,page:kind,...state});}}
await page.evaluate(()=>setScene('welcome'));await page.setViewportSize({width:1440,height:950});await page.waitForTimeout(100);await page.evaluate(()=>document.fonts.ready);if(platform==='win32'){const font=await page.locator('.v2-welcome-text').evaluate(el=>getComputedStyle(el).fontFamily);assert.ok(font.includes('Bulei Note Hand'));}if(scale===1)await page.screenshot({path:`artifacts/browser/${platform}-synthetic.png`,fullPage:true});assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await context.close();}
fs.writeFileSync('artifacts/browser/results.json',JSON.stringify({host:process.platform,nativeWindows:false,results},null,2));console.log(`PASS: ${results.length} browser scenarios, ${results.length*10} panel round trips; platform markers and device pixel ratios simulated on ${process.platform}`);
}finally{await browser?.close();await new Promise(r=>server.close(r));}
