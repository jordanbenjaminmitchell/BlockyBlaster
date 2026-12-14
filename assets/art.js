let beatKick=0,beatSnare=0,beatWobble=0;
const $=id=>document.getElementById(id),tau=Math.PI*2,sky=$('sky').getContext('2d'),fx=$('effects').getContext('2d');
let bctx,drag,hint,parts=[],labels=[],ticker=[],ripples=[],wavePops=[],shockwaves=[],lineSweeps=[],rotAnim=null,now=0,placed=[],stamp=0,flash=0,boardRect,shaking=0,bossBanner=null,tallyTimers=[],hitStopUntil=0,hoverCache=null;

function boardLayout(){
 let s=S||10,cell=Math.floor(940/s),bw=cell*s,ox=Math.floor((1000-bw)/2),oy=Math.floor((1000-bw)/2);
 return {s,cell,bw,ox,oy};
}

function round(c,x,y,w,h,r,fill){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill()
}
function roundStroke(c,x,y,w,h,r,stroke,lw=2){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()
}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function txt(c,t,x,y,size,col='white',stroke=0){
 c.font='900 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
 if(stroke){c.lineWidth=stroke;c.lineJoin='round';c.strokeStyle='#14082c';c.strokeText(t,x,y)}
 c.fillText(t,x,y)
}
function gradient(c,y,h,...colors){let a=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>a.addColorStop(i/(colors.length-1),s));return a}

// Crisp uniform SVG UI icons for top bar (#8)
function uiIcon(kind){
 const paths={
  pause:'<rect x="6" y="5" width="4.2" height="14" rx="1.5" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.5" fill="currentColor"/>',
  cards:'<rect x="4" y="6" width="11" height="14" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 4h9a2 2 0 0 1 2 2v11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  audio:'<path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a4.5 4.5 0 0 1 0 7M19 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  guide:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" fill="none" stroke="currentColor" stroke-width="2"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8.5 19h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  gear:'<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  vault:'<polygon points="12,3 14.8,9 21,9.7 16.3,14 17.6,20.5 12,17.2 6.4,20.5 7.7,14 3,9.7 9.2,9" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
 };
 return '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true">'+(paths[kind]||'')+'</svg>';
}

// Mini faceted gem icon for Stage Spotlight Gem badge (#11)
function gemBadgeSVG(gemIdx){
 let ci=gemIdx%NUM_GEMS,col=paint[ci];
 let shape=ci==0?'<polygon points="8,2 16,2 22,8 22,16 16,22 8,22 2,16 2,8" fill="'+col+'" stroke="#14082c" stroke-width="2"/>':
           ci==1?'<rect x="3" y="3" width="18" height="18" rx="5" fill="'+col+'" stroke="#14082c" stroke-width="2"/>':
           ci==2?'<polygon points="6,2 18,2 22,6 22,18 18,22 6,22 2,18 2,6" fill="'+col+'" stroke="#14082c" stroke-width="2"/>':
                 '<polygon points="12,1.5 22.5,12 12,22.5 1.5,12" fill="'+col+'" stroke="#14082c" stroke-width="2"/>';
 return '<svg class="gem-mini" viewBox="0 0 24 24" aria-hidden="true">'+shape+'<polygon points="8,7 16,7 13,12 7,12" fill="#ffffff77"/></svg>';
}

// Handcrafted SVG vector emblems for all power-ups & 33 specials
const VEC_PATHS={
 0:'<circle cx="24" cy="27" r="11" fill="currentColor" stroke="#14082c" stroke-width="2"/><path d="M27 16l4-5m-1-2l5-1m-3-3l2-3" stroke="#ffe780" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="23" r="3" fill="#fff" opacity=".55"/>',
 1:'<path d="M29 12a13 13 0 1 0 7 23 10.5 10.5 0 0 1-7-23z" fill="currentColor" stroke="#14082c" stroke-width="1.8"/><circle cx="32" cy="15" r="2.2" fill="#fff8b0"/>',
 2:'<polygon points="24,8 28.5,18.5 40,19.5 31,27 33.8,38.5 24,32.4 14.2,38.5 17,27 8,19.5 19.5,18.5" fill="currentColor" stroke="#14082c" stroke-width="1.8"/>',
 3:'<polygon points="27,7 12,26 23,26 19,41 36,21 25,21" fill="currentColor" stroke="#14082c" stroke-width="1.8"/>',
 4:'<path d="M10 33a14 14 0 0 1 28 0" fill="none" stroke="#ff5c7a" stroke-width="4" stroke-linecap="round"/><path d="M14 33a10 10 0 0 1 20 0" fill="none" stroke="#ffe156" stroke-width="3.6" stroke-linecap="round"/><path d="M18 33a6 6 0 0 1 12 0" fill="none" stroke="#48f5ff" stroke-width="3.2" stroke-linecap="round"/>',
 5:'<circle cx="24" cy="24" r="13" fill="currentColor" stroke="#fff5b8" stroke-width="2.5"/><polygon points="24,15 27,21 33,24 27,27 24,33 21,27 15,24 21,21" fill="#fff8c9"/>',
 6:'<polygon points="24,9 38,21 24,39 10,21" fill="currentColor" stroke="#ffffffcc" stroke-width="2"/><polygon points="24,9 31,21 24,39 17,21" fill="#ffffff40"/>',
 7:'<path d="M24 8c5 7 12 12 12 20a12 12 0 1 1-24 0c0-6 4-10 7-14 0 4 2 6 4 6 0-5 1-9 1-12z" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M24 21c3 3 5 6 5 9a5 5 0 1 1-10 0c0-3 2-6 5-9z" fill="#fff39e"/>',
 8:'<path d="M24 8v32M8 24h32M13 13l22 22M35 13L13 35" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="24" cy="24" r="4.5" fill="#fff"/>',
 9:'<circle cx="24" cy="24" r="13" fill="#0d0626" stroke="currentColor" stroke-width="3"/><ellipse cx="24" cy="24" rx="18" ry="6" fill="none" stroke="#c094ff" stroke-width="2.2" transform="rotate(-22 24 24)"/>',
 10:'<path d="M13 13l22 22M35 13L13 35" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>',
 11:'<rect x="10" y="14" width="16" height="16" rx="4" fill="currentColor" opacity=".75"/><rect x="21" y="19" width="16" height="16" rx="4" fill="currentColor" stroke="#fff" stroke-width="2"/>',
 12:'<path d="M13 14v11a11 11 0 0 0 22 0V14" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M13 13v5M35 13v5" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
 13:'<rect x="11" y="18" width="26" height="18" rx="4" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M24 18v18M11 26h26" stroke="#fff6b8" stroke-width="3"/><path d="M24 18c-5-7-11-3-6 0h12c5-3-1-7-6 0z" fill="#ff7cb8"/>',
 14:'<circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-dasharray="6 4"/><circle cx="24" cy="24" r="8" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="24" cy="24" r="3" fill="currentColor"/>',
 15:'<path d="M24 8c6 5 9 12 9 20l-9 5-9-5c0-8 3-15 9-20z" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M15 24l-5 8 7-2M33 24l5 8-7-2" fill="#ff7d47"/><circle cx="24" cy="19" r="3.5" fill="#fff"/>',
 16:'<polygon points="24,8 35,19 31,38 17,38 13,19" fill="currentColor" stroke="#fff9" stroke-width="1.8"/><polygon points="24,8 30,22 24,38 18,22" fill="#ffffff40"/>',
 17:'<circle cx="28" cy="26" r="10" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M9 11l14 10M13 8l11 8M7 18l10 7" stroke="#ffb86c" stroke-width="2.8" stroke-linecap="round"/>',
 18:'<rect x="13" y="9" width="22" height="30" rx="5" fill="currentColor" stroke="#fff" stroke-width="2"/><polygon points="24,15 29,24 24,33 19,24" fill="#fff"/>',
 19:'<path d="M11 22h26v13a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V22z" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M11 22c0-7 26-7 26 0z" fill="#ffe175"/><rect x="21" y="21" width="6" height="7" rx="1.5" fill="#fff"/>',
 20:'<circle cx="24" cy="24" r="9" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.5 3.5M32.5 32.5L36 36M36 12l-3.5 3.5M15.5 32.5L12 36" stroke="#fff294" stroke-width="3" stroke-linecap="round"/>',
 21:'<circle cx="31" cy="27" r="7.5" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M9 12c6 2 13 6 19 12M12 20c5 2 10 4 14 7M16 9c4 3 9 7 14 12" stroke="#9cfaff" stroke-width="2.8" stroke-linecap="round"/>',
 22:'<path d="M10 36L36 10" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="36" cy="10" r="4.5" fill="#fff"/><path d="M10 36l6-12 6 6z" fill="#fff" opacity=".8"/>',
 23:'<path d="M13 36V22a11 11 0 0 1 22 0v14l-4-3-3.5 3-3.5-3-3.5 3-3.5-3z" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><circle cx="20" cy="22" r="2.2" fill="#170b38"/><circle cx="28" cy="22" r="2.2" fill="#170b38"/>',
 24:'<circle cx="17" cy="24" r="5" fill="currentColor"/><path d="M25 16a10 10 0 0 1 0 16M31 11a16 16 0 0 1 0 26" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
 25:'<circle cx="19" cy="19" r="6" fill="currentColor"/><circle cx="29" cy="19" r="6" fill="currentColor"/><circle cx="19" cy="29" r="6" fill="currentColor"/><circle cx="29" cy="29" r="6" fill="currentColor"/><path d="M24 31v9" stroke="#85ffba" stroke-width="3" stroke-linecap="round"/>',
 26:'<path d="M12 34c1-13 5-19 12-19s11 6 12 19z" fill="currentColor"/><ellipse cx="24" cy="34" rx="13" ry="3.5" fill="#ffffff55"/><ellipse cx="20" cy="22" rx="3" ry="2" fill="#fff" opacity=".7"/>',
 27:'<polygon points="24,6 28,17 40,12 31,22 42,28 30,29 33,41 24,32 15,41 18,29 6,28 17,22 8,12 20,17" fill="currentColor" stroke="#14082c" stroke-width="1.5"/><circle cx="24" cy="24" r="5" fill="#fff"/>',
 28:'<path d="M24 9c9 0 15 6 15 13 0 5-4 8-8 8h-3c-2 0-3 2-2 4 1 3-1 5-4 5-8 0-13-6-13-14 0-9 6-16 15-16z" fill="currentColor"/><circle cx="18" cy="19" r="2.3" fill="#ff577f"/><circle cx="25" cy="16" r="2.3" fill="#ffe156"/><circle cx="31" cy="20" r="2.3" fill="#46f4ff"/>',
 29:'<ellipse cx="24" cy="24" rx="16" ry="7" fill="none" stroke="currentColor" stroke-width="3.2" transform="rotate(-28 24 24)"/><circle cx="24" cy="24" r="5.5" fill="#fff"/><circle cx="12" cy="17" r="2" fill="#ffe780"/><circle cx="36" cy="31" r="2" fill="#89f8ff"/>',
 30:'<path d="M14 10h20M14 38h20M16 10c0 9 8 11 8 14s-8 5-8 14M32 10c0 9-8 11-8 14s8 5 8 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><polygon points="19,14 29,14 24,21" fill="#ffe780"/><polygon points="24,28 29,35 19,35" fill="#ffe780"/>',
 31:'<polygon points="24,7 36,18 32,37 16,37 12,18" fill="currentColor" stroke="#d9ffff" stroke-width="2"/><path d="M24 15v9l6 4" fill="none" stroke="#16214f" stroke-width="2.6" stroke-linecap="round"/>',
 32:'<polygon points="16,28 32,28 37,40 11,40" fill="#63ffe2" opacity=".45"/><ellipse cx="24" cy="24" rx="15" ry="6" fill="currentColor" stroke="#14082c" stroke-width="1.6"/><path d="M16 22a8 8 0 0 1 16 0z" fill="#b8ffff"/><circle cx="16" cy="24" r="1.6" fill="#fff"/><circle cx="24" cy="26" r="1.6" fill="#fff"/><circle cx="32" cy="24" r="1.6" fill="#fff"/>'
};

const RISO_INKS=[
 ['#1d9ba3','#e85d3f','#d9a62e'],['#2856a8','#f07138','#e6b938'],['#1a8c73','#d94862','#e0a82e'],
 ['#5e3ea1','#e86538','#28a39e'],['#1c7d99','#d44d7a','#e6b235'],['#2c6e49','#e85d3f','#4098b8'],
 ['#3d4099','#e0533c','#34a89a'],['#a63a50','#248f9c','#e3ae32'],['#1f7a8c','#db6b2e','#c44968'],
 ['#48439c','#249c88','#e87b35'],['#1b6b93','#e05a47','#2ba89e']
];

