;(()=>{
"use strict";
const pack={"title": "sound/title.mp3", "map": "sound/map.mp3", "quiz": "sound/quiz.mp3", "win": "sound/win.mp3", "hokkaido": "sound/hokkaido.mp3", "tohoku": "sound/tohoku.mp3", "kanto": "sound/kanto.mp3", "chubu": "sound/chubu.mp3", "kinki": "sound/kinki.mp3", "chugoku": "sound/chugoku.mp3", "shikoku": "sound/shikoku.mp3", "kyushu": "sound/kyushu.mp3", "okinawa": "sound/okinawa.mp3", "roll": "sound/roll.wav", "step": "sound/step.wav", "cash": "sound/cash.wav", "bad": "sound/bad.wav", "tap": "sound/tap.wav", "good": "sound/good.wav"}, musicCache=new Map(), saved={};
let ctx,music,effects,playing,track,wanted='',bg=.57,se=.72,serial=0,loading=false;
function audio(){
  if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try{ctx=new Audio({latencyHint:'interactive'});}catch(e){return false;}
    music=ctx.createGain();effects=ctx.createGain();
    music.connect(ctx.destination);effects.connect(ctx.destination);
    music.gain.value=bg*.68;effects.gain.value=se*.8;
  }
  if(ctx.state!=='running' && !document.hidden)ctx.resume().catch(()=>{});
  return true;
}
function buffer(key){
  if(!musicCache.has(key)){
    const job=fetch(pack[key]).then(response=>{
      if(!response.ok)throw new Error('BGM '+response.status);
      return response.arrayBuffer();
    }).then(data=>new Promise((ok,err)=>ctx.decodeAudioData(data,ok,err)));
    musicCache.set(key,job);
    if(musicCache.size>10)musicCache.delete(musicCache.keys().next().value);
  }
  return musicCache.get(key);
}
function fadeout(){
  if(!playing)return;
  let {src,v,t,offset}=playing,now=ctx.currentTime;
  saved[track]=(now-t+offset)%src.buffer.duration;
  v.gain.cancelScheduledValues(now);
  v.gain.setTargetAtTime(0,now,.07);
  src.stop(now+.45);playing=null;track='';
}
function start(){
  if(!ctx||loading||!wanted||bg===0||wanted===track)return;
  const key=wanted,token=++serial;loading=true;
  buffer(key).then(buf=>{
    if(token!==serial)return;
    loading=false;fadeout();
    const src=ctx.createBufferSource(),v=ctx.createGain(),t=ctx.currentTime;
    const offset=(key==='win'||key==='title')?0:(saved[key]||0);
    src.buffer=buf;src.loop=true;src.connect(v);v.connect(music);
    v.gain.value=0;v.gain.setTargetAtTime(1,t,.06);
    src.start(t,offset);playing={src,v,t,offset};track=key;
  }).catch(()=>{musicCache.delete(key);if(token===serial)loading=false;});
}
function play(k='map'){
  const key=Object.prototype.hasOwnProperty.call(pack,k)?k:'map';
  if(wanted!==key){serial++;loading=false;wanted=key;}
  if(audio())start();
}
function stop(){
  wanted='';serial++;loading=false;
  fadeout();
}
function volume(b,s){
  const clamp=n=>Math.max(0,Math.min(1,n));
  if(Number.isFinite(b))bg=clamp(b);
  if(Number.isFinite(s))se=clamp(s);
  if(!ctx)return;
  music.gain.setTargetAtTime(bg*.68,ctx.currentTime,.035);
  effects.gain.setTargetAtTime(se*.8,ctx.currentTime,.015);
  if(bg===0){serial++;loading=false;fadeout();}
  else start();
}
let last=-1;
function fx(key){
  if(!se||document.hidden||!audio())return;
  if(!Object.prototype.hasOwnProperty.call(pack,key))key='tap';
  if(key==='step'){if(ctx.currentTime-last<.075)return;last=ctx.currentTime;}
  buffer(key).then(buf=>{
     const s=ctx.createBufferSource(),v=ctx.createGain();
     v.gain.value=key==='step'?.41:key==='tap'?.57:.9;
     if(key==='step')s.playbackRate.value=1+.045*Math.sin(ctx.currentTime*13);
     s.buffer=buf;s.connect(v);v.connect(effects);s.start();
  }).catch(()=>musicCache.delete(key));
}
function unlock(){
 if(!audio())return;
 let source=ctx.createBufferSource();source.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
 source.connect(ctx.destination);source.start();start();
}
for(const event of ['pointerdown','touchend','keydown','click'])document.addEventListener(event,()=>{if(ctx?.state!=='running')unlock()},{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{
 if(!ctx)return;
 if(document.hidden)ctx.suspend().catch(()=>{});
 else if(wanted)unlock();
});
window.Music={play,fx,volume,stop};
})();
