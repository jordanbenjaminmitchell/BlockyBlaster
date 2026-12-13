'use strict';
const range=n=>Array.from({length:n},(_,i)=>i), all=range(100), lines=range(20).map(i=>range(10).map(j=>i<10?10*i+j:10*j+i-10)),
colors=['Ruby','Orange','Sun','Mint','Blue','Violet','Pink'],paint=['#ff405e','#ff852b','#ffdf32','#25efad','#34bbff','#a871ff','#ff69d3'],
names='Bomb|Moon|Star|Lightning|Rainbow|Gold|Diamond|Fire|Ice|Black Hole|Multiplier|Clone|Magnet|Mystery|Portal|Rocket|Crystal|Meteor|Wildcard|Treasure|Sun|Comet|Laser|Ghost|Echo|Lucky|Jelly|Supernova|Paint|Galaxy|Hourglass|Chrono Crystal|UFO'.split('|'),
icons=Array.from('💣🌙⭐⚡🌈🪙💎🔥❄🕳✖👯🧲🎁🌀🚀🔮☄🃏💰☀💫🔦👻🔊🍀🍮🌟🎨🌌⌛🧊🛸'),
effects='Blast nearby squares|Triple the next star in this move|Earn 150 bonus points|Strike a column|Fill a missing color and win 70|Bank 125 points|Multiply this move by 1.5|Burn connected gems of your color|Double payouts of nearby gems hit next|Swallow two rings|Double the move|Copy the previous special payout|Pull in a matching gem in every row|Win a surprise prize|Open a blast at the opposite square|Explode the whole row and both fins|Earn points for empty spaces|Crash into a random patch|Match the most common color|Cash in all special hits|Shoot rays in eight directions|Cut down the main diagonal through you|Slice across the other diagonal|Clear the farthest occupied corner|Repeat the last line prize|Sometimes win 1500|Gather all matching wobbling gems|Detonate every special|Paint neighbors your color|Harvest your color everywhere|Add two seconds|Release four seconds|Beam up the fullest column for triple points'.split('|');
const copy=x=>JSON.parse(JSON.stringify(x)), hash=s=>Array.from(String(s)).reduce((a,c)=>Math.imul(a^c.charCodeAt(),16777619)>>>0,2166136261),
rnd=(g,n)=>Math.floor(((g.r=(Math.imul(1664525,g.r)+1013904223)>>>0)/4294967296)*n),pick=(g,a)=>a[rnd(g,a.length)],
X=i=>i%10,Y=i=>Math.floor(i/10),dist=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j)),ring=(i,d=1)=>all.filter(j=>Math.max(Math.abs(X(i)-X(j)),Math.abs(Y(i)-Y(j)))<=d),
near=all.map(i=>all.filter(j=>dist(i,j)==1)),corner=[0,9,90,99],edge=i=>[0,9].includes(X(i))||[0,9].includes(Y(i)),
norm=p=>{let x=Math.min(...p.map(a=>a.x)),y=Math.min(...p.map(a=>a.y));return p.map(a=>({...a,x:a.x-x,y:a.y-y}))},
rot=p=>norm(p.map(a=>({...a,x:-a.y,y:a.x,h:a.h?a.h%4+1:0}))),
width=p=>1+Math.max(...p.map(a=>a.x)),height=p=>1+Math.max(...p.map(a=>a.y)),shapes=[];
for(let code of '1 11 111 11/1 11/11 1111 111/01 111/1 11/011 11111 111/101 111/11 111/001/001 010/111/010 111/111 111/010/111 111/101/111 111/111/111 11/011/001 011/11/01 1111/01 111/01/01 11/01/011 1111/0011 11/11/11/1 1111/1111 01/111/1 111/001/011 11/01/01/011'.split(' ')){
 let p=code.split('/').flatMap((r,y)=>Array.from(r,(c,x)=>c=='1'?{x,y,h:0}:null).filter(Boolean));
 for(let i=0;i<4;i++,p=rot(p)){
 let key=p.map(a=>a.x+10*a.y).sort().join();if(!shapes.some(t=>t.key==key)){p.key=key;shapes.push(p)}
 }}
