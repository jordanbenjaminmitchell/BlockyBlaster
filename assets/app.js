'use strict';
const screenEl=$('screen'),defaults={music:.16,sound:.42,voice:1,voiceOn:true,auto:false,near:true,undo:true,hints:true,symbols:false,motion:true,flash:true,fx:1,vibe:true,theme:0,track:-1,rate:9,hiContrast:false,leftHand:false};
let data=JSON.parse(localStorage.orbit||'null')||{high:[['0',0],['0',0],['0',0],['0',0]],found:[],history:[],awards:[],mastery:[0,0,0,0,0,0],cardHits:{},pref:{}};while((data.high||[]).length<4)data.high.push(['0',0]);
if(!Array.isArray(data.mastery)||data.mastery.length<6)data.mastery=[0,0,0,0,0,0].map((v,i)=>data.mastery?.[i]||0);
if(!data.cardHits)data.cardHits={};if(!Array.isArray(data.pinned))data.pinned=[];
let pref=Object.assign({},defaults,data.pref),
 run=data.run,g=run?.g,view='',prevView='',undoState=null,action='',speech=0,talking=false,ac,step=0,nextBeat=0,last=0,toastTimer,bossExpanded=false,setTab='audio';
function save(){data.pref=pref;if(run)run.g=g;data.run=run;localStorage.orbit=JSON.stringify(data)}
function notify(t){$('toast').hidden=false;$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2200)}
function voiceBtnHTML(cls='fixed icon-btn',withLabel=false){
 let on=pref.voiceOn!==false;
 return '<button class="'+cls+' voice-toggle'+(on?'':' muted')+'" aria-label="'+(on?'Mute voice':'Unmute voice')+'" onclick="toggleVoice()">'+(on?(withLabel?'🗣️ Voice':'🗣️'):(withLabel?'🔇 Muted':'🔇'))+'</button>';
}
function toggleVoice(){
 pref.voiceOn=pref.voiceOn===false;
 if(!pref.voiceOn)cancelVoice();
 save();
 for(let b of document.querySelectorAll('.voice-toggle')){
  let withLabel=b.dataset.lbl=='1'||b.textContent.length>2;
  b.textContent=pref.voiceOn?(withLabel?'🗣️ Voice':'🗣️'):(withLabel?'🔇 Muted':'🔇');
  b.classList.toggle('muted',!pref.voiceOn);
  b.setAttribute('aria-label',pref.voiceOn?'Mute voice':'Unmute voice');
 }
 if(view=='settings'&&setTab=='audio')settings(true);
 notify(pref.voiceOn?'🗣️ Voice on':'🔇 Voice muted');
}
function cancelVoice(){speech++;talking=false;if(window.Android)Android.stop();else window.speechSynthesis?.cancel()}
function speechDone(id,bad){if(id==speech){talking=false;last=performance.now();if(bad)notify('Check English voice data in Android settings')}}
function cleanSpeech(t){
 return String(t)
  .replace(/(\d+)x(\d+)/gi,'$1 by $2')
  .replace(/[×x](\d+(?:\.\d+)?)/gi,'times $1')
  .replace(/\+(\d+)/g,'plus $1')
  .replace(/\s*•\s*/g,', ')
  .replace(/[✦👑🔥❄🚀🛸💡↶⇋📦🔄🧹📖🎨✂️🧲✨⚡🌀🔒]/g,'');
}
function pickWebVoice(){
 if(!window.speechSynthesis)return null;
 let vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
 let score=v=>{let n=v.name.toLowerCase();return (v.lang=='en-US'?50:0)+(n.includes('natural')||n.includes('neural')?200:0)+(n.includes('google us')||n.includes('samantha')||n.includes('aria')||n.includes('jenny')?120:0)+(v.localService?20:0)};
 return vs.sort((a,b)=>score(b)-score(a))[0]||null;
}
function say(t){
 cancelVoice();if(pref.voiceOn===false||!pref.voice)return;let id=speech;talking=true;
 let spoken=cleanSpeech(t);
 if(window.Android)Android.speak(spoken,pref.voice,id);
 else if(window.speechSynthesis){
  let u=new SpeechSynthesisUtterance(spoken);
  let v=pickWebVoice();if(v)u.voice=v;
  u.volume=pref.voice;u.rate=1.04;u.pitch=1.03;
  u.onend=()=>speechDone(id);u.onerror=()=>speechDone(id,true);speechSynthesis.speak(u);
 }
 else speechDone(id,true);
 setTimeout(()=>{if(id==speech&&talking){cancelVoice();notify('Voice stopped')}},Math.max(16000,spoken.length*125))
}
function reading(c){return c.name+'. '+c.desc}
function speakCard(i){say(reading(cards[i]))}
function speakSpecial(i){say(names[i]+'. '+effects[i]+'.')}

const GLOSS_ORDER=names.map((n,i)=>({n,i,re:new RegExp('\\b('+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'s?)\\b','g')})).sort((a,b)=>b.n.length-a.n.length);
function richDesc(text){
 let found=[],html=text;
 for(let item of GLOSS_ORDER){
  if(item.re.test(html)){
   item.re.lastIndex=0;
   if(!found.includes(item.i))found.push(item.i);
   html=html.replace(item.re,'<b class="kw">$1</b>');
  }
 }
 let gloss=found.length?'<div class="gloss">'+found.slice(0,3).map(i=>'<span>'+icons[i]+' <b>'+names[i]+'</b>: '+effects[i]+'.</span>').join('')+'</div>':'';
 return '<p>'+html+'</p>'+gloss;
}

function audioOn(){if(!window.AudioContext)return;if(!ac)ac=new AudioContext();if(ac.state=='suspended')ac.resume()}
document.addEventListener('pointerdown',audioOn,true);

const TRACKS=[
 {name:'Orbit Prelude',style:'Cosmic Arp',bpm:122,kind:'arp',bars:[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76]]},
 {name:'Lagoon Drift',style:'Oceanic Chill',bpm:118,kind:'arp',bars:[[57,60,62,67,69],[55,59,62,67,71],[53,57,60,64,69],[57,60,64,67,72]]},
 {name:'Berry Synth',style:'Retro Synthwave',bpm:126,kind:'arp',bars:[[57,60,64,69,72],[53,57,60,65,69],[55,59,62,67,71],[52,56,59,64,68]]},
 {name:'Zero-G 808',style:'Festival Trap',bpm:140,kind:'festtrap',bars:[[53,56,60,65,68],[51,55,58,63,67],[49,53,56,61,65],[48,52,55,60,64]]},
 {name:'Nebula Wobble',style:'Hybrid Dubstep',bpm:145,kind:'wobble',bars:[[50,53,57,62,65],[50,53,58,62,67],[48,52,55,60,64],[49,52,57,61,64]]},
 {name:'Dark Matter Riddim',style:'Space Riddim',bpm:140,kind:'riddim',bars:[[45,48,52,57,60],[45,48,51,57,60],[46,50,53,58,62],[44,48,51,56,60]]},
 {name:'Starlight Future',style:'Future Bass Trap',bpm:150,kind:'future',bars:[[57,60,64,67,71],[53,57,60,64,69],[60,64,67,71,74],[55,59,62,67,71]]},
 {name:'Hyperdrive Phonk',style:'Cosmic Phonk Trap',bpm:132,kind:'phonk',bars:[[52,55,59,64,67],[52,55,60,64,67],[50,53,57,62,65],[51,54,59,63,66]]},
 {name:'Black Hole Tearout',style:'Tearout Dubstep',bpm:150,kind:'tearout',bars:[[43,44,46,50,55],[43,46,50,51,55],[44,48,51,56,60],[42,45,48,54,57]]},
 {name:'Comet Bounce',style:'Jersey Space Trap',bpm:142,kind:'jersey',bars:[[55,58,62,67,70],[51,55,58,63,67],[53,57,60,65,69],[50,54,57,62,66]]},
 {name:'Solar Flare Hardtrap',style:'Hard Trap',bpm:152,kind:'hardtrap',bars:[[48,51,55,60,63],[49,53,56,61,65],[46,50,53,58,62],[47,50,55,59,62]]},
 {name:'Lunar Chilltrap',style:'Wave / Chilltrap',bpm:124,kind:'chilltrap',bars:[[57,60,64,69,72],[53,57,60,65,69],[50,53,57,62,65],[52,55,59,64,67]]}
];
function curTrackIdx(){
 if(pref.track>=0&&pref.track<TRACKS.length)return pref.track;
 if(g&&run)return (hash((run.seed||'ORBIT')+'|trk|'+g.level)+g.level)%TRACKS.length;
 return pref.theme%TRACKS.length;
}
function curTrack(){return TRACKS[curTrackIdx()]||TRACKS[0]}
function curScale(){return curTrack().bars}
function m2f(m){return 440*2**((m-69)/12)}

