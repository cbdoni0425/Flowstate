//v3
import * as THREE from 'three';
import {swing} from './world.js';
const R=.4,H=1.8,HS=1,G=24;
export class Player{
 constructor(cam,sfx,S,ev,msg){Object.assign(this,{cam,sfx,S,ev,msg,bars:[],foes:[],t:0,cols:[],keys:{},pos:new THREE.Vector3(),vel:new THREE.Vector3(),dyaw:0,hits:[],landV:0});cam.rotation.order='YXZ';const FM=new THREE.MeshStandardMaterial({color:0xe8e8e8,roughness:.5});this.fist=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,.3),FM);this.boot=new THREE.Mesh(new THREE.BoxGeometry(.2,.16,.42),FM);cam.add(this.fist,this.boot);this.reset({x:0,y:0,z:0})}
 reset(p){this.pos.set(p.x,p.y+.02,p.z);this.vel.set(0,0,0);Object.assign(this,{hang:null,hp:100,held:null,atkT:0,atkK:false,hurtT:0,grabCd:0,actBuf:0,tgt:null,yaw:0,pitch:0,ground:false,sliding:false,wall:null,wallT:0,wallCd:0,coyote:0,jumpBuf:0,mantle:null,eye:1.65,roll:0,land:0,bob:0,stepD:0,air:0,wt:0,fov:this.S.fov});this.sfx.slide(0)}
 speed(){return Math.hypot(this.vel.x,this.vel.z)}
 look(dx,dy){const k=.0022*this.S.sens;this.yaw-=dx*k;this.dyaw-=dx*k;this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch-dy*k))}
 hit(x,y,z,h){for(const b of this.cols)if(!b.off&&x+R>b.x0&&x-R<b.x1&&y+h>b.y0&&y<b.y1&&z+R>b.z0&&z-R<b.z1)return b;return null}
 probe(){const p=this.pos,e=R+.8;for(const b of this.cols){if(!b.wall||p.z<b.z0-.3||p.z>b.z1+.3||p.y+.5<b.y0||p.y+1>b.y1)continue;
  if(p.x>=b.x1&&p.x-b.x1<e)return{x:1,z:0};if(p.x<=b.x0&&b.x0-p.x<e)return{x:-1,z:0}}return null}
 update(dt){
  const k=this.keys,p=this.pos,v=this.vel;this.jumpBuf-=dt;this.wallCd-=dt;this.actBuf-=dt;this.grabCd-=dt;this.atkT-=dt;this.hurtT-=dt;this.tgt=null;if(this.held&&this.held.dead)this.held=null;if(!this.held&&this.hp<100)this.hp=Math.min(100,this.hp+3*dt);if(this.hang)return this.hangUpdate(dt);if(this.held)return this.holdUpdate(dt);
  if(this.mantle)return this.doMantle(dt);
  const f=(k.KeyW?1:0)-(k.KeyS?1:0),s=(k.KeyD?1:0)-(k.KeyA?1:0),sy=Math.sin(this.yaw),cy=Math.cos(this.yaw);
  let wx=-sy*f+cy*s,wz=-cy*f-sy*s;const wl=Math.hypot(wx,wz);if(wl>0){wx/=wl;wz/=wl}
  const hs=this.speed(),sprint=k.ShiftLeft||k.ShiftRight,crouch=k.ControlLeft||k.ControlRight||k.KeyC;
  if(this.ground)this.coyote=.1;else this.coyote-=dt;
  const canJump=this.jumpBuf>0&&(this.ground||this.coyote>0);
  if(this.ground){
   this.wallT=0;
   if(crouch&&!this.sliding&&hs>6){this.sliding=true;this.ev('SLIDE',1);this.sfx.slide(1)}
   if(this.sliding){
    const ns=Math.max(hs-5*dt,0),sc=hs>0?ns/hs:0;v.x*=sc;v.z*=sc;const blocked=this.hit(p.x,p.y,p.z,H);
    if(!blocked&&(!crouch||ns<3)){this.sliding=false;this.sfx.slide(0)}
    else if(blocked&&ns<3){v.x=-sy*3;v.z=-cy*3}
   }else{
    const sp=(sprint&&f>0)?10:6,dx=wx*sp-v.x,dz=wz*sp-v.z,dl=Math.hypot(dx,dz),m=Math.min(dl,(wl>0?42:28)*dt);
    if(dl>0){v.x+=dx/dl*m;v.z+=dz/dl*m}
   }
   v.y=-2;
  }else{
   this.air+=dt;let w=null;
   if(this.wallCd<=0&&f>0&&hs>5&&this.wallT<1.8)w=this.probe();
   if(w){
    if(!this.wall){this.ev('WALL RUN',2);this.sfx.play('wall')}
    this.wall=w;this.wallT+=dt;let tx=-w.z,tz=w.x;if(tx*v.x+tz*v.z<0){tx=-tx;tz=-tz}
    const sp=Math.max(hs,9.5);v.x=tx*sp-w.x*1.5;v.z=tz*sp-w.z*1.5;v.y=Math.max(v.y-5*dt,-.8);
    if(this.jumpBuf>0){v.x=tx*sp*.85+w.x*6.5;v.z=tz*sp*.85+w.z*6.5;v.y=8.4;this.wall=null;this.wallCd=.3;this.wallT=0;this.jumpBuf=0;this.ev('WALL JUMP',2);this.sfx.play('jump')}
   }else{
    this.wall=null;if(this.sliding){this.sliding=false;this.sfx.slide(0)}
    const cap=Math.max(10,hs);v.x+=wx*16*dt;v.z+=wz*16*dt;const h=Math.hypot(v.x,v.z);if(h>cap){v.x*=cap/h;v.z*=cap/h}
    v.y-=G*dt;if(v.y>0&&!k.Space)v.y-=G*.8*dt;if(v.y<-40)v.y=-40;
   }
  }
  if(canJump&&!this.wall){v.y=8.6;this.ground=false;this.coyote=0;this.jumpBuf=0;this.air=0;
   if(this.sliding){this.sliding=false;this.sfx.slide(0);v.x*=1.1;v.z*=1.1}
   this.sfx.play('jump');if(hs>8)this.ev('SPRINT JUMP',1)}
  if(!this.ground&&!this.wall&&this.trap())return this.hangUpdate(dt);const pre=hs;this.move(dt);
  if(this.landV>4){this.land=Math.min(.35,this.landV*.025);this.sfx.play('land',this.landV);if(this.air>.9)this.ev('LONG JUMP',1);this.air=0;if(this.landV>14){v.x*=.5;v.z*=.5}}
  if(!this.wall)for(const h of this.hits){const b=h.b,rise=b.y1-p.y;if(rise<=.02)continue;
   const nx=h.ax===0?h.sign:0,nz=h.ax===2?h.sign:0;if(nx*wx+nz*wz<.4)continue;
   if(rise<=1.4||(rise<=2.4&&(!this.ground||k.Space)))if(this.startMantle(nx,nz,b.y1,rise,pre))break}
  const sp2=this.speed();
  if(this.ground&&!this.sliding&&sp2>2){this.stepD+=sp2*dt;if(this.stepD>(sp2>8?2.6:2.1)){this.stepD=0;this.sfx.play('step',sp2)}}
  if(this.wall){this.wt-=dt;if(this.wt<0){this.wt=.17;this.sfx.play('wall')}}
  this.sfx.wind(Math.min(1,Math.max(0,(sp2+Math.abs(v.y)*.4-6)/10)));
 }
 trap(){const p=this.pos;let bd=14,best=null;
  for(const b of this.bars){const s=swing(b,this.t),d=Math.hypot(Math.max(0,Math.abs(p.x)-.6),p.y+1.8-s.y,p.z-s.z);if(d<bd){bd=d;best={b,s,d}}}
  if(!best)return false;this.tgt={k:'grab',x:0,y:best.s.y,z:best.s.z,d:best.d};
  if((this.jumpBuf>0||this.actBuf>0)&&this.grabCd<=0){this.jumpBuf=this.actBuf=0;
   if(best.d<2.2){const q=best.d<1?1:.6;this.hang=best.b;this.hx=Math.max(-.6,Math.min(.6,p.x));this.sliding=false;this.sfx.slide(0);this.ev(q>.9?'PERFECT GRAB':'TRAPEZE GRAB',q>.9?3:2);this.sfx.play('wall');return true}
   this.grabCd=.5;this.msg('MISSED GRAB')}
  return false}
 hangUpdate(dt){const b=this.hang,s=swing(b,this.t),e=((s.p-Math.asin(.6)+Math.PI)%6.2832+6.2832)%6.2832-Math.PI,dS=-e/b.w;
  this.pos.set(this.hx,s.y-2.1,s.z);this.vel.set(0,s.vy,s.vz);this.ground=false;this.tgt={k:'rel',dt:dS};
  if(this.jumpBuf>0||this.actBuf>0){const a=Math.abs(dS),q=a<.1?1:a<.22?.6:0,m=1+.3*q;
   this.vel.set(0,s.vy*m,s.vz*m);this.hang=null;this.grabCd=.6;this.jumpBuf=this.actBuf=0;this.air=0;this.tgt=null;
   if(q)this.ev(q>.9?'PERFECT RELEASE':'GOOD RELEASE',q>.9?3:2);else this.msg('POOR RELEASE')}}
 holdUpdate(dt){const v=this.vel;v.x=v.z=0;v.y=this.ground?-2:Math.max(v.y-G*dt,-40);this.sliding=false;this.sfx.slide(0);this.jumpBuf=0;this.move(dt)}
 hurt(n){this.hp-=n;this.hurtT=.35;this.land=.3;this.sfx.play('land',24)}
 strike(k){if(this.atkT>0||this.hang||this.mantle)return;const kick=k==='h',f=[-Math.sin(this.yaw),-Math.cos(this.yaw)];this.atkT=kick?.55:.32;this.atkK=kick;
  let e0=null,bd=kick?2.7:2.3;
  for(const e of this.foes){if(e.dead)continue;const dx=e.pos.x-this.pos.x,dz=e.pos.z-this.pos.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f[0]+dz*f[1])/(d||1)>.4&&Math.abs(e.pos.y-this.pos.y)<2){e0=e;bd=d}}
  this.sfx.play('jump');if(!e0)return;this.sfx.play('land',16);this.ev(e0.hurt(kick?2:1,this)?'KO':kick?'KICK':'PUNCH',e0.dead?3:1)}
 startMantle(nx,nz,top,rise,sp){const p=this.pos,to=new THREE.Vector3(p.x+nx*.95,top+.01,p.z+nz*.95);
  if(this.hit(to.x,to.y,to.z,H))return false;
  this.mantle={t:0,dur:rise>1.4?.55:rise>.5?.32:.2,from:p.clone(),to,climb:rise>1.4,sp};
  this.vel.set(0,0,0);this.sliding=false;this.sfx.slide(0);this.ev(rise>1.4?'CLIMB':'VAULT',1);this.sfx.play('jump');return true}
 doMantle(dt){const m=this.mantle,p=this.pos;m.t+=dt;const u=Math.min(1,m.t/m.dur),e=u*u*(3-2*u),uy=Math.min(1,u*(m.climb?1.6:1.3));
  p.x=m.from.x+(m.to.x-m.from.x)*e;p.z=m.from.z+(m.to.z-m.from.z)*e;p.y=m.from.y+(m.to.y-m.from.y)*(1-(1-uy)*(1-uy));
  if(u>=1){const s=m.climb?4:Math.max(m.sp*.9,7);this.vel.set(-Math.sin(this.yaw)*s,0,-Math.cos(this.yaw)*s);this.mantle=null;this.ground=true;this.coyote=.1}}
 move(dt){const p=this.pos,v=this.vel,h=this.sliding?HS:H;this.hits=[];this.landV=0;
  p.x+=v.x*dt;this.res(0,h);p.z+=v.z*dt;this.res(2,h);p.y+=v.y*dt;this.ground=false;this.res(1,h)}
 res(ax,h){const p=this.pos,v=this.vel,k='xyz'[ax];
  for(const b of this.cols){if(b.off||!(p.x+R>b.x0&&p.x-R<b.x1&&p.y+h>b.y0&&p.y<b.y1&&p.z+R>b.z0&&p.z-R<b.z1))continue;
   const vv=v[k];
   if(ax===1){if(vv<=0){p.y=b.y1;this.ground=true;if(-vv>4&&!this.landV)this.landV=-vv}else p.y=b.y0-h;v.y=0}
   else{const sg=vv>0?1:-1,a='xz'[ax/2];p[k]=sg>0?b[a+'0']-R-.001:b[a+'1']+R+.001;this.hits.push({ax,sign:sg,b});v[k]=0}}}
 view(dt){const au=this.atkT>0?Math.sin(Math.PI*Math.min(1,1-this.atkT/(this.atkK?.55:.32))):0;this.fist.visible=!(this.atkK&&this.atkT>0);this.fist.position.set(.26,-.27,-.5-(this.atkK?0:au*.55));
  this.boot.visible=!!this.atkK&&this.atkT>0;this.boot.position.set(.12,-.75+au*.4,-.45-au*.7);this.boot.rotation.x=-au*.9;const S=this.S,p=this.pos,fx=S.fx?1:0,hs=this.speed(),gr=this.ground&&!this.sliding&&!this.mantle;
  this.bob+=gr?hs*dt*.75:0;const bobY=gr?Math.sin(this.bob*2)*.045*Math.min(1,hs/9)*fx:0;
  this.eye+=((this.sliding?.85:this.mantle?1.3:1.65)-this.eye)*Math.min(1,dt*12);this.land*=Math.max(0,1-dt*8);
  const yr=this.dyaw/Math.max(dt,.001);this.dyaw=0;let tr=Math.max(-.05,Math.min(.05,yr*.006));
  if(this.wall)tr=-(this.wall.x*Math.cos(this.yaw)-this.wall.z*Math.sin(this.yaw))*.28;else if(this.sliding)tr+=.03;
  this.roll+=(tr*fx-this.roll)*Math.min(1,dt*10);
  this.cam.position.set(p.x,p.y+this.eye+bobY-this.land*fx,p.z);this.cam.rotation.set(this.pitch,this.yaw,this.roll);
  this.fov+=(S.fov+(fx?Math.min(hs,14)*.8:0)-this.fov)*Math.min(1,dt*6);this.cam.fov=this.fov;this.cam.updateProjectionMatrix()}
}
