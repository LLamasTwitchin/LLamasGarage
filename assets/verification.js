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
    ford:{v8:/^(engine|coil-[1-8])$/,wheel:/^(front|rear)-(left|right)-[1-6]-nut$/},
    mazda:{
      joint:/^(shaft|joint|bearing|joint-bolt-[1-4]|yoke-nut)$/,temp:/^ect$/,head:/^head(-b)?$/,
      fuel:/^(tank|pump|fuelRelay|injectors)$/,control:/^pcm$/,rear:/^rear-(left|right)-damper$/
    },
    jeep:{
      coil:/^ignitionPack$/,bolt:/^rail-bolt-[1-4]$/,oxygen:/^o2-[1-4]$/,module:/^(iac|pcm)$/
    },
    kia:{
      mount:/^(mount|mount-bolt|sub-bolt)$/,oil:/^(sump|drain|oilFilter)$/,stop:/^brakeSwitch$/,
      selectorLayout:/^(selector|selectorKnob|cable|cablePlate|manualLever)$/,
      selectorService:/^(selectorClip|cableClamp|selector-bolt-[1-4]|cable-[12]-nut|adjust-nut|cableBoot)$/,
      selectorCatalog:/^(selectorBase|selectorGate|selectorRod|selectorLink|selectorShaft|lockCam|lockHolder)$/,
      shiftDiagram:/^(shiftLock|shiftConnector|parkSwitch|sportSwitch)$/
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
    ford:{lug:'wheel'},
    mazda:{joint:'joint',yoke:'joint',ect:'temp'},
    jeep:{rail:'bolt',guidePin:'frontBrake'},
    kia:{mount:'mount',sub:'mount',drain:'oil',filter:'oil',guidePin:'frontBrake',selectorMount:'selectorService',cableRetainer:'selectorService',cableAdjust:'selectorService'},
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
  const equipmentFields={
    ford:{bed:'Bed length and style',wheelbase:'Wheelbase and units',wheels:'Lug count and wheel hardware',axle:'Rear axle tag',transmission:'Transmission label',build:'Build month and market',trim:'Trim and package',panel:'Fuse cover revision'},
    mazda:{axle:'Rear axle ID',ratio:'Axle ratio',differential:'Differential type',brakes:'Rear drum size and units',transmission:'Transmission',shaft:'Driveshaft sections',center:'Center support bearing'},
    jeep:{engine:'Engine code',emissions:'Emissions package',calipers:'Front caliper type',transfer:'Transfer case',pcm:'PCM part number',build:'Build month'},
    kia:{build:'Build month',engine:'Engine and injection type',drive:'Drive type',brakes:'Brake equipment',interlock:'Interlock connector',keySystem:'Smart Key equipment',selector:'Automatic selector marking and knob trim',campaign:'Campaign applicability'},
    chevy:{engine:'Engine RPO',transmission:'Transmission tag',drive:'Drive type',cable:'Range cable end',brakes:'Brake option',fan:'Cooling fan option'},
    dodge:{engine:'Engine label',transmission:'Transaxle',brakes:'Brake package',tipm:'TIPM part number',cover:'Fuse cover revision',build:'Build month'}
  };
  const methods={unknown:'Choose evidence',label:'Label or tag',observed:'Visual check',measured:'Measured',record:'Build record',conflict:'Conflicting evidence'};
  function rotorTable(register,items){
    const checks=register.rotorChecks;
    if(!checks.length)return '';
    const groups=Array.from(new Set(checks.map(c=>c.id)));
    const labels={diameter:'Diameter',height:'Height',thickness:'Thickness',bore:'Center bore'};
    return '<details class="wv-rotors"><summary>Front rotor check · '+checks.filter(c=>c.withinTolerance).length+'/'+checks.length+' match</summary>'+
      '<p>These are measurements of the assembled mesh in mm. The 0.05 mm comparison allowance is for rendering only. It cannot confirm installed fitment or wear limits.</p>'+
      groups.map(id=>'<table><caption>'+esc(items.get(id).name)+'</caption><thead><tr><th>Size</th><th>Catalog</th><th>Model</th></tr></thead><tbody>'+
        checks.filter(c=>c.id===id).map(c=>'<tr><th scope="row">'+esc(labels[c.field])+'</th><td>'+esc(c.catalog)+'</td><td>'+esc(c.rendered)+(c.withinTolerance?'':' · mismatch')+'</td></tr>').join('')+
        '</tbody></table><button type="button" data-wv-pick="'+esc(id)+'" data-kind="Component">Inspect '+esc(items.get(id).name)+'</button>').join('')+
      '</details>';
  }
  function equipmentPanel(panel,cfg){
    const key='llamasgarage-equipment-v1/'+cfg.id;
    const fields=equipmentFields[cfg.make]||{};
    const area=panel.querySelector('.wv-equipment'), note=area.querySelector('[role=status]');
    let saved={}, available=true, open=false;
    function read(){
      const x=JSON.parse(localStorage.getItem(key)||'{}');
      if(!x||Array.isArray(x)||typeof x!=='object')throw Error();
      return x;
    }
    try{saved=read();}catch{available=false;}
    function summary(){
      const rows=Object.keys(fields).map(k=>saved[k]);
      const conflicts=rows.filter(r=>r?.method==='conflict').length;
      const recorded=rows.filter(r=>typeof r?.value==='string'&&r.value.trim()&&Object.hasOwn(methods,r.method)&&!['conflict','unknown'].includes(r.method)).length;
      area.querySelector('summary').textContent='Installed equipment · '+recorded+'/'+rows.length+' recorded'+(conflicts?' · '+conflicts+' disputed':'');
    }
    summary();
    area.ontoggle=()=>{
      if(open||!area.open)return;
      open=true;
      const rows=area.querySelector('.wv-equipment-rows');
      rows.innerHTML=Object.entries(fields).map(([k,label])=>{
        const r=saved[k]||{};
        const text=typeof r.value==='string'?r.value:'';
        return '<div data-option="'+k+'"><label>'+esc(label)+'<input type="text" maxlength="64" autocomplete="off" spellcheck="false" placeholder="Unknown" value="'+esc(text)+'"></label>'+
          '<select aria-label="'+esc(label)+' evidence">'+Object.entries(methods).map(([id,name])=>'<option value="'+id+'"'+(r.method===id?' selected':'')+'>'+name+'</option>').join('')+'</select></div>';
      }).join('');
      if(!available)note.textContent='Could not read stored data. Changes here are temporary.';
      const save=e=>{
        const row=e.target.closest('[data-option]');
        if(!row)return;
        const k=row.dataset.option,value=row.querySelector('input').value.trim(),method=row.querySelector('select').value;
        if(available)try{saved=read();}catch{available=false;}
        if(!value&&method==='unknown')delete saved[k];
        else saved[k]={value,method,updated:new Date().toISOString()};
        summary();
        try{
          if(!available)throw Error();
          localStorage.setItem(key,JSON.stringify(saved));
          note.textContent='Saved in this browser only.';
        }catch{note.textContent='Storage unavailable. Changes here are temporary.';}
      };
      rows.oninput=save;
      rows.onchange=save;
    };
  }
  function fromDirectory(cfg,profile,index,rows){
    if(!index||rows?.length!==index.length)throw Error('Incomplete workshop directory');
    const items=new Map(),parts=[],world=new Map(),dimensions={};
    rows.forEach(([refs,specs,identityGrade,owned,hardware,rotorDimensions,role,z,top,parent,mates,access,renderedRotor],i)=>{
      const [id,name,,assembly]=index[i];
      if(id==='body'&&Number.isFinite(top))dimensions.renderedHeight=top;
      if(Number.isFinite(z))world.set(id,{z});
      items.set(id,{id,key:cfg.id+'/'+id,name,refs,specs,role,parent:parent||assembly,mates,access,identityGrade,rotorDimensions,renderedRotor,hardware:hardware===1,fastener:hardware===2});
      if(owned)parts.push({userData:{owner:id}});
    });
    return {items,register:create({items,parts,world,dimensions},cfg,profile)};
  }
  function create(model,cfg,profile){
    if(cfg.id!==profile.id||!model.items.has('vehicle'))throw Error('Verification requires the active vehicle');
    const owners=new Set(model.parts.map(o=>o.userData.owner));
    const records=new Map(), sources=cfg.sources;
    const inProfile=s=>s&&(!Object.hasOwn(s,'vehicle')||s.vehicle===profile.id);
    const background=s=>s?.role==='comparison'||s?.role==='code-index';
    const sourceGrade=key=>inProfile(sources[key])&&!background(sources[key])?sources[key].grade:undefined;
    // One scope check for card, pins, export, search and text-only mode.
    function canDisplay(part,spec){
      const s=sources[spec?.ref];
      const known=cfg.specs.find(a=>a[0]===spec?.id);
      return !!(known&&part.specs.includes(spec.id)&&part.refs.includes(spec.ref)&&
        known[2]===spec.value&&known[3]===spec.ref&&inProfile(s)&&!background(s)&&documented(s.grade)&&!s.conflict&&
        [s.scope,s.section,s.title,spec.value].every(v=>typeof v==='string'&&v.trim())&&/^https:\/\/[^/\s]+/.test(s.url));
    }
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
    const round=n=>{const v=Math.round(n*10000)/10000;return Object.is(v,-0)?0:v;};
    const measurements=[],rotorChecks=[];
    const rejected=[],confirmed=new Set();
    function reject(ref,claim,reason){
      const id=onDrawing(claim.component);
      const title=claim.key||claim.number||'Unnamed claim';
      rejected.push({ref,id,key:title,reason});
      add('Blocked',title,reason,id,ref);
    }
    function qualifies(ref,s,claim,linked){
      if(claim.verified!==true)return false;
      const issue=bodies.scopeIssue(profile,cfg,s,claim,true)||(!linked?'Component or operation does not match the reference':'');
      if(issue)reject(ref,claim,issue);
      return !issue;
    }
    for(const {ref,source,claim,applicable,factor} of bodies.wheelbaseClaims(profile,cfg)){
      if(!Number.isFinite(span))continue;
      const value=span*factor,tolerance=round(0.05*factor);
      // This measurement uses axle centers, regardless of the name on a claim.
      // It cannot authenticate a bolt or any individual component.
      const close=aligned&&Math.abs(value-claim.value)<=tolerance;
      measurements.push({key:claim.key,component:claim.component,field:claim.field==='geometry'?'geometry':'location',authenticates:false,
        unit:claim.unit,recorded:claim.value,measured:round(value),difference:round(value-claim.value),
        numericalTolerance:tolerance,manufacturingTolerance:null,aligned,
        withinTolerance:close&&applicable,applicable,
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
      const specs=p.specs.map(k=>cfg.specifications[k]).filter(s=>canDisplay(p,s));
      const ref=p.refs.find(k=>matches[cfg.make]?.[k]?.test(p.id));
      let identity=sourceGrade(ref)||'UNKNOWN';
      if(cfg.make==='chevy'&&p.id==='transmission')identity='D'; // owner log, transmission tag open
      if(p.identityGrade && (['E','UNKNOWN'].includes(p.identityGrade)||
        p.refs.some(k=>sourceGrade(k)===p.identityGrade)))identity=p.identityGrade;
      const torque=specs.find(s=>/N·m\b/.test(s.value));
      const rotor=p.rotorDimensions&&p.refs.includes('rotor')&&documented(sourceGrade('rotor'));
      if(rotor)for(const [label,value] of Object.entries(p.rotorDimensions)){
        if(!Number.isFinite(value)||value<=0)continue;
        const rendered=p.renderedRotor?.[label];
        if(Number.isFinite(rendered)){
          const delta=round(rendered-value);
          rotorChecks.push({id:p.id,field:label,source:'rotor',catalog:value,rendered,delta,unit:'mm',
            numericalTolerance:0.05,withinTolerance:Math.abs(delta)<=0.05});
        }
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
    // Review-only listings describe a discrepancy. They have no modeled
    // attachment or installed part number and never enter the candidate list.
    const candidates=[],conflictIndex=[];
    const validReference=s=>s?.vehicle===cfg.id&&documented(s.grade)&&s.title&&s.section&&s.scope&&
      s.accessed&&/^https:\/\/[^/\s]+/.test(s.url);
    function review(ref,s){
      if(!s.review||!validReference(s))return;
      const refs=[ref,...s.review.refs.filter(key=>{
        const other=sources[key];
        return validReference(other)&&other.role==='comparison'&&other.compares===ref;
      })];
      const listings=(s.review.listings||[]).filter(item=>item.refs.length&&item.refs.every(k=>refs.includes(k)))
        .map(({number,description,refs})=>({number,description,refs,verified:false}));
      conflictIndex.push({vehicle:cfg.id,ref,refs,listings,issue:s.conflict,needed:s.review.needed,verified:false});
    }
    function comparison(ref,expand=false){
      const row=conflictIndex.find(c=>c.ref===ref);
      if(!row)return '';
      const items=row.listings.map(item=>'<li><span><b>'+esc(item.number)+'</b> '+esc(item.description)+
        '</span><small>'+item.refs.map(k=>'['+(row.refs.indexOf(k)+1)+']').join(' ')+'</small></li>').join('');
      const links=row.refs.map((key,i)=>{
        const s=sources[key];
        return '<div class="wv-citation"><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">['+(i+1)+'] '+
          esc(s.title)+' ↗</a><small>'+esc(s.section)+'</small><div>'+esc(s.scope)+'</div>'+
          '<small>'+esc(s.grade+' · Reviewed '+s.accessed)+'</small></div>';
      }).join('');
      const title=row.refs.length===1?'View remaining record':'Compare '+row.refs.length+' records';
      return '<div class="wv-review" data-review="'+esc(ref)+'"><div>'+esc(row.issue)+'</div>'+
        '<details'+(expand?' open':'')+'><summary>'+title+'</summary>'+
        (items?'<ul aria-label="Disputed listings only">'+items+'</ul>':'')+links+
        '<div class="wv-needed"><b>Evidence needed</b> '+esc(row.needed)+'</div></details></div>';
    }
    for(const [key,s] of referenced){
      if(!inProfile(s)||background(s)){
        for(const item of s.parts||[])if(item.verified===true)reject(key,item,'Part source is out of scope');
        continue;
      }
      if(s.conflict){
        review(key,s);
        add('Conflict',s.title,s.conflict,undefined,key);
      }
      if(s.research)add('Research',s.title,s.research,undefined,key);
      for(const item of s.parts||[]){
        if(!item.number){
          if(item.verified===true)reject(key,item,'Missing catalog number');
          continue;
        }
        numbers.add(item.number);
        if(qualifies(key,s,item,onDrawing(item.component)&&model.items.get(item.component)?.refs.includes(key)))verifiedNumbers.add(item.number);
        const label=(item.diagram?'Callout '+item.diagram+' · ':'')+item.description;
        const targets=[...new Set([item.component,...(item.related||[])])].filter(onDrawing);
        for(const id of targets)candidates.push({component:id,number:item.number,ref:key,label,diagram:item.diagram});
        add('Catalog',item.number,label+' · '+s.scope,onDrawing(item.component),key);
      }
    }
    for(const s of Object.values(cfg.specifications)){
      const part=Array.from(model.items.values()).find(p=>p.specs.includes(s.id));
      if(!part||!canDisplay(part,s))continue;
      const isTorque=/N·m\b/.test(s.value);
      if(isTorque)torques.add(s.id);
      const partNumber=['coilNo','railNo','guidePart'].includes(s.id);
      if(partNumber)numbers.add(s.value);
      add(partNumber?'Catalog':isTorque?'Torque':'Specification',s.label,s.value+' · '+s.note+' · '+sources[s.ref].scope+' · Check application',part.id,s.ref);
    }
    const branchIndex=[],coverage={conditional:0,missing:0,conflict:0,incomplete:0};
    const checkAnswer=root.WorkshopData.diagnosticEvidence;
    for(const c of cfg.cases){
      const details=[];
      for(const answer of ['yes','no']){
        const row=checkAnswer(cfg.id,c,answer,sources);
        const valid=row&&row.vehicle===cfg.id&&row.caseId===c.id&&row.part===c.part&&row.answer===answer;
        const status=valid?row.status:'missing',sections=valid?row.sections:[];
        coverage[status]++;
        details.push(answer+' '+status);
        branchIndex.push({vehicle:cfg.id,caseId:c.id,part:c.part,answer,status,sections,nextCase:c.next?.[answer]||null,verified:false});
      }
      // A case-level source does not establish both answers.
      add('Diagnostic',c.title,c.question+' · '+details.join(' · '),onDrawing(c.part),undefined,c.id);
    }
    for(const c of cfg.circuits)add('Circuit',c.name,'Functional study · terminal routing unknown.',onDrawing(c.nodes.at(-2)),c.source,c.id);
    // A source may explicitly record equipment-matched claims. A document's
    // grade, by itself, is never sufficient. Keys for torque, hardware and
    // circuits must resolve to existing applications in this vehicle.
    for(const [ref,s] of referenced)for(const claim of s.claims||[]){
      const {kind,key,component,description}=claim;
      if(!key||!description||!onDrawing(component)||!Object.hasOwn(listed,kind)){
        if(claim.verified===true)reject(ref,claim,'Missing key, description, component or supported category');
        continue;
      }
      const row=kind==='dimension'?measurements.find(item=>item.source===ref&&item.key===key&&item.component===component):null;
      const listedKey=kind==='dimension'?ref+'/'+key:key;
      if(kind==='dimension'&&row)listed.dimension.add(listedKey);
      if(kind==='terminal')listed.terminal.add(key);
      const part=model.items.get(component);
      const circuit=cfg.circuits.find(c=>c.id===(kind==='terminal'?claim.circuit:key)&&c.source===ref&&c.nodes.includes(component));
      const matched=listed[kind].has(listedKey)&&(
        kind==='torque'||kind==='fastener'
          ?canDisplay(part,cfg.specifications[key])&&cfg.specifications[key]?.ref===ref&&
            (kind!=='torque'||claim.value===undefined||claim.value===cfg.specifications[key].value)&&(kind!=='fastener'||part.fastener)
        :kind==='circuit'?!!circuit
        :kind==='terminal'?!!circuit&&typeof claim.connector==='string'&&!!claim.connector.trim()&&
          typeof claim.cavity==='string'&&!!claim.cavity.trim()&&key===claim.connector+':'+claim.cavity
        :kind==='dimension'?!!row&&part.refs.includes(ref)&&row.authenticates&&row.withinTolerance:false);
      if(qualifies(ref,s,claim,matched)){
        verified[kind].add(listedKey);
        confirmed.add(JSON.stringify([ref,kind,component,key]));
      }
      if(kind==='dimension'&&!row)continue;
      if(kind==='dimension'){
        const diff=(row.difference>0?'+':'')+row.difference+' '+row.unit;
        add('Dimension',s.title,row.measured+' '+row.unit+' model · '+row.recorded+' '+row.unit+' recorded · difference '+diff+' · numerical tolerance '+row.numericalTolerance+' '+row.unit+'. '+(row.applicable?'Configuration matches. ':'Not applied. ')+(row.authenticates?'Scoped to one field. ':'Does not grade the component. ')+description,component,ref);
      }else add(kind==='terminal'?'Terminal':'Circuit claim',kind==='terminal'?key:s.title,description+' · '+s.scope,component,ref,circuit&&claim.vehicle===cfg.id?circuit.id:undefined);
    }
    // One operation can cover several bolts. Never propagate an individual
    // verification result to its siblings, parent, or another vehicle.
    // Two functional paths can use the same document. Only surface its
    // statements on the diagram and node to which they actually apply.
    const circuitIndex=cfg.circuits.map(c=>{
      const source=sources[c.source];
      const rows=(source?.claims||[]).filter(k=>k.vehicle===cfg.id&&inProfile(source)&&!background(source)&&
        c.nodes.includes(k.component)&&((k.kind==='circuit'&&k.key===c.id)||
        (k.kind==='terminal'&&k.circuit===c.id&&k.connector&&k.cavity&&k.key===k.connector+':'+k.cavity)));
      return {id:c.id,source:c.source||null,section:source?.section||null,
        scope:source?.scope||null,conflict:source?.conflict||null,routeVerified:verified.circuit.has(c.id),
        statements:rows.filter(k=>k.kind==='circuit').map(k=>k.description),
        terminals:rows.filter(k=>k.kind==='terminal').map(k=>({connector:k.connector,cavity:k.cavity,component:k.component,
          description:k.description,verified:confirmed.has(JSON.stringify([c.source,k.kind,k.component,k.key]))}))};
    });
    const applications=[],sourceIndex=[];
    function operation(id,key){
      return applications.find(x=>x.component===id&&x.key===key);
    }
    for(const [ref,s] of referenced){
      const components=[];
      for(const component of model.items.values()){
        const specs=component.specs.filter(key=>cfg.specifications[key]?.ref===ref);
        if(component.refs.includes(ref)||specs.length||candidates.some(c=>c.ref===ref&&c.component===component.id))components.push(component.id);
        for(const key of specs){
          const spec=cfg.specifications[key];
          const available=canDisplay(component,spec);
          const check=available&&confirmed.has(JSON.stringify([ref,'torque',component.id,key]));
          const status=check?'Verified for this component':s.conflict?'Unresolved source conflict':
            !inProfile(s)?'Vehicle mismatch':!available?'Reference incomplete or inconsistent':s.grade!=='A'?'Reference only · direct evidence required':
            'Reference only · application unconfirmed';
          const row={component:component.id,key,ref,label:spec.label,value:available?spec.value:null,available,scope:s.scope,
            section:s.section,grade:s.grade,status,verified:check};
          applications.push(row);
          add('Application',component.name+' · '+spec.label,status+' · '+s.scope+' · '+spec.note,component.id,ref);
        }
      }
      const links=cfg.circuits.filter(c=>c.source===ref).map(c=>c.id);
      const cases=cfg.cases.filter(c=>c.refs.includes(ref)).map(c=>c.id);
      const apps=applications.filter(a=>a.ref===ref);
      sourceIndex.push({ref,components,operations:apps.map(a=>({component:a.component,key:a.key})),circuits:links,cases,
        role:s.role||null,compares:s.compares||null,
        section:s.section,scope:s.scope,grade:s.grade,edition:s.date,reviewed:s.accessed||cfg.accessed,url:s.url});
      add('Source',s.title,s.section+' · '+s.scope+' · '+components.length+' related components · '+apps.length+
        ' applications · '+links.length+' circuits · '+cases.length+' diagnostic cases · Reviewed '+(s.accessed||cfg.accessed),undefined,ref);
    }
    // The modeled instance and the service operation have separate identifiers.
    const hardware=[];
    for(const part of model.items.values()){
      if(!part.fastener&&!part.hardware)continue;
      const ops=applications.filter(a=>a.component===part.id);
      const links=(part.mates||[]).filter(k=>model.items.has(k));
      const bulletin=cfg.make==='mazda'&&ops.find(a=>a.available&&a.ref==='joint'&&
        ((a.key==='joint'&&/^joint-bolt-[1-4]$/.test(part.id))||(a.key==='yoke'&&part.id==='yoke-nut')));
      const step=bulletin?(bulletin.key==='joint'?10:8):null;
      const path=[];
      for(let key=part.parent;key;key=model.items.get(key).parent){
        if(!model.items.has(key)||path.includes(key)||key===part.id)throw Error('Invalid hardware path '+part.id);
        path.unshift(key);
      }
      const circuits=cfg.circuits.filter(c=>links.some(k=>c.nodes.includes(k)&&!['battery','ground','distribution'].includes(k))).map(c=>c.id);
      const item={path,circuits,id:part.id,key:cfg.id+'/'+part.id,name:part.name,parent:part.parent||null,links,
        role:part.role,access:part.access||null,applications:ops.map(a=>a.key),
        location:grade(part.id,'location'),geometry:grade(part.id,'geometry'),
        thread:null,length:null,socket:null,reuse:null,sequence:null,
        sourceStep:step,tool:step===8?'Yoke holder SST 49-5120-710 or equivalent':null,
        scope:step?bulletin.scope:null};
      hardware.push(item);
      const parent=model.items.get(item.parent)?.name||'Parent unknown';
      const summary=step?'Mazda 03-001/99 · step '+step+' · '+item.scope:
        ops.length?'Listed service data · check application':'No listed tightening operation';
      const gap=ops.some(a=>a.available&&torques.has(a.key))?'':' · Torque unknown';
      add('Hardware',part.name,parent+' · '+summary+gap+' · '+links.map(k=>model.items.get(k).name).join(', '),part.id,bulletin?.ref||ops[0]?.ref);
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
      diagnostics:cfg.cases.length,answerCoverage:coverage,sources:countUnique(referenced.map(([,s])=>(s.url||'').split('#')[0])),
      research:countKind('Research'),conflicts:countKind('Conflict'),blocked:rejected.length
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
    const kinds=['Hardware','Application','Circuit claim','Blocked','Missing assembly','Conflict','Research','Torque','Specification','Dimension','Terminal','Catalog','Diagnostic','Circuit','Source','Component'];
    function search(q='',kind='all'){
      const terms=q.toLowerCase().trim().split(/\s+/);
      return entries.filter(e=>{
        if(kind!=='all'&&e.kind!==kind)return false;
        if(e.kind==='Component'&&state.grade!=='all'&&grade(e.id,state.field)!==state.grade)return false;
        const review=e.kind==='Conflict'&&conflictIndex.find(c=>c.ref===e.ref);
        const extra=review?[review.needed,...review.refs.flatMap(k=>[sources[k].title,sources[k].scope,sources[k].section]),
          ...review.listings.flatMap(item=>[item.number,item.number.replace(/-/g,''),item.description])]:[];
        const text=[e.kind,e.name,e.note,e.id,e.ref,sources[e.ref]?.title,sources[e.ref]?.section,sources[e.ref]?.scope,e.note.includes('Unknown')?'missing':'',...extra].join(' ').toLowerCase();
        return terms.every(t=>text.includes(t));
      });
    }
    // Only public technical records are included. Never include saved observations or notes.
    function exportData(){
      return {vehicle:cfg.id,application:cfg.config,limitations:cfg.limit,counts:metrics,measurements,rejected,applications,sourceIndex,conflictIndex,candidates,hardware,rotorChecks,circuitIndex,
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
      const links=[...(m.blocked?[['Blocked','Blocked claims',m.blocked]]:[]),['Missing assembly','Missing assemblies',m.missing],['Research','Open research',m.research],
        ['Conflict','Conflicts',m.conflicts],['Diagnostic','Diagnostic cases',m.diagnostics],['Source','Source sections',sourceIndex.length],['Application','Part applications',applications.length],['Hardware','Hardware instances',hardware.length]];
      const categories={conditional:'Check fitment',missing:'Chart needed',conflict:'Conflict',incomplete:'Incomplete'};
      const groups=Object.entries(coverage).filter(([key,n])=>key!=='incomplete'||n);
      const byCase=new Map(cfg.cases.map(c=>[c.id,c]));
      const answerRows=branchIndex.map(row=>{
        const c=byCase.get(row.caseId);
        return '<button type="button" class="wv-route" data-support="'+row.status+'" data-diagnostic="'+esc(c.id)+'" data-kind="Diagnostic"><span>'+esc(c.title)+'</span><b>'+row.answer+' · '+categories[row.status]+'</b></button>';
      }).join('');
      container.innerHTML=`
        <section class="wv" aria-label="Vehicle verification dashboard">
          <div class="wv-eyebrow">${esc(cfg.name)}</div>
          <h2>Verification</h2>
          <dl class="wv-total">${tiles.map(([n,title])=>'<div><dt>'+title+'</dt><dd>'+n+'</dd></div>').join('')}</dl>
          <div class="wv-caption">Documented identities can have estimated geometry. Counts cover this model only.</div>
          <section class="wv-coverage" aria-label="Diagnostic answers">
            <h3>Diagnostic answers <span>${branchIndex.length} total</span></h3>
            <div class="wv-counts">${groups.map(([key,n])=>'<button type="button" data-support="'+key+'" data-coverage="'+key+'" aria-expanded="false" aria-controls="wv-routes" '+(n?'':'disabled')+'><b>'+n+'</b>'+categories[key]+'</button>').join('')}</div>
            <div id="wv-routes" hidden><p>Choose a case to review both answers. No diagnosis is confirmed.</p>${answerRows}</div>
          </section>
          <details class="wv-equipment"><summary>Installed equipment</summary>
            <p>Record what you found on this vehicle and how you checked it. Leave uncertain details blank. Omit VINs and personal information.</p>
            <p>Anyone using this browser profile can see these notes. They stay out of shared links, evidence exports and public grades.</p>
            <div class="wv-equipment-rows"></div><div role="status" aria-live="polite"></div>
          </details>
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
                <p>${row.key==='height'?'Ground to highest coachwork vertex before disassembly. The numerical allowance covers mesh rounding. Vehicle equipment and clearance remain unknown.':'Assembled model coordinates, checked against all four wheel centers. Numerical tolerance '+row.numericalTolerance+' '+row.unit+' applies only to model checks. Factory tolerances and axle identity remain unconfirmed.'}</p>
              </details></section>`;
          }).join('')}
          ${rotorTable({rotorChecks},model.items)}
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
      equipmentPanel(panel,cfg);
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
          const review=e.kind==='Conflict'&&comparison(e.ref,!!query.trim());
          return '<article><small>'+esc(e.kind)+'</small>'+title+(review||'<div>'+esc(e.note)+'</div>'+link)+'</article>';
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
        if(b.dataset.coverage){
          const open=b.getAttribute('aria-expanded')!=='true';
          for(const chip of panel.querySelectorAll('[data-coverage]'))chip.setAttribute('aria-expanded',String(open&&chip===b));
          for(const row of panel.querySelectorAll('.wv-route'))row.hidden=row.dataset.support!==b.dataset.coverage;
          $('#wv-routes').hidden=!open;
        }else if(b.dataset.diagnostic){
          const c=byCase.get(b.dataset.diagnostic);
          if(c)pick(c.part,'Diagnostic',c.id);
        }else if(wvPick){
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
    return {render,grade,metrics,records,settings,reset,search,exportData,operation,candidates,hardware,rotorChecks,circuitIndex,comparison};
  }
  root.WorkshopVerification={create,fromDirectory,colors,fields,labels};
  if(typeof module!=='undefined')module.exports=root.WorkshopVerification;
})(typeof window==='undefined'?globalThis:window);
