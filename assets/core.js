'use strict';
const range=n=>Array.from({length:n},(_,i)=>i),
NUM_GEMS=4,
colors=['Ruby','Topaz','Emerald','Sapphire'],
paint=['#ff3e5e','#ffce30','#22e6a2','#36b2ff'],
names='Bomb|Moon|Star|Lightning|Rainbow|Gold|Diamond|Fire|Ice|Black Hole|Multiplier|Clone|Magnet|Mystery|Portal|Rocket|Crystal|Meteor|Wildcard|Treasure|Sun|Comet|Laser|Ghost|Echo|Lucky|Jelly|Supernova|Paint|Galaxy|Hourglass|Chrono Crystal|UFO'.split('|'),
icons=Array.from('💣🌙⭐⚡🌈🪙💎🔥❄🕳✖👯🧲🎁🌀🚀🔮☄🃏💰☀💫🔦👻🔊🍀🍮🌟🎨🌌⌛🧊🛸'),
effects='Blast nearby squares|Triple the next star in this move|Earn 150 bonus points|Strike a column|Fill a missing gem color and win 70|Bank 125 points|Boost this move by 1.5x|Burn connected gems of the same color|Double payouts of nearby gems hit next|Swallow two rings|Double the move|Copy the previous special payout|Pull in a matching gem in every row|Win a surprise prize|Open a blast at the opposite square|Explode the whole row and both fins|Earn points for empty spaces|Crash into a random patch|Match the most common gem color|Cash in all special hits|Shoot rays in eight directions|Cut down the main diagonal through you|Slice across the other diagonal|Clear the farthest occupied corner|Repeat the last line prize|Sometimes win 1500|Gather all matching wobbling gems|Detonate every special|Paint neighbors your gem color|Harvest your gem color everywhere|Add two seconds|Release four seconds|Beam up the fullest column for triple points'.split('|');

// 20 Shaped Boards (10x10 to 14x14), each ~96-120 active cells
const BOARD_SPECS=[
 ['Classic Orbit',10,()=>true],
 ['Cosmic X',14,(x,y)=>Math.abs(x-y)<=2||Math.abs(x+y-13)<=2],
 ['Star Pyramid',14,(x,y)=>y>=2&&y<=13&&Math.abs(x-6.5)<=((y-1)*0.46+1.15)],
 ['Diamond Core',14,(x,y)=>Math.abs(x-6.5)+Math.abs(y-6.5)<=7&&x>=1&&x<=12&&y>=1&&y<=12],
 ['Nebula Cross',12,(x,y)=>(x>=3&&x<=8)||(y>=3&&y<=8)],
 ['Time Hourglass',12,(x,y)=>Math.abs(x-5.5)<=Math.abs(y-5.5)+1.6],
 ['Saturn Ring',11,(x,y)=>!(x>=4&&x<=6&&y>=4&&y<=6)],
 ['Octagon Deck',11,(x,y)=>Math.abs(x-5)+Math.abs(y-5)<=8],
 ['Twin Bridges',12,(x,y)=>x<=2||x>=9||(y>=2&&y<=4)||(y>=7&&y<=9)],
 ['Crescent Moon',14,(x,y)=>Math.hypot(x-6.5,y-6.5)<=6.8&&Math.hypot(x-10.2,y-6.5)>=4.3],
 ['Starship Bow',14,(x,y)=>y>=1&&y<=12&&(Math.abs(x-6.5)<=y*0.58+1.3)&&(y<=9||Math.abs(x-6.5)>=2.2)],
 ['Orbit Donut',13,(x,y)=>{let d=Math.hypot(x-6,y-6);return d<=6.25&&d>=2.15}],
 ['Butterfly Wings',13,(x,y)=>Math.abs(y-6)<=Math.abs(x-6)*0.78+1.85],
 ['Asteroid Belt',14,(x,y)=>Math.abs(x-y)<=4.2&&x+y>=2&&x+y<=24],
 ['Crown Nebula',12,(x,y)=>y>=5||(x<=2&&y>=1)||(x>=9&&y>=1)||(x>=4&&x<=7&&y>=2)],
 ['Twin Moons',14,(x,y)=>Math.hypot(x-4,y-6.5)<=4.15||Math.hypot(x-9,y-6.5)<=4.15],
 ['Rocket Pad',13,(x,y)=>(x>=3&&x<=9&&y>=2&&y<=11)||(x>=4&&x<=8&&y==1)||(x>=5&&x<=7&&y==0)||(y>=9&&y<=12&&(x<=2||x>=10))],
 ['Clover Cluster',12,(x,y)=>Math.hypot(x-3.5,y-3.5)<=3.4||Math.hypot(x-7.5,y-3.5)<=3.4||Math.hypot(x-3.5,y-7.5)<=3.4||Math.hypot(x-7.5,y-7.5)<=3.4],
 ['Solar Shield',12,(x,y)=>y>=1&&y<=11&&(y<=6||(Math.abs(x-5.5)<=11.2-y+0.8))&&!(y==1&&(x==0||x==11))],
 ['Galaxy Spiral',12,(x,y)=>(y<=2&&x<=8)||(y>=9&&x>=3)||(x>=3&&x<=8&&y>=3&&y<=8)||(x<=2&&y>=3&&y<=7)||(x>=9&&y>=4&&y<=8)]
];

