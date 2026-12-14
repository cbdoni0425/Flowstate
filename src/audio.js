export class Sfx{
 constructor(){this.v=.7}
 init(){if(this.c){if(this.c.state==='suspended')this.c.resume();return}
  const c=this.c=new (window.AudioContext||window.webkitAudioContext)(),n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.b=b;this.m=c.createGain();this.m.connect(c.destination);this.setVol(this.v);
  const lp=(ty,f,g)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=ty;fl.frequency.value=f;const gn=c.createGain();gn.gain.value=g;s.connect(fl);fl.connect(gn);gn.connect(this.m);s.start();return gn};
  this.w=lp('lowpass',900,0);this.s=lp('highpass',1800,0);lp('lowpass',260,.12)}
 setVol(v){this.v=v;if(this.m)this.m.gain.value=v}
 wind(x){if(this.w)this.w.gain.value=x*.5}
 slide(o){if(this.s)this.s.gain.value=o?.12:0}
 play(t,x=8){const c=this.c;if(!c)return;
  const P={step:['lowpass',700+x*40,.18,.07],jump:['bandpass',600,.15,.16],land:['lowpass',350,.22,Math.min(.5,x*.03)],wall:['bandpass',1400,.07,.12]}[t];if(!P)return;
  const s=c.createBufferSource();s.buffer=this.b;const fl=c.createBiquadFilter();fl.type=P[0];fl.frequency.value=P[1];const g=c.createGain();
  g.gain.setValueAtTime(P[3],c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+P[2]);s.connect(fl);fl.connect(g);g.connect(this.m);s.start(0,Math.random());s.stop(c.currentTime+P[2])}
 ui(){this.init();const c=this.c,o=c.createOscillator(),g=c.createGain();o.frequency.value=660;g.gain.setValueAtTime(.08,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.12);o.connect(g);g.connect(this.m);o.start();o.stop(c.currentTime+.12)}
}