function cardArtSVG(cardId,specialId=null){
 let c=specialId==null?cards[cardId]:null;
 let s=specialId!=null?specialId:c.icon;
 let seed=specialId!=null?(specialId*37+11):(cardId*131+c.group*29+c.rank*17);
 let pal=RISO_INKS[(specialId!=null?specialId:c.group*3+cardId)%RISO_INKS.length];
 let [ink1,ink2,ink3]=pal;
 let path=VEC_PATHS[s%33]||VEC_PATHS[2];
 let patId='hd'+(specialId!=null?'s'+specialId:'c'+cardId);

 let bgKind=seed%8,bg='';
 if(bgKind==0){
  bg='<ellipse cx="110" cy="68" rx="76" ry="26" fill="none" stroke="'+ink1+'" stroke-width="2" transform="rotate(-18 110 68)"/>'+
     '<ellipse cx="110" cy="68" rx="64" ry="20" fill="none" stroke="'+ink2+'" stroke-width="1.6" stroke-dasharray="5 4" transform="rotate(14 110 68)"/>'+
     '<path d="M22 96q28-14 48 6q-26-2-48-6z" fill="'+ink2+'" opacity=".85"/>'+
     '<path d="M196 34q-26 14-46-6q24 2 46 6z" fill="'+ink3+'" opacity=".85"/>';
 }else if(bgKind==1){
  bg='<circle cx="110" cy="68" r="46" fill="url(#'+patId+')" opacity=".55"/>'+
     '<g stroke="'+ink2+'" stroke-width="2" stroke-linecap="round">'+
     '<line x1="110" y1="10" x2="110" y2="24"/><line x1="110" y1="112" x2="110" y2="126"/>'+
     '<line x1="42" y1="68" x2="58" y2="68"/><line x1="162" y1="68" x2="178" y2="68"/>'+
     '<line x1="62" y1="26" x2="72" y2="36"/><line x1="148" y1="100" x2="158" y2="110"/>'+
     '<line x1="158" y1="26" x2="148" y2="36"/><line x1="72" y1="100" x2="62" y2="110"/></g>';
 }else if(bgKind==2){
  bg='<path d="M20 112Q78 18 198 28Q136 52 94 118Z" fill="url(#'+patId+')" opacity=".5"/>'+
     '<path d="M24 106Q82 26 194 32" fill="none" stroke="'+ink1+'" stroke-width="2.4" stroke-linecap="round"/>'+
     '<circle cx="44" cy="34" r="4" fill="'+ink2+'"/><circle cx="176" cy="96" r="5" fill="'+ink3+'"/>';
 }else if(bgKind==3){
  bg='<polygon points="113,15 173,71 113,127 53,71" fill="url(#'+patId+')" opacity=".45"/>'+
     '<polygon points="110,12 170,68 110,124 50,68" fill="none" stroke="'+ink1+'" stroke-width="2.4"/>'+
     '<polygon points="110,22 158,68 110,114 62,68" fill="none" stroke="'+ink2+'" stroke-width="1.5" stroke-dasharray="4 3"/>';
 }else if(bgKind==4){
  bg='<circle cx="114" cy="70" r="38" fill="'+ink3+'" opacity=".32"/>'+
     '<circle cx="110" cy="68" r="38" fill="none" stroke="'+ink1+'" stroke-width="2.2"/>'+
     '<path d="M24 28L56 44L34 52L24 28Z" fill="'+ink2+'"/><path d="M196 108L164 92L186 84L196 108Z" fill="'+ink1+'"/>';
 }else if(bgKind==5){
  bg='<path d="M110 68L110 16A52 52 0 0 1 162 68Z" fill="url(#'+patId+')" opacity=".5"/>'+
     '<path d="M110 68L110 120A52 52 0 0 1 58 68Z" fill="'+ink3+'" opacity=".25"/>'+
     '<circle cx="110" cy="68" r="50" fill="none" stroke="#1e1a4a" stroke-width="1.6" stroke-dasharray="6 4"/>'+
     '<line x1="34" y1="68" x2="186" y2="68" stroke="#1e1a4a" stroke-width="1.2" opacity=".35"/>';
 }else if(bgKind==6){
  bg='<polygon points="28,118 76,34 124,118" fill="'+ink1+'" opacity=".18"/>'+
     '<polygon points="96,118 144,34 192,118" fill="url(#'+patId+')" opacity=".45"/>'+
     '<ellipse cx="110" cy="68" rx="70" ry="22" fill="none" stroke="'+ink2+'" stroke-width="2" transform="rotate(-12 110 68)"/>';
 }else{
  bg='<polygon points="34,42 110,16 186,42 186,94 110,120 34,94" fill="url(#'+patId+')" opacity=".38"/>'+
     '<polygon points="38,44 110,20 182,44 182,92 110,116 38,92" fill="none" stroke="'+ink1+'" stroke-width="2.2"/>'+
     '<circle cx="38" cy="44" r="3.5" fill="'+ink2+'"/><circle cx="182" cy="92" r="3.5" fill="'+ink2+'"/>';
 }

 let sp1x=28+(seed%16),sp1y=22+((seed>>2)%14),sp2x=180+(seed%12),sp2y=94+((seed>>3)%16);
 let sparks='<polygon points="'+sp1x+','+(sp1y-8)+' '+(sp1x+2.5)+','+(sp1y-2.5)+' '+(sp1x+8)+','+sp1y+' '+(sp1x+2.5)+','+(sp1y+2.5)+' '+sp1x+','+(sp1y+8)+' '+(sp1x-2.5)+','+(sp1y+2.5)+' '+(sp1x-8)+','+sp1y+' '+(sp1x-2.5)+','+(sp1y-2.5)+'" fill="'+ink2+'"/>'+
            '<polygon points="'+sp2x+','+(sp2y-7)+' '+(sp2x+2)+','+(sp2y-2)+' '+(sp2x+7)+','+sp2y+' '+(sp2x+2)+','+(sp2y+2)+' '+sp2x+','+(sp2y+7)+' '+(sp2x-2)+','+(sp2y+2)+' '+(sp2x-7)+','+sp2y+' '+(sp2x-2)+','+(sp2y-2)+'" fill="'+ink1+'"/>'+
            '<circle cx="'+(192-(seed%18))+'" cy="'+(24+((seed>>1)%14))+'" r="3" fill="'+ink3+'"/>'+
            '<circle cx="'+(26+((seed>>4)%18))+'" cy="'+(106-((seed>>2)%12))+'" r="2.6" fill="#1e1a4a"/>';

 let centerPlate='<circle cx="112" cy="70" r="35" fill="'+ink3+'" opacity=".35"/>'+
                 '<circle cx="110" cy="68" r="34" fill="#f9f4e4" stroke="#1e1a4a" stroke-width="2.6"/>'+
                 '<circle cx="110" cy="68" r="29" fill="none" stroke="'+ink1+'" stroke-width="1.4" stroke-dasharray="3 3"/>'+
                 '<g transform="translate(80,38) scale(1.25)" style="color:'+ink2+'" opacity=".34">'+path+'</g>'+
                 '<g transform="translate(78,36) scale(1.25)" style="color:'+ink1+'">'+path+'</g>';

 return '<svg class="riso-art" viewBox="0 0 220 136" aria-hidden="true">'+
        '<defs><pattern id="'+patId+'" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.45" fill="'+ink2+'"/></pattern></defs>'+
        '<rect x="4" y="4" width="212" height="128" rx="10" fill="#f6f0de" stroke="#1e1a4a" stroke-width="2.2"/>'+
        '<rect x="8" y="8" width="204" height="120" rx="7" fill="none" stroke="'+ink1+'" stroke-width="1.2" opacity=".7"/>'+
        bg+sparks+centerPlate+
        '</svg>';
}

function svgEmblem(cardId,specialId=null){
 let s=specialId!=null?specialId:cards[cardId].icon;
 let pal=RISO_INKS[(specialId!=null?specialId:(cards[cardId].group*3+cardId))%RISO_INKS.length];
 let path=VEC_PATHS[s%33]||VEC_PATHS[2];
 return '<svg class="emblem" viewBox="0 0 48 48" aria-hidden="true">'+
        '<rect x="2" y="2" width="44" height="44" rx="10" fill="#f6f0de" stroke="#1e1a4a" stroke-width="2.4"/>'+
        '<circle cx="25" cy="25" r="17" fill="'+pal[2]+'" opacity=".28"/>'+
        '<g transform="translate(1.5,1.5)" style="color:'+pal[1]+'" opacity=".35">'+path+'</g>'+
        '<g style="color:'+pal[0]+'">'+path+'</g></svg>';
}

function boardThumbSVG(boardId){
 let geo=BOARDS[boardId]||BOARDS[0],s=geo.S,pad=3,step=(48-pad*2)/s;
 let rects=geo.active.map(i=>{
  let x=pad+(i%s)*step,y=pad+Math.floor(i/s)*step;
  return '<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(step-.7).toFixed(1)+'" height="'+(step-.7).toFixed(1)+'" rx="1" fill="#1d9ba3"/>';
 }).join('');
 return '<svg class="board-thumb" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="8" fill="#140e38" stroke="#68d8e6" stroke-width="1.8"/>'+rects+'</svg>';
}

