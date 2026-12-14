function createBuleiNotes(doc, ctx = {}) {
  const win = doc.defaultView, key = 'bulei-global-notes-v2', legacyKey = 'bulei-global-notes-v1';
  const commandId = 'bulei.notes.toggle';
  const platform = ctx.shortcuts?.platform ?? doc.documentElement.dataset.platform;
  const modifierHint = platform === 'windows' || platform === 'win32'
    ? '请按带 Ctrl、Alt 或 Win 的组合键'
    : platform === 'linux' ? '请按带 Ctrl 或 Alt 的组合键' : '请按带 Command、Control 或 Option 的组合键';
  const styles = [
    {id:'pink',label:'淡粉便签'}, {id:'fold',label:'奶黄折角'},
    {id:'grid',label:'鼠尾草方格'}, {id:'ruled',label:'奶白横线'},
    {id:'tape',label:'胶带纸片'}, {id:'torn',label:'撕边便笺'}
  ];
  const styleById = new Map(styles.map(style=>[style.id,style]));
  const world = doc.createElement('div');
  world.className = 'bulei-notes-world'; world.dataset.buleiOwned = 'notes';
  const panel = doc.createElement('section');
  panel.className = 'bulei-notes'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', '便利贴款式库');
  panel.innerHTML = '<header><strong>便利贴</strong><button data-toggle>全部隐藏</button><button data-close aria-label="关闭款式库">×</button></header><div class="notes-styles"></div><div class="notes-shortcuts"><button data-shortcut>设置快捷键</button><button data-clear-shortcut hidden>清除快捷键</button><button data-cancel-shortcut hidden>取消录制</button></div><footer role="status"></footer>';
  panel.dataset.buleiOwned = 'notes';
  const shortcutStatus = doc.createElement('p');
  shortcutStatus.className = 'notes-shortcut-status';
  shortcutStatus.setAttribute('role', 'status');
  panel.querySelector('.notes-shortcuts').after(shortcutStatus);
  const notice = doc.createElement('div'); notice.className = 'bulei-notes-notice';
  notice.dataset.buleiOwned = 'notes'; notice.hidden = true; notice.setAttribute('role', 'status');
  doc.body.append(world, panel, notice);
  const status = panel.querySelector('footer'), toggle = panel.querySelector('[data-toggle]');
  const nodes = new Map(), composing = new Set();
  let state = {version: 2, hidden: false, notes: []}, button, selected, gesture, timer, undoTimer, noticeTimer;
  let dirty = false, blocked = false, disposed = false, lastDeleted, recording = false, recordRevision, recordingReady = false, shortcutBusy = false;
  let offCommand = () => {}, offCatalog = () => {};
  const cleanups = [];
  const validNote = n => n && typeof n.id === 'string' && typeof n.text === 'string' && styleById.has(n.style) &&
    ['x','y','w','h','createdAt','updatedAt'].every(k => Number.isFinite(n[k])) && n.w >= 160 && n.h >= 120;
  try {
    const raw = win.localStorage.getItem(key);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed?.version !== 2 || typeof parsed.hidden !== 'boolean' || !Array.isArray(parsed.notes) || !parsed.notes.every(validNote) || new Set(parsed.notes.map(n=>n.id)).size !== parsed.notes.length) throw Error('invalid');
      state = parsed;
    } else {
      const old = win.localStorage.getItem(legacyKey);
      if (old !== null) {
        const rows = JSON.parse(old);
        if (!Array.isArray(rows) || !rows.every(n=>n && typeof n.id==='string' && typeof n.text==='string') || new Set(rows.map(n=>n.id)).size !== rows.length) throw Error('invalid legacy');
        win.localStorage.setItem(legacyKey + '-before-floating', old);
        state.notes = rows.map((n,i)=>({id:n.id,style:'pink',text:n.text,x:Number.isFinite(n.x)?n.x:80+i*24,y:Number.isFinite(n.y)?n.y:100+i*24,w:Math.max(160,Number.isFinite(n.w)?n.w:240),h:Math.max(120,Number.isFinite(n.h)?n.h:180),createdAt:Number.isFinite(n.createdAt)?n.createdAt:Date.now(),updatedAt:Number.isFinite(n.updatedAt)?n.updatedAt:Date.now()}));
        dirty = true;
      }
    }
  } catch { blocked = true; status.textContent = '原笔记无法读取，已保留原数据；暂不允许修改'; }
  function tell(message, undo = false) {
    win.clearTimeout(noticeTimer); notice.replaceChildren(doc.createTextNode(message)); notice.hidden = false;
    if (undo) { const b=doc.createElement('button'); b.textContent='撤销'; b.onclick=undoDelete; notice.append(b); }
    noticeTimer = win.setTimeout(()=>{notice.hidden=true}, undo?10000:4000);
  }
  function save(force = false) {
    win.clearTimeout(timer);
    if (blocked || !dirty || (composing.size && !force)) return !blocked;
    try { win.localStorage.setItem(key, JSON.stringify(state)); dirty=false; status.textContent='已保存'; return true; }
    catch { status.textContent='保存失败，内容仍保留在当前窗口'; tell('便利贴保存失败，当前内容已保留'); return false; }
  }
  function changed() { dirty=true; status.textContent='保存中…'; win.clearTimeout(timer); timer=win.setTimeout(()=>save(),400); }
  function geometry(n) {
    const W=Math.max(1,win.innerWidth),H=Math.max(1,win.innerHeight),margin=Math.min(8,W/4),top=Math.min(50,H/4);
    const w=Math.min(n.w,Math.max(1,W-2*margin)),h=Math.min(n.h,Math.max(1,H-top-margin));
    return {x:Math.max(margin,Math.min(n.x,W-margin-w)),y:Math.max(top,Math.min(n.y,H-margin-h)),w,h};
  }
  function position(n, g = geometry(n)) {
    const el=nodes.get(n.id)?.card; if(!el)return;
    el.style.left=g.x+'px';el.style.top=g.y+'px';el.style.width=g.w+'px';el.style.height=g.h+'px';
  }
  function select(id, raise = true) {
    selected=id;
    if (raise && !blocked) { const at=state.notes.findIndex(n=>n.id===id); if(at>=0 && at<state.notes.length-1){state.notes.push(...state.notes.splice(at,1));changed();} }
    for(const [key,node]of nodes) node.card.classList.toggle('selected',key===id);
    state.notes.forEach((n,i)=>{const node=nodes.get(n.id);if(node)node.card.style.zIndex=String(i+1)});
  }
  function clearGesturePaint(g) {
    if(g.frame)win.cancelAnimationFrame(g.frame);
    g.card.style.transform='';g.card.style.willChange='';g.handle.classList.remove('active');
  }
  function cancelGesture() {
    if(!gesture)return;const old=gesture;gesture=null;clearGesturePaint(old);position(old.note);
    try{if(old.handle.hasPointerCapture(old.pid))old.handle.releasePointerCapture(old.pid)}catch{}
  }
  function startGesture(event,n,handle,mode) {
    if(blocked||event.button!==0||gesture)return;event.preventDefault();select(n.id,false);
    const before=geometry(n),card=nodes.get(n.id).card;
    gesture={note:n,card,handle,mode,pid:event.pointerId,x:event.clientX,y:event.clientY,before,preview:before,moved:false,frame:0};
    if(mode==='move')card.style.willChange='transform';
    handle.setPointerCapture(event.pointerId);handle.classList.add('active');
  }
  function moveGesture(event) {
    const g=gesture;if(!g||event.pointerId!==g.pid)return;
    const dx=event.clientX-g.x,dy=event.clientY-g.y;
    if(!g.moved&&Math.hypot(dx,dy)<2)return;g.moved=true;
    const draft=g.mode==='move'?{...g.before,x:g.before.x+dx,y:g.before.y+dy}:{...g.before,w:Math.max(160,g.before.w+dx),h:Math.max(120,g.before.h+dy)};
    g.preview=geometry(draft);
    // Coalesce pointer events into one paint per frame. Moving only changes the
    // composited transform; paper texture and text keep their existing layout.
    if(!g.frame)g.frame=win.requestAnimationFrame(()=>{
      g.frame=0;if(gesture!==g)return;
      if(g.mode==='move')g.card.style.transform=`translate3d(${g.preview.x-g.before.x}px,${g.preview.y-g.before.y}px,0)`;
      else position(g.note,g.preview);
    });
  }
  function endGesture(event) {
    const g=gesture;if(!g||event.pointerId!==g.pid)return;
    if(event.type==='pointercancel'||event.type==='lostpointercapture'){cancelGesture();return;}
    moveGesture(event);gesture=null;clearGesturePaint(g);
    if(g.moved){
      const {x,y,w,h}=g.preview;
      if(g.mode==='resize'){
        // Only commit axes that visibly changed and still meet the saved minimum.
        if(w!==g.before.w && w>=160)g.note.w=w;
        if(h!==g.before.h && h>=120)g.note.h=h;
      }
      Object.assign(g.note,{x,y,updatedAt:Date.now()});select(g.note.id);changed();save();
    }
    position(g.note);
    try{if(g.handle.hasPointerCapture(g.pid))g.handle.releasePointerCapture(g.pid)}catch{}
  }
  function addNode(n) {
    const card=doc.createElement('article');card.className='bulei-floating-note';card.dataset.noteId=n.id;card.dataset.noteStyle=n.style;card.setAttribute('aria-label',styleById.get(n.style).label);
    const grip=doc.createElement('div');grip.className='note-grip';grip.title='拖动移动';grip.setAttribute('aria-hidden','true');grip.textContent='';
    const field=doc.createElement('textarea');field.value=n.text;field.placeholder='记下一个想法…';field.setAttribute('aria-label','便利贴内容');field.readOnly=blocked;
    const remove=doc.createElement('button');remove.className='note-delete';remove.textContent='×';remove.setAttribute('aria-label','删除便利贴');remove.disabled=blocked;
    const handle=doc.createElement('span');handle.className='note-resize';handle.title='拖动调整大小';handle.setAttribute('aria-hidden','true');
    card.append(grip,field,remove,handle);world.append(card);nodes.set(n.id,{card,field});
    const input=()=>{n.text=field.value;n.updatedAt=Date.now();changed();};
    field.addEventListener('input',input);
    field.addEventListener('compositionstart',()=>composing.add(n.id));
    field.addEventListener('compositionend',()=>{composing.delete(n.id);input();save();});
    field.addEventListener('blur',()=>{if(field.value!==n.text)input();save();});
    card.addEventListener('pointerdown',event=>{if(event.target===grip||grip.contains(event.target)||event.target===handle)return;select(n.id);});
    for(const [el,mode]of [[grip,'move'],[handle,'resize']]){
      el.addEventListener('pointerdown',e=>startGesture(e,n,el,mode));el.addEventListener('pointermove',moveGesture);el.addEventListener('pointerup',endGesture);el.addEventListener('pointercancel',endGesture);el.addEventListener('lostpointercapture',endGesture);
    }
    remove.onclick=()=>deleteNote(n.id);position(n);
  }
  function sync() {
    const ids=new Set(state.notes.map(n=>n.id));
    for(const [id,node]of nodes)if(!ids.has(id)){node.card.remove();nodes.delete(id);composing.delete(id);}
    for(const n of state.notes)if(!nodes.has(n.id))addNode(n);
    world.hidden=state.hidden;toggle.textContent=state.hidden?'全部显示':'全部隐藏';toggle.disabled=blocked||state.notes.length===0;
    for(const option of panel.querySelectorAll('[data-add]'))option.disabled=blocked;
    select(selected,false);
  }
  function add(style = 'pink') {
    if(blocked||!styleById.has(style))return;cancelGesture();
    const offset=(state.notes.length%6)*20,n={id:win.crypto.randomUUID(),style,text:'',x:win.innerWidth/2-120+offset,y:win.innerHeight/2-90+offset,w:240,h:180,createdAt:Date.now(),updatedAt:Date.now()};
    const {x,y}=geometry(n);Object.assign(n,{x,y});state.notes.push(n);state.hidden=false;changed();sync();select(n.id,false);open(false);nodes.get(n.id).field.focus({preventScroll:true});save();
  }
  function deleteNote(id) {
    if(blocked)return;cancelGesture();const index=state.notes.findIndex(n=>n.id===id);if(index<0)return;
    lastDeleted={note:state.notes[index],index};state.notes.splice(index,1);selected=null;changed();sync();save();tell('便利贴已删除 ',true);
    win.clearTimeout(undoTimer);undoTimer=win.setTimeout(()=>{lastDeleted=null;},10000);
  }
  function undoDelete() {
    if(!lastDeleted||blocked)return;state.notes.splice(lastDeleted.index,0,lastDeleted.note);const id=lastDeleted.note.id;lastDeleted=null;win.clearTimeout(undoTimer);notice.hidden=true;changed();sync();select(id,false);save();
  }
  function toggleAll() {
    if(blocked||!state.notes.length)return;cancelGesture();for(const node of nodes.values())if(node.field.value!==state.notes.find(n=>n.id===node.card.dataset.noteId)?.text){const n=state.notes.find(n=>n.id===node.card.dataset.noteId);if(n)n.text=node.field.value;}
    doc.activeElement?.closest?.('.bulei-floating-note')&&doc.activeElement.blur();state.hidden=!state.hidden;selected=null;changed();sync();save(true);
  }
  async function stopRecording() {
    recording=false;recordingReady=false;
    shortcutStatus.textContent='';
    panel.querySelector('[data-cancel-shortcut]').hidden=true;
    if(ctx.shortcuts){try{await ctx.shortcuts.recording(false)}catch{}}
    updateShortcut();
  }
  function updateShortcut() {
    if(disposed||recording)return;
    const entry=ctx.shortcuts?.catalog.getSnapshot().find(row=>row.id===commandId);
    panel.querySelector('[data-shortcut]').textContent=entry?.keys?.length?'快捷键：'+entry.keys.join(' '):'设置快捷键';
    panel.querySelector('[data-clear-shortcut]').hidden=!entry?.binding;
  }
  async function beginRecording() {
    if(!ctx.shortcuts||recording||shortcutBusy)return;
    recording=true;recordingReady=false;recordRevision=ctx.shortcuts.config.getSnapshot().revision;
    panel.querySelector('[data-shortcut]').textContent='请按组合键…';panel.querySelector('[data-cancel-shortcut]').hidden=false;
    shortcutStatus.textContent=modifierHint+'，按 Esc 取消';
    try{await ctx.shortcuts.recording(true);if(recording&&!disposed)recordingReady=true;else await ctx.shortcuts.recording(false)}catch{await stopRecording();shortcutStatus.textContent='快捷键录制未能启动，请重试';}
  }
  async function writeShortcut(operation) {
    if(shortcutBusy)return;shortcutBusy=true;
    try{const result=await ctx.shortcuts.edit(operation,recordRevision);if(result.status!=='saved'){shortcutStatus.textContent='快捷键未保存，请重新录制后重试';return;}await stopRecording();shortcutStatus.textContent=operation.binding?'快捷键已保存':'快捷键已清除';}
    catch{shortcutStatus.textContent='快捷键保存失败，原设置保留';}finally{shortcutBusy=false;}
  }
  async function recordKey(e) {
    if(!recording)return;if(e.isComposing||e.key==='Process'||e.key==='Dead'||e.getModifierState?.('AltGraph'))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape'){await stopRecording();return;}if(!recordingReady||e.repeat||/^(Control|Alt|Shift|Meta)(Left|Right)$/.test(e.code))return;
    const modifiers=['control','alt','shift','meta'].filter(k=>({control:e.ctrlKey,alt:e.altKey,shift:e.shiftKey,meta:e.metaKey})[k]);
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey){shortcutStatus.textContent=modifierHint;return;}
    try{const result=ctx.shortcuts.describeBinding({code:e.code,modifiers});const conflicts=result.conflicts.filter(id=>id!==commandId);
      if(result.issue||!result.binding||conflicts.length){const catalog=[...ctx.shortcuts.catalog.getSnapshot(),...ctx.shortcuts.fixedCatalog.getSnapshot()];shortcutStatus.textContent=conflicts.length?'快捷键已被占用：'+conflicts.map(id=>catalog.find(row=>row.id===id)?.label||id).join('、'):'该组合键不可用，请换一个';return;}
      await writeShortcut({type:'set',id:commandId,binding:result.binding});
    }catch{shortcutStatus.textContent='该组合键不受支持，请换一个';}
  }
  function open(value) {
    if(!value){cancelGesture();save();if(!panel.hidden)shortcutStatus.textContent='';if(recording)void stopRecording();}
    if(panel.hidden!==!value)panel.hidden=!value;button?.setAttribute('aria-expanded',String(value));
    if(value){updateShortcut();doc.dispatchEvent(new win.CustomEvent('bulei-panel-open',{detail:'notes'}));}
  }
  function listen(target,name,fn,options){target.addEventListener(name,fn,options);cleanups.push(()=>target.removeEventListener(name,fn,options));}
  for(const style of styles){
    const option=doc.createElement('button');option.dataset.add=style.id;option.title=style.label;option.setAttribute('aria-label','添加'+style.label);
    const sample=doc.createElement('span');sample.className='note-sample';sample.dataset.noteStyle=style.id;sample.setAttribute('aria-hidden','true');
    option.append(sample);option.onclick=()=>add(style.id);panel.querySelector('.notes-styles').append(option);
  }
  toggle.onclick=toggleAll;panel.querySelector('[data-close]').onclick=()=>{open(false);button?.focus({preventScroll:true});};
  panel.querySelector('[data-shortcut]').onclick=beginRecording;panel.querySelector('[data-cancel-shortcut]').onclick=stopRecording;
  panel.querySelector('[data-clear-shortcut]').onclick=()=>{recordRevision=ctx.shortcuts.config.getSnapshot().revision;void writeShortcut({type:'set',id:commandId,binding:null});};
  listen(doc,'bulei-panel-open',e=>{if(e.detail!=='notes')open(false);});
  listen(doc,'pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!button?.contains(e.target))open(false);if(!world.contains(e.target))select(null,false);});
  listen(doc,'keydown',recordKey,true);
  listen(doc,'keydown',e=>{if(e.key==='Escape'&&!e.isComposing){
    const returnFocus=!panel.hidden&&panel.contains(doc.activeElement);
    cancelGesture();open(false);select(null,false);
    if(returnFocus)button?.focus({preventScroll:true});
  }});
  listen(win,'resize',()=>{cancelGesture();for(const n of state.notes)position(n);});
  listen(win,'blur',cancelGesture);listen(win,'pagehide',()=>{cancelGesture();save(true);});
  const observer=new win.MutationObserver(()=>{
    const covered=[...doc.querySelectorAll('[aria-modal="true"]')].some(el=>!el.closest('[hidden],[inert]')&&win.getComputedStyle(el).display!=='none'&&win.getComputedStyle(el).visibility!=='hidden');
    world.classList.toggle('modal-covered',covered);if(covered){cancelGesture();open(false);}
  });
  observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-modal','inert']});
  if(ctx.shortcuts){
    offCommand=ctx.shortcuts.register({id:commandId,label:()=> '便利贴：全部隐藏／显示',aliases:['notes','sticky notes','便利贴','随手记'],defaults:{},regions:['page','editable'],modals:['sidebar'],resolve:({modal})=>modal&&modal!=='sidebar'?{status:'pass'}:{status:'handled',run:toggleAll}});
    offCatalog=ctx.shortcuts.catalog.subscribe(updateShortcut);
  }else{panel.querySelector('[data-shortcut]').disabled=true;panel.querySelector('[data-shortcut]').title='快捷键需在 DSH 中设置';}
  sync();save();updateShortcut();
  return {
    attach(el){if(button===el)return;button=el;el.type='button';el.removeAttribute('aria-hidden');el.title='便利贴';el.setAttribute('aria-label','粉色书签：便利贴');el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-expanded',String(!panel.hidden));el.innerHTML='<span class="bulei-bookmark-paper"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 15-2 6 6-2L21 6l-4-3L5 15Zm0 0 4 4M14 6l4 4"/></svg>';el.onclick=()=>open(panel.hidden);},
    dispose(){if(disposed)return;cancelGesture();for(const n of state.notes){const field=nodes.get(n.id)?.field;if(field&&field.value!==n.text){n.text=field.value;dirty=true;}}save(true);disposed=true;if(recording)void stopRecording();win.clearTimeout(timer);win.clearTimeout(undoTimer);win.clearTimeout(noticeTimer);observer.disconnect();cleanups.forEach(f=>f());offCatalog();offCommand();world.remove();panel.remove();notice.remove();if(button)button.onclick=null;}
  };
}

      