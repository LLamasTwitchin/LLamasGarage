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
  let saved={stars:[],tasks:[],done:[],notes:{},quality:'auto'};
  try{const x=JSON.parse(localStorage.getItem(key));if(x&&Array.isArray(x.stars)&&Array.isArray(x.tasks)&&Array.isArray(x.done)&&x.notes)Object.assign(saved,x);}catch{}
  let engine,model,state,tab='card',filter='all',answer='',currentCase=cfg.cases[0],startMeasure='',messageTimer;
  const expanded=new Set(['vehicle','power']);
  const cameras={exploded:'Exploded',quarter:'Front ¾',rearQuarter:'Rear ¾',front:'Front',rear:'Rear',driver:'Driver side',passenger:'Passenger side',top:'Top',bottom:'Bottom',engine:'Engine bay',interior:'Interior',dashboard:'Dashboard',gearbox:'Transmission',frontAxle:'Front suspension',rearAxle:'Rear suspension',power:'Electrical'};
  const modes={parts:'Mechanical',electric:'Electrical',diagnose:'Diagnostics',flow:'Flow',motion:'Cycle'};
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
        <div class="ws-toolbar"><select id="ws-camera" aria-label="View preset">${Object.entries(cameras).map(([id,t])=>opt(id,t)).join('')}</select>
         ${button('fit','Fit')}${button('xray','X-ray')}${button('wire','Wireframe')}${button('settings','Display')}${button('full','Enlarge')}</div>
        <div class="ws-stage"><canvas aria-label="Interactive assembly. Drag to rotate, wheel to zoom, click a part to inspect."></canvas>
          <svg class="ws-lines" aria-hidden="true"><line stroke="#f5a247" stroke-width="1.35"/></svg>
          <button class="ws-callout" data-act="focus" hidden></button>
          <div class="ws-distance"></div><div class="ws-missing">3D is unavailable. Use the parts list or return to the garage for the 2D guide.</div>
          <div class="ws-viewmark"></div>
          <div class="ws-cube" aria-label="Quick camera views">
            <svg viewBox="0 0 84 86"><g tabindex="0" role="button" aria-label="View top" data-act="preset" data-value="top"><path d="m8 24 34-17 34 17-34 17Z"/><text x="42" y="27">TOP</text></g><g tabindex="0" role="button" aria-label="View front" data-act="preset" data-value="front"><path d="M8 24v36l34 18V41Z"/><text transform="translate(25 53) skewY(26)">FRT</text></g><g tabindex="0" role="button" aria-label="View driver side" data-act="preset" data-value="driver"><path d="M76 24v36L42 78V41Z"/><text transform="translate(59 53) skewY(-26)">L</text></g></svg>
          </div>
          <div id="ws-settings" hidden>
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
       <aside class="ws-details"><div class="ws-tabs">${button('tab','Inspect','card')}${button('tab','Sources','sources')}${button('tab','Notes','notes')}</div>
          <div id="ws-info"></div>
       </aside>
      </div><div class="ws-toast" role="status"></div>`;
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
  function sources(keys){
    return Array.from(new Set(keys)).map(key=>{
      const r=cfg.sources[key];if(!r)return '';
      return '<div class="ws-source"><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+' ↗</a><div>'+esc(r.section)+'</div><small>'+esc(r.grade+' · '+cfg.grades[r.grade]+' · '+r.scope)+'</small><small>Edition '+esc(r.date)+(['signals','shift'].includes(key)?' · inherited link, access unconfirmed':' · reviewed '+cfg.accessed)+'</small></div>';
    }).join('');
  }
  const relatedCases=id=>cfg.cases.filter(v=>v.part===id||model.within(v.part,id)||model.within(id,v.part));
  const relatedPaths=id=>cfg.circuits.filter(v=>v.nodes.includes(id)||v.nodes.slice(2,-1).some(k=>model.within(k,id)||model.within(id,k)));
  const header=(label,content)=>'<h4>'+esc(label)+'</h4>'+content;
  function info(){
    const p=model.items.get(state.selected),id=p.id;
    const ancestors=model.path(id);
    const out=$('#ws-info');
    const keys=p.refs.concat(p.specs.map(s=>cfg.specifications[s]?.ref));
    if(state.mode==='diagnose')keys.push(...currentCase.refs);
    if(state.mode==='electric'&&state.circuit.source)keys.push(state.circuit.source);
    let html='<div class="ws-crumb">'+ancestors.slice(1,-1).map(k=>button('pick',model.items.get(k).name,k)).join(' / ')+'</div><h2>'+esc(p.name)+'</h2>';
    html+='<div class="ws-id">'+esc(p.key)+'</div>';
    if(tab==='notes'){
      html+=header('Repair notes','<p>Only on this browser. Leave out personal details and VINs.</p><textarea aria-label="Local repair notes" id="ws-notes" rows="8">'+esc(saved.notes[id]||'')+'</textarea>'+button('note','Save notes'));
    }else if(tab==='sources'){
      html+='<p>'+esc(cfg.config)+'</p><p>'+esc(cfg.limit)+'</p>';
      html+=header('Selection references',sources(keys)||'<p>No component-specific source. Illustrative geometry only.</p>');
      html+=header('Profile library',sources(Object.keys(cfg.sources).filter(k=>!keys.includes(k))));
    }else if(state.mode==='diagnose'){
      const c=currentCase;
      html+='<p>'+esc(cfg.config)+'</p>';
      html+='<div class="ws-warn">'+esc(cfg.danger)+'</div>';
      html+=header('Evidence check', '<h3>'+esc(c.title)+'</h3><p>'+esc(c.question)+'</p>');
      html+='<div class="ws-inline">'+button('answer','Yes','yes')+button('answer','No','no')+button('answer','Unknown','unknown')+'</div>';
      if(answer)html+=header('Next check · '+answer,'<p>'+esc(answer==='unknown'?'Keep both possibilities open. Save the circumstances and retrieve the applicable service chart before testing.':c[answer])+'</p>');
      html+=header('Next decision',answer&&answer!=='unknown'?'<p>Does independent evidence support this branch?</p><div class="ws-inline">'+button('confirm','Yes','yes')+button('confirm','No','no')+button('confirm','Unknown','unknown')+'</div><p id="ws-decision" role="status"></p>':'<p>Answer the evidence check first. An unknown result leaves both branches open.</p>');
      html+=header('Compare both branches','<p><b>Yes</b> · '+esc(c.yes)+'</p><p><b>No</b> · '+esc(c.no)+'</p>');
      html+=header('Evidence and tools','<p>Record symptoms and freeze-frame data where available. Use a compatible scanner, the exact service chart and a qualified technician for loaded tests. No fault is confirmed by a code alone.</p>');
      html+=header('Post-repair check','<p>'+esc(c.verify)+'</p>');
      html+=guideLink(profile.caseLog?'case-log':'troubleshooting','Original vehicle history and guides')+sources(c.refs);
    }else if(state.mode==='electric'){
      const c=state.circuit;
      html+='<div class="ws-warn">'+esc(cfg.danger)+'</div>';
      html+=header('Functional path · E','<p>Orange shows the supply or control relationship. Blue shows the conceptual return. These are logical links, not terminal assignments, cable routes or a series wiring diagram.</p>');
      html+=header('Protected functions',c.protectedBy.map(f=>'<div class="ws-fuse">'+button('fuse',(cfg.make==='dodge'?'Cavity ':'Label / row ')+f.cavity+' · '+(f.amp?f.amp+' A':'relay'),f.cavity)+'<p>'+esc(f.name)+'</p><small>'+esc(f.limit||('Screenshot '+(f.n?'#'+f.n:'index unavailable')+' · check TIPM lid'))+'</small></div>').join('')||'<p>Exact fuse and relay assignment unknown.</p>');
      const others=relatedPaths(id).filter(path=>path!==c);
      if(others.length)html+=header('Also uses '+p.name,others.map(path=>button('circuit',path.name,path.id,'ws-related')).join(''));
      html+=header('Simulation','<p>'+esc(state.fault==='normal'?'A complete example loop allows flow. Actual enable conditions vary.':'An open '+state.fault+' interrupts this example loop. Both opens can look like a dead load. Compare command, protected feed and return using the correct diagram.')+'</p>');
      html+=header('Evidence',sources([c.source])||'<p>No verified end-to-end diagram. No pin or wire-color data shown.</p>');
    }else if(state.mode==='flow'){
      html+=header(state.flow.name+' · illustrative','<p>'+esc(state.flow.description)+'</p><p>Arrows show functional direction. Paths and speeds are schematic. Use the part buttons to locate each stage.</p>');
      html+=header('Selected stage','<p>'+esc(p.role)+'</p>'+button('pick','Inspect part',id)+sources(keys));
    }else if(state.mode==='motion'){
      html+=header('Conceptual motion','<p>One cylinder cutaway. A full four-stroke cycle takes two crank revolutions and one cam revolution. This rig illustrates the relationship only. No valve timing or firing order is specified for this vehicle.</p>'+sources(['cycle']));
    }else{
      if(aliases[id])html+='<small>Also indexed under '+esc(aliases[id])+'</small>';
      html+='<p>'+esc(p.role)+'</p><div class="ws-inline">'+button('focus','Focus')+button('isolate',state.isolated===id?'Show all':'Isolate')+button('sub','Explode group')+button('hide',state.hidden.has(id)?'Show':'Hide',id)+'</div>';
      if(p.specs.length)for(const k of p.specs){
        const spec=cfg.specifications[k],ref=cfg.sources[spec.ref];
        html+='<div class="ws-spec"><small>'+esc(spec.label)+'</small><strong>'+esc(spec.value)+'</strong><p>'+esc(spec.note)+'</p><a href="'+esc(ref.url)+'" target="_blank" rel="noopener noreferrer">'+esc(ref.grade+' · '+ref.section)+' ↗</a></div>';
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
    for(const b of all('[data-act=tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.value));
  }

  function controls(){
    const c=state.circuit;
    let html='';
    if(state.mode==='parts'){
      const group=itemsGroup();
      html='<div class="ws-spread"><label for="ws-spread">Explode <output>'+Math.round(state.fraction*100)+'%</output></label><input id="ws-spread" type="range" min="0" max="100" value="'+Math.round(state.fraction*100)+'">'+button('spread',state.fraction>.95?'Reassemble':'Expand')+button('restore','Reset')+'</div>';
      html+='<div class="ws-inline"><select id="ws-level" aria-label="Assembly level">'+levels.map((v,i)=>opt(i,i+' · '+v,state.level===i)).join('')+'</select><select id="ws-scope" aria-label="Explosion scope">'+Array.from(model.items.values()).filter(n=>n.children.length).map(n=>opt(n.id,n.id==='vehicle'?'All systems':n.name,state.scope===n.id)).join('')+'</select><label class="ws-local" title="'+esc(group.name)+'">Group travel <input type="range" id="ws-local" min="0" max="200" value="'+((state.amounts[group.id]??1)*100)+'" aria-label="Travel of '+esc(group.name)+'"></label></div>';
    }else if(state.mode==='electric'){
      html='<div class="ws-inline"><select id="ws-circuit" aria-label="Choose circuit">'+cfg.circuits.map(v=>opt(v.id,v.name,c===v)).join('')+'</select><select id="ws-fault" aria-label="Simulated circuit state">'+['normal','supply','return'].map(v=>opt(v,v==='normal'?'Normal model':'Open '+v,state.fault===v)).join('')+'</select></div>';
      const protectedPaths=cfg.circuits.flatMap(v=>v.protectedBy.map(f=>opt(v.id+'|'+f.cavity,f.cavity+' · '+v.name,false)));
      if(protectedPaths.length)html+='<select id="ws-protection" aria-label="Trace protection"><option value="">Fuse or relay → protected function</option>'+protectedPaths.join('')+'</select>';
      html+='<div class="ws-inline ws-flow">'+c.nodes.map(id=>button('path',model.items.get(id).name,id)).join(' → ')+'</div>';
    }else if(state.mode==='flow'){
      html='<select aria-label="Choose flow" id="ws-flow">'+cfg.flows.map(v=>opt(v.id,v.name,v===state.flow)).join('')+'</select><div class="ws-inline ws-flow">'+state.flow.nodes.map(id=>button('path',model.items.get(id).name,id)).join(' → ')+'</div>';
    }else if(state.mode==='diagnose'){
      html='<div class="ws-inline"><select aria-label="Choose diagnostic case" id="ws-case">'+cfg.cases.map(c=>opt(c.id,c.title,c===currentCase)).join('')+'</select>'+button('focus','Locate')+'</div><small>Owner history and hypotheses · check safety restrictions before any inspection.</small>';
    }else html='<div class="ws-stroke"></div>';
    if(state.mode==='motion'||state.mode==='flow'||state.mode==='electric'&&state.fault==='normal'){
      html+='<div class="ws-inline">'+button('play',state.play?'Pause':'Play')+button('step','Step')+button('rewind','Reset')+'<select aria-label="Animation speed" id="ws-speed">'+[.25,.5,1,2].map(n=>opt(n,n+'×',n===state.speed)).join('')+'</select></div>';
    }
    $('#ws-controls').innerHTML=html;
    if($('.ws-stroke'))$('.ws-stroke').textContent=cycles[Math.floor(state.phase/180)];
    for(const b of all('.ws-modes button'))b.setAttribute('aria-pressed',String(state.mode===b.dataset.value));
    for(const k of ['xray','wire','labels','trails','ghost','fasteners','measure'])$('[data-act='+k+']').setAttribute('aria-pressed',String(state[k]));
    $('.ws-viewmark').textContent=state.bay?'Engine bay · body removed':state.mode==='flow'?'Illustrative flow':state.mode==='motion'?'Single cylinder · concept':state.isolated?'Isolated · '+model.items.get(state.isolated).name:cfg.engine+' · '+cfg.structure;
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
    if(model.items.get(id).fastener)state.fasteners=true;
    for(const p of model.path(id)){expanded.add(p);state.hidden.delete(p);}
    if(state.isolated&&!model.within(id,state.isolated))state.isolated=null;
  }
  function select(id,zoom=false){
    if(!model.items.has(id))return;
    if(state.mode!=='parts'){
      $('#ws-camera').value='quarter';
      state.mode='parts';state.play=false;state.isolated=null;state.xray=false;
    }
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
    engine.measure(null);tab='card';answer='';state.mode=next;state.play=false;state.phase=0;
    state.hidden.clear();state.isolated=null;state.underside=state.bay=false;$('#ws-camera').value='quarter';$('#ws-settings').hidden=true;state.wire=false;state.xray=false;state.cut='off';state.opacity=1;
    $('#ws-plane').value='off';$('#ws-alpha').value='100';state.scope='vehicle';state.level=5;
    if(next==='diagnose'){
      currentCase=cfg.cases.find(c=>c.id===value)||relatedCases(state.selected)[0]||currentCase;
      expose(currentCase.part);state.xray=true;
    }else if(next==='electric'){
      state.circuit=cfg.circuits.find(c=>c.id===value)||relatedPaths(state.selected)[0]||cfg.circuits[0];
      state.fault='normal';expose(state.circuit.nodes.at(-2));
    }else if(next==='flow'){
      state.flow=cfg.flows.find(f=>f.id===value)||cfg.flows.find(f=>f.nodes.includes(state.selected))||cfg.flows[0];
      state.fault='normal';expose(state.flow.nodes[1]);
    }else if(next==='motion'){expose('rotating');state.play=!matchMedia('(prefers-reduced-motion: reduce)').matches;}
    if(next==='parts')expose('power');
    engine.spread(next==='parts'?.68:next==='diagnose'?.46:0,true,false);
    if(next==='parts')$('#ws-camera').value='exploded';
    engine.step(0);engine.angle(next==='motion'?'cycle':next==='parts'?'exploded':'quarter');
    refresh();
  }
  function reset(){
    state.amounts={};state.fasteners=true;state.ghost=false;state.trails=true;state.labels=true;
    state.depth=0;$('#ws-depth').value='0';$('#ws-camera').value='quarter';
    mode('parts');$('#ws-camera').value='quarter';engine.spread(0,true,false);engine.angle('quarter');refresh();
  }
  function readLocation(){
    const q=route(),id=q.get('part');
    if(q.get('vehicle')!==profile.id||!id)return;
    if(!dialog.open){open(false);if(!engine)return;}
    if(!engine)return;
    const m=q.get('mode');
    if(m==='electric'||m==='diagnose'||m==='flow'||m==='motion'){
      mode(m,q.get(m==='electric'?'circuit':m==='flow'?'flow':'case'));
      if(m==='electric'&&state.circuit.nodes.includes(id)||m==='flow'&&state.flow.nodes.includes(id)){expose(id);engine.refresh();refresh();}
    }else{
      mode('parts');
      if(model.items.has(id))select(id,id!=='power');
      else inform('Unknown part for this vehicle. Showing the powertrain.');
    }
  }
  function open(initial=true){
    if(dialog.open)return;
    if(!dialog.children.length||$('.ws-fallback'))markup();
    dialog.showModal();document.documentElement.classList.add('ws-open');
    try{
      if(!engine){
        if(!window.WebGLRenderingContext||!$('.ws-stage canvas').getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})&&!$('.ws-stage canvas').getContext('webgl',{antialias:true,alpha:true,powerPreference:'high-performance'}))throw new Error('WebGL unavailable');
        model=AssemblyModel.build(THREE,VehicleBodies,profile,cfg,saved.quality);
        engine=WorkshopView.mount($('.ws-stage'),model,cfg,id=>{
          const route=state.mode==='electric'?state.circuit:state.mode==='flow'?state.flow:null;
          if(route?.nodes.includes(id)){expose(id);engine.refresh();refresh();}else select(id);
        });
        state=engine.state;engine.quality(saved.quality);
        $('.ws-stage').addEventListener('spread',e=>{
          if(!$('#ws-spread'))return;$('[data-act=spread]').textContent=e.detail>.95?'Reassemble':'Expand';$('#ws-spread').value=Math.round(e.detail*100);$('.ws-spread output').textContent=Math.round(e.detail*100)+'%';
        });
        $('.ws-stage').addEventListener('stroke',e=>{if($('.ws-stroke'))$('.ws-stroke').textContent=cycles[e.detail];});
      }
      engine.show();
      if(initial){state.selected='power';mode('parts');}
    }catch(e){
      if(e.message!=='WebGL unavailable')console.error(e);
      $('.ws-layout').innerHTML='<div class="ws-fallback"><h2>Component directory</h2><p>3D could not start. The original 2D guide remains available.</p><p>'+esc(cfg.config)+'</p><p>'+esc(cfg.danger)+'</p>'+
        cfg.specs.map(([,name,value,ref,note])=>'<h3>'+esc(name)+' · '+esc(value)+'</h3><p>'+esc(note)+'</p>'+sources([ref])).join('')+'</div>';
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
    history.replaceState(null,'',hash);$('#ws-find').value='';filter='all';readLocation();
  }
  dialog.addEventListener('click',async e=>{
    const result=e.target.closest('[data-result]'),guide=e.target.closest('[data-guide]');
    if(result){e.preventDefault();go(result.hash);return;}
    if(guide){close();return;}
    const b=e.target.closest('[data-act]');if(!b)return;
    const {act,value}=b.dataset;
    if(act==='close'){close();return;}
    if(act==='copy'){
      try{await navigator.clipboard.writeText(location.href);inform('Part link copied');}catch{inform('Copy the current address from your browser.');}return;
    }
    if(!engine)return;
    const id=state.selected,p=model.items.get(id);
    switch(act){
      case 'jump':$('.ws-'+value).scrollIntoView({block:'start'});return;
      case 'filter':filter=value;$('#ws-find').value='';tree();return;
      case 'expand':if(expanded.has(value))expanded.delete(value);else expanded.add(value);tree();return;
      case 'pick':select(value,true);return;
      case 'example':reset();filter='all';$('#ws-find').value='';select(cfg.demo,true);return;
      case 'tab':tab=value;info();$('#ws-info').scrollTop=0;return;
      case 'hide':{
        const k=value||id;
        if(k==='vehicle'){inform('Use Reset to show all assemblies.');return;}
        if(model.path(k).some(n=>state.hidden.has(n)))model.path(k).forEach(n=>state.hidden.delete(n));else state.hidden.add(k);
        engine.refresh();break;
      }
      case 'focus':expose(id);engine.refresh();engine.fit(id);break;
      case 'fit':engine.fit();return;
      case 'isolate':expose(id);engine.isolate(state.isolated===id?null:id);break;
      case 'sub':{
        const g=itemsGroup();state.scope=g.id;state.level=5;expose(id);state.isolated=g.id;
        engine.spread(0,true,false);engine.spread(1);break;
      }
      case 'spread':engine.spread(state.fraction>.95?0:1);break;
      case 'restore':reset();return;
      case 'star':toggleList('stars',id);return;
      case 'task':toggleList('tasks',id);return;
      case 'done':toggleList('done',value);return;
      case 'note':saved.notes[id]=$('#ws-notes').value;if(persist())inform('Notes saved on this browser');return;
      case 'settings':$('#ws-settings').hidden=!$('#ws-settings').hidden;return;
      case 'full':dialog.classList.toggle('ws-wide');b.textContent=dialog.classList.contains('ws-wide')?'Show panels':'Enlarge';return;
      case 'preset':$('#ws-camera').value=value;engine.preset(value);break;
      case 'mode':mode(value);return;
      case 'case':mode('diagnose',value);return;
      case 'answer':answer=value;info();return;
      case 'confirm':$('#ws-decision').textContent=value==='yes'?'Document the evidence and confirm the repair against the applicable service chart. After repair, '+currentCase.verify:value==='no'?'Revisit the other branch. '+currentCase[answer==='yes'?'no':'yes']:'Pause here. Save the observation and request the correct service chart. Do not replace parts on this evidence alone.';return;
      case 'flow':mode('flow',value);return;
      case 'circuit':mode('electric',value);return;
      case 'path':expose(value);engine.refresh();engine.fit(value);break;
      case 'fuse':expose('distribution');engine.refresh();engine.fit('distribution');inform('Distribution block highlighted. Confirm '+value+' on the physical cover.');break;
      case 'play':state.play=!state.play;engine.wake();controls();return;
      case 'rewind':state.play=false;engine.step(-state.phase);controls();return;
      case 'step':state.play=false;engine.step(state.mode==='motion'?90:72);controls();return;
      case 'measure':
        startMeasure=state.measure?'':id;
        engine.measure(startMeasure);if(startMeasure)inform('Choose a second part. Model scale only.');break;
      default:if(['wire','labels','xray','fasteners','ghost','trails'].includes(act)){state[act]=!state[act];engine.refresh();}
    }
    refresh(false);
  });
  dialog.addEventListener('input',event=>{
    const el=event.target,v=Number(el.value);
    if(el.id==='ws-find'){tree();return;}
    if(el.id==='ws-notes'){saved.notes[state.selected]=el.value;persist();return;}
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
    if(el.id==='ws-car'){go(link('power','parts',v));return;}
    if(!engine)return;
    switch(el.id){
      case 'ws-spread':case 'ws-local':engine.fit();return;
      case 'ws-flow':mode('flow',v);return;
      case 'ws-protection':if(v){const [c,k]=v.split('|');mode('electric',c);expose('distribution');engine.refresh();refresh();inform(k+' · '+state.circuit.name+' · confirm cover and equipment');}return;
      case 'ws-speed':state.speed=+v;return;
      case 'ws-quality':saved.quality=v;persist();engine.quality(v);return;
      case 'ws-camera':if(v==='exploded'){mode('parts');return;}if(state.mode!=='parts')mode('parts');$('#ws-camera').value=v;engine.preset(v);break;
      case 'ws-scope':state.scope=v;state.isolated=null;expose(v);engine.refresh();engine.fit();break;
      case 'ws-level':state.level=+v;engine.refresh();engine.fit();break;
      case 'ws-plane':state.cut=v;engine.refresh();break;
      case 'ws-case':mode('diagnose',v);return;
      case 'ws-circuit':mode('electric',v);return;
      case 'ws-fault':state.fault=v;state.play=false;engine.refresh();engine.step(0);break;
      default:return;
    }
    refresh();
  });
  dialog.addEventListener('keydown',e=>{
    if(e.target.matches('g[data-act]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  document.getElementById('ws-launch').addEventListener('click',()=>open());
  document.querySelector('[data-view="exploded"]').addEventListener('click',()=>{if(window.vehicleWebGLApi)open();});
  window.addEventListener('hashchange',()=>route().has('part')?readLocation():close());
  window.addEventListener('pagehide',e=>{if(!e.persisted)engine?.dispose();});
  if(route().has('part'))readLocation();
})();
