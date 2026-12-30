/* Coverage derives from the active graph and claim records. A local part ID only
   has meaning inside its profile. Never propagate grades through the hierarchy. */
(function(root){
  'use strict';
  const fields={identity:'Identity',geometry:'Geometry',location:'Location',specification:'Specification',procedure:'Procedure'};
  const labels={A:'Direct',B:'Corroborated',C:'Secondary',D:'Owner report',E:'Estimated',UNKNOWN:'Unknown'};
  const colors={A:'#63d99b',B:'#66baff',C:'#eed468',D:'#ff9745',E:'#c293ff',UNKNOWN:'#98a6ad'};
  const documented=g=>['A','B','C'].includes(g);
  const grades=Object.keys(labels);
  const countUnique=items=>new Set(items).size;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Specific reference-to-identity matches in the original workshop. A shared
  // reference (e.g. a safety note or a fuse chart) cannot grade every linked part.
  const matches={
    mazda:{
      joint:/^(shaft|joint|bearing|joint-bolt-[1-4]|yoke-nut)$/,temp:/^ect$/,head:/^head(-b)?$/,
      fuel:/^(tank|pump|fuelRelay|injectors)$/,control:/^pcm$/,rear:/^rear-(left|right)-damper$/
    },
    jeep:{
      coil:/^ignitionPack$/,bolt:/^rail-bolt-[1-4]$/,oxygen:/^o2-[1-4]$/,module:/^(iac|pcm)$/
    },
    kia:{
      mount:/^(mount|mount-bolt|sub-bolt)$/,oil:/^(sump|drain|oilFilter)$/,stop:/^brakeSwitch$/
    },
    chevy:{
      oil:/^(sump|drain|oilFilter)$/,ign:/^coil-(bolt-)?[1-4]$/,fan:/^(fan|fanRelay)$/
    },
    dodge:{
      bolt:/^(throttle|throttle-bolt-[1-4]|clamp-nut|negative)$/,oil:/^(sump|drain)$/,
      tipm:/^distribution$/,start:/^starter$/
    }
  };
  // Service sections explicitly scoped to a particular operation. A numeric
  // specification, matching mesh or access warning does not prove a procedure.
  const procedures={
    mazda:{joint:'joint',yoke:'joint',ect:'temp'},
    jeep:{rail:'bolt',guidePin:'frontBrake'},
    kia:{mount:'mount',sub:'mount',drain:'oil',filter:'oil',guidePin:'frontBrake'},
    chevy:{coil:'ign',drain:'oil',filter:'oil',guidePin:'frontBrake'},
    dodge:{throttle:'bolt',negative:'bolt',drain:'oil',guidePin:'frontBrake'}
  };
  const dimensionLabels={pcd:'bolt circle diameter',lugDiameter:'lug hole diameter',bore:'center bore'};
  // Scope of the current gap audit. Add the corresponding stable ID when
  // introducing a new assembly. These rows never define a vehicle total.
  const audit=[
    ['oilPump','Engine oil pump'],['valvetrain','Valvetrain'],['timingDrive','Timing drive'],
    ['gearset','Transmission gearset'],['masterCylinder','Brake master cylinder'],
    ['heaterCore','Heater core'],['steeringShaft','Steering shaft'],['harness','Wiring harness']
  ];
  function fromDirectory(cfg,profile,index,rows){
    if(!index||rows?.length!==index.length)throw Error('Incomplete workshop directory');
    const items=new Map(),parts=[],world=new Map(),dimensions={};
    rows.forEach(([refs,specs,identityGrade,owned,hardware,rotorDimensions,role,z],i)=>{
      const [id,name]=index[i];
      if(id==='body'&&Number.isFinite(rows[i][8]))dimensions.renderedHeight=rows[i][8];
      if(Number.isFinite(z))world.set(id,{z});
      items.set(id,{id,key:cfg.id+'/'+id,name,refs,specs,role,identityGrade,rotorDimensions,hardware:hardware===1,fastener:hardware===2});
      if(owned)parts.push({userData:{owner:id}});
    });
    return {items,register:create({items,parts,world,dimensions},cfg,profile)};
  }
  function create(model,cfg,profile){
    if(cfg.id!==profile.id||!model.items.has('vehicle'))throw Error('Verification requires the active vehicle');
    const owners=new Set(model.parts.map(o=>o.userData.owner));
    const records=new Map(), sources=cfg.sources;
    const sourceGrade=key=>sources[key]?.grade;
    const referenced=Object.entries(sources).filter(([key])=>!['lift','cycle'].includes(key));
    const entries=[],numbers=new Set(),verifiedNumbers=new Set(),torques=new Set(),fasteners=new Set();
    const listed={fastener:fasteners,torque:torques,circuit:new Set(cfg.circuits.map(c=>c.id)),terminal:new Set(),dimension:new Set()};
    const verified=Object.fromEntries(Object.keys(listed).map(kind=>[kind,new Set()]));
    const add=(kind,name,note,id,ref,route)=>entries.push({kind,name,note,id,ref,route});
    const onDrawing=id=>records.has(id)?id:undefined;
    const bodies=root.VehicleBodies;
    // Compare the assembled coordinates, independently of the input formula
    // and current disassembly animation. The offline index stores these too.
    const z=id=>model.world?.get(id)?.z;
    const span=(z('rearAxle')-z('frontAxle'))/(0.0254*bodies.STAGE);
    const aligned=['front','rear'].every(end=>['left','right'].every(side=>
      Math.abs(z(end+'Axle')-z(end+'-'+side+'-wheel'))<1e-6));
    const round=n=>Math.round(n*10000)/10000;
    const measurements=[];
    const options=String(cfg.config||'').split('·').map(s=>s.trim());
    for(const {ref,source,claim,applicable,factor} of bodies.wheelbaseClaims(profile,cfg)){
      if(!Number.isFinite(span))continue;
      const value=span*factor,tolerance=round(0.05*factor);
      // A published axle-center span may move the body stations. It never
      // grades the rear axle, even when the claim flag says authenticates.
      const bodySpan=claim.component==='rearAxle'&&claim.key==='wheelbase'&&claim.field==='location';
      const scoped=!bodySpan&&claim.authenticates===true&&claim.vehicle===profile.id&&!source.conflict
        &&['A','B','C'].includes(source.grade)&&!!source.section&&!!source.url
        &&(!claim.requires||options.includes(claim.requires));
      const close=aligned&&Math.abs(value-claim.value)<=tolerance;
      measurements.push({key:claim.key,component:claim.component,field:claim.field==='geometry'?'geometry':'location',authenticates:scoped,
        unit:claim.unit,recorded:claim.value,measured:round(value),difference:round(value-claim.value),
        numericalTolerance:tolerance,manufacturingTolerance:null,aligned,
        withinTolerance:close&&(applicable||scoped),applicable,
        points:[claim.from,claim.to],source:ref,grade:source.grade,note:claim.description});
    }
    for(const {ref,source,claim,applicable,factor} of bodies.heightClaims(profile,cfg)){
      const measured=model.dimensions?.renderedHeight*factor/(.0254*bodies.STAGE);
      if(!Number.isFinite(measured))continue;
      // An envelope constraint cannot verify the shape of a body panel.
      const tolerance=round(0.05*factor);
      measurements.push({key:'height',component:claim.component,field:'geometry',authenticates:false,
        unit:claim.unit,recorded:claim.value,measured:round(measured),difference:round(measured-claim.value),
        numericalTolerance:tolerance,manufacturingTolerance:null,aligned:true,applicable,
        withinTolerance:applicable&&Math.abs(measured-claim.value)<=tolerance,
        points:[claim.from,claim.to],source:ref,grade:source.grade,note:claim.description});
    }
    function measurementGrade(part,field){
      const hits=measurements.filter(row=>row.authenticates&&row.withinTolerance&&row.field===field&&row.component===part.id&&part.refs.includes(row.source)&&grades.includes(row.grade));
      return hits.length===1?hits[0].grade:'E';
    }
    for(const p of model.items.values()){
      if(p.key!==cfg.id+'/'+p.id)throw Error('Foreign component in evidence register');
      const specs=p.specs.map(k=>cfg.specifications[k]).filter(s=>s&&documented(sourceGrade(s.ref)));
      const ref=p.refs.find(k=>matches[cfg.make]?.[k]?.test(p.id));
      let identity=sourceGrade(ref)||'UNKNOWN';
      if(cfg.make==='chevy'&&p.id==='transmission')identity='D'; // owner log, transmission tag open
      if(p.identityGrade && (['E','UNKNOWN'].includes(p.identityGrade)||
        p.refs.some(k=>sourceGrade(k)===p.identityGrade)))identity=p.identityGrade;
      const torque=specs.find(s=>/N·m\b/.test(s.value));
      const rotor=p.rotorDimensions&&p.refs.includes('rotor')&&documented(sourceGrade('rotor'));
      if(rotor)for(const [label,value] of Object.entries(p.rotorDimensions)){
        if(!Number.isFinite(value)||value<=0)continue;
        const key='rotor/'+label;
        if(listed.dimension.has(key))continue;
        listed.dimension.add(key);
        add('Dimension','Front rotor · '+(dimensionLabels[label]||label),value+' mm · '+sources.rotor.scope,p.id,'rotor');
      }
      const specification=grades.find(g=>specs.some(s=>sourceGrade(s.ref)===g))||(rotor?sourceGrade('rotor'):'UNKNOWN');
      const service=specs.find(s=>procedures[cfg.make]?.[s.id]===s.ref&&p.refs.includes(s.ref));
      const procedure=service?sourceGrade(service.ref):'UNKNOWN';
      records.set(p.id,{identity,geometry:measurementGrade(p,'geometry'),location:measurementGrade(p,'location'),specification,procedure});
      if(torque && p.fastener)fasteners.add(torque.id);
    }
    function grade(id,field='identity'){
      return Object.hasOwn(fields,field)?records.get(id)?.[field]||'UNKNOWN':'UNKNOWN';
    }
    for(const [id,name] of audit)if(!model.items.has(id))add('Missing assembly',name,'No separate component in the current model.');
    add('Research','Configuration',cfg.limit);
    add('Research','Geometry and location','Obtain dimensional drawings and measured mounting coordinates for this configuration.');
    add('Research','Circuits and connector terminals','Match a wiring diagram, connector faces and terminal assignments to the installed equipment.');
    for(const [key,s] of referenced){
      if(s.conflict)add('Conflict',s.title,s.conflict,undefined,key);
      if(s.research)add('Research',s.title,s.research,undefined,key);
      for(const item of s.parts||[]){
        if(!item.number)continue;
        numbers.add(item.number);
        if(item.verified===true&&s.grade==='A'&&!s.conflict&&onDrawing(item.component))verifiedNumbers.add(item.number);
        add('Catalog',item.number,item.description+' · '+s.scope,onDrawing(item.component),key);
      }
    }
    for(const s of Object.values(cfg.specifications)){
      const part=Array.from(model.items.values()).find(p=>p.specs.includes(s.id));
      if(!part||!documented(sourceGrade(s.ref)))continue;
      const isTorque=/N·m\b/.test(s.value);
      if(isTorque)torques.add(s.id);
      const partNumber=['coilNo','railNo','guidePart'].includes(s.id);
      if(partNumber)numbers.add(s.value);
      add(partNumber?'Catalog':isTorque?'Torque':'Specification',s.label,s.value+' · '+s.note,part.id,s.ref);
    }
    const branchIndex=[];
    for(const c of cfg.cases){
      const details=[];
      for(const answer of ['yes','no']){
        const row=c.evidence?.[answer];
        const valid=row&&row.vehicle===cfg.id&&row.caseId===c.id&&row.part===c.part&&row.answer===answer;
        const status=valid?row.status:'missing',sections=valid?row.sections:[];
        details.push(answer+' '+status);
        branchIndex.push({vehicle:cfg.id,caseId:c.id,part:c.part,answer,status,sections,verified:false});
      }
      // A case-level source does not establish both answers.
      add('Diagnostic',c.title,c.question+' · '+details.join(' · '),onDrawing(c.part),undefined,c.id);
    }
    for(const c of cfg.circuits)add('Circuit',c.name,'Functional study · terminal routing unknown.',onDrawing(c.nodes.at(-2)),c.source,c.id);
    for(const [key,s] of referenced)add('Source',s.title,s.section+' · '+s.scope,undefined,key);
    // A source may explicitly record equipment-matched claims. A document's
    // grade, by itself, is never sufficient. Keys for torque, hardware and
    // circuits must resolve to existing applications in this vehicle.
    for(const [ref,s] of referenced)for(const claim of s.claims||[]){
      const {kind,key,component,description}=claim;
      if(!key||!description||!onDrawing(component)||!Object.hasOwn(listed,kind))continue;
      const row=kind==='dimension'?measurements.find(item=>item.source===ref&&item.key===key&&item.component===component):null;
      const listedKey=kind==='dimension'?ref+'/'+key:key;
      if(kind==='dimension'){if(!row)continue;listed.dimension.add(listedKey);}
      else if(kind==='terminal')listed.terminal.add(key);
      else if(!listed[kind].has(key))continue;
      const part=model.items.get(component);
      const matched=kind==='torque'||kind==='fastener'
        ?part.specs.includes(key)&&cfg.specifications[key]?.ref===ref&&(kind!=='fastener'||part.fastener)
        :kind==='circuit'?cfg.circuits.some(c=>c.id===key&&c.source===ref&&c.nodes.includes(component))
        :kind==='dimension'?part.refs.includes(ref)&&row.authenticates&&row.withinTolerance:true;
      if(matched&&claim.verified===true&&s.grade==='A'&&!s.conflict)verified[kind].add(listedKey);
      if(kind==='dimension'){
        const diff=(row.difference>0?'+':'')+row.difference+' '+row.unit;
        add('Dimension',s.title,row.measured+' '+row.unit+' model · '+row.recorded+' '+row.unit+' recorded · difference '+diff+' · numerical tolerance '+row.numericalTolerance+' '+row.unit+'. '+(row.applicable?'Configuration matches. ':'Not applied. ')+(row.authenticates?'Scoped to one field. ':'Does not grade the component. ')+description,component,ref);
      }else add(kind==='terminal'?'Terminal':'Source',kind==='terminal'?key:s.title,description+' · '+s.scope,component,ref);
    }
    const components=Array.from(owners).sort();
    for(const id of components){
      const p=model.items.get(id);
      const detail=Object.entries(fields).map(([k,title])=>title+' '+labels[grade(id,k)]).join(' · ');
      const gap=(p.hardware||p.fastener)&&!p.specs.some(k=>torques.has(k))?' · Torque unknown':'';
      add('Component',p.name,detail+gap,id);
    }
    const quantity=(field,g)=>components.filter(id=>grade(id,field)===g).length;
    const countKind=kind=>entries.filter(e=>e.kind===kind).length;
    // Verified counts still require a grade A claim matched to installed
    // equipment. A published span can be listed without verifying a part.
    const metrics={
      total:components.length,documented:components.filter(id=>documented(grade(id))).length,
      estimated:quantity('geometry','E'),missing:countKind('Missing assembly'),
      fasteners:fasteners.size,torques:torques.size,partNumbers:numbers.size,circuits:cfg.circuits.length,
      verifiedFasteners:verified.fastener.size,verifiedTorques:verified.torque.size,verifiedPartNumbers:verifiedNumbers.size,
      verifiedCircuits:verified.circuit.size,verifiedTerminals:verified.terminal.size,verifiedDimensions:verified.dimension.size,
      terminals:listed.terminal.size,dimensions:listed.dimension.size,
      diagnostics:cfg.cases.length,sources:countUnique(referenced.map(([,s])=>s.url.split('#')[0])),
      research:countKind('Research'),conflicts:countKind('Conflict')
    };
    let state,query='',category='all';
    const settings=()=>({...state});
    function reset(next={}){
      const field=Object.hasOwn(fields,next?.field)?next.field:'identity';
      const valid=grades.includes(next?.grade)&&quantity(field,next.grade)>0;
      state={field,grade:valid?next.grade:'all',overlay:next?.overlay===true};
      query='';category='all';
      return settings();
    }
    reset();
    const kinds=['Missing assembly','Conflict','Research','Torque','Specification','Dimension','Terminal','Catalog','Diagnostic','Circuit','Source','Component'];
    function search(q='',kind='all'){
      const terms=q.toLowerCase().trim().split(/\s+/);
      return entries.filter(e=>{
        if(kind!=='all'&&e.kind!==kind)return false;
        if(e.kind==='Component'&&state.grade!=='all'&&grade(e.id,state.field)!==state.grade)return false;
        const text=[e.kind,e.name,e.note,e.id,sources[e.ref]?.title,e.note.includes('Unknown')?'missing':''].join(' ').toLowerCase();
        return terms.every(t=>text.includes(t));
      });
    }
    // Only public technical records are included. Never include saved observations or notes.
    function exportData(){
      return {vehicle:cfg.id,application:cfg.config,limitations:cfg.limit,counts:metrics,measurements,
        evidenceFields:fields,confidence:labels,components:components.map(id=>{
          const p=model.items.get(id);
          return {id,name:p.name,grades:records.get(id),references:p.refs,specifications:p.specs};
        }),register:entries,branchIndex,sources:cfg.sources};
    }
    function render(container,{pick,apply,flat=false,wheelbase=false}){
      const m=metrics;
      const options=(entries,current)=>entries.map(([key,title])=>'<option value="'+esc(key)+'"'+(key===current?' selected':'')+'>'+esc(title)+'</option>').join('');
      const tiles=[[m.total,'Components'],[m.documented,'Documented'],[m.estimated,'Estimated 3D']];
      const counts=[
        ['Fastener types',m.fasteners,m.verifiedFasteners],['Torque values',m.torques,m.verifiedTorques],
        ['Part numbers',m.partNumbers,m.verifiedPartNumbers],['Electrical circuits',m.circuits,m.verifiedCircuits],
        ['Connector terminals',m.terminals,m.verifiedTerminals],['Dimensions',m.dimensions,m.verifiedDimensions]
      ];
      const links=[['Missing assembly','Missing assemblies',m.missing],['Research','Open research',m.research],
        ['Conflict','Conflicts',m.conflicts],['Diagnostic','Diagnostic cases',m.diagnostics],['Source','Source URLs',m.sources]];
      container.innerHTML=`
        <section class="wv" aria-label="Vehicle verification dashboard">
          <div class="wv-eyebrow">${esc(cfg.name)}</div>
          <h2>Verification</h2>
          <dl class="wv-total">${tiles.map(([n,title])=>'<div><dt>'+title+'</dt><dd>'+n+'</dd></div>').join('')}</dl>
          <div class="wv-caption">Documented identities can have estimated geometry. Counts cover this model only.</div>
          ${measurements.map(row=>{
            const src=sources[row.source];
            const status=!row.applicable?'Not applied':!row.aligned?'Wheel alignment mismatch':row.withinTolerance?'Within rounding allowance':'Outside rounding allowance';
            return `<section class="wv-measure">
              <h3>${row.key==='height'?'Overall height · rendered body':'Wheelbase · axle-center span'}</h3>
              <p>${esc(row.points.join(' to '))}</p>
              <dl><div><dt>Recorded</dt><dd>${esc(row.recorded)} ${row.unit}</dd></div><div><dt>Model</dt><dd>${row.measured} ${row.unit}</dd></div><div><dt>Difference</dt><dd>${(row.difference>0?'+':'')+row.difference} ${row.unit}</dd></div></dl>
              <strong class="wv-status" data-pass="${row.withinTolerance}">${status}</strong>
              <p>${row.key==='height'?'This check does not grade the body.':'This span does not grade the rear axle.'} Numerical tolerance ${row.numericalTolerance} ${row.unit}. Not a manufacturing tolerance.</p>
              <a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.title)} ↗</a>
              <p>${esc(src.scope)}</p>
              ${flat||!row.applicable?'':row.key==='height'?'<button type="button" data-act="wheelbase" data-value="height" aria-pressed="'+(wheelbase==='height')+'">'+(wheelbase==='height'?'Hide height':'Show height on model')+'</button>':'<button type="button" data-act="wheelbase" aria-pressed="'+(wheelbase===true)+'">'+(wheelbase===true?'Hide wheelbase':'Show wheelbase on model')+'</button>'}
              <details><summary>Measurement method · ${esc(row.grade)}</summary>
                <p>${esc(src.section)}. ${esc(row.note)}</p>
                <p>${row.key==='height'?'Ground to highest coachwork vertex before disassembly. The numerical allowance covers mesh rounding. Vehicle equipment and clearance remain unknown.':'Assembled model coordinates, checked against all four wheel centers. Numerical tolerance '+row.numericalTolerance+' '+row.unit+' accounts for station rounding. Not a manufacturing tolerance. This span does not grade the rear axle.'}</p>
              </details></section>`;
          }).join('')}
          <div class="wv-controls">
            <select id="wv-field" aria-label="Evidence field">${options(Object.entries(fields),state.field)}</select>
            <button type="button" id="wv-overlay" aria-pressed="${state.overlay}">Overlay <span>${state.overlay?'on':'off'}</span></button>
          </div>
          <div class="wv-grades" role="group" aria-label="Filter model by confidence">
            ${grades.map(g=>`<button type="button" data-wv-grade="${g}" style="--swatch:${colors[g]}"><i aria-hidden="true">${g==='UNKNOWN'?'?':g}</i>${labels[g]}<b></b></button>`).join('')}
          </div>
          <div class="wv-filter"><span role="status"></span><button type="button" data-wv-grade="all">Show all</button></div>
          <table aria-label="Evidence by claim type">
            <thead><tr><th scope="col">Coverage</th><th scope="col">Listed</th><th scope="col">Verified</th></tr></thead>
            <tbody>${counts.map(([name,n,verified])=>`<tr><th scope="row">${name}</th><td>${n}</td><td>${verified}</td></tr>`).join('')}</tbody>
          </table>
          <details><summary>How to read these counts</summary>
            <p>Each component owns a visible mesh in the model. Group headings and additional meshes on the same component add nothing to the count.</p>
            <p>Grades describe the selected field within its source scope. A through C count as documented identities. The specification overlay shows the strongest listed claim per component. Geometry and location stay estimated unless one measurement is scoped to that field and matches the model. A span does not move any other grade.</p>
            <p>Listed counts include distinct fastener operations, torque references, catalog numbers and conceptual circuits. Verified requires direct evidence matched to the installed vehicle. A bulletin alone cannot confirm equipment.</p>
            <p>Cases count explorer decision trees. Source URLs exclude general references. Missing assemblies come from a limited audit. Zero conflicts means none recorded.</p>
          </details>
          <button type="button" class="wv-export">Export evidence · JSON</button>
          <h4>Research register</h4>
          <div class="wv-nav">${links.map(([kind,name,count])=>`<button type="button" data-wv-kind="${kind}">${name}<b>${count}</b></button>`).join('')}</div>
          <div class="wv-search"><input id="wv-search" type="search" placeholder="Search gaps, parts, sources…" aria-label="Search research register" autocomplete="off" value="${esc(query)}">
            <select id="wv-kind" aria-label="Record type">${options([['all','All records'],...kinds.map(k=>[k,k])],category)}</select></div>
          <div class="wv-result-count" role="status"></div><div class="wv-results"></div>
        </section>`;
      const panel=container.querySelector('.wv'), $=s=>panel.querySelector(s);
      const field=$('#wv-field'), overlay=$('#wv-overlay'), box=$('#wv-search'), kind=$('#wv-kind');
      if(flat)overlay.hidden=true;
      $('.wv-export').onclick=()=>{
        const url=URL.createObjectURL(new Blob([JSON.stringify(exportData(),null,2)],{type:'application/json'}));
        const a=document.createElement('a');a.href=url;a.download=cfg.id+'-evidence.json';a.click();
        setTimeout(()=>URL.revokeObjectURL(url),10000);
      };
      let limit=24;
      function results(){
        const hits=search(query,category);
        for(const b of panel.querySelectorAll('[data-wv-kind]'))b.setAttribute('aria-pressed',String(b.dataset.wvKind===category));
        $('.wv-result-count').textContent=hits.length?hits.length+' matching record'+(hits.length===1?'':'s'):'No records match. Try another term or clear filters.';
        $('.wv-results').innerHTML=hits.slice(0,limit).map(e=>{
          const title=e.id?'<button type="button" data-wv-pick="'+esc(e.id)+'" data-route="'+esc(e.route)+'" data-kind="'+esc(e.kind)+'">'+esc(e.name)+' <span aria-hidden="true">›</span></button>':'<strong>'+esc(e.name)+'</strong>';
          const s=e.ref&&sources[e.ref];
          const link=s&&/^https:\/\//.test(s.url)?'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.grade+' · '+s.section)+' ↗</a>':'';
          return '<article><small>'+esc(e.kind)+'</small>'+title+'<div>'+esc(e.note)+'</div>'+link+'</article>';
        }).join('')+(hits.length>limit?'<button type="button" class="wv-more">More records</button>':'');
      }
      function refresh(){
        field.value=state.field;
        overlay.setAttribute('aria-pressed',String(state.overlay));
        overlay.querySelector('span').textContent=state.overlay?'on':'off';
        for(const b of panel.querySelectorAll('.wv-grades button')){
          const g=b.dataset.wvGrade,n=quantity(state.field,g);
          b.disabled=n===0;
          b.setAttribute('aria-pressed',String(g===state.grade));
          b.querySelector('b').textContent=n;
        }
        const filtered=state.grade!=='all';
        $('.wv-filter span').textContent=filtered?quantity(state.field,state.grade)+' · '+labels[state.grade].toLowerCase()+' only':'All confidence levels';
        $('.wv-filter button').disabled=!filtered;
        results();
      }
      function update(){
        refresh();
        apply(state.field,state.grade,state.overlay);
      }
      box.oninput=()=>{query=box.value;limit=24;results();};
      kind.onchange=()=>{category=kind.value;limit=24;results();};
      field.onchange=()=>{state.field=field.value;state.grade='all';update();};
      overlay.onclick=()=>{state.overlay=!state.overlay;update();};
      panel.onclick=event=>{
        const b=event.target.closest('button');
        if(!b)return;
        const {wvPick,wvGrade,wvKind}=b.dataset;
        if(wvPick){
          if(grade(wvPick,state.field)!==state.grade&&state.grade!=='all'){
            state.grade='all';apply(state.field,state.grade,state.overlay);
          }
          pick(wvPick,b.dataset.kind,b.dataset.route);
        }else if(wvGrade){
          state.grade=state.grade===wvGrade?'all':wvGrade;
          if(flat){category=kind.value='Component';query=box.value='';}
          update();
        }else if(wvKind){
          category=category===wvKind?'all':wvKind;
          kind.value=category;query=box.value='';limit=24;results();
          container.scrollTop+=box.getBoundingClientRect().top-container.getBoundingClientRect().top-12;
          box.focus({preventScroll:true});
        }else if(b.classList.contains('wv-more')){
          const next=limit;limit+=24;results();
          const record=$('.wv-results').children[next];
          if(record){record.tabIndex=-1;record.focus({preventScroll:true});}
        }
      };
      refresh();
    }
    return {render,grade,metrics,records,settings,reset,search,exportData};
  }
  root.WorkshopVerification={create,fromDirectory,colors,fields,labels};
  if(typeof module!=='undefined')module.exports=root.WorkshopVerification;
})(typeof window==='undefined'?globalThis:window);
