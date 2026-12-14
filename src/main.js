import * as THREE from 'three';
import {COURSES,buildWorld} from './world.js';
import {Player} from './player.js';
import {Sfx} from './audio.js';
const $=i=>document.getElementById(i),ld=(k,d)=>{try{return{...d,...JSON.parse(localStorage[k])}}catch{return d}};
const S=ld('fs.set',{sens:1,fov:90,vol:.7,fx:true,blur:true,shadows:true});let PB=ld('fs.pb',{});
const sv=()=>{localStorage['fs.set']=JSON.stringify(S);localStorage['fs.pb']=JSON.stringify(PB)};
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
let ci=0,W,st='menu',paused=false,tm=0,cd=0,cdT,last,score=0,combo=0,lastE=-9,mom=0,splits=[],prev=performance.now();
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(90,innerWidth/innerHeight,.1,700);
const sc=document.createElement('canvas');sc.width=4;sc.height=256;const sg=sc.getContext('2d'),gr=sg.createLinearGradient(0,0,0,256);
[[0,'#14203c'],[.45,'#4a5a7e'],[.5,'#d9965a'],[1,'#a8897a']].forEach(a=>gr.addColorStop(...a));sg.fillStyle=gr;sg.fillRect(0,0,4,256);
const sky=new THREE.CanvasTexture(sc);sky.mapping=THREE.EquirectangularReflectionMapping;sky.colorSpace=THREE.SRGBColorSpace;scene.background=sky;scene.fog=new THREE.Fog(0xb39a88,40,320);
scene.add(new THREE.HemisphereLight(0xb8c6e6,0x4a4036,1.1));
const sun=new THREE.DirectionalLight(0xffd3a1,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
const sc2=sun.shadow.camera;sc2.left=sc2.bottom=-45;sc2.right=sc2.top=45;sc2.near=1;sc2.far=250;sun.shadow.bias=-.0004;scene.add(sun,sun.target);
const sfx=new Sfx(),pl=new Player(cam,sfx,S,(n,p)=>evt(n,p));

function load(i){ci=i;if(W)scene.remove(W.group);W=buildWorld(i);scene.add(W.group);pl.cols=W.cols}
function medal(i,t){const k=COURSES[i].medals.findIndex(x=>t<=x);return k<0?'FINISHED':['PLATINUM','GOLD','SILVER','BRONZE'][k]}
function menu(){const el=$('courses');el.innerHTML='';COURSES.forEach((c,i)=>{const b=document.createElement('button'),pb=PB[i];b.className=i===ci?'sel':'';
 b.innerHTML=`<b>${c.name}</b><br><small>${pb?'Best '+fmt(pb.time)+' · '+medal(i,pb.time):'No time yet'}</small>`;b.onclick=()=>{sfx.ui();load(i);menu()};el.append(b)})}
function pop(t){const e=$('pop');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function evt(n,p){if(st!=='run')return;combo=tm-lastE<2.5?combo+1:1;lastE=tm;score+=p*100*combo;pop(`${n}  x${combo}`)}
function start(){clearTimeout(cdT);sfx.init();st='count';paused=false;cd=3;tm=0;score=0;combo=0;mom=0;lastE=-9;splits=[];last=W.start;
 W.cps.forEach(c=>{c.hit=0;c.mesh.material.color.setHex(0x3fd0ff)});pl.reset(W.start);
 ['menu','pause','res'].forEach(i=>$(i).classList.add('hide'));$('hud').classList.remove('hide')}
function restart(){R.domElement.requestPointerLock();start()}
function toMenu(){st='menu';paused=false;document.exitPointerLock();sfx.slide(0);sfx.wind(0);['pause','res','hud'].forEach(i=>$(i).classList.add('hide'));$('menu').classList.remove('hide');menu()}
function finish(){st='done';document.exitPointerLock();sfx.slide(0);sfx.ui();const o=PB[ci],m=medal(ci,tm),nb=!o||tm<o.time;
 if(nb)PB[ci]={time:tm,score:Math.round(score),splits:splits.slice()};else if(score>o.score)o.score=Math.round(score);sv();
 $('rt').textContent=fmt(tm);$('rm').textContent=m;$('rm').className='big '+m;
 $('rb').textContent=o?(nb?'NEW PERSONAL BEST · ':'')+`Best ${fmt(Math.min(o.time,tm))} · this run ${tm<o.time?'-':'+'}${Math.abs(tm-o.time).toFixed(2)}s`:'First completion: new personal best';
 $('rs').textContent='Movement score '+Math.round(score);$('hud').classList.add('hide');$('res').classList.remove('hide');menu()}
function game(dt){const p=pl.pos;
 if(p.y<W.minY){pl.reset(last);combo=0;mom=0;return}
 W.cps.forEach((c,i)=>{if(!c.hit&&Math.abs(p.z-c.z)<2&&Math.abs(p.y-c.y)<6){c.hit=1;last=c;c.mesh.material.color.setHex(0x7dff9f);splits[i]=tm;const pb=PB[ci]?.splits?.[i];
  $('split').textContent=`CHECKPOINT ${i+1}  ${fmt(tm)}`+(pb?`  ${tm<pb?'-':'+'}${Math.abs(tm-pb).toFixed(2)}`:'');$('split').style.opacity=1;setTimeout(()=>$('split').style.opacity=0,2500);sfx.ui()}});
 if(p.z<W.fin.z&&Math.abs(p.y-W.fin.y)<6)return finish();
 const sp=pl.speed();mom+=(Math.min(1,Math.max(0,(sp-5)/9))-mom)*Math.min(1,dt*2);if(tm-lastE>2.5)combo=0;score+=mom*12*dt;
 $('t').textContent=fmt(tm);$('sp').textContent=Math.round(sp*3.6)+' km/h';$('mi').style.width=mom*100+'%';$('pi').style.width=Math.min(100,Math.max(0,-p.z/W.length*100))+'%';
 $('cp').textContent=`CHECKPOINT ${W.cps.filter(c=>c.hit).length}/${W.cps.length}`;
 $('rate').textContent=mom>.8&&combo>=3?'FLOWSTATE':mom>.55?'SMOOTH':mom>.25?'GOOD':'BUILD SPEED';$('sc').textContent=`Score ${Math.round(score)}${combo>1?'  ·  combo x'+combo:''}`;
 $('fx').style.opacity=S.blur?Math.min(.9,Math.max(0,(sp-10)/5)):0}
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-prev)/1e3,.05);prev=now;
 if(st==='menu'){const t=now/5e3;cam.position.set(Math.sin(t)*5,W.start.y+7,W.start.z+9);cam.lookAt(0,W.start.y+2,W.start.z-45);cam.fov=80;cam.updateProjectionMatrix()}
 else if(!paused&&st!=='done'){
  if(st==='count'){cd-=dt;$('cd').textContent=cd>0?Math.ceil(cd):'GO';if(cd<=0){st='run';cdT=setTimeout(()=>$('cd').textContent='',600)}}
  else tm+=dt;
  if(st==='run')pl.update(dt);pl.view(dt);if(st==='run')game(dt)}
 const p=pl.pos;sun.position.set(p.x+60,p.y+90,p.z+40);sun.target.position.copy(p);R.render(scene,cam)}

