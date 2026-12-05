import {profile, selectedProject, aboutHTML, detailHTML, setProject, currentProject, escapeHTML as safe} from './content.js';
const mobile=matchMedia('(max-width:800px)');
const $=selector=>document.querySelector(selector);
const hero=$('#hero'),project=$('#project'),frame=$('.scene-frame');
const heroTitle=$('.hero-title span'),heroArt=$('.hero-art'),hand=$('.hero-handwritten');
const badge=$('.badge-wrap'),laptop=$('.project .laptop'),ticket=$('.project-ticket');
const intro=$('.project-intro'),heroCopy=$('.hero-left'),heroBottom=$('.hero-bottom');
const reading=$('#reading'),readingContent=$('.reading-content'),enlarged=$('#screen-dialog');
const bridge=document.createElement('div');bridge.className='bridge-screen';bridge.setAttribute('aria-hidden','true');bridge.append($('.project .app-screen').cloneNode(true));frame.append(bridge);
const underlay=document.createElement('div');underlay.className='scene-underlay';underlay.setAttribute('aria-hidden','true');frame.append(underlay);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const maxScroll=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
let progress=0,target=0,mouse={x:0,y:0},pointer={x:0,y:0};
let lastTime=performance.now(),ready=false,drag=null,angle=2.5,velocity=0,navTween=null;
let activeScene='studio',lastFocus=null,resumeMarkdown='',lastSignature='';
let pendingFocus=null;
history.scrollRestoration='manual';
window.scrollTo(0,0);

function fit(){
  if(mobile.matches){
    const scale=(innerWidth-62)/1060;
    document.documentElement.style.setProperty('--mobile-screen-scale',scale);
    laptop.style.height=(550*scale+33)+'px';
    $('.laptop-display').style.height=(550*scale+23)+'px';
    $('.laptop-base').style.top=(550*scale+21)+'px';
    $('.laptop-shadow').style.top=(550*scale+32)+'px';
  }else{for(const el of [laptop,$('.laptop-display'),$('.laptop-base'),$('.laptop-shadow')]){el.style.height='';el.style.top=''}}
  const fitScale=Math.min(innerWidth/1600,innerHeight/1000);
  frame.style.setProperty('--fit',fitScale);
  document.documentElement.style.setProperty('--scene-height',`${fitScale*1000}px`);
  document.documentElement.style.setProperty('--bar',`${Math.max(0,(innerHeight-fitScale*1000)/2)}px`);
  const width=Math.min(1180,innerWidth-70),screenScale=Math.min(1,(width-2)/1060,(innerHeight*.8-48)/550);
  $('.screen-enlarged').style.transform=`scale(${screenScale})`;
  $('.screen-enlarged').style.marginBottom=`${550*(screenScale-1)}px`;
  enlarged.style.width=`${1060*screenScale}px`;
  if(mobile.matches){$('.screen-enlarged').style.transform='none';$('.screen-enlarged').style.marginBottom='0px';enlarged.style.width=(innerWidth-24)+'px'}

}
addEventListener('resize',fit);fit();
addEventListener('scroll',()=>{target=clamp(scrollY/maxScroll())},{passive:true});
addEventListener('pointermove',e=>{
  pointer.x=clamp(e.clientX/innerWidth*2-1,-1,1);pointer.y=clamp(e.clientY/innerHeight*2-1,-1,1);
});
document.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0});
addEventListener('wheel',()=>{navTween=null;pendingFocus=null},{passive:true});
addEventListener('touchstart',()=>{navTween=null;pendingFocus=null},{passive:true});
document.addEventListener('animationend',e=>{if(e.animationName==='arrive')e.target.style.animation='none'});

