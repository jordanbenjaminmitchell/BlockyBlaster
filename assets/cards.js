// A condition gates a reward. All hooks run in acquisition order.
function batch(event,items){
 for(let [name,desc,test,action,icon] of items)card(name,desc,event,(g,e)=>test(g,e)?(action(g,e),true):false,icon)
}
const plus=n=>g=>add(g,n),times=n=>g=>boost(g,n),make=s=>g=>mark(g,s),tint=c=>(g,e)=>e.p.forEach(a=>a.c=c),
always=()=>true,each=n=>g=>g.moves%n==0,field=(g,c)=>occupied(g).filter(i=>g.b[i].c==c),
color=(c,n)=>(g,e)=>e.freq[c]>=n,sp=s=>g=>g.tally[s],multi=g=>g.multi>=2;
batch('line',[
['Blue Moon','All blue lines grow a Moon.',color(4,10),make(1),1],
['Rainbow Factory','Four colors grow a Star and Prism.',(g,e)=>e.unique>=4,g=>g.next.push(2,4),4],
['Perfect Harmony','One color triples your move.',(g,e)=>e.max==10,times(3)],
['Color Echo','Add the previous color multiplier.',g=>g.prev,(g,e)=>e.factor+=g.prev.factor,24],
['Almost Perfect','Nine alike count as ten.',(g,e)=>e.max==9,(g,e)=>e.factor=10],
['Cherry Pop','Five reds explode the middle.',color(0,5),(g,e)=>hit(g,ring(e.l[5])),0],
['Deep Dive','Every blue adds 25 to line value.',color(4,1),(g,e)=>e.raw+=25*e.freq[4]],
['Lemon Loot','Three yellows roll a prize up to 999.',color(2,3),g=>add(g,rnd(g,1000)),5],
['Purple Haze','Each violet multiplies by 1.2.',color(5,1),(g,e)=>boost(g,1.2**e.freq[5])],
['Mint Chip','Three greens add a reroll.',color(3,3),g=>g.cash++],
['Pink Cloud','Five pinks protect your streak.',color(6,5),g=>g.shield=true],
['Orange Peel','Orange ends clear the rim.',(g,e)=>e.cs[0]==1&&e.cs[9]==1,g=>hit(g,all.filter(edge))],
['Double Dip','Two colors double line value.',(g,e)=>e.unique==2,(g,e)=>e.raw*=2],
['Neon Bridge','Matching ends link to a Lightning.',(g,e)=>e.cs[0]==e.cs[9],make(3)],
['Spectrum','Seven colors multiply by seven.',(g,e)=>e.unique==7,times(7)],
['Twin Suns','Two yellow middle gems make a Sun.',(g,e)=>e.cs[4]==2&&e.cs[5]==2,make(20)],
['Relay','Same leading color twice doubles points.',(g,e)=>g.prev?.c==e.c,times(2)],
['Blue Twins','Four blues make two Clones.',color(4,4),g=>g.next.push(11,11)],
['Pink Pearl','A lone pink makes a Diamond.',(g,e)=>e.freq[6]==1,make(6)],
['Color Wheel','All different neighbors give x4.',(g,e)=>e.cs.every((c,i)=>!i||c!=e.cs[i-1]),times(4)]
]);
batch('before',[
['Chameleon','Sometimes copy a neighbor color.',(g,e)=>rnd(g,4)==0&&near[e.pos[0]].some(i=>g.b[i]),(g,e)=>tint(g.b[near[e.pos[0]].find(i=>g.b[i])].c)(g,e)],
['Red Shift','Every third piece turns red.',each(3),tint(0)],
['Blue Paint','Halves turn blue.',(g,e)=>e.p[0].h,tint(4)],
['Gold Rush','Big pieces turn yellow.',(g,e)=>e.n>=5,tint(2)],
['Violet Night','Turn pieces violet during streaks.',g=>g.combo,tint(5)],
['Paint Box','Every fourth piece gets rainbow colors.',each(4),(g,e)=>e.p.forEach((a,i)=>a.c=i%7)],
['Mint Lane','Pieces on the left turn green.',(g,e)=>!e.x,tint(3)],
['Rose Garden','Pieces touching bottom turn pink.',(g,e)=>e.y+e.h==10,tint(6)]
]);
batch('place',[
['Ruby Rush','Double red gem base points.',always,(g,e)=>add(g,e.p.filter(a=>a.c==0).reduce((n,a)=>n+(a.h?5:10),0))],
['Golden Touch','Yellow gems may become Gold.',always,(g,e)=>e.pos.forEach(i=>{if(g.b[i].c==2&&rnd(g,3)==0)g.b[i].s=5}),5],
['Color Vampire','Each different neighbor gives 12.',always,(g,e)=>e.pos.forEach(i=>add(g,12*count(near[i],j=>g.b[j]&&g.b[j].c!=g.b[i].c)))],
['Citrus Splash','Orange paints its neighbors.',always,(g,e)=>e.pos.filter(i=>g.b[i].c==1).forEach(i=>near[i].forEach(j=>{if(g.b[j])g.b[j].c=1}))],
['Color Choir','Add 10 for each color on board.',always,g=>add(g,10*new Set(occupied(g).map(i=>g.b[i].c)).size)],
['Red Rocket','Four reds in a piece grow a Rocket.',(g,e)=>count(e.p,a=>a.c==0)>=4,make(15),15],
['Aqua Jet','Blue joins clear connected neighbors.',(g,e)=>g.joins&&e.p[0].c==4,(g,e)=>hit(g,near[e.pos[0]])],
['Mix Tape','Mixed pieces score x1.6.',(g,e)=>e.p.some(a=>a.c!=e.p[0].c),times(1.6)],
['Purple Rain','Violet pieces paint their column.',(g,e)=>e.p[0].c==5,(g,e)=>lines[10+e.x].forEach(i=>{if(g.b[i])g.b[i].c=5})],
['Lucky Lime','Seven greens on board make Lucky.',g=>field(g,3).length==7,make(25)],
['Solar Wind','Yellow beside red fires a Comet next tray.',(g,e)=>e.pos.some(i=>g.b[i].c==2&&near[i].some(j=>g.b[j]?.c==0)),make(21)],
['Color Crush','Five matches trigger a Paint gem.',g=>g.matches>=5,make(28)]
]);
group++;
const forgeNames='Boom Buddy|Moon Garden|Star Nursery|Storm Chaser|Prism Party|Mint Press|Diamond Mine|Firestarter|Frostbite|Dark Matter|Big Times|Copy Shop|Pole Star|Gift Wrap|Wormhole|Rocket Rally|Crystal Cave|Rock Rain|Joker Club|Treasure Map|Sunrise|Comet Tail|Laser Tag|Phantom|Echo Bay|Lucky Pebble|Jelly Jam|Nova Bloom|Paint Pot|Milky Way|UFO Patrol'.split('|');
forgeNames.forEach((name,i)=>{let s=i==30?32:i;card(name,'Turn about one in six plain gems into '+names[s]+'. '+effects[s]+'.','deal',g=>g.tray.flat().forEach(a=>{if(a.s<0&&!rnd(g,6))a.s=s}),s)});
batch('deal',[
['Launch Pad','Put a Rocket on the last piece of every tray.',always,g=>g.tray[2][0].s=15,15],
['Alien Visit','Put a UFO on the smallest piece.',always,g=>g.tray.slice().sort((a,b)=>a.length-b.length)[0][0].s=32,32],
['Twin Engines','The ends of long pieces become Bombs.',always,g=>g.tray.filter(p=>p.length>=4).forEach(p=>p[0].s=p[p.length-1].s=0),0],
['Star Split','Halves carry a Moon and Star.',g=>g.tray[0][0].h,g=>{g.tray[0][0].s=1;g.tray[1][0].s=2},1]
]);
group++;
batch('line',[
['Horizon','Rows add 100 before color.',(g,e)=>e.row,(g,e)=>e.raw+=100],
['Sky High','Columns score more from left to right.',(g,e)=>!e.row,(g,e)=>e.raw+=20*(e.n-9)],
['Top Shelf','Top row gives a Treasure.',(g,e)=>!e.n,make(19)],
['Rock Bottom','Bottom row blasts the row above.',(g,e)=>e.n==9,g=>hit(g,lines[8])],
['Outer Ring','Edge lines multiply by three.',(g,e)=>[0,9,10,19].includes(e.n),times(3)],
['Core Drill','Center lines clear the middle square of four.',(g,e)=>[4,5].includes(e.n%10),g=>hit(g,[44,45,54,55])],
['Domino Effect','A row sweeps the row below.',(g,e)=>e.row&&e.n<9,(g,e)=>hit(g,lines[e.n+1])],
['Side Swipe','A column sweeps its left neighbor.',(g,e)=>e.n>10,(g,e)=>hit(g,lines[e.n-1])],
['Mirror Lake','A line clears its reflection.',always,(g,e)=>hit(g,e.l.map(i=>99-i))],
['Zipper','Clear the matching row or column too.',always,(g,e)=>hit(g,lines[(e.n+10)%20])],
['Cross Stitch','Switch direction for x2.',(g,e)=>g.prev&&g.prev.row!=e.row,times(2)],
['Parallel','Two rows in a row generate a Laser.',(g,e)=>e.row&&g.prev?.row,make(22)],
['Repeat Lane','Repeat the last lane for x5.',(g,e)=>g.prev?.n==e.n,times(5)],
['Staircase','Neighboring lanes add 500.',(g,e)=>Math.abs(e.n-g.prev?.n)==1,plus(500)],
['Lunar Eclipse','Every seventh line pays 50 per gem on board.',g=>!(g.lines%7),g=>add(g,50*occupied(g).length)],
['First Light','First line creates a Sun.',g=>g.lines==1,make(20)],
['Line Cook','Each line adds 15 more base.',always,(g,e)=>e.raw+=15*g.lines],
['Clean Cut','Plain lines triple their base.',(g,e)=>e.cells.every(a=>a.s<0),(g,e)=>e.raw*=3],
['Moon Landing','Moon lines gain x3 color.',(g,e)=>e.cells.some(a=>a.s==1),(g,e)=>e.factor*=3],
['Stargazer','Star lines make a Supernova.',(g,e)=>e.cells.some(a=>a.s==2),make(27)],
['Patchwork','Joined triangles add 200 per pair.',always,(g,e)=>e.raw+=200*count(e.cells,a=>a.other)],
['Full House','Three special gems make a Galaxy.',(g,e)=>count(e.cells,a=>a.s>=0)>=3,make(29)],
['Twin Peaks','Equal leading counts add x2 color.',(g,e)=>count(e.freq,n=>n==e.max)>1,(g,e)=>e.factor+=2],
['Odd Jobs','Odd lines grow a Mystery.',g=>g.lines%2,make(13)],
['Even Steven','Even lines repeat last line points.',g=>!(g.lines%2),g=>add(g,g.lastLine)],
['Bookends','Special ends explode both corners of the line.',(g,e)=>e.cells[0].s>=0||e.cells[9].s>=0,(g,e)=>hit(g,ring(e.l[0]).concat(ring(e.l[9])))],
['Striped Socks','Alternating lines award a reroll.',(g,e)=>e.alt,g=>g.cash++],
['Middle Out','Matching middle pair clears the two crossing lanes.',(g,e)=>e.cs[4]==e.cs[5],(g,e)=>[4,5].forEach(n=>hit(g,lines[n+(e.row?10:0)]))],
['Heavy Traffic','Full board over half triples lines.',g=>occupied(g).length>50,times(3)],
['Short Circuit','A line with Lightning clears the diagonal.',(g,e)=>e.cells.some(a=>a.s==3),g=>hit(g,all.filter(i=>i%11==0))]
]);
group++;
batch('end',[
['Double Trouble','Two lines triple the move.',g=>g.multi==2,times(3)],
['Combo Fever','Add half a multiplier per combo.',g=>g.combo,g=>g.extra+=g.combo*.5],
['Echo Chamber','One in four clears scores twice.',g=>g.multi&&!rnd(g,4),times(2)],
['Small but Mighty','Single pieces add 100.',(g,e)=>e.n==1,plus(100)],
['Giant Slayer','Big pieces earn two to the power of their size.',(g,e)=>e.n>=5,(g,e)=>add(g,2**e.n)],
['Corner King','Touch a corner for x2.',(g,e)=>e.pos.some(i=>corner.includes(i)),times(2)],
['Jackpot','One in twenty clears scores x25.',g=>g.multi&&!rnd(g,20),times(25)],
['Hat Trick','Three lines make a Multiplier.',g=>g.multi>=3,make(10)],
['Fresh Start','First move earns 150.',g=>g.moves==1,plus(150)],
['Finale','Last tray piece scores double.',g=>g.tray.every(a=>!a),times(2)],
['Comeback','Three misses give 50 per miss.',g=>g.dry>=3,g=>add(g,g.dry*50)],
['Diamond Hands','Each unused reroll adds 20.',always,g=>add(g,g.cash*20)],
['Lucky Seven','Every seventh piece pays x7.',each(7),times(7)],
['Square Deal','Square outlines add 80 per side unit.',(g,e)=>e.w==e.h,(g,e)=>add(g,e.w*80)],
['Sharp Turn','Triangle joins square your match count for points.',g=>g.joins,g=>add(g,60*(g.matches+1)**2)],
['Vacuum','An empty board pays 2000.',g=>!g.b.some(Boolean),plus(2000)],
['Big Bang','Destroy 20 gems for x5.',g=>g.gone.length>=20,times(5)],
['Solo Flight','One line and no specials add 350.',g=>g.multi==1&&!g.hits,plus(350)],
['Spark Plug','Add 40 per special left.',always,g=>add(g,40*count(g.b,a=>a?.s>=0))],
['Crowd Pleaser','Every filled square adds 2.',always,g=>add(g,occupied(g).length*2)],
['Chain Mail','Each special multiplies by 1.1.',g=>g.hits,g=>boost(g,1.1**g.hits)],
['Triple Crown','Every third combo pays its line again.',g=>g.multi&&!(g.combo%3),g=>add(g,g.lastLine)],
['Orbit','Every ten moves double your stage scale.',each(10),g=>g.scale=String(BigInt(g.scale)*2n)],
['Photo Finish','A streak with a join adds x4.',g=>g.combo&&g.joins,g=>g.extra+=4],
['Rising Star','Add your move number times five.',always,g=>add(g,g.moves*5)],
['Pair Up','Exactly two matches grow a Diamond.',g=>g.matches==2,make(6)],
['High Five','Five or more matches pay 50 each.',g=>g.matches>=5,g=>add(g,g.matches*50)],
['Zero Gravity','No matches earn x1.8.',g=>!g.matches,times(1.8)],
['Rainbow Road','Each different special adds x0.5.',g=>g.hits,g=>g.extra+=Object.keys(g.tally).length*.5],
['Boss Bounty','Boss moves score triple.',g=>g.boss,times(3)]
]);
group++;
const shape=(g,k,i)=>g.tray[k]=shapes[i].map(a=>({...a,...tile(g,g.tray[k][0].c)})),
edit=fn=>g=>g.tray=g.tray.map((p,k)=>fn(p,k,g)||p),dot=p=>[{...p[0],x:0,y:0,h:0}];
batch('deal',[
['Tiny Trouble','Shrink giant pieces to one gem.',always,edit(p=>p.length>=6&&dot(p))],
['Clone Army','Copy the smallest piece into the last slot.',always,g=>g.tray[2]=copy(g.tray.slice().sort((a,b)=>a.length-b.length)[0])],
['Stretch','Single squares become dominoes.',always,edit(p=>p.length==1&&!p[0].h&&[...p,{...p[0],x:1}])],
['Flat Pack','Turn tall pieces sideways.',always,edit(p=>height(p)>width(p)&&rot(p))],
['High Rise','Turn wide pieces upright.',always,edit(p=>width(p)>height(p)&&rot(p))],
['Mirror','Flip whole pieces in the middle slot.',always,edit((p,k)=>k==1&&!p.some(a=>a.h)&&norm(p.map(a=>({...a,x:-a.x}))))],
['Puzzle Pair','Every other tray starts with two halves.',each(6),g=>[0,1].forEach(k=>g.tray[k]=[{...dot(g.tray[k])[0],h:1+2*k}])],
['Brick Oven','Last piece becomes a two by two square.',always,g=>shape(g,2,9)],
['Fence','Make the last piece a straight bar.',always,g=>shape(g,2,3)],
['Elbow Room','Swap four gem pieces for elbows.',always,edit(p=>p.length==4&&shapes[5].map((a,i)=>({...p[i],...a})))],
['Trim','Cut the last gem off long pieces.',always,edit(p=>p.length>4&&norm(p.slice(0,-1)))],
['Outline','Hollow out big squares.',always,edit(p=>p.length==9&&p.filter(a=>a.x!=1||a.y!=1))],
['Complete Me','Fill triangle pieces into full gems.',always,edit(p=>p[0].h&&dot(p))],
['Slinky','Flatten bent pieces into lines.',always,edit(p=>p.length>2&&p.length<=5&&p.map((a,x)=>({...a,x,y:0})))],
['Pinwheel','Rotate the last piece once per tray number.',always,g=>{for(let i=0;i<(g.moves/3+1)%4;i++)g.tray[2]=rot(g.tray[2])}],
['Baby Boom','First piece becomes a single Bomb.',always,g=>g.tray[0]=[{...dot(g.tray[0])[0],s:0}]],
['Rocket Ship','Vertical bars carry Rockets.',always,edit(p=>{if(width(p)==1&&p.length>1)p[0].s=15})],
['Star Point','Bent pieces get a Star at the tip.',always,edit(p=>{if(width(p)>1&&height(p)>1)p[p.length-1].s=2})],
['Heavy Metal','Big pieces become Gold.',always,edit(p=>{if(p.length>=5)p.forEach(a=>a.s=5)})],
['Square Dance','Squares get a Moon in one corner.',always,edit(p=>{if(p.length==4&&width(p)==2&&height(p)==2)p[0].s=1})],
['Balance','If all pieces are big, shrink the middle one.',g=>g.tray.every(p=>p.length>=3),g=>shape(g,1,0)],
['Little Dipper','Turn dominoes into two different colors with a Prism.',always,edit(p=>{if(p.length==2){p[1].c=(p[0].c+1)%7;p[1].s=4}})],
['Fuse','Three gem pieces become solid red Fire.',always,edit(p=>{if(p.length==3)p.forEach(a=>{a.c=0;a.s=7})})],
['Constellation','Five gem pieces become crosses.',always,edit(p=>p.length==5&&[[1,0],[0,1],[1,1],[2,1],[1,2]].map(([x,y],i)=>({...p[i],x,y})))],
['Shape Shifter','Mirror one piece per tray. Tap the flip button, then a piece.',always,g=>g.turn=true]
]);
group++;
const chain=(s,name,d,fn)=>card(name,names[s]+' • '+d,'special',(g,e)=>e.s==s?(fn(g,e),true):false,s);
chain(0,'Aftershock','Blast a second ring.',(g,e)=>hit(g,ring(e.i,2)));
chain(1,'Moon Dust','Grow three Stars.',g=>g.next.push(2,2,2));
chain(2,'Star Link','Wake all other Stars.',g=>hit(g,all.filter(i=>g.b[i]?.s==2)));
chain(3,'Thunder','Strike both neighboring columns.',(g,e)=>hit(g,all.filter(i=>Math.abs(X(i)-X(e.i))==1)));
chain(4,'Prism Break','Clear one random color.',g=>hit(g,field(g,rnd(g,7))));
chain(5,'Gold Mine','Bank a reroll.',g=>g.cash++);
chain(6,'Diamond Cutter','Slice both diagonals.',(g,e)=>hit(g,all.filter(i=>Math.abs(X(i)-X(e.i))==Math.abs(Y(i)-Y(e.i)))));
chain(7,'Heat Wave','Ignite all red gems.',g=>hit(g,field(g,0)));
chain(8,'Hailstorm','Grow two Ice gems.',g=>g.next.push(8,8));
chain(9,'Event Horizon','Consume the four corners.',g=>hit(g,corner));
chain(10,'Compound Interest','Add one multiplier per hit.',g=>g.extra+=g.hits);
chain(11,'Copy Cat','Grow a copy of the last different special.',g=>mark(g,Number(Object.keys(g.tally).find(s=>s!=11)??2)));
chain(12,'Iron Core','Pull in all Gold.',g=>hit(g,all.filter(i=>g.b[i]?.s==5)));
chain(13,'Surprise Party','Make a random special for next tray.',g=>mark(g,rnd(g,30)));
chain(14,'Warp Drive','Open opposite row and column.',(g,e)=>hit(g,[...e.row,...e.col].map(i=>99-i)));
chain(15,'Booster','Explode the column too.',(g,e)=>hit(g,e.col));
chain(16,'Crystal Ball','Turn adjacent gems to Diamonds.',(g,e)=>near[e.i].forEach(i=>{if(g.b[i])g.b[i].s=6}));
chain(17,'Extinction','Crash into every corner.',g=>hit(g,corner.flatMap(i=>ring(i))));
chain(19,'Pirate Ship','Make a Rocket and Gold.',g=>g.next.push(15,5));
chain(20,'Solar Flare','Absorb all yellow and orange.',g=>hit(g,field(g,1).concat(field(g,2))));
chain(24,'Sound Wave','Repeat your last special prize twice.',g=>add(g,2*(g.lastSpecial||60)));
chain(26,'Sticky','Turn the next piece in hand to Jelly.',g=>g.tray.find(Boolean)?.forEach(a=>a.s=26));
chain(32,'Mothership','Beam up every matching gem.',(g,e)=>hit(g,field(g,e.a.c)));
batch('end',[
['Supernova','Two Stars together grow a Nova and pay x5.',g=>g.tally[2]>=2,g=>{mark(g,27);boost(g,5)},27],
['Chain Lightning','Three hits charge the next tray with Lightning.',g=>g.hits>=3,g=>g.next.push(3,3,3),3]
]);
group++;
function slide(g,axis,rev){
 for(let l of lines.slice(axis,axis+10)){let a=l.map(i=>g.b[i]).filter(Boolean);if(rev)while(a.length<10)a.unshift(null);l.forEach((i,k)=>g.b[i]=a[k]||null)}
}
batch('end',[
['Gravity Flip','Sometimes drop gems after clearing.',g=>g.multi&&!rnd(g,3),g=>slide(g,10,true)],
['Balloon','After a double clear float gems up.',multi,g=>slide(g,10,false)],
['West Wind','Every sixth move slide left.',each(6),g=>slide(g,0,false)],
['East Wind','Push right after a join.',g=>g.joins,g=>slide(g,0,true)],
['Carousel','Turn the board after three hits.',g=>g.hits>=3,g=>g.b=all.map(i=>g.b[90-10*X(i)+Y(i)])],
['Telescope','Flip the board every fifth move.',each(5),g=>g.b.reverse()],
['Corner Shop','Upgrade plain corners to Treasure.',always,g=>corner.forEach(i=>{if(g.b[i]?.s<0)g.b[i].s=19})],
['City Lights','Paint the rim yellow after a clear.',g=>g.multi,g=>occupied(g).filter(edge).forEach(i=>g.b[i].c=2)],
['Core Reactor','Turn center gems into Bombs.',always,g=>[44,45,54,55].forEach(i=>{if(g.b[i])g.b[i].s=0})],
['Mosaic','Fill old halves every four moves.',each(4),g=>occupied(g).forEach(i=>g.b[i].h=0)]
]);
batch('place',[
['Center Stage','Touch the center to clear a patch.',(g,e)=>e.pos.includes(44),g=>hit(g,ring(44))],
['Gutter','A corner placement clears all corners.',(g,e)=>e.pos.some(i=>corner.includes(i)),g=>hit(g,corner)],
['Lawn Mower','Sweep the bottom every eighth turn.',each(8),g=>hit(g,lines[9])],
['Spark Trail','Blast the square above every gem placed.',always,(g,e)=>hit(g,e.pos.map(i=>i-10).filter(i=>!e.pos.includes(i)))],
['Trapdoor','Single gems open a column.',(g,e)=>e.n==1&&!e.p[0].h,(g,e)=>hit(g,lines[10+e.x])],
['Checkers','Every ten moves sweep black squares.',each(10),g=>hit(g,all.filter(i=>(X(i)+Y(i))%2))],
['Diagonal Dash','A join clears both long diagonals.',g=>g.joins,g=>hit(g,all.filter(i=>X(i)==Y(i)||X(i)+Y(i)==9))],
['Breathing Room','Clear the busiest row at 60 gems.',g=>occupied(g).length>=60,g=>hit(g,lines.slice(0,10).sort((a,b)=>count(b,i=>g.b[i])-count(a,i=>g.b[i]))[0])],
['Solitude','Every third turn collect lonely gems.',each(3),g=>hit(g,occupied(g).filter(i=>!near[i].some(j=>g.b[j])))],
['Twilight','Every ninth turn clear the top half.',each(9),g=>hit(g,all.slice(0,50))]
]);
group++;
batch('start',[
['Allowance','Gain one reroll each stage.',always,g=>g.cash++],
['Boss Chest','Boss stages give four rerolls.',g=>g.boss,g=>g.cash+=4],
['Interest','Double your saved rerolls up to ten extra.',g=>g.cash,g=>g.cash+=Math.min(10,g.cash)],
['Safety Net','Start with two rerolls if broke.',g=>!g.cash,g=>g.cash=2],
['Shooting Gallery','Trade one reroll for three Rockets.',g=>g.cash,g=>{g.cash--;g.next.push(15,15,15)}],
['Collector','Different upgrades earn one reroll per five.',always,g=>g.cash+=Math.floor(new Set(g.build).size/5)]
]);
batch('end',[
['Tip Jar','Every fifth line earns a reroll.',g=>g.multi&&g.lines%5<g.multi,g=>g.cash++],
['Double Pay','Double clears earn two rerolls.',multi,g=>g.cash+=2],
['Bingo','Five special hits give another pick.',g=>g.hits>=5,g=>g.bonus=1],
['Merge Bonus','Three joins buy a reroll.',g=>g.joins&&++g.merges%3==0,g=>g.cash++],
['Stunt Pay','Three clears in a row earn an Epic offer.',g=>g.multi&&g.combo==3,g=>g.rare=3]
]);
batch('start',[
['Black Card','Boss rewards include a Legendary.',g=>g.boss,g=>g.rare=4],
['Two Scoops','Every fourth stage grants two picks.',g=>g.level%4==0,g=>g.bonus=1],
['Family Album','First offer repeats a scoring card you own if possible.',always,g=>g.repeat=true],
['Trade Winds','Swap an old upgrade for another each stage.',always,g=>g.trade=true]
]);
group++;
batch('start',[
['Second Chance','One free board rescue per stage.',always,g=>g.rescue++],
['Undo Star','Start with two take backs.',always,g=>g.undo+=2],
['Lifeboat','Start with a free tray swap.',always,g=>g.swap++],
['Meteor Shield','Begin with a free corner sweep button.',always,g=>g.sweep++],
['Parachute','Start with a ghost placement over any gems.',always,g=>g.ghost=true],
['Emergency Kit','Boss stages add a rescue and a swap.',g=>g.boss,g=>{g.rescue++;g.swap++}]
]);
batch('end',[
['Time Machine','A three streak gives an undo.',g=>g.multi&&g.combo==3,g=>g.undo++],
['Salvage','Every twelve moves earn a tray swap.',each(12),g=>g.swap++],
['Phoenix','Clear an empty board for another rescue.',g=>g.multi&&!g.b.some(Boolean),g=>g.rescue++],
['Soft Landing','Two misses make the next piece a ghost.',g=>g.dry==2,g=>g.ghost=true],
['Guardian','Clearing a Moon protects the streak.',sp(1),g=>g.shield=true],
['Emergency Exit','A packed board grants a corner sweep.',g=>occupied(g).length>=55,g=>g.sweep=1],
['Spare Parts','A join earns a once per stage swap.',g=>g.joins&&!g.parts,g=>{g.parts=1;g.swap++}],
['Gold Insurance','Three Gold hits buy a rescue.',g=>g.tally[5]>=3,g=>g.rescue++],
['Last Stand','Spend one reroll for a rescue at ten moves.',g=>g.moves==10&&g.cash,g=>{g.cash--;g.rescue++}]
]);
group++;
batch('start',[
['Pocket Universe','Hold a piece for later with the pocket button.',always,g=>g.pocket=true],
['Mirror World','Start with two mirrored Moon corners.',always,g=>[0,99].forEach(i=>g.b[i]=tileFixed(4,1))],
['Solar System','Begin with a Sun surrounded by Stars.',always,g=>ring(44).forEach(i=>g.b[i]=tileFixed(2,i==44?20:2))],
['Double Deck','Double the natural special rate.',always,g=>g.rate*=2],
['Royal Court','Start with a half built single color row.',always,g=>range(5).forEach(i=>g.b[90+i]=tileFixed(5,-1))]
]);
batch('place',[
['Ghost Piece','Every fourth move arms a ghost for next turn.',each(4),g=>g.ghost=true],
['Four Corners','Filling all corners detonates the board.',g=>corner.every(i=>g.b[i]),g=>hit(g,all)],
['Tic Tac Toe','Full center square of nine triggers a Nova.',g=>ring(44).every(i=>g.b[i]),g=>{g.b[44].s=27;hit(g,ring(44))}],
['Triplets','Three matching neighbors ignite a gem.',always,(g,e)=>hit(g,e.pos.filter(i=>count(near[i],j=>g.b[j]?.c==g.b[i].c)>=3))],
['Lucky Dip','Every fifth move triggers one special.',each(5),g=>hit(g,[occupied(g).find(i=>g.b[i].s>=0)])],
['Alien Tax','Every sixth piece calls a UFO immediately.',each(6),(g,e)=>{g.b[e.pos[0]].s=32;hit(g,[e.pos[0]])},32],
['Rocket Fuel','Joining triangles launches a Rocket.',g=>g.joins,(g,e)=>{special(g,e.pos[0],{c:g.b[e.pos[0]].c,s:15});hit(g,e.pos)},15],
['Magic Number','Exactly thirteen gems turns them all Gold.',g=>occupied(g).length==13,g=>occupied(g).forEach(i=>g.b[i].s=5)],
['Snake Eyes','Two single gems in a row detonate the second.',(g,e)=>{let n=g.single;g.single=e.n==1;return n&&g.single},(g,e)=>hit(g,e.pos)],
['Blackout','Every twentieth placement consumes the whole board.',each(20),g=>hit(g,all)]
]);
group++;
batch('end',[
['Ice Age','Each Ice hit freezes three seconds.',sp(8),g=>freeze(g,g.tally[8]*3),8],
['Frost Giant','Each Ice hit adds two frozen seconds.',sp(8),g=>freeze(g,g.tally[8]*2),8],
['Blizzard','Two Ice hits freeze four seconds and grow three Ice.',g=>g.tally[8]>=2,g=>{freeze(g,4);g.next.push(8,8,8)},8],
['Frozen Moon','Moon hits sometimes freeze four seconds.',g=>sp(1)(g)&&!rnd(g,2),g=>freeze(g,4),1],
['Clockwork','Every fifth piece adds one second.',each(5),g=>time(g,1),30],
['Time Thief','Steal two seconds per line.',g=>g.multi,g=>time(g,2*g.multi),30],
['Golden Hour','Gold can give three seconds.',g=>sp(5)(g)&&!rnd(g,2),g=>time(g,3),5],
['Time Bomb','Bombs give half a second per gem destroyed.',sp(0),g=>time(g,g.gone.length*.5),0],
['Black Hole Clock','Black holes freeze six seconds.',sp(9),g=>freeze(g,6),9],
['Adrenaline Rush','Double points in the final five seconds.',g=>g.clock<=5,times(2),7],
['Frozen Fortune','Triple points while frozen.',g=>g.ice>0,times(3),6],
['Speed Demon','Stack 25 percent for moves under two seconds.',always,g=>{g.speed=g.elapsed-g.lastMove<2?(g.speed||0)+1:0;boost(g,1+g.speed*.25)},15],
['Perfect Timing','Clear again within two seconds to gain three.',g=>g.multi&&g.elapsed-g.lastClear<=2,g=>time(g,3),30],
['Lunar Clock','Every seventh line freezes seven seconds.',g=>g.multi&&g.lines%7<g.multi,g=>freeze(g,7),1]]);
card('Absolute Zero','Multiple Ice hits freeze their count squared times three seconds.','end',g=>g.tally[8]>=2?freeze(g,3*g.tally[8]**2):false,8,4);
batch('line',[
['Brain Freeze','Blue lines freeze five seconds.',color(4,10),g=>freeze(g,5),8],
['Rainbow Hourglass','Seven colors grant seven seconds.',(g,e)=>e.unique==7,g=>time(g,7),4],
['Monochrome Moment','One color restores five seconds.',(g,e)=>e.max==10,g=>time(g,5),28]]);
card('Borrowed Time','Start with ten extra seconds.','start',g=>g.clock+=10,30);
card('Chrono Crystal','Grow time crystals on about one in ten gems.','deal',g=>g.tray.flat().forEach(a=>{if(!rnd(g,10))a.s=31}),31);
for(let [n,d] of [['Snowball Effect','Each freeze adds a quarter second to the next.'],['Déjà Vu','Sometimes repeat the last time bonus.'],['Last Second','At zero get five seconds once.'],['Time Dilation','Slow the clock by twenty percent.'],['Temporal Echo','Freezes sometimes repeat once.']])card(n,d,'clock',()=>true,30);