function buildBoardGeo(id,name,S,fn){
 let mask=range(S*S).map(i=>fn(i%S,Math.floor(i/S))?1:0);
 let active=range(S*S).filter(i=>mask[i]);
 let rowLines=range(S).map(y=>range(S).map(x=>y*S+x).filter(i=>mask[i]));
 let colLines=range(S).map(x=>range(S).map(y=>y*S+x).filter(i=>mask[i]));
 let allLines=[...rowLines,...colLines];
 let nearMap=range(S*S).map(i=>{
  if(!mask[i])return [];
  let x=i%S,y=Math.floor(i/S),out=[];
  for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let nx=x+dx,ny=y+dy;if(nx>=0&&nx<S&&ny>=0&&ny<S&&mask[ny*S+nx])out.push(ny*S+nx)}
  return out
 });
 let edgeSet=new Set(active.filter(i=>nearMap[i].length<4));
 let pickCorner=(tx,ty)=>active.slice().sort((a,b)=>Math.hypot(a%S-tx,Math.floor(a/S)-ty)-Math.hypot(b%S-tx,Math.floor(b/S)-ty))[0];
 let corners=[...new Set([pickCorner(0,0),pickCorner(S-1,0),pickCorner(0,S-1),pickCorner(S-1,S-1)])];
 let mid=(S-1)/2;
 let sortedCenter=active.slice().sort((a,b)=>Math.hypot(a%S-mid,Math.floor(a/S)-mid)-Math.hypot(b%S-mid,Math.floor(b/S)-mid));
 let center=sortedCenter[0], center4=sortedCenter.slice(0,4);
 return {id,name,S,mask,active,lines:allLines,near:nearMap,corner:corners,edgeSet,center,center4};
}

const BOARDS=BOARD_SPECS.map(([n,s,fn],id)=>buildBoardGeo(id,n,s,fn));
let curGeo=BOARDS[0], S=curGeo.S, all=curGeo.active, lines=curGeo.lines, near=curGeo.near, corner=curGeo.corner, centerCell=curGeo.center, center4=curGeo.center4;

function useBoard(g){
 let id=typeof g=='number'?g:(g?.board||0);
 let geo=BOARDS[id]||BOARDS[0];
 if(geo===curGeo)return geo;
 curGeo=geo;S=geo.S;all=geo.active;lines=geo.lines;near=geo.near;corner=geo.corner;centerCell=geo.center;center4=geo.center4;
 return geo;
}

const copy=x=>JSON.parse(JSON.stringify(x)), hash=s=>Array.from(String(s)).reduce((a,c)=>Math.imul(a^c.charCodeAt(),16777619)>>>0,2166136261),
rnd=(g,n)=>Math.floor(((g.r=(Math.imul(1664525,g.r)+1013904223)>>>0)/4294967296)*n),pick=(g,a)=>a[rnd(g,a.length)],
X=i=>i%S,Y=i=>Math.floor(i/S),dist=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j)),
ring=(i,d=1)=>all.filter(j=>Math.max(Math.abs(X(i)-X(j)),Math.abs(Y(i)-Y(j)))<=d),
edge=i=>curGeo.edgeSet.has(i),
reflect=i=>{let r=S*S-1-i;return curGeo.mask[r]?r:i},
norm=p=>{let x=Math.min(...p.map(a=>a.x)),y=Math.min(...p.map(a=>a.y));return p.map(a=>({...a,x:a.x-x,y:a.y-y}))},
rot=p=>norm(p.map(a=>({...a,x:-a.y,y:a.x,h:a.h?a.h%4+1:0}))),
width=p=>1+Math.max(...p.map(a=>a.x)),height=p=>1+Math.max(...p.map(a=>a.y)),shapes=[];

for(let code of '1 11 111 11/1 11/11 1111 111/01 111/1 11/011 11111 111/101 111/11 111/001/001 010/111/010 111/111 111/010/111 111/101/111 111/111/111 11/011/001 011/11/01 1111/01 111/01/01 11/01/011 1111/0011 11/11/11/1 1111/1111 01/111/1 111/001/011 11/01/01/011'.split(' ')){
 let p=code.split('/').flatMap((r,y)=>Array.from(r,(c,x)=>c=='1'?{x,y,h:0}:null).filter(Boolean));
 for(let i=0;i<4;i++,p=rot(p)){
 let key=p.map(a=>a.x+10*a.y).sort().join();if(!shapes.some(t=>t.key==key)){p.key=key;shapes.push(p)}
 }}