function pilotSVG(pilotIdx,mood='idle',masteryLvl=1){
 let idx=pilotIdx||0;
 let eyes=mood=='star'?'<polygon points="18,23 19.3,26 22.5,26.4 20,28.4 20.8,31.5 18,29.7 15.2,31.5 16,28.4 13.5,26.4 16.7,26" fill="#fff799" stroke="#14082c" stroke-width="1"/><polygon points="30,23 31.3,26 34.5,26.4 32,28.4 32.8,31.5 30,29.7 27.2,31.5 28,28.4 25.5,26.4 28.7,26" fill="#fff799" stroke="#14082c" stroke-width="1"/>':
          mood=='wink'?'<circle cx="18" cy="26.5" r="2.5" fill="#180a33"/><circle cx="19" cy="25.5" r=".95" fill="#fff"/><path d="M27.3 26.5q2.7-3 5.4 0" fill="none" stroke="#180a33" stroke-width="2.4" stroke-linecap="round"/>':
          mood=='shiver'?'<circle cx="18" cy="26" r="2.7" fill="#180a33"/><circle cx="30" cy="26" r="2.7" fill="#180a33"/><path d="M18 33.5l2-1.8 2 1.8 2-1.8 2 1.8 2-1.8 2 1.8" fill="none" stroke="#180a33" stroke-width="2" stroke-linecap="round"/>':
          mood=='alert'?'<circle cx="18" cy="25.5" r="2.9" fill="#180a33"/><circle cx="30" cy="25.5" r="2.9" fill="#180a33"/><circle cx="24" cy="33.5" r="2.4" fill="#180a33"/>':
          '<circle cx="18" cy="26.5" r="2.5" fill="#180a33"/><circle cx="19" cy="25.5" r=".95" fill="#fff"/><circle cx="30" cy="26.5" r="2.5" fill="#180a33"/><circle cx="31" cy="25.5" r=".95" fill="#fff"/>';
 let mouth=mood=='shiver'||mood=='alert'?'':mood=='star'?'<path d="M19.5 32.5q4.5 5.5 9 0z" fill="#ff5a7e" stroke="#14082c" stroke-width="1.5"/>':'<path d="M20.5 33q3.5 3.2 7 0" fill="none" stroke="#14082c" stroke-width="2.1" stroke-linecap="round"/>';
 let cheeks='<circle cx="13.5" cy="30" r="2" fill="#ff6b8b" opacity=".72"/><circle cx="34.5" cy="30" r="2" fill="#ff6b8b" opacity=".72"/>';
 // Glossy translucent astro-helmet bubble + specular highlight
 let rimCol=masteryLvl>=2?'#ffe066dd':'#9cf8ffbb';
 let aura=masteryLvl>=6?'<circle cx="24" cy="24.5" r="22.5" fill="none" stroke="#ff7ce5aa" stroke-width="1.6" stroke-dasharray="4 3"/>':'';
 let halo=masteryLvl>=4?'<polygon points="6,10 7.5,7 9,10 7.5,13" fill="#ffe675"/><polygon points="39,9 40.5,6 42,9 40.5,12" fill="#7df9ff"/>':'';
 let bubble=aura+'<circle cx="24" cy="24.5" r="20" fill="#7df9ff16" stroke="'+rimCol+'" stroke-width="'+(masteryLvl>=2?'2.2':'1.8')+'"/><path d="M10.5 14.5a16.5 16.5 0 0 1 11-7" fill="none" stroke="#ffffffcc" stroke-width="2.2" stroke-linecap="round"/><circle cx="9.2" cy="18.2" r="1.1" fill="#ffffffcc"/>'+halo;
 let collar=(c1,c2)=>'<rect x="12" y="39.5" width="24" height="6" rx="3" fill="'+c1+'" stroke="#14082c" stroke-width="2"/><circle cx="24" cy="42.5" r="1.8" fill="'+c2+'"/>';

 let body='';
 if(idx==0){
  // 0: Sunny — Space Solar Aviator
  body='<path d="M35 12l4-6" stroke="#14082c" stroke-width="3" stroke-linecap="round"/><circle cx="39.5" cy="5.5" r="2.5" fill="#7df9ff" stroke="#14082c" stroke-width="1.4"/>'+
   '<polygon points="24,4 27,11 21,11" fill="#ff8f2b" stroke="#14082c" stroke-width="1.6"/><polygon points="7,19 13,16 12,22" fill="#ff8f2b" stroke="#14082c" stroke-width="1.6"/><polygon points="41,19 35,16 36,22" fill="#ff8f2b" stroke="#14082c" stroke-width="1.6"/>'+
   '<circle cx="24" cy="27" r="13.5" fill="#ffd84d" stroke="#14082c" stroke-width="2.4"/>'+
   '<rect x="11.5" y="14.5" width="25" height="6.5" rx="3.2" fill="#ff6b2b" stroke="#14082c" stroke-width="1.9"/>'+
   '<circle cx="18.5" cy="17.8" r="3.9" fill="#7df9ff" stroke="#14082c" stroke-width="1.9"/><circle cx="29.5" cy="17.8" r="3.9" fill="#7df9ff" stroke="#14082c" stroke-width="1.9"/>'+
   '<path d="M17 16.3h2.2M28 16.3h2.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'+cheeks+eyes+mouth+bubble+collar('#e6ecff','#ff8f2b');
 }else if(idx==1){
  // 1: Liam Lemur — Space Ring-Tailed Lemur (striped tail, pointed lemur ears, dark eye-mask, pointed muzzle, astro helmet)
  body='<path d="M35 39c8-1.5 11.5-10 9.5-19.5c-1-4.8-3.8-7.5-6.2-6" fill="none" stroke="#14082c" stroke-width="6.8" stroke-linecap="round"/>'+
   '<path d="M35 39c8-1.5 11.5-10 9.5-19.5c-1-4.8-3.8-7.5-6.2-6" fill="none" stroke="#f5f7fc" stroke-width="4" stroke-linecap="round"/>'+
   '<path d="M35 39c8-1.5 11.5-10 9.5-19.5c-1-4.8-3.8-7.5-6.2-6" fill="none" stroke="#1e1738" stroke-width="4" stroke-dasharray="3.2 3.2" stroke-linecap="butt"/>'+
   '<path d="M13 11l-3-6" stroke="#14082c" stroke-width="2.6" stroke-linecap="round"/><circle cx="9.8" cy="4.6" r="2.2" fill="#45f0cf" stroke="#14082c" stroke-width="1.3"/>'+
   // Pointed fluffy lemur ears
   '<polygon points="9,12 19,15 11,24" fill="#b4bdcf" stroke="#14082c" stroke-width="2.1" stroke-linejoin="round"/>'+
   '<polygon points="11.5,14.5 16.5,16.5 12.5,21" fill="#ffb3cc"/>'+
   '<polygon points="39,12 29,15 37,24" fill="#b4bdcf" stroke="#14082c" stroke-width="2.1" stroke-linejoin="round"/>'+
   '<polygon points="36.5,14.5 31.5,16.5 35.5,21" fill="#ffb3cc"/>'+
   // Tapered lemur head + white fur cheeks + grey crown
   '<path d="M11.5 23.5c0-7.5 5.5-11 12.5-11s12.5 3.5 12.5 11c0 6.5-5 12.5-12.5 13.5c-7.5-1-12.5-7-12.5-13.5z" fill="#eef1f8" stroke="#14082c" stroke-width="2.3"/>'+
   '<path d="M15 14.5q9-4 18 0c-2.5 3.5-5.5 4.2-9 4.2s-6.5-.7-9-4.2z" fill="#8f9bb2"/>'+
   // Iconic dark lemur eye-mask patches + bright amber rings
   '<ellipse cx="18" cy="25.8" rx="5.2" ry="4.4" transform="rotate(-12 18 25.8)" fill="#241c3d"/>'+
   '<ellipse cx="30" cy="25.8" rx="5.2" ry="4.4" transform="rotate(12 30 25.8)" fill="#241c3d"/>'+
   '<circle cx="18" cy="26.2" r="3.2" fill="#ffbe3b"/><circle cx="30" cy="26.2" r="3.2" fill="#ffbe3b"/>'+
   // Pointed lemur muzzle & black nose
   '<path d="M19.5 30.2q4.5-2.2 9 0l-1.6 4.6q-2.9 1.8-5.8 0z" fill="#ffffff" stroke="#14082c" stroke-width="1.4"/>'+
   '<polygon points="21.5,30.2 26.5,30.2 24,33" fill="#180e30"/>'+
   eyes+bubble+collar('#354078','#45f0cf');
 }else if(idx==2){
  // 2: Ezra Eagle — Space Golden-Crested Eagle (feathered white crest, hooked gold raptor beak, HUD visor, astro helmet)
  body='<path d="M11 35c2 5 24 5 26 0l1 6H10z" fill="#5e371f" stroke="#14082c" stroke-width="2"/>'+
   // Swept-back white & gold eagle crest feathers
   '<path d="M14 14L19 5l4 7l5-8l3 9l6-4l-3 10z" fill="#ffffff" stroke="#14082c" stroke-width="2" stroke-linejoin="round"/>'+
   '<polygon points="24,4 27.5,12.5 21,12.5" fill="#ffd84d" stroke="#14082c" stroke-width="1.6"/>'+
   // White feathered eagle head with cheek tufts
   '<path d="M10.5 26c0-8.2 5.5-13 13.5-13s13.5 4.8 13.5 13c0 5-2.2 8.2-5 10l-3.5-2l-5 3.5l-5-3.5l-3.5 2c-2.8-1.8-5-5-5-10z" fill="#f9fbff" stroke="#14082c" stroke-width="2.3" stroke-linejoin="round"/>'+
   // Sleek translucent cyan HUD targeting visor across brow
   '<path d="M11.5 21.5q12.5-3.8 25 0v5.8q-12.5 2.5-25 0z" fill="#2563ebcc" stroke="#14082c" stroke-width="1.8"/>'+
   '<path d="M13 23.2q11-2.5 22 0" stroke="#7df9ff" stroke-width="2" stroke-linecap="round"/>'+
   // Sharp eagle eyes glowing inside visor
   '<circle cx="18" cy="25.5" r="2.3" fill="#fff799"/><circle cx="18.3" cy="25.3" r="1.1" fill="#14082c"/>'+
   '<circle cx="30" cy="25.5" r="2.3" fill="#fff799"/><circle cx="30.3" cy="25.3" r="1.1" fill="#14082c"/>'+
   // Hooked curved golden raptor beak
   '<path d="M19.2 28.5q4.8-2.6 9.6 0c-.6 4.4-2.8 7.8-4.8 8.6c-2-.8-4.2-4.2-4.8-8.6z" fill="#ffae24" stroke="#14082c" stroke-width="2" stroke-linejoin="round"/>'+
   '<path d="M21 30.8q3 1.5 6 0" fill="none" stroke="#a65200" stroke-width="1.4" stroke-linecap="round"/>'+
   bubble+collar('#1e3a8a','#ffd84d');
 }else if(idx==3){
  // 3: Pip — Space Octopus Alien (bulbous octopus mantle, 6 curled suction-cup tentacles, bioluminescent spots, space helmet)
  body=// 6 wavy curled octopus tentacles with suction cups
   '<path d="M13 33c-5 2-8 6-5 9.5c2 2 5 0 4.5-2.5M18 35c-3 4-3 9 1 9.5c2.5 .3 3.5-2 2-3.5M24 36c-1 4 0 8.5 3.5 8.5c2 0 2.5-2.2 1-3.5M30 35c3 4 3 9-1 9.5M35 33c5 2 8 6 5 9.5c-2 2-5 0-4.5-2.5" fill="none" stroke="#14082c" stroke-width="5" stroke-linecap="round"/>'+
   '<path d="M13 33c-5 2-8 6-5 9.5c2 2 5 0 4.5-2.5M18 35c-3 4-3 9 1 9.5c2.5 .3 3.5-2 2-3.5M24 36c-1 4 0 8.5 3.5 8.5c2 0 2.5-2.2 1-3.5M30 35c3 4 3 9-1 9.5M35 33c5 2 8 6 5 9.5c-2 2-5 0-4.5-2.5" fill="none" stroke="#ff63c3" stroke-width="2.6" stroke-linecap="round"/>'+
   // Tiny cyan/pink suction cups
   '<circle cx="9.2" cy="40.5" r="1.1" fill="#ffd6f0"/><circle cx="17.5" cy="42.8" r="1.1" fill="#ffd6f0"/><circle cx="30.5" cy="42.8" r="1.1" fill="#ffd6f0"/><circle cx="38.8" cy="40.5" r="1.1" fill="#ffd6f0"/>'+
   // Bulbous pear-shaped octopus mantle/head
   '<path d="M11 22c0-9 5.5-14 13-14s13 5 13 14c0 6.5-3.2 14.5-13 14.5S11 28.5 11 22z" fill="#ff74cf" stroke="#14082c" stroke-width="2.4"/>'+
   // Bioluminescent alien spots
   '<circle cx="16.5" cy="14.5" r="2.3" fill="#ffaae3"/><circle cx="31.5" cy="15.5" r="1.9" fill="#ffaae3"/><circle cx="29" cy="11.5" r="1.3" fill="#7df9ff"/>'+
   // Tilted cosmic captain cap
   '<g transform="rotate(-10 24 11)"><path d="M15 13h18l-2.5-6.5h-13z" fill="#292066" stroke="#14082c" stroke-width="1.8"/><rect x="13" y="12" width="22" height="3" rx="1.5" fill="#ffe169" stroke="#14082c" stroke-width="1.4"/><circle cx="24" cy="9.5" r="1.8" fill="#ffe169"/></g>'+
   cheeks+eyes+mouth+bubble;
 }else if(idx==4){
  // 4: Flurry — Space Frost Spirit (crystalline astro-crown, ice-crystal halo, space-suit scarf collar)
  body='<polygon points="24,4 28,13 20,13" fill="#e0ffff" stroke="#14082c" stroke-width="1.9"/><polygon points="14,8 19.5,14 13,16.5" fill="#99f0ff" stroke="#14082c" stroke-width="1.9"/><polygon points="34,8 28.5,14 35,16.5" fill="#99f0ff" stroke="#14082c" stroke-width="1.9"/>'+
   '<circle cx="24" cy="27" r="13.5" fill="#8ceeff" stroke="#14082c" stroke-width="2.4"/>'+
   '<path d="M13.5 22l4-4.5 5 2.8" fill="none" stroke="#ffffffcc" stroke-width="2.1" stroke-linecap="round"/>'+
   '<polygon points="7,26 9,23.5 11,26 9,28.5" fill="#ffffffcc"/><polygon points="37,26 39,23.5 41,26 39,28.5" fill="#ffffffcc"/>'+
   cheeks+eyes+mouth+bubble+collar('#ff5478','#fff3a8');
 }else{
  // 5: Nova — Celestial Space Star Knight (crescent astro-horns, dark nebula faceplate, star crest)
  body='<path d="M11 19c-2-8 4-13 9-10M37 19c2-8-4-13-9-10" fill="#ffe266" stroke="#14082c" stroke-width="2.1" stroke-linejoin="round"/>'+
   '<circle cx="24" cy="26.5" r="13.8" fill="#7c4dff" stroke="#14082c" stroke-width="2.4"/>'+
   // Dark space-knight visor faceplate
   '<rect x="13" y="21.5" width="22" height="10.5" rx="5.2" fill="#170d3b" stroke="#14082c" stroke-width="1.8"/>'+
   '<circle cx="18.5" cy="26.7" r="2.5" fill="#7df9ff"/><circle cx="29.5" cy="26.7" r="2.5" fill="#7df9ff"/>'+
   '<circle cx="19.3" cy="25.8" r=".9" fill="#fff"/><circle cx="30.3" cy="25.8" r=".9" fill="#fff"/>'+
   '<polygon points="24,11.5 25.8,15.2 29.8,15.6 26.8,18.2 27.6,21.8 24,19.8 20.4,21.8 21.2,18.2 18.2,15.6 22.2,15.2" fill="#fff599" stroke="#14082c" stroke-width="1.2"/>'+
   '<polygon points="5,31 7,28 9,31 7,34" fill="#7df9ff"/><polygon points="39,31 41,28 43,31 41,34" fill="#ffe878"/>'+
   bubble+collar('#352275','#ffe266');
 }
 return '<svg viewBox="0 0 48 48" class="pilot-svg mood-'+mood+'" aria-hidden="true">'+body+'</svg>';
}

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

