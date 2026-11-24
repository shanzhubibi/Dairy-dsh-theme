import {splitChat} from './geometry.mjs';
const savedLayouts=new Map();
function writeStyle(el,k,v){if(el.style.getPropertyValue(k)===v)return;let props=savedLayouts.get(el);if(!props){props=new Map();savedLayouts.set(el,props);}if(!props.has(k))props.set(k,{value:el.style.getPropertyValue(k),priority:el.style.getPropertyPriority(k)});props.get(k).written=v;el.style.setProperty(k,v);}
function releaseElement(el,props){for(const [key,p]of props)if(el.style.getPropertyValue(key)===p.written){if(p.value)el.style.setProperty(key,p.value,p.priority);else el.style.removeProperty(key);}savedLayouts.delete(el);}
export function releaseLayout(doc){for(const [el,props]of savedLayouts)if(el.ownerDocument===doc)releaseElement(el,props);}
export function measure(doc=document){
 for(const [el,props]of savedLayouts)if(!el.isConnected)releaseElement(el,props);
 const win=doc.defaultView,window={x:0,y:0,w:doc.documentElement.clientWidth,h:doc.documentElement.clientHeight},scene={window,regions:{},protected:[]};
 const rect=el=>{if(!el||el.closest('[hidden],[inert]'))return null;const s=win.getComputedStyle(el),r=el.getBoundingClientRect();if(s.display==='none'||s.visibility==='hidden'||r.width<2||r.height<2)return null;return{x:r.left,y:r.top,w:r.width,h:r.height}};
 const main=[...doc.querySelectorAll('[data-conversation-content]')].find(el=>!el.closest('[data-rightbar-col],[data-dsh-bottom-panel]')&&rect(el));
 const body=rect(main),input=rect(main?.querySelector('[data-composer-card]')),left=rect(doc.querySelector('[data-bulei-sidebar]')),col=rect(doc.querySelector('[data-bulei-sidebar-col]'));
 if(body)scene.conversation=body;if(input)scene.input=input;
 if(left&&(!doc.querySelector('[data-bulei-sidebar-col]')||col)){const c=col||left,x=Math.max(0,c.x,left.x),y=Math.max(0,c.y,left.y),right=Math.min(window.w,c.x+c.w,left.x+left.w),bottom=Math.min(window.h,c.y+c.h,left.y+left.h);if(right>x&&bottom>y)scene.left=scene.regions.sidebar={x,y,w:right-x,h:bottom-y};}
 if(scene.left){const brand=rect(doc.querySelector('[data-bulei-sidebar] [class$="_brand"]'));if(brand)scene.sidebarBrand=brand;}
 for(const [k,q]of [['right','[data-rightbar-col]'],['bottom','[data-dsh-bottom-panel]']]){const r=rect(doc.querySelector(q));if(r)scene[k]=r;}
 const windowsCaption=doc.documentElement.hasAttribute('data-windows-titlebar');
 if(windowsCaption){const height=parseFloat(win.getComputedStyle(doc.documentElement).getPropertyValue('--dsh-windows-titlebar-height'));if(Number.isFinite(height)&&height>0)scene.protected.push({x:0,y:0,w:window.w,h:height});}
 if(!windowsCaption&&(scene.left||doc.documentElement.dataset.platform==='darwin'))scene.protected.push({x:scene.left?.x||0,y:scene.left?.y||0,w:86,h:38});
 for(const el of doc.querySelectorAll('[data-sidebar-toggle],[data-sidebar-opener]')){const toggle=rect(el);if(!toggle)continue;const nav=el.hasAttribute('data-sidebar-opener')?rect(el.parentElement):null;scene.protected.push(nav||toggle);}
 if(body&&input){const hero=main.dataset.contentPhase==='hero',view=main.querySelector('[class$="_viewArea"],[data-v8-chat-view]');
  if(!hero&&view){const split=splitChat(body,input),g=split.chatLeft.w,width=Math.max(0,body.w-2*g);
   const native=win.getComputedStyle(main).getPropertyValue('--dsh-chat-content-width').trim()||'680px';
   writeStyle(view,'width',`calc(100% - ${2*g}px)`);writeStyle(view,'max-width',width+'px');writeStyle(view,'margin-left',g+'px');writeStyle(view,'margin-right',g+'px');writeStyle(view,'box-sizing','border-box');writeStyle(view,'overflow-x','clip');writeStyle(view,'--dsh-chat-content-width',`min(${native}, ${width}px)`);
   const flow=view.querySelector('[data-chat-flow]'),scroll=flow?.parentElement;if(scroll){writeStyle(scroll,'padding-left','0px');writeStyle(scroll,'padding-right','0px');}
   const column=rect(flow||view.querySelector('[class$="_column"]'))||rect(view)||split.reading,leftEdge=Math.min(input.x,Math.max(body.x+g,column.x)),rightEdge=Math.max(input.x+input.w,Math.min(body.x+body.w-g,column.x+column.w)),bottom=Math.min(body.y+body.h,input.y+input.h);
   scene.regions.chatLeft={x:body.x+6,y:body.y,w:Math.max(0,leftEdge-body.x-12),h:Math.max(0,bottom-body.y)};
   scene.regions.chatRight={x:rightEdge+6,y:body.y,w:Math.max(0,body.x+body.w-rightEdge-12),h:Math.max(0,bottom-body.y)};
   scene.regions.composer={...split.composer,y:split.composer.y,h:Math.max(0,split.composer.h-8)};
  }else if(!hero)scene.incompatible='未识别到主会话正文，装饰边距尚未启用';
  if(hero){const workspace=rect(main.querySelector('[class$="_heroWorkspaceRow"]')),end=Math.min(input.y-12,workspace?.y??input.y-40),available=Math.max(0,end-body.y),topHeight=Math.min(210,available*.49),start=body.y+topHeight+6;
   scene.regions.welcomeTop={x:input.x,y:body.y+4,w:input.w,h:Math.max(0,topHeight-8)};
   scene.regions.welcome={x:input.x,y:start,w:input.w,h:Math.max(0,end-start)};
   scene.regions.welcomeLeft={x:body.x+6,y:body.y+4,w:Math.max(0,input.x-body.x-12),h:Math.max(0,input.y+input.h-body.y-4)};
   scene.regions.welcomeRight={x:input.x+input.w+6,y:body.y+4,w:Math.max(0,body.x+body.w-input.x-input.w-12),h:Math.max(0,input.y+input.h-body.y-4)};
  }
  // Only real free space below the composer is editable; never cover usage/status controls.
  let lower=input.y+input.h+8;for(const el of main.querySelectorAll('button,[role=button]')){if(el.closest('[data-chat-flow]'))continue;const r=rect(el);if(r&&r.y>=input.y+input.h-1)lower=Math.max(lower,r.y+r.h+6);}
  const end=Math.min(body.y+body.h,scene.bottom?.y??window.h-18,window.h-18)-4;
  const owner=hero?'welcomeBottom':'chatBottom';if(end>lower+2)scene.regions[owner]={x:body.x+6,y:lower,w:Math.max(0,body.w-12),h:end-lower};
 }
 const root=main?.closest('[data-phase]')||main?.parentElement,header=root?.querySelector('header[data-window-drag]')||doc.querySelector('[data-conversation-header-leading]')?.closest('header'),hr=rect(header);
 if(hr){let l=hr.x+8,r=hr.x+hr.w-8;const occupied=[...header.querySelectorAll('button,[role=tab]')].map(rect).filter(Boolean);occupied.push(...scene.protected.filter(b=>b.x<hr.x+hr.w&&b.x+b.w>hr.x&&b.y<hr.y+hr.h&&b.y+b.h>hr.y));
  const walker=doc.createTreeWalker(header,win.NodeFilter.SHOW_TEXT);let text;while(text=walker.nextNode()){if(!text.textContent.trim()||text.parentElement?.closest('[hidden],[inert]'))continue;const range=doc.createRange();range.selectNodeContents(text);const b=range.getBoundingClientRect?.();if(b?.width>0&&b.height>0)occupied.push({x:b.left,y:b.top,w:b.width,h:b.height});}
  for(const b of occupied){scene.protected.push(b);if(b.x+b.w/2<hr.x+hr.w/2)l=Math.max(l,b.x+b.w+10);else r=Math.min(r,b.x-10);}if(r-l>=24)scene.regions.header={x:l,y:hr.y+4,w:r-l,h:Math.max(0,hr.h-8)};}
 if(scene.regions.header){const owner=main?.dataset.contentPhase==='hero'?'welcomeHeader':'chatHeader';scene.regions[owner]=scene.regions.header;delete scene.regions.header;}
 if(scene.right)for(const owner of ['chatLeft','chatRight','welcomeLeft','welcomeRight'])delete scene.regions[owner];
 return scene;
}