let noiseBuf=null;
function getNoise(){
 if(noiseBuf||!ac)return noiseBuf;
 let len=Math.floor(ac.sampleRate*.25),buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 return noiseBuf=buf;
}
function tone(f,v,d,fall=1,kind='sine'){
 if(!ac||!v||document.hidden)return;let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;
 o.type=kind;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(Math.max(20,f*fall),t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(ac.destination);o.start();o.stop(t+d+.01)
}
function kick808(f,d,v,slide=1){
 if(!ac||!v||document.hidden)return;beatKick=1;let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;
 o.type='sine';o.frequency.setValueAtTime(Math.max(95,f*2.8),t);
 o.frequency.exponentialRampToValueAtTime(Math.max(32,f),t+.045);
 if(slide!=1)o.frequency.exponentialRampToValueAtTime(Math.max(28,f*slide),t+d);
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.007);a.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d+.02);
}
function snare(v,crisp=1800){
 if(!ac||!v||document.hidden)return;beatSnare=1;let t=ac.currentTime,buf=getNoise();
 if(buf){
  let n=ac.createBufferSource(),flt=ac.createBiquadFilter(),g1=ac.createGain();
  n.buffer=buf;flt.type='bandpass';flt.frequency.value=crisp;flt.Q.value=.9;
  g1.gain.setValueAtTime(v,t);g1.gain.exponentialRampToValueAtTime(.0001,t+.15);
  n.connect(flt);flt.connect(g1);g1.connect(ac.destination);n.start(t);n.stop(t+.16);
 }
 tone(185,v*.65,.09,.45,'triangle');
}
function hat(v,open=false){
 if(!ac||!v||document.hidden)return;let t=ac.currentTime,buf=getNoise();if(!buf)return;
 let n=ac.createBufferSource(),flt=ac.createBiquadFilter(),g1=ac.createGain(),d=open?.12:.038;
 n.buffer=buf;flt.type='highpass';flt.frequency.value=7200;
 g1.gain.setValueAtTime(v,t);g1.gain.exponentialRampToValueAtTime(.0001,t+d);
 n.connect(flt);flt.connect(g1);g1.connect(ac.destination);n.start(t);n.stop(t+d+.01);
}
function wobbleBass(f,d,v,rate=6,kind='sawtooth',q=7.5){
 if(!ac||!v||document.hidden)return;beatWobble=1;let t=ac.currentTime;
 let o=ac.createOscillator(),flt=ac.createBiquadFilter(),lfo=ac.createOscillator(),lg=ac.createGain(),a=ac.createGain();
 o.type=kind;o.frequency.value=f;
 flt.type='lowpass';flt.frequency.value=620;flt.Q.value=q;
 lfo.type='sine';lfo.frequency.value=rate;lg.gain.value=480;
 lfo.connect(lg);lg.connect(flt.frequency);
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(flt);flt.connect(a);a.connect(ac.destination);
 o.start(t);lfo.start(t);o.stop(t+d+.02);lfo.stop(t+d+.02);
}
function synthLead(f,d,v,kind='sawtooth',cutoff=2200,fall=1){
 if(!ac||!v||document.hidden)return;let t=ac.currentTime;
 let o=ac.createOscillator(),flt=ac.createBiquadFilter(),a=ac.createGain();
 o.type=kind;o.frequency.value=f;if(fall!=1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f*fall),t+d);
 flt.type='lowpass';flt.frequency.setValueAtTime(cutoff,t);flt.frequency.exponentialRampToValueAtTime(Math.max(260,cutoff*.35),t+d);
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(flt);flt.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d+.02);
}
function tallyPing(idx){
 if(!ac||!pref.sound||document.hidden)return;
 let semi=[0,2,4,7,9,12,14][idx%7];
 tone(523.25*2**(semi/12),.22*pref.sound,.16,1.03,'triangle');
}
function balatroDing(idx,isMult=false){
 if(!ac||!pref.sound||document.hidden)return;
 let pitch=Math.min(18,idx);
 let baseF=isMult?587.33:440;
 let f=baseF*2**(pitch/12);
 tone(f,.26*pref.sound,.13,isMult?1.04:1.01,isMult?'triangle':'sine');
 tone(f*2,.09*pref.sound,.08,1,'sine');
}
function balatroSlam(){
 if(!ac||!pref.sound||document.hidden)return;
 tone(523.25,.30*pref.sound,.26,1.01,'triangle');
 tone(659.25,.24*pref.sound,.28,1.01,'triangle');
 tone(783.99,.22*pref.sound,.32,1.02,'sine');
 tone(1046.5,.18*pref.sound,.34,1.01,'sine');
}
function music(){
 if(!ac||!pref.music||talking||document.hidden||ac.currentTime<nextBeat)return;
 let on=view=='play'&&g,frozen=on&&g.ice,fast=on&&g.mode==2&&g.clock<12,combo=on?g.combo:0;
 let tr=curTrack(),cur=step++,s16=cur%16,barIdx=(cur>>4)%4,bar=tr.bars[barIdx],mv=pref.music;
 let stepDur=60/(tr.bpm*4);
 if(tr.kind=='arp'){
  let note=bar[[0,1,2,3,4,2,3,4][cur%8]];if(cur%4==0)beatKick=.55;
  tone(m2f(note),mv*.24,frozen?.9:.42,1,frozen?'sine':'triangle');
  if(combo>=3&&!frozen&&cur%4==0)kick808(m2f(bar[0]-24),.28,mv*.28);
  if(combo>=5&&!frozen&&cur%2==1)tone(m2f(note+12),mv*.13,.2,1,'triangle');
  if(combo>=7&&!frozen&&cur%4==2)hat(mv*.12);
  nextBeat=ac.currentTime+(frozen?.26:fast?.095:on?.16-Math.min(.05,combo*.01):.185);
  return;
 }
 // EDM / Dubstep / Trap 16-step sequencer
 let root=m2f(bar[0]-12),sub=m2f(bar[0]-24);
 if(frozen){
  if(s16%4==0)synthLead(m2f(bar[s16/4%bar.length]+12),.6,mv*.16,'sine',1200);
  nextBeat=ac.currentTime+stepDur*1.9;return;
 }
 if(tr.kind=='festtrap'){
  if([0,6,10].includes(s16))kick808(sub,s16==10?.38:.28,mv*.42,s16==10?1.18:1);
  if(s16==8)snare(mv*.3,2100);
  if(s16%2==0||s16>=13||combo>=4)hat(mv*(s16>=13?.18:.12),s16==14);
  if([0,3,6,12].includes(s16))synthLead(m2f(bar[(s16+barIdx)%5]+12),.18,mv*.18,'sawtooth',2600);
 }else if(tr.kind=='wobble'){
  if(s16==0||s16==10)kick808(sub,.32,mv*.42);
  if(s16==8)snare(mv*.34,1600);
  if(s16%4==2||s16==15)hat(mv*.13,s16==14);
  if([0,4,10,12].includes(s16))wobbleBass(root,stepDur*3.6,mv*.30,s16==12?12:6,'sawtooth',8);
  if(combo>=3&&[2,6,14].includes(s16))tone(m2f(bar[4]+12),mv*.11,.09,.75,'sine');
 }else if(tr.kind=='riddim'){
  if(s16==0)kick808(sub,.26,mv*.42);
  if(s16==8)snare(mv*.32,2000);
  if(s16%4==0)wobbleBass(root,stepDur*2.6,mv*.32,4,'square',10);
  if(s16%4==2)hat(mv*.14,s16==10);
  if(s16==14)wobbleBass(m2f(bar[1]-12),stepDur*1.8,mv*.26,10,'square',9);
 }else if(tr.kind=='future'){
  if([0,7,10].includes(s16))kick808(sub,.30,mv*.36);
  if(s16==8)snare(mv*.26,2400);
  if(s16%2==0||s16==15)hat(mv*.10);
  if(s16==0||s16==6)bar.slice(0,3).forEach(n=>synthLead(m2f(n+12),stepDur*5.2,mv*.095,'sawtooth',2800));
  if(s16%2==1)tone(m2f(bar[(s16>>1)%5]+24),mv*.09,.12,1,'triangle');
 }else if(tr.kind=='phonk'){
  if([0,3,6,10].includes(s16))kick808(sub,.30,mv*.44,s16==10?.85:1);
  if(s16==8)snare(mv*.28,1900);
  if(s16%2==0||s16>=12)hat(mv*.13);
  if([0,2,4,7,10,12,14].includes(s16)){
   let cf=m2f(bar[[0,2,1,3,0,4,2][s16%7]]+12);
   synthLead(cf,.11,mv*.17,'square',1800);
   synthLead(cf*1.498,.08,mv*.09,'square',1600);
  }
 }else if(tr.kind=='tearout'){
  if([0,6,12,14].includes(s16))kick808(sub,.24,mv*.44);
  if(s16==8||s16==15)snare(mv*.36,1500);
  if(s16%4==0||s16==10)wobbleBass(root,stepDur*3.2,mv*.34,s16==10?16:8,'sawtooth',11);
  if(s16%2==1)hat(mv*.11);
  if(combo>=4&&s16==13)synthLead(m2f(bar[3]+12),.12,mv*.14,'sawtooth',3200,.6);
 }else if(tr.kind=='jersey'){
  if([0,3,6,9,12].includes(s16))kick808(sub,.22,mv*.40);
  if(s16==4||s16==12)snare(mv*.24,2500);
  if(s16%2==0)hat(mv*.10);
  if([0,2,6,8,11,14].includes(s16))tone(m2f(bar[s16%5]+12),mv*.16,.14,1.01,'triangle');
 }else if(tr.kind=='hardtrap'){
  if([0,4,10,14].includes(s16))kick808(sub,.28,mv*.44,s16==14?1.25:1);
  if(s16==8||(combo>=3&&s16>=12))snare(mv*(s16==8?.34:.16),2200);
  if(s16%2==0||s16==15)hat(mv*.13);
  if([0,3,6,8,11].includes(s16))synthLead(m2f(bar[s16%5]+12),.16,mv*.20,'sawtooth',3400,1.08);
 }else{ // chilltrap
  if([0,10].includes(s16))kick808(sub,.45,mv*.36,s16==10?1.12:1);
  if(s16==8)snare(mv*.20,2300);
  if(s16%2==0||s16==13||s16==15)hat(mv*.09);
  if(s16==0)bar.slice(0,3).forEach(n=>synthLead(m2f(n),.9,mv*.075,'triangle',1400));
  if([2,6,12].includes(s16))tone(m2f(bar[(s16>>1)%5]+12),mv*.12,.28,1,'sine');
 }
 nextBeat=ac.currentTime+(fast?stepDur*.82:stepDur*(1-Math.min(.14,combo*.018)));
}
function sound(type){
 let [f,r,d]=({pick:[310,2,.07],drop:[340,.32,.12],line:[540,2,.24],chain:[130,5,.4],ice:[2350,.35,.6],thaw:[1200,.14,.23],win:[430,4,.65],rare:[750,2,.39],record:[225,6,.5],match:[660,1.34,.14],boss:[110,.7,.55]})[type]||[440,1,.1];
 tone(f,.27*pref.sound,d,r,'triangle');
 if(['chain','line','win','thaw','ice'].includes(type)){
  for(let j=0;j<6;j++)setTimeout(()=>tone(210+Math.random()*1200,.065*pref.sound,.15,.25,'sine'),30*j);
  if(type=='chain'||type=='line')curScale()[0].slice(0,Math.min(5,2+(g?.combo||0))).forEach((n,i)=>setTimeout(()=>tone(440*2**((n-69)/12),pref.music*.27,.25),i*63))
 }
 if(type=='boss'){kick808(52,.58,.38*pref.sound,.58);tone(220,.18*pref.sound,.42,.75,'sawtooth')}
 if(pref.vibe&&window.Android&&type!='pick')Android.buzz(type=='drop'?13:32)
}

function fmt(n){let s=String(n);return s.length>10?s[0]+'.'+s.slice(1,4)+'e'+(s.length-1):Number(s).toLocaleString('en-US')}
function btn(t,f,cl=''){return '<button class="'+cl+'" onclick="'+f+'">'+t+'</button>'}

