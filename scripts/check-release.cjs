'use strict';
// Uses a fresh browser context. With TARGET_URL, read-only tests run on Pages.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{server}=require('./workshop-test-server.cjs');
const dir=process.env.CAPTURE_DIR;
async function review(){
  if(dir)fs.mkdirSync(dir,{recursive:true});
  const url=process.env.TARGET_URL||'http://127.0.0.1:'+server.address().port+'/LLamasGarage/';
  const b=await chromium.launch({executablePath:process.env.PWEXE,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage({viewport:{width:1440,height:990},reducedMotion:'reduce',serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    p.setDefaultTimeout(process.env.TARGET_URL?25000:7500);
    async function shot(name){
      if(!dir)return;
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await p.screenshot({path:path.join(dir,name+'.jpg'),quality:92});
    }
    const visit=async(id,params='')=>{
      await p.goto(url+'#vehicle='+id+'&section=simulator'+params);
    };
    const kia='kia-sorento-2011',mazda='mazda-b4000-1994';
    await visit(kia);
    await p.locator('#ws-verify').scrollIntoViewIfNeeded();
    await shot('entry');await p.click('#ws-verify');
    await p.waitForSelector('#wv-overlay');
    await p.selectOption('#wv-kind','Terminal');
    assert.equal(await p.locator('.wv-results article').count(),10);
    await p.click('#wv-overlay');await p.click('[data-wv-grade=B]');
    assert(p.url().includes('grade=B'));await p.reload();
    await p.waitForSelector('#wv-overlay');
    assert.equal(await p.getAttribute('#wv-overlay','aria-pressed'),'true');
    assert.equal(await p.getAttribute('[data-wv-grade=B]','aria-pressed'),'true');
    await p.selectOption('#wv-kind','Circuit');
    await p.click('[data-route="interlock"]');
    assert.equal(await p.inputValue('#ws-circuit'),'interlock');
    assert.match(await p.innerText('#ws-info'),/F06 cavity 11/);
    assert.equal(await p.locator('.ws-terminal').count(),10);
    assert.equal(await p.locator('[data-cavity]').count(),8);
    for(const [n,pattern] of [[3,/Smart Key/],[4,/GF03/],[5,/Downshift/],[6,/Select switch/],[7,/Upshift/],[9,/Common return/],[10,/control/],[11,/supply/]]){
      await p.click('[data-cavity="'+n+'"]');
      assert.equal(await p.locator('[data-cavity][aria-pressed=true]').count(),1);
      assert.match(await p.innerText('[data-pin-note]:visible'),pattern);
    }
    await shot('interlock');
    for(const fault of ['normal','supply','return','relay','sensor','short','ground','resistance']){
      await p.selectOption('#ws-fault',fault);
      const closed=['normal','ground','resistance'].includes(fault);
      assert.equal(await p.locator('[data-act=play]').count(),Number(closed));
      assert.equal(await p.locator('.ws-fault-edge').count(),fault==='normal'?0:1);
      if(closed){
        await p.selectOption('#ws-test','ohms');
        assert.equal(await p.locator('[data-act=play]').count(),0);
        await p.selectOption('#ws-test','volts');
      }
    }
    await p.reload();await p.waitForSelector('#ws-fault');assert.equal(await p.inputValue('#ws-fault'),'resistance');
    await p.click('[data-act=tab][data-value=verify]');
    await p.selectOption('#wv-kind','Diagnostic');await p.click('[data-route="case-7"]');
    assert.equal(await p.inputValue('#ws-case'),'case-7');
    const choose=async choice=>p.click('[data-act=answer][data-value="'+choice+'"]');
    const support=()=>p.locator('#ws-info .ws-branch-evidence:visible').first().getAttribute('data-support');
    await choose('yes');
    assert.equal(await support(),'conditional');
    assert.match(await p.innerText('#ws-info .ws-branch-evidence:visible'),/SD452/);
    await choose('no');
    assert.equal(await support(),'missing');
    await p.click('[data-act=confirm][data-value=yes]');
    assert.match(await p.innerText('#ws-decision'),/lacks an uncontested chart/);
    await choose('unknown');
    assert.equal(await support(),'unresolved');
    assert.equal(await p.locator('[data-act=confirm]').count(),0);
    await p.fill('#ws-observed','LOCAL OBSERVATION ONLY');
    await p.click('[data-act=tab][data-value=verify]');
    const download=p.waitForEvent('download');await p.click('.wv-export');
    const d=await download;const txt=fs.readFileSync(await d.path(),'utf8');
    assert(!txt.includes('LOCAL OBSERVATION ONLY'));
    const exported=JSON.parse(txt);
    assert.equal(exported.vehicle,kia);assert.equal(exported.counts.terminals,10);
    assert.equal(exported.counts.total,exported.components.length);
    assert.equal(exported.branchIndex.length,24);
    assert.equal(exported.branchIndex.filter(b=>b.caseId==='case-8'&&b.status==='conditional').length,2);
    assert(exported.branchIndex.every(row=>row.vehicle===kia&&!row.verified));
    assert.equal(exported.measurements.length,1);
    assert.equal(exported.measurements[0].recorded,106.3);
    assert.equal(exported.measurements[0].unit,'in');
    assert.equal(exported.measurements[0].authenticates,false);
    assert.equal(exported.measurements[0].applicable,true);
    assert.equal(exported.counts.verifiedDimensions,0);
    assert.equal(exported.counts.estimated,exported.counts.total);
    const ids=await p.evaluate(()=>Object.keys(WorkshopData.setups));
    for(const id of ids){
      await visit(id,'&part=vehicle&mode=parts&tab=verify');
      await p.waitForFunction(k=>window.activeVehicleProfile?.id===k&&document.querySelector('.wv-total'),id);
      const n=await p.locator('.wv-total dd').allTextContents();
      assert.equal(n[0],n[2]);assert(+n[0]>140);
      await p.waitForSelector('.wv-measure');
      const spanText=await p.innerText('.wv-measure');
      assert.match(spanText,/This span does not grade the rear axle/);
      const figures={
        'ford-f150-2005':[/126 in/,/126\.0096 in/,/\+0\.0096 in/,/Numerical tolerance 0\.05 in/],
        'dodge-grand-caravan-2012':[/3078 mm/,/3077\.7225 mm/,/-0\.2775 mm/,/Numerical tolerance 1\.27 mm/],
        'jeep-grand-cherokee-2004':[/105\.9 in/,/105\.9144 in/,/\+0\.0144 in/,/Numerical tolerance 0\.05 in/],
        'mazda-b4000-1994':[/125 in/,/124\.9956 in/,/-0\.0044 in/,/Numerical tolerance 0\.05 in/],
        'chevy-equinox-2012':[/112\.5 in/,/112\.4592 in/,/-0\.0408 in/,/Numerical tolerance 0\.05 in/],
        'kia-sorento-2011':[/106\.3 in/,/106\.2832 in/,/-0\.0168 in/,/Numerical tolerance 0\.05 in/]
      };
      for(const re of figures[id])assert.match(spanText,re,id+' '+spanText);
      await shot('span-'+id);
      console.log(id,n.join('/'));
    }
    await visit(mazda,'&part=rearAxle&isolate=rearAxle&spread=65&mode=parts');
    await p.waitForSelector('#ws-spread');assert.equal(await p.inputValue('#ws-spread'),'65');
    await shot('axle');
    await p.click('[data-act=tab][data-value=verify]');
    await p.waitForSelector('.wv-measure');
    const spanText=await p.innerText('.wv-measure');
    assert.match(spanText,/125 in/);
    assert.match(spanText,/124\.9956 in/);
    assert.match(spanText,/-0\.0044 in/);
    assert.match(spanText,/Numerical tolerance 0\.05 in/);
    assert.match(spanText,/This span does not grade the rear axle/);
    assert.equal(await p.locator('.wv-total dd').nth(0).innerText(),await p.locator('.wv-total dd').nth(2).innerText());
    await shot('span');
    await visit(mazda,'&part=cluster&mode=diagnose&case=case-9');
    await p.waitForSelector('#ws-case');
    assert.equal(await p.inputValue('#ws-case'),'case-9');
    await choose('yes');
    assert.equal(await support(),'conflict');
    assert.match(await p.innerText('#ws-info .ws-branch-evidence:visible'),/Fig. 30/);
    await shot('diagnostic-conflict');
    await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)};});
    await p.reload();await p.waitForSelector('.ws-fallback #wv-kind');
    assert.equal(await p.locator('#ws-text-part [data-support=conflict]').count(),2);
    await p.selectOption('#wv-kind','Dimension');
    assert.equal(await p.locator('.wv-results article').count(),1);
    assert.match(await p.innerText('.wv-results'),/125 in recorded/);
    await p.selectOption('#wv-kind','Component');await p.fill('#wv-search','wrist pin');
    await p.locator('[data-wv-pick="wrist-pin-1"]').click();
    assert.match(await p.innerText('#ws-text-part'),/Wrist pin/);
    await shot('directory');
    await p.selectOption('#ws-car',kia);
    await p.waitForFunction(k=>window.activeVehicleProfile?.id===k&&document.querySelector('.ws-fallback #wv-kind'),kia);
    await p.selectOption('#wv-kind','Terminal');
    assert.equal(await p.locator('.wv-results article').count(),10);
    await p.fill('#wv-search','CF11');
    await p.click('.wv-results [data-route="interlock"]');
    assert.equal(await p.locator('#ws-text-part .ws-terminal').count(),10);
    await p.click('#ws-text-part [data-cavity="3"]');
    await p.click('#ws-text-part [data-pin-note="3"] [data-hw-pick="parkSwitch"]');
    assert.match(await p.innerText('#ws-text-part'),/Park position switch/);
    await p.click('#ws-text-part [data-hw-pick="shiftConnector"]');
    assert.equal(await p.locator('#ws-text-part [data-cavity]').count(),8);
    assert.deepEqual(errors,[]);console.log('check-release: PASS',url);
  }finally{await b.close();}
}
const run=()=>review().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
if(process.env.TARGET_URL)run();else server.listen(0,'127.0.0.1',run);
