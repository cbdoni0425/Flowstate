//v3
import * as THREE from 'three';
const EM=new THREE.MeshStandardMaterial({color:0xe0202a,emissive:0x7a0008,emissiveIntensity:1.3,flatShading:true,roughness:.25,metalness:.1,transparent:true,opacity:.93}),
 ED=new THREE.LineBasicMaterial({color:0xff9a9a}),SH=new THREE.TetrahedronGeometry(.12);
const part=(par,g,x,y,z)=>{const m=new THREE.Mesh(g,EM);m.position.set(x,y,z);m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),ED));par.add(m);return m};
const limb=(par,w,h,x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);part(p,new THREE.BoxGeometry(w,h,w),0,-h/2,0);par.add(p);return p};
export class Enemy{
 constructor(parent,a,k){this.a=a;this.parent=parent;this.grp=new THREE.Group();parent.add(this.grp);
  this.home=new THREE.Vector3((k-(a.n-1)/2)*2.4,a.y,a.zf-(a.zf-a.z0)*(.45+.08*k));
  part(this.grp,new THREE.BoxGeometry(.55,.7,.3),0,1.15,0);part(this.grp,new THREE.IcosahedronGeometry(.21,0),0,1.72,0);
  this.al=limb(this.grp,.15,.6,-.38,1.45);this.ar=limb(this.grp,.15,.6,.38,1.45);this.ll=limb(this.grp,.18,.75,-.14,.8);this.lr=limb(this.grp,.18,.75,.14,.8);
  this.pos=this.grp.position;this.sh=[];this.reset()}
 reset(){for(const s of this.sh)this.parent.remove(s.m);this.sh=[];Object.assign(this,{hp:3,dead:false,stag:0,cd:1,wind:0,t:Math.random()*5});this.pos.copy(this.home);this.grp.visible=true;this.grp.rotation.x=0}
 hurt(d,pl){this.hp-=d;this.stag=.5;this.wind=0;this.cd=Math.max(this.cd,.9);if(this.hp>0)return false;
  this.dead=true;this.grp.visible=false;if(pl.held===this)pl.held=null;
  for(let i=0;i<18;i++){const m=new THREE.Mesh(SH,EM);m.position.set(this.pos.x+(Math.random()-.5)*.6,this.pos.y+.3+Math.random()*1.5,this.pos.z+(Math.random()-.5)*.4);
   this.parent.add(m);this.sh.push({m,v:new THREE.Vector3((Math.random()-.5)*6,Math.random()*5,(Math.random()-.5)*6),a:0})}
  return true}
 update(dt,pl){
  if(this.dead){for(const s of this.sh){s.a+=dt;s.v.y-=14*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=dt*6;s.m.scale.setScalar(Math.max(0,1-s.a/1.5))}return}
  const p=pl.pos,a=this.a,dx=p.x-this.pos.x,dz=p.z-this.pos.z,d=Math.hypot(dx,dz)||.01,near=Math.abs(p.y-a.y)<3&&p.z<a.zf+25&&p.z>a.z0-6;
  this.t+=dt;this.stag-=dt;this.cd-=dt;this.grp.rotation.y=Math.atan2(dx,dz);this.grp.scale.setScalar(1+Math.max(0,this.stag)*.25);let sw=0;
  if(this.stag>0)this.grp.rotation.x=-.35;
  else{this.grp.rotation.x=0;
   if(pl.held===this){const l=Math.min(1,dt*10);this.pos.x+=(p.x-Math.sin(pl.yaw)*1.3-this.pos.x)*l;this.pos.z+=(p.z-Math.cos(pl.yaw)*1.3-this.pos.z)*l}
   else if(near&&d>1.6){this.pos.x+=dx/d*5*dt;this.pos.z+=dz/d*5*dt;sw=1}
   if(near&&d<1.7&&!pl.held&&!pl.mantle&&!pl.hang){pl.held=this;pl.msg('GRABBED')}
   if(near&&d<2.4){if(this.wind>0){this.wind-=dt;if(this.wind<=0){pl.hurt(12);this.cd=1.3}}else if(this.cd<=0)this.wind=.55}}
  this.pos.x=Math.max(-a.hw+.5,Math.min(a.hw-.5,this.pos.x));this.pos.z=Math.max(a.z0+.8,Math.min(a.zf-.2,this.pos.z));
  const k=Math.sin(this.t*10)*sw*.7,w=this.wind>0?1-this.wind/.55:0;
  this.ll.rotation.x=k;this.lr.rotation.x=-k;this.al.rotation.x=-k;this.ar.rotation.x=-k-w*2.4}
}