let btTimers=[],btActive=false,btDisplayScore=null;
function clearBalatroTally(snap=true){
 btTimers.forEach(clearTimeout);btTimers=[];btActive=false;btDisplayScore=null;
 let el=$('balatroTally');if(el){el.hidden=true;el.innerHTML='';el.style.opacity='1'}
 if(snap&&g&&$('num'))$('num').textContent=fmt(btActive&&btDisplayScore!=null?btDisplayScore:g.score);
}
function runBalatroTally(prevScoreStr){
 clearBalatroTally(false);
 let el=$('balatroTally');
 let pts=BigInt(g.points||'0'),prevScore=BigInt(prevScoreStr||'0'),finalScore=BigInt(g.score||'0');
 if(!el||view!='play'||pts<=0n)return;
 if(!pref.motion){$('num').textContent=fmt(finalScore);return}

 // Fast ascending ding-ding-ding score tally (no Chips × Mult — just the score rolling up + 1.0s final shake, <= 3.2s total!)
 let seq=[];
 for(let [pname,pmul] of (g.patterns||[]).slice(0,3))seq.push({tag:pname+' ×'+Number(pmul.toFixed(1)),hi:true});
 for(let st of (g.steps||[]).slice(0,6)){
  let hi=!!(st.dm||st.dx);
  let lbl=st.dm?st.name+' ×'+st.dm:st.dx?st.name+' +BONUS':st.name+' +'+fmt(st.db);
  seq.push({tag:lbl,hi,cardId:st.id});
 }
 let minDings=g.multi?5:3;
 while(seq.length<minDings)seq.push({tag:'',hi:seq.length%2==1});
 if(seq.length>10)seq=seq.slice(0,10);

 let stepMs=Math.min(155,Math.max(85,Math.floor(1850/seq.length)));
 btActive=true;btDisplayScore=prevScore;
 el.style.opacity='1';el.hidden=false;

 seq.forEach((item,idx)=>{
  let t=setTimeout(()=>{
   if(view!='play'||!btActive)return;
   let stepPts=(pts*BigInt(idx+1))/BigInt(seq.length+1);
   if(stepPts<1n)stepPts=1n;
   btDisplayScore=prevScore+stepPts;
   if($('num'))$('num').textContent=fmt(btDisplayScore);
   balatroDing(idx,item.hi);
   el.innerHTML='<div class="bt-roll bt-pop">+'+fmt(stepPts)+'</div>'+(item.tag?'<div class="bt-tag">'+item.tag+'</div>':'');
   if(item.cardId!=null){
    let chip=$('belt')?.querySelector('.token[data-id="'+item.cardId+'"]');
    if(chip)chip.animate([{transform:'scale(1)'},{transform:'scale(1.24)',boxShadow:'0 0 18px #ffe478'},{transform:'scale(1)'}],{duration:260});
   }
  },idx*stepMs);
  btTimers.push(t);
 });

 // Final score slam + 1.0s hold & shake (strictly <= 3.1s total from move!)
 let slamAt=seq.length*stepMs+90;
 btTimers.push(setTimeout(()=>{
  if(view!='play'||!btActive)return;
  btDisplayScore=finalScore;
  if($('num'))$('num').textContent=fmt(finalScore);
  balatroSlam();
  el.innerHTML='<div class="bt-final">+'+fmt(pts)+'</div>';
 },slamAt));

 // Stay on screen for 1 full extra second shaking, then fade out cleanly
 btTimers.push(setTimeout(()=>{
  if(!btActive)return;
  el.style.opacity='0';
 },slamAt+1000));
 btTimers.push(setTimeout(()=>{
  if(!btActive)return;
  clearBalatroTally(true);
 },slamAt+1220));
}

function page(v,html,mainClass='page-in'){clearBalatroTally(false);
 peek=null;hoverCache=null;bossExpanded=false;cancelVoice();view=v;drag=hint=null;action='';
 screenEl.className=(pref.motion?'':'still')+(v=='reward'?' no-scroll':'');
 screenEl.innerHTML='<main class="'+mainClass+'">'+html+'</main>';screenEl.scrollTop=0;last=performance.now();labels=[];parts=[];ticker=[];ripples=[];wavePops=[];fit()
}

// #20 Refined Home Screen with best-stage pills & crisp vector icon dock
function home(){
 page('home','<div class="home-top"><div class=cap>✦ &nbsp; THE ORBIT ARCADE &nbsp; ✦</div>'+voiceBtnHTML('fixed icon-btn',true)+'</div><div id=hero style="height:min(17vh,148px)"></div><h1>BLOCKY<br><b>BLASTER</b></h1><div style="height:1.8vh"></div>'+
 (run?'<button class="hero-resume gold" onclick="resumeRun()"><i class="pilot-pick">'+pilotSVG(run.pilot||0,'idle',pilotMasteryLvl(run.pilot||0))+'</i><span>▶ Resume Flight<small>'+modes[run.mode]+' • Stage '+run.level+' • '+run.build.length+' boosts</small></span>›</button>':'')+
 modes.map((n,i)=>{
  let bestLvl=data.high[i]?.[1]||0;
  return '<button class="mode m'+i+'" onclick="setup('+i+')"><i>'+['🌈','🚀','⏱','👑'][i]+'</i><span>'+n+(bestLvl?' <em class="best-pill">Best '+bestLvl+'</em>':'')+'<small>'+['Unlimited retries • spoken help','10 shaped stages • 4-Gem strategy','60 seconds • freeze the clock','5 straight bosses • 2 boosts per clear'][i]+'</small></span>›</button>';
 }).join('')+
 '<div class="home-dock">'+btn(uiIcon('vault')+'<span>Vault</span>','vault()','dock-btn')+btn(uiIcon('trophy')+'<span>Runs</span>','records()','dock-btn')+btn(uiIcon('guide')+'<span>School</span>','guide()','dock-btn')+btn(uiIcon('gear')+'<span>Settings</span>','settings()','dock-btn')+'</div>')
}
const tutorialText='Tap a shape to turn it. Drag it to the board. Fill a row across or a column down to make it pop. Match all four Gems — Ruby, Topaz, Emerald, and Sapphire — for Quad Spectrum, or clear one single Gem color for a huge Monochrome bonus. Watch for Spotlight Gems and golden Star Tiles!';
function tutorial(){say(tutorialText)}
let chosen=0;
const pilots=[
 ['Sunny','Rocket Fuel','Solar Surge: starts every stage at full 3/3 Rocket/UFO charge'],
 ['Liam Lemur','Wild Spark','Wild Instinct: +6% higher Special Block spawn chance'],
 ['Ezra Eagle','Star Split','Sky Sovereign: +20% bonus points on multi-line clears'],
 ['Pip','Shape Shifter','Bio-Fusion: +100 extra bonus on every Triangle Fusion'],
 ['Flurry','Frostbite','Cryo Shield: breaking frost pays +150 pts (+1.5s freeze in Rush)'],
 ['Nova','Alien Tax','Astral Wealth: +1 starting Reroll & +40% Spotlight Gem bonus']
];
function pilotMasteryLvl(j){return Math.floor((data.mastery?.[j]||0)/3)+1}
function setup(i){
 chosen=i;
 page('setup','<h2>'+modes[i]+'</h2><p>'+['Build at your own pace. Try again as often as you like.','Beat 10 shaped stages with the 4-Gem system. Bosses on Stages 5 & 10 (Two-Phase Finale!).','Race the 60-second clock. Ice builds freeze time!','5 consecutive Boss stages! Pick 2 power-ups after every boss clear.'][i]+'</p><div class=panel><small>Flight code • same settings replay the same run</small><br><br><input type=text id=seed maxlength=32 value="'+Math.random().toString(36).slice(2,9).toUpperCase()+'"></div><small>Choose your pilot • all unlocked</small>'+
 pilots.map(([name,n,perk],j)=>{
  let cardObj=cards.find(c=>c.name==n)||cards[0];
  let xp=data.mastery?.[j]||0,lvl=pilotMasteryLvl(j);
  return '<button class="mode m'+j%3+'" onclick="begin('+j+')"><i class="pilot-pick">'+pilotSVG(j,'idle',lvl)+'</i><span>'+name+' <em class="best-pill">Lv.'+lvl+(xp?' • '+xp+'★':'')+'</em><small><b>'+cardObj.name+'</b> • '+perk+'</small></span>▶</button>';
 }).join('')+
 (run?'<p>Starting a new flight retires your current run.</p>':'')+btn('Back','home()'))
}
function begin(j){
 if(run)archive('Retired');
 let startCard=cards.find(c=>c.name==pilots[j][1])||cards[0];
 run={mode:chosen,level:1,seed:$('seed').value.trim()||'ORBIT',pilot:j,rate:pref.rate,build:[startCard.id],cash:j==5?3:2,retries:2,total:'0',moves:0,lines:0,fails:0,riskFrost:0,forkSupply:false,overkillCharge:false,cardHits:{}};
 discover(run.build[0]);newStage();if(!chosen)tutorial()
}
function discover(i){if(!data.found.includes(i))data.found.push(i)}
function newStage(){
 undoState=null;g=stage(run).start;
 run.riskFrost=0;
 if(run.forkSupply){g.sweep=(g.sweep||0)+1;g.charge=3;run.forkSupply=false}
 if(run.overkillCharge){g.charge=3;run.overkillCharge=false}
 run.phase='play';save();play();
 if(g.boss){sound('boss');triggerBossIntro(g.boss,g.rule)}
}
function resumeRun(){if(run.phase=='reward')reward();else if(run.phase=='fail')failure();else play()}

