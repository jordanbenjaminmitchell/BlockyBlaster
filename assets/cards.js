// 360+ crystal-clear, 4-Gem powers (Ruby=0, Topaz=1, Emerald=2, Sapphire=3).
function batch(event,items,roleOverride){
 for(let [name,desc,test,action,icon,rank,role] of items)card(name,desc,event,(g,e)=>test(g,e)?(action(g,e),true):false,icon??group,rank,role||roleOverride)
}
const plus=n=>g=>add(g,n),times=n=>g=>boost(g,n),make=s=>g=>mark(g,s),tint=c=>(g,e)=>e.p.forEach(a=>a.c=c),
always=()=>true,each=n=>g=>g.moves%n==0,field=(g,c)=>occupied(g).filter(i=>g.b[i].c==c),
color=(c,n)=>(g,e)=>e.freq[c]>=n,sp=s=>g=>g.tally[s],multi=g=>g.multi>=2;

// GROUP 0: GEM COLOR PAYOFFS (Ruby, Topaz, Emerald, Sapphire + Quad Spectrum + Monochrome)
batch('line',[
['Sapphire Moon','Clear an all-Sapphire line to queue a Moon in your next tray.',(g,e)=>e.freq[3]==e.l.length,make(1),1],
['Quad Factory','Clear a Quad Spectrum line (all 4 Gems) to queue a Star and Rainbow.',(g,e)=>e.unique==4,g=>g.next.push(2,4),4],
['Perfect Harmony','Clear a single-Gem Monochrome line to triple your move score (x3).',(g,e)=>e.max==e.l.length,times(3)],
['Color Echo','Add your previous line\'s color bonus onto this line.',g=>g.prev,(g,e)=>e.factor+=g.prev.factor,24],
['Almost Pure','A line missing just 1 matching Gem still gets the full x10 Monochrome bonus.',(g,e)=>e.max==e.l.length-1,(g,e)=>e.factor=10],
['Ruby Burst','Clear a line with 5+ Ruby gems to blast a 3x3 ring in the middle.',color(0,5),(g,e)=>hit(g,ring(e.l[Math.floor(e.l.length/2)])),0],
['Sapphire Tide','Every Sapphire gem in a cleared line adds +35 bonus points.',color(3,1),(g,e)=>e.raw+=35*e.freq[3]],
['Topaz Jackpot','Clear a line with 4+ Topaz gems for a random +100 to +999 bonus.',color(1,4),g=>add(g,100+rnd(g,900)),5],
['Emerald Surge','Each Emerald gem in a cleared line boosts your score by x1.15.',color(2,1),(g,e)=>boost(g,1.15**e.freq[2])],
['Emerald Mint','Clear a line with 5+ Emerald gems to earn +1 Reroll.',color(2,5),g=>g.cash++],
['Ruby Shield','Clear a line with 5+ Ruby gems to protect your combo streak on your next miss.',color(0,5),g=>g.shield=true],
['Topaz Rim','Clear a line with Topaz at both ends to blast the entire outer rim.',(g,e)=>e.cs[0]==1&&e.cs[e.cs.length-1]==1,g=>hit(g,all.filter(edge))],
['Two-Tone','Clear a line with exactly 2 Gem colors to double its line score.',(g,e)=>e.unique==2,(g,e)=>e.raw*=2],
['Neon Bridge','Clear a line with the same Gem at both ends to queue a Lightning.',(g,e)=>e.cs[0]==e.cs[e.cs.length-1],make(3),3],
['Quad Crown','Clear a Quad Spectrum line (all 4 Gems) to multiply your move by x4.',(g,e)=>e.unique==4,times(4),4],
['Twin Topaz','Two Topaz gems side by side in the middle of a cleared line queue a Sun.',(g,e)=>{let m=Math.floor(e.cs.length/2);return e.cs[m-1]==1&&e.cs[m]==1},make(20),20],
['Gem Relay','Clear two lines in a row led by the same Gem color for x2 score.',(g,e)=>g.prev?.c==e.c,times(2)],
['Sapphire Twins','Clear a line with 5+ Sapphire gems to queue two Clones.',color(3,5),g=>g.next.push(11,11),11],
['Emerald Cut','Clear a line with exactly 1 Emerald gem to queue a Diamond.',(g,e)=>e.freq[2]==1,make(6),6],
['Prism Weave','Clear a line where no two adjacent gems share a color for x4 score.',(g,e)=>e.cs.every((c,i)=>!i||c!=e.cs[i-1]),times(4)],
['Spotlight Star','Clear a line led by the Stage Spotlight Gem to double its line score.',(g,e)=>g.spotGem!=null&&e.c==g.spotGem,(g,e)=>e.raw*=2,2],
['Ruby Furnace','Every Ruby gem in a cleared line adds +35 bonus points.',color(0,1),(g,e)=>e.raw+=35*e.freq[0],7],
['Topaz Shine','Every Topaz gem in a cleared line adds +35 bonus points.',color(1,1),(g,e)=>e.raw+=35*e.freq[1],5],
['Emerald Gleam','Every Emerald gem in a cleared line adds +35 bonus points.',color(2,1),(g,e)=>e.raw+=35*e.freq[2],16],
['Balanced Four','Clear a line with at least 2 of every single Gem color for x6 score!',(g,e)=>e.freq.every(n=>n>=2),times(6),4]
]);
batch('before',[
['Chameleon','33% chance a placed piece copies its neighbor\'s Gem color to build Monochrome lines.',(g,e)=>rnd(g,3)==0&&near[e.pos[0]].some(i=>g.b[i]),(g,e)=>tint(g.b[near[e.pos[0]].find(i=>g.b[i])].c)(g,e)],
['Ruby Shift','Every 3rd piece you place turns solid Ruby.',each(3),tint(0)],
['Sapphire Halves','Triangle half pieces automatically turn Sapphire when placed.',(g,e)=>e.p[0].h,tint(3)],
['Topaz Rush','Big pieces (5+ gems) automatically turn Topaz.',(g,e)=>e.n>=5,tint(1)],
['Emerald Streak','While on a combo streak, every piece you place turns Emerald.',g=>g.combo,tint(2)],
['Quad Brush','Every 4th piece is painted in all 4 Gem colors to set up Quad Spectrum lines.',each(4),(g,e)=>e.p.forEach((a,i)=>a.c=i%4),4],
['Spotlight Tint','Every 3rd piece automatically turns into the Stage Spotlight Gem.',each(3),(g,e)=>e.p.forEach(a=>a.c=g.spotGem??0),2],
['Sapphire Edge','Pieces placed along the left edge turn Sapphire.',(g,e)=>!e.x,tint(3)],
['Ruby Floor','Pieces touching the bottom edge turn Ruby.',(g,e)=>e.y+e.h==S,tint(0)]
]);
batch('place',[
['Ruby Rush','Earn double placement points for every Ruby gem you drop.',always,(g,e)=>add(g,e.p.filter(a=>a.c==0).reduce((n,a)=>n+(a.h?5:10),0))],
['Golden Touch','Every Topaz gem you place has a 1-in-3 chance to become Gold.',always,(g,e)=>e.pos.forEach(i=>{if(g.b[i].c==1&&rnd(g,3)==0)g.b[i].s=5}),5],
['Contrast Spark','Earn +15 bonus points for every different-colored neighbor touching your piece.',always,(g,e)=>e.pos.forEach(i=>add(g,15*count(near[i],j=>g.b[j]&&g.b[j].c!=g.b[i].c)))],
['Topaz Splash','Topaz gems paint all 4 adjacent neighbors Topaz when placed.',always,(g,e)=>e.pos.filter(i=>g.b[i].c==1).forEach(i=>near[i].forEach(j=>{if(g.b[j])g.b[j].c=1})),28],
['Gem Choir','Earn +25 bonus points for each distinct Gem color currently on the board.',always,g=>add(g,25*new Set(occupied(g).map(i=>g.b[i].c)).size)],
['Ruby Rocket','Place a piece with 4+ Ruby gems to queue a Rocket.',(g,e)=>count(e.p,a=>a.c==0)>=4,make(15),15],
['Sapphire Jet','Fuse a Sapphire triangle half to blast all 4 adjacent neighbors.',(g,e)=>g.joins&&e.p[0].c==3,(g,e)=>hit(g,near[e.pos[0]])],
['Mix Tape','Multi-colored pieces boost your move score by x1.6.',(g,e)=>e.p.some(a=>a.c!=e.p[0].c),times(1.6)],
['Emerald Column','Emerald pieces paint their entire column Emerald.',(g,e)=>e.p[0].c==2,(g,e)=>lines[S+e.x].forEach(i=>{if(g.b[i])g.b[i].c=2}),28],
['Lucky Emerald','Having 8+ Emerald gems on the board queues a Lucky.',g=>field(g,2).length>=8,make(25),25],
['Solar Wind','Place Topaz next to Ruby to queue a Comet.',(g,e)=>e.pos.some(i=>g.b[i].c==1&&near[i].some(j=>g.b[j]?.c==0)),make(21),21],
['Color Crush','Touch 5+ matching-color neighbors in one drop to queue a Paint gem.',g=>g.matches>=5,make(28),28],
['Sapphire Wave','Sapphire pieces paint their entire row Sapphire.',(g,e)=>e.p[0].c==3,(g,e)=>lines[e.y].forEach(i=>{if(g.b[i])g.b[i].c=3}),28],
['Ruby Chain','Placing a Ruby piece next to 3+ Ruby gems immediately queues a Fire.',(g,e)=>e.p[0].c==0&&g.matches>=3,make(7),7]
]);

