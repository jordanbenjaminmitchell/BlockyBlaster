const fs=require('fs'),assert=require('assert')
eval(['core','cards','stage'].map(n=>fs.readFileSync('assets/'+n+'.js','utf8')).join('\n')+'\n('+verify.toString()+')()')
function verify(){
 let rng={r:777},highest=0n,stages=0;
 for(let i=0;i<45;i++){
 let run={seed:'adventure'+i,level:1,mode:i%3,build:[cards.find(c=>c.name==['Rocket Fuel','Alien Tax','Frostbite','Shape Shifter','Star Split'][i%5]).id],cash:2,rate:[0,9,40][Math.floor(i/3)%3]}
 for(;run.level<=40;run.level++){
 let {start,path}=stage(run),g=copy(start);
 assert.deepStrictEqual(g.tray,initial(run,start.attempt).tray);
 for(let m of path){
 if(run.mode==2)assert(!tick(g,3))
 move(g,...m)
 if(BigInt(g.score)>=BigInt(g.target))break
 }
 assert(BigInt(g.score)>=BigInt(g.target))
 if(BigInt(g.score)>highest)highest=BigInt(g.score)
 g.roll=0;let options=offers(run,g);assert.equal(new Set(options).size,3);
 if(run.mode!=2)assert(!options.some(id=>cards[id].group==10));
 run.build.push(pick(rng,options));run.cash=g.cash;stages++
 }
 }
 console.log(stages,'stages in 45 seeded progressions. Largest move-inclusive stage score',String(highest))
}
