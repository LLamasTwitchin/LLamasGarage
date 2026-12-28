const fs=require('fs'), http=require('http'), path=require('path'),assert=require('node:assert/strict'), {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), server=http.createServer((req,res)=>{
 const part=new URL(req.url,'http://localhost').pathname;
 const file=path.resolve(root,part.replace(/^\/LLamasGarage\//,'')+(part.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||file.split(path.sep).includes('.git')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.pdf':'application/pdf'})[path.extname(file)]||'text/plain');
 fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
 const base='http://127.0.0.1:'+server.address().port+'/LLamasGarage/';
 const b=await chromium.launch({executablePath:process.env.PWEXE,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:990}});
 const errors=[];p.on('pageerror',e=>{console.log('error',e.message.slice(0,180));errors.push(e.message)});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
 p.setDefaultTimeout(30000);
 const open=async(url)=>{await p.goto(base+url,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready)};

 const dir=process.env.CAPTURE_DIR;
 if(dir)fs.mkdirSync(dir,{recursive:true});
 await p.emulateMedia({reducedMotion:'reduce'});
 // Instrument only this local test session. No telemetry or debug API ships.
 await p.addInitScript(()=>{
   let view;
   Object.defineProperty(window,'WorkshopView',{get:()=>view,set:api=>{
     view={mount(...a){window.reviewModel=a[1];return window.reviewEngine=api.mount(...a);}};
   }});
 });
 const act=(a,value='')=>'#workbench [data-act="'+a+'"]'+(value?'[data-value="'+value+'"]':'');
 const click=(a,k)=>p.locator(act(a,k)+':visible').first().click();
 const settled=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 const take=async(name,clip)=>{
   await settled();
   if(dir)await p.screenshot({path:path.join(dir,name+'.jpg'),quality:88,clip});
 };
 const runs=[],inventory={
 'kia-sorento-2011':['mount-bolt','interlock',18,7],
 'mazda-b4000-1994':['joint-bolt-1','gauge',0,4],
 'jeep-grand-cherokee-2004':['rail-bolt-1','idle',0,2],
 'chevy-equinox-2012':['coil-bolt-1','fan',0,3],
 'dodge-grand-caravan-2012':['throttle-bolt-1','start',59,15]};
 for(const [id,[demo,trace,fuses,guides]] of Object.entries(inventory)){
   const make=id.split('-')[0],name=make+'-';
   await open('index.html?qa='+make+'#vehicle='+id+'&section=simulator');
   assert.equal(await p.evaluate(()=>activeVehicleProfile.id),id);
   const el=p.locator('#scene-wrap');
   await el.evaluate(e=>e.scrollIntoView({block:'center'}));
   await take(name+'exterior',await el.boundingBox());
   const start=Date.now();
   await p.click('#ws-launch');
   await p.waitForSelector('#ws-spread');
   await settled();
   const first=Date.now()-start;
   const totals=await p.evaluate(()=>{
     const cfg=WorkshopData.catalog(activeVehicleProfile.id,activeVehicleProfile);
     for(const path of cfg.circuits)for(const ref of path.protectedBy)if(!cfg.fuses.includes(ref))throw Error('Foreign protection row');
     return [cfg.fuses.length,activeVehicleProfile.data.guides.length,new Set(cfg.circuits.flatMap(c=>c.protectedBy)).size,cfg.fuses.filter(f=>f.amp).length];
   });
   assert.deepEqual(totals.slice(0,2),[fuses,guides]);
   await take(name+'exploded');
   await click('restore');await p.selectOption('#ws-camera','engine');await take(name+'underhood');
   await p.selectOption('#ws-camera','bottom');await take(name+'underside');
   await p.selectOption('#ws-camera','quarter');await click('xray');await take(name+'xray');
   await click('example');assert(p.url().includes('part='+demo));
   assert((await p.locator('.ws-spec a').first().getAttribute('href')).startsWith('https://'));
   assert((await p.textContent('#ws-info')).includes('Access dependencies'));
   await take(name+'isolation');
   // Use the actual projected bolt tip to test 3D ray selection.
   const point=await p.evaluate(()=>{
     const line=document.querySelector('.ws-lines line'),rect=document.querySelector('.ws-stage canvas').getBoundingClientRect();
     return [rect.x+Number(line.getAttribute('x2')),rect.y+Number(line.getAttribute('y2'))];
   });
   await p.evaluate(()=>{reviewEngine.state.selected=reviewModel.items.get(reviewEngine.state.selected).parent});
   await p.mouse.click(...point);
   assert.equal(await p.evaluate(()=>reviewEngine.state.selected),demo,'ray pick '+make);
   await click('mode','electric');await p.selectOption('#ws-circuit',trace);
   await take(name+'electrical');
   if(fuses){
     const k=make==='kia'?'interlock|4WD':'start|J17';
     await p.selectOption('#ws-protection',k);
     assert.equal(await p.evaluate(()=>reviewEngine.state.selected),'distribution');
   }else assert.equal(await p.locator('#ws-protection').count(),0);
   await p.selectOption('#ws-fault','supply');
   assert.equal(await p.locator(act('play')).count(),0);
   await p.selectOption('#ws-fault','return');await p.selectOption('#ws-fault','normal');
   await click('mode','diagnose');await p.selectOption('#ws-case','case-1');await click('answer','yes');
   await take(name+'diagnostic');await click('confirm','no');assert((await p.textContent('#ws-decision')).includes('Revisit'));
   await click('mode','flow');await p.selectOption('#ws-flow','drive');await click('step');
   if(make==='kia')await take('kia-flow');
   await click('mode','motion');await click('step');
   assert.equal(await p.evaluate(()=>reviewEngine.state.phase),90);
   if(make==='kia')await take('kia-cycle');
   await click('mode','parts');
   if(make==='kia'){
     await click('settings');await click('ghost');await click('fasteners');
     await p.selectOption('#ws-plane','x');await p.selectOption('#ws-quality','medium');
     await click('settings');await click('restore');await click('mode','parts');
   }
   await settled();
   const metrics=await p.evaluate(async()=>{
     const e=reviewEngine,c=document.querySelector('.ws-stage canvas'),gl=c.getContext('webgl2')||c.getContext('webgl'),ext=gl.getExtension('WEBGL_debug_renderer_info');
     const next=()=>new Promise(r=>requestAnimationFrame(r));
     const memory=()=>[e.info.memory.geometries,e.info.memory.textures,e.info.programs.length];
     const slider=document.querySelector('#ws-spread');
     const sample=async()=>{const begin=await next();for(let i=0;i<12;i++){
       slider.value=i%2?68:55;slider.dispatchEvent(new Event('input',{bubbles:true}));await next();
     }gl.finish();return Math.round(performance.now()-begin)};
     const duration=await sample(),before=memory();await sample();const after=memory();
     return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable',size:c.width+'x'+c.height,frames:12,duration,before,after,calls:e.info.render.calls,triangles:e.info.render.triangles};
   });
   assert.deepEqual(metrics.after,metrics.before);
   console.log(make,first,totals,metrics.duration,metrics.after);
   runs.push({make,first,totals,...metrics});
   if(dir)fs.writeFileSync(path.join(dir,'metrics.json'),JSON.stringify(runs,null,2));
   await click('close');assert(!p.url().includes('part='));
 }
 const ref='index.html#vehicle=kia-sorento-2011&section=simulator&part=mount-bolt&mode=parts';
 await open(ref);
 await p.waitForSelector('.ws-spec');await click('task');await click('star');await click('tab','notes');
 await p.fill('#ws-notes','Private test <b>literal</b>');
 await p.reload();await click('tab','notes');
 assert.equal(await p.inputValue('#ws-notes'),'Private test <b>literal</b>');
 await click('tab','card');
 await p.setViewportSize({width:390,height:850});await take('phone');
 assert(await p.evaluate(()=>document.querySelector('#workbench').scrollWidth<=innerWidth));
 await p.setViewportSize({width:820,height:980});await take('tablet');
 await p.setViewportSize({width:1440,height:990});
 await p.fill('#ws-find','P0505');const result=p.locator('a.ws-match').first();
 assert((await result.getAttribute('href')).includes('jeep-grand-cherokee-2004'));
 await result.click();await p.waitForFunction(()=>window.activeVehicleProfile?.id==='jeep-grand-cherokee-2004'&&document.querySelector('#ws-case'));
 assert((await p.textContent('#ws-info')).includes('P0505'));
 await click('tab','notes');assert.equal(await p.inputValue('#ws-notes'),'');
 await p.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;});
 await p.waitForFunction(()=>navigator.serviceWorker.controller);
 await p.context().setOffline(true);await open('tools.html#ohm');await open(ref);await p.waitForSelector('.ws-spec');assert(p.url().includes('mount-bolt'));
 assert.equal(await p.evaluate(()=>activeVehicleProfile.id),'kia-sorento-2011');
 await p.context().setOffline(false);
 await p.addInitScript(()=>{const ctx=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:ctx.call(this,t,...args)};});
 await p.reload();await p.waitForSelector('.ws-fallback');await click('close');
 assert(await p.isVisible('#scene-wrap'));
 assert.deepEqual(errors,[]);
 console.log('check-explorer-browser: PASS',b.version());
 }finally{await b.close();server.close()}
});
