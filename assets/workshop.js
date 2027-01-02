/* LLamasGarage assembly explorer. The legacy guide and canvases stay available. */
(function(){
  const profile=window.activeVehicleProfile,inventory=window.vehicleWorkshopProfiles;
  if(!profile||!window.WorkshopData?.setups[profile.id])return;
  const {catalog,setups}=window.WorkshopData,cfg=catalog(profile.id,profile);
  const dialog=document.createElement('dialog');
  dialog.id='workbench';dialog.setAttribute('aria-label','Vehicle assembly explorer');
  document.body.append(dialog);
  const $=s=>dialog.querySelector(s),all=s=>Array.from(dialog.querySelectorAll(s));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(action,label,value='',cls='')=>'<button type="button" data-act="'+action+'" data-value="'+esc(value)+'" class="'+cls+'">'+esc(label)+'</button>';
  const opt=(v,t,active)=>'<option value="'+esc(v)+'"'+(active?' selected':'')+'>'+esc(t)+'</option>';
  const key='garage-workshop-1/'+profile.id;
  let saved={stars:[],tasks:[],done:[],notes:{},results:{},quality:'auto'};
  try{const x=JSON.parse(localStorage.getItem(key));if(x&&Array.isArray(x.stars)&&Array.isArray(x.tasks)&&Array.isArray(x.done)&&x.notes)Object.assign(saved,x);}catch{}
  let engine,model,state,tab='card',filter='all',answer='',currentCase=cfg.cases[0],startMeasure='',messageTimer;
  const expanded=new Set(['vehicle','power']);
  const cameras={exploded:'Exploded',quarter:'Front ¾',rearQuarter:'Rear ¾',front:'Front',rear:'Rear',driver:'Driver side',passenger:'Passenger side',top:'Top',bottom:'Bottom',engine:'Engine bay',interior:'Interior',dashboard:'Dashboard',gearbox:'Transmission',frontAxle:'Front suspension',rearAxle:'Rear suspension',power:'Electrical'};
  const modes={parts:'Mechanical',electric:'Electrical',diagnose:'Diagnostics',flow:'Flow',motion:'Cycle'};
  if(cfg.make==='mazda')modes.differential='Differential';
  const levels=['Assembled','Main groups','Systems','Assemblies','Parts','Fasteners'];
  const cycles=['Intake · inlet opens as the piston descends.','Compression · both valves shut as the piston rises.','Power · expanding gas drives the piston down.','Exhaust · outlet opens on the return stroke.'];
  const route=()=>new URLSearchParams(location.hash.slice(1));
  function inform(t){const el=$('.ws-toast');el.textContent=t;clearTimeout(messageTimer);messageTimer=setTimeout(()=>el.textContent='',3600);}
  function persist(){
    try{localStorage.setItem(key,JSON.stringify(saved));return true;}catch{inform('Browser storage unavailable. Changes last until reload.');return false;}
  }
  function link(id=state.selected,mode=state.mode,vehicle=profile.id,caseId=currentCase.id,wire=state.circuit?.id){
    const q=new URLSearchParams({vehicle,section:'simulator',part:id,mode});
    if(mode==='diagnose')q.set('case',caseId);
    if(mode==='electric')q.set('circuit',wire);
    if(mode==='flow')q.set('flow',state.flow.id);
    if(mode==='motion'&&state?.mode==='motion'&&!state.play)q.set('angle',Math.floor(state.phase));
    if(tab==='verify'&&mode==='parts'){
      q.set('tab','verify');
      if(register&&vehicle===profile.id){
        const {field,grade,overlay}=register.settings();
        if(field!=='identity')q.set('field',field);
        if(grade!=='all')q.set('grade',grade);
        if(overlay)q.set('overlay','1');
        if(state.wheelbase&&id==='vehicle')q.set('dimension',state.wheelbase==='height'?'height':'wheelbase');
      }
    }
    if(mode==='electric'&&state?.mode==='electric'&&state.circuit?.id===wire&&vehicle===profile.id)q.set('fault',state.fault);
    if(vehicle===profile.id&&mode==='parts'&&state.mode==='parts'&&id===state.selected){
      if(state.isolated)q.set('isolate',state.isolated);
      q.set('spread',Math.round(state.fraction*100));
    }
    return '#'+q;
  }
  function sync(){if(dialog.open)history.replaceState(null,'',link());}
  const guideLink=(id,title)=>'<a class="ws-return" data-guide="'+esc(id)+'" href="#vehicle='+profile.id+'&amp;section='+esc(id)+'">'+esc(title)+' ↗</a>';
  function markup(){
    dialog.innerHTML=`
      <header class="ws-head"><div class="ws-brand"><svg width="29" height="29" viewBox="0 0 28 28" aria-hidden="true"><path d="M2 8 14 2 26 8 14 14ZM2 14 14 20 26 14M2 20 14 26 26 20" fill="none" stroke="currentColor" stroke-width="2"/></svg><strong>Parts <b>explorer</b></strong></div>
       <select id="ws-car" aria-label="Vehicle">${Object.entries(setups).map(([id,c])=>opt(id,c.name,id===profile.id)).join('')}</select>
       <span class="ws-tag">3D study · estimated geometry</span>
       <div class="ws-inline">${button('copy','Copy link')}${button('close','Back to garage')}</div>
       <nav class="ws-jump" aria-label="Workspace shortcuts">${button('jump','3D','center')}${button('jump','Parts','tree')}${button('example','Bolt','','ws-primary')}${button('jump','Inspect','details')}</nav>
      </header>
      <div class="ws-layout">
       <aside class="ws-tree">
        <div class="ws-search"><label for="ws-find">Garage search</label><input id="ws-find" type="search" placeholder="Part, code or symptom…" autocomplete="off">
        <div class="ws-inline ws-filters">${button('filter','Tree','all')}${button('filter','Saved','stars')}${button('filter','Checklist','tasks')}</div></div>
        <div id="ws-list"></div>
        <div class="ws-pick">${button('example','Inspect a documented bolt','','ws-primary')}</div>
       </aside>
       <main class="ws-center">
        <div class="ws-toolbar">${cfg.make==='kia'?button('shifter','Shifter','','ws-primary'):''}<select id="ws-camera" aria-label="View preset">${Object.entries(cameras).map(([id,t])=>opt(id,t)).join('')}</select>
         ${button('fit','Fit')}${button('xray','X-ray')}${button('wire','Wireframe')}${button('settings','Display')}${button('full','Enlarge')}</div>
        <div class="ws-stage"><canvas aria-label="Interactive assembly. Drag to rotate, wheel to zoom, click a part to inspect."></canvas>
          <svg class="ws-lines" aria-hidden="true"><line stroke="#f5a247" stroke-width="1.35"/>
            <g class="ws-wheelbase" style="display:none"><path/><circle r="5"/><circle r="5"/>
              <g><rect x="-78" y="-12" rx="5" width="156" height="25"/><text y="4" text-anchor="middle"></text></g>
            </g></svg>
          <button class="ws-callout" data-act="focus" hidden></button>
          <div class="ws-distance"></div><div class="ws-missing">3D is unavailable. Use the parts list or return to the garage for the 2D guide.</div>
          <div class="ws-viewmark"></div><button class="ws-audit-reset" data-act="clear-view" hidden></button>
          <div class="ws-cube" aria-label="Quick camera views">
            <svg viewBox="0 0 84 86"><g tabindex="0" role="button" aria-label="View top" data-act="preset" data-value="top"><path d="m8 24 34-17 34 17-34 17Z"/><text x="42" y="27">TOP</text></g><g tabindex="0" role="button" aria-label="View front" data-act="preset" data-value="front"><path d="M8 24v36l34 18V41Z"/><text transform="translate(25 53) skewY(26)">FRT</text></g><g tabindex="0" role="button" aria-label="View driver side" data-act="preset" data-value="driver"><path d="M76 24v36L42 78V41Z"/><text transform="translate(59 53) skewY(-26)">L</text></g></svg>
          </div>
          <div id="ws-settings" hidden>
            <div class="ws-inline ws-saved">${button('undo','Undo')}${button('redo','Redo')}${button('save-view','Save view')}${button('load-view','Load view')}${button('invert','Invert visible')}${button('units','mm / in')}</div>
            <label>Quality<select id="ws-quality">${['auto','low','medium','high','ultra'].map(x=>opt(x,x==='auto'?'Automatic':x,x===saved.quality)).join('')}</select></label>
            <label>Cut plane<select id="ws-plane">${['off','x','y','z'].map(x=>opt(x,x.toUpperCase())).join('')}</select></label>
            <label>Cut depth<input type="range" id="ws-depth" min="-320" max="320" value="0"></label>
            <label>Opacity<input type="range" id="ws-alpha" min="5" max="100" value="100"></label>
            <label>Label size<input type="range" id="ws-size" min="9" max="22" value="12"></label>
            <div class="ws-inline">${button('labels','Labels')}${button('ghost','Ghost')}${button('trails','Trails')}${button('fasteners','Fasteners')}${button('measure','Measure')}${button('settings','Done')}</div>
          </div>
        </div>
        <div id="ws-controls"></div>
        <div class="ws-modes">${Object.entries(modes).map(([k,v])=>button('mode',v,k)).join('')}</div>
       </main>
       <aside class="ws-details"><div class="ws-tabs">${button('tab','Inspect','card')}${button('tab','Verify','verify')}${button('tab','Sources','sources')}${button('tab','Notes','notes')}</div>
          <div id="ws-info"></div>
       </aside>
      </div><div class="ws-toast" role="status"></div>`;
  }
  const E=window.WorkshopEngineering,steps=E.service(cfg);
  let register,graph,serviceStep=0;
  const probes={red:2,black:3,test:'volts'};
  const past=[],future=[];
  function auditView(field,grade,overlay){
    const refit=grade!=='all'||(state.verification&&state.verification.grade!=='all');
    state.verification={field,grade,overlay,colors:WorkshopVerification.colors,lookup:id=>register.grade(id,field)};
    if(refit){
      state.only=null;state.isolated=null;state.hidden.clear();state.bay=state.underside=false;state.fasteners=true;
    }
    engine.refresh();
    if(refit)engine.fit();
    controls();sync();
  }
  function clearAudit(){
    register.reset();state.verification=null;
  }
  const viewKeys=['scope','level','fraction','selected','isolated','xray','wire','opacity','cut','depth','ghost','trails','labels','fasteners','bay','underside','imperial','wheelbase'];
  function snapshot(){
    return {...Object.fromEntries(viewKeys.map(k=>[k,state[k]])),pose:engine.pose(),camera:$('#ws-camera').value,
      amounts:{...state.amounts},hidden:[...state.hidden],multi:[...state.multi],only:state.only?[...state.only]:null,audit:register.settings()};
  }
  function remember(){
    if(!engine||state.mode!=='parts')return;
    past.push(snapshot());if(past.length>35)past.shift();future.length=0;
  }
  function recover(v){
    if(!v||!model.items.has(v.selected)||!model.items.has(v.scope)||v.isolated&&!model.items.has(v.isolated))return inform('No compatible saved view.');
    if(state.mode!=='parts')mode('parts');
    for(const k of viewKeys)state[k]=v[k];
    state.amounts={...v.amounts};state.hidden=new Set(v.hidden);state.multi=new Set(v.multi);state.only=v.only?new Set(v.only):null;
    const a=register.reset(v.audit);
    state.verification={...a,colors:WorkshopVerification.colors,lookup:id=>register.grade(id,a.field)};
    $('#ws-camera').value=v.camera;$('#ws-plane').value=v.cut;$('#ws-depth').value=100*v.depth;$('#ws-alpha').value=100*v.opacity;
    for(const k of model.path(v.selected))expanded.add(k);
    engine.spread(v.fraction,true,false);engine.restorePose(v.pose);refresh();
  }
  function toggleMember(id){
    if(state.multi.has(id))state.multi.delete(id);else state.multi.add(id);
    engine.refresh();info();controls();
  }
  function showSet(ids){
    if(!ids.length)return;
    clearAudit();state.fasteners=true;state.bay=state.underside=false;state.isolated=null;state.hidden.clear();
    const owners=new Set(model.parts.map(m=>m.userData.owner));
    state.only=new Set(ids.flatMap(id=>owners.has(id)?[id]:[...owners].filter(k=>model.within(k,id))));
    engine.refresh();engine.fit();refresh();
  }
  // Show the drawing's labels only. Asterisks have no assigned function.
  function selectorFace(row){
    if(cfg.id!=='kia-sorento-2011'||row?.id!=='interlock'||row.source!=='shiftDiagram'||row.conflict)return '';
    const pins=row.terminals.filter(t=>t.connector==='F06');
    const layout=['4','3',null,'*','*','11','10','9','*','7','6','5'];
    const targets={'11':'shiftLock','10':'shiftLock','3':'parkSwitch','4':'parkSwitch','5':'sportSwitch','6':'sportSwitch','7':'sportSwitch','9':'sportSwitch'};
    if(pins.length!==8||!Object.keys(targets).every(n=>pins.some(t=>t.cavity===n&&t.description)))return '';
    const cells=layout.map(n=>!n?'<span class="ws-latch">LATCH</span>':n==='*'?'<span>∗</span>':
      '<button type="button" aria-label="F06 cavity '+n+'" aria-pressed="'+(n==='11')+'" data-cavity="'+n+'">'+n+'</button>').join('');
    return '<div class="ws-face"><b>F06 · selector connector</b><small>SD452-2 · KET_090II_11F_W</small>'+
      '<div class="ws-source"><a href="https://static.nhtsa.gov/odi/rcl/2015/RCRIT-15V626-8157.pdf#page=5" target="_blank" rel="noopener noreferrer">Kia SC124 · page 5 ↗</a>'+
      '<p>F06 location unconfirmed. Kia shows connector L on the right of the shifter. The photo does not identify it as F06. Do not use the model to choose a side.</p></div>'+
      '<div class="ws-pin-grid" role="group" aria-label="F06 drawing labels">'+cells+'</div>'+
      '<div aria-live="polite">'+pins.map(t=>'<div data-pin-note="'+t.cavity+'"'+(t.cavity==='11'?'':' hidden')+'><b>F06 · '+t.cavity+'</b><p>'+esc(t.description)+'</p>'+
        '<button type="button" data-hw-pick="'+targets[t.cavity]+'">Inspect '+(targets[t.cavity]==='shiftLock'?'shift lock':targets[t.cavity]==='parkSwitch'?'Park switch':'sport switch')+' ›</button></div>').join('')+
      '</div><small>Drawing only. Asterisks are chart marks. Vehicle viewing direction is unknown. Do not probe or bridge terminals.</small></div>';
  }
  function bindSelectorFace(panel){
    const face=panel.querySelector('.ws-face');
    if(!face)return;
    for(const b of face.querySelectorAll('[data-cavity]'))b.onclick=()=>{
      for(const key of face.querySelectorAll('[data-cavity]'))key.setAttribute('aria-pressed',String(key===b));
      for(const note of face.querySelectorAll('[data-pin-note]'))note.hidden=note.dataset.pinNote!==b.dataset.cavity;
    };
  }
  function shifterStudy(id){
    if(cfg.id!=='kia-sorento-2011'||!model.within(id,'selector'))return '';
    const loaded=!!model.selectorAsset?.loaded;
    const summary=state.parkDemo?'Releasing the cam and moving the lever':state.parkT===1?'Lever moved · reset to Park':state.brake?'Brake applied · cam released':'Park locked · apply brake first';
    return '<section class="ws-source"><b>Park-lock demo</b><p aria-live="polite">'+(loaded?summary:'Using the simplified shifter')+'</p>'+
      '<small>Illustrative mechanism. Geometry, travel and timing are unverified. Assumes normal electrical operation.</small>'+
      '<div class="ws-inline">'+button('study','View assembly')+button('splitstudy',state.scope==='selector'&&state.fraction>.5?'Assemble':'Explode shifter')+
      (loaded?button('housing',state.housingClear?'Show housing':'Transparent housing')+
       button('brake',state.parkT>0?'Return to Park':state.brake?'Release brake':'Apply brake')+
       (state.parkDemo||state.parkT===1?'':button('parkdemo','Try shift')):'')+
      '</div><div class="ws-inline">'+button('path','Lock cam','lockCam')+button('path','Actuator','shiftLock')+button('path','Connector','shiftConnector')+'</div></section>';
  }
  function resetStudy(){
    state.parkT=0;state.parkDemo=false;state.brake=false;
    if(window.SorentoShifter)SorentoShifter.resetPose(model);
  }
  function frameStudy(){
    state.only=null;clearAudit();state.fasteners=true;state.xray=false;state.hidden.clear();
    tab='card';state.scope='selector';state.level=5;state.amounts={};state.mode='parts';state.play=false;
    expose('selector');engine.isolate('selector');engine.angle('quarter');
  }
  function selectorLinks(id,book){
    if(cfg.id!=='kia-sorento-2011')return '';
    const links={
      selector:['cable','shiftConnector','shiftLock'],cable:['selector','cablePlate','manualLever'],
      manualLever:['adjust-nut','cable'],shiftLock:['brakeSwitch','pcm','shiftConnector','lockCam','cable'],
      parkSwitch:['shiftConnector','shiftLock'],sportSwitch:['shiftConnector'],shiftConnector:['selector'],
      brakeSwitch:['shiftLock','pcm','stopLamp']
    }[id];
    const measure=(id==='selector'||id==='selectorBase'||/^selector-bolt-[1-4]$/.test(id))
      ? '<div class="ws-source"><a href="./selector-review.html" target="_blank" rel="noopener">Compare selector bolt spacing ↗</a><small>Six model distances · physical dimensions unverified</small></div>' : '';
    if(!links)return measure;
    const row=book.circuitIndex.find(r=>r.id==='interlock');
    const names={cable:'Shift cable',selector:'Cabin selector',shiftConnector:'F06 connector guide',shiftLock:'Shift lock',
      cablePlate:'Cable retainer',manualLever:'Transaxle lever','adjust-nut':'Adjusting nut',lockCam:'Lock cam',
      brakeSwitch:'Brake pedal switch',pcm:'PCM',stopLamp:'Rear stop lamp'};
    return measure+(id==='shiftConnector'?selectorFace(row):'')+'<div class="ws-hw-list">'+
      links.map(k=>'<button type="button" data-hw-pick="'+k+'">'+names[k]+' ›</button>').join('')+'</div>';
  }
  function chartDetails(book,path){
    const row=book.circuitIndex.find(r=>r.id===path.id);
    if(!row||(!row.statements.length&&!row.terminals.length))return '';
    const source=cfg.sources[row.source];
    const status=row.routeVerified?'Verified route':'Functional route · exact routing unconfirmed';
    return header('Reference chart · '+source.grade,'<div class="ws-warn">'+esc(row.scope)+'</div>'+
      '<p>'+esc(status)+'</p>'+row.statements.map(s=>'<p>'+esc(s)+'</p>').join('')+selectorFace(row)+
      row.terminals.map(t=>'<div class="ws-source ws-terminal"><b>'+esc(t.connector+' · '+t.cavity)+'</b><small>'+
        (t.verified?'Verified terminal':'Reference only · check connector view')+'</small><p>'+esc(t.description)+'</p></div>').join('')+
      (book.comparison(row.source)||(row.conflict?'<p class="ws-warn">'+esc(row.conflict)+'</p>':''))+'<small>'+esc(row.section)+'</small>');
  }
  // The same record and component links are used by both renderers.
  function specCard(p,key,book){
    const spec=cfg.specifications[key],app=book.operation(p.id,key);
    if(!app?.available)return '<div class="ws-warn">'+esc(spec?.label||key)+' · Value withheld. '+esc(app?.status||'Missing component reference')+'</div>';
    const ref=cfg.sources[app.ref];
    return '<div class="ws-spec"><small>'+esc(app.label)+'</small><strong>'+esc(app.value)+'</strong><p>'+esc(spec.note)+'</p><small class="ws-app-status">'+esc(app.status)+'</small><p>'+esc(app.scope)+'</p><a href="'+esc(ref.url)+'" target="_blank" rel="noopener noreferrer">'+esc(app.grade+' · '+app.section)+' ↗</a></div>';
  }
  function hardwareRecord(p,book,items){
    const item=book.hardware.find(row=>row.id===p.id);
    if(!item)return '';
    const jump=id=>'<button type="button" data-hw-pick="'+esc(id)+'">'+esc(items.get(id).name)+' <span aria-hidden="true">›</span></button>';
    const known=[['Access',item.access],['Tool',item.tool],['Thread',item.thread],['Length',item.length],
      ['Socket',item.socket],['Reuse or replace',item.reuse],['Tightening order',item.sequence]];
    const gaps=known.filter(([,v])=>!v).map(([label])=>label.toLowerCase());
    const ref=item.sourceStep?'<a href="'+esc(cfg.sources.joint.url)+'" target="_blank" rel="noopener noreferrer">Mazda bulletin 03-001/99 · step '+item.sourceStep+' ↗</a><p>'+esc(item.scope)+' · equipment unconfirmed</p>':'';
    const map=item.sourceStep===10?'<div class="ws-seat-map" role="group" aria-label="Coupling bolt positions viewed from the rear">'+
      [1,3,2,4].map(n=>{
        const key='joint-bolt-'+n;
        return '<button type="button" data-hw-pick="'+key+'" aria-label="Inspect coupling bolt '+n+'" aria-pressed="'+(p.id===key)+'">'+n+'</button>';
      }).join('')+'<span>Rear view<br>Model only</span></div>':'';
    const path=item.path.map(jump).join('');
    const mates=item.links.filter(id=>!item.path.includes(id)).map(jump).join('');
    const branches=item.circuits.map(id=>cfg.circuits.find(c=>c.id===id)).filter(Boolean);
    const routes=branches.map(c=>'<button type="button" data-hw-path="'+esc(c.id)+'">'+esc(c.name)+' ›</button>').join('');
    return '<details class="ws-hardware-record"><summary>Hardware record · '+esc(item.id)+'</summary>'+map+
      '<div class="ws-attach"><b>Model function</b><p>'+esc(item.role)+'</p></div>'+ref+
      '<dl><dt>Assembly path</dt><dd class="ws-hw-list">'+path+'</dd>'+
      (mates?'<dt>Model connections</dt><dd class="ws-hw-list">'+mates+'</dd>':'')+
      (routes?'<dt>Related circuits · conceptual</dt><dd class="ws-hw-list">'+routes+'</dd>':'')+
      known.filter(([,v])=>v).map(([name,value])=>'<dt>'+name+'</dt><dd>'+esc(value)+'</dd>').join('')+
      (gaps.length?'<dt>Unknown</dt><dd>'+esc(gaps.join(' · '))+'</dd>':'')+
      '</dl><small>Estimated locations and thread detail. Numbers identify model positions only. Use the complete service procedure for any work.</small></details>';
  }
  function nextCase(c,choice){
    const target=cfg.cases.find(row=>row.id===c.next?.[choice]);
    return target?'<button type="button" class="ws-next" data-follow="'+esc(target.id)+'">Related check · '+esc(target.title)+' ›</button>':'';
  }
  // Snapshot coordinates are captured once, before any explosion or camera change.
  function centerSpans(world,stage){
    const [fl,fr,rl,rr]=['front-left','front-right','rear-left','rear-right'].map(k=>world.get(k+'-wheel'));
    if(![fl,fr,rl,rr].every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z))||
       !(stage>0&&isFinite(stage)&&fr.x>fl.x&&rr.x>rl.x&&rl.z>fl.z&&rr.z>fr.z))return [];
    return [['Front track',fr.x-fl.x],['Rear track',rr.x-rl.x],
      ['Left wheelbase',rl.z-fl.z],['Right wheelbase',rr.z-fr.z]].map(([k,n])=>[k,n*1000/stage]);
  }
  const readings=new Map();
  function difference(value,mm){
    const x=Number(value);
    if(!value||!Number.isFinite(x)||x<=0)return '—';
    const diff=Math.round((x-mm)*10)/10;
    return (diff>0?'+':'')+diff.toFixed(1);
  }
  function shaftStudy(world,stage){
    const ids=['front-joint','bearing','joint','rear-joint'];
    const points=ids.map(k=>world.get(k));
    if(!Number.isFinite(stage)||stage<=0||points.some(p=>!p||![p.x,p.y,p.z].every(Number.isFinite)))return null;
    const [front,support,center,rear]=points;
    const axis=rear.clone().sub(front).normalize(),mm=1000/stage;
    const pos=points.map(p=>p.clone().sub(front).dot(axis)*mm);
    // The current drawing is straight. Suppress the linear diagram if that changes.
    if(axis.z<=0||!(0<pos[1]&&pos[1]<pos[2]&&pos[2]<pos[3])||
       points.some(p=>p.clone().sub(front).cross(axis).length()*mm>0.001))return null;
    const rows=[['A–C · Front to center',front.distanceTo(center)*mm],
      ['C–D · Center to rear',center.distanceTo(rear)*mm],
      ['B–C · Support to center',support.distanceTo(center)*mm],
      ['A–D · Full span',front.distanceTo(rear)*mm]];
    const names=['Front joint','Center support','Coupling joint','Rear joint'];
    const marks=pos.map((v,i)=>{
      const x=16+248*v/pos[3],y=i===1?54:16;
      return '<circle cx="'+x+'" cy="33" r="5" fill="currentColor"/><text text-anchor="middle" x="'+x+'" y="'+y+'" fill="currentColor">'+('ABCD'[i])+'</text>';
    }).join('');
    const diagram='<svg width="100%" viewBox="0 0 280 62" role="img" aria-label="Front to rear, assembled shaft centerline. A front joint, B center support, C coupling joint, D rear joint."><path d="M16 33H264" stroke="currentColor" stroke-width="3"/>'+marks+'</svg>'+
      '<div class="ws-hw-list">'+ids.map((k,i)=>'<button type="button" data-hw-pick="'+k+'">'+('ABCD'[i])+' · '+names[i]+' ›</button>').join('')+'</div>';
    return {rows,diagram};
  }
  // Bound each independent reading by ±e. This is a consistency check only.
  function compareShaft(front,rear,total,error){
    const positive=x=>Number.isFinite(Number(x))&&Number(x)>0;
    if(!positive(front)||!positive(rear))return 'Enter A–C and C–D to test the equal-length assumption.';
    const a=Number(front),b=Number(rear),c=Number(total),e=Number(error);
    const gap=Math.abs(a-b);
    const summary=gap===0?'Both entries are equal.':(a>b?'Front':'Rear')+' span is longer by '+Number(gap.toFixed(4))+' mm.';
    if(!String(error??'').trim()||!Number.isFinite(e)||e<0)
      return summary+' Enter a maximum error per reading to compare ranges.';
    const two=2*e,three=3*e;
    const eps=Number.EPSILON*16*Math.max(a,b,positive(total)?c:0,1);
    if(positive(total)&&(c-a-b>three+eps||gap-c>three+eps))
      return 'These three distances cannot form a triangle within the entered error. Recheck units and joint centers.';
    const split=gap>two+eps?'Equal spans are ruled out within the entered error.':'The two measurement ranges overlap.';
    if(!positive(total))return summary+' '+split+' Add A–D to check straightness.';
    const straight=a+b-c>three+eps?'The straight model cannot explain the full span within this error.':'The straight-line sum agrees within this error.';
    return summary+' '+split+' '+straight;
  }
  function measurementCard(p){
    const drive=cfg.id==='mazda-b4000-1994'&&['shaft','front-joint','coupling-tube','bearing','joint','joint-cross','rear-tube','rear-joint','pinion-flange'].includes(p.id);
    const study=drive?shaftStudy(model.world,VehicleBodies.STAGE):null;
    if(drive&&!study)return '';
    const rotor=/^(front|rear)-(left|right)-rotor$/.test(p.id);
    if(!drive&&!rotor&&!['vehicle','rolling','frontAxle','rearAxle'].includes(p.id)&&
       !/^(front|rear)-(left|right)-(wheel|end)$/.test(p.id))return '';
    const r=p.renderedRotor;
    const kiaRear=cfg.id==='kia-sorento-2011'&&/^rear-(left|right)-rotor$/.test(p.id);
    const rows=drive?study.rows:rotor?(r&&p.rotorDimensions&&(p.refs.includes('rotor')||kiaRear)?
      (kiaRear?[['Outer diameter',r.diameter],['Disc thickness',r.thickness]]:
      [['Outer diameter',r.diameter],['Disc thickness',r.thickness],['Overall height',r.height],['Center bore',r.bore]]):[]):centerSpans(model.world,VehicleBodies.STAGE);
    if(!rows.length||rows.some(([,v])=>!Number.isFinite(v)||v<=0))return '';
    const title=drive?'Driveline center distances':kiaRear?'Rear rotor comparison':rotor?'Front rotor comparison':'Wheel center comparison';
    const note=drive?'Two-piece Cab Plus illustration. The model places the coupling halfway between the end joints. Actual layout and lengths are unknown. Compare centers only. Do not order parts from these values.':
      kiaRear?'Assembled mesh follows the 302 mm by 11 mm archive disc. Hat and parking-drum geometry are estimated. Fitment unverified.':
      rotor?(cfg.id==='kia-sorento-2011'?'Assembled mesh uses the catalog example. Archive diameter and thickness are 300 mm and 28 mm. Hat, bore and PCD remain catalog-only. Front wear limit unresolved.':'Assembled mesh, catalog example only. Fitment and service limits unverified.'):'Assembled model. Track is lateral wheel-center spacing. Wheelbase is longitudinal spacing on each side. Installed dimensions unverified.';
    const body=rows.map(([label,value],i)=>{
      const mm=Number(value.toFixed(1)),key=cfg.id+'/'+(drive?'shaft':rotor?p.id:'wheels')+'/'+i;
      const raw=readings.get(key)||'';
      const inches=drive||rotor?'':'<small>'+(value/25.4).toFixed(2)+' in</small>';
      return '<label><span>'+label+'<b>'+mm.toFixed(1)+' mm</b>'+inches+'</span>'+
        '<input aria-label="'+label+' measured mm" type="number" step="any" min="0" placeholder="mm" autocomplete="off" data-distance="'+esc(key)+'" data-model="'+mm+'" value="'+esc(raw)+'">'+
        '<output aria-live="polite">'+difference(raw,mm)+'</output></label>';
    }).join('');
    const check=drive?'<section data-shaft-test><h4>Test the midpoint</h4><p>Use straight center distances from the same setup. A–D is the direct end-to-end span. B–C is excluded. The optional error bound applies to each reading and is not a factory tolerance.</p>'+
      '<label><span>Max error</span><input type="number" min="0" step="any" autocomplete="off" aria-label="Maximum error per reading in mm" placeholder="± mm" data-bound value="'+esc(readings.get(cfg.id+'/shaft/error')||'')+'"><span>± mm</span></label>'+
      '<p role="status"></p></section>':'';
    const reference=!drive&&!rotor&&cfg.id==='kia-sorento-2011'?
      '<div class="ws-source"><a target="_blank" rel="noopener noreferrer" href="https://cdn.dealereprocess.org/cdn/servicemanuals/kia/2011-sorento.pdf#page=386">2011 Sorento US manual · 8-2 and 8-3 ↗</a>'+
      '<p>Kia lists 1618 mm front track, 1621 mm rear track and a 2700 mm wheelbase. The model uses the metric values. Kia rounds inches to one decimal.</p>'+
      '<a target="_blank" rel="noopener noreferrer" href="https://www.auto-brochures.com/makes/Kia/Sorento/Kia_US%20Sorento_2011-2.pdf#page=21">US brochure · Wheels by trim, pp. 21–22 ↗</a>'+
      '<p>The model shows the LX example (P235/65R17 on 7.0J×17). The EX example uses P235/60R18 on 7.0J×18. Kia gives one track pair without a wheel-size breakdown. Check the vehicle label and fitted wheels before comparing.</p></div>':
      rotor&&cfg.id==='kia-sorento-2011'?
      '<div class="ws-source"><a target="_blank" rel="noopener noreferrer" href="https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Specifications/Mechanical%20Specifications/Brakes%20and%20Traction%20Control/System%20Specifications/">2011 Sorento 2WD 2.4 L brake specifications ↗</a>'+
      '<p>'+(kiaRear?'Archive rear disc: 302 mm (11.89 in) solid, 11 mm thick. Rear service limit 9.4 mm is archive-only.':'Archive front disc: 300 mm (11.81 in) ventilated, 28 mm thick. Front wear limit is unresolved: one archive lists 26.4 mm and another XM page lists 26 mm.')+'</p>'+
      '<a target="_blank" rel="noopener noreferrer" href="https://www.auto-brochures.com/makes/Kia/Sorento/Kia_US%20Sorento_2011-2.pdf#page=22">US brochure · BRAKES, p. 22 ↗</a>'+
      '<p>The brochure lists 11.8 in ventilated front discs and 11.9 in solid rear discs. Those inch rows are rounded. A 320 mm front figure from a secondary table was not on the opened archive pages.</p></div>':
      !drive&&!rotor&&cfg.id==='mazda-b4000-1994'?
      '<div class="ws-source"><a target="_blank" rel="noopener noreferrer" href="https://importarchive.com/brochures/mazda/mazdatruck1994_02/mazdatruck1994_02_022.jpg">1994 Mazda Truck · Dimensions table ↗</a>'+
      '<p>Use Cab Plus 4x2. The 114 in Long Bed wheelbase is a different body.</p>'+
      '<a target="_blank" rel="noopener noreferrer" href="https://www.autodetective.com/directory/1994/mazda/b-series/trim/b4000-le-cab-plus-2wd/">1994 B4000 LE Cab Plus 2WD · AutoDetective ↗</a>'+
      '<p>Vehicle Specifications lists a 125 in wheelbase, 56.7 in front track and 57.3 in rear track. These nominal values match the model. Check cab and trim before comparing.</p></div>':'';
    return '<details class="ws-measure"><summary>'+title+'</summary><p>'+note+'</p><small>'+esc(cfg.config)+'</small>'+(study?study.diagram:'')+reference+
      '<p>Enter measured mm. Difference = measured minus model. Readings stay here until reload.</p>'+
      '<div><b>Model</b><b>Measured</b><b>Diff. mm</b></div>'+body+check+'<button type="button" data-reset-distances>Clear readings</button></details>';
  }
  function bindMeasurements(panel){
    const card=panel.querySelector('.ws-measure');
    if(!card)return;
    const inputs=card.querySelectorAll('[data-distance]');
    const bound=card.querySelector('[data-bound]'),errorKey=cfg.id+'/shaft/error';
    function updateCheck(){
      if(bound)card.querySelector('[data-shaft-test] [role=status]').textContent=
        compareShaft(inputs[0].value,inputs[1].value,inputs[3].value,bound.value);
    }
    if(bound)bound.oninput=e=>{
      e.stopPropagation();
      if(bound.value!==''&&Number(bound.value)>=0)readings.set(errorKey,bound.value);else readings.delete(errorKey);
      updateCheck();
    };
    updateCheck();
    for(const input of inputs)input.oninput=e=>{
      e.stopPropagation();
      const key=input.dataset.distance;
      if(Number(input.value)>0)readings.set(key,input.value);else readings.delete(key);
      input.nextElementSibling.textContent=difference(input.value,Number(input.dataset.model));
      updateCheck();
    };
    card.querySelector('[data-reset-distances]').onclick=()=>{
      for(const input of inputs){
        readings.delete(input.dataset.distance);
        input.value='';input.nextElementSibling.textContent='—';
      }
      if(bound){bound.value='';readings.delete(errorKey);updateCheck();}
    };
  }
  function inspection(p){
    const links=graph.edges.get(p.id)||[];
    const names=Object.keys(register.records.get(p.id));
    let html='<div class="ws-grade" aria-label="Evidence by field">'+names.map(k=>{
      const grade=register.grade(p.id,k);
      return '<span>'+esc(k)+' <b style="color:'+WorkshopVerification.colors[grade]+'">'+(grade==='UNKNOWN'?'?':grade)+'</b></span>';
    }).join('')+'</div>';
    const hardware=[...model.items.values()].filter(n=>(n.fastener||n.hardware)&&(model.within(n.id,p.id)||n.mates?.includes(p.id)));
    const selected=state.multi.has(p.id);
    html+='<div class="ws-inline">'+button('member',selected?'Unpin':'Pin part',p.id);
    if(state.multi.size)html+=button('compare','Show pinned ('+state.multi.size+')')+button('unpin','Clear pins');
    if(p.children.length)html+=button('inside','Show internals');
    if(hardware.length)html+=button('hardware','Hardware · '+hardware.length);
    if(links.length)html+=button('connections','Show connections');
    html+='</div>';
    if(state.multi.size)html+=header('Pinned parts',Array.from(state.multi,k=>{
      const n=model.items.get(k);
      return button('pick',n.name,k,'ws-related')+(n.specs.length?n.specs.map(key=>specCard(n,key,register)).join(''):'<small>Specification unknown</small>');
    }).join(''));
    if(p.quantity)html+='<p>Referenced quantity · '+esc(p.quantity)+'</p>';
    if(p.rotationAxis)html+='<p>Model rotation axis · '+esc(p.rotationAxis)+'</p>';
    if(p.fastener||p.hardware){
      html+=hardwareRecord(p,register,model.items);
      html+=header('Attachment', '<p>'+esc(p.fastener?'Service reference below. Modeled hole positions are estimated.':'Representative hardware. Exact fit and torque are unknown.')+'</p>');
      if(p.mates?.length)html+='<small>Connected parts appear in teal when visible with the evidence overlay off.</small>';
      if(steps.length&&(p.id==='yoke-nut'||p.id.startsWith('joint-bolt-')))html+=button('service','Bulletin sequence',p.id==='yoke-nut'?'2':'5');
    }
    const adjacent=model.context.get(p.id);
    if(adjacent?.length&&p.id!=='cable')html+=header('Related wheel and drive parts',adjacent.map(k=>button('pick',model.items.get(k).name,k,'ws-related')).join(''));
    const unique=[...new Set(links.map(e=>e.id))];
    if(unique.length)html+=header('Connected components',unique.map(id=>button('pick',model.items.get(id).name,id,'ws-related')).join(''));
    return html;
  }
  function updateBench(){
    state.disconnected=probes.test==='ohms';
    state.currentRatio=E.trace(state.circuit.nodes,state.fault,state.disconnected).rate;
    if(!state.currentRatio)state.play=false;
  }
  function schematic(s,ohms){
    const positions=[[22,36],[120,36],[218,36],[218,112],[22,112]];
    const symbols=[
      'M22 36H48V30H86V42H48V36M86 36H120',
      'M120 36H150L184 36H218',
      'M218 36V51L210 57L226 65L210 73L226 81L210 89L218 95V112',
      'M218 112H22'
    ];
    const open=['M22 36H55 M82 36H120','M120 36H150L181 20 M184 36H218','M218 36V62 M218 87V112','M218 112H132 M108 112H22'];
    const labels=['Feed','Relay','Load','Return'];
    const paths=symbols.map((d,i)=>{
      const colors=s.open===i||s.ohms[i]>1&&i!==2?'#ff8071':ohms?'#adbac0':i===3?'#67cfff':'#ffb45c';
      return '<path stroke="'+colors+'" d="'+(s.open===i?open[i]:d)+'"/>';
    }).join('');
    const taps=positions.map(([x,y],i)=>{
      const red=probes.red===i,black=probes.black===i;
      return '<g transform="translate('+x+' '+y+')"><circle r="6" fill="'+(black?'#14191b':'#2d4148')+'" stroke="'+(red?'#ff766d':'#d3e1e7')+'"/>'+
        (red&&black?'<circle r="9" stroke="#d3e1e7"/>':'')+
        '<text y="'+(y===36?-16:23)+'">'+(red&&black?'R+B':red?'R':black?'B':i+1)+'</text></g>';
    }).join('');
    const parts=s.ohms.map((r,i)=>'<div class="'+(s.open===i?'broken':'')+'"><b>'+labels[i]+'</b><br>'+(s.open===i?'Open':r+' Ω')+'</div>').join('');
    return '<svg class="ws-loop" viewBox="0 0 240 148" role="img" aria-label="Simulated series loop. R marks the red probe and B marks the black probe." fill="none" stroke-width="2">'+
      '<path stroke="#afc2cb" d="M22 36V59M22 86V112'+(ohms?'':'M10 65H34M16 79H28M22 59V65M22 79V86')+'"/>'+
      paths+taps+'<text x="121" y="70">'+(ohms?'Source disconnected':'12 V · '+s.amps.toFixed(2)+' A')+'</text><text x="121" y="88">'+esc(E.faults[state.fault])+'</text></svg><div class="ws-strip">'+parts+'</div>';
  }
  function bench(){
    const s=E.solve(state.fault),ohms=probes.test==='ohms';
    const select=(id,label,key,options)=>'<label>'+label+'<select aria-label="'+label+'" id="'+id+'">'+options.map(([v,t])=>opt(v,t,probes[key]===v)).join('')+'</select></label>';
    const taps=E.points.map((s,i)=>[i,(i+1)+' · '+s]);

    return header('Virtual meter · simulated','<div class="ws-bench">'+schematic(s,ohms)+'<p>Independent teaching circuit. R and B mark meter probes. Numbers are model points only.</p>'+
      select('ws-test','Meter','test',[['volts','Voltage drop'],['ohms','Continuity · isolated']])+
      select('ws-red','Red','red',taps)+select('ws-black','Black','black',taps)+
      '<output id="ws-reading">'+E.reading(state.fault,probes.red,probes.black,probes.test)+'</output>'+
      '<small>'+(ohms?'Supply removed for this reading. Only the selected series path is measured.':'Simulated current · '+s.amps.toFixed(2)+' A. Red potential minus black potential.')+'</small><p>'+
      esc(({short:'A short has already opened the protective device. This model does not simulate the transient.',sensor:'The load represents a broken resistive sensing element.',relay:'The relay contact remains open.',resistance:'Extra resistance consumes part of the supply voltage.',ground:'Return resistance raises the low side of the load above source negative.'})[state.fault]||'Trace the drop across each segment.')+'</p></div>');
  }
  function diagnosticLog(c){
    const r=saved.results[c.id]||{};
    return header('Observed result','<label>Test, conditions and units<textarea id="ws-observed" rows="3" maxlength="2200" placeholder="Local record • omit personal details and VINs">'+esc(r.text)+'</textarea></label>'+
      '<select id="ws-outcome" aria-label="Observed outcome">'+['Unclassified','Pass','Fail','Inconclusive'].map(k=>opt(k,k,k===r.outcome)).join('')+'</select>'+
      '<p>'+esc(({Pass:'Record which hypothesis the test excludes. '+c.verify,Fail:'Retain the measured result and the applicable limit. Check for conflicting evidence before assigning a cause.',Inconclusive:'Preserve both branches. Confirm configuration, prerequisites and test conditions.'})[r.outcome]||'Compare with the applicable service chart. Stored on this browser only.')+'</p>');
  }

  const aliases={pcm:'ECM engine computer control module',iac:'idle air control motor',ect:'engine coolant temperature sensor',abs:'anti lock brakes HECU',shiftLock:'interlock solenoid',sump:'oil pan',map:'manifold absolute pressure',distribution:'fuse box power center',shaft:'driveshaft prop shaft',ignitionPack:'coil pack',sender:'fuel sending unit float',silencer:'muffler',transmission:'gearbox',alternator:'generator',fan:'radiator fan',cluster:'gauges',brakeSwitch:'stop lamp switch'};
  function tree(){
    const query=$('#ws-find').value.trim().toLowerCase(),out=$('#ws-list');
    let html='';
    function row(item,flat=false){
      const {id,name,children,depth}=item;
      const hidden=model.path(id).some(x=>state.hidden.has(x));
      const show=flat?0:Math.max(0,depth-1);
      html+='<div class="ws-node'+(id===state.selected?' picked':'')+(hidden?' muted':'')+'" style="--nest:'+show+'">';
      if(!flat&&children.length)html+='<button data-act="expand" data-value="'+id+'" aria-label="Expand '+esc(name)+'" aria-expanded="'+expanded.has(id)+'">'+(expanded.has(id)?'−':'+')+'</button>';
      else html+='<span>'+(item.fastener?'⬡':'·')+'</span>';
      html+=button('pick',name,id,'ws-leaf');
      if(filter==='tasks')html+='<button data-act="done" data-value="'+id+'" aria-label="Toggle checklist status" aria-pressed="'+saved.done.includes(id)+'">'+(saved.done.includes(id)?'✓':'○')+'</button>';
      else if(id!=='vehicle')html+='<button data-act="hide" data-value="'+id+'" aria-label="'+(hidden?'Show ':'Hide ')+esc(name)+'">'+(hidden?'○':'◉')+'</button>';
      html+='</div>';
      if(!flat&&expanded.has(id))for(const child of children)row(model.items.get(child));
    }
    if(query){
      const includes=t=>String(t).toLowerCase().includes(query);
      const keys=Object.keys(setups).sort((a,b)=>Number(b===profile.id)-Number(a===profile.id));
      for(const k of keys){
        const c=catalog(k,inventory[k]),index=window.WorkshopIndex[k],found=[];
        for(const v of c.cases)if(includes(v.title+' '+v.question+' '+v.verify))found.push([v.part,'diagnose',v.title,v.id]);
        for(const v of c.circuits)if(includes(v.name)||v.protectedBy.some(x=>includes(x.cavity+' '+x.name)))found.push([v.nodes.at(-2),'electric',v.name,'',v.id]);
        for(const [id,label,tags] of index){
          if(includes(label+' '+tags+' '+id+' '+(aliases[id]||'')))found.push([id,'parts',label]);
        }
        if(!found.length)continue;
        html+='<h4>'+esc(c.name)+' · '+found.length+'</h4>';
        for(const [id,mode,title,cid,wire] of found)html+='<a class="ws-match" data-result href="'+link(id,mode,k,cid,wire)+'">'+esc(title)+'</a>';
      }
    }else if(filter==='all')row(model.items.get('vehicle'));
    else for(const id of saved[filter])if(model.items.has(id))row(model.items.get(id),true);
    out.innerHTML=html||'<p class="ws-empty">'+(query?'No matches. Try P0505 or bolt.':filter==='tasks'?'Use Checklist in Inspect to add a repair item.':'Use Save in Inspect to keep a part here.')+'</p>';
    for(const b of all('[data-act=filter]'))b.setAttribute('aria-pressed',String(b.dataset.value===filter));
  }
  function casePrompt(c,book=register){
    const index=c.refs.map(key=>cfg.sources[key]).find(s=>s?.role==='code-index'&&s.vehicle===cfg.id);
    const limit=index?'<div class="ws-warn ws-code-limit"><b>Code lookup only</b> '+esc(index.scope)+'</div>':'';
    // Only a chart tied to an answer can put a conflict above the question.
    const disputed=new Set(['yes','no'].flatMap(answer=>c.evidence[answer].sections
      .filter(s=>s.conflict).map(s=>s.ref)));
    return limit+[...disputed].map(k=>book.comparison(k)).join('')+'<p>'+esc(c.question)+'</p>';
  }
  function branchEvidence(c,choice){
    const record=WorkshopData.diagnosticEvidence(cfg.id,c,choice,cfg.sources);
    const status=record?.status||'missing';
    const text={
      unresolved:'Answer unknown. Both branches remain open.',
      missing:'No service chart linked to this answer. Treat it as a lead only.',
      incomplete:'Incomplete or mismatched reference. Check the applicable chart before proceeding.',
      conflict:'Conflicting references. Resolve the discrepancy before relying on this step.',
      conditional:'Reference only. Verify the installed equipment and the complete procedure.'
    };
    const sections=(record?.sections||[]).map(s=>'<div class="ws-source"><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+
      esc(s.title)+' ↗</a><div>'+esc(s.section)+'</div><small>'+esc(s.grade+' · '+s.scope)+'</small>'+
      (s.conflict?'<div class="ws-warn">'+esc(s.conflict)+'</div>':'')+'</div>').join('');
    const label={conditional:'Check fitment',missing:'Chart needed',conflict:'Source conflict',incomplete:'Check source',unresolved:'Unresolved'};
    return '<div class="ws-branch-evidence" data-support="'+esc(status)+'"><b>'+esc(label[status]||label.missing)+'</b><small>'+esc(text[status]||text.missing)+'</small>'+sections+'</div>';
  }
  function branchComparison(c,follow=false){
    return ['yes','no'].map(k=>'<p><b>'+ (k==='yes'?'Yes':'No') +'</b> · '+esc(c[k])+'</p>'+branchEvidence(c,k)+(follow?nextCase(c,k):'')).join('');
  }
  function catalogCard(id,book){
    const alternatives=book.candidates.filter(c=>c.component===id);
    if(!alternatives.length)return '';
    const refs=[...new Set(alternatives.map(c=>c.ref))];
    return header('Catalog candidates','<p>Installed part number unconfirmed. Match the vehicle and equipment before selecting a replacement.</p>'+
      alternatives.map(c=>'<div class="ws-source"><b>'+esc(c.number)+'</b><div>'+esc(c.label)+'</div></div>').join('')+
      refs.map(k=>{
        const s=cfg.sources[k];
        return '<div class="ws-source"><a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc(s.title)+' ↗</a><small>'+esc(s.grade+' · '+s.section)+'</small></div>'+
          (book.comparison(k)||(s.conflict?'<details><summary>Catalog conflict</summary><p>'+esc(s.conflict)+'</p></details>':''));
      }).join(''));
  }
  function sources(keys){
    return Array.from(new Set(keys)).map(key=>{
      const r=cfg.sources[key];if(!r||r.vehicle&&r.vehicle!==cfg.id||!/^https:\/\//.test(r.url))return '';
      return '<div class="ws-source"><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+' ↗</a><div>'+esc(r.section)+'</div><small>'+esc(r.grade+' · '+cfg.grades[r.grade]+' · '+r.scope)+'</small><small>Edition '+esc(r.date)+' · reviewed '+esc(r.accessed||cfg.accessed)+'</small></div>';
    }).join('');
  }
  const relatedCases=id=>cfg.cases.filter(v=>v.part===id||model.within(v.part,id)||model.within(id,v.part));
  const relatedPaths=id=>cfg.circuits.filter(v=>v.nodes.includes(id)||v.nodes.slice(2,-1).some(k=>model.within(k,id)||model.within(id,k)));
  const header=(label,content)=>'<h4>'+esc(label)+'</h4>'+content;
  function info(){
    const p=model.items.get(state.selected),id=p.id;
    const ancestors=model.path(id);
    const out=$('#ws-info');
    for(const b of all('.ws-tabs [data-act=tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.value));
    if(state.wheelbase&&(tab!=='verify'||state.selected!=='vehicle'||state.isolated||state.fraction)){
      state.wheelbase=false;engine.wake();
    }
    if(tab==='verify'){
      register.render(out,{pick(id,kind,route){
        if(kind==='Diagnostic')return mode('diagnose',route);
        if(kind==='Circuit'||(route&&['Terminal','Circuit claim'].includes(kind)))return mode('electric',route);
        clearAudit();select(id,true);
      },apply:auditView,wheelbase:state.wheelbase});
      return;
    }
    const keys=p.refs.concat(p.specs.map(s=>cfg.specifications[s]?.ref));
    if(state.mode==='diagnose')keys.push(...currentCase.refs);
    if(state.mode==='electric'&&state.circuit.source)keys.push(state.circuit.source);
    let html='<div class="ws-crumb">'+ancestors.slice(1,-1).map(k=>button('pick',model.items.get(k).name,k)).join(' / ')+'</div><h2>'+esc(p.name)+'</h2>';
    html+='<div class="ws-id">'+esc(p.key)+'</div>';
    if(tab==='service'&&steps.length){
      const [nums,title,part,summary]=steps[serviceStep];
      html=header('03-001/99 · service reference','<h2>Cab Plus driveline</h2><div class="ws-warn">Two-piece layout only. Verify the equipment. Use the complete bulletin and safe support procedure. The exploded view is illustrative.</div>'+
        '<h3>'+esc(nums+' · '+title)+'</h3><p>'+esc(summary)+'</p>'+
        steps.map(([n,t],i)=>button('service',n+' · '+t,i,'ws-related'+(i===serviceStep?' current':''))).join('')+
        button('pick','Inspect '+model.items.get(part).name,part)+sources(['joint']));
    }else if(tab==='notes'){
      html+=header('Repair notes','<p>Only on this browser. Leave out personal details and VINs.</p><textarea aria-label="Local repair notes" id="ws-notes" rows="8">'+esc(saved.notes[id]||'')+'</textarea>'+button('note','Save notes'));
    }else if(tab==='sources'){
      html+='<p>'+esc(cfg.config)+'</p><p>'+esc(cfg.limit)+'</p>';
      html+=header('Selection references',sources(keys)||'<p>No component-specific source. Illustrative geometry only.</p>');
      html+=header('Profile library',sources(Object.keys(cfg.sources).filter(k=>!keys.includes(k))));
    }else if(state.mode==='diagnose'){
      const c=currentCase;
      html+='<p>'+esc(cfg.config)+'</p>';
      html+='<div class="ws-warn">'+esc(cfg.danger)+'</div>';
      html+=header('Evidence check', '<h3>'+esc(c.title)+'</h3>'+casePrompt(c));
      html+='<div class="ws-inline">'+button('answer','Yes','yes')+button('answer','No','no')+button('answer','Unknown','unknown')+'</div>';
      if(answer)html+=header('Next check · '+answer,'<p>'+esc(answer==='unknown'?'Keep both possibilities open. Save the circumstances and retrieve the applicable service chart before testing.':c[answer])+'</p>'+branchEvidence(c,answer)+nextCase(c,answer));
      html+=header('Next decision',answer&&answer!=='unknown'?'<p>Does independent evidence support this branch?</p><div class="ws-inline">'+button('confirm','Yes','yes')+button('confirm','No','no')+button('confirm','Unknown','unknown')+'</div><p id="ws-decision" role="status"></p>':'<p>Answer the evidence check first. An unknown result leaves both branches open.</p>');
      html+='<details class="ws-compare"'+(answer?'':' open')+'><summary>Compare both branches</summary>'+branchComparison(c)+'</details>';
      html+=header('Evidence and tools','<p>Record symptoms and freeze-frame data where available. Use a compatible scanner, the exact service chart and a qualified technician for loaded tests. No fault is confirmed by a code alone.</p>');
      html+=diagnosticLog(c);
      html+=header('Post-repair check','<p>'+esc(c.verify)+'</p>');
      html+=guideLink(profile.caseLog?'case-log':'troubleshooting','Original vehicle history and guides')+header('Case background',sources(c.refs));
    }else if(state.mode==='electric'){
      const c=state.circuit;
      html+='<div class="ws-warn">'+esc(cfg.danger)+'</div>';
      html+=chartDetails(register,c);
      html+=selectorLinks(id,register);
      html+=bench();
      html+=header('Functional path · E','<p>Orange traces supply or control and blue traces return. Red marks the exercise fault. The highlighted segment illustrates the fault type only. Use the matching diagram for actual wiring.</p>');
      html+=header('Protected functions',c.protectedBy.map(f=>'<div class="ws-fuse">'+button('fuse',(cfg.make==='dodge'?'Cavity ':'Label / row ')+f.cavity+' · '+(f.amp?f.amp+' A':'relay'),f.cavity)+'<p>'+esc(f.name)+'</p><small>'+esc(f.limit||('Screenshot '+(f.n?'#'+f.n:'index unavailable')+' · check TIPM lid'))+'</small></div>').join('')||'<p>Exact fuse and relay assignment unknown.</p>');
      const others=relatedPaths(id).filter(path=>path!==c);
      if(others.length)html+=header('Also uses '+p.name,others.map(path=>button('circuit',path.name,path.id,'ws-related')).join(''));
      const cases=relatedCases(id);
      if(cases.length)html+=header('Symptoms and checks',cases.map(c=>button('case',c.title,c.id,'ws-related')).join(''));

      html+=header('Evidence',sources([...new Set([c.source,...keys].filter(Boolean))])||'<p>No verified end-to-end diagram. No pin or wire-color data shown.</p>');
    }else if(state.mode==='flow'){
      html+=header(state.flow.name+' · illustrative','<p>'+esc(state.flow.description)+'</p><p>Arrows show functional direction. Paths and speeds are schematic. Use the part buttons to locate each stage.</p>');
      html+=header('Selected stage','<p>'+esc(p.role)+'</p>'+button('pick','Inspect part',id)+sources(keys));
    }else if(state.mode==='differential'){
      const delta=Math.round(state.bias*100);
      html+=header('Open differential · concept','<p>The ring gear turns the carrier around the axle axis. At equal wheel speeds, the two spider gears orbit without spinning on the cross shaft.</p>'+
        '<div class="ws-spec"><small>Relative speeds · carrier = 100</small><strong>L '+(100-delta)+' / R '+(100+delta)+'</strong></div>'+
        '<p>When one side slows, the other gains the same speed. The spiders now turn on the cross shaft. The average remains the carrier speed.</p>'+
        '<p>Illustrative tooth counts and speeds. No fitted differential type, gear ratio or factory timing is implied. Bearings are shown as stationary references.</p>'+button('pick','Inspect carrier','carrier')+sources(['rearGear']));
    }else if(state.mode==='motion'){
      html+=header('Conceptual motion','<p>One cylinder cutaway. A full four-stroke cycle takes two crank revolutions and one cam revolution. This rig illustrates the relationship only. Pick a stroke to freeze its midpoint or drag the crank slider. Blue shows intake and compression, orange shows power and exhaust. Copy link pauses at the displayed angle. This study omits real valve overlap, timing and firing order.</p>'+sources(['cycle']));
    }else{
      if(aliases[id])html+='<small>Also indexed under '+esc(aliases[id])+'</small>';
      html+='<p>'+esc(p.role)+'</p><div class="ws-inline">'+button('focus','Focus')+button('isolate',state.isolated===id?'Show all':'Isolate')+button('sub','Explode group')+button('hide',state.hidden.has(id)?'Show':'Hide',id)+'</div>';
      html+=shifterStudy(id)+selectorLinks(id,register)+measurementCard(p)+inspection(p);
      html+=catalogCard(id,register);
      if(p.specs.length)for(const k of p.specs){
        html+=specCard(p,k,register);
      }else if(p.fastener)html+='<p>Torque · unknown</p>';
      if(p.access)html+=header('Access dependencies','<p>'+esc(p.access)+'</p><small>Prerequisite summary only. Use the full procedure and calibrated tools. Explosion order does not specify removal order.</small>');
      if(p.fastener||p.access)html+='<div class="ws-warn">'+esc(cfg.danger)+'</div>';
      html+='<div class="ws-inline">'+button('star',saved.stars.includes(id)?'Unsave':'Save')+button('task',saved.tasks.includes(id)?'Remove task':'+ Checklist')+button('tab','Notes','notes')+'</div>';
      const siblings=p.children.length?p.children:model.items.get(p.parent)?.children.filter(k=>k!==id)||[];
      if(siblings.length)html+=header(p.children.length?'Contains':'Same assembly',siblings.map(k=>button('pick',model.items.get(k).name,k,'ws-related')).join(''));
      const relevant=relatedPaths(id),cases=relatedCases(id);
      if(relevant.length)html+=header('Related circuits',relevant.map(c=>button('circuit',c.name,c.id,'ws-related')).join(''));
      if(cases.length)html+=header('Symptoms and checks',cases.map(c=>button('case',c.title,c.id,'ws-related')).join(''));
      const flows=cfg.flows.filter(f=>f.nodes.includes(id));
      if(flows.length)html+=header('System flow',flows.map(f=>button('flow',f.name,f.id,'ws-related')).join(''));
      html+=header('Documentation',sources(keys)||'<p>E · Illustrative geometry. Dimensions, part numbers and service limits for this item remain unverified.</p>');
      html+='<p>'+esc(cfg.limit)+'</p>';
    }
    out.innerHTML=html;
    bindSelectorFace(out);
    bindMeasurements(out);
    for(const b of out.querySelectorAll('[data-hw-pick],[data-hw-path],[data-follow]')){
      b.onclick=()=>{
        const {hwPick,hwPath,follow}=b.dataset;
        if(follow)return mode('diagnose',follow);
        if(hwPath)return mode('electric',hwPath);
        remember();select(hwPick,true);
        const card=out.querySelector('.ws-hardware-record');
        if(card&&hwPick.startsWith('joint-bolt-')){
          card.open=true;card.scrollIntoView({block:'nearest'});
          card.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
        }
      };
    }
    for(const b of all('[data-act=tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.value));
  }

  function cycleReadout(degree){
    const scrub=$('#ws-crank');
    if(!scrub)return;
    const stroke=Math.floor(degree/180);
    const readout=$('#ws-angle');
    const cam=degree/2;
    if(+scrub.value!==degree)scrub.value=degree;
    readout.textContent='Crank '+degree+'° · Cam '+cam+'°';
    scrub.setAttribute('aria-valuetext',cycles[stroke].split(' · ')[0]+', crank '+degree+' degrees');
    if(scrub.dataset.stroke!==String(stroke)){
      scrub.dataset.stroke=stroke;
      $('.ws-stroke').textContent=cycles[stroke];
      for(const el of all('[data-act=stroke]'))el.setAttribute('aria-pressed',String(+el.dataset.value===stroke));
    }
  }
  function seekCycle(angle,updateLink=true){
    if(state.mode!=='motion'||!Number.isInteger(angle)||angle<0||angle>=720)return;
    state.play=false;
    engine.step(angle-state.phase);
    $('[data-act=play]').textContent='Play';
    cycleReadout(angle);if(updateLink)sync();
  }
  function controls(){
    const c=state.circuit;
    let html='';
    for(const b of all('.ws-saved button:not([data-act=units])'))b.disabled=state.mode!=='parts';
    if(state.mode==='parts'){
      const group=itemsGroup();
      html='<div class="ws-spread"><label for="ws-spread">Explode <output>'+Math.round(state.fraction*100)+'%</output></label><input id="ws-spread" type="range" min="0" max="100" value="'+Math.round(state.fraction*100)+'">'+button('spread',state.fraction>.95?'Reassemble':'Expand')+button('restore','Reset')+'</div>';
      html+='<div class="ws-inline"><select id="ws-level" aria-label="Assembly level">'+levels.map((v,i)=>opt(i,i+' · '+v,state.level===i)).join('')+'</select><select id="ws-scope" aria-label="Explosion scope">'+Array.from(model.items.values()).filter(n=>n.children.length).map(n=>opt(n.id,n.id==='vehicle'?'All systems':n.name,state.scope===n.id)).join('')+'</select><label class="ws-local" title="'+esc(group.name)+'">Group travel <input type="range" id="ws-local" min="0" max="200" value="'+((state.amounts[group.id]??1)*100)+'" aria-label="Travel of '+esc(group.name)+'"></label></div>';
    }else if(state.mode==='electric'){
      html='<div class="ws-inline"><select id="ws-circuit" aria-label="Choose circuit">'+cfg.circuits.map(v=>opt(v.id,v.name,c===v)).join('')+'</select><select id="ws-fault" aria-label="Simulated circuit state">'+Object.entries(E.faults).map(([v,label])=>opt(v,label,state.fault===v)).join('')+'</select></div>';
      const protectedPaths=cfg.circuits.flatMap(v=>v.protectedBy.map(f=>opt(v.id+'|'+f.cavity,f.cavity+' · '+v.name,false)));
      if(protectedPaths.length)html+='<select id="ws-protection" aria-label="Trace protection"><option value="">Fuse or relay → protected function</option>'+protectedPaths.join('')+'</select>';
      const trace=E.trace(c.nodes,state.fault,state.disconnected);
      html+='<div class="ws-inline ws-flow" aria-label="Functional circuit">'+trace.nodes.map((id,j)=>
        (j?'<span class="'+(trace.affected===j?'ws-fault-edge':'')+'">'+(j===trace.cut?'×':'→')+'</span>':'')+
        button('path',model.items.get(id).name,id,state.selected===id?'ws-active-node':'')).join('')+'</div>';
    }else if(state.mode==='flow'){
      html='<select aria-label="Choose flow" id="ws-flow">'+cfg.flows.map(v=>opt(v.id,v.name,v===state.flow)).join('')+'</select><div class="ws-inline ws-flow">'+state.flow.nodes.map(id=>button('path',model.items.get(id).name,id)).join(' → ')+'</div>';
    }else if(state.mode==='diagnose'){
      html='<div class="ws-inline"><select aria-label="Choose diagnostic case" id="ws-case">'+cfg.cases.map(c=>opt(c.id,c.title,c===currentCase)).join('')+'</select>'+button('focus','Locate')+'</div><small>Owner history and hypotheses · check safety restrictions before any inspection.</small>';
    }else if(state.mode==='differential'){
      html='<div class="ws-inline"><label for="ws-bias">Wheel speeds</label><select id="ws-bias">'+[[-.5,'Left faster'],[0,'Straight ahead'],[.5,'Right faster']].map(([v,t])=>opt(v,t,state.bias===v)).join('')+'</select></div>';
    }else html='<div class="ws-cycle">'+['Intake','Compression','Power','Exhaust'].map((name,i)=>button('stroke',name,i)).join('')+'</div>'+
      '<div class="ws-scrub"><input type="range" id="ws-crank" aria-label="Crank angle over two revolutions" min="0" max="719" step="1"><output id="ws-angle" for="ws-crank" aria-live="off"></output></div><div class="ws-stroke"></div>';
    if(state.mode==='differential'||state.mode==='motion'||state.mode==='flow'||state.mode==='electric'&&state.currentRatio>0){
      html+='<div class="ws-inline">'+button('play',state.play?'Pause':'Play')+button('step','Step')+button('rewind','Reset')+'<select aria-label="Animation speed" id="ws-speed">'+[.25,.5,1,2].map(n=>opt(n,n+'×',n===state.speed)).join('')+'</select></div>';
    }
    $('#ws-controls').innerHTML=html;
    if(state.mode==='motion')cycleReadout(Math.floor(state.phase));
    for(const b of all('.ws-modes button'))b.setAttribute('aria-pressed',String(state.mode===b.dataset.value));
    for(const k of ['xray','wire','labels','trails','ghost','fasteners','measure'])$('[data-act='+k+']').setAttribute('aria-pressed',String(state[k]));
    $('.ws-viewmark').textContent=state.bay?'Engine bay · body removed':state.mode==='flow'?'Illustrative flow':state.mode==='motion'?'Single cylinder · concept':state.isolated?'Isolated · '+model.items.get(state.isolated).name:cfg.engine+' · '+cfg.structure;
    const badge=$('.ws-audit-reset'),v=state.verification;
    badge.hidden=state.mode!=='parts'||!state.only&&(!v||!v.overlay&&v.grade==='all');
    badge.textContent=state.only?'Subset · clear ×':v?v.field+' · '+v.grade+' ×':'';
    dialog.classList.toggle('ws-motion',state.mode==='motion');
  }
  function itemsGroup(){
    let group=model.items.get(state.selected);
    if(!group.children.length)group=model.items.get(group.parent);
    return group.id==='vehicle'?model.items.get(state.scope==='vehicle'?'power':state.scope):group;
  }
  function refresh(top=true){
    tree();info();controls();sync();
    if(top)$('#ws-info').scrollTop=0;
    const picked=$('.ws-node.picked');
    if(picked&&($('#ws-find').value==='')){
      const list=$('#ws-list'),r=picked.getBoundingClientRect(),l=list.getBoundingClientRect();
      if(r.bottom>l.bottom||r.top<l.top)list.scrollTop+=r.top-l.top-72;
    }
  }
  function expose(id){
    if(!model.items.has(id))return;
    state.selected=id;
    if(!engine.canShow(id))state.bay=state.underside=false;
    if(model.items.get(id).fastener||model.items.get(id).hardware)state.fasteners=true;
    for(const p of model.path(id)){expanded.add(p);state.hidden.delete(p);}
    if(state.isolated&&!model.inView(id,state.isolated))state.isolated=null;
  }
  function select(id,zoom=false){
    if(!model.items.has(id))return;
    if(state.brake&&!model.within(id,'selector'))resetStudy();
    if(state.mode==='differential'){
      state.mode='parts';state.phase=0;state.play=false;
    }
    if(state.mode!=='parts'){
      $('#ws-camera').value='quarter';
      state.mode='parts';state.play=false;state.isolated=null;state.xray=false;
    }
    if(state.only&&!state.only.has(id))state.only=null;
    if(state.verification&&state.verification.grade!=='all'&&state.verification.lookup(id)!==state.verification.grade)clearAudit();
    expose(id);tab='card';
    const p=model.items.get(id);
    const tiny=p.fastener;
    if(zoom&&tiny){
      state.scope='vehicle';state.level=5;state.isolated=p.parent;
      $('#ws-camera').value=p.parent==='joint'?'rearQuarter':'quarter';
      engine.spread(.74,true,false);engine.angle(p.parent==='joint'?'joint':'quarter');
    }else if(zoom&&id==='vehicle'){
      state.isolated=null;engine.refresh();engine.fit();
    }else{
      if(zoom&&!state.isolated&&id!=='body'&&!state.fraction)state.xray=true;
      engine.refresh();if(zoom)engine.fit(id);
    }
    refresh();
    if(matchMedia('(max-width:920px)').matches&&zoom)$('.ws-center').scrollIntoView({block:'start'});
  }
  function mode(next,value){
    if(cfg.make==='kia'){resetStudy();state.housingClear=false;}
    state.wheelbase=false;clearAudit();state.only=null;state.multi.clear();engine.measure(null);tab='card';answer='';state.mode=next;state.play=false;state.phase=0;
    state.hidden.clear();state.isolated=null;state.underside=state.bay=false;$('#ws-camera').value='quarter';$('#ws-settings').hidden=true;state.wire=false;state.xray=false;state.cut='off';state.opacity=1;
    $('#ws-plane').value='off';$('#ws-alpha').value='100';state.scope='vehicle';state.level=5;
    if(next==='diagnose'){
      currentCase=cfg.cases.find(c=>c.id===value)||relatedCases(state.selected)[0]||currentCase;
      expose(currentCase.part);state.xray=true;
    }else if(next==='electric'){
      state.circuit=cfg.circuits.find(c=>c.id===value)||relatedPaths(state.selected)[0]||cfg.circuits[0];
      state.fault='normal';probes.test='volts';updateBench();expose(state.circuit.nodes.at(-2));
    }else if(next==='flow'){
      state.flow=cfg.flows.find(f=>f.id===value)||cfg.flows.find(f=>f.nodes.includes(state.selected))||cfg.flows[0];
      state.fault='normal';expose(state.flow.nodes[1]);
    }else if(next==='differential'){
      expose('carrier');state.isolated='carrier';state.bias=.5;state.play=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    }else if(next==='motion'){expose('rotating');state.play=!matchMedia('(prefers-reduced-motion: reduce)').matches;}
    if(next==='parts')expose('power');
    engine.spread(next==='parts'?.68:next==='diagnose'?.46:0,true,false);
    if(next==='parts')$('#ws-camera').value='exploded';
    engine.step(0);engine.angle(next==='differential'?'rearQuarter':next==='motion'?'cycle':next==='parts'?'exploded':'quarter');
    refresh();
  }
  function reset(){
    state.amounts={};state.fasteners=true;state.ghost=false;state.trails=true;state.labels=true;
    state.depth=0;$('#ws-depth').value='0';$('#ws-camera').value='quarter';
    mode('parts');$('#ws-camera').value='quarter';engine.spread(0,true,false);engine.angle('quarter');
    state.housingClear=false;state.brake=false;state.parkDemo=false;state.parkT=0;
    if(window.SorentoShifter){SorentoShifter.resetPose(model);SorentoShifter.setHousingTransparent(model,false);}
    refresh();
  }
  function showWheelbase(key='wheelbase'){
    if(!register.exportData().measurements.some(m=>m.applicable&&m.key===key))return;
    mode('parts');tab='verify';state.selected='vehicle';state.amounts={};state.wheelbase=key==='height'?'height':true;
    $('#ws-camera').value='driver';
    engine.spread(0,true,false);engine.preset('driver');refresh();
    if(matchMedia('(max-width:920px)').matches)$('.ws-center').scrollIntoView({block:'start'});
  }
  function readLocation(){
    const q=route(),id=q.get('part');
    if(q.get('vehicle')!==profile.id||!id)return;
    if(!dialog.open){open(false);if(!engine)return;}
    if(!engine)return;
    const m=q.get('mode');
    if(m==='differential'&&cfg.make==='mazda'||m==='electric'||m==='diagnose'||m==='flow'||m==='motion'){
      mode(m,q.get(m==='electric'?'circuit':m==='flow'?'flow':'case'));
      if(m==='motion'&&/^\d{1,3}$/.test(q.get('angle')||''))seekCycle(Number(q.get('angle')));
      if(m==='electric'&&Object.hasOwn(E.faults,q.get('fault'))){state.fault=q.get('fault');updateBench();}
      if(m==='electric'||m==='flow'){
        if((m==='electric'?state.circuit:state.flow).nodes.includes(id)||m==='electric'&&id==='negative')expose(id);
        engine.refresh();refresh();
      }
    }else{
      mode('parts');
      if(model.items.has(id))select(id,id!=='power');
      else inform('Unknown part for this vehicle. Showing the powertrain.');
      if(q.has('spread')&&Number.isFinite(+q.get('spread')))engine.spread(+q.get('spread')/100,true,false);
      if(model.items.has(q.get('isolate'))){
        state.xray=false;state.scope=q.get('isolate');engine.isolate(state.scope);
        const angle=state.scope==='cable'?'quarter':model.context.has(state.scope)?state.scope:
          cfg.make==='mazda'&&model.within(state.scope,'rearAxle')?(state.scope==='carrier'?'rearQuarter':'rearAxle'):'quarter';
        $('#ws-camera').value=angle;engine.angle(angle);
      }else if(q.has('spread'))engine.fit(id==='vehicle'?null:id);
      if(q.get('tab')==='verify'){
        if(id==='vehicle'&&register.exportData().measurements.some(m=>m.applicable&&m.key===q.get('dimension')))return showWheelbase(q.get('dimension'));
        tab='verify';
        const v=register.reset({field:q.get('field'),grade:q.get('grade'),overlay:q.get('overlay')==='1'});
        if(v.grade!=='all'||v.overlay||v.field!=='identity')auditView(v.field,v.grade,v.overlay);
        if(matchMedia('(max-width:920px)').matches)requestAnimationFrame(()=>$('.ws-details').scrollIntoView({block:'start'}));
      }
      refresh();
    }
  }
  function evidenceDirectory(){
    const index=WorkshopIndex[profile.id],directory=WorkshopVerification.fromDirectory(cfg,profile,index,WorkshopDirectory[profile.id]);
    const host=$('.ws-layout');
    host.innerHTML='<main class="ws-fallback"><section class="ws-summary"><h2>Component directory</h2><p>3D unavailable. Browse the same evidence and specifications here, or return to the garage for the 2D guide.</p><p>'+esc(cfg.config)+'</p><div class="ws-warn">'+esc(cfg.danger)+'</div><div id="ws-text-part" tabindex="-1"></div></section><div id="ws-info"></div></main>';
    $('.ws-jump').hidden=true;
    function show(id,kind,route){
      const p=directory.items.get(id);
      if(!p)return;
      const c=kind==='Diagnostic'&&cfg.cases.find(v=>v.id===route);
      const path=['Terminal','Circuit claim','Circuit'].includes(kind)&&cfg.circuits.find(v=>v.id===route);
      const card=$('#ws-text-part');
      let html='<h3>'+esc(p.name)+'</h3><p>'+esc(p.role)+'</p>';
      if(c)html+=header(c.title,casePrompt(c,directory.register)+branchComparison(c,true)+'<p>'+esc(c.verify)+'</p>'+header('Case background',sources(c.refs)));
      if(path)html+=header(path.name,'<p>Conceptual path · '+path.nodes.map(k=>esc(directory.items.get(k).name)).join(' → ')+'</p>'+sources([path.source]));
      for(const key of p.specs)html+=specCard(p,key,directory.register);
      if(path)html+=chartDetails(directory.register,path);
      if(!path&&!c)html+=selectorLinks(id,directory.register)+catalogCard(id,directory.register);
      card.innerHTML=html+hardwareRecord(p,directory.register,directory.items)+sources([...p.refs,...p.specs.map(k=>cfg.specifications[k].ref)]);
      bindSelectorFace(card);
      if(kind){card.focus();card.scrollIntoView({block:'nearest'});}
    }
    $('#ws-text-part').onclick=event=>{
      const jump=event.target.closest('[data-hw-pick],[data-hw-path],[data-follow]');
      if(!jump)return;
      const {hwPick,hwPath,follow}=jump.dataset;
      const c=cfg.cases.find(v=>v.id===follow);
      const path=cfg.circuits.find(v=>v.id===hwPath);
      if(c)show(c.part,'Diagnostic',c.id);
      else if(path)show(path.nodes.at(-2),'Circuit',path.id);
      else if(hwPick)show(hwPick,'Component');
    };
    const q=route();
    const activeCase=q.get('mode')==='diagnose'&&cfg.cases.find(c=>c.id===q.get('case')&&c.part===q.get('part'));
    if(activeCase)show(activeCase.part,'Diagnostic',activeCase.id);
    else show(directory.items.has(q.get('part'))&&q.get('part')!=='vehicle'?q.get('part'):cfg.demo);
    directory.register.render($('#ws-info'),{pick:show,apply:()=>{},flat:true});
  }
  function open(initial=true){
    if(dialog.open)return;
    if(!dialog.children.length||$('.ws-fallback'))markup();
    dialog.showModal();document.documentElement.classList.add('ws-open');
    try{
      if(!engine){
        if(!window.WebGLRenderingContext||!$('.ws-stage canvas').getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})&&!$('.ws-stage canvas').getContext('webgl',{antialias:true,alpha:true,powerPreference:'high-performance'}))throw new Error('WebGL unavailable');
        model=AssemblyModel.build(THREE,VehicleBodies,profile,cfg,saved.quality);
        graph=E.graph(model,cfg);
        register=WorkshopVerification.create(model,cfg,profile);
        engine=WorkshopView.mount($('.ws-stage'),model,cfg,(id,multi)=>{
          if(state.mode==='differential'){state.mode='parts';state.play=false;state.phase=0;engine.refresh();}
          if(state.mode==='parts'){
            remember();
            if(multi){toggleMember(id);return;}
          }
          const route=state.mode==='electric'?state.circuit:state.mode==='flow'?state.flow:null;
          if(route?.nodes.includes(id)||state.mode==='electric'&&id==='negative'){expose(id);engine.refresh();refresh();}else select(id);
        });
        state=engine.state;state.multi=new Set();engine.quality(saved.quality);
        $('.ws-stage').addEventListener('spreadend',()=>{sync();if(state.scope==='selector')info();});
        $('.ws-stage').addEventListener('parkend',()=>refresh(false));
        $('.ws-stage').addEventListener('spread',e=>{
          if(!$('#ws-spread'))return;$('[data-act=spread]').textContent=e.detail>.95?'Reassemble':'Expand';$('#ws-spread').value=Math.round(e.detail*100);$('.ws-spread output').textContent=Math.round(e.detail*100)+'%';
        });
        $('.ws-stage').addEventListener('stroke',e=>cycleReadout(e.detail));
        if(cfg.id==='kia-sorento-2011'&&window.SorentoShifter){
          const target=model,view=engine;
          SorentoShifter.apply(THREE,model).then(ok=>{
            if(model!==target||engine!==view)return;
            if(!ok||!engine)return;
            engine.adopt(model.parts.filter(m=>m.userData.glbSelector));
            if(state.isolated&&model.within(state.isolated,'selector'))engine.fit(state.isolated);
            refresh();
          });
        }
      }
      engine.show();
      if(initial){state.selected='power';mode('parts');}
    }catch(e){
      if(e.message!=='WebGL unavailable')console.error(e);
      engine?.dispose();engine=state=null;
      evidenceDirectory();
    }
  }
  function close(){
    if(!dialog.open)return;
    engine?.pause();dialog.close();document.documentElement.classList.remove('ws-open');
    if(route().has('part'))history.replaceState(null,'','#vehicle='+profile.id+'&section=simulator');
  }
  function toggleList(k,id){
    saved[k]=saved[k].includes(id)?saved[k].filter(x=>x!==id):saved[k].concat(id);
    if(k==='tasks'&&!saved.tasks.includes(id))saved.done=saved.done.filter(x=>x!==id);
    persist();refresh(false);
  }
  function go(hash){
    const vehicle=new URLSearchParams(hash.slice(1)).get('vehicle');
    if(vehicle!==profile.id){location.hash=hash;return;}
    history.replaceState(null,'',hash);if($('#ws-find'))$('#ws-find').value='';filter='all';readLocation();
  }
  dialog.addEventListener('click',async e=>{
    const result=e.target.closest('[data-result]'),guide=e.target.closest('[data-guide]');
    if(result){e.preventDefault();go(result.hash);return;}
    if(guide){close();return;}
    const b=e.target.closest('[data-act]');if(!b)return;
    const {act,value}=b.dataset;
    if(act==='close'){close();return;}
    if(act==='copy'){
      if(state?.mode==='motion')seekCycle(Math.floor(state.phase));
      try{await navigator.clipboard.writeText(location.href);inform('Part link copied');}catch{inform('Copy the current address from your browser.');}return;
    }
    if(!engine)return;
    const id=state.selected,p=model.items.get(id);
    if(['wheelbase','pick','example','hide','focus','isolate','sub','spread','restore','preset','wire','labels','xray','fasteners','ghost','trails','invert','connections','hardware','inside','compare','load-view','clear-view','member','unpin','service'].includes(act))remember();
    switch(act){
      case 'wheelbase':
        if(state.wheelbase!==(value==='height'?'height':true))return showWheelbase(value||'wheelbase');
        state.wheelbase=false;engine.refresh();refresh(false);return;
      case 'service':{
        if(!steps[value])return;
        serviceStep=+value;tab='service';clearAudit();state.only=null;state.hidden.clear();
        const part=steps[value][2];expose(part);state.scope='vehicle';state.isolated='shaft';state.xray=false;
        engine.spread(0,true,false);engine.fit(part);refresh();return;
      }
      case 'member':toggleMember(value);return;
      case 'compare':showSet([...new Set(model.parts.map(m=>m.userData.owner))].filter(k=>[...state.multi].some(v=>model.within(k,v))));return;
      case 'unpin':state.multi.clear();state.only=null;engine.refresh();engine.fit();break;
      case 'hardware':showSet([...model.items.values()].filter(n=>(n.fastener||n.hardware)&&(model.within(n.id,id)||n.mates?.includes(id))).map(n=>n.id));return;
      case 'connections':showSet([id,...(graph.edges.get(id)||[]).map(e=>e.id)]);return;
      case 'inside':clearAudit();state.only=null;state.hidden.clear();state.scope=id;state.level=5;state.isolated=id;
        engine.spread(.8,true);break;
      case 'undo':case 'redo':{
        const [stack,other]=act==='undo'?[past,future]:[future,past];
        if(!stack.length)return inform('No more inspection history');
        other.push(snapshot());recover(stack.pop());return;
      }
      case 'save-view':saved.view=snapshot();if(persist())inform('Inspection view saved for this vehicle');return;
      case 'load-view':recover(saved.view);return;
      case 'units':state.imperial=!state.imperial;engine.refresh();inform(state.imperial?'Measure in inches':'Measure in millimetres');return;
      case 'invert':{
        const inverse=[...new Set(model.parts.map(m=>m.userData.owner))].filter(k=>!engine.canShow(k));
        if(inverse.length)showSet(inverse);else inform('All parts are already visible. Hide a part first.');return;
      }
      case 'clear-view':clearAudit();state.only=null;engine.refresh();engine.fit();break;
      case 'jump':$('.ws-'+value).scrollIntoView({block:'start'});return;
      case 'filter':filter=value;$('#ws-find').value='';tree();return;
      case 'expand':if(expanded.has(value))expanded.delete(value);else expanded.add(value);tree();return;
      case 'pick':select(value,true);return;
      case 'example':reset();filter='all';$('#ws-find').value='';select(cfg.demo,true);return;
      case 'tab':if(value==='verify'&&state.mode!=='parts')mode('parts');tab=value;info();sync();$('#ws-info').scrollTop=0;return;
      case 'hide':{
        const k=value||id;
        if(k==='vehicle'){inform('Use Reset to show all assemblies.');return;}
        if(model.path(k).some(n=>state.hidden.has(n)))model.path(k).forEach(n=>state.hidden.delete(n));else state.hidden.add(k);
        engine.refresh();break;
      }
      case 'focus':expose(id);engine.refresh();engine.fit(id);break;
      case 'fit':engine.fit();return;
      case 'isolate':state.only=null;clearAudit();expose(id);engine.isolate(state.isolated===id?null:id);break;
      case 'sub':{
        state.only=null;clearAudit();
        const g=itemsGroup();state.scope=g.id;state.level=5;expose(id);state.isolated=g.id;
        engine.spread(0,true,false);engine.spread(1);break;
      }
      case 'spread':if(state.brake)resetStudy();state.wheelbase=false;engine.spread(state.fraction>.95?0:1);break;
      case 'restore':reset();return;
      case 'housing':
        state.housingClear=!state.housingClear;
        if(window.SorentoShifter)SorentoShifter.setHousingTransparent(model,state.housingClear);
        engine.refresh();refresh();return;
      case 'shifter':
        mode('parts');frameStudy();engine.spread(0,true);engine.angle('quarter');refresh();return;
      case 'study':
        resetStudy();frameStudy();engine.spread(0);refresh(false);return;
      case 'splitstudy':{
        const collapse=state.scope==='selector'&&state.fraction>.5;
        resetStudy();frameStudy();engine.spread(collapse?0:1);refresh(false);return;
      }
      case 'brake':
        if(state.brake)resetStudy();
        else{
          frameStudy();engine.spread(0,true);state.brake=true;
          SorentoShifter.pose(model,.32,true);
        }
        engine.refresh();refresh(false);return;
      case 'parkdemo':
        if(!state.brake){inform('Park remains locked. Apply the simulated brake first.');return;}
        frameStudy();engine.spread(0,true);state.parkDemo=true;state.parkT=.32;
        engine.refresh();refresh(false);return;
      case 'star':toggleList('stars',id);return;
      case 'task':toggleList('tasks',id);return;
      case 'done':toggleList('done',value);return;
      case 'note':saved.notes[id]=$('#ws-notes').value;if(persist())inform('Notes saved on this browser');return;
      case 'settings':$('#ws-settings').hidden=!$('#ws-settings').hidden;return;
      case 'full':dialog.classList.toggle('ws-wide');b.textContent=dialog.classList.contains('ws-wide')?'Show panels':'Enlarge';return;
      case 'preset':if(state.mode!=='parts')mode('parts');state.only=null;clearAudit();$('#ws-camera').value=value;engine.preset(value);break;
      case 'mode':mode(value);return;
      case 'case':mode('diagnose',value);return;
      case 'answer':answer=value;info();return;
      case 'confirm':if(value==='yes'&&WorkshopData.diagnosticEvidence(cfg.id,currentCase,answer,cfg.sources).status!=='conditional'){$('#ws-decision').textContent='Save the observation. This answer lacks an uncontested chart. Obtain the matching procedure before drawing a conclusion.';return;}$('#ws-decision').textContent=value==='yes'?'Document the evidence and confirm the repair against the applicable service chart. After repair, '+currentCase.verify:value==='no'?'Revisit the other branch. '+currentCase[answer==='yes'?'no':'yes']:'Pause here. Save the observation and request the correct service chart. Do not replace parts on this evidence alone.';return;
      case 'flow':mode('flow',value);return;
      case 'circuit':mode('electric',value);return;
      case 'path':expose(value);engine.refresh();engine.fit(value);break;
      case 'fuse':expose('distribution');engine.refresh();engine.fit('distribution');inform('Distribution block highlighted. Confirm '+value+' on the physical cover.');break;
      case 'stroke':seekCycle(+value*180+90);return;
      case 'play':state.play=!state.play;engine.wake();controls();sync();return;
      case 'rewind':state.play=false;engine.step(-state.phase);controls();sync();return;
      case 'step':state.play=false;engine.step(state.mode==='differential'?15:state.mode==='motion'?90:72);controls();sync();return;
      case 'measure':
        startMeasure=state.measure?'':id;
        engine.measure(startMeasure);if(startMeasure)inform('Choose a second part. Model scale only.');break;
      default:if(['wire','labels','xray','fasteners','ghost','trails'].includes(act)){state[act]=!state[act];engine.refresh();}
    }
    refresh(false);
  });
  dialog.addEventListener('pointerdown',e=>{if(e.target.matches('input[type=range]'))remember();});
  dialog.addEventListener('input',event=>{
    const el=event.target,v=Number(el.value);
    if(el.id==='ws-observed'){
      (saved.results[currentCase.id]??={}).text=el.value;persist();return;
    }
    if(el.id==='ws-find'){tree();return;}
    // A long drag can exceed the browser's history write limit. Commit the URL on change.
    if(el.id==='ws-crank'){seekCycle(v,false);return;}
    if(el.id==='ws-notes'){saved.notes[state.selected]=el.value;persist();return;}
    if(state?.wheelbase&&(el.id==='ws-spread'||el.id==='ws-local')){
      state.wheelbase=false;info();
    }
    if(el.id==='ws-spread'){
      engine.spread(v/100,true,false);$('[data-act=spread]').textContent=v>95?'Reassemble':'Expand';$('.ws-spread output').textContent=v+'%';return;
    }
    if(el.id==='ws-local')state.amounts[itemsGroup().id]=v/100;
    else if(el.id==='ws-depth')state.depth=v/100;
    else if(el.id==='ws-alpha')state.opacity=v/100;
    else if(el.id==='ws-size')$('.ws-callout').style.fontSize=v+'px';
    else return;
    engine.refresh();
  });
  dialog.addEventListener('change',event=>{
    const el=event.target,v=el.value;
    if(el.id==='ws-car'){go('#'+new URLSearchParams({vehicle:v,section:'simulator',part:'vehicle',mode:'parts',...(tab==='verify'||!engine?{tab:'verify'}:{})}));return;}
    if(!engine)return;
    if(['ws-camera','ws-scope','ws-level','ws-plane'].includes(el.id))remember();
    switch(el.id){
      case 'ws-crank':sync();return;
      case 'ws-outcome':(saved.results[currentCase.id]??={}).outcome=v;persist();info();return;
      case 'ws-test':case 'ws-red':case 'ws-black':
        probes[el.id.slice(3)]=el.id==='ws-test'?v:+v;
        if(el.id==='ws-test'){updateBench();engine.refresh();controls();}
        info();$('#'+el.id).focus({preventScroll:true});return;
      case 'ws-spread':case 'ws-local':engine.fit();sync();return;
      case 'ws-flow':mode('flow',v);return;
      case 'ws-protection':if(v){const [c,k]=v.split('|');mode('electric',c);expose('distribution');engine.refresh();refresh();inform(k+' · '+state.circuit.name+' · confirm cover and equipment');}return;
      case 'ws-bias':state.bias=+v;state.phase=0;engine.step(0);info();return;
      case 'ws-speed':state.speed=+v;return;
      case 'ws-quality':saved.quality=v;persist();engine.quality(v);return;
      case 'ws-camera':state.only=null;clearAudit();if(v==='exploded'){mode('parts');return;}if(state.mode!=='parts')mode('parts');$('#ws-camera').value=v;engine.preset(v);break;
      case 'ws-scope':clearAudit();state.only=null;state.hidden.clear();state.bay=state.underside=false;state.scope=v;state.isolated=v==='vehicle'?null:v;expose(v);engine.refresh();engine.fit();break;
      case 'ws-level':state.level=+v;engine.refresh();engine.fit();break;
      case 'ws-plane':state.cut=v;engine.refresh();break;
      case 'ws-case':mode('diagnose',v);return;
      case 'ws-circuit':mode('electric',v);return;
      case 'ws-fault':state.fault=v;state.play=false;updateBench();engine.refresh();engine.step(-state.phase);break;
      default:return;
    }
    refresh();
  });
  dialog.addEventListener('keydown',e=>{
    if(e.target.matches('g[data-act]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  const launch=document.getElementById('ws-launch');
  launch.addEventListener('click',()=>open());
  const verify=document.createElement('button');
  verify.type='button';verify.id='ws-verify';verify.textContent='Verification';verify.setAttribute('aria-haspopup','dialog');
  launch.after(verify);
  verify.addEventListener('click',()=>go('#'+new URLSearchParams({vehicle:profile.id,section:'simulator',part:'vehicle',mode:'parts',tab:'verify'})));
  document.querySelector('[data-view="exploded"]').addEventListener('click',()=>{if(window.vehicleWebGLApi)open();});
  window.addEventListener('hashchange',()=>route().has('part')?readLocation():close());
  window.addEventListener('pagehide',e=>{if(!e.persisted)engine?.dispose();});
  if(route().has('part'))readLocation();
})();
