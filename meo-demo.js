/* Demo Mèo Gõ Phím chạy ngay trên web: vẽ lại đúng mèo, bàn phím 60% và chuột của app (port từ src/Looks.cs, src/MeoGoPhim.cs
   trong repo typingkeyboardtracking). Toạ độ giữ nguyên như app (khung 300x300), chỉ cắt lấy phần quanh bàn phím.
   Gõ phím khi khung demo đang được chọn (bấm vào khung), hoặc bấm thẳng lên phím. Rê chuột trong khung thì mèo thò chân cầm chuột.
   File này chỉ tải khi mục Mèo Gõ Phím sắp cuộn tới (xem đoạn nhỏ trong index.html). */
(function(){
var box=document.getElementById('kbdemo');if(!box||box.__on)return;box.__on=1;
var cv=box.querySelector('canvas'),c=cv.getContext('2d');
var R=document.documentElement;
var EN=function(){return(R.getAttribute('lang')||'vi').slice(0,2)==='en'};
function T(vi,en){return EN()?en:vi}

/* ---------- màu (giống lớp Gfx trong app) ---------- */
function C(h){return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16),255]}
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,k){k=cl(k,0,1);return[a[0]+(b[0]-a[0])*k|0,a[1]+(b[1]-a[1])*k|0,a[2]+(b[2]-a[2])*k|0,a[3]+(b[3]-a[3])*k|0]}
function shade(a,k){return[cl(a[0]*k,0,255)|0,cl(a[1]*k,0,255)|0,cl(a[2]*k,0,255)|0,a[3]]}
function tint(a,k){return lerp(a,[255,255,255,a[3]],k)}
function A(a,al){return[a[0],a[1],a[2],cl(al,0,255)|0]}
function lum(a){return(.299*a[0]+.587*a[1]+.114*a[2])/255}
function hsv(h,s,v){h=((h%1)+1)%1*6;var i=h|0,f=h-i,p=v*(1-s),q=v*(1-s*f),t=v*(1-s*(1-f)),r,g,b;
 switch(i){case 0:r=v;g=t;b=p;break;case 1:r=q;g=v;b=p;break;case 2:r=p;g=v;b=t;break;case 3:r=p;g=q;b=v;break;case 4:r=t;g=p;b=v;break;default:r=v;g=p;b=q}
 return[r*255|0,g*255|0,b*255|0,255]}
function css(a){return'rgba('+a[0]+','+a[1]+','+a[2]+','+(a[3]/255).toFixed(3)+')'}
var WHITE=[255,255,255,255];

/* ---------- vẽ (thay cho GDI+) ---------- */
function fill(col){c.fillStyle=css(col);c.fill()}
function stroke(col,w,cap,join){c.strokeStyle=css(col);c.lineWidth=w;c.lineCap=cap||'butt';c.lineJoin=join||'miter';c.stroke()}
/* góc của GDI+ trên elip là góc hình học, đổi sang tham số của canvas */
function pa(rx,ry,deg){var t=deg*Math.PI/180;return Math.atan2(rx*Math.sin(t),ry*Math.cos(t))}
function arcSeg(x,y,w,h,st,sw){var rx=w/2,ry=h/2,cx=x+rx,cy=y+ry,a0=pa(rx,ry,st),a1=pa(rx,ry,st+sw);
 if(sw>0){while(a1<=a0)a1+=Math.PI*2}else{while(a1>=a0)a1-=Math.PI*2}
 if(Math.abs(sw)>=360){a0=0;a1=Math.PI*2}
 c.ellipse(cx,cy,Math.max(rx,.01),Math.max(ry,.01),0,a0,a1,sw<0)}
function ell(x,y,w,h){c.beginPath();c.ellipse(x+w/2,y+h/2,Math.max(w/2,.01),Math.max(h/2,.01),0,0,Math.PI*2)}
function fillEll(col,x,y,w,h){ell(x,y,w,h);fill(col)}
function drawEll(col,lw,x,y,w,h){ell(x,y,w,h);stroke(col,lw)}
function drawArc(col,lw,x,y,w,h,st,sw){c.beginPath();arcSeg(x,y,w,h,st,sw);stroke(col,lw,'round','round')}
function fillPie(col,x,y,w,h,st,sw){c.beginPath();c.moveTo(x+w/2,y+h/2);arcSeg(x,y,w,h,st,sw);c.closePath();fill(col)}
function line(col,lw,x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);stroke(col,lw,'round','round')}
function poly(p){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath()}
function lines(col,lw,p){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);stroke(col,lw,'round','round')}
function bez(p){c.beginPath();c.moveTo(p[0][0],p[0][1]);c.bezierCurveTo(p[1][0],p[1][1],p[2][0],p[2][1],p[3][0],p[3][1])}
function rr(x,y,w,h,r){var d=Math.min(r*2,Math.min(w,h)),q=d/2;c.beginPath();c.moveTo(x+q,y);c.lineTo(x+w-q,y);c.arc(x+w-q,y+q,q,-Math.PI/2,0);c.lineTo(x+w,y+h-q);c.arc(x+w-q,y+h-q,q,0,Math.PI/2);c.lineTo(x+q,y+h);c.arc(x+q,y+h-q,q,Math.PI/2,Math.PI);c.lineTo(x,y+q);c.arc(x+q,y+q,q,Math.PI,Math.PI*1.5);c.closePath()}
function vgrad(y0,y1,a,b){var g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,css(a));g.addColorStop(1,css(b));return g}

/* ---------- mèo (MiniCat) ---------- */
var INK=C('2A2626'),BLUSH=C('FFB0C0'),GOLD=C('FFC83D'),LOVE=C('F0476A'),LINE=3;
var F_NORMAL=0,F_BLINK=1,F_HAPPY=2,F_SLEEPY=5,F_SLEEP=6,F_EXCITED=7,F_SURPRISED=8,F_LOVE=10,F_CURIOUS=14;
function cat(id,vi,en,fur,stripe,solid,eye,face){var f=C(fur),k={id:id,vi:vi,en:en,fur:f,stripe:C(stripe),stripes:!solid,eye:eye?C(eye):null};
 k.dark=lum(f)<.35;k.face=face?C(face):k.dark?C('F4E9B8'):INK;k.paw=f;return k}