// GROUP 1: SPECIAL FORGE (35 cards — queue & spawn specific special blocks)
group++;
const forgeNames='Boom Buddy|Moon Garden|Star Nursery|Storm Chaser|Rainbow Party|Mint Press|Diamond Mine|Firestarter|Frostbite|Dark Matter|Big Times|Copy Shop|Pole Star|Gift Wrap|Wormhole|Rocket Rally|Crystal Cave|Rock Rain|Joker Club|Treasure Map|Sunrise|Comet Tail|Laser Tag|Phantom|Echo Bay|Lucky Pebble|Jelly Jam|Nova Bloom|Paint Pot|Milky Way|UFO Patrol'.split('|');
forgeNames.forEach((name,i)=>{let s=i==30?32:i;card(name,'About 1 in 6 plain gems dealt to your tray becomes a '+names[s]+'.','deal',g=>g.tray.flat().forEach(a=>{if(a.s<0&&!rnd(g,6))a.s=s}),s)});
batch('deal',[
['Launch Pad','Always put a Rocket on the 3rd piece of every tray.',always,g=>g.tray[2][0].s=15,15],
['Alien Visit','Always put a UFO on the smallest piece of every tray.',always,g=>g.tray.slice().sort((a,b)=>a.length-b.length)[0][0].s=32,32],
['Twin Engines','Both ends of every 4+ gem piece become Bombs.',always,g=>g.tray.filter(p=>p.length>=4).forEach(p=>p[0].s=p[p.length-1].s=0),0],
['Star Split','When triangle halves appear in your tray, load them with a Moon and Star.',g=>g.tray[0][0].h,g=>{g.tray[0][0].s=1;g.tray[1][0].s=2},1],
['Spotlight Forge','Every Spotlight Gem piece in your tray gets a Star on its first gem.',always,g=>g.tray.forEach(p=>{if(p[0].c==g.spotGem)p[0].s=2}),2],
['Comet Dock','Every 3rd tray loads a Comet onto the middle piece.',each(3),g=>{if(g.tray[1])g.tray[1][0].s=21},21],
['Prism Dock','Every 3rd tray loads a Rainbow onto the 1st piece.',each(3),g=>{if(g.tray[0])g.tray[0][0].s=4},4],
['Diamond Dock','Every 4th tray loads a Diamond onto the largest piece.',each(4),g=>{g.tray.slice().sort((a,b)=>b.length-a.length)[0][0].s=6},6]
]);

