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
    assert.equal(await p.locator('.wv-results article').count(),4);
    await p.click('#wv-overlay');await p.click('[data-wv-grade=B]');
    assert(p.url().includes('grade=B'));await p.reload();
    await p.waitForSelector('#wv-overlay');
    assert.equal(await p.getAttribute('#wv-overlay','aria-pressed'),'true');
    assert.equal(await p.getAttribute('[data-wv-grade=B]','aria-pressed'),'true');
    await p.selectOption('#wv-kind','Circuit');
    await p.click('[data-route="interlock"]');
    assert.equal(await p.inputValue('#ws-circuit'),'interlock');
    assert.match(await p.innerText('#ws-info'),/F06 cavity 11/);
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
    await p.fill('#ws-observed','LOCAL OBSERVATION ONLY');
    await p.click('[data-act=tab][data-value=verify]');
    const download=p.waitForEvent('download');await p.click('.wv-export');
    const d=await download;const txt=fs.readFileSync(await d.path(),'utf8');
    assert(!txt.includes('LOCAL OBSERVATION ONLY'));
    const exported=JSON.parse(txt);
    assert.equal(exported.vehicle,kia);assert.equal(exported.counts.terminals,4);
    assert.equal(exported.counts.total,exported.components.length);
    const ids=await p.evaluate(()=>Object.keys(WorkshopData.setups));
    for(const id of ids){
      await visit(id,'&part=vehicle&mode=parts&tab=verify');
      await p.waitForFunction(k=>window.activeVehicleProfile?.id===k&&document.querySelector('.wv-total'),id);
      const n=await p.locator('.wv-total dd').allTextContents();
      assert.equal(n[0],n[2]);assert(+n[0]>140);
      console.log(id,n.join('/'));
    }
    await visit(mazda,'&part=rearAxle&isolate=rearAxle&spread=65&mode=parts');
    await p.waitForSelector('#ws-spread');assert.equal(await p.inputValue('#ws-spread'),'65');
    await shot('axle');
    await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)};});
    await p.reload();await p.waitForSelector('.ws-fallback #wv-kind');
    await p.selectOption('#wv-kind','Component');await p.fill('#wv-search','wrist pin');
    await p.locator('[data-wv-pick="wrist-pin-1"]').click();
    assert.match(await p.innerText('#ws-text-part'),/Wrist pin/);
    await shot('directory');
    await p.selectOption('#ws-car',kia);
    await p.waitForFunction(k=>window.activeVehicleProfile?.id===k&&document.querySelector('.ws-fallback #wv-kind'),kia);
    await p.selectOption('#wv-kind','Terminal');
    assert.equal(await p.locator('.wv-results article').count(),4);
    assert.deepEqual(errors,[]);console.log('check-release: PASS',url);
  }finally{await b.close();}
}
const run=()=>review().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
if(process.env.TARGET_URL)run();else server.listen(0,'127.0.0.1',run);
