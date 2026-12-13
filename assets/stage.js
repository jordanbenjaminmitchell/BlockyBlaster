const tileFixed=(c,s,h=0)=>({c,s,h}),
bosses=['Lunar Eclipse','Rainbow Tyrant','Meteor Shower','Giant Planet','Frozen Galaxy','Black Hole','Cosmic Clock','Time Eater','Frozen Titan','Chronos'],
rules=['One color pays 40%','Mixed lines pay more, pure lines less','A rock falls between trays','Big pieces pay double, small pay half','Break frosted gems twice','Every third line loses its line prize','Just four trays','Clock speeds up in waves','Ice hits pay 500','Clock alternates speed'],
modes=['Kids Adventure','Score Attack','Cosmic Rush'];
function initial(run,attempt=0){
 let {level,mode,seed,build,cash}=run,r=hash(seed+'|'+level+'|'+attempt),id=level%5?-1:((Math.floor(level/5)-1)%(mode==2?10:mode==1?7:6)),
 g={level,mode,r,charge:2,build:build.slice(),cash,boss:bosses[id]||'',rule:rules[id]||'',b:Array(100).fill(null),armor:{},moves:0,score:'0',lines:0,scale:String(2n**BigInt(Math.floor((level-1)/3))),left:id==6?12:18+Math.min(9,Math.floor(level/4)*3),ice:0,elapsed:0,clock:60,freezes:0,combo:0,dry:0,next:[],lit:[],rate:run.rate??9,undo:0,swap:0,sweep:0,rescue:0,merges:0,bonus:0,lastMove:-10,lastClear:-10};
 if(mode==2&&id>=0){id=[7,8,9,1,0,2,3,4,5,7][id];g.boss=bosses[id];g.rule=rules[id]}
 g.dim=rnd(g,7);if(id==0)g.rule=colors[g.dim]+' pays 40%';
 let c=rnd(g,7);
 for(let i=90;i<96;i++)g.b[i]=tileFixed(c,-1);
 g.b[92]=tileFixed(c,mode==2&&level==1?8:level==1?15:pick(g,[15,32,0,8,1]));
 for(let j=0;j<Math.min(25,4+level);j++){let i=10*rnd(g,9)+rnd(g,10);g.b[i]=tile(g,rnd(g,7));if(id==4)g.armor[i]=1}
 if(level>1){
 let k=rnd(g,4);while(k--)g.b=all.map(i=>g.b[90-10*X(i)+Y(i)]);
 g.armor={};if(id==4)occupied(g).filter(i=>!edge(i)).forEach(i=>g.armor[i]=1)
 }
 if(id==8)g.next.push(8,8,8);
 emit(g,'start');deal(g);return g
}
function replay(start,path){
 let g=copy(start);
 for(let m of path){if(g.mode==2&&tick(g,3))throw Error('time');if(g.mode==1&&!g.left)throw Error('moves');move(g,...m)}
 return g
}
function stage(run){
 for(let attempt=0;attempt<20;attempt++){
 let start=initial(run,attempt),g=copy(start),path=[],limit=g.mode==2?13:g.mode?g.left:18;
 for(let n=0;n<limit;n++){
 let m=best(g);if(!m)break;
 if(g.mode==2&&tick(g,3))break;
 path.push(m);move(g,...m)
 }
 if(path.length<Math.min(limit,9)&&attempt<19)continue;
 let pct=BigInt(Math.min(90,(g.mode==0?40:54)+Math.min(g.level,30)+(g.boss?6:0)));
 // Never assume more than the replay can actually pay.
 let floor=BigInt(500+run.level*110)*BigInt(start.scale),value=BigInt(g.score);
 let target=value*pct/100n;if(target<floor)target=value<floor?value:floor;
 start.target=String(target||1n);start.attempt=attempt;
 let check=replay(start,path);if(BigInt(check.score)>=BigInt(start.target)&&check.score==g.score)return {start,path}
 }throw Error('No verified opening')
}
function offers(run,g){
 let pool=cards.filter(c=>(run.mode==2||c.group!=10)&&(!run.build.includes(c.id)||c.group==3||c.group==2)&&(!run.build.includes(c.id)||run.build.filter(x=>x==c.id).length<3));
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
