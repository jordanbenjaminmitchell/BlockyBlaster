const fs=require('fs'),assert=require('assert');
eval(['core','cards','stage'].map(n=>fs.readFileSync('assets/'+n+'.js','utf8')).join('\n')+'\n('+tests.toString()+')()');
function tests(){
 console.log(shapes.length,groups.map((_,i)=>cards.filter(c=>c.group==i).length));
 assert.equal(new Set(cards.map(c=>c.name)).size,275);
 fs.writeFileSync('Catalog.md','# Blocky Blaster • 275 upgrades\n\n'+groups.map((group,j)=>'## '+group+'\n\n'+cards.filter(c=>c.group==j).map(c=>'- **'+icons[c.icon]+' '+c.name+'** ('+ranks[c.rank]+') '+c.desc+' · '+c.event).join('\n')).join('\n\n')+'\n\n## Special blocks\n\n'+names.map((n,i)=>'- '+icons[i]+' '+n+' — '+effects[i]).join('\n'));
 let run={level:1,mode:2,seed:'test',build:[],cash:1},g=initial(run);
 for(let h=1;h<=4;h++){g.b[0]=tileFixed(1,-1,h);for(let k=1;k<=4;k++)assert.equal(valid(g,[{x:0,y:0,h:k}],0,0),Math.abs(k-h)==2)}
 g.b.fill(null);for(let i of [...lines[0],...lines[10]])g.b[i]=tileFixed(1,27);g.b[0]=null;g.tray[0]=[{x:0,y:0,c:1,s:27}];move(g,0,0,0);assert.equal(g.multi,2);assert.equal(g.hits,19);assert(BigInt(g.score)>0n);
 g.scale=String(10n**80n);move(g,...best(g));assert(g.score.length>80);
 freeze(g,3);freeze(g,4);tick(g,6);assert.equal(g.clock,60);tick(g,2);assert.equal(g.clock,59);
 for(let c of cards){let t=stage({...run,build:[c.id],level:5});assert(BigInt(replay(t.start,t.path).score)>=BigInt(t.start.target))}
 let trapped=initial(run);trapped.b=all.map(()=>tileFixed(3,-1));trapped.b[0]=trapped.b[10]=null;
 trapped.tray=[shapes[1],null,null];assert(!best(trapped));assert.equal(turnFit(trapped).turns,1);
 for(let p of wedges)assert.deepStrictEqual(mirror(mirror(p)),p);
 for(let s=0;s<33;s++){
  let z=initial(run);z.b.fill(null);for(let x=1;x<10;x++)z.b[x]=tileFixed(x%7,-1)
  z.tray[0]=[{x:0,y:0,c:0,s}];move(z,0,0,0);assert(z.tally[s]);assert(z.gone.length<=100)
 }
 for(let s of [15,32]){
  let z=initial(run);z.armed=s;move(z,...best(z));assert(z.tally[s]);assert(!z.armed)
 }
 let z=initial(run);z.b=all.map(i=>tileFixed(i%7,27));z.b[0]=null;
 z.tray[0]=[{x:0,y:0,c:0,s:27}];move(z,0,0,0);assert.equal(z.hits,100);assert.equal(z.gone.length,100);
 for(let p of wedges){let q=p;for(let i=0;i<4;i++)q=rot(q);assert.deepStrictEqual(q,p)}
 const id=n=>cards.find(c=>c.name==n).id;
 z=initial({...run,build:['Ice Age','Frost Giant','Blizzard','Absolute Zero','Frozen Fortune'].map(id)});
 z.b.fill(null);for(let i=1;i<10;i++)z.b[i]=tileFixed(4,i==1?8:-1);
 z.tray[0]=[{x:0,y:0,c:4,s:8}];move(z,0,0,0);assert.equal(z.ice,26);assert(z.mul>=3);
 tick(z,25);assert.equal(z.clock,60);tick(z,2);assert.equal(z.clock,59);
 console.log('33 specials, 100-cell cascade, 16 wedge rotations, manual powers and ice stack passed')
 let min=100,max=0,boss=new Set();
 for(let i=0;i<+(process.argv[2]||3000);i++){
 let mode=i%3,r={r:i},build=range(i%18).map(()=>rnd(r,mode==2?275:250)),t=stage({level:1+Math.floor(i/3)%60,mode,build,cash:2,seed:'trial'+i}),z=replay(t.start,t.path);
 assert(BigInt(z.score)>=BigInt(t.start.target));assert(z.clock>0&&z.left>=0);assert(z.gone.length<=100);boss.add(z.boss);min=Math.min(min,t.path.length);max=Math.max(max,t.path.length)
 }
 console.log('Verified',process.argv[2]||3000,'mixed stages + 275 solo cards. Path length',min,max,[...boss])
}