// v4.0 Tactile 3D Crystal/Enamel Gems with Subsurface Glow & Cut-Gem Facets
const GEM_PAL=[
 {hi:'#ff8ca3',mid:'#ff355e',lo:'#b80d3a',edge:'#690622',glow:'#ff6b8b'}, // Ruby
 {hi:'#fff08a',mid:'#ffc928',lo:'#c97400',edge:'#733c00',glow:'#ffe66d'}, // Topaz
 {hi:'#8affda',mid:'#1ce09b',lo:'#088760',edge:'#044a36',glow:'#5effc8'}, // Emerald
 {hi:'#9ce0ff',mid:'#2da8ff',lo:'#0e5bc7',edge:'#072c6b',glow:'#6ecaff'}  // Sapphire
];
const sprites={};
function makeGemSprite(colorIdx,h){
 let ci=colorIdx%NUM_GEMS,pal=GEM_PAL[ci];
 let key='v4-'+ci+'-'+h;
 if(sprites[key])return sprites[key];
 let img=document.createElement('canvas');img.width=img.height=120;let o=img.getContext('2d');
 if(h){o.translate(60,60);o.rotate((h-1)*Math.PI/2);o.translate(-60,-60);o.beginPath();o.moveTo(4,4);o.lineTo(114,4);o.lineTo(4,114);o.closePath();o.clip()}
 // Deep 3D contour & extruded lower bevel
 round(o,3,3,114,114,23,'#080318');
 round(o,6,6,108,108,20,pal.edge);
 // Main vertical crystal body gradient
 let bodyG=o.createLinearGradient(0,6,0,104);
 bodyG.addColorStop(0,pal.hi);bodyG.addColorStop(.28,pal.mid);bodyG.addColorStop(.82,pal.lo);bodyG.addColorStop(1,pal.edge);
 round(o,6,6,108,100,19,bodyG);
 // Inner subsurface radial glow
 let subG=o.createRadialGradient(54,44,6,60,56,56);
 subG.addColorStop(0,'rgba(255,255,255,0.42)');subG.addColorStop(.45,pal.glow+'44');subG.addColorStop(1,'rgba(0,0,0,0)');
 round(o,8,8,104,94,17,subG);
 // Crisp top-left crystal rim catchlight
 roundStroke(o,10,10,100,88,15,'rgba(255,255,255,0.68)',3);
 // Distinct dual-tone cut-gem inner facet geometry per Gem
 o.save();o.strokeStyle='rgba(255,255,255,0.72)';o.fillStyle='rgba(255,255,255,0.22)';o.lineWidth=2.6;
 if(ci==0){ // Ruby: Octagon jewel facet
  o.beginPath();o.moveTo(40,21);o.lineTo(80,21);o.lineTo(95,36);o.lineTo(95,66);o.lineTo(80,81);o.lineTo(40,81);o.lineTo(25,66);o.lineTo(25,36);o.closePath();o.fill();o.stroke();
  o.fillStyle='rgba(0,0,0,0.12)';o.beginPath();o.moveTo(25,52);o.lineTo(95,52);o.lineTo(80,81);o.lineTo(40,81);o.closePath();o.fill();
 }else if(ci==1){ // Topaz: Cushion rounded facet
  round(o,26,23,68,56,20,'rgba(255,255,255,0.24)');roundStroke(o,26,23,68,56,20,'rgba(255,255,255,0.75)',2.6);
  round(o,36,33,48,36,12,'rgba(255,255,255,0.16)');
 }else if(ci==2){ // Emerald: Double step-cut rectangle
  roundStroke(o,22,19,76,64,7,'rgba(255,255,255,0.62)',2.5);round(o,33,29,54,44,5,'rgba(255,255,255,0.24)');roundStroke(o,33,29,54,44,5,'rgba(255,255,255,0.75)',2.3);
 }else{ // Sapphire: Crisp diamond lozenge
  o.beginPath();o.moveTo(60,17);o.lineTo(95,51);o.lineTo(60,85);o.lineTo(25,51);o.closePath();o.fill();o.stroke();
  o.fillStyle='rgba(255,255,255,0.22)';o.beginPath();o.moveTo(60,17);o.lineTo(95,51);o.lineTo(60,51);o.closePath();o.fill();
 }
 o.restore();
 // Curved candy-glass top sheen + sparkle dot
 o.save();
 let sheenG=o.createLinearGradient(0,10,0,46);
 sheenG.addColorStop(0,'rgba(255,255,255,0.68)');sheenG.addColorStop(1,'rgba(255,255,255,0.0)');
 o.beginPath();o.moveTo(20,12);o.lineTo(98,12);o.quadraticCurveTo(104,12,104,22);o.quadraticCurveTo(60,44,16,32);o.quadraticCurveTo(16,12,20,12);o.closePath();o.fillStyle=sheenG;o.fill();
 o.restore();
 round(o,18,14,32,8,4,'rgba(255,255,255,0.92)');
 circle(o,94,21,4.5,'rgba(255,255,255,0.88)');
 // Subtle bottom edge catchlight
 round(o,24,99,72,4,2,'rgba(255,255,255,0.22)');
 if(h){
  o.strokeStyle='#0e0622';o.lineWidth=9;o.beginPath();o.moveTo(112,5);o.lineTo(5,112);o.stroke();
  o.strokeStyle='#ffffffef';o.lineWidth=4.5;o.beginPath();o.moveTo(111,6);o.lineTo(6,111);o.stroke();
 }
 sprites[key]=img;return img;
}

function gem(c,a,x,y,s,opacity=1,glintShift=0){
 let h=a.h||0;
 c.save();c.globalAlpha*=opacity;
 // Soft 3D seat shadow beneath placed gems
 if(!h)round(c,x+s*.05,y+s*.09,s*.92,s*.92,s*.18,'rgba(4,1,16,0.44)');
 if(!h&&a.other&&a.c2!=null&&a.c2!=a.c&&a.joinH){
  let h1=a.joinH, h2=(h1+1)%4+1;
  c.drawImage(makeGemSprite(a.c,h1),x,y,s,s);
  c.drawImage(makeGemSprite(a.c2,h2),x,y,s,s);
  c.strokeStyle='#fff4a8ee';c.lineWidth=Math.max(2.5,s*.04);
  c.beginPath();
  if(h1==1||h1==3){c.moveTo(x+s*.92,y+s*.08);c.lineTo(x+s*.08,y+s*.92)}
  else{c.moveTo(x+s*.08,y+s*.08);c.lineTo(x+s*.92,y+s*.92)}
  c.stroke();
 }else{
  c.drawImage(makeGemSprite(a.c,h),x,y,s,s);
  if(a.other&&h)gem(c,{...a.other,h:a.other.h},x,y,s,.94);
 }
 // Periodic subtle crystal light-sweep glint (or live drag glint)
 let sweep=glintShift;
 if(!sweep&&pref.motion){
  let ph=((now/2600+(x*.0017+y*.0023))%1);
  if(ph<.18)sweep=ph/.18;
 }
 if(sweep){
  c.save();c.beginPath();c.rect(x+s*.08,y+s*.08,s*.84,s*.82);c.clip();
  let gx=x+s*(.05+sweep*.9);
  c.fillStyle='rgba(255,255,255,0.34)';c.beginPath();c.moveTo(gx,y);c.lineTo(gx+s*.18,y);c.lineTo(gx-s*.06,y+s);c.lineTo(gx-s*.24,y+s);c.closePath();c.fill();
  c.restore();
 }
 let iconH=h||(a.other&&a.joinH?a.joinH:0);
 let dx=iconH?[0,-1,1,1,-1][iconH]*.18:0,dy=iconH?(iconH<3?-.18:.18):0;
 c.translate(x+s*(.5+dx),y+s*(.47+dy));
 if(a.s>=0){
  let pulse=pref.motion?(Math.sin(now/200+x*.02)*.06+beatKick*.09):0;
  // Unmistakable Special Block glowing halo aura
  if(!iconH){
   let auraR=s*(.42+pulse*.6);
   let ag=c.createRadialGradient(0,0,s*.12,0,0,auraR);
   ag.addColorStop(0,'rgba(255,248,180,0.45)');ag.addColorStop(.65,'rgba(125,249,255,0.22)');ag.addColorStop(1,'rgba(125,249,255,0)');
   circle(c,0,0,auraR,ag);
  }
  if(a.s==2)c.rotate(pulse*4);
  circle(c,0,0,s*(iconH?.23:.36),'rgba(12,5,36,0.82)');
  roundStroke(c,-s*(iconH?.22:.35),-s*(iconH?.22:.35),s*(iconH?.44:.70),s*(iconH?.44:.70),s*.35,pref.motion&&beatKick>.2?'#ffe675':'#ffffffaa',Math.max(2,s*.032));
  txt(c,icons[a.s],0,0,s*(iconH?.31:.55+pulse),'white',2.5);
  if(!iconH)txt(c,'✦',s*.31,-s*.29,s*(.20+pulse),'#fff8aa');
 }else if(pref.symbols){
  txt(c,'●▲✦◆'[a.c%NUM_GEMS],0,0,s*(iconH?.26:.42),'rgba(18,8,48,0.52)');
 }
 c.restore();
 if(!h&&a.other&&a.other.s>=0&&a.joinH){
  let h2=(a.joinH+1)%4+1,dx2=[0,-1,1,1,-1][h2]*.18,dy2=h2<3?-.18:.18;
  c.save();c.globalAlpha*=opacity;c.translate(x+s*(.5+dx2),y+s*(.47+dy2));
  circle(c,0,0,s*.23,'rgba(12,5,36,0.82)');txt(c,icons[a.other.s],0,0,s*.31,'white',2);c.restore();
 }
}

function piece(c,p,x,y,s,alpha=1,glint=0){p.forEach(a=>gem(c,a,x+a.x*s,y+a.y*s,s,alpha,glint))}

// #7 Distinct Planet Tints per Board Shape
const PLANET_TINTS=[
 ['#211c4b','#1b1740'], ['#18294a','#13223e'], ['#2b1945','#22133a'], ['#162c42','#112437'],
 ['#2e1b3c','#251432'], ['#1b2c3b','#152331'], ['#271f52','#1f1844'], ['#192a46','#14223a'],
 ['#301c42','#261536'], ['#172b3e','#122233'], ['#251d4f','#1d1641'], ['#1c2848','#16203c'],
 ['#2c1a48','#23143b'], ['#182d40','#122435'], ['#291d4c','#20163e'], ['#1a2944','#142138'],
 ['#2e1b44','#241437'], ['#162b45','#112239'], ['#261e50','#1e1742'], ['#1f2648','#181e3b']
];

// #6 Custom Vector Emblems for All 10 Bosses
function drawBossEmblem(c,name,cx,cy,r){
 let n=String(name||'').toLowerCase();
 c.save();c.translate(cx,cy);
 if(n.includes('eclipse')){
  circle(c,0,0,r,'#ffd84d');circle(c,r*.28,-r*.08,r*.86,'#180938');
 }else if(n.includes('rainbow')){
  ['#ff4d79','#ffbe3b','#2ee6a6','#3eb4ff'].forEach((col,i)=>{
   c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.arc(0,0,r,i*Math.PI/2,(i+1)*Math.PI/2);c.closePath();c.fill();
  });
  circle(c,0,0,r*.35,'#fff7b8');
 }else if(n.includes('meteor')){
  c.strokeStyle='#ff8c42';c.lineWidth=4;c.beginPath();c.moveTo(-r*.9,-r*.7);c.lineTo(r*.3,r*.2);c.stroke();
  circle(c,r*.3,r*.2,r*.55,'#ff5938');circle(c,r*.45,r*.32,r*.22,'#ffe675');
 }else if(n.includes('giant')){
  circle(c,0,0,r*.65,'#ff9a42');
  c.strokeStyle='#9cfaff';c.lineWidth=3.5;c.beginPath();c.ellipse(0,0,r*1.1,r*.36,-.25,0,Math.PI*2);c.stroke();
 }else if(n.includes('frozen galaxy')||n.includes('frozen titan')){
  c.strokeStyle='#9cf8ff';c.lineWidth=3;
  for(let a=0;a<6;a++){let ang=a*Math.PI/3;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);c.stroke()}
  circle(c,0,0,r*.32,'#e6ffff');
 }else if(n.includes('black hole')){
  c.strokeStyle='#c97aff';c.lineWidth=3.5;c.beginPath();c.arc(0,0,r*.88,0,Math.PI*2);c.stroke();
  c.strokeStyle='#ffd84d';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.66,0,Math.PI*2);c.stroke();
  circle(c,0,0,r*.48,'#090418');
 }else{
  // Cosmic Clock / Time Eater / Chronos hourglass-clock emblem
  c.strokeStyle='#ffe169';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.85,0,Math.PI*2);c.stroke();
  c.fillStyle='#2a1554';c.fill();
  c.strokeStyle='#7df9ff';c.lineWidth=2.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.52);c.moveTo(0,0);c.lineTo(r*.42,r*.2);c.stroke();
 }
 c.restore();
}

