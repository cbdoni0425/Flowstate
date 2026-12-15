//v3
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const SD=new THREE.Vector3(-70,50,-90).normalize();
const FXS={uniforms:{tDiffuse:{value:null},k:{value:0},t:{value:0}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform float k,t;varying vec2 v;
void main(){vec2 d=v-.5;vec3 c=vec3(0.);float ab=.01*k;
for(int i=0;i<8;i++){float s=1.-.07*k*float(i)/7.;c+=vec3(texture2D(tDiffuse,.5+d*s*(1.+ab)).r,texture2D(tDiffuse,.5+d*s).g,texture2D(tDiffuse,.5+d*s*(1.-ab)).b);}
c/=8.;c*=1.-.55*smoothstep(.35,1.,length(d)*(1.+.25*k));
c+=(fract(sin(dot(v+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.02;gl_FragColor=vec4(c,1.);}`};
function glow(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,'#fff');r.addColorStop(.15,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
export function initFX(R,scene,cam,sun,hemi){
 try{scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture}catch(e){console.warn("env off",e)}
 let comp=null,bloom={},fp={uniforms:{k:{value:0},t:{value:0}}};
 try{comp=new EffectComposer(R);bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.6,.55,.9);fp=new ShaderPass(FXS);comp.addPass(new RenderPass(scene,cam));comp.addPass(bloom);comp.addPass(fp);comp.addPass(new OutputPass())}catch(e){console.warn("post fx off",e);comp=null}
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));sp.scale.setScalar(110);scene.add(sp);
 const N=350,P=new Float32Array(N*3).map(()=>(Math.random()-.5)*40),dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(P,3));
 const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0xffe6c0,size:.1,transparent:true,opacity:.45,depthWrite:false,fog:false}));dust.frustumCulled=false;scene.add(dust);
 return{
  theme(t){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,512);
   t.sky.forEach(a=>gr.addColorStop(...a));g.fillStyle=gr;g.fillRect(0,0,1024,512);
   for(let i=0;i<t.stars;i++){g.fillStyle=`rgba(255,255,255,${.3+Math.random()*.7})`;g.fillRect(Math.random()*1024,Math.random()*240,1.5,1.5)}
   const s=new THREE.CanvasTexture(c);s.mapping=THREE.EquirectangularReflectionMapping;s.colorSpace=THREE.SRGBColorSpace;scene.background=s;
   scene.fog=new THREE.Fog(t.fog,40,t.fd||320);sun.color.setHex(t.sun);sun.intensity=t.si;hemi.color.setHex(t.h[0]);hemi.groundColor.setHex(t.h[1]);hemi.intensity=t.h[2];sp.material.color.setHex(t.sun);bloom.strength=t.bl},
  render(dt,v,on){const c=cam.position;
   for(let i=0;i<N;i++)for(let a=0;a<3;a++){const j=i*3+a,q=a===0?c.x:a===1?c.y:c.z,d=P[j]-q;P[j]=q+d-Math.round(d/40)*40}
   dg.attributes.position.needsUpdate=true;sp.position.copy(c).addScaledVector(SD,450);
   fp.uniforms.k.value=Math.min(1,Math.max(0,(v-8)/8));fp.uniforms.t.value=(fp.uniforms.t.value+dt)%50;if(on&&comp){try{comp.render();return}catch(e){console.warn('post fx failed',e);comp=null}}R.render(scene,cam)},
  resize(w,h){if(comp)comp.setSize(w,h)}}
}