// Power-Up Belt (tap-to-inspect only) + Non-Blocking Inspect Popovers (#10)
let peek=null,boardPeek=null;
function uniqueBuildIds(){
 let out=[];for(let id of run.build)if(!out.includes(id))out.push(id);return out;
}
function totalCardHits(id){return view=='vault'?(data?.cardHits?.[id]||0):(run?.cardHits?.[id]||0)+(g?.cardHits?.[id]||0)}
function mvpCardId(){
 let bestId=null,bestHits=0;
 for(let id of uniqueBuildIds()){let h=totalCardHits(id);if(h>bestHits){bestHits=h;bestId=id}}
 return bestId;
}
function belt(){
 let ids=uniqueBuildIds();
 $('belt').innerHTML=ids.map(i=>{
  let c=cards[i],n=run.build.filter(id=>id==i).length,rareCol=['#8ed4ff','#76f8aa','#58d4ff','#d894ff','#ffd859'][c.rank];
  return '<button class="token" data-id="'+i+'" aria-label="'+c.name+'" style="--tone:'+rareCol+'" onclick="tapBoost('+i+')">'+svgEmblem(i)+(n>1?'<sup>×'+n+'</sup>':'')+'</button>'
 }).join('')
}
function markActiveToken(id){if(!$('belt'))return;for(let b of $('belt').querySelectorAll('.token'))b.classList.toggle('active',id!=null&&+b.dataset.id==id)}
function hideBoost(){if(!peek)return;peek=null;markActiveToken(null);cancelVoice();last=performance.now();if($('inspect')){$('inspect').hidden=true;$('inspect').className=''}}
function openBoost(i){
 if(drag||view!='play')return;
 cancelVoice();peek={type:'card',i};markActiveToken(i);
 let c=cards[i],n=run.build.filter(id=>id==i).length,hits=totalCardHits(i);
 let el=$('inspect');
 el.className='anchor-top';
 el.innerHTML='<div class="riso-mini-art">'+cardArtSVG(i)+'</div><small>'+ranks[c.rank]+' • '+c.role+(n>1?' • STACK ×'+n:'')+(hits?' • ⚡ '+hits+' hits':'')+'</small><h3>'+c.name+'</h3>'+richDesc(c.desc)+'<div class=row>'+btn('🔊 Read','speakCard('+i+')')+btn('Close','hideBoost()','hot')+'</div>';
 el.hidden=false
}
const TERRAIN_INFO={
 star:{ico:'⭐',name:'Star Tile',when:'ON LINE CLEAR',kind:'clear',desc:'Clear a line or blast here for +120 pts & ×1.5 boost (not on placement).'},
 conduit:{ico:'⚡',name:'Conduit',when:'ON LINE CLEAR',kind:'clear',desc:'Clear a line or blast here to strike its whole column with Lightning.'},
 vault:{ico:'🔒',name:'Vault Tile',when:'ON LINE CLEAR',kind:'clear',desc:'Clear a line or blast here to crack it open for +200 pts & +1 Reroll.'},
 warp:{ico:'🌀',name:'Warp Link',when:'ON PLACEMENT',kind:'place',desc:'Paired pads: placing a gem on either pad paints the linked pad’s gem the same color.'},
 frost:{ico:'❄️',name:'Frost Armor',when:'ON LINE CLEAR',kind:'clear',desc:'Needs 2 clears to break — the first clear cracks it into a half-wedge.'},
 meteor:{ico:'☄️',name:'Meteor Target',when:'ON LINE CLEAR',kind:'clear',desc:'Clear this square before the tray ends to deflect the meteor for +1,000 pts!'}
};
function cellTerrains(idx){
 let out=[];
 if(g.starTiles&&g.starTiles.includes(idx))out.push('star');
 if(g.conduitTiles&&g.conduitTiles.includes(idx))out.push('conduit');
 if(g.vaultTiles&&g.vaultTiles.includes(idx))out.push('vault');
 if(g.warpPads&&g.warpPads.includes(idx))out.push('warp');
 if(g.armor&&g.armor[idx])out.push('frost');
 if(g.boss=='Meteor Shower'&&g.meteorTarget==idx)out.push('meteor');
 return out;
}
function openSpecialTip(cellIdx,tileObj,terrains=[]){
 if(view!='play')return;
 let list=[];
 if(tileObj&&tileObj.s>=0)list.push(tileObj.s);
 if(tileObj&&tileObj.other&&tileObj.other.s>=0&&!list.includes(tileObj.other.s))list.push(tileObj.other.s);
 if(!list.length&&!terrains.length){if(peek?.type=='special')hideBoost();return;}
 if(peek?.type=='special'&&peek.cell==cellIdx)return;
 peek={type:'special',cell:cellIdx,list,terrains};markActiveToken(null);
 let el=$('inspect');
 el.className='anchor-tray';
 let spHTML=list.map(s=>'<div class="sp-tip"><div class="sp-ico">'+svgEmblem(0,s)+'</div><div><h3>'+icons[s]+' '+names[s]+' <span class="sr-when clear">ON LINE CLEAR</span></h3><p>'+effects[s]+'.</p></div></div>').join('');
 let trHTML=terrains.map(k=>{let t=TERRAIN_INFO[k];return '<div class="sp-tip"><div class="tr-ico">'+t.ico+'</div><div><h3>'+t.name+' <span class="sr-when '+t.kind+'">'+t.when+'</span></h3><p>'+t.desc+'</p></div></div>'}).join('');
 el.innerHTML='<small>'+(list.length&&terrains.length?'SPECIAL BLOCK & TERRAIN TILE':list.length?'SPECIAL BLOCK ON BOARD':'TERRAIN TILE ON BOARD')+'</small>'+spHTML+trHTML;
 el.hidden=false;
}
function inspectBoardAt(clientX,clientY){
 if(!g||view!='play')return false;
 useBoard(g);
 let r=boardRect=$('board').getBoundingClientRect(),{cell,ox,oy}=boardLayout();
 let x=(clientX-r.left)*1000/r.width,y=(clientY-r.top)*1000/r.width;
 if(y>=1000)return false;
 let gx=Math.floor((x-ox)/cell),gy=Math.floor((y-oy)/cell);
 if(gx<0||gx>=S||gy<0||gy>=S){if(peek?.type=='special')hideBoost();return true;}
 let idx=gy*S+gx,tileObj=curGeo.mask[idx]?g.b[idx]:null,terrains=curGeo.mask[idx]?cellTerrains(idx):[];
 if((tileObj&&(tileObj.s>=0||tileObj.other?.s>=0))||terrains.length)openSpecialTip(idx,tileObj,terrains);
 else if(peek?.type=='special')hideBoost();
 return true;
}
function tapBoost(i){if(peek?.type=='card'&&peek.i==i)hideBoost();else openBoost(i)}
function toggleBossRule(){bossExpanded=!bossExpanded;hud()}
document.addEventListener('pointerdown',e=>{if(peek&&!e.target.closest('#rail')&&!e.target.closest('#board')&&!e.target.closest('#inspect'))hideBoost()},true);

// #8 Clean Vector Top Bar & #9 Unified Score Bar with 150% Overkill Marker
let lastSpecialRailKey='';
function toggleSpecialRail(){
 pref.hideSpecialRail=!pref.hideSpecialRail;
 lastSpecialRailKey='';
 save();
 updateSpecialRail();
}
function updateSpecialRail(){
 let el=$('specialRail');if(!el||!g||view!='play'){lastSpecialRailKey='';return}
 useBoard(g);
 let spCounts=new Map(),trCounts=new Map();
 for(let i of curGeo.active){
  let a=g.b[i];
  if(a){
   if(a.s>=0)spCounts.set(a.s,(spCounts.get(a.s)||0)+1);
   if(a.other&&a.other.s>=0)spCounts.set(a.other.s,(spCounts.get(a.other.s)||0)+1);
  }
 }
 if(g.starTiles&&g.starTiles.length)trCounts.set('star',g.starTiles.length);
 if(g.conduitTiles&&g.conduitTiles.length)trCounts.set('conduit',g.conduitTiles.length);
 if(g.vaultTiles&&g.vaultTiles.length)trCounts.set('vault',g.vaultTiles.length);
 if(g.warpPads&&g.warpPads.length)trCounts.set('warp',g.warpPads.length);
 let frostN=g.armor?Object.keys(g.armor).length:0;
 if(frostN)trCounts.set('frost',frostN);
 if(g.boss=='Meteor Shower'&&g.meteorTarget>=0)trCounts.set('meteor',1);

 let hotSp=new Set(),hotTr=new Set();
 if(drag&&drag.m){
  let [k,px,py]=drag.m,p=g.tray[k];
  if(p){
   let sq=p.map(a=>px+a.x+S*(py+a.y));
   // Placement-triggered terrain (Warp Link)
   if(g.warpPads&&sq.some(i=>g.warpPads.includes(i)))hotTr.add('warp');
   let full=lines.filter(l=>l.length>=4&&l.every(i=>sq.includes(i)?!p[sq.indexOf(i)].h||g.b[i]:g.b[i]&&!g.b[i].h));
   let blast=previewBlast(g,k,px,py);
   let touched=new Set([...full.flat(),...blast]);
   for(let i of touched){
    let a=g.b[i];
    if(a){
     if(a.s>=0)hotSp.add(a.s);
     if(a.other&&a.other.s>=0)hotSp.add(a.other.s);
    }
    if(g.starTiles&&g.starTiles.includes(i))hotTr.add('star');
    if(g.conduitTiles&&g.conduitTiles.includes(i))hotTr.add('conduit');
    if(g.vaultTiles&&g.vaultTiles.includes(i))hotTr.add('vault');
    if(g.armor&&g.armor[i])hotTr.add('frost');
    if(g.boss=='Meteor Shower'&&g.meteorTarget==i)hotTr.add('meteor');
   }
  }
 }
 let spEntries=[...spCounts.entries()],trEntries=[...trCounts.entries()],totalN=spEntries.length+trEntries.length,hiddenPref=!!pref.hideSpecialRail;
 let key=(hiddenPref?'H|':'S|')+spEntries.map(([s,n])=>'s'+s+':'+n+(hotSp.has(s)?'!':'')).join(',')+'|'+trEntries.map(([k,n])=>'t'+k+':'+n+(hotTr.has(k)?'!':'')).join(',');
 if(key==lastSpecialRailKey)return;
 lastSpecialRailKey=key;
 if(!totalN){el.hidden=true;el.className='';el.innerHTML='';return}
 if(hiddenPref){
  el.className='collapsed';
  el.innerHTML='<button class="sr-pill'+((hotSp.size||hotTr.size)?' sr-hot':'')+'" onclick="toggleSpecialRail()">✦ '+totalN+' ▸</button>';
  el.hidden=false;
  return;
 }
 el.className='';
 let spCards=spEntries.map(([s,n])=>
  '<div class="sr-item'+(hotSp.has(s)?' sr-hot':'')+'" onclick="toggleSpecialRail()"><div class="sr-top"><span class="sr-ico">'+icons[s]+'</span><span class="sr-name">'+names[s]+'</span>'+(n>1?'<span class="sr-cnt">×'+n+'</span>':'')+'</div><span class="sr-when clear">ON CLEAR</span><div class="sr-desc">'+effects[s]+'</div></div>'
 ).join('');
 let trCards=trEntries.map(([k,n])=>{let t=TERRAIN_INFO[k];return '<div class="sr-item'+(hotTr.has(k)?' sr-hot':'')+'" onclick="toggleSpecialRail()"><div class="sr-top"><span class="sr-ico">'+t.ico+'</span><span class="sr-name">'+t.name+'</span>'+(n>1?'<span class="sr-cnt">×'+n+'</span>':'')+'</div><span class="sr-when '+t.kind+'">'+t.when+'</span><div class="sr-desc">'+t.desc+'</div></div>'}).join('');
 el.innerHTML='<button class="sr-toggle" onclick="toggleSpecialRail()"><span>✦ BOARD GUIDE</span><b>Hide ✕</b></button>'+spCards+trCards;
 el.hidden=false;
}
let tutRotated=false;
function skipTutorial(){
 data.tutorialDone=true;hint=null;save();updateTutorial();
}
function replayTutorial(){
 data.tutorialDone=false;tutRotated=false;save();
 notify('🎓 3-Move Tutorial ready on Stage 1!');
 if(view=='settings')settings(true);
}
function updateTutorial(){
 let el=$('tutBanner');if(!el||!g||view!='play')return;
 if(data.tutorialDone||g.level!=1){el.hidden=true;el.innerHTML='';return}
 if(g.lines>=1||g.moves>=3){
  data.tutorialDone=true;hint=null;save();el.hidden=true;el.innerHTML='';
  notify('🚀 Tutorial complete — you\'re ready to blast!');
  return;
 }
 let stepNum=g.moves==0?1:(!tutRotated&&g.moves==1)?2:3;
 let msg=stepNum==1?'Drag a tray piece onto the glowing target!':
  stepNum==2?'Tap any tray piece to rotate it — then drop it!':
  'Fill a row or column! Same color ×40 • All 4 colors ×30';
 if((stepNum==1||stepNum==3)&&!hint&&!drag){let m=best(g);if(m)hint=m}
 el.innerHTML='<div class="tut-copy"><span class="tut-step">🎓 Quick Guide • Step '+stepNum+'/3</span><span class="tut-msg">'+msg+'</span></div><button class="tut-skip" onclick="skipTutorial()">Skip ✕</button>';
 el.hidden=false;
}
function swapLayerUI(idx){
 if(!g||!switchLayer(g,idx))return;
 drag=null;hoverCache=null;hint=null;lastSpecialRailKey='';
 sound('pick');
 notify('🔷 Switched to 3D Layer '+(idx+1)+' • tray kept!');
 save();hud();
}
function runManipUI(){
 if(!g||!g.manip||!g.manipUses)return;
 undoState=copy(g);
 if(!applyBoardManip(g)){notify('No blocks can shift right now');return}
 drag=null;hoverCache=null;hint=null;lastSpecialRailKey='';
 sound('match');
 notify(g.manip=='rotate'?'↻ Board rotated 90° clockwise!':'⬇️ Gravity pulled all blocks down!');
 check();
}
function updateLayerBar(){
 let el=$('layerBar');if(!el||!g||view!='play')return;
 syncActiveLayer(g);
 if(g.layers&&g.layers>1&&g.layerBoards){
  let tags=['🔷 L1','🟣 L2','🟡 L3'];
  el.innerHTML=range(g.layers).map(li=>{
   let cnt=all.filter(i=>g.layerBoards[li]?.[i]).length;
   return '<button class="lyr-btn'+(g.layer==li?' active':'')+'" onclick="swapLayerUI('+li+')">'+tags[li]+' ('+cnt+')</button>';
  }).join('');
  el.hidden=false;return;
 }
 if(g.manip){
  let lbl=g.manip=='rotate'?'↻ Rotate Board 90°':'⬇️ Gravity Shift';
  el.innerHTML='<button class="manip-btn" '+(g.manipUses?'':'disabled ')+'onclick="runManipUI()">'+lbl+' ('+g.manipUses+' left)</button>';
  el.hidden=false;return;
 }
 el.hidden=true;el.innerHTML='';
}
function play(){
 useBoard(g);
 page('play','');
 screenEl.innerHTML='<div id=game><div class="row top-bar">'+btn(uiIcon('pause'),'pause()','fixed icon-btn')+'<strong id=level style="flex:1"></strong>'+btn(uiIcon('cards')+'<span>'+run.build.length+'</span>','buildView()','fixed icon-btn')+voiceBtnHTML('fixed icon-btn')+btn(uiIcon('guide'),'guide()','fixed icon-btn')+'</div><div id=stats><div class=score-wrap><div id=pilotBadge></div><div><div class="goal-line"><small id=goal></small><span id=spotWrap></span></div><div id=num></div></div></div><div id=clock></div></div><div id=bar><div id=fill></div><div id=overkillMark title="150% Overkill Bonus">🔥</div></div><div id=info></div><div id=rail><div id=belt></div></div><div id=tutBanner hidden></div><div id=layerBar hidden></div><div id=boardWrap><canvas id=board width=1000 height=1290></canvas><div id=balatroTally hidden></div><div id=specialRail hidden></div><div id=inspect hidden></div></div><div id=tools class="row'+(pref.leftHand?' left-hand':'')+'"></div></div>';
 let canvas=$('board');bctx=canvas.getContext('2d');canvas.onpointerdown=down;canvas.onpointermove=pointer;canvas.onpointerup=up;lastSpecialRailKey='';canvas.onpointercancel=()=>{drag=null;hoverCache=null;boardPeek=null;$('boardWrap')?.classList.remove('dragging');updateSpecialRail();if(peek?.type=='special')hideBoost()};
 belt();fit();hud();draw();last=performance.now()
}