function triggerBossIntro(name,rule){bossBanner={name,rule,start:performance.now()}}

function drawBoardBlueprint(c,boardId,ox,oy,bw){
 c.save();
 c.strokeStyle='#7a6fd933';c.fillStyle='#7a6fd944';c.lineWidth=2;
 for(let [bx,by,dx,dy] of [[28,28,1,1],[972,28,-1,1],[28,972,1,-1],[972,972,-1,-1]]){
  c.beginPath();c.moveTo(bx,by+dy*26);c.lineTo(bx,by);c.lineTo(bx+dx*26,by);c.stroke();
 }
 let nm=curGeo.name||'';
 if(nm.includes('Ring')||nm.includes('Donut')||nm.includes('Moons')||nm.includes('Moon')){
  c.setLineDash([8,10]);c.beginPath();c.arc(500,500,468,0,tau);c.stroke();c.setLineDash([]);
 }else if(nm.includes('Rocket')||nm.includes('Starship')){
  c.strokeStyle='#ffba6636';c.lineWidth=3;
  for(let k=0;k<3;k++){let y=925+k*18;c.beginPath();c.moveTo(455,y);c.lineTo(500,y-14);c.lineTo(545,y);c.stroke();}
 }else if(nm.includes('X')||nm.includes('Cross')||nm.includes('Diamond')||nm.includes('Pyramid')){
  c.beginPath();c.moveTo(48,500);c.lineTo(952,500);c.moveTo(500,48);c.lineTo(500,952);c.stroke();
 }
 for(let k=0;k<S;k++){let p=ox+(k+.5)*(bw/S);circle(c,p,19,2.2,'#8d82e644');circle(c,19,p,2.2,'#8d82e644');}
 c.restore();
}

