'use strict';
// The test server binds only to loopback. Instrument this test page, never production.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const {server}=require('./workshop-test-server.cjs');
const dir=process.env.CAPTURE_DIR;
if(dir)fs.mkdirSync(dir,{recursive:true});
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({executablePath:process.env.PWEXE,args:['--enable-unsafe-swiftshader']});
 const base='http://127.0.0.1:'+server.address().port+'/LLamasGarage/index.html';
 try{
  const errors=[],p=await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce',serviceWorkers:'block'});
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addInitScript(()=>{
    let api;
    Object.defineProperty(window,'WorkshopView',{get:()=>api,set:v=>{api={mount(...a){
      window.model=a[1];return window.engine=v.mount(...a);
    }}}});
  });
  const action=(act,v)=>p.locator('#workbench [data-act="'+act+'"]'+(v?'[data-value="'+v+'"]':'')+':visible').first().click();
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const capture=async(name,stage=false)=>{
    await settle();
    if(!dir||process.env.CAPTURE_PRESETS_ONLY&&!/-view-(frontAxle|rearAxle|gearbox)$/.test(name))return;
    const opts={path:path.join(dir,name+'.jpg'),quality:92};
    if(stage)await p.locator('.ws-stage').screenshot(opts);else await p.screenshot(opts);
  };
  const mazda='mazda-b4000-1994';
  const visit=async(vehicle,part='vehicle',extra='')=>{
    await p.goto(base+'?test='+vehicle+'-'+part+'#vehicle='+vehicle+'&section=simulator&mode=parts&part='+part+extra);
    await p.waitForSelector('#ws-spread');
    await settle();
  };
  await visit(mazda);
  const ids=await p.evaluate(()=>Object.keys(WorkshopData.setups));
  for(const id of ids){
    const make=id.split('-')[0];
    await visit(id,'vehicle','&tab=verify');
    await p.click('#wv-overlay');
    await capture(make+'-verification');
    for(const field of ['identity','specification','procedure','geometry','location']){
      await p.selectOption('#wv-field',field);
      const grades=await p.locator('.wv-grades button:enabled').evaluateAll(els=>els.map(el=>el.dataset.wvGrade));
      for(const grade of grades){
        await p.click('[data-wv-grade="'+grade+'"]');
        const [count,n,wrong]=await p.evaluate(g=>{
          const parts=model.parts.filter(o=>o.visible);
          const mismatch=parts.filter(o=>engine.state.verification.lookup(o.userData.owner)!==g||
            !o.material.color.equals(new THREE.Color(WorkshopVerification.colors[g])));
          return [new Set(parts.map(o=>o.userData.owner)).size,Number(document.querySelector('[data-wv-grade="'+g+'"] b').innerText),mismatch.length];
        },grade);
        assert.equal(count,n);assert.equal(wrong,0);
      }
    }
    if(id===mazda){
      await p.click('[data-wv-kind="Conflict"]');await p.fill('#wv-search','8.5');
      assert.equal(await p.locator('.wv-results article').count(),1);
    }
    await action('restore');
    await visit(id,'rotating','&isolate=rotating&spread=0');
    await capture(make+'-crank-train');
    await visit(id,'piston-1','&isolate=piston-1&spread=85');
    await capture(make+'-piston');
    await action('restore');
    for(const angle of ['quarter','rearQuarter','driver','passenger','front','rear','top','bottom','engine','interior','dashboard','frontAxle','rearAxle','gearbox','power']){
      await p.selectOption('#ws-camera',angle);
      assert(await p.evaluate(()=>model.parts.some(o=>o.visible)&&engine.pose().eye.every(Number.isFinite)));
      if(angle==='frontAxle'||angle==='rearAxle'){
        const end=angle==='frontAxle'?'front':'rear';
        const visible=await p.evaluate(()=>[...new Set(model.parts.filter(o=>o.visible).map(o=>o.userData.owner))]);
        for(const side of ['left','right']){
          const tag=end+'-'+side;
          if(make==='mazda'&&end==='rear')assert(visible.includes(tag+'-drum'));
          else assert(visible.some(k=>k.startsWith(tag+'-')&&/brake|rotor|caliper/.test(k)),tag+' missing brake');
          assert(!visible.some(k=>k.startsWith((end==='front'?'rear':'front')+'-'+side+'-')));
        }
        assert.equal(visible.includes('cv-left'),end==='front'&&['dodge','kia','chevy'].includes(make));
      }
      await capture(make+'-view-'+angle,true);
    }
    const part=id===mazda?'rearAxle':'front-left-brake';
    await visit(id,part,'&isolate='+part+'&spread=0');
    await capture(make+'-assembled');
    await action('spread');
    assert.equal(await p.evaluate(()=>engine.state.fraction),1);
    await capture(make+'-expanded');
    await action('spread');
    assert(await p.evaluate(()=>[...model.items.values()].every(n=>n.group.position.distanceTo(n.base)<1e-7)));
    await action('member');await action('compare');await action('clear-view');await action('unpin');
    await action('mode','electric');await p.selectOption('#ws-fault','ground');
    const low=await p.innerText('#ws-reading');
    await p.selectOption('#ws-fault','normal');assert(parseFloat(low)<parseFloat(await p.innerText('#ws-reading')));
    await p.selectOption('#ws-fault','return');await p.selectOption('#ws-test','ohms');
    await p.selectOption('#ws-black','4');assert.match(await p.innerText('#ws-reading'),/OL/);
    await action('mode','diagnose');await p.fill('#ws-observed','Bench note for '+make);
    await p.selectOption('#ws-outcome','Inconclusive');await p.reload();await p.waitForSelector('#ws-observed');
    assert.equal(await p.inputValue('#ws-observed'),'Bench note for '+make);
    assert.equal(await p.inputValue('#ws-outcome'),'Inconclusive');
    console.log(make,'filters, 15 views, reassembly, pins, meter, diagnostic persistence PASS');
  }
  for(const [part,value] of [['carrier',100],['diff',68],['rearAxle',65],['shaft',0],['joint',0],['rear-left-brake',100]]){
    await visit(mazda,part,'&isolate='+part+'&spread='+value);
    assert.equal(await p.evaluate(()=>engine.state.isolated),part);
    await capture('mazda-detail-'+part);
  }
  await action('mode','differential');await action('step');
  assert(await p.evaluate(()=>{
    const left=model.items.get('side-gear-left').group.rotation.x,right=model.items.get('side-gear-right').group.rotation.x;
    return left===-right&&right>0&&Math.abs(model.items.get('carrier').group.rotation.x-Math.PI/12)<1e-7;
  }));
  await capture('mazda-differential');
  await p.selectOption('#ws-bias','0');await action('step');
  assert.equal(await p.evaluate(()=>model.items.get('spider-upper').group.rotation.y===0),true);
  await action('example');await action('service','5');assert.match(await p.innerText('#ws-info'),/Indexing/);
  await action('service','3');assert.equal(await p.evaluate(()=>engine.state.selected),'center-yoke');
  await action('example');await action('connections');
  assert(await p.evaluate(()=>model.items.get('joint-bolt-1').mates.every(id=>engine.canShow(id))));
  await action('settings');await action('save-view');await action('undo');
  assert(await p.evaluate(()=>!engine.state.only));await action('redo');
  assert(await p.evaluate(()=>!!engine.state.only));await action('settings');
  await action('restore');await action('settings');await action('load-view');
  assert.equal(await p.evaluate(()=>engine.state.selected),'joint-bolt-1');
  await action('settings');await action('mode','electric');await p.selectOption('#ws-fault','ground');
  await capture('mazda-meter');
  await p.setViewportSize({width:390,height:850});await visit(mazda,'vehicle','&tab=verify');
  assert(await p.evaluate(()=>document.querySelector('#workbench').scrollWidth<=innerWidth));
  await capture('verification-mobile');
  await p.click('#wv-overlay');await p.click('[data-wv-grade="B"]');await action('jump','center');
  await capture('overlay-mobile');
  assert.deepEqual(errors,[]);console.log('check-engineering-browser: PASS',browser.version());
 }finally{await browser.close();server.close()}
});