function go(destination){
  if(reading.open)reading.close();if(enlarged.open)enlarged.close();
  if(destination==='work'&&!profile.projects.length)return;
  if(mobile.matches){window.scrollTo({top:destination==='work'?project.getBoundingClientRect().top+scrollY:0,behavior:reduced.matches?'auto':'smooth'});return}
  const to=destination==='work'?maxScroll():0;
  pendingFocus=destination==='work'?'.project .paper-nav[data-action="home"]':'.hero .paper-nav[data-action="work"]';
  if(reduced.matches){window.scrollTo(0,to);target=progress=to/maxScroll();return}
  navTween={start:performance.now(),from:scrollY,to,duration:1500};
}
function announce(text){$('#announcement').textContent=text}
function openReading(title,html){
  lastFocus=document.activeElement;
  readingContent.innerHTML=`<h1 id="reading-title">${safe(title)}</h1>${html}`;
  reading.showModal();reading.scrollTop=0;
}
function about(){openReading(`你好，我是${profile.name}。`,aboutHTML())}
function detail(){const p=selectedProject();if(p)openReading(p.title,detailHTML())}
const escapeHTML=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function renderMarkdown(text){
  const inline=t=>escapeHTML(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
  let html='',list=false;
  for(const line of text.split(/\r?\n/)){
    if(!line.startsWith('- ')&&list){html+='</ul>';list=false}
    if(!line.trim())continue;
    if(line.startsWith('# '))continue;
    if(line.startsWith('### '))html+=`<h3>${inline(line.slice(4))}</h3>`;
    else if(line.startsWith('## '))html+=`<h2>${inline(line.slice(3))}</h2>`;
    else if(line.startsWith('> '))html+=`<blockquote><p>${inline(line.slice(2))}</p></blockquote>`;
    else if(line.startsWith('- ')){if(!list){html+='<ul>';list=true}html+=`<li>${inline(line.slice(2))}</li>`}
    else html+=`<p>${inline(line)}</p>`;
  }
  return html+(list?'</ul>':'');
}
async function fullResume(){
  if(!resumeMarkdown){try{const r=await fetch('./resume.md');if(!r.ok)throw Error();resumeMarkdown=await r.text()}catch{openReading('简历暂时无法读取','<p>请刷新页面后重试。</p>');return}}
  if(reading.open){readingContent.innerHTML=`<h1 id="reading-title">${safe(profile.name)}｜完整简历</h1>${renderMarkdown(resumeMarkdown)}`;reading.scrollTop=0;return}
  openReading(`${profile.name}｜完整简历`,renderMarkdown(resumeMarkdown));
}
function enlarge(){
  const origin=reading.open?lastFocus:document.activeElement;
  if(reading.open)reading.close();lastFocus=origin;
  $('.screen-enlarged').replaceChildren($('.project .app-screen').cloneNode(true));
  fit();enlarged.showModal();
}
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]');if(!action)return;
  e.preventDefault();
  ({home:()=>go('studio'),work:()=>go('work'),about,resume:fullResume,detail,enlarge,previous:()=>switchProject(-1),next:()=>switchProject(1)})[action.dataset.action]?.();
});
$('.close-reading').addEventListener('click',()=>reading.close());
$('.close-screen').addEventListener('click',()=>enlarged.close());
for(const dialog of [reading,enlarged]){
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener('close',()=>lastFocus?.focus({preventScroll:true}));
}
laptop.addEventListener('click',enlarge);
laptop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enlarge()}});
badge.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();about()}});
badge.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;e.preventDefault();badge.setPointerCapture(e.pointerId);
  drag={startX:e.clientX,startAngle:angle,lastX:e.clientX,moved:false};
});
badge.addEventListener('pointermove',e=>{
  if(!drag)return;const scale=Math.min(innerWidth/1600,innerHeight/1000);
  const dx=(e.clientX-drag.startX)/scale;
  if(Math.abs(dx)>6)drag.moved=true;
  angle=clamp(drag.startAngle-dx*.022,-9,9);
  velocity=(drag.lastX-e.clientX)/scale*.012;drag.lastX=e.clientX;
});
badge.addEventListener('pointerup',()=>{if(drag&&!drag.moved)about();drag=null});
badge.addEventListener('pointercancel',()=>{drag=null});
addEventListener('keydown',e=>{
  if(reading.open||enlarged.open)return;
  if(e.key==='Home'){e.preventDefault();go('studio')}
  if(e.key==='End'){e.preventDefault();go('work')}
});

