//v3
import * as THREE from 'three';
const tx=d=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');d(g);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const grain=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.05)';g.fillRect(Math.random()*256,Math.random()*256,2,2)}};
const lit=Array.from({length:16},()=>Math.random()<.22);
const wallTex=tx(g=>{grain(g,'#656b75');for(let x=0;x<4;x++)for(let y=0;y<4;y++){g.fillStyle=lit[x*4+y]?'#e0a060':'#17233b';g.fillRect(x*64+10,y*64+12,44,34);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y*64+58,256,3)}});
const emTex=tx(g=>{g.fillStyle='#000';g.fillRect(0,0,256,256);for(let x=0;x<4;x++)for(let y=0;y<4;y++)if(lit[x*4+y]){g.fillStyle='#ffb25a';g.fillRect(x*64+10,y*64+12,44,34)}});
const roofTex=tx(g=>{grain(g,'#4b4f57');g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.strokeRect(i*64,j*64,64,64)});
const std=o=>new THREE.MeshStandardMaterial({envMapIntensity:.4,...o});
const WM=std({map:wallTex,emissive:0xffffff,emissiveMap:emTex,emissiveIntensity:1.4,roughness:.8}),RM=std({map:roofTex,roughness:.95}),MM=std({map:roofTex,color:0x8a99b5,metalness:.7,roughness:.45}),OR=std({color:0xc9763a,roughness:.6,metalness:.2}),DK=std({color:0x2d3340,roughness:.5,metalness:.6}),CT=std({map:wallTex,emissive:0xffffff,emissiveMap:emTex,emissiveIntensity:1.6,color:0x8a94ad,roughness:.9}),GL=std({color:0xff9a3c,emissive:0xff9a3c,emissiveIntensity:2.5});

// segment: [type, length, gap before, height change, width]. r=roof v=vault obstacles s=slide barrier w=wall-run gap (alternates sides)
// Max plain gap is 6 m (sprint jump clears ~7 m); wall-run gaps are 10-13 m. Medals: [platinum, gold, silver, bronze] seconds.
export const COURSES=[
{name:'ROOFTOP RUN',y0:0,medals:[46,54,68,94],th:{sky:[[0,'#1b2a52'],[.4,'#5d6f9a'],[.48,'#f0a766'],[.5,'#f7cf9a'],[.52,'#b08970'],[1,'#6f5f5f']],stars:0,fog:0xc49a7c,sun:0xffc891,si:3,h:[0xb8c6e6,0x4a4036,1],bl:.55,neon:0x3fd0ff},segs:[['r',16,3,0,10],['v',18,3.5,0,10],['r',14,4,1,9],['w',14,10,0,7],['s',18,3.5,0,8],['t',16,0,0,8],['v',16,4,-1,8],['c',14,13,0,7],['f',22,4,0,10],['r',18,4,0,10]]},
{name:'THE INDUSTRIAL DISTRICT',y0:0,metal:1,flank:1,medals:[62,74,92,122],th:{sky:[[0,'#3a414f'],[.4,'#7b8594'],[.48,'#c4a58a'],[.5,'#d8b894'],[.52,'#8c8173'],[1,'#4b4742']],stars:0,fog:0x8d8a88,sun:0xffd9b0,si:1.8,h:[0x9aa8bd,0x3d3a36,1.1],bl:.5,neon:0xff9a3c},segs:[['r',14,4,0,6],['s',16,4,0,6],['w',16,11,0,5],['v',14,4.5,.5,5],['t',16,0,0,6],['f',22,4,0,11],['s',14,5,0,5],['c',16,14,0,6],['r',12,5,2,4.5],['v',14,5,0,5],['w',16,11,0,5],['s',14,5,0,5],['t',16,0,0,5],['f',22,4,0,11],['r',12,5,0,4.5]]},
{name:'SKYLINE',y0:70,flank:1,medals:[68,80,100,135],th:{sky:[[0,'#04060f'],[.4,'#0d1a3d'],[.48,'#3b2b64'],[.5,'#5a3d7a'],[.52,'#1a1633'],[1,'#0a0a14']],stars:800,fog:0x1a1d3a,fd:260,sun:0x9db8ff,si:1.2,h:[0x4b5f9a,0x15151f,.9],bl:1,neon:0xff3fa4},segs:[['r',12,6,0,6],['w',14,12,0,5],['r',10,6,1,3],['t',14,0,0,5],['c',16,14,0,5],['f',22,4,0,10],['r',10,5.5,-1,2.5],['v',12,5.5,1,5],['w',16,13,0,4.5],['s',12,6,0,5],['t',14,0,0,5],['r',8,6,-1,3],['w',16,13,0,4],['c',16,14,0,5],['t',14,0,0,5],['f',22,4,0,10],['r',12,6,0,4]]},
{name:'CUSTOM RUN',y0:40,custom:1,flank:1,medals:[0,0,0,0],th:{sky:[[0,'#120a2a'],[.4,'#3b1f5e'],[.48,'#e0527a'],[.5,'#ffb36b'],[.52,'#5a2a5a'],[1,'#1a1020']],stars:300,fog:0x4a2a50,sun:0xff9a70,si:2.2,h:[0x8a7ab8,0x2a1a30,.9],bl:.9,neon:0x7dff9f},segs:[]}];

