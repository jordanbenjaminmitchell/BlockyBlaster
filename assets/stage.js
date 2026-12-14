const tileFixed=(c,s,h=0)=>({c:c%NUM_GEMS,s,h}),
bosses=['Lunar Eclipse','Rainbow Tyrant','Meteor Shower','Giant Planet','Frozen Galaxy','Black Hole','Cosmic Clock','Time Eater','Frozen Titan','Chronos'],
rules=[
 'One gem pays 40% (clear a Monochrome line to lift eclipse +800!)',
 'Mixed lines pay more, pure less (Quad Spectrum triggers Prism Break +900!)',
 'Rock falls between trays (clear target square to deflect +1,000!)',
 'Big pieces pay 2x, small half (2+ line clear triggers Slingshot +800!)',
 'Break frosted gems twice (break 2 frosts in 1 move for Icebreak +750!)',
 'Every 3rd line loses line prize (2+ specials trigger Hawking Burst +900!)',
 'Just four trays (3-move clear streak earns +2 moves!)',
 'Clock speeds up in waves (Pure or Quad clear adds +5s!)',
 'Ice hits pay 500 (Pure or Quad clear adds +5s!)',
 'Clock alternates speed (Pure or Quad clear adds +5s!)'
],
modes=['Kids Adventure','Score Attack','Cosmic Rush','Boss Rush'];

function pickBoardId(level,seed){
 if(level==1)return 0;
 let offset=hash(seed+'|boardOrder')%(BOARDS.length-1);
 return 1+((level-2+offset)%(BOARDS.length-1));
}

function initial(run,attempt=0){
 let {level,mode,seed,build,cash,pilot=0}=run,r=hash(seed+'|'+level+'|'+attempt),
 boardId=run.forceBoard!=null?run.forceBoard:pickBoardId(level,seed),
 geo=useBoard(boardId),
 id=mode==3?((hash(seed+'|br')+(level-1))%7):(level%5?-1:((Math.floor(level/5)-1)%(mode==2?10:mode==1?7:6))),
 baseRate=(run.rate??9)+(pilot==1?6:0),
 evList=['Solar Wind','Crystal Bloom','Gravity Pull'],
 stageEv=(level>=4||mode==3)?evList[(hash(seed+'|ev|'+level)+level)%evList.length]:'',
 g={level,mode,pilot,r,board:boardId,boardName:geo.name,S:geo.S,charge:pilot==0?3:2,build:build.slice(),cash,boss:bosses[id]||'',rule:rules[id]||'',event:stageEv,phase2:false,phase2Now:false,eventFired:'',bossCountersHit:0,b:Array(geo.S*geo.S).fill(null),armor:{},moves:0,score:'0',bestMove:'0',lines:0,scale:String(2n**BigInt(Math.floor((level-1)/2))),left:id==6?12:18+Math.min(6,Math.floor(level/3)*2),ice:0,elapsed:0,clock:60,freezes:0,combo:0,dry:0,next:[],lit:[],steps:[],rate:baseRate,undo:0,swap:0,sweep:0,rescue:0,merges:0,bonus:0,lastMove:-10,lastClear:-10,meteorTarget:-1,spotGem:0,spotHits:0,starTiles:[],conduitTiles:[],warpPads:[],vaultTiles:[],starHit:false,deflected:false,eclipseLifted:false,bossCounter:'',vaultCracked:false,conduitFired:false,painter:0,splitter:0,magnetTool:0,sparkTool:0,cardHits:{}};
 if(mode==2&&id>=0){id=[7,8,9,1,0,2,3,4,5,7][id];g.boss=bosses[id];g.rule=rules[id]}
 g.spotGem=rnd(g,NUM_GEMS);
 g.dim=rnd(g,NUM_GEMS);if(id==0)g.rule=colors[g.dim]+' pays 40% (clear Monochrome to lift +800!)';
 let c=rnd(g,NUM_GEMS);
 let openRows=lines.slice(0,S).filter(l=>l.length>=6);
 let starterRow=openRows[openRows.length-1]||openRows[0];
 if(starterRow){
  let fillN=Math.max(3,starterRow.length-4);
  for(let k=0;k<fillN;k++)g.b[starterRow[k]]=tileFixed(c,-1);
  g.b[starterRow[Math.min(2,fillN-1)]]=tileFixed(c,mode==2&&level==1?8:level==1?15:pick(g,[15,32,0,8,1]));
 }
 let scatter=Math.min(20,4+level);
 for(let j=0;j<scatter;j++){
  let i=pick(g,all);
  if(!g.b[i]){g.b[i]=tile(g,rnd(g,NUM_GEMS));if(id==4)g.armor[i]=1}
 }
 if(run.riskFrost>0){
  let empties=all.filter(i=>!g.b[i]);
  for(let f=0;f<Math.min(run.riskFrost,empties.length);f++){
   let idx=pick(g,empties);
   g.b[idx]=tileFixed(rnd(g,NUM_GEMS),-1);g.armor[idx]=1;
  }
 }
 // Tactical Floor Tiles: ★ Star Tiles (fire on line clear!), ⚡ Conduit Tiles (column Lightning on clear), 🌀 Warp Pads (color-link pair), 🔒 Vault Tile (+1 Reroll on clear)
 let floorPool=all.filter(i=>!g.b[i]);
 let takeTile=(arr)=>{if(!floorPool.length)return;let idx=pick(g,floorPool);arr.push(idx);floorPool=floorPool.filter(x=>dist(x,idx)>=3)};
 for(let st=0;st<2;st++)takeTile(g.starTiles);
 if(level>=2||mode==3)takeTile(g.conduitTiles);
 if(level>=3||mode==3)takeTile(g.vaultTiles);
 if(level>=2&&floorPool.length>=2){takeTile(g.warpPads);takeTile(g.warpPads);}
 if(id==4)occupied(g).filter(i=>!edge(i)).forEach(i=>g.armor[i]=1);
 if(id==8)g.next.push(8,8,8);
 if(g.boss=='Meteor Shower')pickMeteorTarget(g);
 // v4.1 3-Layer 3D Deck (max 3 layers) on Stages 3, 6, 9 (and Boss Rush S3), plus spatial manipulations on Stages 4 & 7
 g.layers=1;g.layer=0;g.layerBoards=null;g.layerArmors=null;g.manip='';g.manipUses=0;
 if((mode==3&&level==3)||(mode!=3&&[3,6,9].includes(level))){
  g.layers=3;g.layer=0;
  g.layerBoards=[g.b,Array(geo.S*geo.S).fill(null),Array(geo.S*geo.S).fill(null)];
  g.layerArmors=[g.armor,{},{}];
  // Seed a couple of starter gems on L2 & L3 so switching layers immediately feels alive
  for(let li=1;li<3;li++){
   for(let k=0;k<4;k++){let idx=pick(g,all);if(!g.layerBoards[li][idx])g.layerBoards[li][idx]=tile(g,rnd(g,NUM_GEMS))}
  }
 }else if(mode!=3&&level==4){g.manip='rotate';g.manipUses=2;}
 else if(mode!=3&&level==7){g.manip='gravity';g.manipUses=2;}
 emit(g,'start');deal(g);return g
}

