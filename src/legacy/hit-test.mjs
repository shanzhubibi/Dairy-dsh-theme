import {DEFAULT_WELCOME_TITLE} from './model.mjs';

// Hit testing uses world geometry, not a rotated image's axis-aligned DOM rectangle.
export function stickerHit(node,pose,point,sample){
 if(pose.hidden||!Number.isFinite(pose.scale))return false;
 const clip=pose.clip;if(clip&&(point.x<clip.x||point.y<clip.y||point.x>clip.x+clip.w||point.y>clip.y+clip.h))return false;
 const a=-node.angle*Math.PI/180,dx=(point.x-pose.x)/pose.scale,dy=(point.y-pose.y)/pose.scale;
 const gx=dx*Math.cos(a)-dy*Math.sin(a),gy=dx*Math.sin(a)+dy*Math.cos(a);
 for(const child of [...node.children].reverse()){
  const b=-child.angle*Math.PI/180,x=gx-child.x,y=gy-child.y,lx=x*Math.cos(b)-y*Math.sin(b),ly=x*Math.sin(b)+y*Math.cos(b);
  const u=(child.flip?-lx:lx)/child.w+.5,v=ly/child.h+.5;
  if(u>=0&&u<1&&v>=0&&v<1&&sample(child.asset,u,v))return true;
  if(child.asset==='welcome'&&(child.text??DEFAULT_WELCOME_TITLE)){
   const tx=gx-child.x-child.w*.115,ty=gy-child.y-child.h*.09;
   if(Math.abs(tx*Math.cos(b)-ty*Math.sin(b))<=child.w*.55/2&&Math.abs(tx*Math.sin(b)+ty*Math.cos(b))<=child.h*.38/2)return true;
  }
 }
 return false;
}