function switchProject(direction){
  setProject(currentProject+direction);
  document.body.classList.remove('switching-project');void project.offsetWidth;
  document.body.classList.add('switching-project');
  announce(`项目经验：${selectedProject().title}`);
}
function render(now){
  if(mobile.matches){
    hero.inert=project.inert=false;hero.setAttribute('aria-hidden','false');project.setAttribute('aria-hidden','false');
    heroCopy.style.opacity=heroBottom.style.opacity=intro.style.opacity=ticket.style.opacity='1';
    hero.style.opacity=project.style.opacity='1';hero.style.pointerEvents=project.style.pointerEvents='auto';
    lastTime=now;lastSignature='';requestAnimationFrame(render);return;
  }
  const dt=Math.min(2.5,(now-lastTime)/16.667);lastTime=now;
  if(navTween){const t=clamp((now-navTween.start)/navTween.duration);window.scrollTo(0,mix(navTween.from,navTween.to,ease(t)));if(t===1)navTween=null}
  target=clamp(scrollY/maxScroll());
  const alpha=1-Math.pow(.86,dt);
  progress=reduced.matches?target:mix(progress,target,alpha);
  if(Math.abs(progress-target)<.00002)progress=target;
  mouse.x=mix(mouse.x,pointer.x,alpha*.65);mouse.y=mix(mouse.y,pointer.y,alpha*.65);
  if(!drag){velocity+=(2.5-angle)*.012*dt;velocity*=Math.pow(.91,dt);angle+=velocity*dt}
  if(reduced.matches){mouse.x=mouse.y=0;angle=2.5;velocity=0}
  const p=smooth(.035,.96,progress);
  const signature=[progress.toFixed(5),mouse.x.toFixed(3),mouse.y.toFixed(3),angle.toFixed(2)].join('|');
  if(signature!==lastSignature){
    lastSignature=signature;
    const heroFade=1-smooth(.60,.82,p),bridgeMotion=smooth(.27,.82,p);
    if(reduced.matches){
      hero.style.opacity=progress<.5?'1':'0';hero.style.transform='none';hero.style.filter='none';
      project.style.opacity=progress>=.5?'1':'0';project.style.clipPath='none';laptop.style.transform='none';intro.style.opacity='1';intro.style.transform='none';ticket.style.transform='rotate(3deg)';ticket.style.opacity='1';
      bridge.style.opacity='0';underlay.style.opacity='0';
    }else{
      hero.style.transform=`translate3d(${-p*240}px,${-p*95}px,0) scale(${1+p*2.1}) rotate(${-p*1.4}deg)`;
      hero.style.opacity=heroFade;
      hero.style.filter=`blur(${smooth(.2,.7,p)*2}px)`;
      project.style.opacity=smooth(.75,.88,p);project.style.clipPath='none';laptop.style.transform='none';
      bridge.style.opacity=smooth(.24,.34,p)*(1-smooth(.84,.90,p));
      bridge.style.transform=`translate3d(${mix(1040,419,bridgeMotion)}px,${mix(545,267,bridgeMotion)}px,0) perspective(1800px) rotateY(${-24*(1-bridgeMotion)}deg) rotateZ(${-5*(1-bridgeMotion)}deg) scale(${mix(.26,1,bridgeMotion)})`;
      underlay.style.opacity=smooth(.53,.82,p);
      intro.style.opacity=smooth(.76,.98,p);
      intro.style.transform=`translateY(${(1-smooth(.76,.98,p))*32}px)`;
      const tr=smooth(.75,.98,p);ticket.style.transform=`translateY(${(1-tr)*-65}px) rotate(${3+(1-tr)*-8}deg)`;ticket.style.opacity=tr;
    }
    heroCopy.style.opacity=1-smooth(.035,.21,p);
    heroBottom.style.opacity=1-smooth(.02,.16,p);
    heroTitle.style.transform=`translate3d(${mouse.x*-9}px,${mouse.y*-5}px,0) scaleX(1.04)`;
    heroArt.style.transform=`translate3d(${mouse.x*10}px,${mouse.y*5}px,0)`;
    hand.style.transform=`translate3d(${mouse.x*-5}px,${mouse.y*-3}px,0) rotate(-7deg)`;
    badge.style.transform=`rotate(${angle}deg) rotateY(${mouse.x*3}deg)`;
    badge.style.setProperty('--shine',Math.abs(mouse.x)*.12+.05);
    $('.focus-wash').style.opacity=Math.sin(clamp((p-.25)/.6)*Math.PI)*.18;
    const isProject=progress>=(reduced.matches ? .5 : .82),isStudio=progress<(reduced.matches ? .5 : .12);
    hero.inert=!isStudio;project.inert=!isProject;
    hero.setAttribute('aria-hidden',String(!isStudio));project.setAttribute('aria-hidden',String(!isProject));
    hero.style.pointerEvents=isStudio?'auto':'none';project.style.pointerEvents=isProject?'auto':'none';
    $('.chapter-track i').style.width=`${progress*100}%`;
    document.documentElement.dataset.progress=progress.toFixed(3);
    const scene=isProject?'project':'studio';document.documentElement.dataset.scene=scene;
    if(scene!==activeScene){activeScene=scene;announce(scene==='project'?`项目经验：${selectedProject()?.title||''}`:'个人主页。')}
  }
  if(pendingFocus&&!navTween&&Math.abs(progress-target)<.002){$(pendingFocus)?.focus({preventScroll:true});pendingFocus=null}
  requestAnimationFrame(render);
}
function motionPreference(){document.body.classList.toggle('motion-reduced',reduced.matches);lastSignature=''}
reduced.addEventListener('change',motionPreference);motionPreference();

try{
  const imageResults=await Promise.allSettled([...document.images].map(img=>img.decode()));
  if(imageResults.some(r=>r.status==='rejected')){
    const note=document.createElement('p');note.className='image-warning';note.textContent='部分图片未加载，个人介绍和完整简历仍可阅读。';document.body.append(note);
  }
  await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1800))]);
  ready=true;document.body.classList.add('ready');
  requestAnimationFrame(render);
  if(location.hash==='#work')go('work');
}catch{
  const failure=document.createElement('div');failure.className='asset-failure';failure.innerHTML='<p>页面图片未能加载，请重新打开主页。</p><button>重新加载</button>';failure.querySelector('button').onclick=()=>location.reload();document.body.append(failure);
}