function replay(start,path){
 useBoard(start);
 let g=copy(start);
 for(let m of path){if(g.mode==2&&tick(g,3))throw Error('time');if((g.mode==1||g.mode==3)&&!g.left)throw Error('moves');move(g,...m)}
 return g
}

function stage(run){
 for(let attempt=0;attempt<24;attempt++){
  let start=initial(run,attempt),g=copy(start),path=[],limit=g.mode==2?13:g.mode?g.left:18;
  for(let n=0;n<limit;n++){
   let m=best(g);if(!m)break;
   if(g.mode==2&&tick(g,3))break;
   path.push(m);move(g,...m)
  }
  if(path.length<Math.min(limit,9)&&attempt<23)continue;
  // Decoupled 10-Stage target curve anchored to UNBUFFED baseline so drafted powers genuinely carry you!
  let baseStart=initial({...run,build:[]},attempt),bg=copy(baseStart);
  for(let n=0;n<limit;n++){
   let bm=best(bg);if(!bm)break;
   if(bg.mode==2&&tick(bg,3))break;
   move(bg,...bm)
  }
  let baseVal=BigInt(bg.score),lvl=run.level,pct;
  if(g.mode==0){
   pct=BigInt(Math.min(86,46+lvl*4));
  }else if(g.mode==2){
   pct=BigInt(Math.min(180,62+lvl*11+(g.boss?14:0)));
  }else if(g.mode==3){
   // 5-Stage Boss Rush curve: punchy escalating boss encounters with 2 boosts per clear
   pct=BigInt(58+lvl*22);
  }else{
   // 10-Stage Score Attack curve: welcoming Early (1-3: 55-73%), tactical Mid (4-7: 93-156%), demanding Endgame (8-10: 185-261%)
   let rawPct=lvl<=3?(46+lvl*9):lvl<=7?(78+(lvl-3)*23):(175+(lvl-7)*32);
   pct=BigInt(rawPct+(g.boss?20:0));
  }
  let floorMult=g.mode==1?(lvl<=3?100n:lvl<=7?BigInt(110+(lvl-3)*18):BigInt(190+(lvl-7)*36)):100n;
  let floor=BigInt(480+lvl*165)*BigInt(start.scale)*floorMult/100n;
  let target=baseVal*pct/100n;
  if(target<floor)target=floor;
  start.attempt=attempt;
  let check=replay(start,path);
  start.target=String(target||1n);
  if(check.score==g.score)return {start,path}
 }throw Error('No verified opening')
}

function offers(run,g){
 let activeCap=countActivePowers(run.build)>=3;
 let pool=cards.filter(c=>(run.mode==2||c.group!=10)&&(!activeCap||!isActivePower(c))&&(!run.build.includes(c.id)||c.group==3||c.group==2)&&(!run.build.includes(c.id)||run.build.filter(x=>x==c.id).length<3));
 if(pool.length<3)pool=cards.filter(c=>c.group==3);
 let out=[],rng={r:hash(run.seed+'#'+run.level+'#'+g.roll)};
 for(let i=0;i<3;i++){
  let rank=pick(rng,[0,0,0,1,1,1,2,2,3,4]),subset=pool.filter(c=>c.rank==rank);
  if(!i&&g.rare)subset=pool.filter(c=>c.rank==g.rare);
  else if(!i&&g.repeat)subset=pool.filter(c=>run.build.includes(c.id));
  else if(i==1&&g.mode==2)subset=pool.filter(c=>c.group==10);
  let c=pick(rng,subset.length?subset:pool);out.push(c.id);pool=pool.filter(a=>a!=c)
 }return out
}

function buildCosmicFork(run,g){
 if(g.level%3!=0)return null;
 let rng={r:hash(run.seed+'|fork|'+g.level)};
 let activeCap=countActivePowers(run.build)>=3;
 let legs=cards.filter(c=>c.rank==4&&(run.mode==2||c.group!=10)&&(!activeCap||!isActivePower(c))&&!run.build.includes(c.id));
 let riskyCard=legs.length?pick(rng,legs):pick(rng,cards.filter(c=>c.rank>=3&&(!activeCap||!isActivePower(c))));
 let dupId=run.build.length?pick(rng,run.build):0;
 return {used:false,upgradeId:dupId,riskyId:riskyCard.id,shopCost:1};
}