const wedges=[];
for(let pattern of [[[0,0,0],[1,0,1]],[[0,0,0],[1,0,4],[0,1,2]],[[0,0,0],[1,0,0],[2,0,1]],[[0,0,2],[1,0,0],[1,1,1]]]){
 let p=pattern.map(([x,y,h])=>({x,y,h}));for(let k=0;k<4;k++){wedges.push(p);p=rot(p)}
}

// Role labels per group for clear card tags
const cards=[],
groups=['Gem Color','Special Forge','Line Craft','Score Surge','Tray Control','Special Chain','Board Mastery','Market','Active & Rescue','Wild Rules','Cosmic Clock'],
groupRoles=['COLOR PAYOFF','SPECIAL FORGE','LINE BONUS','SCORE BOOST','TRAY CONTROL','SPECIAL CHAIN','BOARD BONUS','MARKET','ACTIVE TOOL','WILD RULE','CLOCK'],
ranks=['Common','Uncommon','Rare','Epic','Legendary'];
let group=0;
function card(name,desc,event,fn,icon=group,rank,role){
 let id=cards.length;
 cards.push({id,name,desc,event,fn,icon,group,role:role||groupRoles[group]||'BONUS',rank:rank??[0,1,0,2,1,3,0,2,1,4][id%10]})
}


function isActivePower(c){return !!c&&(c.role=='ACTIVE TOOL'||c.group==8)}
function countActivePowers(build){return [...new Set(build||[])].filter(id=>isActivePower(cards[id])).length}

function emit(g,event,e={}){
 useBoard(g);
 if(!g.cardHits)g.cardHits={};
 for(let id of g.build){
  let c=cards[id],b0=g.base||0,m0=g.mul||1,x0=g.extra||0;
  if(c.event==event&&c.fn(g,e)!==false){
   if(!g.lit.includes(id))g.lit.push(id);
   g.cardHits[id]=(g.cardHits[id]||0)+1;
   if(g.steps){
    let db=(g.base||0)-b0,dm=(g.mul||1)/Math.max(1e-9,m0),dx=(g.extra||0)-x0;
    if(db>0||dm>1.01||dx>0.01)g.steps.push({id,name:c.name,db:Math.round(db),dm:dm>1.01?Number(dm.toFixed(2)):0,dx:dx>0.01?Number(dx.toFixed(2)):0});
   }
  }
 }
}
const has=(g,name)=>g.build.some(id=>cards[id].name==name),occupied=g=>{useBoard(g);return all.filter(i=>g.b[i])},count=(a,f)=>a.filter(f).length,
mark=(g,s)=>g.next.push(s),add=(g,n)=>g.base+=n,boost=(g,n)=>g.mul*=n,
hit=(g,a)=>{useBoard(g);for(let i of a)if(i>=0&&i<S*S&&curGeo.mask[i]&&g.b[i]&&!g.seen[i]){g.seen[i]=1;g.queue.push(i)}},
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
 return {c:c%NUM_GEMS,h,s}
}
function deal(g){
 useBoard(g);
 let pool=shapes.slice(0,Math.min(shapes.length,12+g.level*6));
 if(g.banBig)pool=pool.filter(p=>p.length<=4);
 if(!pool.length)pool=shapes.slice(0,12);
 let c=g.preferColor!=null&&rnd(g,3)?g.preferColor:rnd(g,NUM_GEMS);
 let h=rnd(g,4)+1,split=g.moves==0&&g.level==1||g.forceTri||rnd(g,5)==0;
 g.tray=range(3).map(k=>{
  let p=split&&k<2?[{x:0,y:0,h:k?(h+1)%4+1:h}]:pick(g,pool);
  if(!g.moves&&g.level==1&&k==2)p=shapes[3];
  if(g.level>=3&&k==2&&rnd(g,5)==0)p=pick(g,wedges);
  let mono=g.allMonoTray||rnd(g,6)>0;
  let color=(g.preferColor!=null&&rnd(g,2))?g.preferColor:(rnd(g,3)?c:rnd(g,NUM_GEMS));
  return p.map(a=>({...a,...tile(g,mono?color:rnd(g,NUM_GEMS),a.h)}))
 });
 g.rotated=false;emit(g,'deal');
}
function valid(g,p,x,y){
 useBoard(g);
 if(!p||x<0||y<0)return false;
 for(let a of p){
  let nx=x+a.x,ny=y+a.y;
  if(nx>=S||ny>=S)return false;
  let idx=nx+S*ny;
  if(!curGeo.mask[idx])return false;
  let b=g.b[idx];
  if(b&&!g.ghost&&!(b.h&&a.h&&Math.abs(b.h-a.h)==2))return false
 }return true
}
function mirror(p){
 return norm(p.map(a=>({...a,x:-a.x,h:[0,2,1,4,3][a.h||0]})))
}

