'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {server}=require('./workshop-test-server.cjs');
const dir=process.env.CAPTURE_DIR;
server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.PWEXE,args:['--enable-unsafe-swiftshader']});
    const page=await browser.newPage({viewport:{width:1440,height:990},reducedMotion:'reduce'});
    const errors=[];
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.copied=url;}}}));
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const visit=(id,q)=>page.goto('http://127.0.0.1:'+server.address().port+'/LLamasGarage/?qa='+id+'#vehicle='+id+'&section=simulator&'+q);
    const snap=async name=>{
      if(!dir)return;
      fs.mkdirSync(dir,{recursive:true});
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      await page.screenshot({path:path.join(dir,name+'.jpg'),quality:90});
    };
    page.setDefaultTimeout(18000);
    for(const id of ['kia-sorento-2011','mazda-b4000-1994','jeep-grand-cherokee-2004','chevy-equinox-2012','dodge-grand-caravan-2012']){
      await visit(id,'part=rotating&mode=motion&angle=270');
      assert.match(await page.innerText('#ws-angle'),/270°.*135°/);
      assert.match(await page.innerText('.ws-stroke'),/Compression/);
      if(!id.startsWith('kia'))continue;
      const scrub=page.locator('#ws-crank');
      for(const [i,label] of ['Intake','Compression','Power','Exhaust'].entries()){
        await page.click('[data-act=stroke][data-value="'+i+'"]');
        assert.equal(await scrub.inputValue(),String(i*180+90));
        assert.equal(await page.innerText('[data-act=stroke][aria-pressed=true]'),label);
        if(i===0)await snap('Kia-cycle');
      }
      const bounds=await scrub.boundingBox();
      await page.mouse.move(bounds.x+15,bounds.y+bounds.height/2);
      await page.mouse.down();
      await page.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2,{steps:5});
      assert(page.url().includes('angle=630'));
      await page.mouse.up();
      assert.equal(new URLSearchParams(page.url().split('#')[1]).get('angle'),await scrub.inputValue());
      await scrub.press('Home');await scrub.press('ArrowRight');
      assert.match(await page.innerText('#ws-angle'),/1°.*0\.5°/);
      await scrub.press('End');assert.equal(await scrub.inputValue(),'719');
      await page.click('[data-act=step]');assert.equal(await scrub.inputValue(),'89');
      await page.click('[data-act=play]');await page.waitForFunction(()=>document.querySelector('#ws-crank').value!=='89');
      await page.click('[data-act=play]');
      const at=await scrub.inputValue();
      assert.equal(new URLSearchParams(page.url().split('#')[1]).get('angle'),at);
      await page.reload();assert.equal(await scrub.inputValue(),at);
      await page.click('[data-act=play]');
      await page.click('[data-act=copy]');
      assert.equal(await page.evaluate(()=>window.copied),page.url());
      assert.equal(new URLSearchParams(page.url().split('#')[1]).get('angle'),await scrub.inputValue());
      assert.equal(await page.innerText('[data-act=play]'),'Play');
      await page.setViewportSize({width:390,height:844});
      await page.click('[data-act=stroke][data-value="2"]');
      assert(await page.evaluate(()=>document.querySelector('#workbench').scrollWidth<=innerWidth));
      await snap('Kia-phone');await page.setViewportSize({width:1440,height:990});
    }
    await visit('dodge-grand-caravan-2012','part=vehicle&mode=parts&tab=verify&dimension=height');
    const height=page.locator('[data-act=wheelbase][data-value=height]');
    await page.waitForSelector('.ws-wheelbase text');
    assert.equal(await height.getAttribute('aria-pressed'),'true');
    assert.match(await page.innerText('.wv-measure:has([data-value=height])'),/1725 mm/);
    await height.scrollIntoViewIfNeeded();await snap('Dodge-height');
    await page.click('[data-act=wheelbase]:not([data-value])');
    assert(page.url().includes('dimension=wheelbase'));
    await height.click();assert(page.url().includes('dimension=height'));
    await page.click('[data-act=settings]');
    await page.click('[data-act=units]');
    await page.waitForFunction(()=>/ in/.test(document.querySelector('.ws-wheelbase text').textContent));
    assert.match(await page.textContent('.ws-wheelbase text'),/67\.9\d* in/);
    assert.deepEqual(errors,[]);console.log('check-cycle-browser: PASS');
  }catch(e){console.error(e);process.exitCode=1}
  finally{if(browser)await browser.close();server.close();}
});