function hud(){
 useBoard(g);
 let shapeTag=(g.boardName||curGeo.name)+' '+S+'×'+S;
 let maxSt=g.mode==3?5:10;$('level').innerHTML=(g.boss?(g.phase2?'🔥 ':'👑 ')+g.level+' '+g.boss:'Stage '+g.level+(g.level>maxSt?' ∞':' / '+maxSt))+' <span class="badge">'+shapeTag+'</span>';
 let pmood=g.ice?'shiver':g.pureJoins?'wink':(g.multi>=2||g.combo>=3)?'star':((g.mode==1&&g.left<=3)||(g.mode==2&&g.clock<=10))?'alert':'idle';
 if($('pilotBadge'))$('pilotBadge').innerHTML=pilotSVG(run?.pilot||0,pmood,pilotMasteryLvl(run?.pilot||0));
 $('goal').textContent='GOAL '+fmt(g.target);
 if($('spotWrap'))$('spotWrap').innerHTML='<span class="spot-chip'+(g.spotHits?' lit':'')+'">'+gemBadgeSVG(g.spotGem)+' +'+(g.pilot==5?40:30)+'%</span>';
 $('num').textContent=fmt(btActive&&btDisplayScore!=null?btDisplayScore:g.score);

 // #9 Unified Score Bar with 150% Overkill Notch
 let ratio=Number(BigInt(g.score)*1000n/BigInt(g.target))/10;
 $('fill').style.width=Math.min(100,ratio)+'%';
 $('fill').classList.toggle('overkill',ratio>=150);
 $('fill').classList.toggle('fever',g.combo>=5);
 if($('overkillMark'))$('overkillMark').classList.toggle('reached',ratio>=150);

 // #11 Compact info row with expandable Boss Rule pill
 let bossPill=g.boss?'<button class="boss-pill" onclick="toggleBossRule()">'+(g.phase2?'🔥 Phase 2 ':'👑 Boss Rule ')+(bossExpanded?'▴':'▾')+'</button>':'';
 let evPill=g.event?'<span class="ev-pill">'+({['Solar Wind']:'🌬️', ['Crystal Bloom']:'💎', ['Gravity Pull']:'🌌'}[g.event]||'✦')+' '+g.event+'</span>':'';
 $('info').innerHTML=(bossExpanded&&g.rule?'<div class="boss-detail">'+g.rule+'</div>':'')+
  bossPill+evPill+(g.combo>=5?'<span class="fever-pill">🔥 FEVER</span>':'')+(g.ghost?'👻 Overlap • ':'')+'Combo '+g.combo+' • '+(g.armed?'⚡ Power Ready':'Power '+g.charge+'/3');

 // #1 Clean Fixed 3-Slot Active Gadget Dock + Rocket/UFO
 let gadgets=[];
 if(g.sparkTool)gadgets.push(btn('✨<sup>'+g.sparkTool+'</sup>','utility(4)','g-btn'));
 if(g.painter)gadgets.push(btn('🎨<sup>'+g.painter+'</sup>','arm(3)','g-btn'+(action==3?' gold':'')));
 if(g.splitter)gadgets.push(btn('✂️<sup>'+g.splitter+'</sup>','arm(4)','g-btn'+(action==4?' gold':'')));
 if(g.magnetTool)gadgets.push(btn('🧲<sup>'+g.magnetTool+'</sup>','utility(3)','g-btn'));
 if(g.turn&&!g.rotated)gadgets.push(btn('⇋','arm(1)','g-btn'+(action==1?' gold':'')));
 if(g.pocket)gadgets.push(btn(g.hold?'📦':'＋📦','arm(2)','g-btn'+(action==2?' gold':'')));
 if(g.swap)gadgets.push(btn('🔄<sup>'+g.swap+'</sup>','utility(1)','g-btn'));
 if(g.sweep)gadgets.push(btn('🧹<sup>'+g.sweep+'</sup>','utility(2)','g-btn'));
 let assists=(g.mode==0&&pref.hints?btn('💡','suggest()','g-btn'):'')+((g.mode==0&&pref.undo||g.undo)&&undoState?btn('↶','undo()','g-btn'):'');
 let powers=btn((g.armed==15?'✓':'')+'🚀','charge(15)','p-btn'+(g.charge==3?' gold':''))+btn((g.armed==32?'✓':'')+'🛸','charge(32)','p-btn'+(g.charge==3?' hot':''));
 $('tools').className='row dock-row'+(pref.leftHand?' left-hand':'');
 $('tools').innerHTML='<div class="dock-gadgets">'+assists+gadgets.slice(0,3).join('')+'</div><div class="dock-powers">'+powers+'</div>';
 updateSpecialRail();
 updateTutorial();
 updateLayerBar();
 clockUI()
}
function charge(type){
 if(g.armed){g.charge=3;g.armed=0}
 else if(g.charge<3){notify('Clear '+(3-g.charge)+' more lines to power up');return}
 else {g.armed=type;g.charge=0;notify(type==15?'Next piece blasts its row with a Rocket!':'Next piece calls a UFO on the fullest column!')}
 hud();save()
}
function clockUI(){
 let c=$('clock'),t=g.mode==0?'∞ tries':(g.mode==1||g.mode==3)?g.left+' moves • ♥ '+run.retries:(g.ice?'❄ '+g.ice.toFixed(1)+' / ':'⏱ ')+Math.ceil(g.clock)+'s';
 if(c.textContent!=t)c.textContent=t;
 screenEl.className=(pref.motion?'':'still ')+(g.ice?'frozen':g.mode==2&&g.clock<10&&pref.flash?'danger':'')
}
function arm(k){
 if(action==k){action='';hud();return}
 action=k;hud();
 notify(k==1?'Tap a piece to mirror it':k==2?'Tap a piece to pocket or swap':k==3?'Tap a tray piece to paint it '+colors[g.spotGem%NUM_GEMS]:'Tap a 3+ gem tray piece to split into a domino')
}
function utility(i){
 useBoard(g);
 if(i==1&&g.swap){g.swap--;deal(g);notify('🔄 Fresh tray dealt!')}
 else if(i==2&&g.sweep){g.sweep--;corner.flatMap(c=>ring(c)).forEach(c=>g.b[c]=null);notify('🧹 Corners swept clear!')}
 else if(i==3&&g.magnetTool){
  let occ=occupied(g);if(!occ.length)return;
  let counts=range(NUM_GEMS).map(c=>occ.filter(idx=>g.b[idx].c==c).length);
  let bestCol=counts.indexOf(Math.max(...counts));
  let matching=occ.filter(idx=>g.b[idx].c==bestCol&&!g.armor[idx]);
  let gems=matching.map(idx=>{let t=g.b[idx];g.b[idx]=null;return t});
  let targets=all.filter(idx=>!g.b[idx]).sort((a,b)=>(Y(b)-Y(a))||(X(a)-X(b)));
  gems.forEach((t,n)=>{if(targets[n]!=null)g.b[targets[n]]=t});
  g.magnetTool--;sound('match');notify('🧲 Grouped '+gems.length+' '+colors[bestCol]+' gems together!');
 }
 else if(i==4&&g.sparkTool){
  let regulars=occupied(g).filter(idx=>g.b[idx].s<0);
  if(!regulars.length){notify('No regular blocks on board to spark!');return}
  let n=Math.max(1,Math.round(regulars.length*0.20));
  let pool=regulars.slice(),specials=range(30).concat([32]),converted=0;
  for(let k=0;k<n&&pool.length;k++){
   let pickIdx=pick(g,pool);pool=pool.filter(x=>x!=pickIdx);
   g.b[pickIdx].s=pick(g,specials);converted++;
  }
  g.sparkTool--;sound('rare');
  notify('✨ Wild Spark turned '+converted+' block'+(converted>1?'s':'')+' into Special Blocks!');
 }
 action='';hint=drag=null;hoverCache=null;undoState=null;check()
}
function suggest(){let fit=turnFit(g);if(fit){if(fit.turns){g.tray[fit.m[0]]=fit.p;save()}hint=fit.m;notify('Try the glowing piece');say('Try the glowing piece on its shadow.')}else check()}

