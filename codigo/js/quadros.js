// Quadros de história: cenas desenhadas por código, cada uma mostrada na primeira vez que o fato acontece na campanha.
// O jogo avisa por window.aoMarco(nome) e para enquanto window.pausa for verdadeiro. O que já foi visto fica em V.s.quadros, dentro do jogo salvo. As formas são do jogo, sem grafismo de nenhum povo.
(() => {
const C={tinta:'#1f130b',mata:'#33200f',palha:'#fbf1d8',verm:'#c5301f',vinho:'#7c1b12',amar:'#f0b62e',azul:'#17559c',noite:'#0c2440',cipo:'#8a5a2a'};
let S=7;const rnd=()=>(S=(S*16807)%2147483647)/2147483647,sem=s=>S=s;
const f=n=>+n.toFixed(1),P=p=>p.map(q=>q.map(f).join(' ')).join('L');
const ln=(p,w,c,x='')=>`<path d="M${P(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="12" ${x}/>`;
const pg=(p,c,x='')=>`<path d="M${P(p)}Z" fill="${c}" ${x}/>`;
const zig=(x0,x1,y,per,a)=>{const p=[];let k=0;for(let x=x0;x<=x1+per/2;x+=per/2)p.push([x,y+(k++%2?a:-a)]);return p;};
const los=(x,y,w,h)=>[[x-w,y],[x,y-h],[x+w,y],[x,y+h]];
const ninho=(x,y,w,h,cs)=>cs.map((c,i)=>pg(los(x,y,w*(1-i/cs.length),h*(1-i/cs.length)),c)).join('');
let ID=0;const corte=(forma,dentro)=>{const i='qd'+(++ID);return `<clipPath id="${i}">${forma}</clipPath><g clip-path="url(#${i})">${dentro}</g>`;};
const svg=(w,h,b,t)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t}">${corte(`<path d="M0 0h${w}v${h}H0z"/>`,b)}</svg>`;
const canoa=(cx,cy,L,h,c,d)=>pg([[cx-L,cy-h*.9],[cx-L*.72,cy-h*.1],[cx+L*.72,cy-h*.1],[cx+L,cy-h*.9],[cx+L*.66,cy+h],[cx-L*.66,cy+h]],c)+ln(zig(cx-L*.62,cx+L*.6,cy+h*.45,h*.9,h*.2),h*.13,d);
// árvore é pena em pé: mata e pena falam a mesma língua
function arvore(x,y,h,w,c,l){let b=`<path d="M0 ${-h}H${2*w}V0H0Z" transform="translate(${-w} 0)" fill="${c}"/>`;const p=w*.62;for(let i=0;i<h/p+3;i++){b+=ln([[-w,-i*p-p*1.1],[0,-i*p],[w,-i*p-p*1.1]],w*(i%3?.055:.14),l);}
  const v=`M0 0C${-w*1.1} ${f(-h*.2)} ${-w*1.15} ${f(-h*.62)} 0 ${-h}C${w*1.15} ${f(-h*.62)} ${w*1.1} ${f(-h*.2)} 0 0Z`;
  return `<g transform="translate(${f(x)} ${f(y)})">${corte(`<path d="${v}"/>`,b)}<path d="M0 ${f(w*.6)}V${f(-h*.93)}" stroke="${l}" stroke-width="${f(w*.09)}"/></g>`;}
function gente(x,y,h,lado,c,l,inc=0,o={}){ // vulto sem rosto: corpo em bloco, cabeça lisa
  const w=h*.17,k=lado;const b=[[-w*.8,0],[-w,-h*.45],[-w*.72,-h*.74],[-w*.2,-h*.8],[w*.2,-h*.8],[w*.72,-h*.74],[w,-h*.45],[w*.8,0]];let r='';for(let i=1;i<9;i++)r+=ln([[-w*1.2,-h*.085*i-h*.05],[0,-h*.085*i+h*.02],[w*1.2,-h*.085*i-h*.05]],h*(i%3?.008:.022),l);
  return `<g transform="translate(${x} ${y}) skewX(${inc}) scale(${k} 1)">${corte(pg(b,c),pg(b,c)+r)}${o.extra||''}<path d="M0 ${f(-h*.99)}C${f(w*.52)} ${f(-h*.99)} ${f(w*.56)} ${f(-h*.8)} 0 ${f(-h*.775)}C${f(-w*.56)} ${f(-h*.8)} ${f(-w*.52)} ${f(-h*.99)} 0 ${f(-h*.99)}Z" fill="${c}" stroke="${o.halo||'none'}" stroke-width="${f(h*.012)}"/></g>`;}
const garca=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">`+pg([[0,0],[46,-22],[72,-6],[34,14]],c)+ln([[6,0],[-10,-34],[4,-62],[-6,-84]],7,c)+pg([[-3,-92],[-3,-80],[-44,-79]],c)+ln([[26,10],[26,64]],3.500,c)+ln([[38,8],[40,40],[52,48]],3.500,c)+'</g>';

function cheia(){const W=1200,A=675,na=330;sem(5);let b=`<path d="M0 0h1200v675H0z" fill="${C.noite}"/>`;
  b+=[150,122,94,66].map((r,i)=>`<circle cx="250" cy="150" r="${r}" fill="none" stroke="${i>1?C.palha:'#2a5a8c'}" stroke-width="${i>1?3:2}" stroke-dasharray="${i>1?'none':'14 8'}"/>`).join('')+`<circle cx="250" cy="150" r="46" fill="${C.palha}"/>`;
  for(let i=0;i<19;i++)b+=arvore(-10+i*68,na+14,120+rnd()*130,26+rnd()*9,'#081a30','#1c4672');
  b+=`<path d="M0 ${na}h1200v400H0z" fill="#0a1c33"/>`;
  for(let i=0;i<13;i++)b+=ln(zig(-20,1240,na+10+i*28,44+i*5,4+i*.6),i%4===0?5:1.800,i%4===0?C.azul:'#1f4a78');
  // o que passa por baixo
  const cx=x=>x,cy=x=>520+Math.sin(x/168+.6)*62,pt=[];for(let x=-60;x<=1260;x+=20)pt.push([x,cy(x)]);const cob=(w,c)=>`<path d="M${P(pt)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  b+=cob(132,'#0a1c33')+cob(118,C.verm)+cob(106,C.tinta);for(let x=-40;x<1260;x+=58){const an=Math.atan2(Math.cos(x/168+.6)*62/168,1)*180/Math.PI;b+=`<g transform="translate(${x} ${f(cy(x))}) rotate(${f(an)})">${ninho(0,0,29,46,[C.verm,C.tinta,C.amar,C.tinta])}${pg([[-9,-53],[9,-53],[0,-42]],C.palha)}${pg([[-9,53],[9,53],[0,42]],C.palha)}</g>`;}
  // casa
  const T=C.tinta;for(const x of[640,730,850,940]){b+=ln([[x,270],[x,675]],15,T)+ln([[x-5,270],[x-5,675]],2,'#2a6fb8');}
  b+=pg([[600,286],[985,286],[985,304],[600,304]],T)+pg([[628,150],[958,150],[958,290],[628,290]],T);for(let i=0;i<16;i++)b+=ln([[638+i*21,154],[638+i*21,286]],2,C.cipo);
  b+=pg([[752,166],[846,166],[846,288],[752,288]],C.amar)+[0,1,2].map(i=>pg([[760+i*7,174+i*8],[838-i*7,174+i*8],[838-i*7,288],[760+i*7,288]],i%2?C.amar:'#d98a1f')).join('');
  b+=pg([[570,168],[660,52],[925,52],[1016,168]],T);for(let i=0;i<34;i++){const u=i/33;b+=ln([[664+u*258,56],[576+u*434,166+(i%3)*9]],3.500,i%4?C.cipo:C.palha);}
  b+=ln([[655,52],[930,52]],9,C.palha);
  b+=gente(800,290,116,1,T,C.verm,0);
  b+=pg([[742,na+2],[858,na+2],[880,na+70],[724,na+70]],C.amar,'opacity=".2"');for(let i=0;i<5;i++)b+=ln(zig(746-i*7,852+i*7,na+10+i*13,24,3),4,C.amar);
  b+=ln([[640,316],[618,328],[590,331],[540,320]],3,C.palha)+canoa(430,na+2,112,16,T,C.palha)+ln(zig(300,560,na+24,30,4),4,C.palha);
  return svg(W,A,b,'De noite, casa de palafita na cheia. Um vulto sem rosto na porta acesa. Por baixo da casa passa um corpo enorme coberto de losangos');}

function travessia(){const W=1200,A=675,na=470;sem(23);let b=`<path d="M0 0h1200v675H0z" fill="${C.verm}"/>`;
  for(let i=0;i<20;i++)b+=arvore(-20+i*66,na+10,250+rnd()*190,34+rnd()*10,C.vinho,'#a32618');
  b+=`<path d="M0 ${na}h1200v220H0z" fill="${C.tinta}"/>`;for(let i=0;i<9;i++)b+=ln(zig(-20,1260,na+16+i*24,50+i*9,5+i),i%3===0?6:2,i%3===0?C.verm:C.cipo);
  // lampião na proa
  const lx=262,ly=330;b+=[190,150,110,72].map((r,i)=>pg(los(lx,ly,r,r),['#a32618',C.verm,'#dd6a22',C.amar][i])).join('')+[190,150,110].map(r=>ln([...los(lx,ly,r,r),los(lx,ly,r,r)[0],los(lx,ly,r,r)[1]],2.500,C.amar)).join('');
  b+=`<path d="M0 ${na}h1200v220H0z" fill="${C.tinta}"/>`;for(let i=0;i<9;i++)b+=ln(zig(-20,1260,na+16+i*24,50+i*9,5+i),i%3===0?6:2,i%3===0?C.verm:C.cipo);
  for(let i=0;i<7;i++)b+=ln(zig(lx-90+i*9,lx+70-i*9,na+34+i*22,40,6),7-i*.6,C.amar);
  // gente
  b+=gente(910,na-22,290,-1,C.tinta,C.palha,8,{halo:C.palha});
  b+=ln([[884,252],[812,296],[776,322]],22,C.tinta)+ln([[900,262],[842,318],[748,368]],24,C.tinta)+ln([[806,224],[694,566]],11,C.palha)+pg([[704,520],[722,528],[700,612],[676,606]],C.palha);
  b+=gente(388,na-14,190,1,C.tinta,C.amar,-14,{halo:C.palha});
  const r=[[436,na-10],[446,na-62],[500,na-80],[610,na-66],[672,na-38],[690,na-10]];let m='';for(let j=0;j<4;j++)for(let i=0;i<12;i++)m+=ninho(430+i*26+(j%2)*13,na-84+j*24,12,22,[C.verm,C.palha,C.tinta]);
  b+=corte(pg(r,C.palha),pg(r,C.palha)+m)+ln([...r],4,C.tinta)+`<ellipse cx="462" cy="${na-74}" rx="27" ry="19" transform="rotate(-20 462 ${na-74})" fill="${C.tinta}" stroke="${C.palha}" stroke-width="3.500"/>`+ln([[418,na-128],[452,na-104],[508,na-72]],15,C.tinta)+ln([[418,na-137],[454,na-113],[512,na-80]],2.500,C.palha);
  b+=ln([[lx,ly+30],[lx,na-10]],7,C.tinta)+ninho(lx,ly,30,44,[C.tinta,C.palha,C.amar]);
  b+=pg([[150,na-52],[232,na-12],[1000,na-12],[1086,na-56],[1010,na+46],[240,na+46]],C.tinta)+ln([[150,na-52],[232,na-12],[1000,na-12],[1086,na-56]],6,C.palha);for(let i=0;i<14;i++)b+=ninho(266+i*56,na+17,22,15,[C.verm,C.tinta,C.amar]);
  let ch='';for(let i=0;i<120;i++){const x=rnd()*1500-60,y=rnd()*660-40,l=50+rnd()*90;ch+=`M${f(x)} ${f(y)}l${f(-l*.36)} ${f(l)}`;}b+=`<path d="${ch}" stroke="${C.palha}" stroke-width="2.200" opacity=".75"/>`;
  return svg(W,A,b,'Travessia na chuva: um vulto rema de pé, outro se curva sobre alguém deitado sob um pano. Um lampião aceso na proa');}

const chaoCeu=(c,W=1200,A=675)=>`<path d="M0 0h${W}v${A}H0z" fill="${c}"/>`;
function chegada(){ // chegada ao porto, de manhã
  const W=1200,A=675,na=430;sem(31);let b=chaoCeu(C.amar);
  for(let i=0;i<9;i++)b+=ln([[330,na],[330+Math.cos(Math.PI*(1+i/8))*900,na+Math.sin(Math.PI*(1+i/8))*900]],i%2?26:10,'#dd8a22');
  b+=[210,170,130,92].map((r,i)=>`<circle cx="330" cy="${na}" r="${r}" fill="${[C.verm,C.palha,C.verm,C.palha][i]}"/>`).join('');
  for(let i=0;i<11;i++)b+=arvore(610+i*62,na-60+(i%2)*14,170+rnd()*120,30+rnd()*8,i%2?C.vinho:C.tinta,i%2?'#c5301f':C.cipo);
  b+=pg([[560,na-62],[1240,na-84],[1240,na+20],[700,na+20]],C.tinta);
  b+=`<path d="M0 ${na}h1200v260H0z" fill="${C.azul}"/>`;for(let i=0;i<10;i++)b+=ln(zig(-30,1260,na+14+i*25,46+i*9,5+i),i%3===0?7:2.500,[C.noite,C.palha,'#2a6fb8'][i%3]);
  for(let i=0;i<8;i++)b+=ln(zig(330-150+i*14,330+120-i*14,na+16+i*24,40,7),9-i*.7,C.amar);
  for(const x of[640,760,880,1000,1120])b+=ln([[x,na-50],[x,A]],14,C.tinta);
  b+=pg([[600,na-64],[1240,na-64],[1240,na-44],[600,na-44]],C.tinta)+ln([[600,na-66],[1240,na-66]],5,C.palha);
  const g=[[668,150,C.verm],[728,172,C.palha],[786,110,C.amar],[850,164,C.verm],[912,176,C.palha],[1064,160,C.amar]];g.forEach(([x,h,c],i)=>b+=gente(x,na-64,h,i%2?1:-1,C.tinta,c,0,{halo:C.palha}));
  b+=pg([[962,na-64],[962,na-112],[1022,na-112],[1022,na-64]],C.palha)+corte(pg([[966,na-68],[966,na-108],[1018,na-108],[1018,na-68]],C.tinta),[0,1,2,3].map(j=>[0,1,2].map(i=>ninho(974+i*18,na-106+j*14,9,7,[C.verm,C.tinta])).join('')).join(''));
  b+=gente(350,na+36,210,1,C.tinta,C.amar,-3,{halo:C.palha})+ln([[366,na-112],[412,na-150],[432,na-218]],17,C.palha)+ln([[366,na-112],[412,na-150],[432,na-216]],12,C.tinta)+canoa(330,na+52,190,24,C.tinta,C.amar)+ln([[430,na+30],[520,na+8],[600,na-40]],4,C.palha);
  b+=ln([[300,na-120],[250,na+120]],8,C.tinta)+pg([[244,na+96],[260,na+100],[244,na+160],[224,na+152]],C.tinta);
  return svg(W,A,b,'De manhã, uma canoa chega ao porto. Seis vultos esperam no trapiche e o piloto ergue o braço');}

function seca(){ // a seca
  const W=1200,A=675;sem(41);let b=chaoCeu(C.palha);
  b+=[120,92,64].map((r,i)=>`<circle cx="930" cy="150" r="${r}" fill="${[C.amar,C.palha,C.verm][i]}"/>`).join('');for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?160:190;b+=ln([[930+Math.cos(a)*134,150+Math.sin(a)*134],[930+Math.cos(a)*r,150+Math.sin(a)*r]],i%2?4:9,C.verm);}
  for(let i=0;i<20;i++)b+=arvore(-10+i*64,318,60+rnd()*70,20+rnd()*6,C.cipo,'#c49a5c');
  b+=pg([[0,300],[1200,300],[1200,360],[0,360]],C.tinta)+`<path d="M0 330h1200v400H0z" fill="#d79a55"/>`;
  // chão rachado: losangos que crescem na direção de quem vê
  for(let r=0;r<9;r++){const y=338+r*r*3.600+r*12,w=26+r*13,h=6+r*4.200;for(let x=-w+(r%2)*w;x<W+w;x+=w*2)b+=pg(los(x,y,w-2,h),r%3===1?'#c07c3a':'#e3b277')+(r>2?ln([...los(x,y,w*.5,h*.5),los(x,y,w*.5,h*.5)[0]],1+r*.35,C.cipo):'');}
  // o fio de água que sobrou
  const f1=[[520,330],[560,330],[500,372],[620,430],[420,520],[560,675],[250,675],[270,520],[500,430],[440,372]];b+=corte(pg(f1,C.azul),pg(f1,C.azul)+Array.from({length:14},(_,i)=>ln(zig(180,720,344+i*26,30+i*3,4+i*.5),i%3?2.500:6,i%3===1?C.palha:C.noite)).join(''))+ln([[520,330],[440,372],[500,430],[270,520],[250,675]],4,C.tinta)+ln([[560,330],[500,372],[620,430],[420,520],[560,675]],4,C.tinta);
  // canoa puxada no seco
  b+=ln([[520,508],[650,520],[742,538]],6,C.tinta)+ln([[486,452],[620,486],[742,532]],6,C.tinta);
  b+=`<g transform="rotate(5 910 560)">${pg([[720,520],[770,556],[1060,556],[1112,512],[1050,622],[790,622]],C.tinta)}${ln([[720,520],[770,556],[1060,556],[1112,512]],6,C.palha)}${Array.from({length:7},(_,i)=>ninho(812+i*37,590,16,17,[C.verm,C.tinta,C.amar])).join('')}</g>`;
  b+=gente(560,600,230,1,C.tinta,C.verm,20,{halo:C.palha})+ln([[474,430],[520,470],[566,476]],18,C.tinta)+gente(690,640,240,1,C.tinta,C.amar,22,{halo:C.palha})+ln([[600,466],[650,506],[706,524]],19,C.tinta);
  b+=garca(130,470,1.05,C.tinta);
  return svg(W,A,b,'Na seca, sob sol forte, dois vultos inclinados puxam a canoa pelo leito rachado. Do rio sobrou um fio de água');}

function festa(){ // a festa
  const W=1200,A=675,na=500;sem(53);let b=chaoCeu(C.vinho);
  for(let i=0;i<8;i++)b+=ln(zig(-20,1240,20+i*34,80,13),i%2?2:6,'#651409');
  for(let i=0;i<20;i++)b+=arvore(-14+i*65,na-70,190+rnd()*120,34+rnd()*8,C.tinta,'#5d1a0e');
  // fogueira ao centro
  const cx=600,fy=na-70;b+=[300,240,182,126].map((r,i)=>pg(los(cx,fy-60,r,r*.92),['#8f2114','#a82a18',C.verm,'#dd6a22'][i])).join('');
  b+=pg([[cx-70,fy+20],[cx-84,fy-60],[cx-46,fy-20],[cx-34,fy-130],[cx,fy-50],[cx+22,fy-170],[cx+44,fy-40],[cx+78,fy-90],[cx+70,fy+20]],C.amar)+pg([[cx-34,fy+20],[cx-36,fy-34],[cx-8,fy+0],[cx+10,fy-80],[cx+26,fy-6],[cx+40,fy-30],[cx+36,fy+20]],C.palha);
  b+=ln([[cx-90,fy+30],[cx+90,fy+6]],16,C.tinta)+ln([[cx-90,fy+6],[cx+90,fy+30]],16,C.tinta);
  // cordão de bandeiras
  for(const [x0,x1,y] of[[-20,620,60],[580,1220,60]]){const pt=[];for(let i=0;i<=16;i++){const u=i/16;pt.push([x0+(x1-x0)*u,y+Math.sin(Math.PI*u)*74]);}b+=ln(pt,3,C.palha);pt.slice(1,16).forEach(([x,Y],i)=>b+=pg([[x-14,Y],[x+14,Y],[x+14,Y+34],[x,Y+22],[x-14,Y+34]],[C.amar,C.palha,'#2a6fb8',C.verm][i%4]));}
  // chão e roda
  b+=pg([[0,na-60],[1200,na-60],[1200,A],[0,A]],C.tinta);for(let j=0;j<7;j++)for(let i=0;i<22;i++)b+=ninho(-10+i*58+(j%2)*29,na-26+j*30,25,13,[j%3?'#3b1c10':C.vinho,C.tinta]);
  const R=[[150,250,-1,C.amar,8],[285,275,1,C.verm,-6],[425,290,-1,C.palha,5],[775,290,1,C.palha,-5],[915,275,-1,C.verm,6],[1050,250,1,C.amar,-8]],y=na+92;
  const m=R.map(([x,h])=>[x,y-h*.62]);b+=ln([[40,y-120],...m.slice(0,3),[520,y-150]],17,C.tinta)+ln([[680,y-150],...m.slice(3),[1160,y-120]],17,C.tinta);
  b+=ln([[40,y-129],...m.slice(0,3).map(([x,Y])=>[x,Y-9]),[520,y-159]],2.500,C.amar)+ln([[680,y-159],...m.slice(3).map(([x,Y])=>[x,Y-9]),[1160,y-129]],2.500,C.amar);
  R.forEach(([x,h,k,c,inc])=>b+=gente(x,y,h,k,C.tinta,c,inc,{halo:C.amar}));
  b+=gente(600,na+150,250,1,C.tinta,C.verm,0,{halo:C.palha})+`<ellipse cx="600" cy="${na+28}" rx="62" ry="20" fill="${C.palha}" stroke="${C.tinta}" stroke-width="5"/>`+pg([[538,na+30],[662,na+30],[640,na+104],[560,na+104]],C.verm)+ln(zig(552,646,na+66,24,9),6,C.palha)+ln([[538,na+30],[560,na+104]],4,C.tinta)+ln([[662,na+30],[640,na+104]],4,C.tinta)+ln([[566,na-34],[528,na-12],[572,na+24]],15,C.tinta)+ln([[634,na-34],[672,na-12],[628,na+24]],15,C.tinta);
  return svg(W,A,b,'Noite de festa: vultos de mãos dadas em volta da fogueira e alguém no tambor, sob cordões de bandeiras');}

function tarrafa(){ // a tarrafa
  const W=1200,A=675,na=360;sem(67);let b=chaoCeu('#2a6fb8');
  for(let i=0;i<7;i++)b+=ln(zig(-20,1240,26+i*46,130,15),i%2?3:10,C.azul);
  for(let i=0;i<20;i++)b+=arvore(-10+i*66,na+8,70+rnd()*110,26+rnd()*8,C.noite,C.azul);
  b+=`<path d="M0 ${na}h1200v330H0z" fill="${C.noite}"/>`;for(let i=0;i<12;i++)b+=ln(zig(-30,1260,na+12+i*27,44+i*8,5+i),i%3===0?6:2,i%3===0?C.azul:'#2a5a8c');
  // cardume embaixo, feito de losangos
  for(let i=0;i<17;i++){const x=560+(i%6)*104+rnd()*24+(i/6|0)*30,y=520+(i/6|0)*52+rnd()*10,k=.8+rnd()*.35;b+=`<g transform="translate(${f(x)} ${f(y)}) scale(${f(k*10)/10})">${pg([[-34,0],[-6,-15],[26,0],[-6,15]],i%4?C.palha:C.amar)}${pg([[22,0],[42,-13],[42,13]],i%4?C.palha:C.amar)}${ninho(-6,0,15,9,[C.noite,C.verm])}</g>`;}
  // a rede aberta no ar
  const cx=800,cy=214,RX=250,RY=130,q=(a,r)=>[cx+Math.cos(a)*RX*r,cy+Math.sin(a)*RY*r];const n=28;let rede='';
  for(let j=1;j<=8;j++)for(let i=0;i<n;i++){const a=(i+(j%2)*.5)*2*Math.PI/n,d=Math.PI/n;rede+=ln([q(a-d,j/8),q(a,(j-1)/8),q(a+d,j/8)],j===8?3:2,C.palha);}
  b+=`<ellipse cx="${cx}" cy="${cy}" rx="${RX}" ry="${RY}" fill="${C.noite}" opacity=".35"/>`+rede;for(let i=0;i<n;i++){const [x,y]=q((i+.5)*2*Math.PI/n,1.02);b+=pg(los(x,y,7,11),C.amar);}
  b+=ln([[352,186],[470,150],[620,196],[cx,cy]],4,C.palha);
  // pescador
  b+=gente(262,na+44,300,1,C.tinta,C.verm,-9,{halo:C.palha})+ln([[272,na-172],[330,na-196],[376,na-226]],21,C.tinta)+ln([[288,na-160],[346,na-164],[404,na-190]],21,C.tinta)+ln([[274,na-184],[330,na-208],[374,na-238]],3,C.palha);
  b+=pg([[60,na+6],[130,na+38],[420,na+38],[500,na+2],[430,na+88],[134,na+88]],C.tinta)+ln([[60,na+6],[130,na+38],[420,na+38],[500,na+2]],6,C.palha);for(let i=0;i<6;i++)b+=ninho(172+i*46,na+63,18,15,[C.verm,C.tinta,C.amar]);
  return svg(W,A,b,'Um vulto de pé na canoa lança a tarrafa, que se abre no ar. Embaixo da água passa um cardume de losangos');}

const QUADROS = {
  chegada: { desenho: chegada, n: 'Chegada', t: 'Quem espera na beira conhece o barco pelo barulho, antes de ver.' },
  travessia: { desenho: travessia, n: 'Travessia', t: 'Faltavam três curvas até o posto. A chuva chegou antes.' },
  tarrafa: { desenho: tarrafa, n: 'Tarrafa', t: 'A tarrafa abre inteira ou não abre. O rio não dá meia chance.' },
  festa: { desenho: festa, n: 'Festa', t: 'Teve barco de três comunidades. O tambor só parou com o dia.' },
  seca: { desenho: seca, n: 'Seca', t: 'Onde era rio, agora se anda. A canoa vai no braço.' },
  cheia: { desenho: cheia, n: 'Cheia', t: 'Na cheia ninguém dorme de uma vez. Fica sempre um acordado, escutando a água.' },
};
const ESTILO = `#quadro{position:fixed;inset:0;z-index:8;display:grid;grid-template-rows:minmax(0,1fr) auto;background:var(--tinta);color:var(--papel);animation:q-abre .6s}
#quadro .cena{overflow:hidden;display:grid;place-items:center;padding:max(12px,env(safe-area-inset-top)) 12px 0}#quadro .cena svg{display:block;overflow:hidden;width:100%;height:100%}
#quadro .fala{padding:0 24px max(20px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px 32px}#quadro .fala::before{content:"";flex:0 0 100%;height:20px;margin-top:12px;background:var(--faixa) center/24px 20px repeat-x}
#quadro p{margin:0;max-width:25em;font:600 clamp(18px,2.2vw,26px)/1.3 var(--letra);text-wrap:balance;animation:q-abre 1.2s .5s both}
#quadro button{font:700 18px/1 var(--letra);padding:6px 26px 0;min-height:48px;min-width:9.5em;border:3px solid var(--papel);background:var(--tinta);color:var(--papel)}#quadro button:hover{background:var(--azul)}
@keyframes q-abre{from{opacity:0}}
@media(max-height:480px) and (min-width:481px){#quadro p{max-width:calc(100vw - 260px)}}
@media(max-height:480px){#quadro .fala{padding-bottom:10px}#quadro .fala::before{height:10px;margin-top:6px;background-size:12px 10px}#quadro .fala{gap:8px 24px}#quadro button{min-height:44px}}
@media(max-aspect-ratio:3/4){#quadro{grid-template-rows:minmax(0,1.9fr) minmax(210px,1fr)}#quadro .cena{padding:0;place-items:center start}#quadro .cena svg{width:auto;height:100%;aspect-ratio:16/9;max-width:none;animation:q-passa 16s 1s ease-in-out infinite alternate both}#quadro .fala{align-content:start;padding-top:0}#quadro p{flex:0 0 100%;text-align:center;font-size:21px}}
@keyframes q-passa{from{transform:none}to{transform:translateX(calc(100vw - 100%))}}
@media(max-aspect-ratio:3/4) and (prefers-reduced-motion:reduce){#quadro .cena svg{width:100%;height:auto}}`;
const INTERVALO = 45e3, LEITURA = 3500; // entre dois quadros; depois da leitura, "Pular" vira "Continuar"

document.head.insertAdjacentHTML('beforeend', `<style>${ESTILO}</style>`);
const fila = []; let caixa = null, dono = null, livreEm = 0, volta = null, nasceu = 0, relogio = 0;
const campanha = () => window.jogo?.vida.modo === 'vida' ? window.jogo.vida : null;

function mostrar(k) {
  if (caixa) return; const q = QUADROS[k]; window.pausa = true; window.jogo?.tec.clear(); volta = document.activeElement; nasceu = performance.now();
  caixa = document.createElement('div'); caixa.id = 'quadro'; caixa.dataset.quadro = k; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-labelledby', 'quadro-fala');
  caixa.innerHTML = `<div class="cena">${q.desenho()}</div><div class="fala"><p id="quadro-fala">${q.t}</p><button>Pular</button></div>`; document.body.append(caixa);
  const b = caixa.querySelector('button'); b.onclick = fechar; b.focus({ preventScroll: true }); relogio = setTimeout(() => b.textContent = 'Continuar', LEITURA);
}
function fechar() {
  if (!caixa) return; clearTimeout(relogio); caixa.remove(); caixa = null; window.pausa = false; livreEm = performance.now() + INTERVALO;
  (volta?.isConnected && volta !== document.body ? volta : document.getElementById('tela')).focus({ preventScroll: true });
}
// com o quadro aberto nenhuma tecla chega ao barco, e tecla que já vinha apertada não fecha o quadro
addEventListener('keydown', e => {
  if (!caixa || e.ctrlKey || e.metaKey || e.altKey) return; e.stopImmediatePropagation(); const fecha = ['Escape', 'Enter', 'NumpadEnter', 'Space'].includes(e.code); if (fecha || e.code === 'Tab') e.preventDefault();
  if (fecha && !e.repeat && performance.now() - nasceu > 400) fechar();
}, true);

// o jogo chama a cada vez que o fato acontece; aqui só a primeira entra na fila
window.aoMarco = k => {
  const v = campanha(); if (!v || !QUADROS[k]) return; if (dono !== v.V) { dono = v.V; fila.length = 0; }
  if (!(v.V.s.quadros ||= []).includes(k) && !fila.includes(k)) fila.push(k);
};
// espera o barco terminar de encostar, a noite passar e o menu fechar; dois quadros nunca vêm colados
setInterval(() => {
  if (caixa || !fila.length || performance.now() < livreEm) return; const v = campanha(); if (!v || v.V !== dono) { fila.length = 0; return; }
  if (v.amarra && v.amarra.t < 1 || document.querySelector('#menu.aberto,#noite.foi,#abertura:not(.foi),#reparo,#almanaque,#livro')) return;
  const k = fila.shift(); v.V.s.quadros.push(k); v.salvar(); mostrar(k);
}, 250);

// no menu de testes, para rever sem esperar o ano do rio passar; não conta como visto
const testes = document.querySelector('#f-testes .dentro');
testes.insertAdjacentHTML('beforeend', `<h2>Quadros de história</h2><div class="fila" id="ver-quadros">${Object.keys(QUADROS).map(k => `<button data-q="${k}">${QUADROS[k].n}</button>`).join('')}</div>`);
testes.querySelector('#ver-quadros').onclick = e => { const k = e.target.dataset.q; if (k) mostrar(k); };
})();