function box(g,cols,x0,x1,y0,y1,z0,z1,mats,wall){
 const w=x1-x0,h=y1-y0,d=z1-z0,bg=new THREE.BoxGeometry(w,h,d),uv=bg.attributes.uv,s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*s[f][0]/16,uv.getY(k)*s[f][1]/16)}
 const m=new THREE.Mesh(bg,mats);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.add(m);
 if(cols){m.castShadow=m.receiveShadow=true;cols.push({x0,x1,y0,y1,z0,z1,wall})}
}

export function buildWorld(ci,n=14){
 const C=COURSES[ci],g=new THREE.Group(),cols=[],cps=[],bars=[],arenas=[],nm=std({color:C.th.neon,emissive:C.th.neon,emissiveIntensity:2.5}),y0=C.y0,roof=[WM,WM,C.metal?MM:RM,WM,WM,WM];
 if(C.custom){C.segs=gen(n);const f=C.segs.filter(s=>s[0]==='f').length;C.medals=[n*3+f*9,n*3.8+f*11,n*4.8+f*14,n*6.5+f*18]}let z=0,y=y0,pw=10,side=-1,minTop=y0;
 const plat=(len,gap,dy,w)=>{z-=gap;y+=dy;const zf=z;z-=len;box(g,cols,-w/2,w/2,y-150,y,z,zf,roof,0);box(g,null,-w/2,-w/2+.2,y,y+.1,z,zf,nm,0);box(g,null,w/2-.2,w/2,y,y+.1,z,zf,nm,0);pw=w;minTop=Math.min(minTop,y);return{zf,z0:z,y,w,py:y-dy,gz:zf+gap}};
 const gate=(gy,gz,w,h,col)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.3),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false}));m.position.set(0,gy+h/2,gz);g.add(m);return m};
 plat(20,0,0,10);
 C.segs.forEach(([t,len,gap,dy,w],i)=>{
  const prevW=pw;let bar=null;
  if(t==='t'){bar={L:6.3+Math.random()*.6,A:.72+Math.random()*.08,w:6.283/(2.3+Math.random()*.5),ph:Math.random()*6.283};
   const th=.6*bar.A,d=bar.A*bar.w*.8,vz=bar.L*Math.cos(th)*d*1.18,vy=bar.L*Math.sin(th)*d*1.18,h=.3+bar.L*(1-Math.cos(th)),tf=(vy+Math.sqrt(vy*vy+24*h))/24;
   gap=Math.max(11,Math.min(14.5,2*(bar.L*Math.sin(th)+vz*tf-1.6)))}
  const q=plat(len,gap,dy,w),zc=q.zf-len/2,hw=w/2;
  if(t==='w'){const xw=Math.max(prevW,w)/2,a=side;side=-side;box(g,cols,a<0?-xw-1.2:xw,a<0?-xw:xw+1.2,q.y-150,Math.max(q.y,q.py)+14,q.zf-2,q.gz+2,WM,1)}
  if(t==='v')for(const f of[.35,.68])box(g,cols,-hw,hw,q.y,q.y+1,q.zf-len*f-.4,q.zf-len*f+.4,OR,0);
  if(t==='s'){box(g,cols,-hw,hw,q.y+1.2,q.y+3.2,zc-.5,zc+.5,DK,0);box(g,cols,-hw,-hw+.3,q.y,q.y+1.2,zc-.5,zc+.5,DK,0);box(g,cols,hw-.3,hw,q.y,q.y+1.2,zc-.5,zc+.5,DK,0)}
  if(t==='r'&&w>=6)box(g,cols,hw-1.5,hw,q.y,q.y+1.1,zc-1,zc+1,DK,0);
  if(t==='r'&&C.flank&&w>=4){const a=i%2?-1:1;box(g,cols,a<0?-hw-1.2:hw+.02,a<0?-hw-.02:hw+1.2,q.y-150,q.y+12,q.z0,q.zf,WM,1)}
  if(t==='c'){const xw=Math.max(prevW,w)/2,tp=Math.max(q.y,q.py)+14;for(const a of[-1,1])box(g,cols,a<0?-xw-1.2:xw,a<0?-xw:xw+1.2,q.y-150,tp,q.zf-2,q.gz+2,WM,1)}
  if(t==='f'){const a={y:q.y,zf:q.zf,z0:q.z0,hw,n:Math.min(3,1+ci%3+arenas.length%3),clear:0};
   a.bar={x0:-hw,x1:hw,y0:q.y,y1:q.y+8,z0:q.z0,z1:q.z0+.5,wall:0,off:false};cols.push(a.bar);
   a.mesh=new THREE.Mesh(new THREE.BoxGeometry(w,8,.5),new THREE.MeshBasicMaterial({color:0xff2030,transparent:true,opacity:.28,depthWrite:false}));a.mesh.position.set(0,q.y+4,q.z0+.25);g.add(a.mesh);arenas.push(a)}
  if(t==='t'){const ay=q.py+2.4+bar.L,az=q.gz-gap/2,xp=Math.max(prevW,w)/2+2;Object.assign(bar,{ay,az});
   box(g,null,-xp-.3,-xp+.3,q.py-150,ay+.5,az-.3,az+.3,DK,0);box(g,null,xp-.3,xp+.3,q.py-150,ay+.5,az-.3,az+.3,DK,0);box(g,null,-xp,xp,ay,ay+.5,az-.3,az+.3,OR,0);
   const gp=new THREE.Group();gp.position.set(0,ay,az);
   for(const x of[-.65,.65]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,bar.L,6),DK);r.position.set(x,-bar.L/2,0);gp.add(r)}
   const bm=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.5,10),GL);bm.rotation.z=Math.PI/2;bm.position.y=-bar.L;gp.add(bm);g.add(gp);bar.grp=gp;bars.push(bar)}
  if(i%3===2||C.segs[i+1]?.[0]==='t'||C.segs[i+1]?.[0]==='f')cps.push({x:0,y:q.y,z:zc,mesh:gate(q.y,zc,w,5,0x3fd0ff)});
 });
 const f=plat(16,3,0,10),fz=f.zf-9;gate(f.y,fz,10,8,0xffa040);
 box(g,null,-.3,.3,f.y,f.y+40,fz-.2,fz+.2,std({color:0xffa040,emissive:0xffa040,emissiveIntensity:1.5}),0);
 const len=-z,RD=std({color:0xff3030,emissive:0xff3030,emissiveIntensity:3});
 for(let i=0;i<120;i++){const sd=i%2?1:-1,x=sd*(28+Math.random()*110),w=10+Math.random()*18,d=10+Math.random()*18,zc=40-Math.random()*(len+180),tp=y0-25+Math.random()*80;
  box(g,null,x-w/2,x+w/2,y0-220,tp,zc-d/2,zc+d/2,CT,0);if(i%7===3){box(g,null,x-.15,x+.15,tp,tp+14,zc-.15,zc+.15,DK,0);box(g,null,x-.4,x+.4,tp+14,tp+14.8,zc-.4,zc+.4,RD,0)}
  if(i%10===0){const t=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,3.2,14),OR);t.position.set(x,tp+2.4,zc);const r=new THREE.Mesh(new THREE.ConeGeometry(2.5,1.3,14),DK);r.position.set(x,tp+4.6,zc);g.add(t,r)}}
 return{group:g,cols,cps,bars,arenas,tick:t=>{for(const b of bars)b.grp.rotation.x=b.A*Math.sin(b.w*t+b.ph)},start:{x:0,y:y0,z:-3},fin:{z:fz,y:f.y},minY:minTop-35,length:-z};
}

