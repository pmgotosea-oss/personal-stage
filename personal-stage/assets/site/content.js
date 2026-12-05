export const escapeHTML = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const $ = s => document.querySelector(s);
const allText=(s,t)=>document.querySelectorAll(s).forEach(el=>el.textContent=t||'');
export let profile;
export let currentProject=0;
let projectScreens=[];
export const selectedProject=()=>profile.projects[currentProject];
const initials=p=>p.monogram||[...p.name].slice(0,2).join('');
const note=p=>p.visualNote||(p.screenshot?'项目截图':'根据项目描述制作的概念示意');
const paragraph=t=>`<p>${escapeHTML(t)}</p>`;
export function aboutHTML(){
 return (profile.about||[profile.tagline||profile.role]).map(paragraph).join('')+`<button class="reading-link" data-action="resume">阅读完整简历</button>`;
}
export function detailHTML(){
 const p=selectedProject(); if(!p)return '';
 return `<p class="detail-meta">${[p.organization,p.role,p.period].filter(Boolean).map(escapeHTML).join(' · ')}</p>`+
 (p.context?`<h2>项目背景与职责</h2>${paragraph(p.context)}`:paragraph(p.summary))+
 (p.actions?.length?`<h2>推进过程</h2><ul>${p.actions.map(a=>`<li>${escapeHTML(a)}</li>`).join('')}</ul>`:'')+
 (p.outcome?`<h2>项目成果</h2>${paragraph(p.outcome)}`:'')+
 (p.metric?`<p><strong>${escapeHTML(p.metric.label)}：${escapeHTML(p.metric.before)} → ${escapeHTML(p.metric.after)}</strong></p>${p.metric.context?paragraph(p.metric.context):''}`:'')+
 `<blockquote>${paragraph(note(p))}</blockquote><button class="reading-link" data-action="enlarge">放大查看项目画面</button>`;
}
function defaultScreen(p,i){
 const mode=p.visualMode||'process',steps=p.actions||[];
 return `<div class="app-screen concept concept-${escapeHTML(mode)}"><aside class="concept-rail"><span class="concept-mark">✳</span><b>${escapeHTML(p.organization||profile.name)}</b><small>PROJECT NOTES / ${String(i+1).padStart(2,'0')}</small><span class="rail-line"></span>${(p.tags||[]).map(t=>`<span>${escapeHTML(t)}</span>`).join('')}<em>CONCEPT STUDY</em></aside><div class="concept-main"><header><span>PROJECT EXPERIENCE</span><span>${escapeHTML(p.period)}</span></header><div class="concept-heading"><div><small>${escapeHTML(p.role||profile.role)}</small><h2>${escapeHTML(p.title)}</h2><p>${escapeHTML(p.summary)}</p></div><span class="concept-number">${String(i+1).padStart(2,'0')}</span></div>${p.image?`<img class="concept-image" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.imageAlt||p.title+'项目配图')}">`:`<div class="concept-journey">${steps.slice(0,4).map((s,n)=>`<article><small>0${n+1} / ACTION</small><p>${escapeHTML(s)}</p><span>↗</span></article>`).join('')}</div>`}<footer><div><small>OUTCOME</small><p>${escapeHTML(p.outcome||'项目过程与职责见详情')}</p></div>${p.metric?`<div class="concept-metric"><small>${escapeHTML(p.metric.label)}</small><b>${escapeHTML(p.metric.before)} <i>→</i> ${escapeHTML(p.metric.after)}</b></div>`:'<span class="concept-star">✳</span>'}</footer><small class="concept-caption">${escapeHTML(note(p))}</small></div></div>`;
}
export function setProject(index){
 if(!profile.projects.length)return;
 currentProject=Math.max(0,Math.min(profile.projects.length-1,index));
 const p=selectedProject(),number=String(currentProject+1).padStart(2,'0');
 allText('.project-kicker',`PROJECT EXPERIENCE / ${number}`);
 allText('.project-intro h1',p.title);allText('.project-description',p.summary);
 $('.project-result').innerHTML=p.metric?`<span>${escapeHTML(p.metric.label)}</span><div><b>${escapeHTML(p.metric.before)}</b><i>→</i><strong>${escapeHTML(p.metric.after)}</strong></div>`:`<span>项目成果</span><p>${escapeHTML(p.outcome||'查看项目详情')}</p>`;
 allText('.project-clarify',p.metric?.context||note(p));
 allText('.index-current',number);allText('.index-total',`${String(profile.projects.length).padStart(2,'0')} PROJECTS`);
 allText('.project-ticket h2',p.organization||p.title);allText('.project-ticket>div>span',p.role||profile.role);allText('.project-ticket>div>b',p.period);
 allText('.page-count',`${number} / ${String(profile.projects.length).padStart(2,'0')}`);
 $('.project-pagination').hidden=profile.projects.length<2;
 $('[data-action="previous"]').disabled=currentProject===0;$('[data-action="next"]').disabled=currentProject===profile.projects.length-1;
 allText('.visual-note',note(p));allText('.enlarged-note',note(p));
 $('.laptop-display>.app-screen').outerHTML=projectScreens[currentProject];
 fitProjectTitle();
 $('.bridge-screen')?.replaceChildren($('.laptop-display>.app-screen').cloneNode(true));
 $('.project').dataset.project=String(currentProject);
 document.dispatchEvent(new CustomEvent('projectchange'));
}
function fitProjectTitle(){
 const title=$('.project-intro h1');title.style.fontSize='';
 if(matchMedia('(max-width:800px)').matches)return;
 let size=parseFloat(getComputedStyle(title).fontSize);
 while(title.scrollHeight>172&&size>22){size-=1;title.style.fontSize=size+'px'}
}
function fitTitle(){
 const title=$('.hero-title span');title.style.fontSize='';
 if(title.scrollWidth>1490)title.style.fontSize=`${Math.max(65,245*1490/title.scrollWidth)}px`;
}
try{
 const response=await fetch('./profile.json');if(!response.ok)throw Error('无法读取个人信息');profile=await response.json();
 document.title=`${profile.name}｜${profile.role}`;$('meta[name="description"]').content=profile.tagline||`${profile.name}的个人经历与项目展示`;
 allText('.person-name',profile.name);allText('.person-role',profile.role);allText('.person-monogram',initials(profile));
 allText('.hero-title span',profile.wordmark||profile.name);allText('.project-wordmark',profile.wordmark||profile.name);
 allText('.tiny-label',profile.eyebrow||'PERSONAL PROFILE');allText('.hero-handwritten',profile.signature||'');allText('.person-tagline',profile.tagline||'');
 allText('.person-focus',(profile.focus||[]).join(' · '));allText('.person-method',profile.method||'');
 allText('.badge-subtitle',`${profile.role} / PERSONAL PROFILE`);allText('.asset-loader>span',initials(profile));
 allText('.demo-note',[profile.sourceNote,profile.defaultPortrait?'默认视觉形象':''].filter(Boolean).join(' · '));
 if(!$('.demo-note').textContent)$('.demo-note').hidden=true;
 $('.hero-art').src=profile.portrait;$('.hero-art').alt=profile.portraitAlt||(profile.defaultPortrait?'默认人物主视觉':profile.name+'的个人照片');
 $('.badge-photo').style.backgroundImage=`url(${JSON.stringify(profile.portrait)})`;
 document.body.classList.toggle('portrait-photo',profile.portraitMode==='photo');
 document.body.classList.toggle('no-projects',!profile.projects.length);
 if(!profile.projects.length)document.querySelectorAll('[data-action="work"],.chapter-progress').forEach(el=>el.hidden=true);
 projectScreens=await Promise.all(profile.projects.map(async(p,i)=>{
  if(p.screen){const r=await fetch(p.screen);if(!r.ok)throw Error(`项目画面读取失败：${p.title}`);let html=await r.text();if(!/^\s*<div[^>]*class=["'][^"']*app-screen/.test(html))html=`<div class="app-screen custom-screen">${html}</div>`;return html}
  if(p.screenshot)return `<div class="app-screen screenshot-screen"><img src="${escapeHTML(p.screenshot)}" alt="${escapeHTML(p.imageAlt||p.title+'项目画面')}"></div>`;
  return defaultScreen(p,i);
 }));
 if(profile.projects.length)setProject(0);
 fitTitle();document.fonts.ready.then(()=>{fitTitle();fitProjectTitle()});addEventListener('resize',()=>{fitTitle();fitProjectTitle()});
 // Do not await this import: motion imports the initialized content bindings.
 import('./motion.js').catch(error=>{
  document.body.classList.add('ready');const div=document.createElement('div');div.className='asset-failure';
  div.innerHTML=`<p>${escapeHTML(error.message)}</p><a href="./resume.md">阅读完整简历原文</a>`;document.body.append(div);
 });
}catch(error){
 document.body.classList.add('ready');const div=document.createElement('div');div.className='asset-failure';
 div.innerHTML=`<p>${escapeHTML(error.message)}</p><a href="./resume.md">阅读完整简历原文</a>`;document.body.append(div);
}
