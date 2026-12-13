const fs=require('fs'),assert=require('assert');
eval(['core','cards','stage'].map(n=>fs.readFileSync('assets/'+n+'.js','utf8')).join('\n')+'\n('+verify.toString()+')()')
function verify(){
 let fail=[]
 for(let card of cards){
 let changed=false;
 for(let j=0;j<250&&!changed;j++){
 let a=j%7,n=j%20,t=j%10,m=j%6,run={level:j%20+1,mode:2,seed:j,build:[],cash:j%5};
 let z=initial(run);z.tray[0]=shapes[j%shapes.length].map(v=>({...v,c:a,s:-1}));
 z.tray[2]=shapes[9].map(v=>({...v,c:2,s:-1}));
 let c=j%3==0?range(10).map(i=>i%2):j%3==1?range(10).map(i=>i%7):range(10).map(i=>i<t?(a+1)%7:a);
 let e={p:z.tray[j%3],n,pos:[0,1,44,45,99],l:lines[n],row:n<10,col:lines[10],cs:c,cells:c.map((v,i)=>tileFixed(v,j%4?j%4-1:-1)),freq:range(7).map(i=>count(c,k=>k==i)),unique:new Set(c).size,alt:j%3==0,raw:100,factor:1,c:a,s:card.icon,i:44,a:tileFixed(a,card.icon),x:0,y:8,w:2,h:2};
 e.max=Math.max(...e.freq);if(j%8==0)e.cells[1].other={c:1};
 if(j%2)for(let i of all)z.b[i]=tileFixed(i%7,i%5?i%33:-1);
 if(j%7==0)z.b.fill(null);
 if(j%11==0)z.b=all.map(i=>i<13?tileFixed(a,-1):null);
 if(j%9==0)z.b=all.map(i=>i<7?tileFixed(3,-1):null);
 if(j%12==0)z.b[0]=tileFixed(3,-1,1);
 if(j%4==0){e.p=range(5).map(x=>({x,y:0,c:a,s:-1,h:0}));e.n=5}
 if(j%6==2)e.p[0].h=1;
 if(j%6==3)e.p[0].c=5;
 if(j%6==1)e.p[0].c=4;
 if(j%5==0)e.p[0].c=2;
 if(j%3==2)z.tray[1]=null;
 if(card.event=='deal'){if(!z.tray[1])z.tray[1]=copy(z.tray[2]);if(j%2)z.tray[0]=[{x:0,y:0,h:1,c:0,s:-1}]}
 if(card.event=='place')for(let i of e.pos)if(!z.b[i])z.b[i]=tileFixed(a,-1)
 if(card.event=='special')e.row=lines[4];
 Object.assign(z,{r:hash('x'+j),dry:t,lines:t,hits:m,moves:j,multi:j%4,matches:t,combo:m,merges:2,joins:j%2,prev:{n:j%2?n:n-1,c:a,row:n>=10,factor:2},lastLine:400,lastSpecial:100,base:200,mul:1,extra:0,queue:[],seen:{},tally:Object.fromEntries(range(33).map(i=>[i,m])),gone:range(j%30),clock:t,ice:m,lastMove:0,lastClear:0,prevTime:3,single:true});
 if(card.event=='start'&&card.name=='Collector')z.build=range(6);
 if(card.event=='start'&&card.name=='Safety Net')z.cash=0;
 if(card.name=='Finale')z.tray=[null,null,null];
 if(card.event=="line"){e.n=n;if(j%2)e.cells[0].s=3;if(j%3==1)z.prev.row=true}
 if(j%11==0&&card.name=="Magic Number")z.b=all.map(i=>i<13?tileFixed(a,-1):null);if(j==10)z.cash=1;if(j==1)z.hits=0
 function simulate(use){
 let g=copy(z),ev=copy(e);if(use)g.build.push(card.id);
 if(card.event=='clock'){g.ice=0;freeze(g,1);freeze(g,2);time(g,3);tick(g,6)}
 else if(use)card.fn(g,ev);
 delete g.build;delete g.r;delete g.lit;delete g.single;delete g.merges;
 return JSON.stringify([g,ev])
 }
 if(simulate(true)!=simulate(false))changed=true
 }
 if(!changed)fail.push(card.name)
 }
 console.log('No observed change:',fail);assert.equal(fail.length,0)
}