function gen(n){const o=[],r=Math.random;let ys=0,last='';
 for(let i=0;i<n;i++){let t=['r','r','v','s','w','c','t','f','r','v'][r()*10|0];if((t===last&&t!=='r')||(i===0&&(t==='t'||t==='f')))t='r';last=t;const w=4+(r()*4|0),L=12+(r()*6|0);
  if(t==='r'){const dy=ys>2?-1:ys<-2?1:[-1,0,0,1,2][r()*5|0];ys+=dy;o.push(['r',10+(r()*8|0),3+r()*2.5,dy,w])}
  else if(t==='v'||t==='s')o.push([t,L,3+r()*1.5,0,w+1]);
  else if(t==='w')o.push(['w',L,10+r()*2,0,w+1]);
  else if(t==='c')o.push(['c',L,13+r(),0,w+2]);
  else if(t==='t')o.push(['t',14,0,0,6]);
  else o.push(['f',22,3.5,0,10+(r()*3|0)])}
 return o}
export function swing(b,t){const p=b.w*t+b.ph,th=b.A*Math.sin(p),d=b.A*b.w*Math.cos(p),s=Math.sin(th),c=Math.cos(th);return{p,th,y:b.ay-b.L*c,z:b.az-b.L*s,vy:b.L*s*d,vz:-b.L*c*d}}
