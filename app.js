(()=>{var ve=1.3333333333333333,ge=25,de=306,$={ink:"#2A0F0D",cream:"#F2E8DA",cream2:"#F8F1E7",red:"#8E2A2C",dark:"#1A0807",light:"#F6EADB",btnOnRed:"#F8EDE3"};function A(o,e=0,t=1){return o<e?e:o>t?t:o}function S(o,e,t){return o+(e-o)*t}function C(o,e,t){return t===e?o>=t?1:0:A((o-e)/(t-e),0,1)}function D(o){let e=A(o,0,1);return e*e*(3-2*e)}function q(o){let t=1-A(o,0,1);return 1-t*t*t}function ne(o){let e=A(o,0,1);return e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2}function Re(o,e){return o<=820||e>o&&o<=1100}function ue(o,e){let t=Re(o,e),r=Math.min(o/1440,e/900),n=t?64:Math.round(74*r),i=t?e:Math.round(e*.65),l=e+i,s=t?{hy:Math.round(Math.max(84,e*.115)),cb:Math.round(e*.095),db:Math.round(e*.045),chb:Math.round(e*.03),cy:Math.round(e*.5-24)}:{hy:Math.round(e*.165),cb:Math.round(53*r+e*.02),db:Math.round(42*r),chb:Math.round(26*r+e*.02),cy:Math.round(e*.165+160*r-24*r)},c=t?{...s}:{hy:Math.round(i*.2+n*.2),cb:Math.round(i*.085),cy:Math.round(i*.2+n*.2+136*r),db:Math.round(i*.045),chb:Math.round(i*.045)};return{W:o,H:e,isMobile:t,u:r,NAVH:n,H2:i,MAXA:l,spacerHeight:l+e,secMain:s,sec2:c}}var Pe={ax:.5,ay:.47,aw:.75},Be={ax:.49,ay:.52,aw:.88};function fe(o,e){let t=o.tw/e.aw,r=t*ve,n=o.cx-e.ax*t,i=o.cy-e.ay*r;return{x:n,y:i,w:t,h:r}}function De(o,e,t){return t?{cx:.5*o,cy:.47*e,tw:Math.min(.78*o,.34*e)}:{cx:.4*o,cy:.53*e,tw:Math.min(.39*o,.65*e)}}function Oe(o,e,t){return t?{cx:.5*o,cy:.55*e,tw:Math.min(.96*o,.5*e)}:{cx:.37*o,cy:.585*e,tw:Math.min(.6*o,.99*e)}}function ye(o,e,t,r){let n=De(o,e,t),i=Oe(o,e,t),l=fe(n,Pe),s=fe(i,Be),c=ne(C(r,.2,.58)),h=S(l.w,s.w,c);return{frame:{x:S(l.x,s.x,c),y:S(l.y,s.y,c),w:h,h:h*ve},barTarget:n}}function Ee(o,e,t,r){return o>2.08&&o<4.4&&t>0?Math.max(0,(e-r)/t):0}function we(o,e,t,r,n,i,l){let s=o.tw*1.05,c=o.tw*.13,h=o.cx-s/2+o.tw*.04,p=o.cy+o.tw*.36,T=A(1-Math.abs(r+t/2-.55*e)/(.6*e),0,1),E=(1-C(i,.2,.45))*(l?1:0)*S(1,.25,n)*S(1,.8,T);return{left:h,top:p,width:s,height:c,opacity:E}}function xe(o,e,t,r,n,i,l=!1){let s=e-o,c=e+t-o,h=ne(C(n,0,.38)),p=-o,T=o<e,E=s,g=s<e&&s>-t,f=c+h*e,M=c<e&&h<1,R=-e+h*e,P=h>0,w=C(i,0,.15),U=1-D(w),ae=-(w*w)*e*.3,pe=U>.001,O=C(i,.09,.2),I=D(O),L=(1-q(O))*e*.06,u=O>0,m=D(C(i,.92,1)),x=1-m,H=m,V=l?1:C(o,e*.14,e*.62),F=l?1:C(o,e*.22,e*.7),X=S(.12,1,D(V)),j=(1-q(V))*28,z=S(.12,1,D(F)),J=(1-q(F))*22,_=e+t,N=t+e*.18,Y=l?1:C(o,N,_-e*.06),G=l?1:C(o,N+e*.08,_),K=S(.12,1,D(Y)),Z=(1-q(Y))*28,a=S(.12,1,D(G)),b=(1-q(G))*22,v=h*e>r*.5,k=v?$.dark:c<r?$.cream2:$.cream,ee=v?$.light:$.ink;return{top2:s,top3:c,c:h,p1Y:p,p1Vis:T,p2Y:E,p2Vis:g,p3Y:f,p3Vis:M,p4Y:R,p4Vis:P,g4Opacity:U,g4Y:ae,g4Vis:pe,g5Opacity:I,g5Y:L,g5Vis:u,h5aOpacity:x,h5bOpacity:H,s2HeadOp:X,s2HeadY:j,s2CopyOp:z,s2CopyY:J,s3HeadOp:K,s3HeadY:Z,s3CopyOp:a,s3CopyY:b,navDark:v,navBg:k,navColor:ee}}var re=class{constructor(e,t=!1){this.state=3;this.Q1=0;this.Q2=0;this.P3=0;this.P4=0;this.introStarted=!1;this.introDone=!1;this.introT=0;this.introCT=0;this.anim=null;this.lastStep=-1/0;this.atBottom=!1;this.atBottomSince=0;this.pending=null;this.pendingTimer=null;this.targetScrollAfterExit=null;this.targetPhaseBAfterScroll=null;this.lastWheelEvt=-1/0;this.wheelHistory=[];this.wheelArmed=!0;this.cb=e,this.reducedMotion=t,t&&this.completeIntroImmediately()}completeIntroImmediately(){this.introStarted=!0,this.introDone=!0,this.introT=2.1,this.introCT=2.04,this.cb.startLenis()}startIntro(){if(!(this.introStarted||this.introDone)){if(this.reducedMotion){this.completeIntroImmediately();return}this.introStarted=!0,this.introT=0,this.introCT=0}}getClipTime(){return this.P4>0?this.P4<.62?S(7.6,9.85,C(this.P4,.2,.6)):S(9.85,11.8,C(this.P4,.63,.9)):this.P3>0?S(5.9,7.6,C(this.P3,.38,1)):this.Q2>0?S(4.4,5.9,this.Q2):this.Q1>0?S(2.04,4.4,this.Q1):this.introCT}getAnimTimeLeftMs(){return this.anim?Math.max(0,(this.anim.dur-this.anim.elapsed)*1e3):0}isScrollLocked(){return!this.introDone||this.state>3||this.anim!==null||this.P3>0||this.P4>0}update(e,t,r,n,i,l,s){let c=Math.min(Math.max(e,0),.1);if(this.introStarted&&!this.introDone){this.introT+=c;let p=C(this.introT,.35,2.1);this.introCT=S(0,2.04,ne(p)*.25+p*.75),this.introT>=2.1&&(this.introDone=!0,this.introCT=2.04,this.cb.startLenis())}if(this.introDone){let p=i-r,T=i+l-r,E=p<.5*i,g=T<.45*i;if(this.reducedMotion)E&&this.Q2<=0?this.Q1=1:!E&&this.Q2<=0&&(this.Q1=0),g&&this.Q1>=1?this.Q2=1:!g&&this.P3<=0&&(this.Q2=0);else{let f=g?1.35:1;E&&this.Q1<1&&this.Q2<=0&&(this.Q1+=c*f/1.9),!E&&this.Q2<=0&&this.Q1>0&&(this.Q1-=c/(1.9*.6)),g&&this.Q1>=1&&this.Q2<1&&(this.Q2+=c/1),!g&&this.Q2>0&&this.P3<=0&&(this.Q2-=c/(1*.6))}this.Q1=A(this.Q1,0,1),this.Q2=A(this.Q2,0,1)}if(this.anim){this.anim.elapsed+=c;let p=this.anim.dur<=0?1:A(this.anim.elapsed/this.anim.dur,0,1),T=S(this.anim.from,this.anim.to,p);if(this.anim.prop==="P3"?this.P3=T:this.P4=T,p>=1){let E=this.anim;if(this.anim=null,E.unlockLenisOnDone&&(this.cb.startLenis(),this.targetScrollAfterExit)){let g=this.targetScrollAfterExit;this.targetScrollAfterExit=null,this.cb.scrollTo(g.y,g.duration)}E.onComplete?.()}}if(!this.anim&&r>=s-3&&Math.abs(n)<1.2){if(this.atBottom||(this.atBottom=!0,this.atBottomSince=t),this.targetPhaseBAfterScroll&&this.state===3&&this.Q2>=1){let p=this.targetPhaseBAfterScroll;this.targetPhaseBAfterScroll=null,this.stepToPhaseB(p,t)}}else this.atBottom=!1,this.atBottomSince=0}clearPendingTimer(){this.pendingTimer!==null&&(this.cb.clearTimer(this.pendingTimer),this.pendingTimer=null)}queuePending(e,t){this.pending=e,this.clearPendingTimer();let r=Math.max(t,120);this.pendingTimer=this.cb.scheduleTimer(r,()=>{this.pendingTimer=null;let n=this.pending;this.pending=null,n!==null&&this.step(n,performance.now())})}canStepForwardFrom3(e){return this.introDone&&this.Q2>=1&&this.atBottom&&e-this.atBottomSince>250}stepToPhaseB(e,t){this.clearPendingTimer(),this.pending=null,this.state=4,this.lastStep=t,this.cb.stopLenis();let r=this.reducedMotion?.5:1.75;this.anim={prop:"P3",from:this.P3,to:1,dur:r*Math.abs(1-this.P3),elapsed:0,unlockLenisOnDone:!1,onComplete:e===5?()=>{this.state=5,this.lastStep=performance.now();let n=this.reducedMotion?.5:3.2;this.anim={prop:"P4",from:this.P4,to:1,dur:n*Math.abs(1-this.P4),elapsed:0,unlockLenisOnDone:!1}}:void 0}}step(e,t){if(!this.introDone||(this.targetScrollAfterExit=null,this.targetPhaseBAfterScroll=null,this.state===3&&e<0)||this.state===5&&e>0)return!1;let r=Math.max(this.lastStep+1100-t,this.getAnimTimeLeftMs());if(this.state===3){if(e<0||!this.atBottom)return!1;if(r>0||!this.canStepForwardFrom3(t)){let i=Math.max(0,260-(t-this.atBottomSince)),l=this.Q1<1?(1-this.Q1)*1900/1.35:0,s=this.Q2<1?(1-this.Q2)*1e3:0;return this.queuePending(1,Math.max(r,i,l+s,120)),!1}this.clearPendingTimer(),this.pending=null,this.state=4,this.lastStep=t,this.cb.stopLenis();let n=this.reducedMotion?.5:1.75;return this.anim={prop:"P3",from:this.P3,to:1,dur:n*Math.abs(1-this.P3),elapsed:0,unlockLenisOnDone:!1},!0}if(r>0)return this.queuePending(e,r),!1;if(this.clearPendingTimer(),this.pending=null,this.lastStep=t,this.state===4&&e>0){this.state=5,this.cb.stopLenis();let n=this.reducedMotion?.5:3.2;return this.anim={prop:"P4",from:this.P4,to:1,dur:n*Math.abs(1-this.P4),elapsed:0,unlockLenisOnDone:!1},!0}if(this.state===4&&e<0){this.state=3,this.cb.stopLenis();let n=this.reducedMotion?.5:1.75*.7;return this.anim={prop:"P3",from:this.P3,to:0,dur:n*Math.abs(0-this.P3),elapsed:0,unlockLenisOnDone:!0},!0}if(this.state===5&&e<0){this.state=4,this.cb.stopLenis();let n=this.reducedMotion?.5:3.2*.7;return this.anim={prop:"P4",from:this.P4,to:0,dur:n*Math.abs(0-this.P4),elapsed:0,unlockLenisOnDone:!1},!0}return!1}handleWheel(e,t,r,n,i){let l=this.isScrollLocked(),s=Math.abs(t)>=Math.abs(e)?t:e;r===1?s*=33:r===2&&(s*=n);let c=i-this.lastWheelEvt;this.lastWheelEvt=i;let h=Math.abs(s);if(h<1)return{preventDefault:l,stepped:!1};c>180&&(this.wheelHistory=[],this.wheelArmed=!0);let p=this.wheelHistory.slice(-4),T=p.length>0?p.reduce((R,P)=>R+P,0)/p.length:0,E=this.wheelHistory.length>0?this.wheelHistory[this.wheelHistory.length-1]:0;this.wheelHistory.push(h),this.wheelHistory.length>8&&this.wheelHistory.shift(),E>0&&h<E*.97&&(this.wheelArmed=!0);let g=this.wheelArmed&&(p.length===0||h>T*1.35+2);g&&(this.wheelArmed=!1);let f=this.wheelHistory.length>=2&&h>=T*.98&&h>=8&&i-this.lastStep>=1100,M=!1;return this.state===3&&!this.anim?s>0&&(g||f)&&this.atBottom&&(M=this.step(1,i)):(this.state>3||this.anim)&&(g||f)&&(M=this.step(s>0?1:-1,i)),{preventDefault:l,stepped:M}}handleDiscreteGesture(e,t){return this.introDone?this.state>3||this.anim?this.step(e,t):e>0&&this.atBottom?this.step(1,t):!1:!1}nextSection(e,t,r,n,i,l){if(!this.introDone)return;if(this.state===5&&!this.anim){this.jumpToSection(1,e,t,n,i,l);return}if(this.state>3||this.anim){this.step(1,l);return}let s=i?t:t-Math.round(.28*t),c=Math.min(s,t-r)-4;if(e<c){this.cb.scrollTo(s,1.3);return}if(e<n-4){this.cb.scrollTo(n,1.1);return}this.step(1,l)}prevSection(e,t,r,n,i){if(!this.introDone)return;if(this.state>3||this.anim){this.step(-1,i);return}let l=n?t:t-Math.round(.28*t);if(e>l+20){this.cb.scrollTo(l,1.1);return}e>4&&this.cb.scrollTo(0,1.2)}jumpToSection(e,t,r,n,i,l){if(!this.introDone)return;this.clearPendingTimer(),this.pending=null,this.targetScrollAfterExit=null,this.targetPhaseBAfterScroll=null;let s=i?r:r-Math.round(.28*r);if(e===1||e===2||e===3){let c=e===1?0:e===2?s:n;if(this.state===3&&!this.anim&&this.P3<=0&&this.P4<=0){this.cb.scrollTo(c,1.2);return}if(this.targetScrollAfterExit={y:c,duration:1.2},this.cb.stopLenis(),this.lastStep=l,this.P4>0){this.state=4;let h=this.reducedMotion?.35:3.2*.55;this.anim={prop:"P4",from:this.P4,to:0,dur:h*this.P4,elapsed:0,unlockLenisOnDone:!1,onComplete:()=>{this.state=3;let p=this.reducedMotion?.35:1.75*.55;this.anim={prop:"P3",from:this.P3,to:0,dur:p*this.P3,elapsed:0,unlockLenisOnDone:!0}}}}else{this.state=3;let h=this.reducedMotion?.35:1.75*.6;this.anim={prop:"P3",from:this.P3,to:0,dur:h*this.P3,elapsed:0,unlockLenisOnDone:!0}}return}if(this.state===3&&!this.anim){t<n-3||this.Q2<1?(this.targetPhaseBAfterScroll=e,this.cb.scrollTo(n,1)):this.stepToPhaseB(e,l);return}e===4&&this.state===5?this.step(-1,l):e===5&&this.state===4&&this.step(1,l)}};var me="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261210_171916_9f530c06-4809-4ecf-9052-1e9b716f0c8e.mp4",Te="https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261210_171720_a6fb38d4-4bf8-4a45-b2ae-01b97577a138.png&w=810&q=85";function Le(){let o=new URL("./vendor/mp4box.all.min.js",document.baseURI).href,t=`
'use strict';
try {
  importScripts(${JSON.stringify(o)});
} catch (_e) {
  importScripts(${JSON.stringify("https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js")});
}

const CLIP_URL = ${JSON.stringify(me)};
const FPS = 25;
const OUT_W = 810;
const OUT_H = 1080;
const POOL_SIZE = 4;

async function run() {
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    self.postMessage({ err: 'WebCodecs or OffscreenCanvas unsupported' });
    return;
  }

  const res = await fetch(CLIP_URL, { mode: 'cors' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = await res.arrayBuffer();
  buf.fileStart = 0;

  const mp4 = MP4Box.createFile();
  let track = null;
  let description = null;
  const allSamples = [];

  await new Promise((resolve, reject) => {
    mp4.onError = (e) => reject(new Error(String(e)));
    mp4.onReady = (info) => {
      try {
        track = info.videoTracks && info.videoTracks[0];
        if (!track) throw new Error('No video track found');

        const trak = mp4.getTrackById(track.id);
        const entry = trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd && trak.mdia.minf.stbl.stsd.entries[0];
        const box = entry && (entry.avcC || entry.hvcC || entry.vpcC || entry.av1C);
        if (!box) throw new Error('Missing avcC box');

        const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        box.write(stream);
        description = new Uint8Array(stream.buffer, 8, stream.position - 8);

        mp4.setExtractionOptions(track.id, null, { nbSamples: 100000 });
        mp4.start();
      } catch (err) {
        reject(err);
      }
    };
    mp4.onSamples = (_id, _user, samples) => {
      for (let i = 0; i < samples.length; i++) {
        allSamples.push(samples[i]);
      }
    };
    mp4.appendBuffer(buf);
    mp4.flush();
    resolve();
  });

  if (!track || !description || allSamples.length === 0) {
    throw new Error('Demux produced no video samples');
  }

  // Pool of OffscreenCanvas encoders so JPEG encoding runs concurrently across browser threads
  const freeCanvases = [];
  for (let p = 0; p < POOL_SIZE; p++) {
    const c = new OffscreenCanvas(OUT_W, OUT_H);
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('2D OffscreenCanvas unavailable');
    freeCanvases.push({ c, ctx });
  }

  const encodeQueue = [];
  let activeEncodes = 0;
  let encodeError = null;
  let drainResolvers = [];

  function notifyDrained() {
    if (activeEncodes === 0 && encodeQueue.length === 0) {
      const list = drainResolvers;
      drainResolvers = [];
      for (let i = 0; i < list.length; i++) list[i]();
    }
  }

  function pumpEncodes() {
    while (freeCanvases.length > 0 && encodeQueue.length > 0 && !encodeError) {
      const slot = freeCanvases.pop();
      const item = encodeQueue.shift();
      activeEncodes++;
      try {
        slot.ctx.drawImage(item.frame, 0, 0, OUT_W, OUT_H);
      } catch (err) {
        encodeError = err;
        try { item.frame.close(); } catch (_) {}
        freeCanvases.push(slot);
        activeEncodes--;
        notifyDrained();
        return;
      }
      item.frame.close();

      slot.c.convertToBlob({ type: 'image/jpeg', quality: 0.9 }).then(
        (blob) => {
          self.postMessage({ i: item.i, blob });
          freeCanvases.push(slot);
          activeEncodes--;
          pumpEncodes();
          notifyDrained();
        },
        (err) => {
          encodeError = err;
          freeCanvases.push(slot);
          activeEncodes--;
          while (encodeQueue.length > 0) {
            const leftover = encodeQueue.shift();
            try { leftover.frame.close(); } catch (_) {}
          }
          notifyDrained();
        }
      );
    }
  }

  let decodeError = null;
  const decoder = new VideoDecoder({
    output(frame) {
      const i = Math.round((frame.timestamp / 1e6) * FPS);
      encodeQueue.push({ i, frame });
      pumpEncodes();
    },
    error(err) {
      decodeError = err;
    },
  });

  const config = {
    codec: track.codec,
    codedWidth: track.video ? track.video.width : track.track_width,
    codedHeight: track.video ? track.video.height : track.track_height,
    description,
  };

  decoder.configure(config);

  for (let idx = 0; idx < allSamples.length; idx++) {
    if (decodeError) throw decodeError;
    if (encodeError) throw encodeError;

    // Backpressure so VideoFrame pool stays bounded while feeding all 4 parallel encoders
    while (decoder.decodeQueueSize >= 16 || encodeQueue.length >= 16) {
      await new Promise((r) => setTimeout(r, 1));
      if (decodeError) throw decodeError;
      if (encodeError) throw encodeError;
    }

    const s = allSamples[idx];
    decoder.decode(
      new EncodedVideoChunk({
        type: s.is_sync ? 'key' : 'delta',
        timestamp: Math.round((s.cts * 1e6) / s.timescale),
        duration: Math.round((s.duration * 1e6) / s.timescale),
        data: s.data,
      })
    );
  }

  await decoder.flush();
  if (decodeError) throw decodeError;
  decoder.close();

  if (activeEncodes > 0 || encodeQueue.length > 0) {
    await new Promise((resolve) => {
      drainResolvers.push(resolve);
    });
  }
  if (encodeError) throw encodeError;

  self.postMessage({ done: true });
}

run().catch((err) => {
  self.postMessage({ err: err && err.message ? err.message : String(err) });
});
`,r=new Blob([t],{type:"application/javascript"}),n=URL.createObjectURL(r),i=new Worker(n);return setTimeout(()=>URL.revokeObjectURL(n),5e3),i}var Ie=`#version 300 es
in vec2 aPos;
uniform vec4 uRect;
uniform vec2 uRes;
uniform float uExt;
out vec2 vUv;
void main() {
  float uvY = mix(-uExt, 1.0, aPos.y);
  float px = uRect.x + aPos.x * uRect.z;
  float py = uRect.y + uvY * uRect.w;
  vec2 ndc = vec2((px / uRes.x) * 2.0 - 1.0, 1.0 - (py / uRes.y) * 2.0);
  vUv = vec2(aPos.x, uvY);
  gl_Position = vec4(ndc, 0.0, 1.0);
}`,He=`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uA, uB; uniform float uMix, uExt, uDark;
vec4 key(vec3 c){ float d=c.g-max(c.r,c.b); float a=1.-smoothstep(.07,.24,d);
  c.g=min(c.g,(c.r*.62+c.b*.38)*1.02); return vec4(c,a); }
void main(){
  vec2 uv=vec2(vUv.x, max(vUv.y,0.));
  vec4 k=mix(key(texture(uA,uv).rgb), key(texture(uB,uv).rgb), uMix);
  float edge=smoothstep(0.,.012,vUv.x)*smoothstep(1.,.988,vUv.x)*smoothstep(1.,.95,vUv.y)
             *(uExt>0. ? 1. : smoothstep(0.,.04,vUv.y));
  vec3 c=k.rgb*vec3(1.05,.96,.92);
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.12);
  c*=mix(1.,.9,uDark);
  float al=k.a*edge;
  o=vec4(c*al,al);
}`,Fe=64,oe=class{constructor(e,t={}){this.gl=null;this.prog=null;this.texA=null;this.texB=null;this.locRect=null;this.locRes=null;this.locMix=null;this.locExt=null;this.locDark=null;this.stillImg=null;this.stillReady=!1;this.fallbackVideo=null;this.fallbackReady=!1;this.lastFallbackSeek=-1;this.frames=new Array(de).fill(null);this.maxFrameIdx=de-1;this.bitmapCache=new Map;this.decoding=new Set;this.lastGood=null;this.uploadedA=null;this.uploadedB=null;this.lastDrawKey="";this.dirty=!0;this.decodedCount=0;this.workerDone=!1;this.workerError=null;this.worker=null;this.canvas=e,this.events=t,this.initGL(),this.loadStill(),this.startWorker()}compileShader(e,t,r){let n=e.createShader(t);if(!n)throw new Error("Failed to create shader");if(e.shaderSource(n,r),e.compileShader(n),!e.getShaderParameter(n,e.COMPILE_STATUS)){let i=e.getShaderInfoLog(n)||"Shader compile error";throw e.deleteShader(n),new Error(i)}return n}createTexture(e){let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGB,1,1,0,e.RGB,e.UNSIGNED_BYTE,new Uint8Array([0,177,64])),t}initGL(){let e=this.canvas.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1,preserveDrawingBuffer:!0});if(!e)return;this.gl=e;let t=this.compileShader(e,e.VERTEX_SHADER,Ie),r=this.compileShader(e,e.FRAGMENT_SHADER,He),n=e.createProgram();if(e.attachShader(n,t),e.attachShader(n,r),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(n)||"Program link error");e.deleteShader(t),e.deleteShader(r),this.prog=n;let i=e.createVertexArray();e.bindVertexArray(i);let l=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,l),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW);let s=e.getAttribLocation(n,"aPos");e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0),e.useProgram(n),e.uniform1i(e.getUniformLocation(n,"uA"),0),e.uniform1i(e.getUniformLocation(n,"uB"),1),this.locRect=e.getUniformLocation(n,"uRect"),this.locRes=e.getUniformLocation(n,"uRes"),this.locMix=e.getUniformLocation(n,"uMix"),this.locExt=e.getUniformLocation(n,"uExt"),this.locDark=e.getUniformLocation(n,"uDark"),this.texA=this.createTexture(e),this.texB=this.createTexture(e),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0)}loadStill(){let e=new Image;e.crossOrigin="anonymous",e.onload=()=>{this.stillImg=e,this.stillReady=!0,this.lastGood||(this.lastGood=e),this.dirty=!0},e.src=Te}startWorker(){try{let e=Le();this.worker=e,e.onmessage=t=>{let r=t.data;if(r)if(typeof r.i=="number"&&r.blob instanceof Blob){let n=r.i;n>=0&&(this.frames[n]||this.decodedCount++,this.frames[n]=r.blob,n>this.maxFrameIdx&&(this.maxFrameIdx=n),n===0&&this.requestBitmap(n),this.dirty=!0,this.events.onDecodedProgress?.(this.decodedCount))}else r.done?(this.workerDone=!0,this.events.onWorkerDone?.()):r.err&&(this.workerError=String(r.err),this.events.onWorkerError?.(this.workerError),this.initVideoFallback())},e.onerror=t=>{this.workerError=t.message||"Worker error",this.events.onWorkerError?.(this.workerError),this.initVideoFallback()}}catch(e){this.workerError=e instanceof Error?e.message:String(e),this.events.onWorkerError?.(this.workerError),this.initVideoFallback()}}initVideoFallback(){if(this.fallbackVideo)return;let e=document.createElement("video");e.crossOrigin="anonymous",e.muted=!0,e.playsInline=!0,e.preload="auto",e.addEventListener("loadeddata",()=>{this.fallbackReady=!0,this.dirty=!0,this.decodedCount<56&&(this.decodedCount=56,this.events.onDecodedProgress?.(this.decodedCount))}),e.addEventListener("seeked",()=>{this.dirty=!0}),e.src=me,e.load(),this.fallbackVideo=e}resize(e,t){let r=Math.min(window.devicePixelRatio||1,2),n=Math.max(1,Math.round(e*r)),i=Math.max(1,Math.round(t*r));(this.canvas.width!==n||this.canvas.height!==i)&&(this.canvas.width=n,this.canvas.height=i),this.gl&&this.gl.viewport(0,0,n,i),this.dirty=!0}evictIfNeeded(e,t){for(;this.bitmapCache.size>=Fe;){let r=!1;for(let[n,i]of this.bitmapCache)if(!(i===e||i===t||i===this.uploadedA||i===this.uploadedB||i===this.lastGood)){this.bitmapCache.delete(n);try{i.close()}catch{}r=!0;break}if(!r)break}}getCachedBitmap(e){let t=this.bitmapCache.get(e);return t?(this.bitmapCache.delete(e),this.bitmapCache.set(e,t),t):null}requestBitmap(e){if(e<0||e>this.maxFrameIdx||this.bitmapCache.has(e)||this.decoding.has(e))return;let t=this.frames[e];t&&(this.decoding.add(e),createImageBitmap(t).then(r=>{this.decoding.delete(e),this.evictIfNeeded(null,null),this.bitmapCache.set(e,r),this.dirty=!0}).catch(()=>{this.decoding.delete(e)}))}uploadTexture(e,t,r,n){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,n)}draw(e,t,r,n,i,l){let s=this.gl;if(!s||!this.prog||!this.texA||!this.texB)return;if(this.fallbackVideo&&this.fallbackReady){let w=A(e,0,12.2);!this.fallbackVideo.seeking&&Math.abs(w-this.lastFallbackSeek)>.025&&(this.lastFallbackSeek=w,this.fallbackVideo.currentTime=w),this.uploadTexture(s,0,this.texA,this.fallbackVideo),this.uploadTexture(s,1,this.texB,this.fallbackVideo),this.uploadedA=this.fallbackVideo,this.uploadedB=this.fallbackVideo,s.useProgram(this.prog),s.clear(s.COLOR_BUFFER_BIT),s.uniform4f(this.locRect,t.x,t.y,t.w,t.h),s.uniform2f(this.locRes,r,n),s.uniform1f(this.locMix,0),s.uniform1f(this.locExt,i),s.uniform1f(this.locDark,l),s.drawArrays(s.TRIANGLE_STRIP,0,4);return}let c=A(e*ge,0,this.maxFrameIdx),h=Math.floor(c),p=Math.min(h+1,this.maxFrameIdx),T=c-h;this.requestBitmap(h),this.requestBitmap(p);for(let w=h+2;w<=h+14;w++)this.requestBitmap(w);for(let w=h-1;w>=h-3;w--)this.requestBitmap(w);let E=this.getCachedBitmap(h),g=this.getCachedBitmap(p),f=E,M=g,R=T;if(f?this.lastGood=f:this.lastGood?f=this.lastGood:this.stillReady&&this.stillImg&&(f=this.stillImg),!f)return;M||(M=f,R=0);let P=`${h}|${p}|${R.toFixed(4)}|${t.x.toFixed(2)}|${t.y.toFixed(2)}|${t.w.toFixed(2)}|${i.toFixed(4)}|${l.toFixed(4)}|${r}|${n}`;!this.dirty&&P===this.lastDrawKey&&f===this.uploadedA&&M===this.uploadedB||(this.dirty=!1,this.lastDrawKey=P,f!==this.uploadedA&&(this.uploadTexture(s,0,this.texA,f),this.uploadedA=f),M!==this.uploadedB&&(this.uploadTexture(s,1,this.texB,M),this.uploadedB=M),s.useProgram(this.prog),s.clear(s.COLOR_BUFFER_BIT),s.uniform4f(this.locRect,t.x,t.y,t.w,t.h),s.uniform2f(this.locRes,r,n),s.uniform1f(this.locMix,R),s.uniform1f(this.locExt,i),s.uniform1f(this.locDark,l),s.drawArrays(s.TRIANGLE_STRIP,0,4))}destroy(){this.worker&&(this.worker.terminate(),this.worker=null);for(let e of this.bitmapCache.values())try{e.close()}catch{}this.bitmapCache.clear()}};var Se={1:{num:"01 / 05",eyebrow:"THE SHELL",title:"Break the Ordinary",body:"Hand-cast in small batches from 42% single-origin milk couverture, tempered to a crisp snap and moulded thin enough to yield cleanly at the first bite.",notes:[{label:"Couverture",value:"42% Ecuadorian Milk"},{label:"Temper",value:"30.5 \xB0C hand-tabled"},{label:"Weight",value:"120 g (8 squares)"}]},2:{num:"02 / 05",eyebrow:"THE FILLING",title:"Red at Heart",body:"Ten whole Morello cherries macerated for six weeks in Black Forest kirschwasser, folded into a dark cherry reduction that stays glossy and fluid inside the shell.",notes:[{label:"Fruit",value:"10 whole Morello cherries"},{label:"Spirit",value:"Schwarzwald Kirsch (42% ABV)"},{label:"Maceration",value:"6 weeks in oak cellar"}]},3:{num:"03 / 05",eyebrow:"THE LAYER",title:"Curls Within",body:"Delicate hand-shaved curls of 70% dark chocolate rest directly above the cherries, buffering the syrup and adding a bitter cocoa crunch before the seal.",notes:[{label:"Shavings",value:"70% Madagascan Dark"},{label:"Texture",value:"Ribbon-shaved, crisp"},{label:"Balance",value:"Roasted cacao & tart fruit"}]},4:{num:"04 / 05",eyebrow:"THE SEAL",title:"Sealed in Chocolate",body:"A warm lid of pure milk chocolate closes across all eight squares, locking in the volatile kirsch aromatics until the bar is broken open at the table.",notes:[{label:"Seal",value:"Hermetic couverture cap"},{label:"Shelf life",value:"4 weeks chilled (14\u201316 \xB0C)"},{label:"Serving",value:"Rest 15 min before snapping"}]},5:{num:"05 / 05",eyebrow:"THE POUR & SNAP",title:"Cherry Inside",body:"Serve on chilled slate and snap across the centre seam. The kirsch syrup releases immediately alongside whole cherries and scattered dark curls.",notes:[{label:"Pairing",value:"Espresso, aged tawny, or neat kirsch"},{label:"Price",value:"\xA314 per 120 g bar"},{label:"Dispatch",value:"Next-day insulated packaging"}]}},_e=[{q:"Allergens & kirsch content",a:"Contains milk and soy lecithin. Crafted in a kitchen that handles tree nuts. Each 120 g bar contains 2.4% ABV from genuine Black Forest kirsch."},{q:"How is it shipped?",a:"Every bar travels in insulated wool-lined sleeves with chilled gel packs for next-day delivery across the UK and EU."},{q:"Gift wrapping & tasting notes",a:"All orders include our cream linen box, wax-sealed tasting card, and optional handwritten gift note at no extra cost."},{q:"Visit the Morello House Cellar",a:"Our tasting room is open Wednesday to Sunday, 11:00\u201319:00, with guided cherry maceration tastings on the hour."}],ie=class{constructor(e){this.openState=!1;this.bagCount=0;this.chatLog=[{role:"house",text:"Welcome to Morello House. Ask about our kirsch cherries, chilled dispatch, or cellar tastings."}];this.cb=e,this.root=document.getElementById("drawer-root"),this.panel=this.root.querySelector(".drawer-panel"),this.bodyEl=this.root.querySelector(".drawer-body"),this.titleEl=this.root.querySelector(".drawer-title"),this.eyebrowEl=this.root.querySelector(".drawer-eyebrow"),this.bagBadge=document.getElementById("bag-badge");let t=this.root.querySelector(".drawer-backdrop"),r=this.root.querySelector(".drawer-close");t.addEventListener("click",()=>this.close()),r.addEventListener("click",()=>this.close()),window.addEventListener("keydown",n=>{n.key==="Escape"&&this.openState&&(n.preventDefault(),this.close())})}isOpen(){return this.openState}setTheme(e){this.panel.classList.toggle("is-dark",e)}updateBadge(){this.bagBadge&&(this.bagCount>0?(this.bagBadge.textContent=String(this.bagCount),this.bagBadge.hidden=!1):this.bagBadge.hidden=!0)}openChapter(e){let t=Se[e]||Se[1];this.eyebrowEl.textContent=`${t.num} \xB7 ${t.eyebrow}`,this.titleEl.textContent=t.title,this.bodyEl.innerHTML="";let r=document.createElement("p");r.className="drawer-copy",r.textContent=t.body,this.bodyEl.appendChild(r);let n=document.createElement("dl");n.className="drawer-specs";for(let s of t.notes){let c=document.createElement("div");c.className="drawer-spec-row";let h=document.createElement("dt");h.textContent=s.label;let p=document.createElement("dd");p.textContent=s.value,c.append(h,p),n.appendChild(c)}this.bodyEl.appendChild(n);let i=document.createElement("div");i.className="drawer-actions";let l=document.createElement("button");l.type="button",l.className="drawer-cta",l.textContent="ADD SIGNATURE BAR TO BAG \u2014 \xA314",l.addEventListener("click",()=>{this.bagCount+=1,this.updateBadge(),this.openBag()}),i.appendChild(l),this.bodyEl.appendChild(i),this.show()}openBag(){this.eyebrowEl.textContent="CELLAR SELECTION",this.titleEl.textContent="Your Bag",this.renderBag(),this.show()}renderBag(){if(this.bodyEl.innerHTML="",this.bagCount===0){let g=document.createElement("p");g.className="drawer-copy",g.textContent="Your bag is currently empty. Add our signature Kirsch Cherry Milk Chocolate Bar, hand-filled and sealed in small batches.",this.bodyEl.appendChild(g);let f=document.createElement("button");f.type="button",f.className="drawer-cta",f.textContent="ADD SIGNATURE BAR \u2014 \xA314",f.addEventListener("click",()=>{this.bagCount=1,this.updateBadge(),this.renderBag()}),this.bodyEl.appendChild(f);return}let e=document.createElement("div");e.className="bag-item";let t=document.createElement("div"),r=document.createElement("div");r.className="bag-item-title",r.textContent="Morello Cherry & Kirsch Bar";let n=document.createElement("div");n.className="bag-item-meta",n.textContent="120 g \xB7 42% Milk & 70% Dark Curls \xB7 \xA314",t.append(r,n);let i=document.createElement("div");i.className="bag-qty";let l=document.createElement("button");l.type="button",l.setAttribute("aria-label","Decrease quantity"),l.textContent="\u2212",l.addEventListener("click",()=>{this.bagCount=Math.max(0,this.bagCount-1),this.updateBadge(),this.renderBag()});let s=document.createElement("span");s.textContent=String(this.bagCount);let c=document.createElement("button");c.type="button",c.setAttribute("aria-label","Increase quantity"),c.textContent="+",c.addEventListener("click",()=>{this.bagCount+=1,this.updateBadge(),this.renderBag()}),i.append(l,s,c),e.append(t,i),this.bodyEl.appendChild(e);let h=document.createElement("div");h.className="bag-total";let p=document.createElement("span");p.textContent="Subtotal (insulated dispatch included)";let T=document.createElement("strong");T.textContent=`\xA3${this.bagCount*14}`,h.append(p,T),this.bodyEl.appendChild(h);let E=document.createElement("p");E.className="drawer-note",E.textContent="Presented in our cream linen sleeve with chilled dispatch.",this.bodyEl.appendChild(E)}openChat(){this.eyebrowEl.textContent="ATELIER CONCIERGE",this.titleEl.textContent="Morello House",this.renderChat(),this.show()}renderChat(){this.bodyEl.innerHTML="";let e=document.createElement("div");e.className="chat-thread";for(let r of this.chatLog){let n=document.createElement("div");n.className=`chat-msg ${r.role}`,n.textContent=r.text,e.appendChild(n)}this.bodyEl.appendChild(e);let t=document.createElement("div");t.className="chat-prompts";for(let r of _e){let n=document.createElement("button");n.type="button",n.className="chat-prompt-btn",n.textContent=r.q,n.addEventListener("click",()=>{this.chatLog.push({role:"user",text:r.q}),this.chatLog.push({role:"house",text:r.a}),this.renderChat()}),t.appendChild(n)}this.bodyEl.appendChild(t)}openMenu(){this.eyebrowEl.textContent="MORELLO HOUSE",this.titleEl.textContent="Menu",this.bodyEl.innerHTML="";let e=document.createElement("div");e.className="menu-list";let t=[["Shop",()=>this.openChapter(1)],["Cellar",()=>this.openChapter(2)],["Inside",()=>{this.close(),this.cb.onJumpSection(5)}],["Story",()=>{this.close(),this.cb.onJumpSection(2)}],["Home",()=>{this.close(),this.cb.onJumpSection(1)}],["Gifts",()=>this.openChapter(4)],["Visit",()=>this.openChat()]];for(let[l,s]of t){let c=document.createElement("a");c.href="./",c.className="menu-link",c.textContent=l,c.addEventListener("click",h=>{h.preventDefault(),s()}),e.appendChild(c)}this.bodyEl.appendChild(e);let r=document.createElement("div");r.className="menu-subhead",r.textContent="STORY CHAPTERS",this.bodyEl.appendChild(r);let n=document.createElement("div");n.className="menu-chapters";let i=[[1,"01 \xB7 Break the Ordinary"],[2,"02 \xB7 Red at Heart"],[3,"03 \xB7 Curls Within"],[4,"04 \xB7 Sealed in Chocolate"],[5,"05 \xB7 Cherry Inside"]];for(let[l,s]of i){let c=document.createElement("button");c.type="button",c.className="menu-chapter-btn",c.textContent=s,c.addEventListener("click",()=>{this.close(),this.cb.onJumpSection(l)}),n.appendChild(c)}this.bodyEl.appendChild(n),this.show()}openSearch(){this.eyebrowEl.textContent="EXPLORE THE STORY",this.titleEl.textContent="Chapters",this.bodyEl.innerHTML="";let e=document.createElement("div");e.className="menu-chapters";let t=[[1,"01 \xB7 Break the Ordinary \u2014 Hollow 42% Shell"],[2,"02 \xB7 Red at Heart \u2014 Kirsch Morello Cherries"],[3,"03 \xB7 Curls Within \u2014 70% Dark Shavings"],[4,"04 \xB7 Sealed in Chocolate \u2014 Tempered Lid"],[5,"05 \xB7 Cherry Inside \u2014 Slate Snap & Tasting"]];for(let[r,n]of t){let i=document.createElement("button");i.type="button",i.className="menu-chapter-btn",i.textContent=n,i.addEventListener("click",()=>{this.close(),this.cb.onJumpSection(r)}),e.appendChild(i)}this.bodyEl.appendChild(e),this.show()}show(){this.openState=!0,this.root.hidden=!1,this.root.setAttribute("aria-hidden","false"),requestAnimationFrame(()=>{this.root.classList.add("is-open")})}close(){this.openState&&(this.openState=!1,this.root.classList.remove("is-open"),this.root.setAttribute("aria-hidden","true"),window.setTimeout(()=>{this.openState||(this.root.hidden=!0)},280))}};function y(o){let e=document.getElementById(o);if(!e)throw new Error(`Missing #${o}`);return e}function se(o,e){o.style.setProperty("--hy",`${e.hy}px`),o.style.setProperty("--cb",`${e.cb}px`),o.style.setProperty("--db",`${e.db}px`),o.style.setProperty("--chb",`${e.chb}px`),o.style.setProperty("--cy",`${e.cy}px`)}function B(o,e,t){t?(o.style.visibility="visible",o.style.transform=`translate3d(0, ${e}px, 0)`):o.style.visibility="hidden"}function Ue(){let o=y("spacer"),e=y("bg1"),t=y("bg2"),r=y("bg3"),n=y("bg4"),i=y("t1"),l=y("t2"),s=y("t3"),c=y("t4"),h=y("h2"),p=y("c2"),T=y("h3"),E=y("c3"),g=y("g4"),f=y("g5"),M=y("h5a"),R=y("h5b"),P=y("chev4"),w=y("shadow"),U=y("nav"),ae=y("gl"),O=new URLSearchParams(window.location.search).get("autostart")==="1",I=window.matchMedia("(prefers-reduced-motion: reduce)").matches;"scrollRestoration"in history&&(history.scrollRestoration="manual"),window.scrollTo(0,0);let L=window.Lenis?new window.Lenis({duration:1.25,easing:a=>Math.min(1,1.001-Math.pow(2,-10*a)),smoothWheel:!0,wheelMultiplier:1,autoRaf:!1}):{get scroll(){return window.scrollY},velocity:0,raf:()=>{},stop:()=>{document.documentElement.classList.add("lenis-stopped")},start:()=>{document.documentElement.classList.remove("lenis-stopped")},scrollTo:a=>{window.scrollTo({top:a,behavior:"smooth"})},resize:()=>{}};L.stop();let u=new re({stopLenis:()=>L.stop(),startLenis:()=>L.start(),scrollTo:(a,b)=>{L.scrollTo(a,{duration:b})},scheduleTimer:(a,b)=>window.setTimeout(b,a),clearTimer:a=>window.clearTimeout(a)},I);O&&!I&&u.completeIntroImmediately();let m=ue(window.innerWidth,window.innerHeight),x=new ie({onJumpSection:a=>{u.jumpToSection(a,L.scroll,m.H,m.MAXA,m.isMobile,performance.now())}});document.querySelectorAll("#nav a[data-nav]").forEach(a=>{a.addEventListener("click",b=>{b.preventDefault();let v=a.dataset.nav,k=performance.now();v==="home"?(x.close(),u.jumpToSection(1,L.scroll,m.H,m.MAXA,m.isMobile,k)):v==="story"?(x.close(),u.jumpToSection(2,L.scroll,m.H,m.MAXA,m.isMobile,k)):v==="inside"?(x.close(),u.jumpToSection(5,L.scroll,m.H,m.MAXA,m.isMobile,k)):v==="shop"?x.openChapter(1):v==="cellar"?x.openChapter(2):v==="gifts"?x.openChapter(4):v==="visit"&&x.openChat()})}),document.querySelectorAll('a[href="#"]').forEach(a=>{a.addEventListener("click",b=>{b.preventDefault();let v=Number(a.dataset.chapter||1);x.openChapter(v)})}),document.querySelectorAll(".chat").forEach(a=>{a.addEventListener("click",()=>x.openChat())}),y("bag-btn").addEventListener("click",()=>x.openBag()),y("search-btn").addEventListener("click",()=>x.openSearch()),y("burger-btn").addEventListener("click",()=>x.openMenu()),document.querySelectorAll(".dash-btn").forEach(a=>{a.addEventListener("click",()=>{let b=Number(a.dataset.sec||1);u.jumpToSection(b,L.scroll,m.H,m.MAXA,m.isMobile,performance.now())})});let H=new oe(ae,{onDecodedProgress:a=>{a>=56&&!u.introStarted&&!u.introDone&&u.startIntro()}}),V=Array.from(i.querySelectorAll(".reveal")),F=!1;function X(){if(!F){F=!0;for(let a of V)a.style.opacity="1",a.style.transform="none"}}if(I||O)X();else{let a=!1,b=()=>{a||F||(a=!0,V.forEach((v,k)=>{typeof v.animate=="function"?v.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}],{duration:1e3,delay:120+k*70,easing:"cubic-bezier(.2,.7,.2,1)",fill:"forwards"}):(v.style.opacity="1",v.style.transform="none")}))};document.fonts&&document.fonts.ready?document.fonts.ready.then(b,b):b(),window.setTimeout(X,2500)}window.setTimeout(()=>{!u.introStarted&&!u.introDone&&(H.decodedCount>=10?u.startIntro():u.completeIntroImmediately())},12e3),window.setTimeout(()=>{!u.introStarted&&!u.introDone?u.startIntro():u.introDone||u.completeIntroImmediately()},2e4);function j(){let a=window.innerWidth,b=window.innerHeight;m=ue(a,b),document.documentElement.classList.toggle("mob",m.isMobile),document.documentElement.style.setProperty("--u",`${m.u}px`),o.style.height=`${m.spacerHeight}px`,e.style.height=`${b}px`,i.style.height=`${b}px`,t.style.height=`${m.H2}px`,l.style.height=`${m.H2}px`,r.style.height=`${b}px`,s.style.height=`${b}px`,n.style.height=`${b}px`,c.style.height=`${b}px`,se(i,m.secMain),se(l,m.sec2),se(s,m.secMain),se(c,m.secMain),H.resize(a,b),L.resize()}j(),window.addEventListener("resize",j),document.querySelectorAll(".chev").forEach(a=>{a.addEventListener("click",()=>{u.nextSection(L.scroll,m.H,m.NAVH,m.MAXA,m.isMobile,performance.now())})}),window.addEventListener("wheel",a=>{if(x.isOpen())return;u.handleWheel(a.deltaX,a.deltaY,a.deltaMode,window.innerHeight,performance.now()).preventDefault&&a.preventDefault()},{passive:!1});let z=0,J=0,_=!1;window.addEventListener("touchstart",a=>{x.isOpen()||a.touches.length!==1||(z=a.touches[0].clientX,J=a.touches[0].clientY,_=!0)},{passive:!0}),window.addEventListener("touchmove",a=>{x.isOpen()||u.isScrollLocked()&&a.preventDefault()},{passive:!1}),window.addEventListener("touchend",a=>{if(x.isOpen()||!_||a.changedTouches.length===0)return;_=!1;let b=z-a.changedTouches[0].clientX,v=J-a.changedTouches[0].clientY;Math.abs(v)>40&&Math.abs(v)>Math.abs(b)&&u.handleDiscreteGesture(v>0?1:-1,performance.now())},{passive:!0}),window.addEventListener("keydown",a=>{if(x.isOpen())return;let b=a.key==="ArrowDown"||a.key==="PageDown"||a.code==="Space"||a.key===" ",v=a.key==="ArrowUp"||a.key==="PageUp";if(!b&&!v||(a.preventDefault(),!u.introDone))return;let k=performance.now();if(b){if(u.state===5&&!u.anim)return;u.nextSection(L.scroll,m.H,m.NAVH,m.MAXA,m.isMobile,k)}else u.prevSection(L.scroll,m.H,m.MAXA,m.isMobile,k)});let N=performance.now(),Y="",G="",K=!1;function Z(a){L.raf(a);let b=Math.min(Math.max((a-N)/1e3,0),.1);N=a;let v=L.scroll,k=L.velocity,{W:ee,H:W,H2:le,NAVH:be,MAXA:Ce,isMobile:Me}=m;u.update(b,a,v,k,W,le,Ce);let d=xe(v,W,le,be,u.P3,u.P4,I);B(e,d.p1Y,d.p1Vis),B(i,d.p1Y,d.p1Vis),B(t,d.p2Y,d.p2Vis),B(l,d.p2Y,d.p2Vis),B(r,d.p3Y,d.p3Vis),B(s,d.p3Y,d.p3Vis),B(n,d.p4Y,d.p4Vis),B(c,d.p4Y,d.p4Vis),d.p2Vis&&(h.style.opacity=String(d.s2HeadOp),h.style.transform=`translate3d(0, ${d.s2HeadY}px, 0)`,p.style.opacity=String(d.s2CopyOp),p.style.transform=`translate3d(0, ${d.s2CopyY}px, 0)`),d.p3Vis&&(T.style.opacity=String(d.s3HeadOp),T.style.transform=`translate3d(0, ${d.s3HeadY}px, 0)`,E.style.opacity=String(d.s3CopyOp),E.style.transform=`translate3d(0, ${d.s3CopyY}px, 0)`),d.p4Vis&&(g.style.visibility=d.g4Vis?"visible":"hidden",g.style.opacity=String(d.g4Opacity),g.style.transform=`translate3d(0, ${d.g4Y}px, 0)`,f.style.visibility=d.g5Vis?"visible":"hidden",f.style.opacity=String(d.g5Opacity),f.style.transform=`translate3d(0, ${d.g5Y}px, 0)`,M.style.opacity=String(d.h5aOpacity),R.style.opacity=String(d.h5bOpacity));let te=u.state===5&&u.P4>.85;te!==K&&(K=te,P.classList.toggle("is-top",te),P.setAttribute("aria-label",te?"Back to top":"Next section")),d.navBg!==Y&&(U.style.background=d.navBg,Y=d.navBg,x.setTheme(d.navDark)),d.navColor!==G&&(U.style.color=d.navColor,G=d.navColor);let ce=u.getClipTime(),{frame:he,barTarget:ke}=ye(ee,W,Me,u.P4),Ae=Ee(ce,he.y,he.h,be),Q=we(ke,W,le,d.top2,d.c,u.P4,u.introStarted);w.style.left=`${Q.left}px`,w.style.top=`${Q.top}px`,w.style.width=`${Q.width}px`,w.style.height=`${Q.height}px`,w.style.opacity=String(Q.opacity),H.draw(ce,he,ee,W,Ae,d.c),document.body.dataset.state=String(u.state),document.body.dataset.introDone=u.introDone?"1":"0",document.body.dataset.ct=ce.toFixed(2),document.body.dataset.decoded=String(H.decodedCount),requestAnimationFrame(Z)}requestAnimationFrame(Z)}Ue();})();
