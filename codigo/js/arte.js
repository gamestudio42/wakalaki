// Capa do jogo: logo e entrada desenhados em SVG por código. Roda antes do three.js, então aparece já no carregamento.
// Formas próprias do WAKALAKI (banzeiro, rebojo, trançado, pena); não copiam grafismo de nenhum povo.
(() => {
const C={tinta:'#1f130b',mata:'#33200f',palha:'#fbf1d8',verm:'#c5301f',vinho:'#7c1b12',amar:'#f0b62e',azul:'#17559c',noite:'#0c2440',cipo:'#8a5a2a'};
let S=7;const rnd=()=>(S=(S*16807)%2147483647)/2147483647,sem=s=>S=s;
const f=n=>+n.toFixed(1),P=p=>p.map(q=>q.map(f).join(' ')).join('L');
const ln=(p,w,c,x='')=>`<path d="M${P(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="12" ${x}/>`;
const pg=(p,c,x='')=>`<path d="M${P(p)}Z" fill="${c}" ${x}/>`;
const zig=(x0,x1,y,per,a)=>{const p=[];let k=0;for(let x=x0;x<=x1+per/2;x+=per/2)p.push([x,y+(k++%2?a:-a)]);return p;};
const los=(x,y,w,h)=>[[x-w,y],[x,y-h],[x+w,y],[x,y+h]];
const ninho=(x,y,w,h,cs)=>cs.map((c,i)=>pg(los(x,y,w*(1-i/cs.length),h*(1-i/cs.length)),c)).join('');
const svg=(w,h,b,t,x='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t}" ${x}>${b}</svg>`;
const SL=[314.2,'M0.6 0 15.8 -35.2H16.2L31.5 0H23.7L14 -24.7L18.8 -28.1L7.1 0ZM11 -12.2H21.2L23.5 -6.6H8.9ZM62.2 0.4 50.2 -20.1H57.8L64.7 -6.2L60.7 -6.3L66.7 -20.1H73.8L62.4 0.4ZM79 -20.1H85.4V0H79ZM78.8 -27.2Q78.8 -28.7 80 -29.6Q81.1 -30.5 82.4 -30.5Q83.7 -30.5 84.8 -29.6Q85.8 -28.7 85.8 -27.2Q85.8 -25.8 84.8 -24.9Q83.7 -24 82.4 -24Q81.1 -24 80 -24.9Q78.8 -25.8 78.8 -27.2ZM101.6 0.6Q98.8 0.6 96.6 -0.8Q94.4 -2.1 93.1 -4.6Q91.9 -7 91.9 -10.4Q91.9 -13.8 93.2 -16.2Q94.6 -18.6 97 -19.9Q99.4 -21.1 102.4 -21.1Q104.4 -21.1 106.1 -20.5Q107.9 -19.9 109.1 -18.7V-16.7V-36.3H115.5V0H109.1V-3.9L109.6 -2.5Q108 -1.2 106.1 -0.3Q104.1 0.6 101.6 0.6ZM103.7 -4.9Q105 -4.9 106 -5.2Q107 -5.6 107.8 -6.2Q108.5 -6.9 109.1 -7.9V-12.8Q108.7 -13.8 107.9 -14.6Q107.2 -15.3 106.1 -15.7Q105 -16.1 103.7 -16.1Q102.3 -16.1 101.1 -15.3Q99.9 -14.6 99.1 -13.4Q98.4 -12.1 98.4 -10.5Q98.4 -8.9 99.1 -7.6Q99.9 -6.3 101.1 -5.6Q102.3 -4.9 103.7 -4.9ZM132 0.6Q129.2 0.6 126.9 -0.6Q124.6 -1.7 123.3 -4Q121.9 -6.4 121.9 -10Q121.9 -13.4 123.3 -15.9Q124.7 -18.4 127 -19.8Q129.2 -21.1 131.7 -21.1Q134.7 -21.1 136.3 -20.1Q137.8 -19.1 138.8 -17.9L138.6 -17.2L139.1 -20.1H145.1V0H138.7V-4.4L139.2 -3Q139.1 -3 138.6 -2.5Q138.2 -1.9 137.3 -1.2Q136.4 -0.5 135.1 0Q133.8 0.6 132 0.6ZM133.8 -4.7Q135 -4.7 135.9 -5Q136.8 -5.4 137.5 -6Q138.2 -6.7 138.7 -7.7V-12.7Q138.3 -13.7 137.6 -14.4Q136.8 -15.1 135.8 -15.5Q134.8 -15.9 133.6 -15.9Q132.2 -15.9 131 -15.2Q129.9 -14.4 129.2 -13.2Q128.5 -12 128.5 -10.3Q128.5 -8.7 129.2 -7.5Q129.9 -6.2 131.2 -5.4Q132.4 -4.7 133.8 -4.7ZM179.4 0.6Q175.7 0.6 173.1 -0.8Q170.6 -2.2 169.2 -4.6Q167.9 -7.1 167.9 -10.3Q167.9 -13.3 169.5 -15.7Q171 -18.2 173.6 -19.6Q176.3 -21.1 179.5 -21.1Q183.8 -21.1 186.6 -18.6Q189.4 -16.1 190.2 -11.3L174.6 -6.3L173.1 -9.8L184.5 -13.7L183.1 -13.1Q182.8 -14.3 181.8 -15.2Q180.9 -16.1 179 -16.1Q177.6 -16.1 176.5 -15.4Q175.4 -14.7 174.8 -13.5Q174.2 -12.3 174.2 -10.6Q174.2 -8.7 174.9 -7.5Q175.6 -6.2 176.8 -5.6Q178 -4.9 179.5 -4.9Q180.5 -4.9 181.5 -5.3Q182.5 -5.7 183.5 -6.3L186.3 -1.5Q184.7 -0.6 182.9 0Q181 0.6 179.4 0.6ZM186.3 -29.7 179.4 -23.5H175.5L179.1 -29.7ZM211 -10.3Q211 -13.4 212.5 -15.8Q213.9 -18.3 216.6 -19.7Q219.2 -21.1 222.6 -21.1Q226 -21.1 228.6 -19.7Q231.1 -18.3 232.5 -15.8Q233.8 -13.4 233.8 -10.3Q233.8 -7.2 232.5 -4.8Q231.1 -2.3 228.6 -0.9Q226 0.6 222.5 0.6Q219.2 0.6 216.6 -0.7Q214 -2 212.5 -4.5Q211 -6.9 211 -10.3ZM217.5 -10.3Q217.5 -8.7 218.2 -7.4Q218.8 -6.2 219.9 -5.4Q221 -4.7 222.4 -4.7Q223.9 -4.7 225 -5.4Q226.1 -6.2 226.7 -7.4Q227.3 -8.7 227.3 -10.3Q227.3 -11.9 226.7 -13.1Q226.1 -14.4 225 -15.1Q223.9 -15.8 222.4 -15.8Q221 -15.8 219.9 -15.1Q218.8 -14.4 218.2 -13.1Q217.5 -11.9 217.5 -10.3ZM262.4 -20.1 263 -14.6 262.8 -15.4Q263.7 -17.2 265.2 -18.5Q266.8 -19.7 268.2 -20.4Q269.7 -21.1 270.5 -21.1L270.2 -14.7Q267.9 -14.9 266.3 -13.9Q264.7 -12.9 263.9 -11.3Q263 -9.6 263 -7.9V0H256.6V-20.1ZM276.8 -20.1H283.3V0H276.8ZM276.7 -27.2Q276.7 -28.7 277.8 -29.6Q278.9 -30.5 280.2 -30.5Q281.5 -30.5 282.6 -29.6Q283.7 -28.7 283.7 -27.2Q283.7 -25.8 282.6 -24.9Q281.5 -24 280.2 -24Q278.9 -24 277.8 -24.9Q276.7 -25.8 276.7 -27.2ZM289.7 -10.3Q289.7 -13.4 291.2 -15.8Q292.6 -18.3 295.2 -19.7Q297.8 -21.1 301.3 -21.1Q304.7 -21.1 307.2 -19.7Q309.8 -18.3 311.1 -15.8Q312.5 -13.4 312.5 -10.3Q312.5 -7.2 311.1 -4.8Q309.8 -2.3 307.2 -0.9Q304.7 0.6 301.2 0.6Q297.8 0.6 295.3 -0.7Q292.7 -2 291.2 -4.5Q289.7 -6.9 289.7 -10.3ZM296.2 -10.3Q296.2 -8.7 296.8 -7.4Q297.5 -6.2 298.6 -5.4Q299.7 -4.7 301.1 -4.7Q302.6 -4.7 303.7 -5.4Q304.8 -6.2 305.4 -7.4Q306 -8.7 306 -10.3Q306 -11.9 305.4 -13.1Q304.8 -14.4 303.7 -15.1Q302.6 -15.8 301.1 -15.8Q299.7 -15.8 298.6 -15.1Q297.5 -14.4 296.8 -13.1Q296.2 -11.9 296.2 -10.3Z'];let ID=0;const corte=(forma,dentro,tr='')=>{const i='c'+(++ID);return `<clipPath id="${i}">${forma}</clipPath><g clip-path="url(#${i})" ${tr}>${dentro}</g>`;};

// pena: a mesma lâmina do menu do jogo, com faixas em ponta. Deitada, da base (0,0) à ponta (L,0)
function pena(L,W,cs){const v=`M0 0C${f(L*.22)} ${f(-W*.75)} ${f(L*.55)} ${f(-W)} ${f(L*.8)} ${f(-W*.96)}C${f(L*.94)} ${f(-W*.9)} ${L} ${f(-W*.42)} ${L} 0C${L} ${f(W*.42)} ${f(L*.94)} ${f(W*.9)} ${f(L*.8)} ${f(W*.96)}C${f(L*.55)} ${W} ${f(L*.22)} ${f(W*.75)} 0 0Z`;
  const d=W*.8;let b=`<path d="M0 ${-W}H${L}V${W}H0Z" fill="${cs[0]}"/>`;cs[1].forEach(([a,z,c])=>{const A=a*L,Z=z*L;b+=pg([[A-d,-W],[Z-d,-W],[Z,0],[Z-d,W],[A-d,W],[A,0]],c);});
  return corte(`<path d="${v}"/>`,b)+`<path d="M0 0H${f(L*.72)}" stroke="${cs[2]}" stroke-width="${f(W*.12)}"/>`;}
const PENAS=[[C.azul,[[.42,.5,C.palha],[.56,.62,C.palha],[.72,1.4,C.amar]],C.palha],[C.verm,[[.4,.47,C.palha],[.54,.58,C.palha],[.7,1.4,C.azul]],C.palha],[C.amar,[[.42,.5,C.tinta],[.56,.6,C.tinta],[.72,1.4,C.verm]],C.tinta]];
const leque=(cx,cy,n,r0,L,W,a0,a1,cores=PENAS)=>Array.from({length:n},(_,i)=>{const m=(n-1)/2,k=Math.abs(i-m),a=a0+(a1-a0)*i/(n-1);return [k,`<g transform="translate(${cx} ${cy}) rotate(${f(a)}) translate(${r0} 0)">${pena(L*(1-k*.045),W,cores[k%cores.length])}</g>`];}).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('');

// letras só de retas, em faixas paralelas
const H=120;
function nome(x0,y0,[c1,c2,c3],los_=C.amar,det=true){
  const T=[];const D=[];let x=x0;const hs=17,dg=36;
  const W=()=>{T.push([[x-dg*.3,-H*.3],[x+dg,H],[x+dg*2,0],[x+dg*3,H],[x+dg*4.3,-H*.3]]);x+=dg*4;};
  const A=()=>{T.push([[x-dg*.345,H*1.3],[x+dg*1.15,0],[x+dg*2.645,H*1.3]]);D.push([x+dg*1.15,H*.79]);x+=dg*2.3;};
  const K=()=>{T.push([[x,-20],[x,H+20]],[[x+76,-14],[x+24,H/2],[x+76,H+14]]);x+=66;};
  W();x+=25;A();x+=50;K();x+=43;A();x+=50;T.push([[x,-20],[x,H-hs],[x+52,H-hs]]);x+=80;A();x+=50;K();x+=56;T.push([[x,-20],[x,H+20]]);const fim=x+hs;
  const g=(w,c)=>T.map(t=>ln(t,w,c)).join('');
  const b=g(34,c1)+(det?g(15,c2)+g(5,c3):'')+D.map(([a,b])=>pg(los(a,b,13,19),los_)).join('');
  return {w:fim-x0+22,s:corte(`<path d="M${x0-40} 0H${fim+20}V${H}H${x0-40}Z"/>`,b,`transform="translate(0 ${y0})"`)};}
const canoa=(cx,cy,L,h,c,d)=>pg([[cx-L,cy-h*.9],[cx-L*.72,cy-h*.1],[cx+L*.72,cy-h*.1],[cx+L,cy-h*.9],[cx+L*.66,cy+h],[cx-L*.66,cy+h]],c)+ln(zig(cx-L*.62,cx+L*.6,cy+h*.45,h*.9,h*.2),h*.13,d);
function logo(tema='escuro',emblema=true,slogan=true){
  const v=tema==='vermelho',e=tema==='escuro'||v,t=e?C.palha:C.tinta,cs=v?[C.palha,C.tinta,C.palha]:e?[C.palha,C.verm,C.palha]:tema==='mono'?[C.tinta,C.palha,C.tinta]:[C.tinta,C.verm,C.palha];
  const n=nome(40,0,cs,tema==='mono'?C.tinta:e?C.amar:C.verm),W=n.w+44,cx=W/2,y=emblema?236:20;let b='';
  if(emblema)b+=corte(`<path d="M0 -50H${W}V${y-14}H0Z"/>`,leque(cx,y-10,9,34,186,25,-172,-8,tema==='mono'?[[C.tinta,[[.42,.5,C.palha],[.56,.62,C.palha]],C.palha]]:v?[PENAS[0],[C.tinta,[[.4,.47,C.palha],[.54,.58,C.palha],[.7,1.4,C.palha]],C.palha],[C.amar,[[.42,.5,C.tinta],[.56,.6,C.tinta],[.72,1.4,C.tinta]],C.tinta]]:PENAS)+ninho(cx,y-14,52,52,v?[C.tinta,C.palha,C.tinta,C.amar]:e?[C.verm,C.palha,C.tinta,C.amar]:tema==='mono'?[C.tinta,C.palha,C.tinta]:[C.tinta,C.palha,C.verm,C.amar]));
  b+=(emblema?pg([[0,y-14],[W,y-14],[W,y-8],[0,y-8]],t):'')+nome(40,y+6,cs,tema==='mono'?C.tinta:e?C.amar:C.verm).s;
  const yb=y+H+30;
  for(const s of[-1,1])for(let i=0;i<3;i++){const a=cx+s*190,z=s<0?18:W-18;const p=zig(Math.min(a,z),Math.max(a,z)-12,yb+4+i*11,24,5);b+=ln(p,4,[t,tema==='mono'?t:v?C.tinta:C.verm,t][i]);}
  b+=slogan?`<path transform="translate(${f(cx-SL[0]/2)} ${f(yb+31)})" d="${SL[1]}" fill="${t}"/>`:canoa(cx,yb+16,120,16,t,cs[1]);
  return svg(f(W),yb+48,b,'WAKALAKI, a vida é o rio');}
// árvore é pena em pé: mata e pena falam a mesma língua
function arvore(x,y,h,w,c,l){let b=`<path d="M0 ${-h}H${2*w}V0H0Z" transform="translate(${-w} 0)" fill="${c}"/>`;const p=w*.62;for(let i=0;i<h/p+3;i++){b+=ln([[-w,-i*p-p*1.1],[0,-i*p],[w,-i*p-p*1.1]],w*(i%3?.055:.14),l);}
  const v=`M0 0C${-w*1.1} ${f(-h*.2)} ${-w*1.15} ${f(-h*.62)} 0 ${-h}C${w*1.15} ${f(-h*.62)} ${w*1.1} ${f(-h*.2)} 0 0Z`;
  return `<g transform="translate(${f(x)} ${f(y)})">${corte(`<path d="${v}"/>`,b)}<path d="M0 ${f(w*.6)}V${f(-h*.93)}" stroke="${l}" stroke-width="${f(w*.09)}"/></g>`;}
function gente(x,y,h,lado,c,l,inc=0,o={}){ // vulto sem rosto: corpo em bloco, cabeça lisa
  const w=h*.17,k=lado;const b=[[-w*.8,0],[-w,-h*.45],[-w*.72,-h*.74],[-w*.2,-h*.8],[w*.2,-h*.8],[w*.72,-h*.74],[w,-h*.45],[w*.8,0]];let r='';for(let i=1;i<9;i++)r+=ln([[-w*1.2,-h*.085*i-h*.05],[0,-h*.085*i+h*.02],[w*1.2,-h*.085*i-h*.05]],h*(i%3?.008:.022),l);
  return `<g transform="translate(${x} ${y}) skewX(${inc}) scale(${k} 1)">${corte(pg(b,c),pg(b,c)+r)}${o.extra||''}<path d="M0 ${f(-h*.99)}C${f(w*.52)} ${f(-h*.99)} ${f(w*.56)} ${f(-h*.8)} 0 ${f(-h*.775)}C${f(-w*.56)} ${f(-h*.8)} ${f(-w*.52)} ${f(-h*.99)} 0 ${f(-h*.99)}Z" fill="${c}" stroke="${o.halo||'none'}" stroke-width="${f(h*.012)}"/></g>`;}
const garca=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">`+pg([[0,0],[46,-22],[72,-6],[34,14]],c)+ln([[6,0],[-10,-34],[4,-62],[-6,-84]],7,c)+pg([[-3,-92],[-3,-80],[-44,-79]],c)+ln([[26,10],[26,64]],3.500,c)+ln([[38,8],[40,40],[52,48]],3.500,c)+'</g>';

function entrada(){const W=1600,A=900,hz=560;sem(11);let ceu=`<path d="M-900 -1400h3400v2900h-3400z" fill="${C.verm}"/>`;
  for(let i=0;i<32;i++)ceu+=ln(zig(-900,2500,hz-30-i*62,120,16),i%2?3:9,'#ab2618');
  let rio='';const n=17;for(let i=0;i<n;i++){const t=i/n,y=hz+Math.pow(t,1.5)*380,d=6+t*34;rio+=ln(zig(-60,1700,y+d*.6,26+t*120,3+t*17),d*(i%3===2?.16:.5),i%3===0?C.noite:i%3===1?'#2a6fb8':C.palha);}
  rio=corte(`<path d="M720 ${hz}H880C1010 660 1120 760 1400 1500H200C480 760 590 660 720 ${hz}Z"/>`,`<path d="M0 ${hz}h1700v1000H0z" fill="${C.azul}"/>`+rio);
  const px=800,py=700;rio+=ninho(px,py+22,210,34,[C.noite,C.azul,C.noite])+canoa(px,py,128,20,C.tinta,C.amar)+gente(px+16,py-6,150,1,C.tinta,C.verm,0,{halo:C.palha})+ln([[px+92,py-150],[px-34,py+52]],7,C.tinta)+pg([[px-28,py+40],[px-18,py+52],[px-46,py+92],[px-58,py+82]],C.tinta);
  const lado=s=>{let g='';const X=x=>s<0?x:W-x;const bz=(t,a,b,c,d)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d,beira=[];for(let i=0;i<=24;i++){const t=i/24;beira.push([X(1600-bz(t,884,1014,1124,1404)),bz(t,hz,660,760,1500)]);}
    const chao=[[X(-900),1500],[X(-900),hz],...beira];g+=pg(chao,C.tinta);const L=[C.vinho,C.mata,C.tinta],R=['#a32618',C.cipo,C.verm];
    for(let i=11;i>0;i--)g+=arvore(X(-60-i*62),[690,630][i%2],[370,430][i%2]+(i*37)%90,[52,42][i%2],L[1+i%2],R[1+i%2]); // para telas muito largas
    [[11,568,.6,300],[10,590,.9,300],[8,680,1.2,330]].forEach(([q,y,k,h],c)=>{for(let i=0;i<q;i++){const u=i/(q-1),x=-60+u*(c===0?750:c===1?640:560);g+=arvore(X(x),y+c*40+u*(c===2?-60:-10)+rnd()*10,h*k*(1.3-u*.55)*(.85+rnd()*.35),(46-u*14)*k*1.15,L[c],R[c]);}});
    const fr=beira.filter(p=>p[1]>712),b=[[X(-900),1500],[X(-900),700],[X(200),704],...fr];let m='';for(let j=0;j<9;j++)for(let i=-13;i<12;i++)m+=ninho(X(-60+i*64+(j&1)*32),760+j*32,28,28,[j%3?C.mata:C.vinho,C.tinta,j%3?C.cipo:C.verm]);
    g+=corte(pg(b,C.tinta),pg(b,C.tinta)+m)+ln(b.slice(1,4),5,C.palha)+ln(beira,5,C.palha);if(s>0)g+=garca(1150,664,1.05,C.palha);return g;};
  const g={ceu:()=>ceu,rio:()=>rio,esq:()=>lado(-1),dir:()=>lado(1)};const t='Canoa com um vulto sem rosto num rio de faixas, entre duas margens de mata';
  return g;}


const e=entrada(),capa=document.getElementById('capa');
capa.innerHTML=['ceu','rio','esq','dir'].map(k=>`<svg class="camada ${k}" viewBox="490 0 620 900" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${e[k]()}</svg>`).join('');
document.getElementById('logo').innerHTML=logo('vermelho').replace('<svg ','<svg aria-hidden="true" ').replace(' role="img"','');
})();
