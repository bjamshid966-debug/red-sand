const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=$('#sky'),cx=cv.getContext('2d');
let W=0,H=0,mx=.5,sy=0,wind=1.2,windT=1.2,last=0,auto=false,intro={s:null};
const S={t:17.5};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const K=[[0,'#0d0b1a','#231a33'],[5,'#1b1633','#6b3f5e'],[7,'#4a5a8a','#f0a868'],[12,'#4f8fc4','#cfe3ea'],[17,'#5a5a96','#f2a35e'],[19,'#241b3c','#b4546a'],[24,'#0d0b1a','#231a33']].map(k=>[k[0],hex(k[1]),hex(k[2])]);
const mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
const rgb=c=>`rgb(${c.map(Math.round)})`;
function skyAt(t){let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const f=(t-K[i][0])/(K[i+1][0]-K[i][0]);return[mix(K[i][1],K[i+1][1],f),mix(K[i][2],K[i+1][2],f)]}
const SAND=[217,164,91];
const L=[{y:.64,a:26,f:.004,s:.2,sh:.5,m:.55},{y:.74,a:34,f:.006,s:.5,sh:.78,m:.22},{y:.86,a:46,f:.009,s:1,sh:1,m:0}];
const stars=Array.from({length:130},()=>({x:Math.random(),y:Math.random()*.55,r:Math.random()*1.3+.4,p:Math.random()*6}));
const grains=Array.from({length:150},()=>({x:Math.random(),y:.6+Math.random()*.36,z:Math.random()}));
function resize(){const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);draw(0)}
function orb(p){p=Math.max(0,Math.min(1,p));return[W*(.1+.8*p),H*(.6-.46*Math.sin(Math.PI*p))]}
function draw(dt){
  if(!W)return;
  const t=S.t,[top,bot]=skyAt(t),day=Math.max(0,Math.sin(Math.PI*(t-6)/12)),light=.22+.78*Math.sqrt(day);
  const g=cx.createLinearGradient(0,0,0,H*.8);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(bot));
  cx.fillStyle=g;cx.fillRect(0,0,W,H);
  const sa=1-Math.min(1,day*3),now=performance.now();
  cx.fillStyle='#fff';
  stars.forEach(s=>{cx.globalAlpha=sa*(.45+.55*Math.sin(s.p+now/700));cx.fillRect(s.x*W,s.y*H,s.r,s.r)});
  cx.globalAlpha=1;
  if(t>=5.5&&t<=18.5){
    const[x,y]=orb((t-6)/12),r=cx.createRadialGradient(x,y,0,x,y,190);
    r.addColorStop(0,'rgba(255,220,160,.6)');r.addColorStop(1,'rgba(255,220,160,0)');
    cx.fillStyle=r;cx.fillRect(x-190,y-190,380,380);
    cx.fillStyle='#ffeeba';cx.beginPath();cx.arc(x,y,26,0,7);cx.fill();
  }else{
    const[x,y]=orb(((t<12?t+24:t)-18.5)/11);
    cx.fillStyle='#f3ecdc';cx.beginPath();cx.arc(x,y,22,0,7);cx.fill();
    cx.fillStyle=rgb(top);cx.beginPath();cx.arc(x+10,y-5,19,0,7);cx.fill();
  }
  L.forEach(l=>{
    const base=SAND.map(v=>v*light*l.sh),col=mix(base,bot.map(v=>v*.8),l.m),ph=sy*.006*l.s;
    cx.fillStyle=rgb(col);cx.beginPath();cx.moveTo(0,H);
    for(let x=0;x<=W+8;x+=8)cx.lineTo(x,H*l.y+Math.sin(x*l.f+ph)*l.a+Math.sin(x*l.f*2.3+ph*1.7+1)*l.a*.4);
    cx.lineTo(W,H);cx.fill();
  });
  cx.fillStyle=rgb(SAND.map(v=>Math.min(255,v*light*1.2)));cx.globalAlpha=.6;
  grains.forEach(p=>{
    p.x+=wind*dt*(.02+p.z*.05);if(p.x>1)p.x-=1;if(p.x<0)p.x+=1;
    cx.fillRect(p.x*W,p.y*H+Math.sin(p.x*30+p.z*9)*6,1+p.z*1.8,1+p.z*1.2);
  });
  cx.globalAlpha=1;
}
function phaseName(t){return t<5||t>=21?'Tun':t<8?'Tong':t<17?'Kunduz':'Shom'}
function sync(){
  $('#time').value=S.t;
  const h=Math.floor(S.t)%24,m=Math.floor((S.t%1)*60);
  $('#clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  $('#phase').textContent=phaseName(S.t);
  $('#temp').textContent=Math.round(27-14*Math.cos(2*Math.PI*(S.t-4)/24));
}
function loop(ts){
  const dt=Math.min((ts-last)/1000,.05);last=ts;
  if(intro){
    if(intro.s===null)intro.s=ts;
    const p=Math.min(1,(ts-intro.s)/3200);S.t=3+14.5*(1-Math.pow(1-p,3));sync();
    if(p>=1)intro=null;
  }else if(auto){S.t=(S.t+dt*.8)%24;sync()}
  wind+=(windT-wind)*.05;draw(dt);requestAnimationFrame(loop);
}
$('#time').addEventListener('input',e=>{intro=null;S.t=+e.target.value;sync();if(reduce)draw(0)});
$('#auto').addEventListener('click',e=>{intro=null;auto=!auto;e.target.setAttribute('aria-pressed',auto)});
$('.hero').addEventListener('mousemove',e=>{windT=(e.clientX/innerWidth-.5)*6+1});
addEventListener('resize',resize);
addEventListener('scroll',()=>{
  sy=scrollY;$('header').classList.toggle('s',sy>40);
  const c=$('.hero-c');c.style.transform=`translateY(${sy*.25}px)`;c.style.opacity=Math.max(0,1-sy/(innerHeight*.7));
  if(reduce)draw(0);
},{passive:true});
resize();
if(reduce){$('#auto').hidden=true;S.t=17.5;sync();draw(0)}else{sync();requestAnimationFrame(loop)}

/* Fasllar */
const SE=[
 ['Bahor','mart–may',5,25,'Yomgʻirdan keyin choʻl qisqa muddat yashillanadi: efemerlar va lolaqizgʻaldoqlar gullaydi. Qumlar nam, havo muloyim.'],
 ['Yoz','iyun–avgust',20,45,'Kunduzi qum qizib, havo +45°C gacha koʻtariladi. Hayot tunda uygʻonadi: sudralib yuruvchilar va mayda sutemizuvchilar shom tushganda chiqadi.'],
 ['Kuz','sentabr–noyabr',3,28,'Jazirama tinadi, osmon tiniqlashadi. Saksovul urugʻ beradi, jayronlar suv izlab koʻchadi.'],
 ['Qish','dekabr–fevral',-20,5,'Sovuq va quruq. Tunda harorat −20°C gacha tushishi mumkin, qum ustida qirov paydo boʻladi.']
];
const tabs=$('#tabs');
SE.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.role='tab';b.textContent=s[0];b.onclick=()=>pick(i);tabs.append(b)});
function pick(i){
  const s=SE[i];
  [...tabs.children].forEach((b,j)=>b.setAttribute('aria-selected',i===j));
  $('#sName').textContent=s[0];$('#sWhen').textContent=s[1];$('#sText').textContent=s[4];
  const bar=$('#sBar');bar.style.left=(s[2]+25)/75*100+'%';bar.style.width=(s[3]-s[2])/75*100+'%';
  $('#sRange').textContent=`Harorat: ${s[2]}°C dan ${s[3]}°C gacha`.replace('-','−');
}
pick(1);

