// 검사: node test/run.mjs [이름...]            오류가 하나라도 있으면 실패
// 화면: node test/run.mjs shot motion|runny 단계(0~400) [r|l|f|u|d] [확대 횟수] [light]   -> test/out/*.jpg
import {readFileSync as r,writeFileSync as w,mkdirSync,mkdtempSync,rmSync,existsSync} from 'fs';
import {execFile} from 'child_process';
import {tmpdir} from 'os';
import {join,dirname} from 'path';
import {fileURLToPath,pathToFileURL} from 'url';
const here=dirname(fileURLToPath(import.meta.url)),out=join(here,'out');mkdirSync(out,{recursive:true});
let exe=process.env.CHROME;if(!exe)exe=(await import('playwright-core')).chromium.executablePath();
if(!existsSync(exe)){console.error('크롬이 없습니다. npx playwright-core install chromium --with-deps 를 실행하거나 CHROME에 경로를 넣으세요.');process.exit(2);}
const html=r(join(here,'../index.html'),'utf8'),harness=r(join(here,'harness.html'),'utf8'),cases=JSON.parse(r(join(here,'cases.json'),'utf8'));
// 화면을 그리지 않고 조작과 이름표만 확인함
const CHECK=js=>`for(const f of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[f]=()=>{};const o={};const A=(ms)=>adv(ms,250);const find=(p,x0=560,x1=1060,y0=90,y1=700,g=16)=>{for(let y=y0;y<y1;y+=g)for(let x=x0;x<x1;x+=g)if(tg(x,y).startsWith(p))return[x,y];return null;};const go=()=>{q('[data-pre=motion]').click();A(800);};const F=JSON.stringify;try{${js}}catch(e){o.ERR=e.stack;}o.E=E.filter(e=>!/PointerCapture/.test(e));document.body.innerHTML='<pre id=res>'+F(o,null,1).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre>';`;
const SHOT=(mode,n,v,zoom,light)=>`const PR=WebGL2RenderingContext.prototype,SV={};for(const f of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){SV[f]=PR[f];PR[f]=()=>{};}if((q('#light').getAttribute('aria-pressed')==='true')!==${light})q('#light').click();q('[data-pre=${mode}]').click();adv(600,150);${v?"q('#list li[data-k=inferior]').dispatchEvent(new MouseEvent('contextmenu',{clientX:100,clientY:300,bubbles:true,cancelable:true}));mi('가운데로');adv(500,100);":''}const R=q('#rng');R.value=${n};R.dispatchEvent(new Event('input'));adv(300,100);${v?`q('[data-v=${v}]').click();adv(600,100);`:''}for(let i=0;i<${zoom};i++){q('#stage canvas').dispatchEvent(new WheelEvent('wheel',{deltaY:-120,clientX:800,clientY:400,bubbles:true,cancelable:true}));adv(50);}q('#breath').click();adv(2000);Object.assign(PR,SV);q('#tags').click();adv(50);const U=q('#stage canvas').toDataURL('image/jpeg',.92);document.body.innerHTML='<pre id=res>'+U+'</pre>';`;
const run=(name,js)=>new Promise(ok=>{const t=mkdtempSync(join(tmpdir(),'v3d-')),f=join(t,'p.html'),p=html.replace('</head>',()=>harness+'</head>'),i=p.lastIndexOf('</body>');
 w(f,p.slice(0,i)+'<script>setTimeout(()=>{'+js+'},300);</script>'+p.slice(i));
 execFile(exe,['--headless','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1400,860','--virtual-time-budget=1500','--user-data-dir='+join(t,'u'),'--dump-dom',pathToFileURL(f).href],{timeout:90000,maxBuffer:1e8},(e,s)=>{try{rmSync(t,{recursive:true,force:true});}catch{}ok({name,res:(/<pre id="res">([^]*?)<\/pre>/.exec(s||'')||[])[1],e});});});
const a=process.argv.slice(2);
if(a[0]==='shot'){const [,mode='motion',n=0,v='',zoom=0,light='']=a,name=[mode,n,v,zoom,light].filter(x=>x!=='').join('_'),{res}=await run(name,SHOT(mode,+n,/^[rlfud]$/.test(v)?v:'',+zoom||0,light==='light'));if(!res)throw Error('화면을 얻지 못함');const f=join(out,name+'.jpg');w(f,Buffer.from(res.split(',')[1],'base64'));console.log(f);}
else{const L=a.length?a:Object.keys(cases);let bad=0;for(let i=0;i<L.length;i+=3)for(const {name,res,e} of await Promise.all(L.slice(i,i+3).map(n=>run(n,CHECK(cases[n]))))){let o;try{o=JSON.parse(res.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));}catch{}const good=o&&!o.ERR&&!o.E.length;if(!good)bad++;console.log((good?'통과 ':'실패 ')+name+(good?'':' '+(o?.ERR||o?.E||e?.message||'결과 없음')));if(res)w(join(out,name+'.json'),JSON.stringify(o,null,1)||'');}process.exit(bad?1:0);}