// v4.1 3-Layer 3D Deck & Spatial Board Manipulations (strictly capped at max 3 layers)
function syncActiveLayer(g){
 if(!g||!g.layers||g.layers<=1||!g.layerBoards)return;
 g.layerBoards[g.layer]=g.b;
 if(g.layerArmors)g.layerArmors[g.layer]=g.armor;
}
function switchLayer(g,idx){
 if(!g||!g.layers||g.layers<=1||idx<0||idx>=g.layers||idx==g.layer)return false;
 syncActiveLayer(g);
 g.layer=idx;
 g.b=g.layerBoards[idx];
 if(g.layerArmors)g.armor=g.layerArmors[idx]||{};
 return true;
}
function hasAnyLayerFit(g){
 if(turnFit(g))return {layer:g.layer||0,fit:turnFit(g)};
 if(!g.layers||g.layers<=1||!g.layerBoards)return null;
 let orig=g.layer||0;
 for(let l=0;l<g.layers;l++){
  if(l==orig)continue;
  let probe={...g,b:g.layerBoards[l],armor:(g.layerArmors&&g.layerArmors[l])||{}};
  let f=turnFit(probe);
  if(f)return {layer:l,fit:f};
 }
 return null;
}
function applyBoardManip(g){
 useBoard(g);
 if(!g.manip||!g.manipUses||g.manipUses<=0)return false;
 if(g.manip=='rotate'){
  if(!occupied(g).length)return false;
  // Rotate all occupied blocks 90° clockwise onto valid active cells while conserving 100% of blocks
  let nextB=Array(S*S).fill(null),nextA={},overflow=[];
  for(let i of all){
   if(!g.b[i])continue;
   let nx=S-1-Y(i),ny=X(i),ni=ny*S+nx;
   let t={...g.b[i]};
   if(t.h)t.h=t.h%4+1;
   if(curGeo.mask[ni]&&!nextB[ni]){
    nextB[ni]=t;
    if(g.armor[i])nextA[ni]=g.armor[i];
   }else{
    overflow.push({i,t,a:g.armor[i]});
   }
  }
  for(let o of overflow){
   let dest=!nextB[o.i]?o.i:all.find(k=>!nextB[k]);
   if(dest!=null){nextB[dest]=o.t;if(o.a)nextA[dest]=o.a;}
  }
  g.b=nextB;g.armor=nextA;syncActiveLayer(g);g.manipUses--;return true;
 }
 if(g.manip=='gravity'){
  // Pull all unarmored blocks downward to the lowest open cell in each column
  let moved=0;
  for(let x=0;x<S;x++){
   for(let y=S-2;y>=0;y--){
    let i=y*S+x;
    if(!curGeo.mask[i]||!g.b[i]||g.armor[i])continue;
    let ty=y;
    while(ty+1<S&&curGeo.mask[(ty+1)*S+x]&&!g.b[(ty+1)*S+x])ty++;
    if(ty!=y){g.b[ty*S+x]=g.b[i];g.b[i]=null;moved++}
   }
  }
  if(!moved)return false;
  syncActiveLayer(g);g.manipUses--;return true;
 }
 return false;
}
function turnFit(g){
 useBoard(g);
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
 useBoard(g);
 let bestScore=-Infinity,m=null,r=lines.map(l=>count(l,i=>g.b[i]&&!g.b[i].h));
 g.tray.forEach((p,k)=>{if(!p||slot!=null&&slot!=k)return;
  for(let i of all){let x=X(i),y=Y(i);if(!valid(g,p,x,y))continue;
   let v=0,d={};for(let a of p){let j=i+a.x+a.y*S;
    if(g.b[j])v+=a.h?(g.b[j].c==a.c?5800:5000):-10;
    if(g.starTiles&&g.starTiles.includes(j))v+=35;
    for(let l of [Y(j),S+X(j)]){
     let len=lines[l].length;if(len<4)continue;
     let n=d[l]=(d[l]??r[l])+1;v+=n==len?1600:n*n*(10/len)
    }
    v+=edge(j)?3:0;for(let b of near[j])if(g.b[b])v+=g.b[b].c==a.c?12:1}
   if(v>bestScore){bestScore=v;m=[k,x,y]}
  }});return m
}

