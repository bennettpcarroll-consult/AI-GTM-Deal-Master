const { chromium } = require('playwright');
const base='http://localhost:4173';
function lum([r,g,b]){const f=c=>{c/=255;return c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
 await p.goto(base+'/start/'); await p.waitForTimeout(600);
 await p.getByText('Foundation Models',{exact:true}).first().click(); await p.waitForTimeout(300);
 for(let s=0;s<5;s++){const c=p.getByRole('button',{name:/Start my path/}); if((await c.count())&&(await c.isEnabled()))break; await p.locator('button.choice:not([disabled])').first().click(); await p.waitForTimeout(300);}
 await p.getByRole('button',{name:/Start my path/}).click(); await p.waitForTimeout(600);
 await p.goto(base+'/room/1/drill-1/'); await p.waitForTimeout(1500);
 const probe=async(label)=>{ const r=await p.evaluate((texts)=>{
   const parse=s=>{const m=s.match(/[\d.]+/g);return m?m.slice(0,4).map(Number):[0,0,0,0]};
   const bgOf=e=>{while(e){const c=parse(getComputedStyle(e).backgroundColor); if(c[3]===undefined||c[3]>0.5) if(getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)') return c; e=e.parentElement;} return [255,255,255]};
   const out=[];
   for(const t of texts){ const el=[...document.querySelectorAll('body *')].find(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.includes(t))); if(!el){out.push([t,null]);continue;}
     const s=getComputedStyle(el); out.push([t,parse(s.color),bgOf(el),s.fontSize,s.opacity]); }
   return out;},label);
   for(const [t,c,bg,fs,op] of r){ if(!c){console.log('missing',t);continue;} const L1=lum(c),L2=lum(bg); const cr=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05); console.log(t.slice(0,40).padEnd(42),fs,'contrast',cr.toFixed(2), 'op',op);} };
 await probe(['Qualify signing cap','Lead with production','Aligns your pod','Every move stands','DEAL LEDGER','Signals to win','SIGNALS TO WIN','On standby','Listening']);
 await p.getByRole('button',{name:/Enter the room/}).click(); await p.waitForTimeout(4000);
 await probe(['Your move','Keys 1','AI PLATFORM','Jisoo','Measuring how','You · Account','Thanks for making','#call-backchannel','Thread (']);
 await p.locator('button.choice').nth(2).click(); await p.waitForTimeout(2500);
 await probe(['hears:','See elite move','New tip from','Ask for','floor']);
 await b.close();})();
