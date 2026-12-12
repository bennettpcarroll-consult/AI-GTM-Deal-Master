const { chromium } = require('playwright');
const [,,file,outDir,...specs]=process.argv;
(async()=>{const b=await chromium.launch();
 for(const s of specs){const [name,query,vp,wait]=s.split('|');const [w,h]=vp.split('x').map(Number);
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.proto-bar{display:none!important}';document.head.appendChild(s)})});await p.goto(`http://localhost:4174/docs/ux/prototypes/${file}?${query}`);await p.waitForTimeout(+(wait||2600));
  await p.screenshot({path:`${outDir}/${name}_${vp}.png`});if(errs.length)console.log(name,errs);await p.close();}
 await b.close();})();
