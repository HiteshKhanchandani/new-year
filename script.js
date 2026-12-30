"use strict";
const $ = id => document.getElementById(id);
const phrases = window.GREETINGS;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = n => n.toLocaleString("en-US");
let scene = "apology", epoch = 0, heartFrame = 0, fireFrame = 0;
let letterWriter = null, wishWriter = null;

// Content preserved exactly as provided. The ** pairs mark bold text.
const LETTER = [
"Hello!",
"Iss saal bahut kuch ajeeb hua apne beech me. Pehle bahut ache dost ban gye aur phir out of nowhere dosti tutne pe aa gyi. Sab kuch ache se chlra tha, but phir mere ek action se cheeje kharab hoti chli gyi. Kash past me jaake uss deen ko change kr skta, par wo toh nhi ho skta.",
"Mene socha tha ki 4th sem ke exams ke baad aaram se baat krke sab sort krenge, par tb tk cheeje aur kharab ho gyi thi. Uske baad mene terese baat krke cheeje sort krne ki bhi koshish nhi ki. Phir jb almost sab sahi ho gya tha, tb meri ek aur harkat ki wajah se sab wapis kharab ho gya.",
"Ik ki uss time teko kaisa feel hota tha, teko kitna hurt hota tha, but samajhne ke baad bhi mene apne actions me changes nhi laaye. Phir tere birthday pe cheeje sahi hui thi, but exams me meri harkato ki wajah se wapis kharab ho gyi.",
"**I AM GENUINELY VERY SORRYYY!** For everything I did that hurt you and your feelings.",
"Sorry for understanding your emotions but not acting accordingly.",
"I don't want to make another promise just through words. I genuinely want my actions to reflect what I say this time.",
"Thank you for understanding me, for being patient with me and for giving our friendship so many chances, even when things were difficult."
];
const WISH = [
"**HAPPYYY NEW YEARRR! ❤️**",
"I hope 2027 brings you endless happiness, peace, success and everything you wish for. I hope iss saal tere smile krne ke reasons jyada ho aur overthink krne ke reasons kam.",
"I wish ki iss saal apni dosti me misunderstandings kam ho, understanding jyada ho aur bahut sari achi memories bane.",
"And hopefully, iss saal teko ek aisa Hitesh mile jo sirf teri baatein aur emotions samjhe nhi, balki apne actions se bhi dikhaye.",
"May this year be kinder to you and give you countless reasons to be happy.",
"**Wishing you a beautiful year ahead! ✨**"
];
function showScene(next) {
  epoch++; cancelAnimationFrame(heartFrame);cancelAnimationFrame(fireFrame);
  if(letterWriter)letterWriter.cancel();if(wishWriter)wishWriter.cancel();
  scene=next;
  document.querySelectorAll(".scene").forEach(el=>{
    el.hidden=el.id!==next;el.classList.toggle("active",el.id===next);
  });
  document.querySelector('meta[name="theme-color"]').content = next==="letter"?"#f8c4d1":next==="wish"?"#080c1c":"#13070d";
  window.scrollTo({top:0,behavior:"instant"});
  $(next+"-heading").focus({preventScroll:true});
}
// Layout words across horizontal cross-sections of an implicit heart.
// Every grid cell receives one actual translated apology.
const TOTAL_SORRY=2026, TOTAL_WISH=2027;
const HEART_W=1440, HEART_H=1320;
const fontStack='"Greeting Latin","Greeting Devanagari","Greeting Arabic","Greeting Bengali","Greeting Punjabi","Greeting Gujarati","Greeting Tamil","Greeting Telugu","Greeting Kannada","Greeting Malayalam","Greeting Sinhala","Greeting CJK","Greeting Thai","Greeting Hebrew","Greeting Georgian","Greeting Armenian",sans-serif';
function heartInside(x,y){return (x*x+y*y-1)**3-x*x*y*y*y<=0}
function makeHeartLayout(){
  const rows=[];
  for(let r=0;r<80;r++){
    const y=1.24-r*(2.35/79);
    let segments=[],start=null;
    for(let i=0;i<=1200;i++){
      const x=-1.18+i*(2.36/1200), inside=heartInside(x,y);
      if(inside&&start===null)start=x;
      if((!inside||i===1200)&&start!==null){if(x-start>.025)segments.push([start,x]);start=null}
    }
    for(const [a,b] of segments)rows.push({a,b,y,weight:b-a,count:0});
  }
  const totalWeight=rows.reduce((t,r)=>t+r.weight,0);
  let assigned=0;
  for(const row of rows){const n=row.weight/totalWeight*TOTAL_SORRY;row.count=Math.floor(n);row.remainder=n-row.count;assigned+=row.count}
  [...rows].sort((a,b)=>b.remainder-a.remainder).slice(0,TOTAL_SORRY-assigned).forEach(r=>r.count++);
  let points=[];
  for(const row of rows){
    const w=(row.b-row.a)*560/row.count;
    for(let j=0;j<row.count;j++)points.push({x:720+(row.a+(j+.5)*(row.b-row.a)/row.count)*560,y:725-row.y*520,w});
  }
  // Draw from the center outward, with deterministic variety of languages.
  points.sort((a,b)=>Math.hypot(a.x-720,a.y-540)-Math.hypot(b.x-720,b.y-540));
  return points;
}
let heartPoints=makeHeartLayout(), heartDrawn=0;
const hctx=$("heart").getContext("2d");
hctx.setTransform(2, 0, 0, 2, 0, 0);
hctx.textBaseline="middle";hctx.textAlign="center";
function drawHeartTo(n){
  n=Math.min(TOTAL_SORRY,n);
  for(let i=heartDrawn;i<n;i++){
    const p=heartPoints[i], phrase=phrases[i%phrases.length][1];
    let size=16;
    hctx.font=size+"px "+fontStack;
    const width=hctx.measureText(phrase).width;
    size=Math.min(size,p.w*.98*size/Math.max(1,width));
    hctx.font=Math.max(3.6,size)+"px "+fontStack;
    const shade=(i*37)%11;
    hctx.fillStyle = shade < 2 ? "#ffe1e6" : shade < 6 ? "#ff9aa9" : "#ff526c";
    hctx.fillText(phrase,p.x,p.y,Math.max(1,p.w*.96));
  }
  heartDrawn=n;
  $("sorry-count").textContent=fmt(n)+" / 2,026 apologies";
  if(n>0){
    const item=phrases[Math.floor(n/22)%phrases.length];
    $("sorry-language").replaceChildren(document.createTextNode(item[1]+" "));
    const label=document.createElement("span");label.textContent="· "+item[0];$("sorry-language").append(label);
  }
  if(n===TOTAL_SORRY){$("skip-heart").hidden=true;$("sorry-language").textContent="60 languages, one sincere apology."}
}
function startHeart(){
  cancelAnimationFrame(heartFrame);heartDrawn=0;hctx.clearRect(0,0,HEART_W,HEART_H);$("skip-heart").hidden=false;
  $("sorry-count").textContent="0 / 2,026 apologies";
  if(reduced){drawHeartTo(TOTAL_SORRY);return}
  const began=performance.now();
  function frame(t){if(scene!=="apology")return;const p=Math.min(1,(t-began)/7400);drawHeartTo(Math.floor(TOTAL_SORRY*(p*p*(3-2*p))));if(p<1)heartFrame=requestAnimationFrame(frame)}
  heartFrame=requestAnimationFrame(frame);
}
$("skip-heart").addEventListener("click",()=>{cancelAnimationFrame(heartFrame);drawHeartTo(TOTAL_SORRY)});