// Exact target cells for armed Rocket (15) or UFO (32) — works both before dragging & while hovering!
function armedTargetCells(g,preview=null){
 useBoard(g);
 if(!g.armed)return [];
 if(g.armed==32){
  let extra=new Set();
  if(preview){
   let [k,px,py]=preview,p=g.tray[k];
   if(p)p.forEach(a=>extra.add(px+a.x+S*(py+a.y)));
  }
  let col=lines.slice(S).filter(x=>x.length).sort((u,v)=>count(v,j=>g.b[j]||extra.has(j))-count(u,j=>g.b[j]||extra.has(j)))[0];
  return col?col.slice():[];
 }
 if(g.armed==15&&preview){
  let [k,px,py]=preview,p=g.tray[k];
  if(!p)return [];
  let i=px+p[0].x+S*(py+p[0].y);
  return [...new Set(lines[Y(i)].concat(near[i]))];
 }
 return [];
}

// #6 Chain-Reaction Blast Preview for hovered piece placements
function previewBlast(g,k,x,y){
 useBoard(g);
 let p=g.tray[k];if(!p)return [];
 let squares=p.map(a=>x+a.x+S*(y+a.y));
 let fullLines=lines.filter(l=>l.length>=4&&l.every(i=>squares.includes(i)?!p[squares.indexOf(i)].h||g.b[i]:g.b[i]&&!g.b[i].h));
 let out=new Set(g.armed?armedTargetCells(g,[k,x,y]):[]);
 if(!fullLines.length&&!out.size)return [];
 for(let l of fullLines){
  for(let i of l){
   let a=squares.includes(i)?p[squares.indexOf(i)]:g.b[i];
   if(!a||a.s<0)continue;
   let s=a.s;
   if(s==0)ring(i).forEach(j=>out.add(j));
   else if(s==3)lines[S+X(i)].forEach(j=>out.add(j));
   else if(s==9)ring(i,2).forEach(j=>out.add(j));
   else if(s==15)lines[Y(i)].concat(near[i]).forEach(j=>out.add(j));
   else if(s==20){lines[Y(i)].concat(lines[S+X(i)]).forEach(j=>out.add(j));all.filter(j=>Math.abs(X(j)-X(i))==Math.abs(Y(j)-Y(i))).forEach(j=>out.add(j))}
   else if(s==21)all.filter(j=>X(j)-X(i)==Y(j)-Y(i)).forEach(j=>out.add(j));
   else if(s==22)all.filter(j=>X(j)-X(i)==-(Y(j)-Y(i))).forEach(j=>out.add(j));
   else if(s==32){let col=lines.slice(S).filter(x=>x.length).sort((u,v)=>count(v,j=>g.b[j])-count(u,j=>g.b[j]))[0];if(col)col.forEach(j=>out.add(j))}
  }
 }
 return [...out];
}


// #5 Live Hover Score & Pattern Preview
function previewMove(g,k,x,y){
 useBoard(g);
 let p=g.tray[k];if(!p||!valid(g,p,x,y))return null;
 try{
  let sim=copy(g);
  move(sim,k,x,y);
  return {points:sim.points,multi:sim.multi,patterns:sim.patterns||[],clearLines:sim.clearLines||[],starHit:sim.starHit,pureJoins:sim.pureJoins,deflected:sim.deflected,allClear:sim.allClear};
 }catch(_){return null}
}