// A diagonal seam can end a bar, a stair or a corner.
const wedges=[];
for(let pattern of [[[0,0,0],[1,0,1]],[[0,0,0],[1,0,4],[0,1,2]],[[0,0,0],[1,0,0],[2,0,1]],[[0,0,2],[1,0,0],[1,1,1]]]){
 let p=pattern.map(([x,y,h])=>({x,y,h}));for(let k=0;k<4;k++){wedges.push(p);p=rot(p)}
}
const cards=[],groups=['Spectrum','Forge','Lines','Score','Shapes','Chains','Board','Market','Rescue','Rules','Clock'],ranks=['Common','Uncommon','Rare','Epic','Legendary'];
let group=0;
function card(name,desc,event,fn,icon=group,rank){
 let id=cards.length;cards.push({id,name,desc,event,fn,icon,group,rank:rank??[0,1,0,2,1,3,0,2,1,4][id%10]})
}
function emit(g,event,e={}){
 for(let id of g.build){let c=cards[id];if(c.event==event&&c.fn(g,e)!==false&&!g.lit.includes(id))g.lit.push(id)}
}
const has=(g,name)=>g.build.some(id=>cards[id].name==name),occupied=g=>all.filter(i=>g.b[i]),count=(a,f)=>a.filter(f).length,
mark=(g,s)=>g.next.push(s),add=(g,n)=>g.base+=n,boost=(g,n)=>g.mul*=n,
hit=(g,a)=>{for(let i of a)if(g.b[i]&&!g.seen[i]){g.seen[i]=1;g.queue.push(i)}},
time=(g,t)=>{if(g.mode!=2)return;g.clock+=t;g.gain+=t;if(has(g,'Déjà Vu')&&g.prevTime&&rnd(g,4)==0){g.clock+=g.prevTime;g.gain+=g.prevTime}g.prevTime=t},
freeze=(g,t)=>{if(g.mode!=2)return;g.ice+=t+(has(g,'Snowball Effect')?g.freezes*.25:0);g.freezes++;g.echoIce=has(g,'Temporal Echo')&&rnd(g,4)==0?t:0};
function tick(g,dt){
 g.elapsed+=dt;let f=Math.min(dt,g.ice);g.ice-=f;dt-=f;
 if(!g.ice&&g.echoIce){g.ice=g.echoIce;g.echoIce=0;let q=Math.min(dt,g.ice);dt-=q;g.ice-=q}
 let rate=g.boss=='Time Eater'&&Math.floor(g.elapsed/6)%2?1.45:g.boss=='Chronos'?(Math.floor(g.elapsed/5)%2?1.4:.65):1;
 g.clock-=dt*rate*(has(g,'Time Dilation')?.8:1);
 if(g.clock<=0&&!g.saved&&has(g,'Last Second')){g.clock+=5;g.saved=true}
 return g.clock<=0
}
function tile(g,c,h=0){
 let s=g.next.length?g.next.shift():rnd(g,100)<g.rate?pick(g,g.mode==2?range(33):range(30).concat(32)):-1;
 return {c,h,s}
}
function deal(g){
 let c=rnd(g,7),h=rnd(g,4)+1,split=g.moves==0&&g.level==1||rnd(g,5)==0;
 g.tray=range(3).map(k=>{
 let p=split&&k<2?[{x:0,y:0,h:k?(h+1)%4+1:h}]:pick(g,shapes.slice(0,Math.min(shapes.length,12+g.level*6)));
 if(!g.moves&&g.level==1&&k==2)p=shapes[3];
 if(g.level>=3&&k==2&&rnd(g,5)==0)p=pick(g,wedges);
 let mono=rnd(g,5),color=rnd(g,3)?c:rnd(g,7);
 return p.map(a=>({...a,...tile(g,mono?color:rnd(g,7),a.h)}))
 });
 g.rotated=false;emit(g,'deal');
}
function valid(g,p,x,y){
 if(!p||x<0||y<0)return false;
 for(let a of p){
 if(x+a.x>9||y+a.y>9)return false;let b=g.b[x+a.x+10*(y+a.y)];
 if(b&&!g.ghost&&!(b.h&&a.h&&Math.abs(b.h-a.h)==2))return false
 }return true
}
function mirror(p){
 return norm(p.map(a=>({...a,x:-a.x,h:[0,2,1,4,3][a.h||0]})))
}
// A move may exist only after turning. Do not spend a rescue in that case.
function turnFit(g){
 let m=best(g);if(m)return {m,turns:0};
 for(let k=0;k<3;k++){
 let p=g.tray[k];if(!p)continue;
 for(let turns=1;turns<=3;turns++){
 p=rot(p);let tray=g.tray.slice();tray[k]=p;
 m=best({...g,tray},k);if(m)return {m,p,turns}
 }
 }
 return null
}
function best(g,slot){
 let best=-Infinity,m=null,r=lines.map(l=>count(l,i=>g.b[i]&&!g.b[i].h));
 g.tray.forEach((p,k)=>{if(!p||slot!=null&&slot!=k)return;
 for(let i of all){let x=X(i),y=Y(i);if(!valid(g,p,x,y))continue;
 let v=0,d={};for(let a of p){let j=i+a.x+a.y*10;
 if(g.b[j])v+=a.h?5000:-10;
 for(let l of [Y(j),10+X(j)]){let n=d[l]=(d[l]??r[l])+1;v+=n==10?1500:n*n}
 v+=edge(j)?3:0;for(let b of near[j])if(g.b[b])v+=g.b[b].c==a.c?9:1}
 if(v>best){best=v;m=[k,x,y]}
 }});return m
}
function special(g,i,a){
 let s=a.s,b=g.b,H=l=>hit(g,l),A=n=>add(g,n),row=lines[Y(i)],col=lines[10+X(i)],same=j=>b[j]?.c==a.c,diag=sign=>all.filter(j=>X(j)-X(i)==sign*(Y(j)-Y(i)));
 if(s==15)g.rocketRow=Y(i);g.hits++;g.tally[s]=(g.tally[s]||0)+1;let start=g.base;
 A(45);emit(g,'special',{s,i,a,row,col});
 switch(s){
 case 0:H(ring(i));break;case 1:g.moon=true;break;case 2:A(g.moon?450:150);g.moon=false;break;
 case 3:H(col);break;case 4:A(70);break;case 5:A(125);break;case 6:boost(g,1.5);break;
 case 7:{let path=new Set([i]);for(let q of path)near[q].filter(same).forEach(j=>path.add(j));H(path);break}
 case 8:ring(i).forEach(j=>g.cold[j]=1);if(g.boss=='Frozen Titan')A(500);break;
 case 9:H(ring(i,2));break;case 10:boost(g,2);break;case 11:A(g.lastSpecial||75);break;
 case 12:H(lines.slice(0,10).map(l=>l.find(same)));break;case 13:A(rnd(g,501));break;
 case 14:H(ring(99-i));break;case 15:H(row.concat(near[i]));break;
 case 16:A((100-occupied(g).length)*3);break;case 17:H(ring(rnd(g,100)));break;
 case 18:A(90);break;case 19:A(g.hits*85);break;
 case 20:H([...row,...col,...diag(1),...diag(-1)]);break;case 21:H(diag(1));break;case 22:H(diag(-1));break;
 case 23:H(corner.filter(j=>b[j]).sort((u,v)=>dist(v,i)-dist(u,i)).slice(0,1));break;
 case 24:A(g.lastLine||60);break;case 25:A(rnd(g,5)?50:1500);break;case 26:H(all.filter(j=>b[j]?.s==26));break;
 case 27:H(all.filter(j=>b[j]?.s>=0));break;case 28:ring(i).forEach(j=>{if(b[j])b[j].c=a.c});break;
 case 29:H(all.filter(same));break;case 30:time(g,2);break;case 31:time(g,4);break;
 case 32:{let l=lines.slice(10).sort((u,v)=>count(v,j=>b[j])-count(u,j=>b[j]))[0];H(l);A(40*count(l,j=>b[j]));g.beam=X(l[0]);break}
 }g.lastSpecial=g.base-start
}
function clear(g,l,n){
 let cells=l.map(i=>g.b[i]),cs=cells.map(a=>a.c),freq=range(7).map(c=>count(cs,k=>k==c));
 cells.forEach((a,k)=>{if(a.s==4||a.s==18){freq[cs[k]]--;cs[k]=freq.indexOf(a.s==4?Math.min(...freq):Math.max(...freq));freq[cs[k]]++}});
 let max=Math.max(...freq),c=freq.indexOf(max),unique=freq.filter(Boolean).length,alt=unique==2&&cs.every((v,k)=>!k||v!=cs[k-1]),
 factor=max==10?10:max==9?5:unique==7?4:max==8?3:alt?2:max>=5?1.5:1;
 if(g.boss=='Rainbow Tyrant')factor*=unique==1?.2:1.6;
 if(g.boss=='Lunar Eclipse'&&c==g.dim)factor*=.4;
 if(g.boss=='Black Hole'&&g.lines%3==2)factor=0;
 if(n<10&&max==10){if(g.royals.includes(c))boost(g,3);g.royals.push(c)}
 let e={l,n,row:n<10,cells,cs,freq,max,c,unique,alt,factor,raw:100};
 g.lines++;emit(g,'line',e);g.lastLine=e.raw*e.factor;add(g,g.lastLine);g.patterns.push([unique==1?'ROYAL '+colors[c]:unique==7?'RAINBOW':alt?'ALTERNATING':max>=5?max+' '+colors[c]:'LINE',e.factor]);
 g.prev=e;hit(g,l)
}
function move(g,k,x,y){
 let p=g.tray[k];if(!valid(g,p,x,y))throw Error('invalid move');
 let pos=p.map(a=>x+a.x+10*(y+a.y)),e={p,pos,k,x,y,n:p.length,w:width(p),h:height(p)};
 Object.assign(g,{base:0,mul:1,extra:0,hits:0,joins:0,queue:[],seen:{},tally:{},cold:{},lit:[],gone:[],patterns:[],royals:[],gain:0,rocketRow:-1,beam:-1,matches:0,moon:false});
 g.moves++;if(g.mode==1)g.left--;g.tray[k]=null;emit(g,'before',e);
 pos.forEach((i,j)=>{let a={...p[j]},b=g.b[i];
 if(b&&a.h&&Math.abs(a.h-b.h)==2){a.h=0;g.joins++;a.other=b;a.joinH=p[j].h;add(g,85);if(a.s<0){a.s=b.s;a.other.s=-1}}
 g.b[i]=a;add(g,a.h?5:10);for(let q of near[i])if(g.b[q]?.c==a.c){add(g,4);g.matches++}
 });
 g.ghost=false;if(g.boss=='Giant Planet')g.base*=p.length<4?.5:2;
 emit(g,'place',e);
 let full=range(20).filter(n=>lines[n].every(i=>g.b[i]&&!g.b[i].h));g.multi=full.length;
 if(g.multi){g.combo++;g.dry=0;for(let n of full)clear(g,lines[n],n);boost(g,(1+.5*(g.multi-1))*(1+.25*(g.combo-1)));emit(g,'clear',e)}
 else{g.dry++;if(!g.shield)g.combo=0;g.shield=false;emit(g,'miss',e)}
 if(g.multi)g.charge=Math.min(3,(g.charge||0)+g.multi);
 if(g.armed){let i=pos[0];special(g,i,{c:g.b[i].c,s:g.armed});g.armed=0}
 for(let i of g.queue){let a=g.b[i];if(!a)continue;
 if(g.armor[i]){delete g.armor[i];g.b[i].h=1;continue}
 g.b[i]=null;g.gone.push([i,a.c,a.s]);add(g,g.cold[i]?40:20);
 if(a.s>=0)special(g,i,a);if(a.other?.s>=0)special(g,i,a.other)}
 if(g.hits>1)boost(g,1+.15*(g.hits-1));emit(g,'end',e);
 if(!g.tray.some(Boolean)){
 if(g.boss=='Meteor Shower'){let i=rnd(g,100);if(!g.b[i])g.b[i]=tile(g,rnd(g,7))}
 deal(g)}
 let raw=Math.max(1,Math.round(Math.min(1e280,g.base*(g.mul+g.extra))));
 let points=BigInt(raw)*BigInt(g.scale);g.points=String(points);g.score=String(BigInt(g.score)+points);
 g.lastMove=g.elapsed;if(g.multi)g.lastClear=g.elapsed;
 return g
}