// Typewriter uses grapheme segmentation for emoji and combined characters.
// Only text nodes are used, preserving user content without injecting HTML.
function typeMessage(container,paragraphs,onDone,delay=13){
  container.replaceChildren();
  const tokens=[];const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null;
  let frame=0,index=0,stopped=false,active=null,last=performance.now();
  for(const str of paragraphs){
    const p=document.createElement("p");p.hidden=true;container.append(p);let strong=false;
    for(const part of str.split("**")){
      const node=document.createTextNode("");
      if(strong){const el=document.createElement("strong");el.append(node);p.append(el)}else p.append(node);
      const chars=segmenter?[...segmenter.segment(part)].map(x=>x.segment):Array.from(part);
      for(const c of chars)tokens.push({p,node,c});
      strong=!strong;
    }
  }
  function writeOne(){const tok=tokens[index++];tok.p.hidden=false;if(active!==tok.p){active?.classList.remove("cursor");active=tok.p;active.classList.add("cursor")}tok.node.appendData(tok.c)}
  function finish(){if(stopped)return;cancelAnimationFrame(frame);while(index<tokens.length)writeOne();active?.classList.remove("cursor");stopped=true;onDone()}
  function tick(now){if(stopped)return;let count=Math.min(40,Math.floor((now-last)/delay));if(count>0){last+=count*delay;while(count--&&index<tokens.length)writeOne()}if(index>=tokens.length)finish();else frame=requestAnimationFrame(tick)}
  if(reduced)finish();else frame=requestAnimationFrame(tick);
  return {finish,cancel(){stopped=true;cancelAnimationFrame(frame);active?.classList.remove("cursor")}};
}
function openLetter(){
  showScene("letter");$("ribbon-cut").hidden=false;$("ribbon-cut").disabled=false;$("ribbon-cut").classList.remove("cut");
  $("cut-hint").hidden=false;$("paper").hidden=true;$("skip-letter").hidden=true;$("to-wish").hidden=true;
  $("letter-text").replaceChildren();
}
$("to-letter").addEventListener("click",openLetter);
$("ribbon-cut").addEventListener("click",()=>{
  const id=epoch;$("ribbon-cut").disabled=true;$("ribbon-cut").classList.add("cut");$("cut-hint").hidden=true;
  setTimeout(()=>{if(id!==epoch||scene!=="letter")return;
    $("ribbon-cut").hidden=true;$("paper").hidden=false;
    setTimeout(()=>{if(id!==epoch||scene!=="letter")return;
      $("skip-letter").hidden=false;
      letterWriter=typeMessage($("letter-text"),LETTER,()=>{$("skip-letter").hidden=true;$("to-wish").hidden=false},11);
    },reduced?0:650);
  },reduced?0:670);
});
$("skip-letter").addEventListener("click",()=>letterWriter?.finish());