var CATS=[cat('trang','Trắng','White','FFFFFF','A8A8AE'),cat('xam','Xám','Grey','C3C8D2','7E8594'),cat('cam','Cam','Orange','FFC690','E58E3F'),
 cat('kem','Kem','Cream','F6E6CC','CFAE80'),cat('den','Mun','Black','2E292D','17141A',1,'FFCF3A','F3E9E2'),cat('hong','Hồng','Pink','FFDCE6','F29BB5')];

function world(cx,cy,f,lx,ly){return[cx-f*lx,cy+ly]}
function headAt(cx,cy,f){return world(cx,cy,f,-16,-36)}

/* tailK 0 → 1: đuôi cong sau lưng → vươn dài tới (tx, ty) (chế độ "vươn đuôi" của app) */
function drawTail(lk,cx,cy,f,tt,tailK,tx,ty){
 tailK=tailK||0;var wag=Math.sin(tt*2.2)*3*(1-tailK),a=world(cx,cy,f,30,-9),idle=[a,world(cx,cy,f,44,-8),world(cx,cy,f,48+wag,-24),world(cx,cy,f,40+wag,-32)],tw=5.2,
  rear=-f,far=[a,[a[0]+rear*22,a[1]-30],[tx,ty-36],[tx,ty]],k=tailK*tailK*(3-2*tailK),p=idle.map(function(q,i){return[q[0]+(far[i][0]-q[0])*k,q[1]+(far[i][1]-q[1])*k]});
 bez(p);stroke(INK,tw+2*LINE,'round');bez(p);stroke(lk.fur,tw,'round');
 fillEll(lk.stripe,p[3][0]-tw/2,p[3][1]-tw/2,tw,tw)}

function pupil(lk,x,y,w,h){
 if(!lk.eye){fillEll(lk.face,x,y,w,h);return}
 var k=1.3,cx=x+w/2,cy=y+h/2;w*=k;h*=k;x=cx-w/2;y=cy-h/2;
 ell(x,y,w,h);c.fillStyle=vgrad(y-.5,y+h+.5,shade(lk.eye,.78),tint(lk.eye,.35));c.fill();
 fillEll(INK,cx-w*.17,y+h*.12,w*.34,h*.76);drawEll(INK,.9,x,y,w,h);fillEll(WHITE,x+w*.18,y+h*.14,w*.3,w*.3)}
function star(col,x,y,r,r2,rot,n){n=n||5;var p=[];for(var i=0;i<n*2;i++){var rr_=i%2===0?r:r2,a=rot-Math.PI/2+i*Math.PI/n;p.push([x+Math.cos(a)*rr_,y+Math.sin(a)*rr_])}
 poly(p);fill(col);stroke(shade(col,.55),.9,'butt','round')}
function heartS(col,x,y,r){c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.6,y,x-r*1.1,y-r*1.2,x,y-r*.4);c.bezierCurveTo(x+r*1.1,y-r*1.2,x+r*1.6,y,x,y+r);fill(col);
 fillEll([255,255,255,200],x-r*.75,y-r*.55,r*.45,r*.45)}

function drawFace(lk,face,f,lookX,lookY,tt){
 var ba=face===F_LOVE?255:face===F_HAPPY||face===F_EXCITED?240:210,bs=face===F_LOVE?1.35:1,bc=A(face===F_LOVE?C('FF8DA8'):BLUSH,ba);
 fillEll(bc,-30.25-3.75*bs,-12.9-2.1*bs,7.5*bs,4.2*bs);fillEll(bc,-1.75-3.75*bs,-12.9-2.1*bs,7.5*bs,4.2*bs);
 var ex=cl(-f*lookX*.35,-1.4,1.4),ey=cl(lookY*.3,-1,1.2),xs=[-25.5,-8.5],ink=lk.face;
 for(var i=0;i<2;i++){var x=xs[i];
  switch(face){
   case F_BLINK:case F_SLEEP:drawArc(ink,1.8,x-3,-21,6,5,20,140);break;
   case F_HAPPY:drawArc(ink,1.8,x-3,-19,6,5,200,140);break;
   case F_SLEEPY:{var sag=Math.sin(tt*1.3)*.5+.5;fillPie(ink,x-2.6,-20.4+sag,5.2,5.2,0,180);line(ink,1.8,x-3.4,-17.8+sag+(i===0?.4:-.4),x+3.4,-17.8+sag);break}
   case F_EXCITED:star(GOLD,x,-18,3.9,1.7,tt*2+i);break;
   case F_SURPRISED:pupil(lk,x-3.2,-21.4,6.4,6.8);fillEll(WHITE,x-1.8,-20.4,2.4,2.4);fillEll(WHITE,x+.6,-17.2,1.2,1.2);break;
   case F_CURIOUS:pupil(lk,x-2.9+ex*.5,-21.2,5.8,6);fillEll(WHITE,x-1.6+ex*.5,-20.4,2.1,2.1);break;
   case F_LOVE:heartS(LOVE,x,-18,3.4*(1+Math.abs(Math.sin(tt*5))*.18));break;
   default:pupil(lk,x-2.4+ex,-20.4+ey,4.8,4.8);fillEll(WHITE,x-1.2+ex,-19.6+ey,1.7,1.7)}}
 switch(face){
  case F_HAPPY:case F_EXCITED:case F_LOVE:fillPie(ink,-20.4,-18.2,7.2,7.2,0,180);fillEll(C('FF8FA3'),-18.6,-13.5,3.6,2.4);break;
  case F_SURPRISED:fillEll(ink,-18.6,-15.8,3.6,4.4);break;
  case F_CURIOUS:drawEll(ink,1.8,-18.1,-15.2,2.6,2.8);break;
  case F_SLEEP:case F_SLEEPY:drawArc(ink,1.8,-19.4,-15.4,3.2,3,10,160);drawArc(ink,1.8,-16.2,-15.4,3.2,3,10,160);break;
  default:drawArc(ink,1.8,-21,-16,4.2,4,10,160);drawArc(ink,1.8,-16.8,-16,4.2,4,10,160)}
 line(ink,1.8,-37,-20,-45,-22);line(ink,1.8,-37,-15.5,-45,-15);line(ink,1.8,4,-21,11,-24);line(ink,1.8,4.5,-16.5,11.5,-17.5)}