function special(g,i,a){
 useBoard(g);
 let s=a.s,b=g.b,H=l=>hit(g,l),A=n=>add(g,n),row=lines[Y(i)],col=lines[S+X(i)],same=j=>b[j]&&(b[j].c==a.c||b[j].c2==a.c),diag=sign=>all.filter(j=>X(j)-X(i)==sign*(Y(j)-Y(i)));
 if(s==15)g.rocketRow=Y(i);g.hits++;g.tally[s]=(g.tally[s]||0)+1;let start=g.base;
 A(45);emit(g,'special',{s,i,a,row,col});
 switch(s){
 case 0:H(ring(i));break;case 1:g.moon=true;break;case 2:A(g.moon?450:150);g.moon=false;break;
 case 3:H(col);if(g.boltCols)g.boltCols.push(X(i));break;case 4:A(70);break;case 5:A(125);break;case 6:boost(g,1.5);break;
 case 7:{let path=new Set([i]);for(let q of path)near[q].filter(same).forEach(j=>path.add(j));H(path);break}
 case 8:ring(i).forEach(j=>g.cold[j]=1);if(g.boss=='Frozen Titan')A(500);break;
 case 9:H(ring(i,2));break;case 10:boost(g,2);break;case 11:A(g.lastSpecial||75);break;
 case 12:H(lines.slice(0,S).map(l=>l.find(same)).filter(x=>x!=null));break;case 13:A(rnd(g,501));break;
 case 14:H(ring(reflect(i)));break;case 15:H(row.concat(near[i]));break;
 case 16:A((all.length-occupied(g).length)*3);break;case 17:H(ring(pick(g,all)));break;
 case 18:A(90);break;case 19:A(g.hits*85);break;
 case 20:H([...row,...col,...diag(1),...diag(-1)]);break;case 21:H(diag(1));if(g.slashes)g.slashes.push([i,1]);break;case 22:H(diag(-1));if(g.slashes)g.slashes.push([i,-1]);break;
 case 23:H(corner.filter(j=>b[j]).sort((u,v)=>dist(v,i)-dist(u,i)).slice(0,1));break;
 case 24:A(g.lastLine||60);break;case 25:A(rnd(g,5)?50:1500);break;case 26:H(all.filter(j=>b[j]?.s==26));break;
 case 27:H(all.filter(j=>b[j]?.s>=0));break;case 28:ring(i).forEach(j=>{if(b[j])b[j].c=a.c});break;
 case 29:H(all.filter(same));break;case 30:time(g,2);break;case 31:time(g,4);break;
 case 32:{let l=lines.slice(S).filter(x=>x.length).sort((u,v)=>count(v,j=>b[j])-count(u,j=>b[j]))[0];if(l){H(l);A(40*count(l,j=>b[j]));g.beam=X(l[0])}break}
 }g.lastSpecial=g.base-start
}

// 4-Gem Color-Driven Line Scoring: Monochrome x10, Near-Mono x5, Quad Spectrum (all 4 Gems) x4, Alternating x3, 6+ Alike x2!
function clear(g,l,n){
 useBoard(g);
 let cells=l.map(i=>g.b[i]),len=l.length,cs=cells.map(a=>a.c%NUM_GEMS),freq=range(NUM_GEMS).map(c=>count(cs,k=>k==c));
 // Dual-color fused triangles count for whichever of their two Gem colors boosts the line best
 cells.forEach((a,k)=>{
  if(a.c2!=null&&a.c2>=0&&a.c2!=a.c){
   let c2=a.c2%NUM_GEMS;
   if(freq[c2]>freq[cs[k]]){freq[cs[k]]--;cs[k]=c2;freq[cs[k]]++}
  }
 });
 cells.forEach((a,k)=>{if(a.s==4||a.s==18){freq[cs[k]]--;cs[k]=freq.indexOf(a.s==4?Math.min(...freq):Math.max(...freq));freq[cs[k]]++}});
 let max=Math.max(...freq),c=freq.indexOf(max),unique=freq.filter(Boolean).length,alt=unique==2&&cs.every((v,k)=>!k||v!=cs[k-1]),
 pure=max==len,nearPure=max==len-1,quad=unique==NUM_GEMS,
 perBlock=pure?40:quad?30:20,
 factor=1;
 // Stage Spotlight Gem bonus (+30%, or +40% for Nova)
 if(g.spotGem!=null&&c==g.spotGem){g.spotHits=(g.spotHits||0)+1;factor*=(g.pilot==5?1.4:1.3)}
 if(g.boss=='Rainbow Tyrant')factor*=unique==1?.25:1.6;
 if(g.boss=='Lunar Eclipse'&&!g.eclipseLifted&&c==g.dim)factor*=.4;
 if(g.boss=='Lunar Eclipse'&&!g.eclipseLifted&&pure){g.eclipseLifted=true;g.bossCounter='ECLIPSE LIFTED! +800';add(g,800)}
 if(g.boss=='Rainbow Tyrant'&&quad){g.bossCounter='PRISM BREAK! +900';add(g,900)}
 if((g.boss=='Time Eater'||g.boss=='Frozen Titan'||g.boss=='Chronos')&&(pure||quad)){g.bossCounter='TIME SURGE! +5s';time(g,5)}
 if(g.boss=='Black Hole'&&g.lines%3==2)factor=0;
 if(n<S&&pure){if(g.royals.includes(c))boost(g,3);g.royals.push(c)}
 let e={l,n,row:n<S,cells,cs,freq,max,c,unique,alt,factor,raw:len*perBlock,perBlock,len,pure,nearPure,quad};
 g.lines++;emit(g,'line',e);g.lastLine=Math.round(e.raw*e.factor);add(g,g.lastLine);
 g.patterns.push([pure?'ALL '+colors[c].toUpperCase()+' (×40)':quad?'ALL 4 COLORS (×30)':'LINE (×20)',perBlock/20*e.factor]);
 if(!g.lineCells)g.lineCells={};
 l.forEach(idx=>g.lineCells[idx]=1);
 if(!g.clearLines)g.clearLines=[];
 g.clearLines.push({cells:l.slice(),kind:pure?'pure':quad?'quad':'norm'});
 g.prev=e;hit(g,l)
}