// Fireworks. Each text particle is one real multilingual wish.
// Exactly 2,027 particles are emitted, no replacement wishes.
const fc=$("fireworks"), fctx=fc.getContext("2d");
let particles=[],rockets=[],emitted=0,fireStart=0,fireLast=0,nextLaunch=0,lastGroup=0,finalStarted=false,finishAll=false;
let fw=0,fh=0,scale=1,stars=[];
const wishSprites=new Map();
function wishSprite(phrase,color){
  const key=phrase+"|"+color;if(wishSprites.has(key))return wishSprites.get(key);
  const c=document.createElement("canvas"),ctx=c.getContext("2d"),sz=16;
  ctx.font=sz+"px "+fontStack;c.width=Math.ceil(ctx.measureText(phrase).width)+8;c.height=26;
  ctx.font=sz+"px "+fontStack;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;ctx.fillText(phrase,c.width/2,c.height/2);
  wishSprites.set(key,c);return c;
}
function resizeFire(){
  if(scene!=="wish")return;
  scale=Math.min(devicePixelRatio||1,2);fw=innerWidth;fh=innerHeight;fc.width=fw*scale;fc.height=fh*scale;
  fctx.setTransform(scale,0,0,scale,0,0);
  stars=Array.from({length:70},()=>({x:Math.random()*fw,y:Math.random()*fh,r:Math.random()*1.2,alpha:.12+Math.random()*.5}));
}
window.addEventListener("resize",resizeFire);
const colors=["#f7bf63","#ffe6ab","#ff947c","#f4a7d5","#b9c7ff","#f8f1d8"];
function rocket(x,y){rockets.push({x,y:fh+30,target:y,vel:-(10+Math.random()*6),trail:[],color:colors[Math.floor(Math.random()*colors.length)]})}
function burst(x,y,color){
  const n=Math.min(155,TOTAL_WISH-emitted);
  for(let j=0;j<n;j++){
    const angle=(j/n)*Math.PI*2+Math.random()*.16,speed=35+Math.random()*150;
    const phrase=phrases[emitted%phrases.length][2];
    particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,age:0,life:2.2+Math.random()*1.7,color,phrase,sprite:wishSprite(phrase,color),size:Math.max(5,Math.min(9,fw/70))*(.75+Math.random()*.5)});
    emitted++;
  }
  $("wish-count").textContent=fmt(emitted)+" / 2,027 wishes";
  $("wish-language").textContent=phrases[Math.floor(emitted/20)%phrases.length][2];
  if(emitted===TOTAL_WISH){$("wish-language").textContent="60 languages, all wishing you happiness."}
}
function revealWish(){
  if(finalStarted)return;finalStarted=true;
  $("wish-paper").hidden=false;$("skip-wish").textContent="Read the full message";
  wishWriter=typeMessage($("wish-text"),WISH,()=>{$("skip-wish").hidden=true;$("replay").hidden=false},15);
}
function fireLoop(t){
  if(scene!=="wish")return;
  const dt=Math.min(.05,(t-fireLast)/1000);fireLast=t;
  const elapsed=t-fireStart;
  fctx.clearRect(0,0,fw,fh);
  for(const s of stars){fctx.globalAlpha=s.alpha;fctx.fillStyle="#f9e0a3";fctx.beginPath();fctx.arc(s.x,s.y,s.r,0,Math.PI*2);fctx.fill()}
  fctx.globalAlpha=1;
  if(!finishAll&&elapsed>nextLaunch&&emitted+rockets.length*155<TOTAL_WISH){
    nextLaunch=elapsed+390;rocket(fw*(.12+Math.random()*.76),fh*(.09+Math.random()*.36));
  }
  for(let i=rockets.length-1;i>=0;i--){
    const r=rockets[i];r.trail.push({x:r.x,y:r.y});if(r.trail.length>13)r.trail.shift();
    r.y+=r.vel*dt*65;
    fctx.strokeStyle=r.color;fctx.lineWidth=1.6;fctx.beginPath();r.trail.forEach((p,j)=>j?fctx.lineTo(p.x,p.y):fctx.moveTo(p.x,p.y));fctx.lineTo(r.x,r.y);fctx.stroke();
    if(r.y<=r.target){burst(r.x,r.y,r.color);rockets.splice(i,1);$("wish-heading").classList.add("show");}
  }
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.age+=dt;if(p.age>p.life){particles.splice(i,1);continue}
    p.vx*=Math.pow(.54,dt);p.vy*=Math.pow(.65,dt);p.vy+=25*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    fctx.globalAlpha=Math.max(0,1-p.age/p.life);
    const z=p.size/16,w=p.sprite.width*z,h=p.sprite.height*z;
    fctx.drawImage(p.sprite,p.x-w/2,p.y-h/2,w,h);
  }
  fctx.globalAlpha=1;
  if(emitted===TOTAL_WISH && !finalStarted)revealWish();
  fireFrame=requestAnimationFrame(fireLoop);
}
function skipFire(){
  finishAll=true;rockets=[];particles=[];
  // Skip advances to the completed state without replaying the full animation.
  emitted=TOTAL_WISH;$("wish-count").textContent="2,027 / 2,027 wishes";$("wish-language").textContent="60 languages, all wishing you happiness.";$("wish-heading").classList.add("show");
  revealWish();
}
function startWish(){
  wishSprites.clear();
  showScene("wish");resizeFire();
  particles=[];rockets=[];emitted=0;finishAll=false;finalStarted=false;nextLaunch=0;
  $("wish-heading").classList.remove("show");$("wish-count").textContent="0 / 2,027 wishes";$("wish-language").textContent="Happy New Year";
  $("wish-paper").hidden=true;$("skip-wish").hidden=false;$("skip-wish").textContent="Skip animation";$("replay").hidden=true;$("wish-text").replaceChildren();
  fireStart=fireLast=performance.now();
  if(reduced)skipFire();else fireFrame=requestAnimationFrame(fireLoop);
}
$("to-wish").addEventListener("click",startWish);
$("skip-wish").addEventListener("click",()=>{if(!finalStarted){skipFire()}else wishWriter?.finish()});
$("replay").addEventListener("click",()=>{showScene("apology");startHeart()});
const allGreetingText=phrases.map(p=>p[1]+p[2]).join("");
Promise.allSettled(fontStack.match(/"[^"]+"/g).map(f=>document.fonts.load("13px "+f,allGreetingText))).then(()=>document.fonts.ready).then(()=>{if(scene==="apology"&&heartDrawn===0)startHeart()});
