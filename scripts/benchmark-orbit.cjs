const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PWEXE});
 try{
 const p=await b.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'});p.setDefaultTimeout(7000);
 p.on('pageerror',e=>console.log('ERROR',e.message));
 await p.addInitScript(()=>{let api;Object.defineProperty(window,'WorkshopView',{get:()=>api,set:v=>api={mount(...a){window.eng=v.mount(...a);return eng}}})});
 const url=pathToFileURL(path.resolve('index.html')).href;
 const runs=[];
 for(const id of ['mazda-b4000-1994','kia-sorento-2011','jeep-grand-cherokee-2004','chevy-equinox-2012','dodge-grand-caravan-2012']){
 const t=Date.now();await p.goto(url+'?bench='+id+'#vehicle='+id+'&section=simulator&part=vehicle&mode=parts&spread=0');
 await p.waitForSelector('#ws-spread');const load=Date.now()-t;
 await p.selectOption('#ws-camera','quarter');
 const data=await p.evaluate(async()=>{
 const gl=document.querySelector('.ws-stage canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
 const raf=()=>new Promise(r=>requestAnimationFrame(r));
 const pose=eng.pose(),count=100;
 const render=i=>{const a=.065*i,c=Math.cos(a),s=Math.sin(a),[x,y,z]=pose.eye.map((v,k)=>v-pose.target[k]);eng.restorePose({eye:[c*x+s*z,y,c*z-s*x].map((v,k)=>v+pose.target[k]),target:pose.target})};
 for(let i=0;i<12;i++){render(i);await raf()}
 gl.finish();const t=performance.now(),frames=eng.stats.frames;let last=t;const ms=[];
 for(let i=0;i<count;i++){render(i+12);await raf();const now=performance.now();ms.push(now-last);last=now}
 gl.finish();const duration=performance.now()-t,n=eng.stats.frames-frames;ms.sort((a,b)=>a-b);
 return {renderer:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),canvas:[gl.drawingBufferWidth,gl.drawingBufferHeight],frames:n,ms:duration,fps:1000*n/duration,p95:ms[94],heap:performance.memory?.usedJSHeapSize,calls:eng.info.render.calls,triangles:eng.info.render.triangles};
 });runs.push({id,load,...data});console.log(id,load,data.fps);
 }
 if(process.env.CAPTURE_DIR){fs.mkdirSync(process.env.CAPTURE_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.CAPTURE_DIR,'orbit.json'),JSON.stringify(runs,null,2))}else console.table(runs);
 }finally{await b.close()}
})()