addEventListener('keydown',e=>{if(e.repeat)return;pl.keys[e.code]=1;if(e.code==='Space'){e.preventDefault();if(st==='run')pl.jumpBuf=.12}
 if(e.code==='KeyR'&&(st==='run'||st==='count'||st==='done'||paused))restart()});
addEventListener('keyup',e=>pl.keys[e.code]=0);addEventListener('blur',()=>pl.keys={});
addEventListener('mousemove',e=>{if(document.pointerLockElement&&st==='run')pl.look(e.movementX,e.movementY)});
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){if(paused){paused=false;$('pause').classList.add('hide')}}
 else if(st==='count'||st==='run'){paused=true;$('pause').classList.remove('hide');pl.keys={};sfx.slide(0)}});
$('play').onclick=()=>{sfx.ui();restart()};$('resume').onclick=()=>R.domElement.requestPointerLock();$('pr').onclick=$('rr').onclick=restart;$('pm').onclick=$('rmn').onclick=toMenu;
$('sb').onclick=()=>{const s=$('set').style;s.display=s.display==='grid'?'none':'grid';sfx.ui()};
const defs=[['sens','Mouse sensitivity',.2,3,.05],['fov','Field of view',70,110,1],['vol','Master volume',0,1,.05]],tg=[['fx','Camera effects (bob, tilt, FOV)'],['blur','Speed lines'],['shadows','Shadows']];
function apply(){sfx.setVol(S.vol);sun.castShadow=S.shadows;sv()}
for(const[k,n,a,b,s]of defs){const l=document.createElement('label'),i=document.createElement('input');l.textContent=n;Object.assign(i,{type:'range',min:a,max:b,step:s,value:S[k]});i.oninput=()=>{S[k]=+i.value;apply()};$('set').append(l,i)}
for(const[k,n]of tg){const l=document.createElement('label'),i=document.createElement('input');l.textContent=n;i.type='checkbox';i.checked=S[k];i.onchange=()=>{S[k]=i.checked;apply()};$('set').append(l,i)}
load(0);menu();apply();requestAnimationFrame(frame);