/* Jonzotlar filtri */
let kind='all';
function filt(){
  const q=$('#q').value.trim().toLowerCase();let n=0;
  $$('.card').forEach(c=>{
    const ok=(kind==='all'||c.dataset.k===kind)&&c.textContent.toLowerCase().includes(q);
    c.hidden=!ok;if(ok)n++;
  });
  $('#empty').hidden=n>0;
}
$('#chips').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  $$('#chips button').forEach(x=>x.classList.toggle('on',x===b));kind=b.dataset.k;filt();
});
$('#q').addEventListener('input',filt);

/* Hisoblagichlar */
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;io.unobserve(e.target);
  const el=e.target,to=+el.dataset.to,pre=el.dataset.pre||'',suf=el.dataset.suf||'',t0=performance.now();
  const f=ts=>{
    const p=reduce?1:Math.min(1,(ts-t0)/1300),v=Math.round(to*(1-Math.pow(1-p,3)));
    el.textContent=pre+v.toLocaleString('fr-FR').replace(/\u202f/g,' ')+suf;
    if(p<1)requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}),{threshold:.6});
$$('[data-to]').forEach(el=>io.observe(el));

/* Forma */
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target,v=n=>f.elements[n].value.trim(),err=(n,m)=>{f.elements[n].parentElement.querySelector('small').textContent=m;return !m};
  const c=v('c');
  const a=err('n',v('n').length<2?'Ismingizni kiriting (kamida 2 harf).':'');
  const b=err('c',/^\S+@\S+\.\S+$/.test(c)||c.replace(/\D/g,'').length>=9?'':'Email yoki telefon raqamini toʻgʻri kiriting.');
  const d=err('s',v('s')?'':'Faslni tanlang.');
  const ok=$('#ok');
  if(a&&b&&d){ok.textContent=`Rahmat, ${v('n')}! ${v('s')} faslidagi safar soʻrovingiz qabul qilindi.`;f.reset()}
  else ok.textContent='';
});