function down(e){
 if(drag||view!='play')return;
 let r=boardRect=$('board').getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*1000/r.width,k=Math.floor(x/333.34);
 if(y<1000){
  e.currentTarget.setPointerCapture(e.pointerId);
  boardPeek=e.pointerId;
  inspectBoardAt(e.clientX,e.clientY);
  return;
 }
 if(peek)hideBoost();
 if(!g.tray[k])return;
 hint=null;
 if(action==1){g.tray[k]=mirror(g.tray[k]);g.rotated=true;action='';check();return}
 if(action==2){let p=g.tray[k];g.tray[k]=g.hold||null;g.hold=p;if(!g.tray.some(Boolean))deal(g);action='';check();return}
 if(action==3&&g.painter){
  let p=g.tray[k],targetCol=p.every(a=>a.c==g.spotGem)?(g.spotGem+1)%NUM_GEMS:g.spotGem;
  p.forEach(a=>a.c=targetCol);g.painter--;action='';sound('match');notify('🎨 Painted piece '+colors[targetCol]+'!');check();return
 }
 if(action==4&&g.splitter){
  let p=g.tray[k];
  if(p.length<3){notify('Pick a piece with 3+ gems to split');return}
  g.tray[k]=norm(p.slice(0,2));g.splitter--;action='';sound('match');notify('✂️ Split piece into a nimble domino!');check();return
 }
 e.currentTarget.setPointerCapture(e.pointerId);drag={id:e.pointerId,k,x,y:y-110,sx:e.clientX,sy:e.clientY};hoverCache=null;$('boardWrap')?.classList.add('dragging');sound('pick');
 let spHeld=g.tray[k].find(a=>a.s>=0);
 if(spHeld&&$('info'))$('info').innerHTML=icons[spHeld.s]+' <b>'+names[spHeld.s]+'</b>: '+effects[spHeld.s];
}
function pointer(e){
 if(boardPeek!=null&&e.pointerId==boardPeek){inspectBoardAt(e.clientX,e.clientY);return;}
 if(!drag||e.pointerId!=drag.id)return;
 useBoard(g);
 let {cell,ox,oy}=boardLayout();
 let r=boardRect,p=g.tray[drag.k],x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*1000/r.width;
 // #2 Smart adaptive thumb-offset lift so finger never blocks target cells
 let lift=108+Math.max(0,(y-600)*.08);
 drag.x=x;drag.y=y-lift;drag.m=null;
 if(y<0||y>1120||x<-35||x>1035){hoverCache=null;return;}
 let a=(x-ox)/cell-width(p)/2,b=(y-lift-oy)/cell-height(p)/2,m=1.2;
 // #5 Magnetic Line-Snap Assist: gently favors valid slots that complete a row or column
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
  let u=Math.round(a)+dx,v=Math.round(b)+dy,d=Math.hypot(a-u,b-v);
  if(d<1.25&&valid(g,p,u,v)){
   let sq=p.map(q=>u+q.x+S*(v+q.y));
   let completes=lines.some(l=>l.length>=4&&l.every(i=>sq.includes(i)?!p[sq.indexOf(i)].h||g.b[i]:g.b[i]&&!g.b[i].h));
   let eff=completes?d-.34:d;
   if(eff<m){drag.m=[drag.k,u,v];m=eff}
  }
 }
 // #5 Update cached live hover score preview whenever snapped square changes
 if(drag.m){
  let key=drag.m.join(',');
  if(!hoverCache||hoverCache.key!=key){hoverCache={key,info:previewMove(g,...drag.m)};updateSpecialRail()}
 }else{if(hoverCache){hoverCache=null;updateSpecialRail()}}
}
function up(e){
 if(boardPeek!=null&&e.pointerId==boardPeek){boardPeek=null;if(peek?.type=='special')hideBoost();return;}
 if(!drag||drag.id!=e.pointerId)return;
 useBoard(g);
 if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<10){
  let k=drag.k;drag=null;hint=null;hoverCache=null;$('boardWrap')?.classList.remove('dragging');
  g.tray[k]=rot(g.tray[k]);tutRotated=true;rotAnim={k,start:now};sound('match');save();hud();
  if(!turnFit(g))$('info').innerHTML=btn('No fit • retry stage','lose()');return
 }
 pointer(e);let m=drag.m;drag=null;hoverCache=null;$('boardWrap')?.classList.remove('dragging');if(!m){updateSpecialRail();return}
 let [k,x,y]=m;placed=g.tray[k].map(a=>x+a.x+S*(y+a.y));stamp=now;
 undoState=copy(g);let prevScore=g.score,frozen=g.ice;move(g,...m);run.moves++;run.lines+=g.multi;
 if(!frozen&&g.ice)sound('ice');else sound(g.matches?'match':'drop');celebrate();check();if(view=='play')runBalatroTally(prevScore)
}
function undo(){
 if(!undoState)return;clearBalatroTally(false);let old=g;g=undoState;undoState=null;syncActiveLayer(g);if(g.mode!=0)g.undo=Math.max(0,g.undo-1);
 if(g.mode==2){g.clock=Math.min(old.clock,g.clock);g.ice=Math.min(old.ice,g.ice);g.elapsed=old.elapsed}
 hint=drag=null;hoverCache=null;save();hud()
}
function check(){
 if(g.lit.length&&view=='play'&&$('num')&&pref.motion)$('num').animate([{transform:'scale(1.12)',color:'#fff894'},{transform:'scale(1)',color:'white'}],{duration:280});
 if(BigInt(g.score)>=BigInt(g.target)){win();return}
 if((g.mode==1||g.mode==3)&&g.left<=0){if(g.rescue){g.rescue--;g.left=3;notify('Rescue! Three more moves')}else return lose()}
 let fit=turnFit(g),otherFit=!fit?hasAnyLayerFit(g):null,noFit=!fit&&!otherFit;if(otherFit)notify('Swap to Layer '+(otherFit.layer+1)+' for a fit!');else if(fit?.turns)notify('Tap a piece to rotate it into a fit');if(noFit){
  if(g.mode==2||g.rescue){if(g.mode!=2)g.rescue--;g.b.fill(null);g.armor={};syncActiveLayer(g);notify('Orbit reset • clear board')}
  else if(g.swap||g.sweep||g.splitter||g.magnetTool||g.turn&&!g.rotated||g.pocket||g.manip&&g.manipUses||undoState&&(g.undo||g.mode==0&&pref.undo)){notify('No fit • use a tool or retry');$('info').innerHTML=btn('Retry stage','lose()')}
  else return lose()
 }
 save();hud();if(noFit&&!turnFit(g))$('info').innerHTML=btn('No fit • retry stage','lose()')
}
function updateRecord(){
 let h=data.high[g.mode],total=BigInt(run.total)+BigInt(g.score);
 if(total>BigInt(h[0])){h[0]=String(total);sound('record')}h[1]=Math.max(h[1],g.level)
}
function win(){
 updateRecord();run.total=String(BigInt(run.total)+BigInt(g.score));run.phase='reward';g.roll=0;
 if(!run.cardHits)run.cardHits={};
 for(let [id,cnt] of Object.entries(g.cardHits||{})){
  run.cardHits[id]=(run.cardHits[id]||0)+cnt;
  data.cardHits[id]=(data.cardHits[id]||0)+cnt;
 }
 if(BigInt(g.bestMove||'0')>BigInt(run.bestMove||'0'))run.bestMove=String(g.bestMove);
 run.bossCounters=(run.bossCounters||0)+(g.bossCountersHit||0);
 data.mastery[run.pilot||0]=(data.mastery[run.pilot||0]||0)+1;
 g.overkill=BigInt(g.score)*2n>=BigInt(g.target)*3n;
 if(g.overkill){g.cash++;run.cash=g.cash;run.overkillCharge=true}
 g.options=offers(run,g);g.bonus=g.bonus||+(g.mode==3||g.level%5==0);g.trade=g.trade||g.level%7==0;
 g.fork=buildCosmicFork(run,g);
 for(let [n,test] of [['First light',true],['Boss breaker',g.boss],['Ten worlds',g.level>=10],['Boss Rush Ace',g.mode==3&&g.level>=5],['Star collector',data.found.length>=20],['Millionaire',BigInt(run.total)>=1000000n],['Deep freeze',g.freezes>=5],['Overkill Ace',g.overkill]])if(test&&!data.awards.includes(n))data.awards.push(n);
 save();view='winning';cancelVoice();sound('win');burst(innerWidth/2,innerHeight*.4,'#ffe060',120);setTimeout(()=>{if(view=='winning')reward()},pref.motion?780:0)
}
function lose(){run.fails++;updateRecord();run.phase='fail';save();failure()}
function failure(){
 let over=(g.mode==1||g.mode==3)&&run.retries==0;
 page('fail','<div style="font-size:75px;margin-top:12vh">'+(over?'🌌':'🌙')+'</div><h2>'+(over?'Flight complete':'So close!')+'</h2><p>'+fmt(g.score)+' / '+fmt(g.target)+' • Stage '+g.level+'</p><div class=panel>'+(over?btn('See records','finish()','gold'):btn('↻ Try again '+(g.mode==1?' • '+run.retries+' left':''),'retry()','hot'))+'</div>'+btn('Home','home()'));
 if(!g.mode)say('Good try! Tap the green arrow to try again.')
}
function retry(){if(g.mode==1||g.mode==3)run.retries--;newStage()}
function archive(reason){if(run.phase!='reward')updateRecord();data.history.unshift({reason,seed:run.seed,mode:run.mode,level:run.level,total:String(BigInt(run.total)+(run.phase=='reward'?0n:BigInt(g.score))),moves:run.moves,lines:run.lines,fails:run.fails,build:run.build});data.history=data.history.slice(0,100);run=g=null;save()}
function finish(){archive('Finished');records()}


