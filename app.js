"use strict";
const $ = id => document.getElementById(id);
const names = ["E","B","G","D","A","E"];
const midi = [64,59,55,50,45,40];
const shapes = {Em:[0,0,0,2,2,0],Am:[0,1,2,2,0,-1],C:[0,1,0,2,3,-1],G:[3,0,0,0,2,3],D:[2,3,2,0,-1,-1]};
const pitchNames = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
let audio, master, device, lastHid = new Map(), lastPointer = null, selectedFret = 0;
const strings = [];
function initNeck() {
  $("notes").innerHTML = names.map(n=>"<span>"+n+"</span>").join("");
  for(let f=1;f<=12;f++){
    const line=document.createElement("div"); line.className="fret-line";
    line.style.left=(f/12*100-0.25)+"%"; $("neck").append(line);
    if([3,5,7,9,12].includes(f)){
      for(const top of f===12?["35%","65%"]:["50%"]){
        const dot=document.createElement("div");dot.className="inlay";
        dot.style.left=((f-.5)/12*100)+"%";dot.style.top=top;$("neck").append(dot);
      }
    }
  }
  for(let i=0;i<6;i++){
    const s=document.createElement("button");s.className="string";
    s.style.top=((i+.5)/6*100)+"%";s.style.setProperty("--thickness",(1+i*.55)+"px");
    s.setAttribute("aria-label","Струна "+names[i]);
    s.addEventListener("pointerdown",e=>{
      const r=$("neck").getBoundingClientRect();
      pluck(i,Math.min(11,Math.floor((e.clientX-r.left)/r.width*12))+1);
    });
    s.addEventListener("click",e=>{if(e.detail===0)pluck(i,selectedFret)});
    $("neck").append(s); strings.push(s);
  }
  $("frets").innerHTML=Array.from({length:12},(_,i)=>"<span>"+(i+1)+"</span>").join("");
}
async function ensureAudio(){
  if(!audio){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context) throw new Error("Web Audio недоступен");
    audio=new Context();master=audio.createGain();
    master.gain.value=Number($("volume").value)/100*.55;
    const limiter=audio.createDynamicsCompressor();master.connect(limiter);limiter.connect(audio.destination);
  }
  if(audio.state==="suspended") await audio.resume();
}
function pluck(i,fret){
  const chord=$("chord").value;
  if(shapes[chord]) fret=shapes[chord][i];
  if(fret<0)return;
  ensureAudio().then(()=>{
    const freq=440*Math.pow(2,(midi[i]+fret-69)/12);
    const tone=$("tone").value, sr=audio.sampleRate;
    const period=Math.max(2,Math.round(sr/freq)), duration=tone==="soft"?1.5:2.5;
    const buf=audio.createBuffer(1,Math.floor(sr*duration),sr), out=buf.getChannelData(0);
    const ring=new Float32Array(period);
    for(let k=0;k<period;k++) ring[k]=(Math.random()*2-1)*(tone==="soft"?.5:1);
    const decay=tone==="clean"?.997:tone==="soft"?.987:.994;
    for(let k=0;k<out.length;k++){
      const p=k%period, v=ring[p];
      ring[p]=decay*(v+ring[(p+1)%period])*.5;out[k]=v;
    }
    const source=audio.createBufferSource(), gain=audio.createGain(), filter=audio.createBiquadFilter();
    source.buffer=buf;filter.type="lowpass";filter.frequency.value=tone==="soft"?1200:tone==="clean"?5000:3200;
    const t=audio.currentTime;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.8,t+.004);
    gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    source.connect(filter);filter.connect(gain);gain.connect(master);source.start();source.stop(t+duration);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
  }).catch(()=>{$("playing").textContent="Не удалось включить звук"});
  strings[i].classList.add("active");clearTimeout(strings[i].timer);
  strings[i].timer=setTimeout(()=>strings[i].classList.remove("active"),220);
  const n=midi[i]+fret;$("playing").textContent=pitchNames[n%12]+(Math.floor(n/12)-1)+" · струна "+(i+1);
}
function padPoint(x,y,previous){
  x=Math.max(0,Math.min(.999,x));y=Math.max(0,Math.min(.999,y));
  const s=Math.floor(y*6), f=Math.floor(x*13);
  selectedFret=f;
  const c=$("cursor");c.style.display="block";c.style.left=x*100+"%";c.style.top=y*100+"%";
  if(!previous) pluck(s,f);
  else if(previous.s!==s){
    const step=s>previous.s?1:-1;
    for(let j=previous.s+step;step>0?j<=s:j>=s;j+=step) pluck(j,f);
  } else if(previous.f!==f && $("chord").value==="free") pluck(s,f);
  return {s,f};
}
const pad=$("pad");let pointerId=null;
function pointerPoint(e){
  const r=pad.getBoundingClientRect();
  lastPointer=padPoint((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,lastPointer);
}
pad.addEventListener("pointerdown",e=>{
  if(pointerId!==null)return;pointerId=e.pointerId;pad.setPointerCapture(e.pointerId);
  lastPointer=null;pointerPoint(e);
});
pad.addEventListener("pointermove",e=>{if(e.pointerId===pointerId)pointerPoint(e)});
function endPointer(e){if(e.pointerId===pointerId){pointerId=null;lastPointer=null;$("cursor").style.display="none"}}
pad.addEventListener("pointerup",endPointer);pad.addEventListener("pointercancel",endPointer);pad.addEventListener("lostpointercapture",endPointer);
document.addEventListener("keydown",e=>{
  if(e.target.matches("input,select,button,textarea")||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const keys=["a","s","d","f","g","h"],i=keys.indexOf(e.key.toLowerCase());
  if(i>=0){e.preventDefault();pluck(5-i,selectedFret)}
  else if(/^[0-9]$/.test(e.key)){selectedFret=Number(e.key);$("playing").textContent="Лад "+selectedFret}
});
$("volume").addEventListener("input",()=>{
  $("volValue").textContent=$("volume").value+"%";
  if(master)master.gain.setTargetAtTime(Number($("volume").value)/100*.55,audio.currentTime,.02);
});
function status(connected,label){
  $("status").classList.toggle("connected",connected);
  $("status").innerHTML="<b></b>"+(connected?"Контроллер подключён":"Контроллер отключён");
  $("connect").textContent=connected?"Отключить":"Подключить DualSense ↗";
  if(label)$("playing").textContent=label;
}
function onReport(e){
  // DualSense full input reports: common payload starts at 0 (USB) or 2 (Bluetooth).
  const start=e.reportId===1?0:e.reportId===0x31?2:-1;
  if(start<0||e.data.byteLength<start+40)return;
  const d=e.data, next=new Map();
  for(let k=0;k<2;k++){
    const p=start+32+k*4, contact=d.getUint8(p);
    if(contact&0x80)continue;
    const id=contact&0x7f, a=d.getUint8(p+1), b=d.getUint8(p+2), c=d.getUint8(p+3);
    const x=(a|((b&15)<<8))/1920, y=((b>>4)|(c<<4))/1080;
    next.set(id,padPoint(x,y,lastHid.get(id)));
  }
  lastHid=next;
  if(!next.size && pointerId===null)$("cursor").style.display="none";
}
async function disconnect(){
  const old=device;device=null;lastHid.clear();
  if(old){old.removeEventListener("inputreport",onReport);if(old.opened)await old.close().catch(()=>{});}
  $("cursor").style.display="none";status(false,"Готово к игре");
}
$("connect").addEventListener("click",async()=>{
  if(device){await disconnect();return}
  if(!navigator.hid){$("playing").textContent="WebHID недоступен. Откройте сайт в Chrome или Edge через localhost или HTTPS.";return}
  try{
    await ensureAudio();
    const found=await navigator.hid.requestDevice({filters:[{vendorId:0x054c,productId:0x0ce6},{vendorId:0x054c,productId:0x0df2}]});
    if(!found.length)return;
    const chosen=found[0];if(!chosen.opened)await chosen.open();
    device=chosen;device.addEventListener("inputreport",onReport);status(true,"Проведите пальцем по тачпаду");
  }catch(err){$("playing").textContent="Не удалось подключить контроллер: "+err.message}
});
if(navigator.hid)navigator.hid.addEventListener("disconnect",e=>{if(e.device===device)disconnect()});
initNeck();
