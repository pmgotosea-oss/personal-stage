import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const skill=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2),options={};
for(let i=0;i<args.length;i+=2){if(!['--profile','--resume','--out'].includes(args[i])||!args[i+1])throw Error('Usage: node create-site.mjs --profile input.json --resume resume.md --out new-site');options[args[i].slice(2)]=path.resolve(args[i+1])}
if(!options.profile||!options.resume||!options.out)throw Error('Required: --profile, --resume, --out');
const profile=JSON.parse(await fs.readFile(options.profile,'utf8'));
for(const key of ['name','role'])if(typeof profile[key]!=='string'||!profile[key].trim())throw Error(`${key} must be a nonempty string`);
profile.projects??=[];
if(!Array.isArray(profile.projects))throw Error('projects must be an array');
for(const p of profile.projects){
 if(typeof p.title!=='string'||!p.title.trim())throw Error('Every project requires title');
 if(p.actions!==undefined&&(!Array.isArray(p.actions)||!p.actions.every(v=>typeof v==='string')))throw Error('actions must be strings');
 if(p.metric&&(!p.metric.label||!p.metric.before||!p.metric.after))throw Error('metric requires label, before, after');
 if(p.visualMode&&!['process','editorial','report'].includes(p.visualMode))throw Error('visualMode must be process, editorial, or report');
}
for(const key of ['about','focus'])if(profile[key]!==undefined&&(!Array.isArray(profile[key])||!profile[key].every(v=>typeof v==='string')))throw Error(`${key} must be strings`);
const resume=await fs.readFile(options.resume,'utf8');if(!resume.trim())throw Error('Resume source is empty');
if(await fs.stat(options.out).catch(()=>null)){if((await fs.readdir(options.out)).length)throw Error('Output must be new or empty; existing files will not be overwritten')}
const sourceRoot=path.dirname(options.profile),copies=[];
async function asset(source,dest){
 if(typeof source!=='string'||/^https?:/i.test(source))throw Error('Asset paths must be local files');
 const from=path.resolve(sourceRoot,source);if(!(await fs.stat(from)).isFile())throw Error(`Not a file: ${from}`);
 copies.push({from,dest});return './'+dest.replaceAll(path.sep,'/');
}
profile.defaultPortrait=!profile.portrait;
profile.portraitMode??=profile.defaultPortrait?'scene':'photo';
if(!['scene','photo'].includes(profile.portraitMode))throw Error('portraitMode must be scene or photo');
profile.portrait=profile.portrait?await asset(profile.portrait,'assets/portrait'+path.extname(profile.portrait).toLowerCase()):'./assets/hero-art.png';
for(const [i,p] of profile.projects.entries())for(const key of ['screen','screenshot','image'])if(p[key])p[key]=await asset(p[key],`assets/project-${i+1}-${key}${path.extname(p[key]).toLowerCase()}`);
await fs.mkdir(options.out,{recursive:true});
await fs.cp(path.join(skill,'assets/site'),options.out,{recursive:true});
for(const c of copies)await fs.copyFile(c.from,path.join(options.out,c.dest));
await fs.writeFile(path.join(options.out,'profile.json'),JSON.stringify(profile,null,2)+'\n','utf8');
await fs.writeFile(path.join(options.out,'resume.md'),resume,'utf8');
await fs.writeFile(path.join(options.out,'使用说明.md'),`# ${profile.name}的个人网站\n\n运行环境：Node.js 18 或以上，无需安装 npm 依赖。\n\n在本目录运行：\n\n\x60\x60\x60text\nnpm start\n\x60\x60\x60\n\n打开 http://127.0.0.1:5184/ 。端口被占用时运行 \x60node server.mjs --port 5185\x60。\n\n修改 \x60profile.json\x60 更新个人介绍与项目；\x60resume.md\x60 为完整简历原文。项目自定义画面与图片在 assets 内。修改后刷新浏览器。\n\n\x60npm run check\x60 检查内容、语法和本地文件；视觉与实际交互需要浏览器验证。\n\n素材：${profile.defaultPortrait?'首屏使用 skill 内置的原创生成默认人物形象。':'首屏使用提供的本地人物素材。'}项目图片和概念画面的具体来源见 profile.json 中 visualNote。概念画面用于解释项目，不作为实际产品截图。\n\n网站默认在本机运行，未自动公开发布。\n`,'utf8');
console.log(JSON.stringify({output:options.out,projects:profile.projects.length,defaultPortrait:profile.defaultPortrait,start:'npm start'},null,2));
