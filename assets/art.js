const $=id=>document.getElementById(id),tau=Math.PI*2,sky=$('sky').getContext('2d'),fx=$('effects').getContext('2d');
let bctx,drag,hint,parts=[],labels=[],now=0,placed=[],stamp=0,flash=0,boardRect,shaking=0;
function round(c,x,y,w,h,r,fill){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill()
}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function txt(c,t,x,y,size,col='white',stroke=0){
 c.font='900 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
 if(stroke){c.lineWidth=stroke;c.lineJoin='round';c.strokeStyle='#241044';c.strokeText(t,x,y)}
 c.fillText(t,x,y)
}
function gradient(c,y,h,...colors){let a=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>a.addColorStop(i/(colors.length-1),s));return a}
function planet(c,x,y,r,t){
 c.save();c.translate(x,y);c.rotate(-.19+.08*Math.sin(t));c.scale(r/50,r/50);
 let light=c.createRadialGradient(-20,-28,1,0,0,54);['#fff9c7','#ffd155','#ff8827','#d94168'].forEach((s,i)=>light.addColorStop(i/3,s));
 circle(c,0,0,50,light);
 for(let [a,b,s] of [[-26,-25,7],[-12,-37,4],[25,22,6],[34,10,3]])circle(c,a,b,s,'#d952422d');
 for(let a of [-17,17]){circle(c,a,0,6,'#32193c');circle(c,a+1,-2,2,'white');circle(c,a*1.48,9,5,'#ff7769')}
 c.strokeStyle='#40173b';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(0,6,8,.2,Math.PI-.2);c.stroke();
 c.strokeStyle='#9cfaff';c.lineWidth=5;c.beginPath();c.ellipse(0,2,72,21,-.17,-.7,3.82);c.stroke();
 txt(c,'✦',55,-38,22,'#fff9af');txt(c,'✦',-59,36,15,'#fff');c.restore()
}
const sprites={};
function gem(c,a,x,y,s,opacity=1){
 let h=a.h||0,key=a.c+'-'+h;
 if(!sprites[key]){
 let img=document.createElement('canvas');img.width=img.height=120;let o=img.getContext('2d'),color=paint[a.c];
 if(h){o.translate(60,60);o.rotate((h-1)*Math.PI/2);o.translate(-60,-60);o.beginPath();o.moveTo(4,4);o.lineTo(114,4);o.lineTo(4,114);o.closePath();o.clip()}
 round(o,3,4,114,115,24,'#0b0a28');round(o,4,3,112,110,23,color);round(o,4,6,112,108,23,'#17044f66');
 round(o,5,3,110,97,22,color);round(o,5,3,110,99,22,gradient(o,3,100,'#ffffffbb','#ffffff08','#24064d44'));
 round(o,13,10,94,81,18,color);round(o,13,10,94,81,18,gradient(o,10,81,'#ffffff55','#ffffff00','#ffffff22'));
 round(o,17,12,85,22,12,gradient(o,12,22,'#ffffff88','#ffffff0a'));round(o,21,12,29,8,4,'#ffffffc9');circle(o,93,23,5,'#ffffffaa');
 if(h){o.strokeStyle='white';o.lineWidth=6;o.strokeRect(-200,-200,2,2);o.beginPath();o.moveTo(110,7);o.lineTo(7,110);o.stroke()}
 sprites[key]=img
 }
 c.save();c.globalAlpha*=opacity;c.drawImage(sprites[key],x,y,s,s);
 if(a.other)gem(c,{...a.other,h:a.other.h},x,y,s,.94);
 if(!h&&a.joinH)h=a.joinH;let dx=h?[0,-1,1,1,-1][h]*.18:0,dy=h?(h<3?-.18:.18):0;
 c.translate(x+s*(.5+dx),y+s*(.48+dy));
 if(a.s>=0){let pulse=pref.motion?Math.sin(now/230+x)*.065:0;if(a.s==2)c.rotate(pulse*5);circle(c,0,0,s*(h?.19:.36),'#180d4955');txt(c,icons[a.s],0,0,s*(h?.33:.61+pulse),'white',1);if(!h)txt(c,'✦',s*.29,-s*.28,s*(.19+pulse))}
 else if(pref.symbols)txt(c,'●▲✦◆■✚♥'[a.c],0,0,s*(h?.27:.46),'#21104eaa');
 c.restore()
}
function piece(c,p,x,y,s,alpha=1){p.forEach(a=>gem(c,a,x+a.x*s,y+a.y*s,s,alpha))}
function draw(){
 let c=bctx;if(!c||!g)return;c.clearRect(0,0,1000,1290);
 round(c,0,0,1000,1000,43,gradient(c,0,1000,'#7565cd','#353066','#534193'));round(c,6,7,988,987,39,'#0c092a');
 let preview=drag?.m||hint,bands=[];
 if(pref.near)lines.forEach(l=>{if(count(l,i=>g.b[i]&&!g.b[i].h)>=8)bands.push(...l)});
 let bright=[];
 if(preview){let [k,x,y]=preview,p=g.tray[k];if(p){let squares=p.map(a=>x+a.x+10*(y+a.y));lines.forEach(l=>{if(l.every(i=>squares.includes(i)?!p[squares.indexOf(i)].h||g.b[i]:g.b[i]&&!g.b[i].h))bright.push(...l)})}}
 for(let i of all){let x=20+96*X(i),y=20+96*Y(i);
 round(c,x+3,y+3,90,90,16,bright.includes(i)?'#acffec':bands.includes(i)?'#574577':(X(i)+Y(i))%2?'#201c49':'#252052');
 if(g.b[i]){let d=pref.motion&&placed.includes(i)?Math.sin(Math.min(1,(now-stamp)/210)*Math.PI)*5:0;
 gem(c,g.b[i],x-d,y+d,96+2*d);if(g.armor[i])txt(c,'❄',x+50,y+44,48)}
 if(bright.includes(i))round(c,x,y,96,96,14,'#ffffff50')
 }
 if(preview){let [k,x,y]=preview;if(g.tray[k])piece(c,g.tray[k],20+x*96,20+y*96,96,drag?.m?.82:.57)}
 for(let k=0;k<3;k++){let p=g.tray[k],x=166+333*k;
 round(c,x-157,1030,314,247,38,drag?.k==k||hint?.[0]==k?'#7c74c6':'#171239d9');
 if(p)txt(c,'↻',x+123,1064,42,'#bfcaff');
 if(!p){txt(c,'✦',x,1150,56,'#564480');continue}
 let s=Math.min(81,276/width(p),212/height(p));
 piece(c,p,x-width(p)*s/2,1154-height(p)*s/2,s,drag?.k==k?.42:1)
 }
 if(drag&&!drag.m){let p=g.tray[drag.k];piece(c,p,drag.x-width(p)*48,drag.y-height(p)*48,96,.86)}
}
function fit(){for(let c of [sky,fx]){let d=Math.min(devicePixelRatio,2);c.canvas.width=innerWidth*d;c.canvas.height=innerHeight*d;c.scale(d,d)}if($('board'))boardRect=$('board').getBoundingClientRect()}
function burst(x,y,c,n=14){
 for(let j=0;j<n*pref.fx&&parts.length<280;j++){let a=Math.random()*tau,v=1+Math.random()*5;parts.push({x,y,c,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,t:now,l:460+Math.random()*510})}
}
function label(t,y,c='#fff69e',delay=0,size=24){labels.push({t,y,c,start:now+delay,size})}
function celebrate(){
 let r=boardRect,s=r.width/1000;
 for(let [i,c,a] of g.gone){let x=r.left+(68+96*X(i))*s,y=r.top+(68+96*Y(i))*s;
 burst(x,y,paint[c],a>=0?28:7);
 if(a>=0)labels.push({t:icons[a],x,y,c:'white',start:now+80,size:34});
 }
 if(g.gone.length){flash=now;shaking=g.hits+g.multi; sound(g.hits?'chain':'line');if(g.hits>=3)burst(innerWidth/2,r.top,'#ffdb74',80)}
 let y=r.top+r.width*.37;
 if(g.multi||g.hits)label(fmt(g.base)+' base   × '+(g.mul+g.extra).toFixed(2),y+69,'#e3fcff',70,16);
 label('+'+fmt(g.points),y,'#fff897',g.multi?290:0,g.multi?34:21);
 if(g.multi)label(g.patterns.map(a=>a[0]+' ×'+Number(a[1].toFixed(1))).slice(0,2).join('  '),y-36,'#7bfff0',0,17);
 if(g.tally[15])label('🚀  ROCKET BURST',r.top+r.width*.16,'#ffce75',0,21);
 if(g.tally[32])label('🛸  BEAM UP',r.top+r.width*.24,'#8dffed',0,21);
 if(g.hits)label(g.hits+' special'+(g.hits==1?'':'s')+' • '+g.gone.length+' gems',y+38,'#ffb6f9',150,17);
 if(g.lit.length)label(g.lit.slice(0,2).map(i=>cards[i].name).join(' + '),r.top+r.width*.82,'#e2c8ff',100,15)
}
function render(t){
 let w=innerWidth,h=innerHeight,z=pref.motion?t/1000:0;
 sky.clearRect(0,0,w,h);
 for(let i=0;i<72;i++){let x=(i*137.639%101)/101*w,y=(i*i*1.537%103)/103*h;
 circle(sky,x,y,i%11?1:2,'rgba(230,244,255,'+(.48+.36*Math.sin(z*2+i))+')')}
 let u=(z%6)/1.4;if(u<1&&pref.motion){sky.strokeStyle='#9affff77';sky.lineWidth=2;sky.beginPath();sky.moveTo(w*(1-u),h*.36*u);sky.lineTo(w*(1-u)+55,h*.36*u-25);sky.stroke()}
 if(view=='home'){let r=$('hero')?.getBoundingClientRect();if(r)planet(sky,w/2,r.top+r.height*.53,r.height*.41,z)}
 else planet(sky,w*.9,h*.12,34,z);
 fx.clearRect(0,0,w,h);
 if(view=='play'){
 if(g.hits>=4&&t-flash<1300&&pref.motion){sky.globalAlpha=.4*(1-(t-flash)/1300);sky.fillStyle=gradient(sky,0,h,'#ff56ab','#7d59ff','#25eacf');sky.fillRect(0,0,w,h);sky.globalAlpha=1}
 draw();let r=boardRect;
 if(flash&&t-flash<300&&pref.flash&&r){
 let q=1-(t-flash)/300;fx.globalAlpha=q;
 for(let [i,c,s] of g.gone){let x=r.left+r.width*(.068+.096*X(i)),y=r.top+r.width*(.068+.096*Y(i));circle(fx,x,y,r.width*.045*q,'white');
 }
 fx.globalAlpha=1}
 if(t-flash<730&&r&&pref.motion){
 let p=(t-flash)/730;
 if(g.rocketRow>=0){let y=r.top+r.width*(.068+.096*g.rocketRow),x=r.left+r.width*p;
 fx.save();fx.globalAlpha=1-p;round(fx,r.left,y-5,r.width*p,10,5,'#ffc742');fx.restore();
 fx.save();fx.translate(x,y);fx.rotate(Math.PI/4);txt(fx,'🚀',0,0,39);fx.restore()}
 if(g.beam>=0){let x=r.left+r.width*(.068+.096*g.beam);
 fx.save();fx.globalAlpha=.55*(1-p);fx.beginPath();fx.moveTo(x,r.top);fx.lineTo(x-36,r.bottom-r.height*.22);fx.lineTo(x+36,r.bottom-r.height*.22);fx.fillStyle='#55ffce';fx.fill();fx.restore();txt(fx,'🛸',x,r.top+10,43)}
 }
 if(pref.motion)$('board').style.transform=t-flash<200&&shaking?'translateX('+Math.sin(t*.13)*Math.min(5,shaking)+'px)':'';
 if(g.ice){let cr=$('clock').getBoundingClientRect();for(let i=0;i<5;i++)txt(fx,'✦',cr.left+cr.width*i/5,cr.top+4*Math.sin(z*4+i),13,'white')}
 if(g.ice)for(let i=0;i<18;i++)txt(fx,'❄',i%2?w-11:11,(i*167+z*44)%h,16,'#aeffff')
 }
 parts=parts.filter(a=>{let q=(t-a.t)/a.l;if(q>=1||!pref.motion)return false;
 fx.globalAlpha=1-q;let x=a.x+q*a.vx*37,y=a.y+q*a.vy*37+130*q*q;
 if(a.l>860)txt(fx,'✦',x,y,15,a.c);else circle(fx,x,y,4*(1-q),a.c);return true});
 labels=labels.filter(a=>{let q=(t-a.start)/1060;if(q>=1)return false;if(q<0)return true;
 fx.globalAlpha=Math.min(1,(1-q)*3);txt(fx,a.t,a.x??w/2,a.y-(pref.motion?55*q:0),Math.min(a.size*(pref.motion?1+.18*Math.sin(q*9):1),w*1.55/a.t.length),a.c,4);return true});fx.globalAlpha=1
}
