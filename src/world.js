import * as THREE from 'three';
const tx=d=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');d(g);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const grain=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.05)';g.fillRect(Math.random()*256,Math.random()*256,2,2)}};
const wallTex=tx(g=>{grain(g,'#656b75');for(let x=0;x<4;x++)for(let y=0;y<4;y++){g.fillStyle=Math.random()<.1?'#c98a4b':'#17233b';g.fillRect(x*64+10,y*64+12,44,34);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y*64+58,256,3)}});
const roofTex=tx(g=>{grain(g,'#4b4f57');g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.strokeRect(i*64,j*64,64,64)});
const std=o=>new THREE.MeshStandardMaterial(o);
const WM=std({map:wallTex,roughness:.8}),RM=std({map:roofTex,roughness:.95}),MM=std({map:roofTex,color:0x8a99b5,metalness:.7,roughness:.45}),OR=std({color:0xc9763a,roughness:.6,metalness:.2}),DK=std({color:0x2d3340,roughness:.5,metalness:.6}),CT=std({map:wallTex,color:0x8a94ad,roughness:.9});

// segment: [type, length, gap before, height change, width]. r=roof v=vault obstacles s=slide barrier w=wall-run gap (alternates sides)
// Max plain gap is 6 m (sprint jump clears ~7 m); wall-run gaps are 10-13 m. Medals: [platinum, gold, silver, bronze] seconds.
export const COURSES=[
{name:'ROOFTOP RUN',y0:0,medals:[28,34,44,62],segs:[['r',16,3,0,10],['v',18,3.5,0,10],['r',14,4,1,9],['w',14,10,0,7],['s',18,3.5,0,8],['v',16,4,-1,8],['r',18,4,0,10]]},
{name:'THE INDUSTRIAL DISTRICT',y0:0,metal:1,medals:[36,43,55,78],segs:[['r',14,4,0,6],['s',16,4,0,6],['w',16,11,0,5],['v',14,4.5,.5,5],['s',14,5,0,5],['w',18,12,0,5],['r',12,5,1,4.5],['v',14,5,0,5],['s',14,5,0,5],['r',12,5,-1,4.5]]},
{name:'SKYLINE',y0:70,medals:[40,48,62,88],segs:[['r',12,6,0,6],['r',10,6,1,5],['w',14,12,0,5],['r',10,6,-1,5],['v',12,5.5,1,5],['w',16,13,0,4.5],['s',12,6,0,5],['r',8,6,-1,4],['w',16,13,0,4],['v',12,6,0,5],['s',12,6,-1,5],['r',12,6,0,4]]}];

function box(g,cols,x0,x1,y0,y1,z0,z1,mats,wall){
 const w=x1-x0,h=y1-y0,d=z1-z0,bg=new THREE.BoxGeometry(w,h,d),uv=bg.attributes.uv,s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*s[f][0]/16,uv.getY(k)*s[f][1]/16)}
 const m=new THREE.Mesh(bg,mats);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.add(m);
 if(cols){m.castShadow=m.receiveShadow=true;cols.push({x0,x1,y0,y1,z0,z1,wall})}
}

export function buildWorld(ci){
 const C=COURSES[ci],g=new THREE.Group(),cols=[],cps=[],y0=C.y0,roof=[WM,WM,C.metal?MM:RM,WM,WM,WM];
 let z=0,y=y0,pw=10,side=-1,minTop=y0;
 const plat=(len,gap,dy,w)=>{z-=gap;y+=dy;const zf=z;z-=len;box(g,cols,-w/2,w/2,y-150,y,z,zf,roof,0);pw=w;minTop=Math.min(minTop,y);return{zf,z0:z,y,w,py:y-dy,gz:zf+gap}};
 const gate=(gy,gz,w,h,col)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.3),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false}));m.position.set(0,gy+h/2,gz);g.add(m);return m};
 plat(20,0,0,10);
 C.segs.forEach(([t,len,gap,dy,w],i)=>{
  const prevW=pw,q=plat(len,gap,dy,w),zc=q.zf-len/2,hw=w/2;
  if(t==='w'){const xw=Math.max(prevW,w)/2,a=side;side=-side;box(g,cols,a<0?-xw-1.2:xw,a<0?-xw:xw+1.2,q.y-150,Math.max(q.y,q.py)+14,q.zf-2,q.gz+2,WM,1)}
  if(t==='v')for(const f of[.35,.68])box(g,cols,-hw,hw,q.y,q.y+1,q.zf-len*f-.4,q.zf-len*f+.4,OR,0);
  if(t==='s'){box(g,cols,-hw,hw,q.y+1.2,q.y+3.2,zc-.5,zc+.5,DK,0);box(g,cols,-hw,-hw+.3,q.y,q.y+1.2,zc-.5,zc+.5,DK,0);box(g,cols,hw-.3,hw,q.y,q.y+1.2,zc-.5,zc+.5,DK,0)}
  if(t==='r'&&w>=6)box(g,cols,hw-1.5,hw,q.y,q.y+1.1,zc-1,zc+1,DK,0);
  if(i%3===2)cps.push({x:0,y:q.y,z:zc,mesh:gate(q.y,zc,w,5,0x3fd0ff)});
 });
 const f=plat(16,3,0,10),fz=f.zf-9;gate(f.y,fz,10,8,0xffa040);
 box(g,null,-.3,.3,f.y,f.y+40,fz-.2,fz+.2,std({color:0xffa040,emissive:0xffa040,emissiveIntensity:1.5}),0);
 const len=-z;
 for(let i=0;i<120;i++){const sd=i%2?1:-1,x=sd*(28+Math.random()*110),w=10+Math.random()*18,d=10+Math.random()*18,zc=40-Math.random()*(len+180),tp=y0-25+Math.random()*80;
  box(g,null,x-w/2,x+w/2,y0-220,tp,zc-d/2,zc+d/2,CT,0);
  if(i%10===0){const t=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,3.2,14),OR);t.position.set(x,tp+2.4,zc);const r=new THREE.Mesh(new THREE.ConeGeometry(2.5,1.3,14),DK);r.position.set(x,tp+4.6,zc);g.add(t,r)}}
 return{group:g,cols,cps,start:{x:0,y:y0,z:-3},fin:{z:fz,y:f.y},minY:minTop-35,length:-z};
}