function cardHTML(i,select=false,isMvp=false){
 let c=cards[i],rareInk=['#1d9ba3','#248a5b','#2856a8','#7d3fa8','#c97a16'][c.rank],n=run?.build.filter(a=>a==i).length||0,hits=totalCardHits(i);
 return '<div class="card riso-card rank-'+c.rank+(select?' draft-slide':'')+'" style="--rare:'+rareInk+'">'+
  '<div class="riso-top"><div class="riso-tags"><span class="riso-tag">'+ranks[c.rank]+(n?' • ×'+n:'')+'</span><span class="riso-role">'+c.role+'</span>'+(isMvp?'<span class="riso-mvp">👑 MVP</span>':'')+(hits?'<span class="riso-hits">⚡ '+hits+'</span>':'')+'</div>'+btn('🔊','speakCard('+i+')','riso-spk')+'</div>'+
  '<div class="riso-frame">'+cardArtSVG(i)+'</div>'+
  '<div class="riso-body"><h3>'+c.name+'</h3>'+richDesc(c.desc)+(select?btn('Choose Boost','choose('+i+')','riso-pick'):'')+'</div>'+
 '</div>';
}

function takeFork(opt){
 if(!g.fork||g.fork.used)return;
 if(opt==1){
  let id=g.fork.upgradeId;run.build.push(id);discover(id);
  notify('Supercharged '+cards[id].name+' (+1 stack)!');
 }else if(opt==2){
  if(g.cash<g.fork.shopCost){notify('Need 1 reroll for Orbital Supply');return}
  g.cash-=g.fork.shopCost;run.cash=g.cash;run.forkSupply=true;
  notify('Next stage: +1 Corner Sweep & Full Rocket/UFO Charge!');
 }else if(opt==3){
  let id=g.fork.riskyId;run.build.push(id);discover(id);
  run.riskFrost=(run.riskFrost||0)+2;
  notify('Claimed Legendary '+cards[id].name+'! (+2 frosted gems next stage)');
 }
 g.fork.used=true;sound('rare');save();reward();
}

function compactRewardCardHTML(i){
 let c=cards[i],rareInk=['#1d9ba3','#248a5b','#2856a8','#7d3fa8','#c97a16'][c.rank],n=run?.build.filter(a=>a==i).length||0;
 return '<div class="card riso-card riso-compact rank-'+c.rank+'" style="--rare:'+rareInk+'" role="button" tabindex="0" onclick="choose('+i+')">'+
  '<div class="riso-thumb">'+cardArtSVG(i)+'</div>'+
  '<div class="riso-info">'+
   '<div class="riso-top"><div class="riso-tags"><span class="riso-tag">'+ranks[c.rank]+(n?' ×'+n:'')+'</span><span class="riso-role">'+c.role+'</span></div><button class="riso-spk" onclick="event.stopPropagation();speakCard('+i+')">🔊</button></div>'+
   '<h3>'+c.name+'</h3>'+
   '<p>'+c.desc+'</p>'+
  '</div>'+
 '</div>';
}

// v3.2 Zero-Scroll Single-Screen Reward View — all 3 cards visible simultaneously with ZERO scrolling!
function reward(){
 let announce=g.readKey!==g.roll;g.readKey=g.roll;
 let nextId=pickBoardId(g.level+1,run.seed),nextGeo=BOARDS[nextId]||BOARDS[0];
 let hdrHTML='<div class="rw-hdr">'+
  '<div class="rw-hdr-main">'+
   '<small>STAGE '+g.level+' CLEAR'+(countActivePowers(run.build)>=3?' • GADGETS 3/3':'')+'</small>'+
   '<h2>'+((g.mode==3&&g.level==5)?'🏆 Boss Rush Cleared!':g.level==10?'🏆 Endless Unlocked!':g.bonus?'Pick Two Boosts':'Tap a Boost to Pick')+'</h2>'+
   '<div class="rw-stats"><span>★ '+fmt(g.score)+'</span><span>Best '+fmt(g.bestMove||g.points||0)+'</span>'+(g.overkill?'<span class="rw-overkill">🔥 OVERKILL +1↻</span>':'')+'</div>'+
  '</div>'+
  '<div class="rw-next">'+boardThumbSVG(nextId)+'<div><small>NEXT '+(g.level+1)+((g.level+1)%5==0?' 👑':'')+'</small><b>'+nextGeo.name+'</b></div></div>'+
 '</div>';
 let forkHTML='';
 if(g.fork&&!g.fork.used){
  let upC=cards[g.fork.upgradeId],rkC=cards[g.fork.riskyId];
  forkHTML='<div class="rw-fork">'+
   btn('⚡ +1 '+upC.name,'takeFork(1)','hot')+
   (g.cash>=1?btn('🧹 Supply (1↻)','takeFork(2)'):'<button disabled>🧹 Supply</button>')+
   btn('👑 '+rkC.name+' (+2❄)','takeFork(3)','gold')+
  '</div>';
 }
 let cardsHTML='<div class="rw-cards">'+g.options.map(i=>compactRewardCardHTML(i)).join('')+'</div>';
 let footHTML='<div class="rw-foot">'+voiceBtnHTML('fixed icon-btn')+(g.cash?btn('↻ Reroll ('+g.cash+')','reroll()'):'')+(g.trade?btn('Trade Oldest','trade()'):'')+btn('My Build ('+run.build.length+')','buildView()')+'</div>';
 page('reward',hdrHTML+forkHTML+cardsHTML+footHTML,'page-in reward-screen');
 if(g.options.some(i=>cards[i].rank==4)){sound('rare');burst(innerWidth/2,innerHeight*.3,'gold',140)}
 if(announce&&(pref.auto||!g.mode&&pref.kidsRead!==false))say(g.options.map(i=>reading(cards[i])).join(' '))
}
function reroll(){if(!g.cash)return;g.cash--;g.roll++;g.options=offers(run,g);save();reward()}
function trade(){let next=offers(run,{...g,roll:g.roll+101})[0];run.build.shift();run.build.push(next);discover(next);g.trade=false;save();reward();notify('Received '+cards[next].name)}
function choose(i){
 if(view!='reward'||!g.options.includes(i))return;
 cancelVoice();discover(i);run.build.push(i);run.cash=g.cash;sound('rare');
 if(g.bonus){g.bonus=0;g.roll++;g.options=offers(run,g);save();reward();return}
 run.level++;newStage()
}
function back(){
 if(peek){hideBoost();return}
 if(view=='play')pause();else if(view=='pause')play();else if(['guide','build','settings'].includes(view)&&prevView!='home'&&run)resumeRun();else if(view!='home'&&view!='winning')home()
}
function pause(){
 if(!g)return;save();page('pause','<h2>Flight paused</h2><div class=panel><p id=code></p><p>'+modes[g.mode]+' • Stage '+g.level+' ('+(g.boardName||'Classic')+')</p><h2>'+fmt(g.score)+' / '+fmt(g.target)+'</h2><p>'+g.lines+' lines • '+g.moves+' moves • '+g.cash+' rerolls</p>'+btn('▶ Resume','play()','hot')+'</div><div class=row>'+btn('🎵 '+curTrack().name+' ⏭','nextTrack()')+btn('Settings','settings()')+btn('Build','buildView()')+'</div><div class=row>'+btn('Save & exit','home()')+btn('Restart stage','lose()')+'</div>');$('code').textContent='Seed • '+run.seed
}
function guide(){
 prevView=view;page('guide',btn('‹ Back','back()')+'<h2>Flight School & Glossary</h2><p>'+tutorialText+'</p>'+btn('🔊','tutorial()')+
 '<div class=panel><small>4-Gem Strategy, Floor Tiles & Boss Counter-Play</small><p><b>The 4 Gems:</b> Ruby (Octagon), Topaz (Cushion), Emerald (Step-Cut), and Sapphire (Diamond).</p><p><b>Scoring Rules:</b> Placing blocks pays <b>10 per block</b> (+5 adjacent matches & bonuses). Completing a row or column pays <b>20 per block</b>, <b>30 per block</b> if all 4 Gems are included, or <b>40 per block</b> if every block is the same Gem!</p><p><b>Terrain / Floor Tiles (tap any tile on the board to inspect!):</b><br>• <b>⭐ Star Tile [ON LINE CLEAR]:</b> Clear a line or blast through it for +120 pts & ×1.5 boost (does not fire on placement).<br>• <b>⚡ Conduit [ON LINE CLEAR]:</b> Clear a line or blast through it to strike its entire column with Lightning.<br>• <b>🔒 Vault Tile [ON LINE CLEAR]:</b> Clear a line or blast through it for +200 pts & +1 Card Reroll.<br>• <b>🌀 Warp Link [ON PLACEMENT]:</b> Paired pads—placing a gem on either pad immediately paints the linked pad’s gem the same color.<br>• <b>❄️ Frost Armor [ON LINE CLEAR]:</b> Takes 2 clears to break (cracks into a half-wedge first).</p><p><b>Boss Counter-Play:</b> Every Boss can be beaten normally, or countered for a huge bonus (Monochrome lifts Eclipse, Quad breaks Prism, clearing Meteor target deflects +1,000, multi-clear triggers Slingshot, etc.)!</p><p><b>Active Gadgets (Max 3):</b> ✨ <b>Wild Spark</b> turns 20% of regular board blocks into random Special Blocks • 🎨 <b>Gem Painter</b> repaints a tray piece • ✂️ <b>Block Splitter</b> trims a 3+ piece into a domino • 🧲 <b>Gem Magnet</b> groups your top Gem color together.</p><p><b>Triangle Fusion:</b> Join two halves into one square! Same-color fusions spark <b>Pure Fusion</b> (+140 bonus & extra boost). Two-color fusions count as both colors.</p></div>'+
 names.map((n,i)=>'<div class="card riso-card" style="--rare:#1d9ba3"><div class="riso-top"><span class="riso-tag">SPECIAL BLOCK</span>'+btn('🔊','speakSpecial('+i+')','riso-spk')+'</div><div class="riso-frame">'+cardArtSVG(0,i)+'</div><div class="riso-body"><h3>'+n+'</h3><p>'+effects[i]+'.</p></div></div>').join('')+btn('Back','back()'))
}

