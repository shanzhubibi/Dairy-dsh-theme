import * as geometry from './geometry.mjs';
import {catalog,copy,project as legacyProject,validLayout} from '../legacy/model.mjs';
export const labels={sidebar:'左侧栏',header:'旧顶部空白',chatHeader:'对话页顶部',welcomeHeader:'欢迎页顶栏',chatLeft:'对话左侧',chatRight:'对话右侧',composer:'输入框上方',welcome:'欢迎图文区',welcomeTop:'顶部装饰区',welcomeLeft:'欢迎页左侧',welcomeRight:'欢迎页右侧',welcomeBottom:'输入框下方',chatBottom:'输入框下方'};
const positive=r=>r&&r.w>0&&r.h>0;
const rectValid=r=>r&&['x','y','w','h'].every(k=>Number.isFinite(r[k]))&&r.w>=0&&r.h>=0;
const poseValid=p=>p&&['x','y','scale'].every(k=>Number.isFinite(p[k]))&&p.scale>0;
export function validV8(s){
 if(s?.version!==8||!s.regions||typeof s.regions!=='object'||Array.isArray(s.regions)||!s.pins||typeof s.pins!=='object'||Array.isArray(s.pins))return false;const seen=new Set(),childIds=new Set();
 for(const list of ['chat','welcome','sidebar','header']){if(!Array.isArray(s[list]))return false;for(const n of s[list]){if(!n||typeof n.id!=='string'||!/^[-_a-zA-Z0-9]{1,128}$/.test(n.id)||seen.has(n.id)||!Object.hasOwn(labels,n.owner)||!['w','h','angle'].every(k=>Number.isFinite(n[k]))||n.w<=0||n.h<=0||!Array.isArray(n.children)||!n.children.length)return false;seen.add(n.id);if(n.children.some(c=>!catalog[c.asset]||!['x','y','w','h','angle'].every(k=>Number.isFinite(c[k]))||c.w<=0||c.h<=0))return false;if(list==='sidebar'&&n.owner!=='sidebar'||list==='header'&&n.owner!=='header'||list==='chat'&&['sidebar','header'].includes(n.owner)||list==='welcome'&&!n.owner.startsWith('welcome')||list==='chat'&&n.owner.startsWith('welcome'))return false;for(const c of n.children){if(typeof c.id!=='string'||childIds.has(c.id)||c.text!==undefined&&typeof c.text!=='string')return false;childIds.add(c.id);}}}
 for(const [id,p]of Object.entries(s.pins)){if(!seen.has(id))continue;if(!p||!['left','right'].includes(p.horizontal)||!['top','bottom'].includes(p.vertical)||!['dx','dy','scale'].every(k=>Number.isFinite(p[k]))||p.scale<=0)return false;}
 for(const [owner,r]of Object.entries(s.regions)){if(!Object.hasOwn(labels,owner)||!r||typeof r!=='object')return false;if(r.editView&&(!rectValid(r.editView.rect)||!Number.isFinite(r.editView.scale)||r.editView.scale<=0))return false;if(!rectValid(r.rect)||!rectValid(r.box)||r.box.w<=0||r.box.h<=0||!Number.isFinite(r.u)||!Number.isFinite(r.v)||r.u<0||r.u>1||r.v<0||r.v>1||!r.poses||Object.values(r.poses).some(p=>!poseValid(p)))return false;}
 for(const list of ['chat','welcome','sidebar','header'])for(const n of s[list]){if(n.owner==='sidebar'){if(!s.pins[n.id])return false;}else if(!s.regions[n.owner]?.poses[n.id])return false;}
 if(s.migration&&(!Array.isArray(s.migration.unresolved)||!Array.isArray(s.migration.assignments)||typeof s.migration.pending!=='boolean'||s.migration.unresolved.some(x=>!x||!seen.has(x.id)||typeof x.reason!=='string')))return false;
 return true;
}
export function emptyState(){return{version:8,chat:[],welcome:[],sidebar:[],header:[],regions:{},pins:{}}}
export function nodeFrom(asset,x,y,w=140,text){return{id:crypto.randomUUID(),owner:'composer',w,h:w/catalog[asset].ratio,angle:0,children:[{id:crypto.randomUUID(),asset,x:0,y:0,w,h:w/catalog[asset].ratio,angle:0,flip:false,...(text!==undefined?{text}:{})}]}}
function sidebarPin(n,p,r,scene){const pin=geometry.capturePin(n,p,r),brand=scene.sidebarBrand,now=scene.regions.sidebar;if(brand&&now){const b={x:r.x+brand.x-now.x,y:r.y+brand.y-now.y,w:brand.w,h:brand.h};if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){pin.horizontal='left';pin.dx=p.x-r.x;}}return pin;}
export function createRegionEngine(initial,scene,page='chat'){
 let state=copy(initial),current=scene,phase=page,cache=null;
 // Previous shared header belongs to chat; preserve its exact authored reference.
 if(state.header.length){for(const n of state.header){n.owner='chatHeader';state.chat.push(n);}state.header=[];if(state.regions.header){state.regions.chatHeader=copy(state.regions.header);delete state.regions.header;}}
 const sideOwners=new Set(['chatLeft','chatRight','welcomeLeft','welcomeRight']);
 const listFor=owner=>owner==='sidebar'?state.sidebar:owner==='header'?state.header:owner.startsWith('welcome')?state.welcome:state.chat;
 const all=()=>[...state[phase],...state.sidebar,...state.header];
 const members=owner=>listFor(owner).filter(n=>n.owner===owner);
 function project(n){if(current.right&&sideOwners.has(n.owner))return{hidden:true};if(n.owner==='sidebar')return geometry.projectPin(n,state.pins[n.id],current.regions.sidebar);if(!cache)cache={};if(!cache[n.owner])cache[n.owner]=state.regions[n.owner]?geometry.project(state.regions[n.owner],current.regions[n.owner]):{};return cache[n.owner][n.id]||{hidden:true}}
 function view(){return new Map(all().map(n=>[n.id,project(n)]))}
 function fit(n,p,owner){const r=current.regions[owner];if(!positive(r))return null;const b=geometry.bounds(n,p),f=Math.min(1,r.w/Math.max(1,b.w),r.h/Math.max(1,b.h)),scale=p.scale*f,ex=b.w*f/2,ey=b.h*f/2;return{x:Math.max(r.x+ex,Math.min(r.x+r.w-ex,p.x)),y:Math.max(r.y+ey,Math.min(r.y+r.h-ey,p.y)),scale,clip:r,hidden:false}}
 function commitRegion(owner,poses,changed){const nodes=members(owner),r=current.regions[owner];if(!positive(r)||!nodes.length){if(!nodes.length)delete state.regions[owner];return;}
  if(owner==='sidebar'){for(const n of nodes)if(changed.has(n.id)||!state.pins[n.id]){const p=poses.get(n.id);if(p&&!p.hidden)state.pins[n.id]=sidebarPin(n,p,r,current)}return;}
  const old=state.regions[owner],t=old?geometry.transform(old,r):{x:0,y:0,s:1},canonical={};
  for(const n of nodes){if(old?.poses[n.id]&&!changed.has(n.id))canonical[n.id]=copy(old.poses[n.id]);else{const p=poses.get(n.id);if(p&&!p.hidden)canonical[n.id]={x:(p.x-t.x)/t.s,y:(p.y-t.y)/t.s,scale:p.scale/t.s};}}
  const actual=geometry.union(nodes,canonical);if(!actual)return;let box=actual;
  // Authored bounds only; the separate view calibration preserves untouched
  // screen poses on edit and blends back to ideal fit over 64 CSS px of resize.
  const sx=box.x*t.s+t.x,sy=box.y*t.s+t.y,denX=r.w-box.w*t.s,denY=r.h-box.h*t.s;
  state.regions[owner]={rect:copy(r),poses:canonical,box,editView:{rect:copy(r),scale:t.s},u:denX>1e-7?Math.max(0,Math.min(1,(sx-r.x)/denX)):.5,v:denY>1e-7?Math.max(0,Math.min(1,(sy-r.y)/denY)):.5};
 }
 function commit(poses,changed,owners){for(const owner of owners)commitRegion(owner,poses,changed);cache=null;}
 function destination(p){for(const owner of ['sidebar',phase==='welcome'?'welcomeHeader':'chatHeader',...(phase==='welcome'?['welcomeTop','welcome','welcomeLeft','welcomeRight','welcomeBottom']:['composer','chatLeft','chatRight','chatBottom'])]){const r=current.regions[owner];if(current.right&&sideOwners.has(owner))continue;if(positive(r)&&p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h)return owner;}return null;}
 function insert(n,p,owner){const before=view();n.owner=owner;listFor(owner).push(n);before.set(n.id,p);commit(before,new Set([n.id]),new Set([owner]));return n;}
 function move(n,p,owner){const before=view(),old=n.owner,oldList=listFor(old);const index=oldList.indexOf(n);oldList.splice(index,1);n.owner=owner;const target=listFor(owner);if(owner===old)target.splice(index,0,n);else target.push(n);before.set(n.id,p);delete state.pins[n.id];commit(before,new Set([n.id]),new Set([old,owner]));if(state.migration)state.migration.unresolved=state.migration.unresolved.filter(x=>x.id!==n.id);}
 function remove(ids){const before=view(),owners=new Set();for(const n of all().filter(n=>ids.has(n.id))){owners.add(n.owner);const l=listFor(n.owner);l.splice(l.indexOf(n),1);delete state.pins[n.id]}commit(before,new Set(),owners);if(state.migration)state.migration.unresolved=state.migration.unresolved.filter(x=>!ids.has(x.id));}
 return{all,members,listFor,project,view,fit,destination,insert,move,remove,commit,snapshot:()=>copy(state),restore(s){state=copy(s);cache=null},refresh(s,p=phase){current=s;phase=p;cache=null},get state(){return state}};
}
export function migrateLegacy(old,scene){
 if(!validLayout(old))throw Error('旧布局无法读取');const s=emptyState();s.migration={pending:true,unresolved:[],assignments:[]};const posesByOwner={};
 for(const page of ['chat','welcome','sidebar'])for(const source of old[page]||[]){const n=copy(source),side=page==='sidebar'||n.owner==='left',ref=old.shared?.[side?'sidebar':page],sourceScene=ref?.scene||scene;
  let p=ref?.poses?.[n.id]||legacyProject(n,sourceScene);if(p.hidden||!poseValid(p)){p={x:scene.window.w/2,y:scene.window.h/2,scale:1};s.migration.unresolved.push({id:n.id,reason:'旧位置所在区域不可用'})}
  let owner;if(side)owner='sidebar';else if(page==='welcome')owner='welcome';else{const body=sourceScene.conversation,input=sourceScene.input;if(!body||!input){owner='composer';s.migration.unresolved.push({id:n.id,reason:'缺少旧会话区域参考'})}else{const split=geometry.splitChat(body,input);if(p.y>=split.composer.y)owner='composer';else{owner=p.x<body.x+body.w/2?'chatLeft':'chatRight';if(p.x>split.reading.x&&p.x<split.reading.x+split.reading.w)s.migration.unresolved.push({id:n.id,reason:'原贴纸位于正文中，请确认装饰区域'});}}}
  n.owner=owner;(owner==='sidebar'?s.sidebar:page==='welcome'?s.welcome:s.chat).push(n);s.migration.assignments.push({id:n.id,owner});
  if(side){let r=sourceScene.left||scene.regions.sidebar;if(!r){s.migration.unresolved.push({id:n.id,reason:'缺少左栏参考'});r={x:0,y:0,w:280,h:scene.window.h}}if(r.y===48)r={...r,y:10,h:r.h+38};s.pins[n.id]=sidebarPin(n,p,r,scene);}
  else{(posesByOwner[owner]??={})[n.id]={x:p.x,y:p.y,scale:p.scale};}
 }
 for(const [owner,poses]of Object.entries(posesByOwner)){const nodes=(owner==='welcome'?s.welcome:s.chat).filter(n=>n.owner===owner),first=nodes[0],legacyRef=old.shared?.[owner==='welcome'?'welcome':'chat'],baseScene=legacyRef?.scene||scene;let r;
  if(owner==='welcome'){const b=baseScene.conversation,inp=baseScene.input;r=b&&inp?{x:inp.x,y:b.y,w:inp.w,h:Math.max(1,inp.y-b.y-40)}:scene.regions.welcome}
  else r=baseScene.conversation&&baseScene.input?geometry.splitChat(baseScene.conversation,baseScene.input)[owner]:scene.regions[owner];
  if(!positive(r)){r={x:0,y:0,w:scene.window.w,h:scene.window.h};s.migration.unresolved.push({id:first.id,reason:'目标区域尚不可用'})}s.regions[owner]=geometry.capture(nodes,poses,r);
 }
 return s;
}
