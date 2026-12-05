import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.dirname(fileURLToPath(import.meta.url));
const profile=JSON.parse(await fs.readFile(path.join(root,'profile.json'),'utf8'));
if(!profile.name||!profile.role||!Array.isArray(profile.projects))throw Error('Incomplete profile');
const resume=await fs.readFile(path.join(root,'resume.md'),'utf8');if(!resume.trim())throw Error('Missing resume');
const required=['index.html','base.css','motion.css','responsive.css','content.js','motion.js','server.mjs',profile.portrait];
for(const p of profile.projects){if(!p.title)throw Error('Project missing title');for(const k of ['image','screen','screenshot'])if(p[k])required.push(p[k]);if(p.metric&&(!p.metric.label||!p.metric.before||!p.metric.after))throw Error('Incomplete metric')}
for(const file of required)await fs.access(path.resolve(root,file));
for(const file of ['content.js','motion.js','server.mjs','check-site.mjs'])execFileSync(process.execPath,['--check',path.join(root,file)],{stdio:'pipe'});
for(const file of ['index.html','fonts.css','base.css','motion.css','responsive.css',...profile.projects.filter(p=>p.screen).map(p=>p.screen)]){
 const text=(await fs.readFile(path.resolve(root,file),'utf8')).replace(/url\("data:[^"]*"\)|url\('data:[^']*'\)/g,'');
 for(const match of text.matchAll(/(?:src|href)=["']([^"']+)["']|url\(['"]?([^\s'"\)]+)['"]?\)/g)){
  const value=match[1]||match[2];if(/^(?:https?:|data:|#)/i.test(value))continue;
  await fs.access(path.resolve(root,value.split(/[?#]/)[0]));
 }
}
console.log(`PASS: ${profile.name}, ${profile.projects.length} projects; source resume, local assets, and JavaScript checked. Browser review still required.`);