function draw(){
 let c=bctx;if(!c||!g)return;
 useBoard(g);
 let {s:sz,cell,bw,ox,oy}=boardLayout();
 c.clearRect(0,0,1000,1290);

 let frameTop=g.boss=='Frozen Galaxy'?'#52d4ff':g.boss=='Lunar Eclipse'?'#7d4dff':g.boss=='Meteor Shower'?'#ff7847':'#6c5cd4';
 let frameBot=g.boss=='Frozen Galaxy'?'#1b5c9e':g.boss=='Lunar Eclipse'?'#28185e':g.boss=='Meteor Shower'?'#7a223b':'#3c2d7c';
 let fillFrac=all.length?occupied(g).length/all.length:0;
 let lowSpace=fillFrac>=0.80;
 // v4.1 3D Stacked Layer Depth Plates peeking below deck on 3-layer stages
 if(g.layers&&g.layers>1){
  let lCols=['#36d8ff','#b86eff','#ffd24d'];
  let curL=g.layer||0;
  for(let d=g.layers-1;d>=1;d--){
   let li=(curL+d)%g.layers,off=d*9;
   round(c,off,off+4,1000-off*2,996-off,40,lCols[li]+'44');
   roundStroke(c,off,off+4,1000-off*2,996-off,40,lCols[li]+'aa',2.5);
  }
 }
 // v4.0 Extruded Metallic Sci-Fi Deck Hull
 round(c,0,0,1000,1000,42,gradient(c,0,1000,g.phase2?'#ff4a7a':frameTop,'#251b59',g.phase2?'#7d1440':frameBot));
 roundStroke(c,2,2,996,996,40,'rgba(255,255,255,0.28)',2.5);
 round(c,8,8,984,984,35,gradient(c,8,984,'#070418','#0e092b','#070418'));
 // Live Boss Arena Frame Aura
 if(g.boss&&pref.motion){
  let bn=g.boss.toLowerCase(),ap=.45+.35*Math.sin(now/320);
  if(bn.includes('frozen')){
   roundStroke(c,12,12,976,976,32,'rgba(130,240,255,'+ap+')',6);
   for(let k=0;k<8;k++){let a=k*tau/8+now/4200,px=500+Math.cos(a)*478,py=500+Math.sin(a)*478;txt(c,'❄',px,py,22,'rgba(190,252,255,'+ap+')');}
  }else if(bn.includes('rainbow')){
   let rg=c.createLinearGradient(0,0,1000,1000);
   ['#ff4d79','#ffe14d','#22e6a2','#36b2ff','#c76dff'].forEach((col,i)=>rg.addColorStop(((i/5)+(now/3000)%1)%1,col));
   roundStroke(c,11,11,978,978,33,rg,5.5);
  }else if(bn.includes('meteor')){
   roundStroke(c,11,11,978,978,33,'rgba(255,120,55,'+ap+')',6);
  }else if(bn.includes('black hole')){
   roundStroke(c,11,11,978,978,33,'rgba(186,104,255,'+ap+')',6.5);
  }else if(bn.includes('eclipse')){
   roundStroke(c,11,11,978,978,33,'rgba(255,212,75,'+ap+')',5.5);
  }else{
   roundStroke(c,11,11,978,978,33,'rgba(110,245,255,'+ap+')',5);
  }
 }
 let rimCol=lowSpace&&pref.motion?'rgba(255,168,48,'+(.52+.42*Math.sin(now/180))+')':g.phase2?'#ff5277dd':(pref.motion&&beatWobble>.15?'#ff70d6bb':pref.motion&&beatKick>.2?'#66f7ffdd':'rgba(255,255,255,0.22)');
 let rimW=lowSpace?6.5:(2.4+(pref.motion?(beatKick*4.5+beatWobble*3):0));
 roundStroke(c,9,9,982,982,34,rimCol,rimW);
 // #3 Thin 4px Beat-Synced Equalizer Bar tucked along the top inside rim (zero extra layout space!)
 if(pref.motion&&(beatKick>.03||beatSnare>.03||beatWobble>.03)){
  let bars=16,eqW=720,eqX=140,bw1=eqW/bars;
  for(let eb=0;eb<bars;eb++){
   let wave=.25+.75*Math.abs(Math.sin(now/160+eb*.7));
   let lvl=Math.min(1,(eb%3==0?beatKick:eb%3==1?beatWobble:beatSnare)*wave+.12);
   let bh=Math.max(2,Math.round(lvl*8));
   let col=eb%3==0?'#66f7ff':eb%3==1?'#ff70d6':'#ffe46b';
   round(c,eqX+eb*bw1+4,11,bw1-8,bh,3,col);
  }
 }

 drawBoardBlueprint(c,g.board,ox,oy,bw);

 let preview=drag?.m||hint,bands=[],monoTint={};
 if(pref.near){
  lines.forEach(l=>{
   if(l.length>=4&&count(l,i=>g.b[i]&&!g.b[i].h)>=l.length-2){
    bands.push(...l);
    let cols=new Set(l.filter(i=>g.b[i]).map(i=>g.b[i].c));
    if(cols.size==1){let mc=[...cols][0];l.forEach(i=>{if(!g.b[i])monoTint[i]=mc})}
   }
  });
 }
 let bright=[],fullLines=[],blastCells=[];
 if(preview){
  let [k,px,py]=preview,p=g.tray[k];
  if(p){
   let squares=p.map(a=>px+a.x+sz*(py+a.y));
   lines.forEach((l,ln)=>{
    if(l.length>=4&&l.every(i=>squares.includes(i)?!p[squares.indexOf(i)].h||g.b[i]:g.b[i]&&!g.b[i].h)){
     bright.push(...l);fullLines.push({l,ln});
    }
   });
   if(typeof previewBlast=='function')blastCells=previewBlast(g,k,px,py);
  }
 }

 let pad=Math.max(2,Math.floor(cell*.04)),rad=Math.max(8,Math.floor(cell*.16));
 let hi=pref.hiContrast;

 for(let i of all){
  let cx=ox+cell*X(i),cy=oy+cell*Y(i);
  let pt=PLANET_TINTS[(g.board||0)%PLANET_TINTS.length];
  let baseEven=hi?'#25205a':pt[0], baseOdd=hi?'#17133c':pt[1];
  let fill=bands.includes(i)?'#463670':(X(i)+Y(i))%2?baseOdd:baseEven;
  // Carved recessed sci-fi socket
  round(c,cx+pad,cy+pad,cell-2*pad,cell-2*pad,rad,fill);
  round(c,cx+pad+1,cy+pad+1,cell-2*pad-2,Math.max(4,cell*.12),rad*.6,'rgba(4,2,16,0.42)');
  roundStroke(c,cx+pad+.5,cy+pad+.5,cell-2*pad-1,cell-2*pad-1,rad,hi?'#9a8ef066':'rgba(255,255,255,0.08)',hi?1.6:1);
  if(edge(i)){
   roundStroke(c,cx+pad,cy+pad,cell-2*pad,cell-2*pad,rad,g.boss=='Frozen Galaxy'?'#84eeff88':'#9c91f577',2.2);
  }
  // v4.1 Subtle ghost silhouette of the next 3D layer peeking through empty sockets
  if(!g.b[i]&&g.layers&&g.layers>1&&g.layerBoards){
   let nextL=(g.layer+1)%g.layers,gb=g.layerBoards[nextL]?.[i];
   if(gb){
    c.save();c.globalAlpha=.16;
    round(c,cx+pad+4,cy+pad+4,cell-2*pad-8,cell-2*pad-8,rad-2,paint[gb.c%NUM_GEMS]);
    c.restore();
   }
  }
  if(!g.b[i]&&monoTint[i]!=null){
   roundStroke(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,paint[monoTint[i]]+'bb',2.8);
   circle(c,cx+cell/2,cy+cell/2,Math.max(4,cell*.09),paint[monoTint[i]]+'dd');
  }
  // v4.0 Animated Sci-Fi Terrain Pads
  let tp=pref.motion?(.65+.35*Math.sin(now/280+i)):.85;
  if(g.starTiles&&g.starTiles.includes(i)&&!g.b[i]){
   let sg=c.createRadialGradient(cx+cell/2,cy+cell/2,2,cx+cell/2,cy+cell/2,cell*.48);
   sg.addColorStop(0,'rgba(255,226,95,'+(0.38*tp)+')');sg.addColorStop(1,'rgba(255,180,40,0.04)');
   round(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,sg);
   roundStroke(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,'rgba(255,230,115,'+tp+')',2.6);
   c.save();c.translate(cx+cell*.5,cy+cell*.42);if(pref.motion)c.rotate(now/1600+i);
   txt(c,'★',0,0,cell*.38,'#ffe878',2);c.restore();
   txt(c,'×1.5',cx+cell*.5,cy+cell*.75,cell*.18,'#fff5b8',1.5);
  }
  if(g.conduitTiles&&g.conduitTiles.includes(i)&&!g.b[i]){
   let cg=c.createRadialGradient(cx+cell/2,cy+cell/2,2,cx+cell/2,cy+cell/2,cell*.48);
   cg.addColorStop(0,'rgba(80,248,255,'+(0.35*tp)+')');cg.addColorStop(1,'rgba(20,140,220,0.05)');
   round(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,cg);
   roundStroke(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,'rgba(110,248,255,'+tp+')',2.6);
   // Mini crackling floor arc
   if(pref.motion){
    c.save();c.strokeStyle='rgba(170,255,255,'+(0.6*tp)+')';c.lineWidth=2;
    let jig=Math.sin(now/70+i)*4;
    c.beginPath();c.moveTo(cx+cell*.18,cy+cell*.42);c.lineTo(cx+cell*.35,cy+cell*.42+jig);c.moveTo(cx+cell*.65,cy+cell*.42-jig);c.lineTo(cx+cell*.82,cy+cell*.42);c.stroke();c.restore();
   }
   txt(c,'⚡',cx+cell*.5,cy+cell*.42,cell*.37,'#8cfbff',2);
   txt(c,'ZAP',cx+cell*.5,cy+cell*.75,cell*.18,'#d4ffff',1.4);
  }
  if(g.warpPads&&g.warpPads.includes(i)&&!g.b[i]){
   let wg=c.createRadialGradient(cx+cell/2,cy+cell/2,2,cx+cell/2,cy+cell/2,cell*.48);
   wg.addColorStop(0,'rgba(205,125,255,'+(0.42*tp)+')');wg.addColorStop(1,'rgba(110,45,210,0.05)');
   round(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,wg);
   roundStroke(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,'rgba(218,162,255,'+tp+')',2.6);
   // Spinning concentric portal ring
   c.save();c.translate(cx+cell*.5,cy+cell*.43);if(pref.motion)c.rotate(-now/650);
   c.strokeStyle='rgba(145,245,255,0.75)';c.lineWidth=2.4;c.beginPath();c.arc(0,0,cell*.24,0,Math.PI*1.4);c.stroke();
   c.strokeStyle='rgba(235,165,255,0.85)';c.beginPath();c.arc(0,0,cell*.15,Math.PI*.4,Math.PI*1.8);c.stroke();
   c.restore();
   txt(c,'LINK',cx+cell*.5,cy+cell*.77,cell*.17,'#f3ddff',1.4);
  }
  if(g.vaultTiles&&g.vaultTiles.includes(i)&&!g.b[i]){
   let vg=c.createRadialGradient(cx+cell/2,cy+cell/2,2,cx+cell/2,cy+cell/2,cell*.48);
   vg.addColorStop(0,'rgba(255,190,72,'+(0.38*tp)+')');vg.addColorStop(1,'rgba(180,90,20,0.05)');
   round(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,vg);
   roundStroke(c,cx+pad+2,cy+pad+2,cell-2*pad-4,cell-2*pad-4,rad-2,'rgba(255,205,105,'+tp+')',2.6);
   txt(c,'🔒',cx+cell*.5,cy+cell*.43,cell*.34,'#ffe496',2);
   txt(c,'+1↻',cx+cell*.5,cy+cell*.76,cell*.18,'#fff4cc',1.4);
  }
  if(g.b[i]){
   let q=pref.motion&&placed.includes(i)?Math.min(1,(now-stamp)/210):1;
   let sx=q<1?1+Math.sin(q*Math.PI)*.12:1, sy=q<1?1-Math.sin(q*Math.PI)*.09:1;
   c.save();c.translate(cx+cell/2,cy+cell/2);c.scale(sx,sy);gem(c,g.b[i],-cell/2,-cell/2,cell);c.restore();
   if(g.starTiles&&g.starTiles.includes(i))txt(c,'★',cx+cell*.82,cy+cell*.22,cell*.22,'#ffe675',1.5);
   if(g.conduitTiles&&g.conduitTiles.includes(i))txt(c,'⚡',cx+cell*.82,cy+cell*.22,cell*.22,'#7ff9ff',1.5);
   if(g.vaultTiles&&g.vaultTiles.includes(i))txt(c,'🔒',cx+cell*.82,cy+cell*.22,cell*.20,'#ffe08a',1.5);
   if(g.warpPads&&g.warpPads.includes(i))txt(c,'🌀',cx+cell*.82,cy+cell*.22,cell*.20,'#e8c4ff',1.5);
   if(g.armor[i]){
    // Crystalline ice glaze + diagonal specular frost streaks
    round(c,cx+pad,cy+pad,cell-2*pad,cell-2*pad,rad,'rgba(165,248,255,0.34)');
    c.save();c.strokeStyle='rgba(255,255,255,0.62)';c.lineWidth=2.4;
    c.beginPath();c.moveTo(cx+cell*.2,cy+cell*.75);c.lineTo(cx+cell*.75,cy+cell*.2);c.moveTo(cx+cell*.22,cy+cell*.48);c.lineTo(cx+cell*.48,cy+cell*.22);c.stroke();c.restore();
    roundStroke(c,cx+pad+1,cy+pad+1,cell-2*pad-2,cell-2*pad-2,rad,'#d4fcffee',3.2);
    txt(c,'❄',cx+cell*.5,cy+cell*.50,cell*.42,'#ffffff',2.5);
   }
  }
  if(bright.includes(i)){
   let clKind=(drag?.m&&hoverCache?.info?.clearLines||[]).find(cl=>cl.cells.includes(i))?.kind||'norm';
   let bFill=clKind=='pure'?'rgba(255,220,75,0.44)':clKind=='quad'?'rgba(255,112,235,0.38)':'rgba(126,255,236,0.28)';
   let bStrk=clKind=='pure'?'#ffe675':clKind=='quad'?'#7df9ff':'#b8fff5';
   round(c,cx+pad,cy+pad,cell-2*pad,cell-2*pad,rad,bFill);
   roundStroke(c,cx+pad+1,cy+pad+1,cell-2*pad-2,cell-2*pad-2,rad,bStrk,clKind=='norm'?2.5:3.8);
  }
  if(blastCells.includes(i)){
   let bp=.55+.45*Math.sin(now/140);
   roundStroke(c,cx+pad+1,cy+pad+1,cell-2*pad-2,cell-2*pad-2,rad,'rgba(255,204,70,'+bp+')',3.8);
  }
 }

 // Animated glowing energy tether between paired Warp Link pads
 if(g.warpPads&&g.warpPads.length==2){
  let [w0,w1]=g.warpPads,x0=ox+(X(w0)+.5)*cell,y0=oy+(Y(w0)+.5)*cell,x1=ox+(X(w1)+.5)*cell,y1=oy+(Y(w1)+.5)*cell;
  c.save();
  let lg=c.createLinearGradient(x0,y0,x1,y1);
  lg.addColorStop(0,'rgba(220,150,255,0.65)');lg.addColorStop(.5,'rgba(120,248,255,0.75)');lg.addColorStop(1,'rgba(220,150,255,0.65)');
  c.strokeStyle=lg;c.lineWidth=4;c.setLineDash([10,8]);c.lineDashOffset=pref.motion?-(now/45):0;
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.setLineDash([]);
  if(pref.motion){
   for(let k=0;k<2;k++){
    let frac=((now/1100+k*.5)%1),px=x0+(x1-x0)*frac,py=y0+(y1-y0)*frac;
    circle(c,px,py,7,'rgba(145,250,255,0.45)');circle(c,px,py,3.5,'#ffffff');
   }
  }
  c.restore();
 }

 // Exact Rocket (🚀) & UFO (🛸) Armed Target Zone Overlay
 if(g.armed){
  let armedCells=armedTargetCells(g,preview);
  let bp=.62+.38*Math.sin(now/150);
  if(g.armed==32&&armedCells.length){
   // Emerald UFO tractor-beam column preview (visible immediately on tap & updates live while hovering!)
   for(let ai of armedCells){
    let ax=ox+cell*X(ai),ay=oy+cell*Y(ai);
    round(c,ax+pad,ay+pad,cell-2*pad,cell-2*pad,rad,'rgba(34,230,162,'+(0.26*bp)+')');
    roundStroke(c,ax+pad+1,ay+pad+1,cell-2*pad-2,cell-2*pad-2,rad,'rgba(126,255,224,'+bp+')',4);
   }
   let ufoColX=ox+(X(armedCells[0])+.5)*cell;
   let ufoTopY=oy+Math.min(...armedCells.map(Y))*cell;
   round(c,ufoColX-42,Math.max(12,ufoTopY-44),84,36,18,'#0d3b38ee');
   roundStroke(c,ufoColX-42,Math.max(12,ufoTopY-44),84,36,18,'#63ffe2',2.5);
   txt(c,'🛸 ×3',ufoColX,Math.max(30,ufoTopY-25),22,'#b8ffff',2);
  }else if(g.armed==15){
   if(armedCells.length){
    // Orange-gold Rocket exact row + fin squares preview while aiming
    for(let ai of armedCells){
     let ax=ox+cell*X(ai),ay=oy+cell*Y(ai);
     round(c,ax+pad,ay+pad,cell-2*pad,cell-2*pad,rad,'rgba(255,120,55,'+(0.3*bp)+')');
     roundStroke(c,ax+pad+1,ay+pad+1,cell-2*pad-2,cell-2*pad-2,rad,'rgba(255,214,92,'+bp+')',4.2);
    }
    let [rk,rpx,rpy]=preview,rp=g.tray[rk];
    if(rp){
     let originIdx=rpx+rp[0].x+S*(rpy+rp[0].y);
     let rx=ox+(X(originIdx)+.5)*cell,ry=oy+(Y(originIdx)+.5)*cell;
     txt(c,'🚀',Math.max(36,ox-4),ry,38,'#ffe675',3);
     roundStroke(c,rx-cell*.42,ry-cell*.42,cell*.84,cell*.84,rad,'#fff8a8',3.5);
    }
   }else{
    // Prompt pill right at top of board when Rocket is armed before dragging
    round(c,220,16,560,52,26,'#3a1408ee');
    roundStroke(c,220,16,560,52,26,'#ffae42',3);
    txt(c,'🚀 ROCKET ARMED • DRAG PIECE TO AIM ROW',500,43,23,'#ffe680',2);
   }
  }
 }

 // #12 Placement Light Ripple & Neighbor Color-Match Glint
 ripples=ripples.filter(rp=>{
  let q=(now-rp.start)/220;if(q>=1||!pref.motion)return false;
  c.save();c.globalAlpha=1-q;
  for(let ni of rp.neighbors){
   let nx=ox+cell*X(ni),ny=oy+cell*Y(ni);
   roundStroke(c,nx+pad,ny+pad,cell-2*pad,cell-2*pad,rad,rp.match.includes(ni)?'#ffe778':'#ffffff88',3.4*(1-q)+1);
  }
  c.restore();return true;
 });

 // #13 Sequential Wave Line-Clear Pop Cells
 wavePops=wavePops.filter(wp=>{
  let q=(now-wp.start)/170;if(q>=1||!pref.motion)return false;if(q<0)return true;
  let wx=ox+cell*X(wp.i)+cell/2,wy=oy+cell*Y(wp.i)+cell/2,sc=1-q*.82;
  c.save();c.globalAlpha=1-q;c.translate(wx,wy);c.scale(sc,sc);
  round(c,-cell*.42,-cell*.42,cell*.84,cell*.84,rad,'#ffffffcc');
  round(c,-cell*.34,-cell*.34,cell*.68,cell*.68,rad*.8,paint[wp.c%NUM_GEMS]);
  c.restore();return true;
 });

 // #6 Perimeter Line-Clear Frames on completing rows/columns
 if(fullLines.length){
  let pulse=.65+.35*Math.sin(now/130);
  c.save();
  for(let {l} of fullLines){
   let xs=l.map(X),ys=l.map(Y);
   let minX=ox+Math.min(...xs)*cell+pad,minY=oy+Math.min(...ys)*cell+pad;
   let w=(Math.max(...xs)-Math.min(...xs)+1)*cell-2*pad,h=(Math.max(...ys)-Math.min(...ys)+1)*cell-2*pad;
   roundStroke(c,minX-2,minY-2,w+4,h+4,rad+2,'rgba(126,255,236,'+pulse+')',5);
  }
  c.restore();
 }

 // Boss Telegraph: Meteor Shower pulsing target reticle
 if(g.boss=='Meteor Shower'&&g.meteorTarget>=0&&curGeo.mask[g.meteorTarget]){
  let mx=ox+cell*X(g.meteorTarget)+cell/2,my=oy+cell*Y(g.meteorTarget)+cell/2;
  let pulse=.65+.35*Math.sin(now/180);
  c.save();c.strokeStyle='rgba(255,105,65,'+pulse+')';c.lineWidth=4;
  c.beginPath();c.arc(mx,my,cell*.38,0,tau);c.stroke();
  c.beginPath();c.moveTo(mx-cell*.46,my);c.lineTo(mx+cell*.46,my);c.moveTo(mx,my-cell*.46);c.lineTo(mx,my+cell*.46);c.stroke();
  txt(c,'☄',mx,my,cell*.34,'#ffd780',2);c.restore();
 }

 // #2 Magnetic Snap Brackets + Preview Piece
 if(preview){
  let [k,px,py]=preview,p=g.tray[k];
  if(p){
   // Crisp glowing corner snap brackets around landing bounding box
   let bx=ox+px*cell,by=oy+py*cell,pw=width(p)*cell,ph=height(p)*cell,bl=Math.min(18,cell*.28);
   c.save();c.strokeStyle='#8effec';c.lineWidth=4;c.lineCap='round';
   for(let [cx,cy,dx,dy] of [[bx,by,1,1],[bx+pw,by,-1,1],[bx,by+ph,1,-1],[bx+pw,by+ph,-1,-1]]){
    c.beginPath();c.moveTo(cx,cy+dy*bl);c.lineTo(cx,cy);c.lineTo(cx+dx*bl,cy);c.stroke();
   }
   c.restore();
   piece(c,p,bx,by,cell,drag?.m?.86:.55);
  }
 }

 // #5 Live Hover Score & Pattern Preview Pill above the board
 if(drag?.m&&hoverCache&&hoverCache.info&&(g.armed||hoverCache.info.multi>0||hoverCache.info.starHit||hoverCache.info.pureJoins||hoverCache.info.deflected)){
  let inf=hoverCache.info;
  let tag=inf.patterns.length?inf.patterns[0][0]+' ×'+Number(inf.patterns[0][1].toFixed(1)):inf.pureJoins?'PURE FUSION':inf.starHit?'★ STAR TILE':'';
  let pillText=(tag?tag+' • ':'')+'+'+fmt(inf.points);
  let pw=Math.min(620,Math.max(260,pillText.length*22+56));
  round(c,500-pw/2,16,pw,56,28,'#130938ee');
  roundStroke(c,500-pw/2,16,pw,56,28,'#8effec',3);
  txt(c,pillText,500,45,27,'#fff69e',3);
 }

 // Tray dock (#3 Smooth Tap-to-Rotate Animation)
 for(let k=0;k<3;k++){
  let p=g.tray[k],x=166+333*k;
  let active=drag?.k==k||hint?.[0]==k;
  round(c,x-156,1028,312,248,34,active?'#5b50a6':'#141034e8');
  roundStroke(c,x-156,1028,312,248,34,active?'#96f0ff':'#53459e77',3);
  if(p)txt(c,'↻',x+122,1062,38,'#b7c8ff');
  if(!p){txt(c,'✦',x,1152,48,'#483a75');continue}
  let s=Math.min(78,266/width(p),204/height(p));
  let rotProg=rotAnim&&rotAnim.k==k&&pref.motion?Math.min(1,(now-rotAnim.start)/130):1;
  if(rotProg<1){
   let ang=-(1-rotProg)*(Math.PI/2);
   c.save();c.translate(x,1154);c.rotate(ang);
   c.strokeStyle='rgba(125,249,255,'+(1-rotProg)+')';c.lineWidth=5;c.beginPath();c.arc(0,0,96,-Math.PI*.7,Math.PI*.2);c.stroke();
   piece(c,p,-width(p)*s/2,-height(p)*s/2,s,1);
   c.restore();
  }else{
   piece(c,p,x-width(p)*s/2,1154-height(p)*s/2,s,drag?.k==k?.36:1);
  }
 }

 // v4.0 Spring-lifted dragged piece with floating board shadow & live crystal glint
 if(drag&&!drag.m){
  let p=g.tray[drag.k],scLift=1.06,cs=cell*scLift,pw=width(p)*cs,ph=height(p)*cs;
  let glint=Math.max(0.05,Math.min(0.95,drag.x/1000));
  c.save();c.globalAlpha=.42;
  p.forEach(a=>round(c,drag.x-pw/2+a.x*cs+10,drag.y-ph/2+a.y*cs+24,cs-6,cs-6,rad,'#040114'));
  c.restore();
  piece(c,p,drag.x-pw/2,drag.y-ph/2,cs,.96,glint);
 }
}