// #19 Role-Grouped Build Screen with Run MVP Crown
function buildView(){
 prevView=view;
 let mvp=mvpCardId(),ids=uniqueBuildIds(),byRole={};
 for(let id of ids){let r=cards[id].role||'BONUS';if(!byRole[r])byRole[r]=[];byRole[r].push(id)}
 let sections=Object.entries(byRole).map(([role,list])=>'<div class="role-hdr">'+role+' ('+list.length+')</div>'+list.map(i=>cardHTML(i,false,i===mvp)).join('')).join('');
 page('build',btn('‹ Back','back()')+'<h2>Your Build ('+run.build.length+' cards)</h2><p>Active Gadgets: '+countActivePowers(run.build)+' / 3</p>'+sections)
}
let vaultRole='ALL';
function setVaultRole(r){vaultRole=r;vault()}
function vault(){
 let foundCards=data.found.filter(i=>cards[i]);
 let roles=['ALL',...new Set(foundCards.map(i=>cards[i].role))];
 let list=vaultRole=='ALL'?foundCards:foundCards.filter(i=>cards[i].role==vaultRole);
 let pills='<div class="vault-pills">'+roles.map(r=>btn(r,"setVaultRole('"+r+"')",vaultRole==r?'hot':'')).join('')+'</div>';
 page('vault',btn('‹ Home','home()')+'<h2>Star vault • '+foundCards.length+'/'+cards.length+'</h2><p>Collect a boost to add it here. Filter by role below.</p>'+pills+(list.length?list.map(i=>cardHTML(i)).join(''):'<p>No boosts found in this role yet.</p>'))
}
function isSeedPinned(seed,mode){return (data.pinned||[]).some(p=>p.seed==seed&&p.mode==mode)}
function togglePinSeed(seed,mode){
 if(!Array.isArray(data.pinned))data.pinned=[];
 let idx=data.pinned.findIndex(p=>p.seed==seed&&p.mode==mode);
 if(idx>=0){data.pinned.splice(idx,1);notify('Unpinned seed '+seed)}
 else{data.pinned.unshift({seed,mode});data.pinned=data.pinned.slice(0,20);notify('★ Pinned favorite seed '+seed)}
 save();records();
}
function playPinnedSeed(seed,mode){
 setup(mode);
 if($('seed'))$('seed').value=seed;
 notify('Loaded favorite seed '+seed+' • pick a pilot!');
}
function records(){
 let pinnedHTML=(data.pinned||[]).length?'<h2>★ Pinned Seeds</h2>'+data.pinned.map(p=>'<div class=panel><b>'+p.seed+'</b> • '+modes[p.mode]+'<div class="pin-row">'+btn('▶ Play Seed',"playPinnedSeed('"+p.seed.replace(/'/g,'')+"',"+p.mode+")",'hot')+btn('★ Unpin',"togglePinSeed('"+p.seed.replace(/'/g,'')+"',"+p.mode+")")+'</div></div>').join(''):'';
 page('records',btn('‹ Home','home()')+'<h2>Flight records</h2>'+modes.map((n,i)=>'<div class=panel>'+n+'<p>'+fmt(data.high[i][0])+' pts • Stage '+data.high[i][1]+'</p></div>').join('')+
 pinnedHTML+
 '<small>Achievements</small><p>'+data.awards.join(' • ')+'</p><h2>Recent flights</h2>'+data.history.map((a,i)=>{
  let cleanSeed=String(a.seed||'ORBIT').replace(/'/g,'');
  let pinned=isSeedPinned(cleanSeed,a.mode);
  return '<div class=panel>'+modes[a.mode]+' • '+fmt(a.total)+' pts<p>Stage '+a.level+' • '+a.moves+' moves • '+a.lines+' lines • '+a.fails+' retries</p><div class="pin-row"><small id=s'+i+'></small><div>'+btn(pinned?'★ Pinned':'☆ Pin',"togglePinSeed('"+cleanSeed+"',"+a.mode+")",pinned?'gold':'')+' '+btn('▶ Play',"playPinnedSeed('"+cleanSeed+"',"+a.mode+")",'hot')+'</div></div></div>';
 }).join(''));
 data.history.forEach((a,i)=>{if($('s'+i))$('s'+i).textContent='Seed '+a.seed})
}
function theme(){document.body.style.setProperty('--glow',['#5332a5','#147e8d','#b84176'][pref.theme]);document.body.style.setProperty('--night',['#100931','#031935','#290b28'][pref.theme])}

// #20 Tabbed Settings (Audio, Visuals, Assists) + High-Contrast Grid & Left-Handed Dock
function setTrack(idx){pref.track=idx;step=0;nextBeat=0;save();audioOn();settings(true);notify('🎵 '+(idx<0?'Auto-Mix ('+TRACKS.length+' tracks)':TRACKS[idx].name+' • '+TRACKS[idx].style))}
function nextTrack(){let next=(curTrackIdx()+1)%TRACKS.length;pref.track=next;step=0;nextBeat=0;save();audioOn();pause();notify('🎵 '+TRACKS[next].name+' ('+TRACKS[next].style+')')}
function setSettingsTab(t){setTab=t;settings(true)}
function settings(keepPrev=false){
 if(!keepPrev)prevView=view;
 let tabs='<div class="row tab-row">'+[['audio','Audio'],['visuals','Visuals'],['assists','Assists']].map(([k,lbl])=>btn(lbl,"setSettingsTab('"+k+"')",setTab==k?'hot':'')).join('')+'</div>';
 let body='';
 if(setTab=='audio'){
  let trackBtns='<button class="track-btn'+(pref.track<0?' gold':'')+'" onclick="setTrack(-1)"><b>🔀 Auto-Mix</b><small>Rotates all '+TRACKS.length+' tracks</small></button>'+
   TRACKS.map((tr,idx)=>'<button class="track-btn'+(pref.track==idx?' gold':'')+'" onclick="setTrack('+idx+')"><b>'+tr.name+'</b><small>'+tr.style+' • '+tr.bpm+' BPM</small></button>').join('');
  body='<div class=panel>'+[['music','Music'],['sound','Effects volume'],['voice','Speech volume']].map(([k,t])=>'<label class=row>'+t+'<input type=range min=0 max=1 step=.01 value='+pref[k]+' oninput="pref.'+k+'=+this.value;this.nextSibling.textContent=Math.round(this.value*100);save()"><span>'+Math.round(pref[k]*100)+'</span></label>').join('')+'</div>'+
       '<div class=panel><small>Soundtrack ('+TRACKS.length+' tracks • tap to play)</small><div class="track-grid">'+trackBtns+'</div></div>'+
       '<div class=panel>'+[['voiceOn','Voice / Spoken audio'],['auto','Read all cards • all modes'],['kidsRead','Read all cards • Kids'],['vibe','Haptics']].map(([k,t])=>'<label class=row>'+t+'<input type=checkbox '+(pref[k]??true?'checked':'')+' onchange="pref.'+k+'=this.checked;if(!pref.voiceOn)cancelVoice();save()"></label>').join('')+'</div>'+
       btn('🔊 Test voice','tutorial()');
 }else if(setTab=='visuals'){
  body='<div class=panel>'+[['fx','Particles'],['rate','Special % • new run']].map(([k,t])=>'<label class=row>'+t+'<input type=range min=0 max='+(k=='rate'?40:1)+' step='+(k=='rate'?1:.01)+' value='+pref[k]+' oninput="pref.'+k+'=+this.value;this.nextSibling.textContent=Math.round(this.value*'+(k=='rate'?1:100)+');save()"><span>'+Math.round(pref[k]*(k=='rate'?1:100))+'</span></label>').join('')+'</div>'+
       '<div class=panel>'+[['motion','Motion & hit-stop'],['flash','Flashes'],['hiContrast','High-contrast board grid'],['symbols','Gem color symbols'],['near','Show near-line pips']].map(([k,t])=>'<label class=row>'+t+'<input type=checkbox '+(pref[k]??true?'checked':'')+' onchange="pref.'+k+'=this.checked;save()"></label>').join('')+'</div>'+
       '<small>Themes & Soundscapes • all unlocked</small><div class=row>'+['Orbit','Lagoon','Berry'].map((n,i)=>btn(n,'pref.theme='+i+';theme();save();settings(true)',pref.theme==i?'gold':'')).join('')+'</div>';
 }else{
  body='<div class=panel>'+[['leftHand','Left-handed bottom dock'],['hints','Kids hints'],['undo','Kids undo']].map(([k,t])=>'<label class=row>'+t+'<input type=checkbox '+(pref[k]??true?'checked':'')+' onchange="pref.'+k+'=this.checked;save()"></label>').join('')+'</div>'+btn(data.tutorialDone?'🎓 Replay 3-Move Tutorial':'🎓 3-Move Tutorial Active (Stage 1)','replayTutorial()');
 }
 page('settings',btn('‹ Back','back()')+'<h2>Flight controls</h2>'+tabs+body+'<div style="margin-top:12px">'+btn('Done','back()','hot')+'</div>')
}
function suspendGame(){cancelVoice();if(view=='play')pause();save();ac?.suspend()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendGame();else last=performance.now()});
window.onresize=fit;theme();home();let lastSec=0;
function frame(t){
 let dt=Math.max(0,(t-last)/1000);last=now=t;
 if(view=='play'&&g&&g.mode==2&&!peek&&!talking&&!document.hidden){
  let frozen=g.ice;if(tick(g,dt))lose();else{
   if(frozen&&!g.ice){sound('thaw');burst(innerWidth*.73,boardRect.top-34,'#8ceaff',55)}
   clockUI();if(t-lastSec>=1000){save();lastSec=t}}
 }
 render(t);music();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