// GROUP 2: LINE BONUS (35 cards)
group++;
batch('line',[
['Horizon','Every cleared row adds +100 bonus points before color bonuses.',(g,e)=>e.row,(g,e)=>e.raw+=100],
['Sky High','Cleared columns gain +20 bonus points per step from left to right.',(g,e)=>!e.row,(g,e)=>e.raw+=20*(e.n-S+1)],
['Top Shelf','Clearing the top row queues a Treasure.',(g,e)=>!e.n,make(19),19],
['Rock Bottom','Clearing the bottom row also blasts the row directly above it.',(g,e)=>e.n==S-1,g=>hit(g,lines[S-2]),0],
['Outer Ring','Clearing any outer edge row or column triples your move (x3).',(g,e)=>[0,S-1,S,2*S-1].includes(e.n),times(3)],
['Core Drill','Clearing a center row or column blasts the middle 4 squares.',(g,e)=>[Math.floor(S/2)-1,Math.floor(S/2)].includes(e.n%S),g=>hit(g,center4)],
['Domino Effect','Clearing a row also blasts the entire row below it.',(g,e)=>e.row&&e.n<S-1,(g,e)=>hit(g,lines[e.n+1])],
['Side Swipe','Clearing a column also blasts the column to its left.',(g,e)=>e.n>S,(g,e)=>hit(g,lines[e.n-1])],
['Mirror Lake','Every cleared line also blasts its opposite reflection across the board.',always,(g,e)=>hit(g,e.l.map(reflect)),14],
['Zipper','Clearing a row also blasts its matching column (and vice versa).',always,(g,e)=>hit(g,lines[(e.n+S)%(2*S)])],
['Cross Stitch','Switch between clearing a row and a column to double your move (x2).',(g,e)=>g.prev&&g.prev.row!=e.row,times(2)],
['Parallel','Clear two rows in a row to queue a Laser.',(g,e)=>e.row&&g.prev?.row,make(22),22],
['Repeat Lane','Clear the exact same row or column twice in a row for x5 score.',(g,e)=>g.prev?.n==e.n,times(5)],
['Staircase','Clear a row or column directly beside the previous one for +500 bonus points.',(g,e)=>Math.abs(e.n-g.prev?.n)==1,plus(500)],
['Lunar Eclipse','Every 7th cleared line pays +50 bonus points for every gem on the board.',g=>!(g.lines%7),g=>add(g,50*occupied(g).length),1],
['First Light','Your first cleared line each stage queues a Sun.',g=>g.lines==1,make(20),20],
['Line Cook','Each line cleared this stage permanently adds +15 extra points to future lines.',always,(g,e)=>e.raw+=15*g.lines],
['Clean Cut','Clear a line with zero special blocks to triple its line score.',(g,e)=>e.cells.every(a=>a.s<0),(g,e)=>e.raw*=3],
['Moon Landing','Lines containing a Moon triple their color bonus (x3).',(g,e)=>e.cells.some(a=>a.s==1),(g,e)=>e.factor*=3,1],
['Stargazer','Clearing a line with a Star queues a Supernova.',(g,e)=>e.cells.some(a=>a.s==2),make(27),27],
['Patchwork','Every fused triangle square in a cleared line adds +200 bonus points.',always,(g,e)=>e.raw+=200*count(e.cells,a=>a.other)],
['Full House','Clear a line with 3+ special blocks to queue a Galaxy.',(g,e)=>count(e.cells,a=>a.s>=0)>=3,make(29),29],
['Twin Peaks','A line tied for most common Gem color gains +2 to its color bonus.',(g,e)=>count(e.freq,n=>n==e.max)>1,(g,e)=>e.factor+=2],
['Odd Jobs','Every odd-numbered line clear queues a Mystery.',g=>g.lines%2,make(13),13],
['Even Steven','Every even-numbered line repeats your previous line\'s points.',g=>!(g.lines%2),g=>add(g,g.lastLine)],
['Bookends','A special block at either end of a cleared line explodes both ends.',(g,e)=>e.cells[0].s>=0||e.cells[e.cells.length-1].s>=0,(g,e)=>hit(g,ring(e.l[0]).concat(ring(e.l[e.l.length-1]))),0],
['Striped Socks','Clear an alternating 2-Gem line to earn +1 Reroll.',(g,e)=>e.alt,g=>g.cash++],
['Middle Out','Two matching Gems in the middle of a cleared line blast both center crossing lanes.',(g,e)=>{let m=Math.floor(e.cs.length/2);return e.cs[m-1]==e.cs[m]},(g,e)=>[Math.floor(S/2)-1,Math.floor(S/2)].forEach(n=>hit(g,lines[n+(e.row?S:0)]))],
['Heavy Traffic','Clearing lines while the board is over half full triples your move (x3).',g=>occupied(g).length>all.length/2,times(3)],
['Short Circuit','Clearing a line with Lightning also blasts the main diagonal.',(g,e)=>e.cells.some(a=>a.s==3),g=>hit(g,all.filter(i=>X(i)==Y(i))),3],
['Long Shot','Clearing any 11+ square line on a shaped board triples its line score.',(g,e)=>e.len>=11,(g,e)=>e.raw*=3],
['Compact Cut','Clearing a short 4-to-7 square line on a shaped board adds +250 bonus points.',(g,e)=>e.len<=7,plus(250)],
['Column King','Every cleared column adds +100 bonus points before color bonuses.',(g,e)=>!e.row,(g,e)=>e.raw+=100],
['Dual Harmony','Clearing a line with a Dual-Color fused triangle adds +300 bonus points.',(g,e)=>e.cells.some(a=>a.c2!=null),plus(300)],
['Triple Gem','Clear a line containing at least 3 of every color present for x2.5 score.',(g,e)=>e.freq.filter(Boolean).every(n=>n>=3),times(2.5)]
]);

// GROUP 3: SCORE BOOST (36 cards)
group++;
batch('end',[
['Double Trouble','Clear 2 lines in one move to triple your score (x3).',g=>g.multi==2,times(3)],
['Combo Fever','Each consecutive combo streak step adds +50% to your score boost.',g=>g.combo,g=>g.extra+=g.combo*.5],
['Echo Chamber','25% chance any line clear scores double (x2).',g=>g.multi&&!rnd(g,4),times(2),24],
['Small but Mighty','Placing a single 1-gem piece adds +120 bonus points.',(g,e)=>e.n==1,plus(120)],
['Giant Slayer','Big pieces (5+ gems) add 2^(piece size) bonus points.',(g,e)=>e.n>=5,(g,e)=>add(g,2**e.n)],
['Corner King','Placing any gem on a board corner doubles your move (x2).',(g,e)=>e.pos.some(i=>corner.includes(i)),times(2)],
['Jackpot','5% chance any line clear hits a massive x25 jackpot!',g=>g.multi&&!rnd(g,20),times(25),25],
['Hat Trick','Clear 3+ lines in one move to queue a Multiplier.',g=>g.multi>=3,make(10),10],
['Fresh Start','Your very first move of every stage gains +200 bonus points.',g=>g.moves==1,plus(200)],
['Finale','Placing the final piece of a tray doubles your move (x2).',g=>g.tray.every(a=>!a),times(2)],
['Comeback','After 3 moves without a clear, gain +60 bonus points per dry move.',g=>g.dry>=3,g=>add(g,g.dry*60)],
['Diamond Hands','Each unused Reroll in your bank adds +25 bonus points every move.',always,g=>add(g,g.cash*25),6],
['Lucky Seven','Every 7th piece you place scores x7 points.',each(7),times(7),25],
['Square Deal','Square-shaped pieces (1x1, 2x2, 3x3) add +90 bonus points per side length.',(g,e)=>e.w==e.h,(g,e)=>add(g,e.w*90)],
['Sharp Turn','Fusing two triangle halves pays 60 x (color matches + 1)^2 bonus points.',g=>g.joins,g=>add(g,60*(g.matches+1)**2)],
['Vacuum','Clearing the entire board completely empty pays +2,500 bonus points.',g=>!g.b.some(Boolean),plus(2500)],
['Big Bang','Destroying 20+ gems in a single move multiplies your score by x5.',g=>g.gone.length>=20,times(5),27],
['Solo Flight','Clearing exactly 1 line with no special triggers adds +350 bonus points.',g=>g.multi==1&&!g.hits,plus(350)],
['Spark Plug','Gain +40 bonus points for every special block still sitting on the board.',always,g=>add(g,40*count(g.b,a=>a?.s>=0))],
['Crowd Pleaser','Gain +3 bonus points for every filled square on the board.',always,g=>add(g,occupied(g).length*3)],
['Chain Mail','Each special block triggered in a move boosts score by x1.1 (stacks!).',g=>g.hits,g=>boost(g,1.1**g.hits)],
['Triple Crown','Every 3rd combo step pays your last cleared line\'s points a second time.',g=>g.multi&&!(g.combo%3),g=>add(g,g.lastLine)],
['Orbit','Every 10 moves, permanently double your stage score scale (x2, x4...).',each(10),g=>g.scale=String(BigInt(g.scale)*2n)],
['Photo Finish','Fusing triangles during an active combo adds +4 to your score boost.',g=>g.combo&&g.joins,g=>g.extra+=4],
['Rising Star','Add +6 bonus points multiplied by your current move count.',always,g=>add(g,g.moves*6),2],
['Pair Up','Touch exactly 2 matching-color neighbors to queue a Diamond.',g=>g.matches==2,make(6),6],
['High Five','Touch 5+ matching-color neighbors to earn +55 bonus points per match.',g=>g.matches>=5,g=>add(g,g.matches*55)],
['Zero Gravity','Placing a piece with zero matching neighbors boosts the move by x1.8.',g=>!g.matches,times(1.8)],
['Rainbow Road','Each distinct type of special triggered in one move adds +50% score boost.',g=>g.hits,g=>g.extra+=Object.keys(g.tally).length*.5,4],
['Boss Bounty','Every move during a Boss stage scores triple (x3).',g=>g.boss,times(3)],
['Star Tile Surge','Landing a piece on a golden Star Floor Tile triples that move (x3)!',g=>g.starHit,times(3),2],
['Pure Fusion Crown','Triggering a Pure Fusion (same-color triangles) doubles your move (x2).',g=>g.pureJoins,times(2),6],
['Quad Finisher','Clearing 3+ lines in one move multiplies your score by x4.',g=>g.multi>=3,times(4),10],
['Spotlight Streak','Each Spotlight Gem clear this stage adds +100 bonus points to every clear.',g=>g.multi&&g.spotHits,g=>add(g,g.spotHits*100),2],
['Overdrive','Reaching a 5x combo streak multiplies your move by x4.',g=>g.combo>=5,times(4),15],
['Clean Sweep','Having fewer than 15 gems left on the board doubles your move (x2).',g=>occupied(g).length<15,times(2)]
]);