function fit(){
 for(let c of [sky,fx]){let d=Math.min(devicePixelRatio,2);c.canvas.width=innerWidth*d;c.canvas.height=innerHeight*d;c.scale(d,d)}
 if($('board'))boardRect=$('board').getBoundingClientRect()
}

function burst(x,y,c,n=14,dirX=0,dirY=0){
 for(let j=0;j<n*pref.fx&&parts.length<320;j++){
  let a=Math.random()*tau,v=1.5+Math.random()*5.5;
  parts.push({x,y,c,vx:Math.cos(a)*v+dirX*(2.5+Math.random()*4),vy:Math.sin(a)*v-2.2+dirY*(2.5+Math.random()*4),t:now,l:420+Math.random()*460,rot:Math.random()*tau,vr:(Math.random()-.5)*14,kind:j%3,sz:4+Math.random()*5});
 }
}

function label(t,y,c='#fff69e',delay=0,size=24,x=null){labels.push({t,x,y,c,start:now+delay,size})}

function celebrate(){
 tallyTimers.forEach(clearTimeout);tallyTimers=[];ticker=[];
 let r=boardRect,sc=r.width/1000,{cell,ox,oy}=boardLayout();
 let dirX=g.rocketRow>=0?1.6:0, dirY=g.beam>=0?-1.8:0;
 // #12 Neighbor placement ripple
 if(placed.length){
  let nSet=new Set(),mSet=[];
  for(let pi of placed){
   let pc=g.b[pi]?.c;
   for(let nb of near[pi]){if(!placed.includes(nb)){nSet.add(nb);if(g.b[nb]&&pc!=null&&g.b[nb].c==pc)mSet.push(nb)}}
  }
  ripples.push({neighbors:[...nSet],match:mSet,start:now});
 }
 // #13 Sequential wave line-clear pops
 g.gone.forEach(([i,c,a],idx)=>{
  let x=r.left+(ox+(X(i)+.5)*cell)*sc,y=r.top+(oy+(Y(i)+.5)*cell)*sc;
  let waveDelay=Math.min(140,idx*14);
  wavePops.push({i,c,start:now+waveDelay});
  burst(x,y,paint[c%NUM_GEMS],a>=0?24:8,dirX,dirY);
  if(a>=0){
   shockwaves.push({x,y,maxR:r.width*.28,col:paint[c%NUM_GEMS],start:now,dur:440});
   labels.push({t:icons[a],x,y,c:'white',start:now+70,size:32});
  }
 });
 if(g.clearLines&&g.clearLines.length&&pref.motion){
  g.clearLines.forEach(cl=>{
   let xs=cl.cells.map(X),ys=cl.cells.map(Y);
   let x0=r.left+(ox+Math.min(...xs)*cell)*sc,y0=r.top+(oy+Math.min(...ys)*cell)*sc;
   let lw=(Math.max(...xs)-Math.min(...xs)+1)*cell*sc,lh=(Math.max(...ys)-Math.min(...ys)+1)*cell*sc;
   let col=cl.kind=='pure'?'#ffe675':cl.kind=='quad'?'#ff7ef5':'#7effec';
   lineSweeps.push({x:x0,y:y0,w:lw,h:lh,col,start:now,dur:360});
  });
 }
 if(g.pureJoins){
  burst(r.left+r.width*.5,r.top+r.width*.45,'#fff38a',40);
  label('✨ PURE FUSION!',r.top+r.width*.24,'#fff38a',0,21);
 }
 if(g.starHit){
  burst(r.left+r.width*.5,r.top+r.width*.5,'#ffe166',30);
  label('★ STAR TILE ×1.5!',r.top+r.width*.18,'#ffe675',0,20);
 }
 if(g.deflected){
  burst(r.left+r.width*.5,r.top+r.width*.4,'#ff8c42',55);
  label('☄ METEOR DEFLECTED! +1,000',r.top+r.width*.12,'#ffcf6b',0,22);
 }
 if(g.bossCounter&&!g.deflected){
  burst(r.left+r.width*.5,r.top+r.width*.38,'#7effec',48);
  label('⚡ '+g.bossCounter,r.top+r.width*.12,'#9cffef',0,21);
 }
 if(g.conduitFired){
  burst(r.left+r.width*.5,r.top+r.width*.46,'#5cf6ff',32);
  label('⚡ CONDUIT STRIKE!',r.top+r.width*.22,'#84fbff',30,20);
 }
 if(g.vaultCracked){
  burst(r.left+r.width*.5,r.top+r.width*.42,'#ffd866',36);
  label('🔓 VAULT CRACKED! +1 REROLL',r.top+r.width*.15,'#ffe87c',50,20);
 }
 if(g.eventFired){
  burst(r.left+r.width*.5,r.top+r.width*.35,'#8cffef',28);
  label(g.eventFired,r.top+r.width*.20,'#9cffef',40,19);
 }
 if(g.allClear){
  sound('win');
  let cx0=r.left+r.width*.5,cy0=r.top+r.width*.48;
  burst(cx0,cy0,'#ffe675',120);
  shockwaves.push({x:cx0,y:cy0,maxR:r.width*.82,col:'#ffe675',start:now,dur:760});
  shockwaves.push({x:cx0,y:cy0,maxR:r.width*.62,col:'#7df9ff',start:now+90,dur:680});
  shockwaves.push({x:cx0,y:cy0,maxR:r.width*.98,col:'#ff70d6',start:now+170,dur:820});
  label('🌌 ALL CLEAR! +1,500',r.top+r.width*.28,'#fff49c',0,25);
 }
 if(g.phase2Now){
  sound('boss');
  burst(r.left+r.width*.5,r.top+r.width*.4,'#ff5e84',90);
  triggerBossIntro(g.boss+' • PHASE 2!','OVERDRIVE! +2 Fresh Floor Tiles & +450 Counter Bonus!');
 }
 if(g.gone.length){
  flash=now;shaking=g.hits+g.multi;
  if(pref.motion&&(g.hits>=1||g.multi>=2))hitStopUntil=now+45;
  sound(g.hits?'chain':'line');
  if(g.hits>=3)burst(innerWidth/2,r.top,'#ffdb74',72);
 }

 let y=r.top+r.width*.37;
 let steps=(g.steps||[]).slice(0,5);
 if(g.multi>=2)label(g.multi==2?'DOUBLE CLEAR!':g.multi==3?'TRIPLE CLEAR!':g.multi+'× MEGA CLEAR!',y-68,'#8effec',0,22);
 if(g.combo>=2&&g.multi)label('🔥 '+g.combo+'× STREAK!',y+58,'#ffb870',60,18);
 // Side-margin ticker for card triggers (Balatro tally overlay handles the Chips × Mult dings & final shake!)
 if(steps.length&&pref.motion){
  steps.forEach((st,idx)=>{
   let tag=st.dm?'×'+st.dm:st.dx?'+EXTRA':'+'+fmt(st.db);
   let col=st.dm||st.dx?'#ff9cf4':'#7dfaff';
   ticker.push({text:'✦ '+st.name+' '+tag,col,start:now+idx*120,slot:idx});
  });
 }
 if(!pref.motion)label('+'+fmt(g.points),y,'#fff897',0,g.multi?35:23);

 if(g.multi)label(g.patterns.map(a=>a[0]+' ×'+Number(a[1].toFixed(1))).slice(0,2).join('  '),y-36,'#7bfff0',0,17);
}