function glyph(s,x,y,col,size){c.font='700 '+size+'px "Segoe UI",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.lineWidth=3;c.lineJoin='round';c.strokeStyle=css(INK);c.strokeText(s,x,y);c.fillStyle=css(col);c.fillText(s,x,y)}
function drawMark(face,cx,cy,f,tt){var bob=Math.sin(tt*6)*1.2,p;
 if(face===F_SURPRISED){p=world(cx,cy,f,-36,-46);glyph('!',p[0],p[1]+bob,GOLD,17)}
 else if(face===F_CURIOUS){p=world(cx,cy,f,-38,-44);glyph('?',p[0],p[1]+bob,WHITE,15)}
 else if(face===F_EXCITED){p=world(cx,cy,f,-40,-42);glyph('♪',p[0],p[1]-Math.abs(bob)*2,C('7FD6FF'),15)}}

/* walk: pha bước chân, tap: chân trước vừa gõ (0→1), reach: chân vươn tới chuột (0→1) */
function drawBody(lk,cx,cy,f,face,walking,walk,tap,breath,lookX,lookY,tt,reach,rX,rY,rPress){
 c.save();c.translate(cx,cy);c.scale(-f,1);
 var ed=face===F_SURPRISED||face===F_CURIOUS?-2:0;
 var body=[-12,-25-breath,46,27+breath],head=[-36,-34,40,32],hind=[23,-9,13,9];
 var earL=[[-33,-22],[-30-ed*.9,-42+ed],[-18,-31]],earR=[[-13,-32],[-3+ed*.9,-42+ed],[1,-22]];
 /* viền chung: tô đen rộng hơn cho mọi phần rồi tô lông đè lên */
 ell.apply(0,body);stroke(INK,2*LINE,'butt','round');fill(INK);
 ell.apply(0,head);stroke(INK,2*LINE,'butt','round');fill(INK);
 ell.apply(0,hind);stroke(INK,2*LINE);fill(INK);
 [earL,earR].forEach(function(e){poly(e);stroke(INK,2*LINE,'butt','round');fill(INK)});
 ell.apply(0,body);fill(lk.fur);ell.apply(0,hind);fill(lk.fur);
 ell.apply(0,head);stroke(INK,2*LINE,'butt','round');fill(lk.fur);
 [earL,earR].forEach(function(e){poly(e);fill(lk.fur);stroke(lk.fur,1,'butt','round')});
 if(lk.dark)[earL,earR].forEach(function(e){var mx=(e[0][0]+e[1][0]+e[2][0])/3,my=(e[0][1]+e[1][1]+e[2][1])/3+1.5;
  poly(e.map(function(q){return[mx+(q[0]-mx)*.5,my+(q[1]-my)*.5]}));fill(A(BLUSH,170))});
 drawArc(lk.dark?tint(lk.fur,.3):INK,2,15,-18,16,18,190,110);
 if(lk.stripes){line(lk.stripe,2.6,-22,-32,-22.5,-27);line(lk.stripe,2.6,-17,-33.3,-17,-28);line(lk.stripe,2.6,-12,-32,-11.5,-27)}
 drawFace(lk,face,f,lookX,lookY,tt);
 var sw=walking?Math.sin(walk*Math.PI*2)*2.5:0,pawA=[-33+sw,-6+tap*3,13,9],pawB=[-18-sw,-5,13,9];
 if(reach>.01){
  var k=reach*reach*(3-2*reach),lx=-(rX-cx)*f,ly=rY-cy,rest=[pawA[0]+6.5,pawA[1]+4.5],root=[-14,2],
   end=[rest[0]+(lx-rest[0])*k,rest[1]+(ly-rest[1])*k+1.2*rPress*k],c1=[root[0]-4*k,root[1]-k],c2=[end[0]+1.5*k,end[1]-6*k],lw=6.5;
  if(k>.6)fillEll([0x2A,0x26,0x26,55*(k-.6)/.4|0],end[0]-6,end[1]+3,12,4);
  var pw=11.5+1.6*rPress,ph=9-1.6*rPress,pad=[end[0]-pw/2,end[1]-ph/2,pw,ph],L=[root,c1,c2,end];
  bez(L);stroke(INK,lw+2*LINE,'round');ell.apply(0,pad);stroke(INK,2*LINE);
  bez(L);stroke(lk.paw,lw,'round');ell.apply(0,pad);fill(lk.paw);
  if(rPress>.05&&k>.6)for(var j=-1;j<=1;j++)fillEll(A(BLUSH,230*rPress),end[0]+j*3.1-1.3,end[1]+ph/2-3.4-(j===0?.6:0),2.6,2.2);
  ell.apply(0,pawB);fill(lk.paw);stroke(INK,LINE);
  for(j=-1;j<=1;j+=2)line(A(INK,150),1.2,end[0]+j*2.2,end[1]+ph/2-.5,end[0]+j*2.2,end[1]+ph/2-2.7);
 }else[pawB,pawA].forEach(function(p){ell.apply(0,p);fill(lk.paw);stroke(INK,LINE)});
 c.restore();
 drawMark(face,cx,cy,f,tt)}

/* ---------- bàn phím 60% + chuột (KeyLayout, Desk) ---------- */
function kbs(id,vi,body,cap,a1,a2,press,mouse,glow,mshape){var k={id:id,vi:vi,body:C(body),cap:C(cap),a1:C(a1),a2:C(a2),press:C(press),mouse:C(mouse),glow:glow||0,mshape:mshape||0};
 k.plate=tint(k.body,.14);k.capShade=shade(k.cap,lum(k.cap)<.3?.5:.8);return k}
var KBS=[kbs('inkwhite','Trắng viền đen','1C1C20','FAFAF7','F2A33A','F2A33A','FFC266','F4F4F2'),
 kbs('white','Trắng tối giản','ECECEA','FFFFFF','D9DDE3','C9CED6','8EC5FF','FAFAFA'),
 kbs('milkpink','Hồng sữa','F4C6D3','FFF3F6','F59AB5','FFD3DF','FF7FA8','FFE9EF'),
 kbs('matcha','Matcha','8FAE7A','F2EEDC','6E8F5A','C9D9A8','B8E07A','EAE6D2'),
 kbs('lavender','Oải hương','A897E0','F4F0FF','8A74D6','D3C8F7','B79CFF','EFEAFF'),
 kbs('rgb','Gaming RGB','141519','22252C','2C3039','2C3039','00E5FF','1C1E23',1,2)];
['Ink & White','Minimal White','Milk Pink','Matcha','Lavender','Gaming RGB'].forEach(function(n,i){KBS[i].en=n});

var KX,KY=228,KW,KH,U,keys=[],keyMap={};
(function(){U=Math.min(13,221/13);var P=U*.8;KW=13*U+11;KH=5*P+6;KX=Math.max(56,150-KW/2);
 var y=KY+4,row=-1,cur=0,kh=P*.77;
 function Row(){row++;if(row)y+=P;cur=0}
 function Add(u,lab,vks,acc){var r=2.2*U/13,k={x:KX+5.5+cur*U+.75,y:y,w:u*U-1.5,h:kh,acc:acc||0,glow:0,lab:lab,r:r};k.cx=k.x+k.w/2;k.cy=k.y+k.h/2;
  keys.push(k);vks.forEach(function(v){if(!(v in keyMap))keyMap[v]=k});cur+=u;return k}
 Row();Add(1,'Esc',[0x1B,0xC0],1);for(var i=0;i<10;i++)Add(1,String((i+1)%10),[i<9?0x31+i:0x30,0x70+i,0x60+(i<9?i+1:0)]);Add(1,'-',[0xBD,0xBB,0x7A,0x7B,0x6D,0x6B]);Add(1,'⌫',[0x08,0x2E],2);
 Row();Add(1.5,'Tab',[0x09]);'QWERTYUIOP'.split('').forEach(function(ch){Add(1,ch,[ch.charCodeAt(0)])});Add(1.5,'[',[0xDB,0xDD,0xDC]);
 Row();Add(1.75,'Caps',[0x14]);'ASDFGHJKL'.split('').forEach(function(ch){Add(1,ch,[ch.charCodeAt(0)])});Add(1,';',[0xBA,0xDE]);Add(1.25,'Enter',[0x0D],1);
 Row();Add(2,'Shift',[0xA0,0x10]);'ZXCVBNM'.split('').forEach(function(ch){Add(1,ch,[ch.charCodeAt(0)])});Add(1.5,',',[0xBC,0xBE,0xBF,0x6E,0x6F,0x6A]);Add(2.5,'Shift',[0xA1]);
 Row();Add(1.5,'Ctrl',[0xA2,0x11]);Add(1,'Win',[0x5B,0x5C]);Add(1.25,'Alt',[0xA4,0x12]);Add(5.5,'Space',[0x20]);Add(1.25,'Alt',[0xA5]);Add(1.25,'Ctrl',[0xA3,0x5D]);Add(1.25,'←',[0x25,0x26,0x27,0x28,0x2D,0x24,0x23,0x21,0x22],2)})();
/* chuột nằm bên phải bàn phím, dây chạy lên trên */
var MOUSE_X=262,MOUSE_Y=268,CLICK_L=C('5AB4FF'),CLICK_R=C('FF7A8A'),CAT_Y=KY+16;

function paintKeyboard(kb,tt){
 /* đèn gầm RGB: 3 dải elip tô gradient cầu vồng (trước đây là 48 elip riêng mỗi khung, làm tụt FPS) */
 if(kb.glow===1){var gr=c.createLinearGradient(KX,0,KX+KW,0);for(var i=0;i<=6;i++){var gc=hsv(i/6*.8+tt*.15,.75,1);gr.addColorStop(i/6,'rgb('+gc[0]+','+gc[1]+','+gc[2]+')')}
  c.save();c.fillStyle=gr;for(var q=0;q<3;q++){c.globalAlpha=(18+q*14)/255*1.6;var rh=18-q*5,inset=q*6;ell(KX-8+inset,KY+KH-rh/2+1,KW+16-inset*2,rh);c.fill()}c.restore()}
 for(i=3;i>=1;i--){rr(KX-i*.8,KY+2+i*.8,KW+i*1.6,KH,8+i);fill([0,0,0,16])}
 rr(KX,KY,KW,KH,8);c.fillStyle=vgrad(KY,KY+KH,tint(kb.body,.12),shade(kb.body,.8));c.fill();
 rr(KX+2.5,KY+2,KW-5,KH-6,6);fill(kb.plate);
 rr(KX+.5,KY+.5,KW-1,KH-1,8);stroke([255,255,255,50],1);
 var hi=[255,255,255,lum(kb.cap)<.4?35:120];
 keys.forEach(function(k){var top=k.acc===1?kb.a1:k.acc===2?kb.a2:kb.cap,press=kb.press;
  if(kb.glow===1){var hue=hsv((k.cx-KX)/KW*.8+tt*.15,.7,1);if(!k.acc)top=lerp(top,hue,.22);press=hue}
  var sh=k.acc?shade(top,.72):kb.capShade;
  if(k.glow>0)fillEll(A(press,110*k.glow),k.x-5,k.y-5,k.w+10,k.h+10);
  rr(k.x,k.y+k.h*.19,k.w,k.h,k.r);fill(sh);
  if(k.glow<=0){rr(k.x,k.y,k.w,k.h-k.h*.15,k.r);fill(top);line(hi,.8,k.x+1.8,k.y+.9,k.x+k.w-1.8,k.y+.9)}
  else{rr(k.x,k.y+k.glow*1.3,k.w,k.h-1.2,2.2);fill(lerp(top,press,k.glow))}})}

function mRect(kb){return kb.mshape===2?[254,252,17,31]:[252,254,20,28]}
function paintMouse(kb,cL,cR,tt){
 var r=mRect(kb),shc=shade(kb.mouse,lum(kb.mouse)<.3?.5:.8),bx=r[0]+r[2]/2,by=r[1]+2;
 bez([[bx,by],[bx-1,by-8],[bx+6,by-10],[bx+4,by-22]]);stroke(C('6E6E78'),1.8,'round');
 fillEll([0,0,0,40],r[0]-1,r[1]+r[3]-3,r[2]+2,6);
 ell(r[0],r[1]+1.5,r[2],r[3]);fill(shc);
 ell(r[0],r[1],r[2],r[3]);c.fillStyle=vgrad(r[1]-1,r[1]+r[3]+1,tint(kb.mouse,.15),kb.mouse);c.fill();
 var cx=r[0]+r[2]/2,my=r[1]+r[3]*.45;
 c.save();ell(r[0],r[1],r[2],r[3]);c.clip();
 if(cL>0){c.fillStyle=css(A(CLICK_L,255*cL));c.fillRect(r[0],r[1],cx-r[0],my-r[1])}
 if(cR>0){c.fillStyle=css(A(CLICK_R,255*cR));c.fillRect(cx,r[1],r[0]+r[2]-cx,my-r[1])}
 var lc=kb.glow?A(kb.a2,200):shc;line(lc,1,cx,r[1],cx,my);line(lc,1,r[0],my,r[0]+r[2],my);c.restore();
 rr(cx-1.6,r[1]+4.5,3.2,6,1.6);fill(kb.glow===1?hsv(.55,.7,1):shade(shc,.85));
 if(kb.mshape===2){c.beginPath();arcSeg(r[0]+1.2,r[1]+6,r[2]-2.4,r[3]-10,150,60);stroke(A(kb.press,210),1.4,'round')}}

/* ---------- trạng thái (giống vòng cập nhật của app) ---------- */
var S={cat:0,kb:0,ms:0},catX=150,target=150,facing=-1,walk=0,walking=false,tapT=0,pawK=0,tailK=0,cL=0,cR=0,mdx=0,mdy=0,mouseT=-9,keyT=-9,
 lastIn=0,t=0,blinkT=0,nextBlink=2.5,happyT=0,moodT=0,mood=0,hoverT=0,rate=[],lookX=0,lookY=0,fx=[],pops=[],hearts=[],pmx=null,pmy=0,pacc=0;
/* cách mèo dùng chuột (giống app): 0 thò chân cầm chuột, 1 quay lưng vươn đuôi */
var MS=[{vi:'Thò chân',en:'Paw'},{vi:'Vươn đuôi',en:'Tail'}];
try{var sv=JSON.parse(localStorage.getItem('kbdemo')||'{}');if(sv.cat>=0&&sv.cat<CATS.length)S.cat=sv.cat;if(sv.kb>=0&&sv.kb<KBS.length)S.kb=sv.kb;if(sv.ms===0||sv.ms===1)S.ms=sv.ms}catch(e){}
function save(){try{localStorage.setItem('kbdemo',JSON.stringify(S))}catch(e){}}
var sleeping=function(){return t-lastIn>20},dozy=function(){return t-lastIn>12};
function clampCat(x){return cl(x,KX+26,KX+KW-26)}
function face(){if(happyT>0)return F_HAPPY;if(moodT>0)return mood;if(sleeping())return F_SLEEP;if(hoverT>1.6)return F_LOVE;if(hoverT>.2)return F_CURIOUS;if(dozy())return F_SLEEPY;if(blinkT>0)return F_BLINK;return F_NORMAL}

function press(k,label){
 var was=sleeping();lastIn=t;k.glow=1;
 if(was){mood=F_SURPRISED;moodT=.8}
 var now=performance.now();rate.push(now);while(rate.length&&now-rate[0]>1500)rate.shift();
 if(rate.length>=8&&!was){mood=F_EXCITED;moodT=.6}
 var dx=k.cx-catX;if(Math.abs(dx)>18)facing=dx<0?-1:1;target=clampCat(k.cx+facing*-24);tapT=.22;mouseT=-9;keyT=t;
 pops.push({s:label||k.lab,x:k.cx,y:k.y-6,age:0});if(pops.length>6)pops.shift();
 var hue=Math.random();fx.push({k:2,x:k.cx,y:k.cy,life:.35,age:0,col:hsv(hue,.5,1)});
 for(var i=0;i<6;i++){var a=-Math.PI/2+(Math.random()-.5)*2.4,sp=80+Math.random()*60;fx.push({k:1,x:k.cx,y:k.cy-4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.7,age:0,size:4.5+Math.random()*2.5,spin:Math.random()*6,col:hsv(hue+i*.12,.6,1)})}
 if(fx.length>120)fx.splice(0,fx.length-120);
 if(window.navigator&&navigator.vibrate&&k.__touch)try{navigator.vibrate(6)}catch(e){}
 wake()}

/* tên phím hiện trên nhãn (giống app: chữ cái viết hoa, phím đặc biệt có tên ngắn) */
var NAMES={' ':'Space',Enter:'Enter',Backspace:'⌫',Tab:'Tab',Escape:'Esc',Shift:'Shift',Control:'Ctrl',Alt:'Alt',Meta:'Win',CapsLock:'Caps',
 ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Delete:'Del',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn',Insert:'Ins'};
var CODEVK={ShiftLeft:0xA0,ShiftRight:0xA1,ControlLeft:0xA2,ControlRight:0xA3,AltLeft:0xA4,AltRight:0xA5,MetaLeft:0x5B,MetaRight:0x5C,
 Semicolon:0xBA,Equal:0xBB,Comma:0xBC,Minus:0xBD,Period:0xBE,Slash:0xBF,Backquote:0xC0,BracketLeft:0xDB,Backslash:0xDC,BracketRight:0xDD,Quote:0xDE};
/* lấy mã phím theo VỊ TRÍ (e.code) trước: bộ gõ tiếng Việt (Unikey, EVKey, bàn phím ảo) hay trả keyCode 229 nên keyCode không tin được */
function vkOf(e){var m,cd=e.code||'';
 if(CODEVK[cd])return CODEVK[cd];
 if(m=/^Key([A-Z])$/.exec(cd))return m[1].charCodeAt(0);
 if(m=/^(?:Digit|Numpad)(\d)$/.exec(cd))return 0x30+ +m[1];
 if(m=/^F(\d+)$/.exec(cd))return 0x6F+ +m[1];
 var N={Space:0x20,Enter:0x0D,NumpadEnter:0x0D,Backspace:0x08,Tab:0x09,Escape:0x1B,CapsLock:0x14,ArrowLeft:0x25,ArrowUp:0x26,ArrowRight:0x27,ArrowDown:0x28,Delete:0x2E};
 if(N[cd])return N[cd];
 var kc=e.keyCode;return kc&&kc!==229?kc:-1}
function onKey(e){
 if(e.key==='Tab'||e.key==='Escape'){if(e.key==='Escape')box.blur();return} /* Tab/Esc để rời khung, không nhốt bàn phím trong demo */
 if(e.ctrlKey&&!/^Control/.test(e.code)||e.metaKey)return; /* để yên Ctrl+C, Ctrl+R… của trình duyệt */
 var vk=vkOf(e),k=keyMap[vk]||(vk>=0?keys[vk%keys.length]:keys[(e.key||'').charCodeAt(0)%keys.length|0]);
 var lab=NAMES[e.key]||(e.key&&e.key.length===1?e.key.toUpperCase():e.key==='Unidentified'||e.key==='Process'?'':e.key);
 if(e.key===' '||/^(Arrow|Backspace)/.test(e.key))e.preventDefault(); /* không cuộn trang khi gõ Space, mũi tên */
 e.stopPropagation(); /* phím tắt của trang (M, G, R…) không chạy khi đang gõ thử trong khung */
 if(!e.repeat)press(k,lab||k.lab);autoOff()}

/* ---------- toạ độ: khung nhìn cắt quanh bàn phím ---------- */
var VX=14,VY=150,VW=272,VH=154,W=0,H=0,sc=1,dpr=1;
function size(){var w=cv.clientWidth;if(!w)return;dpr=Math.min(devicePixelRatio||1,1.5);W=w;H=w*VH/VW;cv.style.height=H+'px';cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);sc=W/VW}
function toScene(ev){var r=cv.getBoundingClientRect();return[(ev.clientX-r.left)/sc+VX,(ev.clientY-r.top)/sc+VY]}
function keyAt(p){for(var i=0;i<keys.length;i++){var k=keys[i];if(p[0]>=k.x-.75&&p[0]<=k.x+k.w+.75&&p[1]>=k.y-1&&p[1]<=k.y+k.h+1.5)return k}return null}
function onCat(p){var h=headAt(catX,CAT_Y,facing);return Math.abs(p[0]-h[0])<24&&p[1]>h[1]-22&&p[1]<CAT_Y+4||Math.abs(p[0]-(catX-facing*-11))<26&&p[1]>CAT_Y-28&&p[1]<CAT_Y+3}
function onMouse(p){var r=mRect(KBS[S.kb]);return p[0]>r[0]+mdx-3&&p[0]<r[0]+r[2]+mdx+3&&p[1]>r[1]+mdy-3&&p[1]<r[1]+r[3]+mdy+3}

cv.addEventListener('pointermove',function(e){var p=toScene(e);
 lookX=cl((p[0]-catX)/12,-4,4);lookY=cl((p[1]-(CAT_Y-20))/12,-4,4);
 /* chỉ tính là "đang dùng chuột" khi chuột di thật (hơn 2 điểm ảnh) và không vừa gõ phím: gõ phím luôn được ưu tiên, tay run nhẹ không kéo mèo về chuột */
 if(pmx!==null)pacc+=Math.hypot(e.clientX-pmx,e.clientY-pmy);pmx=e.clientX;pmy=e.clientY;
 if(e.pointerType==='mouse'&&t-keyT<=1.5)pacc=0; /* vừa gõ phím: bỏ qua chuột */
 if(e.pointerType==='mouse'&&pacc>=3){pacc=0;mdx=cl((p[0]-MOUSE_X)*.12,-9,9);mdy=cl((p[1]-MOUSE_Y)*.08,-5,5);mouseT=t;lastIn=t}
 hoverOn=onCat(p);cv.style.cursor=keyAt(p)||onCat(p)||onMouse(p)?'pointer':'default';wake()});
var hoverOn=false;
cv.addEventListener('pointerleave',function(){hoverOn=false});
cv.addEventListener('pointerdown',function(e){var p=toScene(e),k=keyAt(p);box.focus({preventScroll:true});autoOff();
 if(k){k.__touch=e.pointerType!=='mouse';press(k);return}
 if(onCat(p)){happyT=1.3;lastIn=t;var h=headAt(catX,CAT_Y,facing);for(var i=0;i<2;i++)hearts.push({x:h[0]+(i?8:-6),y:h[1]-10,age:-i*.25,drift:(Math.random()-.5)*20});wake();return}
 lastIn=t;if(t-keyT>.4)mouseT=t;if(e.button===2)cR=1;else cL=1;wake()});
cv.addEventListener('contextmenu',function(e){e.preventDefault()});
box.addEventListener('keydown',onKey);
box.addEventListener('focus',function(){box.classList.add('on')});box.addEventListener('blur',function(){box.classList.remove('on')});

/* chọn mèo và bàn phím */
function chips(el,list,key){if(!el)return;el.innerHTML='';list.forEach(function(it,i){var b=document.createElement('button');b.type='button';b.className='kbc';b.setAttribute('aria-pressed',S[key]===i);
 if(key!=='ms'){var sw=key==='cat'?it.fur:it.body,sw2=key==='cat'?it.stripe:it.a1;b.innerHTML='<i style="background:linear-gradient(135deg,'+css(sw)+' 55%,'+css(sw2)+' 55%)"></i>'}
 var lb=document.createElement('span');lb.setAttribute('data-vi',it.vi);lb.setAttribute('data-en',it.en||it.vi);lb.textContent=T(it.vi,it.en||it.vi);b.appendChild(lb);b.title=lb.textContent;
 b.addEventListener('click',function(){S[key]=i;save();[].forEach.call(el.children,function(x,j){x.setAttribute('aria-pressed',j===i)});if(key==='cat')happyT=1;if(key==='ms'){tailK=0;pawK=0}lastIn=t;wake()});el.appendChild(b)})}
var wrap=box.parentElement;chips(wrap.querySelector('.kbcats'),CATS,'cat');chips(wrap.querySelector('.kbstyles'),KBS,'kb');chips(wrap.querySelector('.kbms'),MS,'ms');
/* đổi ngôn ngữ trang: đổi tên trên các nút chọn theo */
new MutationObserver(function(){[].forEach.call(wrap.querySelectorAll('.kbc span[data-vi]'),function(s){s.textContent=T(s.getAttribute('data-vi'),s.getAttribute('data-en'));s.parentNode.title=s.textContent})}).observe(R,{attributes:true,attributeFilter:['lang']});

/* tự gõ thử khi chưa ai đụng vào (tắt hiệu ứng thì thôi) */
var AUTO='MEO GO PHIM ',ai=0,aT=1.2,auto=true;
function autoOff(){auto=false}
function motionOff(){return R.getAttribute('data-motion')==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches}

/* ---------- vòng vẽ ---------- */
var raf=0,last=0,vis=false;
function wake(){if(!raf&&vis)raf=requestAnimationFrame(frame)}
function step(dt){
 t+=dt;
 if(auto&&!motionOff()&&document.activeElement!==box){aT-=dt;if(aT<=0){var ch=AUTO.charAt(ai%AUTO.length);ai++;aT=ch===' '?.9:.32;var vk=ch===' '?0x20:ch.charCodeAt(0);press(keyMap[vk],ch===' '?'Space':ch)}}
 var d=target-catX;walking=Math.abs(d)>.6;
 if(walking){catX+=Math.sign(d)*Math.min(Math.abs(d),dt*(90+Math.abs(d)*6));walk+=dt*4.5;
  if(Math.random()<dt/.06){var foot=world(catX,CAT_Y,facing,26,-1);fx.push({k:0,x:foot[0],y:foot[1],life:.45,age:0,vx:-Math.sign(d)*(14+Math.random()*16),vy:-6-Math.random()*10,size:3+Math.random()*2,col:C('D9DCE4')})}}
 var usingMouse=t-mouseT<.9&&t-keyT>.4&&!sleeping(),seat=KX+KW-2,mx=MOUSE_X+mdx;
 if(S.ms===0){ /* thò chân: chạy ra mép phải gần chuột, quay mặt về chuột */
  if(usingMouse&&tapT<=0){target=seat;if(!walking)facing=1}
  var pg=usingMouse&&!walking&&tapT<=0&&Math.abs(catX-seat)<1?1:0;
  pawK=pg>pawK?Math.min(1,pawK+dt*6):Math.max(0,pawK-dt*5);tailK=Math.max(0,tailK-dt*3)}
 else{ /* vươn đuôi: nằm yên, quay lưng về phía chuột và duỗi đuôi tới */
  if(usingMouse&&!walking&&tapT<=0)facing=mx<catX?1:-1;
  var tg=usingMouse?1:0;tailK=tg>tailK?Math.min(1,tailK+dt*5):Math.max(0,tailK-dt*3);pawK=Math.max(0,pawK-dt*5)}
 if(tapT>0)tapT-=dt;
 cL=Math.max(0,cL-dt*4);cR=Math.max(0,cR-dt*4);
 keys.forEach(function(k){if(k.glow>0)k.glow=Math.max(0,k.glow-dt*4)});
 if(happyT>0)happyT-=dt;if(moodT>0)moodT-=dt;
 hoverT=hoverOn&&!sleeping()?hoverT+dt:0;
 if(blinkT>0)blinkT-=dt;else{nextBlink-=dt;if(nextBlink<=0){blinkT=.13;nextBlink=2+Math.random()*3.5}}
 if(!usingMouse){lookX*=1-Math.min(1,dt*2);lookY*=1-Math.min(1,dt*2)}
 for(var i=fx.length-1;i>=0;i--){var e=fx[i];e.age+=dt;if(e.age>=e.life){fx.splice(i,1);continue}
  if(e.k===1){e.vy+=120*dt;e.vx*=1-dt*2}if(e.vx!==undefined){e.x+=e.vx*dt;e.y+=e.vy*dt}}
 for(i=pops.length-1;i>=0;i--){pops[i].age+=dt;if(pops[i].age>1.2)pops.splice(i,1)}
 for(i=hearts.length-1;i>=0;i--){hearts[i].age+=dt;if(hearts[i].age>1.4)hearts.splice(i,1)}
}
function draw(){
 c.setTransform(dpr*sc,0,0,dpr*sc,-VX*dpr*sc,-VY*dpr*sc);c.clearRect(VX,VY,VW,VH);
 var kb=KBS[S.kb],lk=CATS[S.cat],tt=t,f=face(),sl=sleeping();
 for(var i=0;i<4;i++)fillEll([0,0,0,14],46+i*6,278+i*1.5,236-i*12,18-i*3);
 paintKeyboard(kb,tt);
 c.save();c.translate(mdx,mdy);paintMouse(kb,cL,cR,tt);c.restore();
 var hop=walking?-Math.abs(Math.sin(walk*Math.PI*2))*2.5:0,breath=(.5+.5*Math.sin(tt*(sl?1.6:2.4)))*1.2,y=CAT_Y+hop;
 drawTail(lk,catX,y,facing,tt,tailK,MOUSE_X+mdx,MOUSE_Y-4+mdy);
 drawBody(lk,catX,y,facing,f,walking,walk,cl(tapT/.22,0,1),breath,lookX,lookY,tt,pawK,MOUSE_X+mdx,MOUSE_Y-5+mdy,Math.max(cL,cR));
 fx.forEach(function(e){var k=e.age/e.life,a=1-k;
  if(e.k===0){var r=e.size*(1+k*1.6);fillEll(A(e.col,200*a),e.x-r,e.y-r,2*r,2*r);drawEll(A(C('9EA3B0'),200*a),1.2,e.x-r,e.y-r,2*r,2*r)}
  else if(e.k===2){r=5+k*16;drawEll(A(e.col,230*a),2.5*a+.5,e.x-r,e.y-r*.7,2*r,1.4*r)}
  else star(A(e.col,255*a),e.x,e.y,e.size*(1-k*.4),e.size*.42*(1-k*.4),e.spin+e.age*4,4)});
 pops.forEach(function(p){var dur=1.2,fade=.35,a=cl((dur-p.age)/fade,0,1),pop=Math.min(1,p.age/.08),y=p.y-22*(1-Math.exp(-p.age*3.5))-10;
  c.font='700 10px "Segoe UI",system-ui,sans-serif';var tw=c.measureText(p.s).width,h=17,w=Math.max(h,tw+10),x=cl(p.x-w/2,VX+6,VX+VW-6-w);
  c.save();c.translate(x+w/2,y+h/2);var s=.7+.3*pop;c.scale(s,s);
  rr(-w/2,-h/2+3,w,h,4);fill([0,0,0,50*a]);rr(-w/2,-h/2+1.8,w,h,4);fill([0xC4,0xC8,0xD0,255*a]);
  rr(-w/2,-h/2,w,h,4);fill([0xFB,0xFB,0xFC,255*a]);stroke([0xA8,0xAD,0xB6,220*a],.9);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=css([0x2A,0x2B,0x33,255*a]);c.fillText(p.s,0,.5);c.restore()});
 hearts.forEach(function(h){if(h.age<0)return;var a=h.age<.2?h.age/.2:1-(h.age-.2)/1.2,x=h.x+h.drift*h.age+Math.sin(h.age*6)*3,y=h.y-h.age*34,s=13,col=[240,98,120,255*Math.max(0,a)];
  c.beginPath();c.moveTo(x,y+s*.35);c.bezierCurveTo(x-s*.9,y-s*.25,x-s*.45,y-s*.85,x,y-s*.35);c.bezierCurveTo(x+s*.45,y-s*.85,x+s*.9,y-s*.25,x,y+s*.35);fill(col);
  fillEll([255,255,255,col[3]*2/3|0],x-s*.42,y-s*.5,s*.22,s*.16)});
 if(sl)for(i=0;i<3;i++){var ph=(tt*.45+i/3)%1,al=Math.sin(ph*Math.PI),hd=headAt(catX,CAT_Y,facing);
  c.save();c.translate(hd[0]+12+ph*22,hd[1]-6-ph*36);c.scale(.6+ph*.7,.6+ph*.7);c.font='700 13px "Segoe UI",system-ui,sans-serif';c.textAlign='left';c.textBaseline='top';
  c.fillStyle=css(A(C('7C8CE6'),210*al));c.fillText('z',0,0);c.restore()}
}
/* không ai đụng vào hơn 3 giây (chỉ có mèo thở, chớp mắt, tự gõ) thì vẽ khoảng 30 khung/giây thay vì theo tần số màn hình */
function frame(ts){raf=0;if(!vis)return;
 var calm=t-lastIn>3&&!walking&&!fx.length&&!hearts.length&&document.activeElement!==box;
 if(calm&&last&&ts-last<30){raf=requestAnimationFrame(frame);return}
 var dt=last?Math.min(.05,(ts-last)/1000):.016;last=ts;step(dt);draw();raf=requestAnimationFrame(frame)}
size();addEventListener('resize',function(){size();if(!raf)draw()});
/* khung đổi rộng mà cửa sổ không đổi (font tải xong, thanh bên mở…) thì vẽ lại đúng cỡ */
try{new ResizeObserver(function(){if(Math.abs(cv.clientWidth-W)>.5){size();if(!raf)draw()}}).observe(cv)}catch(e){}
try{new IntersectionObserver(function(es){vis=es[0].isIntersecting;last=0;if(vis)wake()}).observe(cv)}catch(e){vis=true;wake()}
document.addEventListener('visibilitychange',function(){if(document.hidden){vis=false}else{var r=cv.getBoundingClientRect();vis=r.bottom>0&&r.top<innerHeight;last=0;wake()}});
draw();
})();