// GROUP 4: TRAY CONTROL & BLOCK-DECK SCULPTING (45 cards — manipulate what blocks & colors you get!)
group++;
const shape=(g,k,i)=>g.tray[k]=shapes[i].map(a=>({...a,...tile(g,g.tray[k][0].c)})),
edit=fn=>g=>g.tray=g.tray.map((p,k)=>fn(p,k,g)||p),dot=p=>[{...p[0],x:0,y:0,h:0}];
batch('start',[
['Slim Deck','Ban giant 5+ gem shapes from being dealt into your tray all stage.',always,g=>g.banBig=true,16],
['Ruby Deck','Strongly bias your dealt trays toward Ruby gems for easy Monochrome lines.',always,g=>g.preferColor=0,0],
['Topaz Deck','Strongly bias your dealt trays toward Topaz gems for easy Monochrome lines.',always,g=>g.preferColor=1,5],
['Emerald Deck','Strongly bias your dealt trays toward Emerald gems for easy Monochrome lines.',always,g=>g.preferColor=2,16],
['Sapphire Deck','Strongly bias your dealt trays toward Sapphire gems for easy Monochrome lines.',always,g=>g.preferColor=3,1],
['Spotlight Deck','Bias your dealt trays toward the Stage Spotlight Gem automatically.',always,g=>g.preferColor=g.spotGem,2],
['Pure Trays','Every dealt piece is guaranteed to be a solid single Gem color.',always,g=>g.allMonoTray=true,4],
['Triangle Foundry','Every single tray guarantees a matching pair of Triangle Halves.',always,g=>g.forceTri=true,6]
]);
batch('deal',[
['Tiny Trouble','Shrink huge 6+ gem pieces into a nimble single Bomb.',always,edit(p=>p.length>=6&&[{...dot(p)[0],s:0}]),0],
['Clone Army','Replace the 3rd tray slot with a copy of your smallest piece.',always,g=>g.tray[2]=copy(g.tray.slice().sort((a,b)=>a.length-b.length)[0]),11],
['Stretch','Single 1-gem pieces expand into 2-gem dominoes.',always,edit(p=>p.length==1&&!p[0].h&&[...p,{...p[0],x:1}])],
['Flat Pack','Flatten tall pieces sideways and arm the front with a Rocket.',always,edit(p=>{if(height(p)>width(p)){let r=rot(p);r[0].s=15;return r}}),15],
['High Rise','Stand wide pieces upright and arm the top with a Lightning.',always,edit(p=>{if(width(p)>height(p)){let r=rot(p);r[0].s=3;return r}}),3],
['Mirror','Mirror the middle piece and load a Portal onto its corner.',always,edit((p,k)=>{if(k==1&&!p.some(a=>a.h)){let r=norm(p.map(a=>({...a,x:-a.x})));r[0].s=14;return r}}),14],
['Puzzle Pair','Every 2nd tray deals a matching pair of triangle halves.',each(6),g=>[0,1].forEach(k=>g.tray[k]=[{...dot(g.tray[k])[0],h:1+2*k}])],
['Brick Oven','Turn the 3rd tray piece into a solid 2x2 square.',always,g=>shape(g,2,9)],
['Fence','Turn the 3rd tray piece into a straight 3-gem bar.',always,g=>shape(g,2,3)],
['Elbow Room','Reshape awkward 4-gem pieces into neat L-elbows.',always,edit(p=>p.length==4&&shapes[5].map((a,i)=>({...p[i],...a})))],
['Trim','Snip 1 gem off pieces larger than 4 gems so they fit tighter gaps.',always,edit(p=>p.length>4&&norm(p.slice(0,-1)))],
['Outline','Hollow out giant 3x3 blocks into an 8-gem ring.',always,edit(p=>p.length==9&&p.filter(a=>a.x!=1||a.y!=1))],
['Complete Me','Upgrade triangle halves into full gems carrying a Star.',always,edit(p=>p[0].h&&[{...dot(p)[0],s:2}]),2],
['Slinky','Straighten bent 3-5 gem pieces into straight bars with a Laser.',always,edit(p=>{if(p.length>2&&p.length<=5){let r=p.map((a,x)=>({...a,x,y:0}));r[0].s=22;return r}}),22],
['Pinwheel','Turn the 3rd piece into a 2x2 pinwheel loaded with a Star and Comet.',always,g=>{shape(g,2,9);g.tray[2][0].s=2;g.tray[2][3].s=21},21],
['Baby Boom','Turn the 1st tray piece into a nimble single Bomb.',always,g=>g.tray[0]=[{...dot(g.tray[0])[0],s:0}],0],
['Rocket Ship','Every vertical bar in your tray starts with a Rocket.',always,edit(p=>{if(width(p)==1&&p.length>1)p[0].s=15}),15],
['Star Point','Every bent piece gets a Star at its tip.',always,edit(p=>{if(width(p)>1&&height(p)>1)p[p.length-1].s=2}),2],
['Heavy Metal','Every big 5+ gem piece turns completely into Gold.',always,edit(p=>{if(p.length>=5)p.forEach(a=>a.s=5)}),5],
['Square Dance','Every 2x2 square starts with a Moon in one corner.',always,edit(p=>{if(p.length==4&&width(p)==2&&height(p)==2)p[0].s=1}),1],
['Balance','If all 3 tray pieces are big (3+ gems), shrink the middle one to 1 gem.',g=>g.tray.every(p=>p.length>=3),g=>shape(g,1,0)],
['Little Dipper','Dominoes gain two contrasting Gem colors and a Rainbow gem.',always,edit(p=>{if(p.length==2){p[1].c=(p[0].c+1)%4;p[1].s=4}}),4],
['Fuse','Every 3-gem piece becomes solid Ruby Fire.',always,edit(p=>{if(p.length==3)p.forEach(a=>{a.c=0;a.s=7})}),7],
['Constellation','Reshape 5-gem pieces into symmetrical + crosses.',always,edit(p=>p.length==5&&[[1,0],[0,1],[1,1],[2,1],[1,2]].map(([x,y],i)=>({...p[i],x,y})))],
['Shape Shifter','Unlock the Mirror button (once per tray) to flip any piece horizontally.',always,g=>g.turn=true],
['Color Sync','Paint all 3 pieces in every dealt tray the exact same Gem color!',always,g=>{let c=g.tray[0][0].c;g.tray.forEach(p=>p.forEach(a=>a.c=c))},28],
['Quad Deal','Paint the 3 tray pieces in distinct Gem colors to fuel Quad Spectrum lines.',always,g=>g.tray.forEach((p,k)=>p.forEach(a=>a.c=(k+(g.moves%4))%4)),4],
['Domino Press','Turn the 1st piece of every tray into a clean 2-gem domino.',always,g=>shape(g,0,1)],
['Long Bar','Turn the 2nd piece of every tray into a sleek 4-gem straight bar.',always,g=>shape(g,1,4)],
['Twin Halves','Whenever your tray has a 1-gem piece, convert Slots 1 & 2 into matching same-color Triangle Halves.',g=>g.tray.some(p=>p.length==1),g=>{let c=g.tray[0][0].c;g.tray[0]=[{x:0,y:0,h:1,c,s:g.tray[0][0].s}];g.tray[1]=[{x:0,y:0,h:3,c,s:g.tray[1][0].s}]}],
['Wild Tip','The last gem of every 3+ gem piece becomes a Wildcard.',always,edit(p=>{if(p.length>=3)p[p.length-1].s=18}),18],
['Spot Paint','Slot 1 of every tray is automatically painted the Stage Spotlight Gem.',always,g=>g.tray[0].forEach(a=>a.c=g.spotGem??0),2],
['Compact Kit','If any piece is wider than 3 squares, reshape it into a neat 2x2 square.',always,g=>{let sq=shapes.find(x=>x.length==4&&width(x)==2&&height(x)==2)||shapes[4];g.tray=g.tray.map(p=>p&&width(p)>3?sq.map(a=>({...a,...tile(g,p[0].c)})):p)}],
['Precision Dot','Every 2nd tray turns Slot 1 into a 1x1 Precision Gem with a Diamond.',each(2),g=>g.tray[0]=[{...dot(g.tray[0])[0],s:6}],6],
['Double Rocket','Straight bars of length 4+ carry Rockets on both ends.',always,edit(p=>{if((width(p)==1||height(p)==1)&&p.length>=4){p[0].s=15;p[p.length-1].s=15}}),15],
['Magnet Tip','Bent L-pieces start with a Magnet on the corner.',always,edit(p=>{if(width(p)>1&&height(p)>1&&p.length<=4)p[0].s=12}),12],
['Tri-Color','3-gem pieces carry 3 distinct Gem colors to help finish Quad Spectrums.',always,edit(p=>{if(p.length==3)p.forEach((a,i)=>a.c=(a.c+i)%4)}),4]
]);