function render(t){
 if(t<hitStopUntil)return;
 let w=innerWidth,h=innerHeight,z=pref.motion?t/1000:0;
 sky.clearRect(0,0,w,h);

 if(view=='play'&&g&&g.combo>=3&&pref.motion){
  let fever=g.combo>=5,inten=Math.min(fever?.34:.24,(g.combo-2)*.065);
  sky.save();sky.globalAlpha=inten*(.82+.18*Math.sin(z*(fever?4.5:3)));
  sky.fillStyle=gradient(sky,0,h,fever?'#ff9838':'#5d35ff',fever?'#ff3e8a':'#13a8c9','#100b34');
  sky.fillRect(0,0,w,h);sky.restore();
 }

 beatKick*=.86;beatSnare*=.84;beatWobble*=.88;
 if(pref.motion&&(beatKick>.08||beatWobble>.08)){
  sky.save();sky.globalAlpha=Math.min(.16,beatKick*.10+beatWobble*.08);
  sky.fillStyle=gradient(sky,0,h,beatWobble>beatKick?'#ff44b8':'#39e6ff','#5b2eff','#0c0726');
  sky.fillRect(0,0,w,h);sky.restore();
 }
 // v4.0 Drifting Translucent Cosmic Nebula Clouds
 if(pref.motion){
  let n1x=w*(.22+.06*Math.sin(z*.35)),n1y=h*(.26+.04*Math.cos(z*.28));
  let ng1=sky.createRadialGradient(n1x,n1y,10,n1x,n1y,Math.max(w,h)*.44);
  ng1.addColorStop(0,'rgba(125,58,255,0.22)');ng1.addColorStop(.55,'rgba(36,150,210,0.09)');ng1.addColorStop(1,'rgba(0,0,0,0)');
  sky.fillStyle=ng1;sky.fillRect(0,0,w,h);
  let n2x=w*(.78+.05*Math.cos(z*.3)),n2y=h*(.72+.05*Math.sin(z*.25));
  let ng2=sky.createRadialGradient(n2x,n2y,10,n2x,n2y,Math.max(w,h)*.42);
  ng2.addColorStop(0,'rgba(255,62,148,0.18)');ng2.addColorStop(.55,'rgba(72,44,185,0.08)');ng2.addColorStop(1,'rgba(0,0,0,0)');
  sky.fillStyle=ng2;sky.fillRect(0,0,w,h);
 }
 // 3-Layer Parallax Starfield + Combo Fever Warp Streaks
 let isFever=view=='play'&&g&&g.combo>=5&&pref.motion;
 for(let i=0;i<92;i++){
  let layer=i%3, spd=(layer+1)*6.5;
  let bx=(i*137.639%101)/101*w;
  let by=((i*i*1.537%103)/103*h+(pref.motion?z*spd*(isFever?3.2:1):0))%h;
  let br=(layer==2?2.1:layer==1?1.4:0.9)+(pref.motion?beatKick*(i%7?0.6:1.7):0);
  let al=Math.min(1,.38+.42*Math.sin(z*2.2+i)+(pref.motion?beatSnare*.25:0));
  if(isFever&&layer==2){
   sky.strokeStyle='rgba(255,232,165,'+(al*.75)+')';sky.lineWidth=1.8;
   sky.beginPath();sky.moveTo(bx,by);sky.lineTo(bx,by-18-beatKick*14);sky.stroke();
  }else{
   circle(sky,bx,by,br,(i%9==0?'rgba(165,248,255,':i%13==0?'rgba(255,224,155,':'rgba(232,245,255,')+al+')');
  }
 }
 let u=(z%5.2)/1.2;
 if(u<1&&pref.motion){
  sky.strokeStyle='#b8ffff99';sky.lineWidth=2.4;
  sky.beginPath();sky.moveTo(w*(1-u),h*.36*u);sky.lineTo(w*(1-u)+68,h*.36*u-30);sky.stroke();
 }
 if(view=='home'){
  let r=$('hero')?.getBoundingClientRect();
  if(r){
   planet(sky,w/2,r.top+r.height*.53,r.height*.41,z);
   // Hero Home Screen Floating 3D Orbiting Crystal Gems
   if(pref.motion){
    let orbR=Math.min(w*.40,175),cy0=r.top+r.height*.52;
    for(let gi=0;gi<4;gi++){
     let ang=z*.55+gi*(tau/4),ox0=w/2+Math.cos(ang)*orbR,oy0=cy0+Math.sin(ang)*52;
     sky.save();sky.globalAlpha=.86;sky.translate(ox0,oy0);sky.rotate(Math.sin(z*1.4+gi)*.28);
     sky.drawImage(makeGemSprite(gi,0),-17,-17,34,34);sky.restore();
    }
   }
  }
 }else planet(sky,w*.9,h*.12,34,z);

 fx.clearRect(0,0,w,h);
 if(view=='play'&&g){
  if(g.hits>=4&&t-flash<1300&&pref.motion){
   sky.globalAlpha=.36*(1-(t-flash)/1300);
   sky.fillStyle=gradient(sky,0,h,'#ff56ab','#7d59ff','#25eacf');
   sky.fillRect(0,0,w,h);sky.globalAlpha=1;
  }
  draw();
  let r=boardRect,{cell,ox,oy}=boardLayout();
  if(flash&&t-flash<280&&pref.flash&&r){
   let q=1-(t-flash)/280,sc=r.width/1000;fx.globalAlpha=q;
   for(let [i] of g.gone){
    let x=r.left+(ox+(X(i)+.5)*cell)*sc,y=r.top+(oy+(Y(i)+.5)*cell)*sc;
    let d=cell*sc*.44*q;
    fx.fillStyle='#ffffff';fx.beginPath();fx.moveTo(x,y-d);fx.lineTo(x+d,y);fx.lineTo(x,y+d);fx.lineTo(x-d,y);fx.closePath();fx.fill();
   }
   fx.globalAlpha=1;
  }
  // #14 Custom Vector Special-Block Beams (Rocket, UFO, Lightning, Comet/Laser)
  if(t-flash<720&&r&&pref.motion){
   let p=(t-flash)/720,sc=r.width/1000;
   if(g.rocketRow>=0){
    let y=r.top+(oy+(g.rocketRow+.5)*cell)*sc,x=r.left+r.width*p;
    fx.save();fx.globalAlpha=1-p;
    round(fx,r.left,y-9,r.width*p,18,9,'#ff6a2b');
    round(fx,r.left,y-4,r.width*p,8,4,'#fff29c');
    // Vector rocket nosecone + exhaust flare
    fx.translate(x,y);
    fx.fillStyle='#fff6e0';fx.beginPath();fx.moveTo(22,0);fx.lineTo(-10,-11);fx.lineTo(-4,0);fx.lineTo(-10,11);fx.closePath();fx.fill();
    fx.fillStyle='#ff3e5e';fx.beginPath();fx.moveTo(-4,-5);fx.lineTo(-22,0);fx.lineTo(-4,5);fx.closePath();fx.fill();
    fx.restore();
   }
   if(g.beam>=0){
    let x=r.left+(ox+(g.beam+.5)*cell)*sc,botY=r.top+r.width;
    fx.save();fx.globalAlpha=.6*(1-p);
    fx.beginPath();fx.moveTo(x-12,r.top+14);fx.lineTo(x-38,botY);fx.lineTo(x+38,botY);fx.lineTo(x+12,r.top+14);fx.closePath();
    fx.fillStyle=gradient(fx,r.top,r.width,'#7effe6','#22e6a233');fx.fill();
    // Rising scan rings
    fx.strokeStyle='#b8ffff';fx.lineWidth=2.5;
    for(let k=0;k<3;k++){let ry=botY-((p*3+k/3)%1)*r.width;fx.beginPath();fx.ellipse(x,ry,26*(.4+.6*(ry-r.top)/r.width),6,0,0,tau);fx.stroke();}
    // Vector UFO saucer
    fx.fillStyle='#b8ffff';fx.beginPath();fx.arc(x,r.top+14,13,Math.PI,0);fx.fill();
    fx.fillStyle='#248f9c';fx.beginPath();fx.ellipse(x,r.top+16,26,8,0,0,tau);fx.fill();
    fx.restore();
   }
   if(g.boltCols&&g.boltCols.length){
    fx.save();fx.globalAlpha=1-p;fx.lineJoin='round';fx.lineCap='round';
    for(let bc of g.boltCols){
     let bx=r.left+(ox+(bc+.5)*cell)*sc;
     let pts=[[bx,r.top]];
     for(let seg=1;seg<=7;seg++)pts.push([bx+(seg%2?15:-15)*(1-p),r.top+r.width*(seg/7)]);
     fx.strokeStyle='rgba(70,235,255,0.55)';fx.lineWidth=13;
     fx.beginPath();pts.forEach(([px,py],k)=>k?fx.lineTo(px,py):fx.moveTo(px,py));fx.stroke();
     fx.strokeStyle='#ffffff';fx.lineWidth=4;
     fx.beginPath();pts.forEach(([px,py],k)=>k?fx.lineTo(px,py):fx.moveTo(px,py));fx.stroke();
    }
    fx.restore();
   }
   if(g.slashes&&g.slashes.length){
    fx.save();fx.globalAlpha=1-p;fx.strokeStyle='#ff9cf4';fx.lineWidth=6;fx.lineCap='round';
    for(let [si,dir] of g.slashes){
     let sx=r.left+(ox+(X(si)+.5)*cell)*sc,sy=r.top+(oy+(Y(si)+.5)*cell)*sc,len=r.width*.55*(.4+p*.6);
     fx.beginPath();fx.moveTo(sx-len,sy-len*dir);fx.lineTo(sx+len,sy+len*dir);fx.stroke();
    }
    fx.restore();
   }
  }
  if(pref.motion)$('board').style.transform=t-flash<200&&shaking?'translateX('+Math.sin(t*.13)*Math.min(5,shaking)+'px)':'';
  if(g.ice){
   let cr=$('clock')?.getBoundingClientRect();
   if(cr)for(let i=0;i<5;i++)txt(fx,'✦',cr.left+cr.width*i/5,cr.top+4*Math.sin(z*4+i),13,'white');
   for(let i=0;i<18;i++)txt(fx,'❄',i%2?w-11:11,(i*167+z*44)%h,16,'#aeffff');
  }
  if(bossBanner){
   let bt=(t-bossBanner.start)/1350;
   if(bt>=1)bossBanner=null;
   else{
    let alpha=bt<.15?bt/.15:bt>.8?(1-bt)/.2:1;
    let by=h*.42+(bt<.15?(1-bt/.15)*24:0);
    fx.save();fx.globalAlpha=alpha;
    round(fx,w*.06,by-54,w*.88,108,22,gradient(fx,by-54,108,'#3a1266f2','#160736f2'));
    roundStroke(fx,w*.06,by-54,w*.88,108,22,'#ffcf6b',3);
    drawBossEmblem(fx,bossBanner.name,w*.06+44,by,24);
    txt(fx,'👑 BOSS STAGE',w/2+14,by-28,15,'#ffcf6b',2);
    txt(fx,bossBanner.name.toUpperCase(),w/2+14,by+2,25,'#ffffff',3);
    txt(fx,bossBanner.rule,w/2,by+32,14,'#a8efff',2);
    fx.restore();
   }
  }
 }

 // v4.0 Expanding Energy Shockwaves & Laser Line-Clear Sweeps
 lineSweeps=lineSweeps.filter(ls=>{
  let q=(t-ls.start)/ls.dur;if(q>=1||!pref.motion)return false;
  fx.save();fx.globalAlpha=(1-q)*.72;
  round(fx,ls.x,ls.y,ls.w,ls.h,12,ls.col);
  fx.globalAlpha=(1-q)*.95;
  let inset=Math.min(ls.w,ls.h)*.26;
  round(fx,ls.x+inset,ls.y+inset,Math.max(4,ls.w-inset*2),Math.max(4,ls.h-inset*2),8,'#ffffff');
  fx.restore();return true;
 });
 shockwaves=shockwaves.filter(sw=>{
  let q=(t-sw.start)/sw.dur;if(q>=1||!pref.motion)return false;if(q<0)return true;
  let ease=1-Math.pow(1-q,2.5),rad0=Math.max(4,sw.maxR*ease);
  fx.save();fx.globalAlpha=(1-q)*.85;
  fx.strokeStyle=sw.col;fx.lineWidth=Math.max(2,10*(1-q));
  fx.beginPath();fx.arc(sw.x,sw.y,rad0,0,tau);fx.stroke();
  fx.strokeStyle='#ffffff';fx.lineWidth=Math.max(1,3.5*(1-q));
  fx.beginPath();fx.arc(sw.x,sw.y,rad0*.94,0,tau);fx.stroke();
  fx.restore();return true;
 });
 parts=parts.filter(a=>{
  let q=(t-a.t)/a.l;if(q>=1||!pref.motion)return false;
  fx.save();fx.globalAlpha=1-q;
  let x=a.x+q*a.vx*38,y=a.y+q*a.vy*38+135*q*q,sz=a.sz*(1-q*.65);
  fx.translate(x,y);fx.rotate(a.rot+q*a.vr);
  fx.fillStyle=a.c;fx.strokeStyle='#ffffffaa';fx.lineWidth=1.2;
  fx.beginPath();
  if(a.kind==0){fx.moveTo(0,-sz);fx.lineTo(sz,sz);fx.lineTo(-sz,sz);fx.closePath();}
  else if(a.kind==1){fx.moveTo(0,-sz*1.1);fx.lineTo(sz*.8,0);fx.lineTo(0,sz*1.1);fx.lineTo(-sz*.8,0);fx.closePath();}
  else{fx.rect(-sz*.7,-sz*.7,sz*1.4,sz*1.4);}
  fx.fill();fx.stroke();fx.restore();return true;
 });

 // #15 Stacked Arcade Combo Ticker along right board rim
 if(boardRect){
  ticker=ticker.filter(tk=>{
   let q=(t-tk.start)/1250;if(q>=1)return false;if(q<0)return true;
   let alpha=q<.15?q/.15:q>.75?(1-q)/.25:1;
   let ty=boardRect.top+44+tk.slot*28;
   let tx=Math.min(w-14,boardRect.right-8);
   fx.save();fx.globalAlpha=alpha;
   fx.font='900 13.5px system-ui,sans-serif';
   let tw=fx.measureText(tk.text).width+18;
   round(fx,tx-tw,ty-12,tw,24,12,'#140b38e6');
   roundStroke(fx,tx-tw,ty-12,tw,24,12,tk.col,1.6);
   fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle=tk.col;
   fx.fillText(tk.text,tx-tw/2,ty);
   fx.restore();return true;
  });
 }

 labels=labels.filter(a=>{
  let q=(t-a.start)/1080;if(q>=1)return false;if(q<0)return true;
  fx.globalAlpha=Math.min(1,(1-q)*3);
  txt(fx,a.t,a.x??w/2,a.y-(pref.motion?54*q:0),Math.min(a.size*(pref.motion?1+.16*Math.sin(q*9):1),w*1.55/a.t.length),a.c,4);
  return true;
 });
 fx.globalAlpha=1;
}
