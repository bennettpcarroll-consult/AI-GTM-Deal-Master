const fs=require('fs'); const { chromium } = require('playwright');
const base='http://localhost:4173';
const VP={ '1440x900':{width:1440,height:900}, '1280x800':{width:1280,height:800}, '390x844':{width:390,height:844}};
// Usage (see docs/ux/flywheel.md): node docs/ux/tools/capture.cjs <viewport> <route> <tag> <round> [layer]
// Serves from a local static build on :4173. Add ?preview=1 to the route to open a locked drill.
const which=process.argv[2]||'1440x900'; const route=process.argv[3]||'/room/1/drill-1/'; const tag=process.argv[4]||'p1d1';
const round=process.argv[5]||'r3'; const layer=process.argv[6]||'Foundation Models';
const out='cap/'+round+'/'+tag; fs.mkdirSync(out,{recursive:true});
const metrics=[];
async function measure(p,name){
  const m=await p.evaluate(()=>{
    const vis=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.opacity!=='0'&&r.top<innerHeight&&r.bottom>0});
    const fonts=new Set(), weights=new Set(), fams=new Set(); let shadows=0, anims=0;
    for(const e of vis){const s=getComputedStyle(e); if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){fonts.add(s.fontSize);weights.add(s.fontWeight);fams.add(s.fontFamily.split(',')[0]);}
      if(s.boxShadow!=='none')shadows++; if(s.animationName!=='none')anims++;}
    const tray=document.querySelector('[aria-label="Your move"]'); const tr=tray?tray.getBoundingClientRect():null;
    const choices=[...document.querySelectorAll('button.choice')].map(c=>{const r=c.getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom),h:Math.round(r.height)}});
    const btns=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.top<innerHeight&&r.bottom>0}).map(b=>b.innerText.replace(/\s+/g,' ').trim()).filter(Boolean);
    return {vh:innerHeight, scrollH:document.documentElement.scrollHeight, fontSizes:[...fonts].sort(), weights:[...weights].sort(), families:[...fams], shadows, anims, tray:tr?{top:Math.round(tr.top),bottom:Math.round(tr.bottom)}:null, choices, buttons:btns.slice(0,30)};
  });
  metrics.push({name,...m});
}
async function shot(p,name,full=false){ await p.screenshot({path:`${out}/${round}_${name}_${which}.png`,fullPage:full}); }
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:VP[which],deviceScaleFactor:1, recordVideo: which==='1440x900'?{dir:out+'/video',size:VP[which]}:undefined});
  const p=await ctx.newPage();
  await p.goto(base+'/start/'); await p.waitForTimeout(700);
  await p.getByText(layer,{exact:true}).first().click(); await p.waitForTimeout(400);
  for(let s=0;s<5;s++){const cta=p.getByRole('button',{name:/Start my path/}); if((await cta.count())&&(await cta.isEnabled()))break; await p.locator('button.choice:not([disabled])').first().click(); await p.waitForTimeout(350);}
  await p.getByRole('button',{name:/Start my path/}).click(); await p.waitForTimeout(700);
  await p.goto(base+route); await p.waitForTimeout(1500);
  await shot(p,'brief_entry'); await shot(p,'brief_full',true); await measure(p,'brief_entry');
  const plays=p.locator('button.choice'); 
  if(await plays.count()>1){ await plays.nth(1).hover(); await p.waitForTimeout(300); await shot(p,'brief_hoverplay'); }
  await p.mouse.move(5,5); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(200); await shot(p,'brief_focus');
  let enter=p.getByRole('button',{name:/Walk in/});
  for(let i=0;i<3 && !(await enter.count());i++){ const e2=p.getByRole('button',{name:/^Enter /}); if(await e2.count()){ await shot(p,'breakout'+i); await e2.first().click(); await p.waitForTimeout(1500); await shot(p,'brief_after_breakout'); await shot(p,'brief_after_breakout_full',true);} enter=p.getByRole('button',{name:/Walk in/}); }
  const pick=p.locator('[data-huddle] [role="radio"]').first(); if(await pick.count()) await pick.click();
  await enter.first().click();
  await p.waitForTimeout(200); await shot(p,'turn1_enter_t200');
  await p.waitForTimeout(1300); await shot(p,'turn1_speak');
  await p.waitForTimeout(2500); await shot(p,'turn1_yourmove'); await measure(p,'turn1_yourmove');
  let turn=1; const picksPlan=[2,1,3,1,2,1,1,1,1,1];
  for(let step=0; step<40; step++){
    const deb=p.getByRole('button',{name:/debrief|went wrong/i});
    const choice=p.locator('button.choice:not([disabled])');
    const cont=p.getByRole('button',{name:/^Continue/});
    if(await choice.count()){
      const n=await choice.count();
      const k=Math.min(picksPlan[turn-1]||1,n);
      if(step<3||turn===1){ await choice.first().hover(); await p.waitForTimeout(250); await shot(p,`turn${turn}_hover`); await p.mouse.move(5,5);
        await p.keyboard.press('Tab'); await p.waitForTimeout(150); await shot(p,`turn${turn}_focus`); }
      const txt=(await choice.nth(k-1).innerText()).replace(/\s+/g,' ').slice(0,90);
      await choice.nth(k-1).click();
      const t0=Date.now();
      for(const t of [60,450,1000,1700,2500,3500,5000]){ const w=t-(Date.now()-t0); if(w>0) await p.waitForTimeout(w); await shot(p,`turn${turn}_t${t}`); }
      await measure(p,`turn${turn}_after`);
      metrics.push({name:`turn${turn}_pick`,pick:k,of:n,txt});
      turn++;
      continue;
    }
    if(await deb.count()){ await shot(p,`final_consequence`); await shot(p,'final_consequence_full',true); await measure(p,'final_consequence'); await deb.first().click(); await p.waitForTimeout(1800); await shot(p,'debrief'); await shot(p,'debrief_full',true); await measure(p,'debrief'); break; }
    if(await cont.count()){ await shot(p,`turn${turn-1}_consequence`); await cont.first().click(); await p.waitForTimeout(3800); await shot(p,`turn${turn}_yourmove`); await measure(p,`turn${turn}_yourmove`); continue; }
    await p.waitForTimeout(1500); await shot(p,`stuck_${step}`);
    if(step>34)break;
  }
  fs.writeFileSync(`${out}/metrics_${which}.json`,JSON.stringify(metrics,null,1));
  await ctx.close(); await b.close();
})();