// GROUP 5: SPECIAL CHAIN (30 cards)
group++;
const chain=(s,name,d,fn)=>card(name,names[s]+' upgrade: '+d,'special',(g,e)=>e.s==s?(fn(g,e),true):false,s);
chain(0,'Aftershock','Also blast a huge 5x5 outer ring around the Bomb.',(g,e)=>hit(g,ring(e.i,2)));
chain(1,'Moon Dust','Queue 3 Stars into your next tray.',g=>g.next.push(2,2,2));
chain(2,'Star Link','Trigger every other Star currently on the board.',g=>hit(g,all.filter(i=>g.b[i]?.s==2)));
chain(3,'Thunder','Also strike both columns next to the Lightning.',(g,e)=>hit(g,all.filter(i=>Math.abs(X(i)-X(e.i))==1)));
chain(4,'Prism Break','Clear every gem of one random Gem color across the board.',g=>hit(g,field(g,rnd(g,4))));
chain(5,'Gold Mine','Earn +1 Reroll whenever Gold triggers.',g=>g.cash++);
chain(6,'Diamond Cutter','Slice both X-diagonals passing through the Diamond.',(g,e)=>hit(g,all.filter(i=>Math.abs(X(i)-X(e.i))==Math.abs(Y(i)-Y(e.i)))));
chain(7,'Heat Wave','Ignite and clear every Ruby gem on the board.',g=>hit(g,field(g,0)));
chain(8,'Hailstorm','Queue 2 Ice gems into your next tray.',g=>g.next.push(8,8));
chain(9,'Event Horizon','Also consume all 4 outer corners of the board.',g=>hit(g,corner));
chain(10,'Compound Interest','Add +100% to your score boost for every special hit this turn.',g=>g.extra+=g.hits);
chain(11,'Copy Cat','Queue a copy of the last different special you triggered.',g=>mark(g,Number(Object.keys(g.tally).find(s=>s!=11)??2)));
chain(12,'Iron Core','Pull in and trigger every Gold gem on the board.',g=>hit(g,all.filter(i=>g.b[i]?.s==5)));
chain(13,'Surprise Party','Queue a random special block into your next tray.',g=>mark(g,rnd(g,30)));
chain(14,'Warp Drive','Blast the opposite row and column across the board.',(g,e)=>hit(g,[...e.row,...e.col].map(reflect)));
chain(15,'Booster','Rocket blasts its entire column as well as its row!',(g,e)=>hit(g,e.col));
chain(16,'Crystal Ball','Transform adjacent gems into Diamonds.',(g,e)=>near[e.i].forEach(i=>{if(g.b[i])g.b[i].s=6}));
chain(17,'Extinction','Crash shockwaves into all 4 corners of the board.',g=>hit(g,corner.flatMap(i=>ring(i))));
chain(19,'Pirate Ship','Queue a Rocket and a Gold into your next tray.',g=>g.next.push(15,5));
chain(20,'Solar Flare','Absorb every Topaz and Ruby gem on the board.',g=>hit(g,field(g,0).concat(field(g,1))));
chain(21,'Comet Cross','Comet slices BOTH diagonals in a giant X!',(g,e)=>hit(g,all.filter(i=>X(i)-X(e.i)==-(Y(i)-Y(e.i)))));
chain(22,'Laser Sweep','Laser also blasts its entire row!',(g,e)=>hit(g,e.row));
chain(24,'Sound Wave','Repeat your last special payout twice.',g=>add(g,2*(g.lastSpecial||60)));
chain(26,'Sticky','Turn the next piece in your tray into Jelly.',g=>g.tray.find(Boolean)?.forEach(a=>a.s=26));
chain(28,'Color Storm','Paint triggers also convert every corner gem to that Gem color.',(g,e)=>corner.forEach(i=>{if(g.b[i])g.b[i].c=e.a.c}));
chain(29,'Galaxy Nova','Galaxy triggers also queue a Supernova into your next tray.',g=>mark(g,27));
chain(32,'Mothership','Also beam up every gem on the board matching the UFO\'s Gem color.',(g,e)=>hit(g,field(g,e.a.c)));
batch('end',[
['Supernova','Triggering 2+ Stars in one move queues a Supernova and pays x5.',g=>g.tally[2]>=2,g=>{mark(g,27);boost(g,5)},27],
['Chain Lightning','Triggering 3+ specials in one move queues 3 Lightnings.',g=>g.hits>=3,g=>g.next.push(3,3,3),3],
['UFO Fleet','Triggering 2+ Rockets in one move calls a UFO into your next tray.',g=>g.tally[15]>=2,make(32),32]
]);

