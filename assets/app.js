'use strict';
const screenEl=$('screen'),defaults={music:.16,sound:.42,voice:1,auto:false,near:true,undo:true,hints:true,symbols:false,motion:true,flash:true,fx:1,vibe:true,theme:0,rate:9};
let data=JSON.parse(localStorage.orbit||'null')||{high:[['0',0],['0',0],['0',0]],found:[],history:[],awards:[],pref:{}},pref=Object.assign({},defaults,data.pref),
 run=data.run,g=run?.g,view='',prevView='',undoState=null,action='',speech=0,talking=false,ac,step=0,nextBeat=0,last=0,toastTimer,waiting=false;
function save(){data.pref=pref;if(run)run.g=g;data.run=run;localStorage.orbit=JSON.stringify(data)}
function notify(t){$('toast').hidden=false;$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2100)}
function cancelVoice(){speech++;talking=false;if(window.Android)Android.stop();else window.speechSynthesis?.cancel()}
function speechDone(id,bad){if(id==speech){talking=false;last=performance.now();if(bad)notify('Check English voice data in Android settings')}}
function say(t){
 cancelVoice();if(!pref.voice)return;let id=speech;talking=true;
 if(window.Android)Android.speak(t,pref.voice,id);
 else if(window.speechSynthesis){let u=new SpeechSynthesisUtterance(t);u.volume=pref.voice;u.onend=()=>speechDone(id);u.onerror=()=>speechDone(id,true);speechSynthesis.speak(u)}
 else speechDone(id,true);
 setTimeout(()=>{if(id==speech&&talking){cancelVoice();notify('Voice stopped')}},Math.max(16000,t.length*125))
}
function reading(c){return c.name+'. '+c.desc}
function speakCard(i){say(reading(cards[i]))}
function speakSpecial(i){say(names[i]+'. '+effects[i]+'.')}
function audioOn(){if(!window.AudioContext)return;if(!ac)ac=new AudioContext();if(ac.state=='suspended')ac.resume()}
document.addEventListener('pointerdown',audioOn,true);
// Bach, WTC I, Prelude in C BWV 846, opening four measures, BGA vol. 14 (1866).
const prelude=[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76]];
function tone(f,v,d,fall=1,kind='sine'){
 if(!ac||!v||document.hidden)return;let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;
 o.type=kind;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*fall,t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(ac.destination);o.start();o.stop(t+d+.01)
}
function music(){
 if(!ac||!pref.music||talking||document.hidden||ac.currentTime<nextBeat)return;
 let on=view=='play',frozen=on&&g.ice,fast=on&&g.mode==2&&g.clock<12;
 let note=prelude[(step>>4)%4][[0,1,2,3,4,2,3,4][step%8]];step++;
 tone(440*2**((note-69)/12),pref.music*.24,frozen?.9:.45,1,frozen?'sine':'triangle');
 nextBeat=ac.currentTime+(frozen?.26:fast?.09:on?.165-Math.min(.06,g.combo*.012):.19)
}
function sound(type){
 let [f,r,d]=({pick:[310,2,.07],drop:[340,.32,.12],line:[540,2,.24],chain:[130,5,.4],ice:[2350,.35,.6],thaw:[1200,.14,.23],win:[430,4,.65],rare:[750,2,.39],record:[225,6,.5],match:[660,1.34,.14]})[type];
 tone(f,.27*pref.sound,d,r,'triangle');
 if(['chain','line','win','thaw','ice'].includes(type)){
 for(let j=0;j<6;j++)setTimeout(()=>tone(210+Math.random()*1200,.065*pref.sound,.15,.25,'sine'),30*j);
 if(type=='chain'||type=='line')prelude[0].slice(0,Math.min(5,2+(g?.combo||0))).forEach((n,i)=>setTimeout(()=>tone(440*2**((n-69)/12),pref.music*.27,.25),i*63))
 }
 if(pref.vibe&&window.Android&&type!='pick')Android.buzz(type=='drop'?13:32)
}
function fmt(n){let s=String(n);return s.length>10?s[0]+'.'+s.slice(1,4)+'e'+(s.length-1):Number(s).toLocaleString('en-US')}
function btn(t,f,cl=''){return '<button class="'+cl+'" onclick="'+f+'">'+t+'</button>'}
function page(v,html){
 peek=null;cancelVoice();view=v;drag=hint=null;action='';screenEl.className=pref.motion?'':'still';screenEl.innerHTML='<main>'+html+'</main>';screenEl.scrollTop=0;last=performance.now();labels=[];parts=[];fit()
}
function home(){
 page('home','<div class=cap>✦ &nbsp; THE ORBIT ARCADE &nbsp; ✦</div><div id=hero style="height:min(19vh,165px)"></div><h1>BLOCKY<br><b>BLASTER</b></h1><div style="height:3vh"></div>'+
 (run?btn('▶ Resume • '+modes[run.mode]+' '+run.level,'resumeRun()','gold'):'')+
 modes.map((n,i)=>btn('<i>'+['🌈','🚀','⏱'][i]+'</i><span>'+n+'<small>'+['Unlimited retries • spoken help','Limited moves • two retries','60 seconds • freeze the clock'][i]+'</small></span>›','setup('+i+')','mode m'+i)).join('')+
 '<div class=row>'+btn('✦ Vault','vault()')+btn('🏆 Runs','records()')+btn('⚙ Settings','settings()')+'</div>'+btn('🔊 How to play','tutorial()'))
}
const tutorialText='Tap a shape to turn it. Drag it to the board. Fill a row across or a column down to make it pop. Put two triangles with matching slanted sides in one square. Match colors for more points. Fill the score bar to win. Tap the light bulb for a hint.';
function tutorial(){say(tutorialText)}
let chosen=0;
const pilots=[['Sunny','Rocket Fuel'],['Cosmo','Alien Tax'],['Flurry','Frostbite'],['Pip','Shape Shifter'],['Nova','Star Split']];
function setup(i){
 chosen=i;page('setup','<h2>'+modes[i]+'</h2><p>'+['Build at your own pace. Try again as often as you like.','Beat 20 stages. Face a boss every fifth stage. Keep going in endless play.','Race to the goal. Ice builds can stop the clock.'][i]+'</p><div class=panel><small>Flight code • same settings replay the same run</small><br><br><input type=text id=seed maxlength=32 value="'+Math.random().toString(36).slice(2,9).toUpperCase()+'"></div><small>Choose your pilot</small>'+
 pilots.map(([name,n],j)=>{let locked=j>=2&&Math.max(...data.high.map(a=>a[1]))<(j-1)*2;return '<button class="mode m'+j%3+'" '+(locked?'disabled':'onclick="begin('+j+')"')+'><i>'+['☀️','🛸','❄️','🐙','🌟'][j]+'</i><span>'+name+'<small>'+(locked?'Reach stage '+(j-1)*2:cards.find(c=>c.name==n).desc)+'</small></span>▶</button>'}).join('')+
 (run?'<p>Starting a new flight retires your current run.</p>':'')+btn('Back','home()'))
}
function begin(j){
 if(run)archive('Retired');
 run={mode:chosen,level:1,seed:$('seed').value.trim()||'ORBIT',pilot:j,rate:pref.rate,build:[cards.find(c=>c.name==pilots[j][1]).id],cash:2,retries:2,total:'0',moves:0,lines:0,fails:0};
 discover(run.build[0]);newStage();if(!chosen)tutorial()
}
function discover(i){if(!data.found.includes(i))data.found.push(i)}
function newStage(){
 undoState=null;g=stage(run).start;run.phase='play';save();play()
}
function resumeRun(){if(run.phase=='reward')reward();else if(run.phase=='fail')failure();else play()}
let peek=null;
function belt(){
 let ids=[...new Set(run.build.slice().reverse())];
 $('belt').innerHTML=ids.map(i=>{
 let c=cards[i],n=run.build.filter(id=>id==i).length;
 return '<button class="token" data-id="'+i+'" aria-label="'+c.name+'" style="--tone:'+paint[Math.floor(i/33)%7]+'" onpointerenter="hoverBoost(event,'+i+')" onpointerleave="leaveBoost(event)" onclick="tapBoost('+i+')">'+cIcon(i)+(n>1?'<sup>×'+n+'</sup>':'')+'</button>'
 }).join('')+'<span>'+(ids.length<4?'Tap a boost for details':'')+'</span>'
}
function cIcon(i){return icons[cards[i].icon]+'<b>'+icons[i%33]+'</b>'}
function hideBoost(){if(!peek)return;peek=null;cancelVoice();last=performance.now();if($('inspect'))$('inspect').hidden=true}
function openBoost(i,pin){
 if(drag||view!='play')return;cancelVoice();peek={i,pin};
 let c=cards[i],n=run.build.filter(id=>id==i).length;
 $('inspect').innerHTML='<small>'+ranks[c.rank]+' • STACK ×'+n+'</small><h3>'+c.name+'</h3><p>'+c.desc+'</p>'+btn('🔊','speakCard('+i+')')+' '+btn('Close','hideBoost()','hot');
 $('inspect').hidden=false
}
function hoverBoost(e,i){if(e.pointerType=='mouse'&&!peek?.pin)openBoost(i,false)}
function leaveBoost(e){if(e.pointerType=='mouse'&&!peek?.pin)hideBoost()}
function tapBoost(i){if(peek?.pin&&peek.i==i)hideBoost();else openBoost(i,true)}
document.addEventListener('pointerdown',e=>{if(peek&&!e.target.closest('#rail'))hideBoost()},true);
function play(){
 page('play','');screenEl.innerHTML='<div id=game><div class=row>'+btn('Ⅱ','pause()','fixed')+'<strong id=level style="flex:1"></strong>'+btn('✦ '+run.build.length,'buildView()','fixed')+btn('🔊','tutorial()','fixed')+'</div><div id=stats><div><small id=goal></small><div id=num></div></div><div id=clock></div></div><div id=bar><div id=fill></div></div><div id=info></div><div id=rail><div id=belt></div><div id=inspect hidden></div></div><canvas id=board width=1000 height=1290></canvas><div id=tools class=row></div></div>';
 let canvas=$('board');bctx=canvas.getContext('2d');canvas.onpointerdown=down;canvas.onpointermove=pointer;canvas.onpointerup=up;canvas.onpointercancel=()=>drag=null;
 belt();fit();hud();draw();last=performance.now()
}
function hud(){
 if(pref.motion&&g.lit.length)for(let chip of $('belt').querySelectorAll('button'))if(g.lit.includes(+chip.dataset.id))chip.animate([{background:'#407693',transform:'scale(.88)'},{background:'#6652ca',transform:'scale(1)'}],{duration:550});

 $('level').textContent=(g.boss?'👑 '+g.level+' '+g.boss:'Stage '+g.level+(g.level>20?' ∞':' / 20'));
 $('goal').textContent='GOAL  '+fmt(g.target);$('num').textContent=fmt(g.score);
 $('fill').style.width=Math.min(100,Number(BigInt(g.score)*1000n/BigInt(g.target))/10)+'%';
 $('info').textContent=(g.ghost?'👻 Overlap • ':'')+'Combo '+g.combo+' • '+(g.rule||((g.armed?'Power ready':'Power '+g.charge+'/3')+' • '+(g.joins?'Fusion!':'Join halves'))); 
 $('tools').innerHTML=(g.mode==0&&pref.hints?btn('💡','suggest()'):'')+((g.mode==0&&pref.undo||g.undo)&&undoState?btn('↶','undo()'):'')+
 (g.turn&&!g.rotated?btn('⇋','arm(1)'):'')+(g.pocket?btn(g.hold?'📦':'＋📦','arm(2)'):'')+(g.swap?btn('🔄','utility(1)'):'')+(g.sweep?btn('🧹','utility(2)'):'')+
 btn((g.armed==15?'✓':'')+'🚀','charge(15)',g.charge==3?'gold':'')+btn((g.armed==32?'✓':'')+'🛸','charge(32)',g.charge==3?'hot':'')+btn('📖','guide()');clockUI()
}
function charge(type){
 if(g.armed){g.charge=3;g.armed=0}
 else if(g.charge<3){notify('Clear '+(3-g.charge)+' more lines to power up');return}
 else {g.armed=type;g.charge=0;notify(type==15?'Next piece blasts its row!':'Next piece calls the UFO!')}
 hud();save()
}
function clockUI(){
 let c=$('clock'),t=g.mode==0?'∞ tries':g.mode==1?g.left+' moves • ♥ '+run.retries:(g.ice?'❄ '+g.ice.toFixed(1)+' / ':'⏱ ')+Math.ceil(g.clock)+'s';
 if(c.textContent!=t)c.textContent=t;
 screenEl.className=(pref.motion?'':'still ')+(g.ice?'frozen':g.mode==2&&g.clock<10&&pref.flash?'danger':'')
}
function arm(k){action=k;notify(k==1?'Tap a piece to mirror it':'Tap a piece to pocket or swap')}
function utility(i){
 if(i==1&&g.swap){g.swap--;deal(g)}else if(i==2&&g.sweep){g.sweep--;corner.flatMap(i=>ring(i)).forEach(i=>g.b[i]=null)}
 action='';hint=drag=null;undoState=null;check()
}
function suggest(){let fit=turnFit(g);if(fit){if(fit.turns){g.tray[fit.m[0]]=fit.p;save()}hint=fit.m;notify('Try the glowing piece');say('Try the glowing piece on its shadow.')}else check()}
function down(e){
 if(drag||view!='play')return;let r=boardRect=$('board').getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*1000/r.width,k=Math.floor(x/333.34);
 if(y<1000||!g.tray[k])return;
 hint=null;
 if(action==1){g.tray[k]=mirror(g.tray[k]);g.rotated=true;action='';check();return}
 if(action==2){let p=g.tray[k];g.tray[k]=g.hold||null;g.hold=p;if(!g.tray.some(Boolean))deal(g);action='';check();return}
 e.currentTarget.setPointerCapture(e.pointerId);drag={id:e.pointerId,k,x,y,sx:e.clientX,sy:e.clientY};sound('pick')
}
function pointer(e){
 if(!drag||e.pointerId!=drag.id)return;
 let r=boardRect,p=g.tray[drag.k],x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*1000/r.width;
 drag.x=x;drag.y=y-95;drag.m=null;if(y<0||y>1090||x< -35||x>1035)return;
 let a=(x-20)/96-width(p)/2,b=(y-115)/96-height(p)/2,m=1.13;
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
 let u=Math.round(a)+dx,v=Math.round(b)+dy,d=Math.hypot(a-u,b-v);
 if(d<m&&valid(g,p,u,v)){drag.m=[drag.k,u,v];m=d}}
}
function up(e){
 if(!drag||drag.id!=e.pointerId)return;
 if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<10){
 let k=drag.k;drag=null;hint=null;g.tray[k]=rot(g.tray[k]);sound('match');save();hud();if(!turnFit(g))$('info').innerHTML=btn('No fit • retry stage','lose()');return
 }
 pointer(e);let m=drag.m;drag=null;if(!m)return;
 let [k,x,y]=m;placed=g.tray[k].map(a=>x+a.x+10*(y+a.y));stamp=now;
 undoState=copy(g);let frozen=g.ice;move(g,...m);run.moves++;run.lines+=g.multi;
 if(!frozen&&g.ice)sound('ice');else sound(g.matches?'match':'drop');celebrate();check()
}
function undo(){
 if(!undoState)return;let old=g;g=undoState;undoState=null;if(g.mode!=0)g.undo=Math.max(0,g.undo-1);
 if(g.mode==2){g.clock=Math.min(old.clock,g.clock);g.ice=Math.min(old.ice,g.ice);g.elapsed=old.elapsed}
 hint=drag=null;save();hud()
}
function check(){
 if(g.lit.length&&view=='play'&&$('num')&&pref.motion)$('num').animate([{transform:'scale(1.12)',color:'#fff894'},{transform:'scale(1)',color:'white'}],{duration:280});
 if(BigInt(g.score)>=BigInt(g.target)){win();return}
 if(g.mode==1&&g.left<=0){if(g.rescue){g.rescue--;g.left=3;notify('Rescue! Three more moves')}else return lose()}
 let fit=turnFit(g),noFit=!fit;if(fit?.turns)notify('Tap a piece to rotate it into a fit');if(noFit){
 if(g.mode==2||g.rescue){if(g.mode!=2)g.rescue--;g.b.fill(null);g.armor={};notify('Orbit reset • clear board')}
 else if(g.swap||g.sweep||g.turn&&!g.rotated||g.pocket||undoState&&(g.undo||g.mode==0&&pref.undo)){notify('No fit • use a tool or retry');$('info').innerHTML=btn('Retry stage','lose()')}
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
 g.options=offers(run,g);g.bonus=g.bonus||+(g.level%6==0);g.trade=g.trade||g.level%7==0;
 for(let [n,test] of [['First light',true],['Boss breaker',g.boss],['Twenty worlds',g.level>=20],['Star collector',data.found.length>=20],['Millionaire',BigInt(run.total)>=1000000n],['Deep freeze',g.freezes>=5]])if(test&&!data.awards.includes(n))data.awards.push(n);
 save();view='winning';cancelVoice();sound('win');burst(innerWidth/2,innerHeight*.4,'#ffe060',120);setTimeout(()=>{if(view=='winning')reward()},pref.motion?780:0)
}
function lose(){run.fails++;updateRecord();run.phase='fail';save();failure()}
function failure(){
 let over=g.mode==1&&run.retries==0;
 page('fail','<div style="font-size:75px;margin-top:12vh">'+(over?'🌌':'🌙')+'</div><h2>'+(over?'Flight complete':'So close!')+'</h2><p>'+fmt(g.score)+' / '+fmt(g.target)+' • Stage '+g.level+'</p><div class=panel>'+(over?btn('See records','finish()','gold'):btn('↻ Try again '+(g.mode==1?' • '+run.retries+' left':''),'retry()','hot'))+'</div>'+btn('Home','home()'));
 if(!g.mode)say('Good try! Tap the green arrow to try again.')
}
function retry(){if(g.mode==1)run.retries--;newStage()}
function archive(reason){if(run.phase!='reward')updateRecord();data.history.unshift({reason,seed:run.seed,mode:run.mode,level:run.level,total:String(BigInt(run.total)+(run.phase=='reward'?0n:BigInt(g.score))),moves:run.moves,lines:run.lines,fails:run.fails,build:run.build});data.history=data.history.slice(0,100);run=g=null;save()}
function finish(){archive('Finished');records()}
function cardHTML(i,select=false){
 let c=cards[i],color=['#9cd9ff','#83ffb4','#55d9ff','#db9dff','#ffda59'][c.rank],n=run?.build.filter(a=>a==i).length||0;
 return '<div class=card style="--rare:'+color+';--wash:'+paint[Math.floor(i/33)%7]+'49"><div class=medal>'+icons[c.icon]+'<b>'+icons[i%33]+'</b></div><article><small>'+ranks[c.rank]+(n?' • ×'+n:'')+'</small><h3>'+c.name+'</h3><p>'+c.desc+'</p>'+(select?btn('Choose','choose('+i+')','hot'):'')+'</article>'+btn('🔊','speakCard('+i+')')+'</div>'
}
function reward(){
 let announce=g.readKey!==g.roll;g.readKey=g.roll;
 page('reward','<small>STAGE '+g.level+' COMPLETE • '+fmt(g.score)+'</small><h2>'+(g.level==20?'🏆 Endless unlocked':g.bonus?'Choose two boosts!':'Choose a boost')+'</h2>'+
 g.options.map(i=>cardHTML(i,true)).join('')+'<div class=row>'+(g.cash?btn('↻ Reroll • '+g.cash,'reroll()'):'')+(g.trade?btn('Trade oldest','trade()'):'')+btn('My build','buildView()')+'</div>');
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
 if(view=='play')pause();else if(view=='pause')play();else if(['guide','build','settings'].includes(view)&&prevView!='home')resumeRun();else if(view!='home'&&view!='winning')home()
}
function pause(){
 if(!g)return;save();page('pause','<h2>Flight paused</h2><div class=panel><p id=code></p><p>'+modes[g.mode]+' • Stage '+g.level+'</p><h2>'+fmt(g.score)+' / '+fmt(g.target)+'</h2><p>'+g.lines+' lines • '+g.moves+' moves • '+g.cash+' rerolls</p>'+btn('▶ Resume','play()','hot')+'</div><div class=row>'+btn('Settings','settings()')+btn('Build','buildView()')+btn('Guide','guide()')+'</div><div class=row>'+btn('Save & exit','home()')+btn('Restart stage','lose()')+'</div>');$('code').textContent='Seed • '+run.seed
}
function guide(){
 prevView=view;page('guide',btn('‹ Back','back()')+'<h2>Flight school</h2><p>'+tutorialText+'</p>'+btn('🔊','tutorial()')+
 '<div class=panel>Color prizes<p>5 alike ×1.5 • alternating ×2 • 8 alike ×3 • rainbow ×4 • 9 alike ×5 • all alike ×10</p><p>A joined tile uses the top color. Both special powers fire. A glowing line shows a clear. Charge one pip per line. At three, tap 🚀 to blast the next piece’s row or 🛸 to beam up the busiest column. Tap again to disarm.</p><p>↶ Undo • Tap a piece to rotate 90°. ⇋ Mirror • 📦 Pocket • 🔄 New tray • 🧹 Clear corners</p></div>'+
 names.map((n,i)=>'<div class=card style="--rare:#614cb3;--wash:#3e307e"><div class=medal>'+icons[i]+'</div><article><h3>'+n+'</h3><p>'+effects[i]+'.</p></article>'+btn('🔊','speakSpecial('+i+')')+'</div>').join('')+btn('Back','back()'))
}
function buildView(){prevView=view;page('build',btn('‹ Back','back()')+'<h2>Your build</h2>'+[...new Set(run.build)].map(i=>cardHTML(i)).join(''))}
function vault(){page('vault',btn('‹ Home','home()')+'<h2>Star vault • '+data.found.length+'/275</h2><p>Collect a boost to add it here.</p>'+data.found.map(i=>cardHTML(i)).join(''))}
function records(){
 page('records',btn('‹ Home','home()')+'<h2>Flight records</h2>'+modes.map((n,i)=>'<div class=panel>'+n+'<p>'+fmt(data.high[i][0])+' pts • Stage '+data.high[i][1]+'</p></div>').join('')+
 '<small>Achievements</small><p>'+data.awards.join(' • ')+'</p><h2>Recent flights</h2>'+data.history.map((a,i)=>'<div class=panel>'+modes[a.mode]+' • '+fmt(a.total)+' pts<p>Stage '+a.level+' • '+a.moves+' moves • '+a.lines+' lines • '+a.fails+' retries</p><small id=s'+i+'></small></div>').join(''));
 data.history.forEach((a,i)=>$('s'+i).textContent='Seed '+a.seed)
}
function theme(){document.body.style.setProperty('--glow',['#5332a5','#147e8d','#b84176'][pref.theme]);document.body.style.setProperty('--night',['#100931','#031935','#290b28'][pref.theme])}
function settings(){
 prevView=view;page('settings',btn('‹ Back','back()')+'<h2>Flight controls</h2><div class=panel>'+
 [['music','Music'],['sound','Effects volume'],['voice','Speech volume'],['fx','Particles'],['rate','Special % • new run']].map(([k,t])=>'<label class=row>'+t+'<input type=range min=0 max='+(k=='rate'?40:1)+' step='+(k=='rate'?1:.01)+' value='+pref[k]+' oninput="pref.'+k+'=+this.value;this.nextSibling.textContent=Math.round(this.value*'+(k=='rate'?1:100)+');save()"><span>'+Math.round(pref[k]*(k=='rate'?1:100))+'</span></label>').join('')+'</div><div class=panel>'+
 [['auto','Read all cards • all modes'],['kidsRead','Read all cards • Kids'],['motion','Motion and shake'],['flash','Flashes'],['vibe','Haptics'],['symbols','Color symbols'],['near','Show near lines'],['hints','Kids hints'],['undo','Kids undo']].map(([k,t])=>'<label class=row>'+t+'<input type=checkbox '+(pref[k]??true?'checked':'')+' onchange="pref.'+k+'=this.checked;save()"></label>').join('')+'</div><small>Themes • unlock at stages 3 and 8</small><div class=row>'+['Orbit','Lagoon','Berry'].map((n,i)=>Math.max(...data.high.map(a=>a[1]))>=[0,3,8][i]?btn(n,'pref.theme='+i+';theme();save()'):'🔒').join('')+'</div>'+btn('🔊 Test voice','tutorial()')+' '+btn('Done','back()'))
}
function suspendGame(){cancelVoice();if(view=='play')pause();save();ac?.suspend()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendGame();else last=performance.now()});
window.onresize=fit;theme();home();let lastSec=0;
function frame(t){
 let dt=Math.max(0,(t-last)/1000);last=now=t;
 if(view=='play'&&g.mode==2&&!peek&&!talking&&!document.hidden){
 let frozen=g.ice;if(tick(g,dt))lose();else{
 if(frozen&&!g.ice){sound('thaw');burst(innerWidth*.73,boardRect.top-34,'#8ceaff',55)}
 clockUI();if(t-lastSec>=1000){save();lastSec=t}}
 }
 render(t);music();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