function pickMeteorTarget(g){
 useBoard(g);
 let empty=all.filter(i=>!g.b[i]);
 g.meteorTarget=empty.length?pick(g,empty):-1;
}

function move(g,k,x,y){
 useBoard(g);
 let p=g.tray[k];if(!valid(g,p,x,y))throw Error('invalid move');
 let pos=p.map(a=>x+a.x+S*(y+a.y)),e={p,pos,k,x,y,n:p.length,w:width(p),h:height(p)};
 Object.assign(g,{base:0,mul:1,extra:0,hits:0,joins:0,pureJoins:0,dualJoins:0,queue:[],seen:{},lineCells:{},tally:{},cold:{},lit:[],steps:[],gone:[],patterns:[],clearLines:[],royals:[],gain:0,rocketRow:-1,beam:-1,boltCols:[],slashes:[],matches:0,moon:false,starHit:false,deflected:false,bossCounter:'',vaultCracked:false,conduitFired:false,frostBroken:0,phase2Now:false,eventFired:'',allClear:false});
 g.moves++;if(g.mode==1||g.mode==3)g.left--;g.tray[k]=null;emit(g,'before',e);
 pos.forEach((i,j)=>{let a={...p[j]},b=g.b[i];
  if(b&&a.h&&Math.abs(a.h-b.h)==2){
   a.h=0;g.joins++;a.other=b;a.joinH=p[j].h;
   if(a.c==b.c){g.pureJoins++;add(g,140);boost(g,1.35)}
   else{g.dualJoins++;a.c2=b.c;add(g,95)}
   if(g.pilot==3)add(g,100);
   if(a.s<0){a.s=b.s;a.other.s=-1}
  }
  g.b[i]=a;add(g,a.h?5:10);
  // Warp Pads (🌀): placing on Pad A paints Pad B the same Gem color (and vice versa)
  if(g.warpPads&&g.warpPads.length==2){
   let wIdx=g.warpPads.indexOf(i);
   if(wIdx>=0){let partner=g.warpPads[1-wIdx];if(g.b[partner])g.b[partner].c=a.c}
  }
  for(let q of near[i])if(g.b[q]&&(g.b[q].c==a.c||g.b[q].c2==a.c)){add(g,5);g.matches++}
 });
 g.ghost=false;if(g.boss=='Giant Planet')g.base*=p.length<4?.5:2;
 emit(g,'place',e);
 let full=range(lines.length).filter(n=>lines[n].length>=4&&lines[n].every(i=>g.b[i]&&!g.b[i].h));g.multi=full.length;
 if(g.multi){
  g.combo++;g.dry=0;for(let n of full)clear(g,lines[n],n);
  let multiBoost=1+.5*(g.multi-1);
  boost(g,multiBoost*(1+.25*(g.combo-1))*(g.pilot==2&&g.multi>=2?1.2:1));
  if(g.boss=='Giant Planet'&&g.multi>=2){g.bossCounter='GRAVITY SLINGSHOT! +800';add(g,800)}
  if(g.boss=='Cosmic Clock'&&g.combo>=3&&g.combo%3==0){g.left+=2;g.bossCounter='TIME LOOP! +2 MOVES'}
  emit(g,'clear',e);
 }else{g.dry++;if(!g.shield)g.combo=0;g.shield=false;emit(g,'miss',e)}
 if(g.multi)g.charge=Math.min(3,(g.charge||0)+g.multi);
 if(g.armed){let i=pos[0];special(g,i,{c:g.b[i].c,s:g.armed});g.armed=0}
 for(let i of g.queue){let a=g.b[i];if(!a)continue;
  // #12 Boss Counter-Play: Clearing Meteor Shower target square deflects it for +1,000 bonus!
  if(g.boss=='Meteor Shower'&&i==g.meteorTarget){g.deflected=true;g.bossCounter='METEOR DEFLECTED! +1,000';add(g,1000);g.meteorTarget=-1}
  if(g.armor[i]){
   delete g.armor[i];g.b[i].h=1;g.frostBroken=(g.frostBroken||0)+1;if(g.pilot==4){add(g,150);if(g.mode==2)freeze(g,1.5)}
   if(g.boss=='Frozen Galaxy'&&g.frostBroken==2){
    let extraFrost=Object.keys(g.armor).map(Number).slice(0,3);
    extraFrost.forEach(fi=>{delete g.armor[fi];if(g.b[fi])g.b[fi].h=1});
    g.bossCounter='ICEBREAK! +750';add(g,750);
   }
   continue;
  }
  // Star Floor Tiles ONLY fire when actually cleared in a row/column or blast!
  if(g.starTiles&&g.starTiles.includes(i)){g.starHit=true;add(g,120);boost(g,1.5)}
  // Conduit Floor Tiles (⚡): clearing through a Conduit fires Lightning down its column!
  if(g.conduitTiles&&g.conduitTiles.includes(i)){
   g.conduitFired=true;
   if(g.boltCols)g.boltCols.push(X(i));
   hit(g,lines[S+X(i)]);
  }
  // Vault Floor Tiles (🔒): clearing through a Vault cracks it open for +1 Reroll!
  if(g.vaultTiles&&g.vaultTiles.includes(i)){
   g.vaultTiles=g.vaultTiles.filter(v=>v!=i);
   g.cash=(g.cash||0)+1;g.vaultCracked=true;add(g,200);
  }
  g.b[i]=null;g.gone.push([i,a.c,a.s]);if(!g.lineCells[i])add(g,g.cold[i]?40:20);else if(g.cold[i])add(g,20);
  if(a.s>=0)special(g,i,a);if(a.other?.s>=0)special(g,i,a.other)}
 if(g.gone.length&&!occupied(g).length){g.allClear=true;add(g,1500)}
 if(g.hits>1){boost(g,1+.15*(g.hits-1));if(g.boss=='Black Hole'){g.bossCounter='HAWKING BURST! +900';add(g,900)}}
 emit(g,'end',e);
 if(!g.tray.some(Boolean)){
  if(g.boss=='Meteor Shower'){
   let target=g.meteorTarget>=0&&!g.b[g.meteorTarget]?g.meteorTarget:pick(g,all);
   if(target!=null&&!g.b[target])g.b[target]=tile(g,rnd(g,NUM_GEMS));
   pickMeteorTarget(g);
  }
  deal(g)
 }
 if(g.bossCounter){g.bossCountersHit=(g.bossCountersHit||0)+1;if(g.phase2)add(g,450)}
 // Dynamic Board Events (every 4 moves on stages with an active event)
 if(g.event&&g.moves>0&&g.moves%4==0){
  if(g.event=='Solar Wind'){
   let rows=lines.slice(0,S).filter(r=>r.some(i=>g.b[i]&&!g.armor[i])&&r.some(i=>!g.b[i]));
   if(rows.length){
    let row=pick(g,rows);
    for(let k=row.length-2;k>=0;k--){
     let a=row[k],b=row[k+1];
     if(g.b[a]&&!g.armor[a]&&!g.b[b]){g.b[b]=g.b[a];g.b[a]=null;}
    }
    g.eventFired='🌬️ SOLAR WIND SHIFT!';
   }
  }else if(g.event=='Crystal Bloom'){
   let open=all.filter(i=>!g.b[i]&&!(g.starTiles||[]).includes(i)&&!(g.conduitTiles||[]).includes(i)&&!(g.vaultTiles||[]).includes(i));
   if(open.length){
    let idx=pick(g,open);
    if(rnd(g,2)==0)g.starTiles.push(idx);else g.conduitTiles.push(idx);
    g.eventFired='💎 CRYSTAL BLOOM!';
   }
  }else if(g.event=='Gravity Pull'){
   let moved=0;
   for(let y0=S-2;y0>=0&&moved<5;y0--)for(let x0=0;x0<S&&moved<5;x0++){
    let a=y0*S+x0,b=(y0+1)*S+x0;
    if(curGeo.mask[a]&&curGeo.mask[b]&&g.b[a]&&!g.armor[a]&&!g.b[b]){g.b[b]=g.b[a];g.b[a]=null;moved++}
   }
   if(moved)g.eventFired='🌌 GRAVITY PULL!';
  }
 }
 let pts=BigInt(Math.max(1,Math.round(g.base*(g.mul+g.extra))))*BigInt(g.scale);
 g.points=String(pts);g.score=String(BigInt(g.score)+pts);if(pts>BigInt(g.bestMove||'0'))g.bestMove=String(pts);g.lastMove=g.elapsed;if(g.multi)g.lastClear=g.elapsed
 // Stage 10 (or Boss Rush Stage 5) Two-Phase Boss Finale shift at 50% target!
 if(g.boss&&!g.phase2&&(g.level%10==0||(g.mode==3&&g.level==5))&&g.target&&BigInt(g.target)>0n&&BigInt(g.score)*2n>=BigInt(g.target)){
  g.phase2=true;g.phase2Now=true;
  let pr={r:hash(String(g.r)+'|p2')},open=all.filter(i=>!g.b[i]);
  if(open.length){let i1=pick(pr,open);g.starTiles.push(i1);open=open.filter(x=>x!=i1)}
  if(open.length){let i2=pick(pr,open);g.conduitTiles.push(i2)}
 }
}