// GROUP 6: BOARD BONUS (25 cards — ALL nonsensical board spins/flips removed & replaced with clear payoffs!)
group++;
batch('end',[
['Corner Purge','After a line clear, automatically sweep any stray gems sitting in the 4 corners.',g=>g.multi,g=>hit(g,corner)],
['Sky Lift','After a double line clear, queue two Stars into your next tray.',multi,g=>g.next.push(2,2),2],
['Gem Surge','Every 6th move awards +300 bonus points.',each(6),plus(300)],
['Fusion Pulse','After fusing two triangle halves, blast all 4 corners for bonus points.',g=>g.joins,g=>hit(g,corner)],
['Orbital Sweep','Triggering 3+ specials in one move sweeps the entire outer rim of the board!',g=>g.hits>=3,g=>hit(g,all.filter(edge))],
['Star Sight','Every 5th move paints the remaining tray pieces to match the Stage Spotlight Gem.',each(5),g=>g.tray.forEach(p=>{if(p)p.forEach(a=>a.c=g.spotGem??0)}),2],
['Corner Shop','Any plain gem sitting in a board corner automatically upgrades to Treasure.',always,g=>corner.forEach(i=>{if(g.b[i]?.s<0)g.b[i].s=19}),19],
['City Lights','After any line clear, paint all outer-rim gems Topaz to line up Monochrome clears.',g=>g.multi,g=>occupied(g).filter(edge).forEach(i=>g.b[i].c=1)],
['Core Reactor','Any gem in the center 4 squares automatically becomes a Bomb.',always,g=>center4.forEach(i=>{if(g.b[i])g.b[i].s=0}),0],
['Mosaic','Every 4th move, any unjoined triangle halves fill into solid squares.',each(4),g=>occupied(g).forEach(i=>g.b[i].h=0)],
['Rim Guard','Every cleared line with a gem on the outer edge adds +120 bonus points.',g=>g.multi&&g.gone.some(([i])=>edge(i)),plus(120)],
['Star Harvester','Landing on a golden Star Floor Tile queues a Star into your next tray.',g=>g.starHit,make(2),2],
['Meteor Deflector','Deflecting a Meteor Shower rock also queues a Supernova!',g=>g.deflected,make(27),27]
]);
batch('place',[
['Center Stage','Placing a gem on the center square blasts a 3x3 patch around it.',(g,e)=>e.pos.includes(centerCell),g=>hit(g,ring(centerCell))],
['Gutter','Placing a gem on any corner blasts all 4 corners.',(g,e)=>e.pos.some(i=>corner.includes(i)),g=>hit(g,corner)],
['Lawn Mower','Every 8th move, automatically sweep the entire bottom row.',each(8),g=>hit(g,lines[S-1])],
['Spark Trail','Blast the square directly above every gem you place.',always,(g,e)=>hit(g,e.pos.map(i=>i-S).filter(i=>i>=0&&!e.pos.includes(i)))],
['Trapdoor','Placing a single full 1x1 gem blasts its entire column.',(g,e)=>e.n==1&&!e.p[0].h,(g,e)=>hit(g,lines[S+e.x])],
['Checkers','Every 10th move, sweep every alternating checkerboard square.',each(10),g=>hit(g,all.filter(i=>(X(i)+Y(i))%2))],
['Diagonal Dash','Fusing two triangle halves blasts both long X-diagonals.',g=>g.joins,g=>hit(g,all.filter(i=>X(i)==Y(i)||X(i)+Y(i)==S-1))],
['Breathing Room','Whenever 60+ gems fill the board, automatically clear the fullest row.',g=>occupied(g).length>=60,g=>hit(g,lines.slice(0,S).filter(x=>x.length).sort((a,b)=>count(b,i=>g.b[i])-count(a,i=>g.b[i]))[0])],
['Solitude','Every 3rd move, collect all isolated gems with no neighbors.',each(3),g=>hit(g,occupied(g).filter(i=>!near[i].some(j=>g.b[j])))],
['Twilight','Every 9th move, sweep the entire top half of the board.',each(9),g=>hit(g,all.slice(0,Math.floor(all.length/2)))],
['Edge Cutter','Placing a piece touching 2+ outer edges blasts the center 4 squares.',(g,e)=>count(e.pos,edge)>=2,g=>hit(g,center4)],
['Twin Corners','Placing a piece in a corner paints all other corners the same Gem color.',(g,e)=>e.pos.some(i=>corner.includes(i)),(g,e)=>corner.forEach(i=>{if(g.b[i])g.b[i].c=e.p[0].c})]
]);

// GROUP 7: MARKET & REWARD ECONOMY (18 cards)
group++;
batch('start',[
['Allowance','Start every stage with +1 extra Reroll.',always,g=>g.cash++],
['Boss Chest','Boss stages grant +4 bonus Rerolls at the start.',g=>g.boss,g=>g.cash+=4],
['Interest','Start every stage by doubling your saved Rerolls (up to +10).',g=>g.cash,g=>g.cash+=Math.min(10,g.cash)],
['Safety Net','If you enter a stage with 0 Rerolls, start with 2 Rerolls.',g=>!g.cash,g=>g.cash=2],
['Shooting Gallery','Spend 1 Reroll at stage start to queue 3 Rockets.',g=>g.cash,g=>{g.cash--;g.next.push(15,15,15)},15],
['Collector','Start every stage with +1 Reroll for every 5 distinct boosts you own.',always,g=>g.cash+=Math.floor(new Set(g.build).size/5)]
]);
batch('end',[
['Tip Jar','Every 5th line cleared earns +1 Reroll.',g=>g.multi&&g.lines%5<g.multi,g=>g.cash++],
['Double Pay','Clearing 2+ lines in one move earns +2 Rerolls.',multi,g=>g.cash+=2],
['Bingo','Triggering 5+ specials in one move lets you pick 2 rewards after the stage!',g=>g.hits>=5,g=>g.bonus=1],
['Merge Bonus','Every 3rd triangle fusion earns +1 Reroll.',g=>g.joins&&++g.merges%3==0,g=>g.cash++],
['Stunt Pay','Reach a 3x combo streak to guarantee an Epic card in your next reward.',g=>g.multi&&g.combo==3,g=>g.rare=3],
['Quad Dividend','Every Quad Spectrum line (all 4 Gems) earns +1 Reroll.',g=>g.patterns.some(a=>a[0]=='QUAD SPECTRUM'),g=>g.cash++]
]);
batch('start',[
['Black Card','Beating a Boss stage guarantees a Legendary reward offer.',g=>g.boss,g=>g.rare=4],
['Two Scoops','Every 4th stage grants 2 reward picks instead of 1.',g=>g.level%4==0,g=>g.bonus=1],
['Family Album','Your first reward slot repeats a boost you already own so you can stack it.',always,g=>g.repeat=true],
['Trade Winds','Unlock a once-per-stage button on the reward screen to swap your oldest boost.',always,g=>g.trade=true],
['VIP Pass','Every 3rd stage guarantees an Epic or Legendary reward offer.',g=>g.level%3==0,g=>g.rare=3],
['UFO Charter','Spend 1 Reroll at stage start to queue 2 UFOs.',g=>g.cash,g=>{g.cash--;g.next.push(32,32)},32]
]);

