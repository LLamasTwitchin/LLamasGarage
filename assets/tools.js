'use strict';
const $=s=>document.querySelector(s), view=$('#tool');
const fmt=n=>Number.isFinite(n)?String(Number(n.toPrecision(8))):'Out of range';
const key=k=>'llamasgarage:tools:'+k;
function read(k,fallback){try{return JSON.parse(localStorage.getItem(key(k)))??fallback}catch{return fallback}}
function write(k,value){try{localStorage.setItem(key(k),JSON.stringify(value));return true}catch{return false}}
function make(tag,text,parent){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const tools={
 ohm(){
  view.innerHTML='<p>Enter two positive values for a resistive DC load. The other two update automatically.</p><div class="grid" id="inputs"></div><p id="feedback" aria-live="polite"></p><div class="grid" id="results"></div><div class="row"><button id="reset">Clear</button><a href="./bench/formulas.html">Full formula sheet ↗</a><a href="./bench/electrical-formulas.png" download>Download PNG ↓</a></div>';
  const labels=['Voltage (V)','Current (A)','Resistance (Ω)','Power (W)'];
  const fields=labels.map((label,i)=>{
   const input=make('input','',make('label',label,$('#inputs')));
   input.type='number';input.step='any';input.min='0';input.placeholder='—';
   input.value=['12','','6',''][i];input.oninput=solve;return input;
  });
  function solve(){
   const vals=fields.map(f=>f.valueAsNumber),bits=fields.map(f=>f.value?'1':'0').join('');
   const [v,i,r,w]=vals;
   const [volts,amps]=({'1100':[v,i],'1010':[v,v/r],'1001':[v,w/v],'0110':[i*r,i],'0101':[w/i,i],'0011':[Math.sqrt(w*r),Math.sqrt(w/r)]})[bits]||[];
   const numbers=[volts,amps,volts/amps,volts*amps];
   $('#results').replaceChildren();
   const valid=n=>Number.isFinite(n)&&n>0;
   if(fields.some(f=>f.validity.badInput||f.value&&!valid(f.valueAsNumber))||!numbers.every(valid)){
    $('#feedback').textContent='Fill exactly two fields with positive numbers within range.';return;
   }
   $('#feedback').textContent='V = I × R     ·     P = V × I';
   numbers.forEach((n,k)=>{const box=make('div',labels[k],$('#results'));box.className='box';make('output',fmt(n),box)});
  }
  $('#reset').onclick=()=>{fields.forEach(f=>f.value='');solve();fields[0].focus()};solve();
 },
 units(){
  const conversions=[
   ['Inches','Millimeters',25.4],['Feet','Meters',0.3048],['Pounds','Kilograms',0.45359237],
   ['Pound-feet','Newton-meters',1.3558179483314],['US gallons','Liters',3.785411784],
   ['PSI','kPa',6.894757293],['Celsius','Fahrenheit',1.8,32],['Miles','Kilometers',1.609344]
  ];
  view.innerHTML='<div class="box"><label>Conversion<select id="pair"></select></label><div class="row"><button id="swap">⇄ Swap units</button></div><label><span id="src"></span><input id="amount" value="1" type="number" step="any"></label><p id="target"></p><output aria-live="polite"></output></div>';
  for(const [a,b] of conversions)make('option',a+' ↔ '+b,$('#pair'));
  let rev=false;
  function calc(){const [a,b,k,c=0]=conversions[$('#pair').selectedIndex],x=$('#amount').valueAsNumber;$('#src').textContent=rev?b:a;$('#target').textContent=rev?a:b;$('output').textContent=Number.isFinite(x)?fmt(rev?(x-c)/k:x*k+c):'—'}
  $('#swap').onclick=()=>{rev=!rev;calc()};$('#amount').oninput=$('#pair').onchange=calc;calc();
 },
 commands(){
  const list=[['Get-ComputerInfo','Windows version and hardware overview'],['Get-PhysicalDisk','Storage device type and reported health'],['Get-Volume','Drive letters, file systems and free space'],['Get-CimInstance Win32_PhysicalMemory','RAM modules and configured speeds'],['Get-NetAdapter','Network adapters and link rates'],['Get-NetIPConfiguration','Local IP configuration and gateways'],['Get-Service SharedAccess','Internet Connection Sharing service status'],['Get-CimInstance Win32_VideoController','Display adapters and driver versions'],['Get-CimInstance Win32_Processor','CPU model and core counts'],['Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 Name, WorkingSet64','Ten processes using the most physical memory'],['powercfg.exe /getactivescheme','Current power plan'],['Get-Date','Current date and local time']];
  view.innerHTML='<p>Read-only PowerShell commands. Review output for personal details before sharing it.</p><input type="search" aria-label="Search commands" placeholder="Search RAM, disk, IP…"><div id="list"></div>';
  function show(){
   const listEl=$('#list');listEl.replaceChildren();
   for(const [code,label] of list.filter(pair=>pair.join(' ').toLowerCase().includes($('input').value.toLowerCase()))){
    const box=make('div','',listEl);box.className='box';make('code',code,box);make('p',label,box);
    const copy=make('button','Copy command',box);
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(code);copy.textContent='Copied'}catch{getSelection().selectAllChildren(box.firstChild);copy.textContent='Press Ctrl+C'}};
   }
   if(!listEl.children.length)make('p','No matching commands.',listEl);
  }
  $('input').oninput=show;show();
 },
 store(){
  view.innerHTML='<p>Your checklist stays in this browser.</p><form class="row"><input id="item" aria-label="New item" placeholder="Item, size, quantity…" maxlength="200" required><button class="primary">Add item</button></form><div id="list"></div><p id="total" role="status"></p>';
  const items=read('store',[]);
  function draw(){
   const list=$('#list');list.replaceChildren();
   items.forEach((item,i)=>{
    const row=make('div','',list);row.className='entry';const label=make('label','',row);
    const check=make('input','',label);check.type='checkbox';check.checked=item.done;label.append(' '+item.text);
    check.onchange=()=>{item.done=check.checked;save()};
    make('button','Remove',row).onclick=()=>{items.splice(i,1);draw();save()};
   });message();
  }
  function message(){ $('#total').textContent=items.filter(x=>x.done).length+' of '+items.length+' checked' }
  function save(){message();if(!write('store',items))$('#total').textContent+=' · Changes are temporary'}
  $('form').onsubmit=e=>{e.preventDefault();const text=$('#item').value.trim();if(!text)return;items.push({text,done:false});draw();save();$('#item').value='';$('#item').focus()};draw();
 },
 notes(){
  view.innerHTML='<p>Keep part numbers, measurements or reminders on this device. Anyone using this browser profile can see them.</p><textarea aria-label="Workshop notes" rows="11"></textarea><div class="row"><button>Export text file</button><span role="status"></span></div>';
  const area=$('textarea');area.value=read('notes','');
  area.oninput=()=>{$('[role=status]').textContent=write('notes',area.value)?'Saved on this device':'Storage unavailable · Export to keep your notes'};
  $('button').onclick=()=>{const a=document.createElement('a');a.download='garage-notes.txt';a.href=URL.createObjectURL(new Blob([area.value],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
 },
 parts(){
  const categories=['CPU','Motherboard','RAM','GPU','Storage','Power supply','Case & cooling','Other'];
  view.innerHTML='<p>Compare two budgets in USD. Enter the cost for each component. Empty fields count as zero.</p><div id="builds" class="grid"></div><output id="gap"></output>';
  const sums=[];
  for(const name of ['Build A','Build B']){
   const box=make('div','',$('#builds'));box.className='box';make('h3',name,box);
   const total=make('output','$0',box);
   const inputs=categories.map(cat=>{const f=make('input','',make('label',cat,box));f.type='number';f.min='0';f.step='0.01';f.placeholder='0.00';f.setAttribute('aria-label',name+' '+cat);return f});
   sums.push(()=>{const val=inputs.some(f=>!f.validity.valid)?NaN:inputs.reduce((a,f)=>a+Math.round((f.valueAsNumber||0)*100),0)/100;total.textContent=Number.isFinite(val)?money(val):'Check costs';return val});
  }
  view.oninput=()=>{const [a,b]=sums.map(fn=>fn());$('#gap').textContent=!Number.isFinite(a-b)?'Use positive prices to the nearest cent.':a===b?'Same cost':(a<b?'Build A':'Build B')+' saves '+money(Math.abs(a-b))};
  return ()=>view.oninput=null;
 },
 timer(){
  view.innerHTML='<div class="box"><label>Minutes · Enter 0 for a stopwatch<input type="number" value="5" step="any" min="0"></label><div class="row"><button class="primary" id="run">Start</button><button id="reset">Reset</button></div><output></output></div><p>Keep this tab open. The timer uses a visual alert.</p>';
  let start=0,elapsed=0,running=false,limit=0;
  function tick(){
   if($('#run').disabled)return;
   const spent=elapsed+(running?Date.now()-start:0);
   const t=limit?Math.ceil((limit-spent)/1000):Math.floor(spent/1000);
   if(limit&&t<=0){running=false;elapsed=limit;$('output').textContent='Time’s up';$('#run').textContent='Restart';return}
   $('output').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  }
  function reset(){running=false;elapsed=0;limit=Number($('input').value)*60000;$('#run').disabled=!$('input').validity.valid||!Number.isFinite(limit);$('#run').textContent='Start';if($('#run').disabled)$('output').textContent='Check minutes';else tick()}
  $('#reset').onclick=$('input').oninput=reset;
  $('#run').onclick=()=>{if(running){elapsed+=Date.now()-start;running=false;$('#run').textContent='Resume'}else{if(limit&&elapsed>=limit)elapsed=0;start=Date.now();running=true;$('#run').textContent='Pause'}tick()};
  reset();const handle=setInterval(tick,200);return ()=>clearInterval(handle);
 },
 screen(){
  view.innerHTML='<p>Choose a solid color to inspect your display. Click the panel or press Escape to leave full screen.</p><div class="row" id="colors"></div><div id="swatch"></div><div class="row"><button id="full">Full screen</button><span id="notice"></span></div>';
  const swatch=$('#swatch');
  for(const [name,color] of Object.entries({White:'#fff',Black:'#000',Gray:'#808080',Red:'#f00',Green:'#0f0',Blue:'#00f'})){
   const btn=make('button',name,$('#colors'));btn.onclick=()=>{swatch.style.background=color;$('#notice').textContent=name};
  }
  $('#colors button').click();$('#full').onclick=async()=>{try{await swatch.requestFullscreen()}catch{$('#notice').textContent='Full screen unavailable here'}};swatch.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen()};
 },
 sound(){
  view.innerHTML='<p>Select up to nine audio clips from this device. Press keys 1–9 or tap a pad to play. Clips stay local.</p><input aria-label="Choose sounds" type="file" multiple accept="audio/*"><div id="pads"></div><button>Stop</button><p role="status"></p>';
  let clips=[],active=null;
  function stop(){if(active){active.pause();active.currentTime=0;active=null}$('.playing')?.classList.remove('playing')}
  function clear(){stop();clips.forEach(c=>URL.revokeObjectURL(c.src));clips=[];$('#pads').replaceChildren()}
  $('button').onclick=stop;
  $('input').onchange=e=>{
   clear();$('[role=status]').textContent='';
   for(const file of Array.from(e.target.files).slice(0,9)){
    const clip=new Audio(URL.createObjectURL(file));clips.push(clip);
    const pad=make('button',clips.length+' · '+file.name,$('#pads'));
    pad.onclick=()=>{stop();active=clip;pad.classList.add('playing');clip.play().catch(()=>{if(active===clip){stop();$('[role=status]').textContent='Could not play this audio format.'}})};
    clip.onended=()=>{if(active===clip)stop()};
   }
  };
  const key=e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-9]$/.test(e.key))$('#pads').children[+e.key-1]?.click()};
  document.addEventListener('keydown',key);return ()=>{document.removeEventListener('keydown',key);clear()};
 },
 audio(){
  view.innerHTML='<p>Choose a local track and press Play to see its frequency spectrum. Audio stays on your device.</p><input aria-label="Choose audio" type="file" accept="audio/*"><canvas width="960" height="360"></canvas><audio controls></audio><p role="status"></p>';
  const audio=$('audio'),ctx=$('canvas').getContext('2d');
  let ac,url,frame,fft;
  function draw(){
   const levels=new Uint8Array(fft.frequencyBinCount);fft.getByteFrequencyData(levels);
   ctx.clearRect(0,0,960,360);
   for(let i=0;i<80;i++){
    const h=2+levels[Math.floor(Math.pow(i/80,2)*levels.length)]*1.35;
    ctx.fillStyle='hsl('+(28+i*.65)+',88%,57%)';ctx.fillRect(i*12,355-h,9,h);
   }
   if(!audio.paused)frame=requestAnimationFrame(draw);
  }
  $('input').onchange=e=>{const f=e.target.files[0];if(!f)return;audio.pause();if(url)URL.revokeObjectURL(url);audio.src=url=URL.createObjectURL(f);$('[role=status]').textContent=f.name};
  audio.onerror=()=>{$('[role=status]').textContent='Could not load this audio format.'};
  audio.onplay=async()=>{try{if(!ac){ac=new AudioContext();fft=ac.createAnalyser();fft.fftSize=512;ac.createMediaElementSource(audio).connect(fft).connect(ac.destination)}await ac.resume();cancelAnimationFrame(frame);draw()}catch{$('[role=status]').textContent='Spectrum unavailable in this browser.'}};
  return ()=>{audio.pause();cancelAnimationFrame(frame);ac?.close();if(url)URL.revokeObjectURL(url)};
 },
 projects(){
  view.innerHTML='<p>Add your projects to Shop and search for them in the garage. Entries are stored in this browser profile. Anyone using this profile can see them.</p><form class="box"><label>Project name<input id="name" maxlength="80" required placeholder="My project"></label><label>Description<input id="desc" maxlength="120" placeholder="What it does"></label><label>HTTPS link or folder reminder<input id="where" maxlength="1024" placeholder="Optional"></label><div class="row"><button class="primary">Add project</button><button id="cancel" type="button" hidden>Cancel</button></div><span role="status"></span></form><div id="list"></div>';
  const selected=new URLSearchParams(location.search).get('project');
  const store=window.garageProjects;
  const form=$('form'),status=$('[role=status]'),list=$('#list');
  let editing='';
  function reset(){
   editing='';form.reset();$('.primary').textContent='Add project';$('#cancel').hidden=true;
  }
  function draw(){
   list.replaceChildren();
   const entries=store.list().sort((a,b)=>Number(b.id===selected)-Number(a.id===selected));
   for(const entry of entries){
    const box=make('div','',list);box.className='box';
    if(entry.id===selected)box.style.borderColor='var(--orange)';
    make('h3',entry.name,box);
    if(entry.description)make('p',entry.description,box);
    if(entry.where){
     let url;
     try{url=new URL(entry.where)}catch{}
     if(url?.protocol==='https:'&&!url.username&&!url.password){
      const link=make('a','Open '+url.hostname+' ↗',box);
      link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';
     }else make('code',entry.where,box);
    }
    const controls=make('div','',box);controls.className='row';
    make('button','Edit',controls).onclick=()=>{
     editing=entry.id;$('#name').value=entry.name;$('#desc').value=entry.description;
     $('#where').value=entry.where||'';$('#cancel').hidden=false;
     $('.primary').textContent='Save changes';status.textContent='';$('#name').focus();
    };
    const remove=make('button','Remove',controls);
    remove.onclick=()=>{
     if(remove.textContent==='Remove'){remove.textContent='Confirm removal';return}
     if(store.save(store.list().filter(p=>p.id!==entry.id))){
      if(entry.id===editing)reset();
      status.textContent='Project removed from this browser.';draw();
     }else status.textContent='Storage unavailable. No changes made.';
    };
   }
  }
  $('#cancel').onclick=reset;
  form.onsubmit=event=>{
   event.preventDefault();
   const name=$('#name').value.trim();
   if(!name){status.textContent='Enter a project name.';return}
   const item={id:editing||Date.now().toString(36),name,description:$('#desc').value.trim(),where:$('#where').value.trim()};
   const entries=store.list();
   const updated=editing?entries.map(p=>p.id===editing?item:p):[item,...entries];
   if(store.save(updated)){reset();draw();status.textContent='Saved on this device.'}
   else status.textContent='Storage unavailable. No changes made.';
  };
  draw();
 }
};
let cleanup;
function render(){
 cleanup?.();view.replaceChildren();
 const id=Object.hasOwn(tools,location.hash.slice(1))?location.hash.slice(1):'ohm';
 const current=document.querySelector('nav a[href="#'+id+'"]');
 document.querySelectorAll('nav a').forEach(a=>a.removeAttribute('aria-current'));
 current.setAttribute('aria-current','page');
 $('#heading').textContent=current.textContent;document.title=current.textContent+' | LLamasGarage';
 $('#group').textContent=['ohm','units','commands','store'].includes(id)?'Bench':'Shop';
 cleanup=tools[id]();current.scrollIntoView({inline:'nearest',block:'nearest'});window.scrollTo(0,0);
}
const from=new URLSearchParams(location.search).get('vehicle');
if(from&&/^[a-z0-9-]+$/.test(from))$('#back').href=$('#garage').href='./#vehicle='+from;
window.addEventListener('hashchange',render);
render();