// GROUP 8: ACTIVE TAP-TO-FIRE TOOLS & RESCUE (28 cards — tactical gadgets you choose when to fire!)
group++;
batch('start',[
['Gem Painter','ACTIVE TOOL: Start every stage with 2 Paint charges (tap 🎨 then a tray piece to recolor it to the Spotlight Gem).',always,g=>g.painter=(g.painter||0)+2,28],
['Block Splitter','ACTIVE TOOL: Start every stage with 2 Split charges (tap ✂️ then a tray piece to cut it into a nimble 2-gem domino).',always,g=>g.splitter=(g.splitter||0)+2,22],
['Gem Magnet','ACTIVE TOOL: Start every stage with 1 Magnet Pulse (tap 🧲 to group your most common Gem color together).',always,g=>g.magnetTool=(g.magnetTool||0)+1,12],
['Wild Spark','ACTIVE TOOL: Start every stage with 2 Wild Sparks (tap ✨ to turn 20% of regular board blocks into random Special Blocks).',always,g=>g.sparkTool=(g.sparkTool||0)+2,27,3],
['Spark Battery','ACTIVE TOOL: Start every stage with +1 ✨ Wild Spark charge.',always,g=>g.sparkTool=(g.sparkTool||0)+1,27,1],
['Master Toolkit','ACTIVE TOOL: Start every stage with +1 Paint, +1 Split, and +1 Tray Swap charge.',always,g=>{g.painter=(g.painter||0)+1;g.splitter=(g.splitter||0)+1;g.swap++},28],
['Second Chance','Gain 1 free board rescue per stage if you run out of space or moves.',always,g=>g.rescue++],
['Undo Star','Start every stage with 2 Undo charges.',always,g=>g.undo+=2],
['Lifeboat','Start every stage with 1 free Tray Swap button.',always,g=>g.swap++],
['Meteor Shield','Start every stage with 1 free Corner Sweep button.',always,g=>g.sweep++],
['Parachute','Start every stage with a Ghost placement that can overlap existing gems.',always,g=>g.ghost=true,23],
['Emergency Kit','Boss stages grant +1 Rescue, +1 Tray Swap, and +1 Paint charge.',g=>g.boss,g=>{g.rescue++;g.swap++;g.painter=(g.painter||0)+1}],
['Full Charge','Start every stage with your Rocket/UFO Power Bar already full (3/3)!',always,g=>g.charge=3,15]
]);
batch('end',[
['Paint Refill','Every 4th line clear grants +1 active Paint charge (🎨).',g=>g.multi&&g.lines%4<g.multi,g=>g.painter=(g.painter||0)+1,28],
['Split Refill','Clearing 2+ lines in one move grants +1 active Split charge (✂️).',multi,g=>g.splitter=(g.splitter||0)+1,22],
['Magnet Recharge','Triggering 3+ specials in one move grants +1 active Magnet Pulse (🧲).',g=>g.hits>=3,g=>g.magnetTool=(g.magnetTool||0)+1,12],
['Power Surge','Pure Fusion (same-color triangles) instantly fills +1 Rocket/UFO Power pip.',g=>g.pureJoins,g=>g.charge=Math.min(3,(g.charge||0)+1),15],
['Time Machine','Reach a 3x combo streak to earn +1 Undo.',g=>g.multi&&g.combo==3,g=>g.undo++],
['Salvage','Every 12 moves, earn +1 free Tray Swap.',each(12),g=>g.swap++],
['Phoenix','Clear the board completely empty to earn +1 Rescue.',g=>g.multi&&!g.b.some(Boolean),g=>g.rescue++],
['Soft Landing','After 2 moves without a clear, your next piece becomes a Ghost (can overlap).',g=>g.dry==2,g=>g.ghost=true,23],
['Guardian','Triggering a Moon shields your combo streak on your next miss.',sp(1),g=>g.shield=true,1],
['Emergency Exit','If 55+ gems crowd the board, earn a free Corner Sweep.',g=>occupied(g).length>=55,g=>g.sweep=1],
['Spare Parts','Your first triangle fusion each stage earns +1 Tray Swap.',g=>g.joins&&!g.parts,g=>{g.parts=1;g.swap++}],
['Gold Insurance','Trigger 3+ Gold gems in one move to earn +1 Rescue.',g=>g.tally[5]>=3,g=>g.rescue++,5],
['Last Stand','On move 10, spend 1 Reroll to gain +1 Rescue.',g=>g.moves==10&&g.cash,g=>{g.cash--;g.rescue++}],
['Battery Pack','Every 5th move adds +1 pip to your Rocket/UFO Power Bar.',each(5),g=>g.charge=Math.min(3,(g.charge||0)+1),3],
['Boss Battery','Boss stages give +2 active Paint charges and +1 Corner Sweep.',g=>g.boss&&g.moves==1,g=>{g.painter=(g.painter||0)+2;g.sweep++},28],
['Sweep Refill','Fusing 2 triangles in a stage grants +1 Corner Sweep.',g=>g.joins&&g.merges==2,g=>g.sweep++],
['Ghost Refill','Every 6th cleared line arms a Ghost placement for your next turn.',g=>g.multi&&g.lines%6<g.multi,g=>g.ghost=true,23]
]);

// GROUP 9: WILD RULES (20 cards)
group++;
batch('start',[
['Pocket Universe','ACTIVE TOOL: Unlock a Pocket slot (📦) to stash 1 tray piece and swap it back anytime.',always,g=>g.pocket=true],
['Mirror World','Start every stage with two Sapphire Moons pre-placed in opposite corners.',always,g=>[corner[0],corner[corner.length-1]].forEach(i=>g.b[i]=tileFixed(3,1)),1],
['Solar System','Start every stage with a Sun ringed by 8 Stars in the center.',always,g=>ring(centerCell).forEach(i=>g.b[i]=tileFixed(1,i==centerCell?20:2)),20],
['Double Deck','Double the natural spawn rate of all special blocks.',always,g=>g.rate*=2],
['Royal Court','Start every stage with half the bottom row pre-filled in Ruby.',always,g=>lines[S-1].slice(0,Math.ceil(lines[S-1].length/2)).forEach(i=>g.b[i]=tileFixed(0,-1))],
['Star Field','Add 3 extra golden Star Floor Tiles (★ x2) onto every shaped board!',always,g=>{let emp=all.filter(i=>!g.starTiles?.includes(i));for(let k=0;k<3&&emp.length;k++){let i=pick(g,emp);g.starTiles.push(i)}},2]
]);
batch('place',[
['Ghost Piece','Every 4th move arms a Ghost placement (can overlap gems) for your next turn.',each(4),g=>g.ghost=true,23],
['Four Corners','Filling all 4 board corners detonates the entire board!',g=>corner.every(i=>g.b[i]),g=>hit(g,all)],
['Tic Tac Toe','Filling the center 3x3 patch transforms the center into a Supernova and blasts it.',g=>ring(centerCell).every(i=>g.b[i]),g=>{g.b[centerCell].s=27;hit(g,ring(centerCell))},27],
['Triplets','Placing a gem next to 3+ same-color neighbors immediately blasts it.',always,(g,e)=>hit(g,e.pos.filter(i=>count(near[i],j=>g.b[j]?.c==g.b[i].c)>=3))],
['Lucky Dip','Every 5th move automatically triggers one special block on the board.',each(5),g=>hit(g,[occupied(g).find(i=>g.b[i].s>=0)])],
['Alien Tax','Every 6th piece immediately calls a UFO to beam up the fullest column.',each(6),(g,e)=>{g.b[e.pos[0]].s=32;hit(g,[e.pos[0]])},32],
['Rocket Fuel','Fusing two triangle halves immediately fires a Rocket across that row.',g=>g.joins,(g,e)=>{special(g,e.pos[0],{c:g.b[e.pos[0]].c,s:15});hit(g,e.pos)},15],
['Magic Number','Having exactly 13 gems on the board turns all 13 into Gold.',g=>occupied(g).length==13,g=>occupied(g).forEach(i=>g.b[i].s=5),5],
['Snake Eyes','Place two 1-gem pieces in a row to detonate the second one.',(g,e)=>{let n=g.single;g.single=e.n==1;return n&&g.single},(g,e)=>hit(g,e.pos)],
['Blackout','Every 20th placement clears the entire board in one giant wave.',each(20),g=>hit(g,all)],
['Comet Fusion','Fusing two same-color triangles fires a Comet down the diagonal!',g=>g.pureJoins,(g,e)=>{special(g,e.pos[0],{c:g.b[e.pos[0]].c,s:21});hit(g,e.pos)},21],
['Laser Corner','Placing a gem in any corner fires a Laser across the diagonal.',(g,e)=>e.pos.some(i=>corner.includes(i)),(g,e)=>{let ci=e.pos.find(i=>corner.includes(i));special(g,ci,{c:g.b[ci].c,s:22})},22],
['Star Cascade','Placing a piece on a golden Star Tile also blasts its 4 neighbors.',g=>g.starHit,(g,e)=>hit(g,near[e.pos[0]]),2],
['Chain Reaction','Placing a piece that touches 2+ existing specials immediately triggers them!',(g,e)=>e.pos.some(i=>near[i].some(j=>g.b[j]?.s>=0)),(g,e)=>hit(g,e.pos.flatMap(i=>near[i].filter(j=>g.b[j]?.s>=0))),27]
]);

// GROUP 10: COSMIC CLOCK (25 cards — Cosmic Rush mode)
group++;
batch('end',[
['Ice Age','Each Ice triggered freezes the Cosmic Rush clock for 3 seconds.',sp(8),g=>freeze(g,g.tally[8]*3),8],
['Frost Giant','Each Ice triggered adds +2 frozen seconds to the clock.',sp(8),g=>freeze(g,g.tally[8]*2),8],
['Blizzard','Triggering 2+ Ice in one move freezes 4 seconds and queues 3 Ice.',g=>g.tally[8]>=2,g=>{freeze(g,4);g.next.push(8,8,8)},8],
['Frozen Moon','Moon triggers have a 50% chance to freeze the clock for 4 seconds.',g=>sp(1)(g)&&!rnd(g,2),g=>freeze(g,4),1],
['Clockwork','Every 5th piece placed adds +1 second to the clock.',each(5),g=>time(g,1),30],
['Time Thief','Gain +2 seconds on the clock for every line cleared.',g=>g.multi,g=>time(g,2*g.multi),30],
['Golden Hour','Gold triggers have a 50% chance to add +3 seconds.',g=>sp(5)(g)&&!rnd(g,2),g=>time(g,3),5],
['Time Bomb','Triggering a Bomb adds +0.5 seconds per gem destroyed.',sp(0),g=>time(g,g.gone.length*.5),0],
['Black Hole Clock','Triggering a Black Hole freezes the clock for 6 seconds.',sp(9),g=>freeze(g,6),9],
['Adrenaline Rush','Double all points (x2) during the final 5 seconds.',g=>g.clock<=5,times(2),7],
['Frozen Fortune','Triple all points (x3) while the clock is frozen.',g=>g.ice>0,times(3),6],
['Speed Demon','Moves under 2 seconds build a stacking +25% speed bonus.',always,g=>{g.speed=g.elapsed-g.lastMove<2?(g.speed||0)+1:0;boost(g,1+g.speed*.25)},15],
['Perfect Timing','Clear another line within 2 seconds to gain +3 seconds.',g=>g.multi&&g.elapsed-g.lastClear<=2,g=>time(g,3),30],
['Lunar Clock','Every 7th cleared line freezes the clock for 7 seconds.',g=>g.multi&&g.lines%7<g.multi,g=>freeze(g,7),1]]);
card('Absolute Zero','Triggering 2+ Ice in one move freezes 3 x (Ice count)^2 seconds!','end',g=>g.tally[8]>=2?freeze(g,3*g.tally[8]**2):false,8,4);
batch('line',[
['Brain Freeze','Clear an all-Sapphire line to freeze the clock for 5 seconds.',(g,e)=>e.freq[3]==e.l.length,g=>freeze(g,5),8],
['Quad Hourglass','Clear a Quad Spectrum line (all 4 Gems) to gain +6 seconds on the clock.',(g,e)=>e.unique==4,g=>time(g,6),4],
['Monochrome Moment','Clear a single-Gem line to restore +5 seconds.',(g,e)=>e.max==e.l.length,g=>time(g,5),28]]);
card('Borrowed Time','Start every Cosmic Rush stage with +10 extra seconds.','start',g=>g.clock+=10,30);
card('Chrono Crystal','About 1 in 10 dealt gems becomes a Chrono Crystal (+4s when cleared).','deal',g=>g.tray.flat().forEach(a=>{if(!rnd(g,10))a.s=31}),31);
for(let [n,d] of [['Snowball Effect','Each freeze makes your next freeze +0.25s longer.'],['Déjà Vu','25% chance to repeat your last time bonus.'],['Last Second','When the clock hits zero, automatically gain +5 seconds (once per stage).'],['Time Dilation','Slow the Cosmic Rush clock down by 20%.'],['Temporal Echo','25% chance a freeze repeats itself when it thaws.']])card(n,d,'clock',()=>true,30);
