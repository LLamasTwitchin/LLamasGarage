'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('../assets/three-r145.min.js'),B=require('../assets/vehicle-bodies.js');
require('../assets/workshop-sources.js');
const D=require('../assets/workshop-data.js'),M=require('../assets/assembly-model.js'),V=require('../assets/verification.js');
const window={VehicleBodies:B};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/added-vehicles.js'),'utf8'),{window});
const profiles={'dodge-grand-caravan-2012':{id:'dodge-grand-caravan-2012',model:{}},...window.extraVehicleProfiles};
assert.deepEqual(Object.keys(profiles).sort(),Object.keys(D.setups).sort());
const report={};
for(const [id,p] of Object.entries(profiles)){
  const cfg=D.catalog(id,p),model=M.build(T,B,p,cfg);
  const v=V.create(model,cfg,p),m=v.metrics;
  report[cfg.make]=m;
  const owners=new Set(model.parts.map(o=>o.userData.owner));
  assert.equal(m.total,owners.size);
  assert.equal(m.estimated,m.total);
  assert.equal(m.documented,[...owners].filter(k=>['A','B','C'].includes(v.grade(k))).length);
  assert(m.documented>0 && m.documented<m.total);
  for(const key of model.items.keys()){
    assert.equal(v.grade(key,'geometry'),'E');
    assert.equal(v.grade(key,'location'),'E');
    for(const field of Object.keys(V.fields))assert(Object.hasOwn(V.colors,v.grade(key,field)));
  }
  assert.equal(v.grade('piston-1'),'UNKNOWN','ideal cycle must not authenticate piston');
  assert.equal(v.grade('vehicle'),'UNKNOWN','no inherited evidence from body dimensions');
  assert.equal(v.grade(cfg.demo,'specification'),cfg.make==='ford'?'A':'B');
  assert.equal(v.grade(cfg.demo,'procedure'),cfg.make==='ford'?'A':'B');
  assert.equal(v.grade('foreign-id'),'UNKNOWN');
  assert.equal(m.diagnostics,cfg.cases.length);
  assert.equal(m.circuits,cfg.circuits.length);
  assert.equal(m.sources,new Set(Object.entries(cfg.sources).filter(([k])=>!['cycle','lift'].includes(k)).map(([,s])=>s.url.split('#')[0])).size);
  assert.equal(v.search('','Torque').length,m.torques);
  assert.equal(v.search('','Dimension').length,m.dimensions);
  assert.equal(v.search('','Missing assembly').length,m.missing);
  assert(v.search('wiring harness','Missing assembly').length);
  assert.equal(v.search('','Conflict').length,m.conflicts);
  const reviews=v.exportData().conflictIndex;
  assert.equal(reviews.length,cfg.make==='mazda'?2:0);
  for(const review of reviews){
    assert.equal(review.vehicle,id);
    assert.equal(review.verified,false);
    assert.equal(review.issue,cfg.sources[review.ref].conflict);
    assert(review.needed&&review.refs[0]===review.ref);
    for(const ref of review.refs.slice(1)){
      const source=cfg.sources[ref];
      assert.equal(source.compares,review.ref);
      assert.equal(source.vehicle,id);
      assert.equal(source.role,'comparison');
      assert(source.date&&source.revision&&source.accessed&&source.url.startsWith('https://'));
      assert(!source.parts&&!source.claims);
    }
  }
  assert(v.search('geometry','Research').length);
  assert.equal(v.search('1FAA-26-012','Catalog').length,cfg.make==='mazda'?1:0);
  if(cfg.make==='mazda'){
    assert(v.search('8.5','Conflict').length);
    assert.match(v.search('8.5','Conflict')[0].note,/thrust washer/);
    const disputed=reviews.find(c=>c.ref==='rearGear').listings;
    assert.deepEqual(disputed.map(d=>d.number),['ZZM0-27-256','ZZM1-27-256','ZZM1-27-255']);
    assert.deepEqual(disputed[2].refs,['axleCatalog']);
    for(const row of disputed){
      assert.equal(row.verified,false);
      assert.equal(v.search(row.number,'Catalog').length,0);
      assert.equal(v.search(row.number.replace(/-/g,''),'Conflict')[0].ref,'rearGear');
    }
    assert.equal(v.search('999995094F94','Conflict')[0].ref,'tempChart');
    assert.equal(v.search('Fig. 30 20','Conflict').length,1);
    for(const change of [{vehicle:'other'},{compares:'tempChart'},{role:'code-index'},{url:'http://example.invalid'},{section:''}]){
      const sources={...cfg.sources,axleCatalog:{...cfg.sources.axleCatalog,...change}};
      const test=V.create(model,{...cfg,sources},p);
      const row=test.exportData().conflictIndex.find(c=>c.ref==='rearGear');
      assert.deepEqual(row.refs,['rearGear']);
      assert.equal(row.listings.length,0);
      assert.match(test.comparison('rearGear'),/View remaining record/);
      assert(!test.comparison('rearGear').includes('Mazda Wholesale Direct'));
      assert.equal(test.metrics.conflicts,m.conflicts);
    }
    const catalog=v.exportData().candidates;
    const suspension=catalog.filter(c=>c.ref==='rear');
    assert.equal(suspension.length,12);
    assert.equal(new Set(suspension.map(c=>c.number)).size,6);
    assert(!catalog.some(c=>['ZZMA28700B','1F75-28-700A','1F20-28-160'].includes(c.number)));
    for(const side of ['left','right']){
      for(const [number,part,a,b] of [['1F70-26-151','bearing',5,4],['ZZL2-26-157','seal',6,5]]){
        const rows=catalog.filter(c=>c.number===number&&c.component==='axle-'+part+'-'+side);
        assert.deepEqual(rows.map(c=>[c.ref,c.diagram]),[['rearGear',a],['rearBrake',b]]);
      }
      const end='rear-'+side+'-';
      assert(suspension.some(c=>c.component===end+'damper'&&c.diagram===16&&c.number==='1F74-28-700A'));
      assert(catalog.some(c=>c.component===end+'wheel-cylinder'&&c.label.includes('9 in brake')));
      assert(catalog.some(c=>c.component===end+'drum'&&c.label.includes('10 in brake')));
    }
    const axle=catalog.filter(c=>c.ref==='rearGear');
    assert.equal(new Set(axle.map(r=>r.number)).size,22);
    assert.equal(m.verifiedPartNumbers,0);
    assert(axle.every(r=>model.items.has(r.component)&&r.diagram!==11));
    for(const key of ['ring-gear','drive-pinion','side-gear-left','side-gear-right'])
      assert.equal(axle.filter(r=>r.component===key).length,4,key);
    assert.equal(v.search('1F70-27-110B','Catalog').length,1);
    assert.equal(v.search('joint retaining','Torque').length,1,'four actual instances share a torque record');
    assert.equal(v.grade('joint-bolt-1','geometry'),'E');
    assert.equal(v.grade('joint-bolt-1','location'),'E');
    assert.equal(v.grade('joint-bolt-1','identity'),'B');
    const unit=0.0254*B.STAGE;
    const meshIn=(model.world.get('rearAxle').z-model.world.get('frontAxle').z)/unit;
    const row=v.exportData().measurements[0];
    assert.equal(v.exportData().measurements.length,1);
    assert.equal(row.recorded,125);
    assert.equal(row.unit,'in');
    assert.equal(row.component,'rearAxle');
    assert.equal(row.field,'location');
    assert.equal(row.authenticates,false);
    assert.equal(row.applicable,true);
    assert.equal(row.grade,'C');
    assert(Math.abs(row.measured-meshIn)<1e-4,row.measured+' vs mesh '+meshIn);
    assert.equal(row.measured,125);
    assert.equal(Math.abs(row.difference),0);
    assert.equal(row.numericalTolerance,0.05);
    assert.equal(v.grade('rearAxle','geometry'),'E');
    assert.equal(v.grade('rearAxle','location'),'E');
    assert.equal(m.verifiedDimensions,0);
    assert.equal(m.estimated,m.total);
  }
  const spans={
    ford:{recorded:126,unit:'in',grade:'A',dimensions:1},
    mazda:{recorded:125,unit:'in',grade:'C',dimensions:1},
    jeep:{recorded:105.9,unit:'in',grade:'C',dimensions:7},
    kia:{recorded:2700,unit:'mm',grade:'B',dimensions:7},
    chevy:{recorded:112.5,unit:'in',grade:'C',dimensions:7},
    dodge:{recorded:3078,unit:'mm',grade:'A',dimensions:8}
  };
  const expect=spans[cfg.make];
  const rows=v.exportData().measurements;
  assert.equal(rows.length,cfg.make==='dodge'?2:1,cfg.make);
  if(cfg.make==='dodge'){
    const h=rows[1];
    assert.equal(h.key,'height');assert.equal(h.recorded,1725);
    assert(h.applicable&&h.withinTolerance&&!h.authenticates);
    assert(Math.abs(h.measured-1725)<1.27);
    assert.equal(v.grade('body','geometry'),'E');
    const different=structuredClone(cfg);
    different.sources.span.claims[1].requires='unconfirmed trim';
    assert.equal(B.heightClaims(p,different)[0].applicable,false);
    assert.equal(B.boundBody(p,different).model.bodyIn.height,1.75/.0254);
    assert.equal(B.wheelbaseClaims(p,different)[0].applicable,true);
    const duplicate=structuredClone(cfg);
    duplicate.sources.span.claims.push({...cfg.sources.span.claims[1]});
    assert(B.heightClaims(p,duplicate).every(row=>!row.applicable));
    assert(!B.heightClaims(p,{...cfg,id:'unknown'})[0].applicable);
    assert(!B.heightClaims(p,{...cfg,sources:{span:{...cfg.sources.span,conflict:true}}})[0].applicable);
  }
  const spanRow=rows[0];
  assert.equal(spanRow.recorded,expect.recorded,cfg.make);
  assert.equal(spanRow.unit,expect.unit);
  assert.equal(spanRow.grade,expect.grade);
  assert.equal(spanRow.component,'rearAxle');
  assert.equal(spanRow.field,'location');
  assert.equal(spanRow.authenticates,false);
  assert.equal(spanRow.applicable,true);
  assert.equal(spanRow.aligned,true);
  assert.equal(spanRow.withinTolerance,true);
  assert.equal(spanRow.numericalTolerance,expect.unit==='mm'?1.27:0.05);
  assert.equal(spanRow.manufacturingTolerance,null);
  const factor=expect.unit==='mm'?25.4:1;
  const mesh=(model.world.get('rearAxle').z-model.world.get('frontAxle').z)/(0.0254*B.STAGE)*factor;
  assert(Math.abs(spanRow.measured-mesh)<1e-4,cfg.make+' '+spanRow.measured+' vs '+mesh);
  assert.equal(Math.abs(spanRow.difference),0,cfg.make+' wheelbase should match the bound profile');
  assert.equal(m.dimensions,expect.dimensions,cfg.make);
  assert.equal(m.verifiedDimensions,0);
  assert.equal(v.grade('rearAxle','geometry'),'E');
  assert.equal(v.grade('rearAxle','location'),'E');
  console.log(cfg.make,spanRow.recorded,spanRow.unit,'model',spanRow.measured,'diff',spanRow.difference);
  assert.equal(v.search('','Component').length,m.total);
  for(const field of Object.keys(V.fields)){
    let total=0;
    for(const grade of Object.keys(V.colors)){
      const state={field,grade,overlay:true};
      const exists=[...owners].some(id=>v.grade(id,field)===grade);
      assert.deepEqual(v.reset(state),exists?state:{...state,grade:'all'});
      if(!exists)continue;
      const filtered=v.search('','Component');
      assert(filtered.every(e=>v.grade(e.id,field)===grade));
      total+=filtered.length;
    }
    assert.equal(total,m.total);
  }
  assert.deepEqual(v.reset({field:'toString',grade:'constructor',overlay:'false'}),{field:'identity',grade:'all',overlay:false});
  assert.throws(()=>V.create(model,cfg,{id:'other'}),/active vehicle/);
  const index=v.exportData();
  assert.equal(index.circuitIndex.length,cfg.circuits.length);
  assert(index.circuitIndex.every(c=>!c.routeVerified));
  if(cfg.make==='mazda'){
    assert.equal(index.circuitIndex.find(c=>c.id==='cluster').statements.length,0);
    assert.equal(index.circuitIndex.find(c=>c.id==='gauge').statements.length,1);
  }
  if(cfg.make==='kia'){
    const pins=index.circuitIndex.find(c=>c.id==='interlock').terminals;
    assert.equal(pins.length,10);
    assert.equal(pins.filter(t=>t.connector==='F06').length,8);
    const interlock=cfg.circuits.find(c=>c.id==='interlock');
    assert.deepEqual(interlock.nodes,['battery','distribution','brakeSwitch','pcm','shiftConnector','shiftLock','ground']);
    assert(interlock.nodes.includes('brakeSwitch'));
    assert(index.circuitIndex.find(c=>c.id==='interlock').statements.some(s=>/do not draw the stop lamp switch/.test(s)));
    assert.equal(v.grade('selector','identity'),'B');
    assert.equal(v.grade('selectorBase','identity'),'C');
    assert.equal(v.grade('shiftLock','specification'),'UNKNOWN');
    const listing=index.candidates.filter(c=>c.ref==='selectorCatalog');
    assert.equal(listing.length,13);
    assert.deepEqual(listing.filter(c=>c.component==='selector').map(c=>c.number),['467002P130','467001U100']);
    assert(listing.every(c=>model.items.get(c.component).refs.includes(c.ref)));
    assert.equal(m.verifiedPartNumbers,0);
    for(const [key,pattern,value,count] of [
      ['selectorMount',/^selector-bolt-[1-4]$/,'8.8–13.7 N·m',4],
      ['cableRetainer',/^cable-[12]-nut$/,'11.8–14.7 N·m',2],
      ['cableAdjust',/^adjust-nut$/,'7.8–11.8 N·m',1]
    ]){
      const apps=index.applications.filter(a=>a.key===key);
      assert.equal(apps.length,count);
      assert(apps.every(a=>pattern.test(a.component)&&a.ref==='selectorService'&&a.value===value&&!a.verified));
      assert(apps.every(a=>v.grade(a.component,'procedure')==='B'));
    }
    assert(pins.every(p=>!p.verified));
    assert.equal(index.circuitIndex.find(c=>c.id==='brake').terminals.length,0);
    assert.equal(v.search('CF11','Terminal')[0].route,'interlock');
  }
  assert.equal(index.rotorChecks.length,['mazda','ford'].includes(cfg.make)?0:8);
  assert(index.rotorChecks.every(r=>r.withinTolerance&&r.unit==='mm'));
  if(cfg.make==='jeep'){
    const rotor=model.items.get(index.rotorChecks[0].id);
    rotor.renderedRotor.diameter+=1;
    assert.equal(V.create(model,cfg,p).rotorChecks.filter(r=>!r.withinTolerance).length,1);
    rotor.renderedRotor.diameter-=1;
  }
  const tally={conditional:0,missing:0,conflict:0,incomplete:0};
  for(const row of index.branchIndex)tally[row.status]++;
  assert.deepEqual(index.counts.answerCoverage,tally);
  assert.equal(index.branchIndex.length,2*cfg.cases.length);
  assert.equal(index.hardware.length,v.search('','Hardware').length);
  for(const h of index.hardware){
    assert.equal(h.key,id+'/'+h.id);
    assert(model.items.has(h.parent));
    assert.deepEqual(h.path,model.path(h.id).slice(0,-1));
    assert(h.links.length>0);
    assert(h.circuits.every(key=>cfg.circuits.some(c=>c.id===key&&h.links.some(k=>c.nodes.includes(k)))));
    assert(h.links.every(k=>model.items.has(k)));
    assert.equal(h.reuse,null);
  }
  if(cfg.make==='mazda'){
    assert.equal(index.hardware.filter(h=>h.sourceStep===10).length,4);
    const nut=index.hardware.find(h=>h.id==='yoke-nut');
    assert.equal(nut.sourceStep,8);assert.match(nut.tool,/49-5120-710/);
    assert(index.hardware.filter(h=>h.sourceStep===10).every(h=>h.parent==='joint'&&!h.tool));
  }else assert(index.hardware.every(h=>!h.sourceStep&&!h.tool));
  assert.equal(index.sourceIndex.length,v.search('','Source').length);
  for(const app of index.applications){
    assert(model.items.get(app.component).specs.includes(app.key));
    const ref=index.sourceIndex.find(s=>s.ref===app.ref);
    assert(ref.components.includes(app.component)&&ref.section&&ref.url);
    assert(ref.operations.some(r=>r.key===app.key&&r.component===app.component));
    assert(!app.verified);
  }
  assert.equal(m.blocked,0,'No falsely verified production records');
  // Isolated fixtures link to real nodes, using no service values.
  const route=cfg.circuits.find(c=>c.source&&c.nodes.some(k=>model.items.has(k)));
  const node=route.nodes.find(k=>model.items.has(k));
  const demo=model.items.get(cfg.demo), ref=demo.refs[0];
  const common={vehicle:id,allVariants:true,verified:true,description:'Test only'};
  const pin={...common,kind:'terminal',key:'test:1',component:node,circuit:route.id,connector:'test',cavity:'1'};
  const wire={...common,kind:'circuit',key:route.id,component:node};
  const item={...common,number:'fixture',component:cfg.demo};
  function check(change={},source={},extra={}){
    const fixture={title:'Test fixture',scope:'Test only',section:'fixture',url:'https://example.invalid/test',grade:'A',...source};
    const sources={...cfg.sources,[ref]:{...fixture,parts:[{...item,...change}]}};
    sources[route.source]={...(route.source===ref?sources[ref]:fixture),claims:[{...pin,...change},{...wire,...change}]};
    return V.create(model,{...cfg,sources,...extra},p);
  }
  for(const key of ['verifiedTerminals','verifiedPartNumbers','verifiedCircuits']){
    assert.equal(check().metrics[key],1,key);
    for(const bad of [{vehicle:'wrong'},{vehicle:undefined},{requires:'wrong trim'},{requires:[]},{requires:''},
      {requires:'unknown'},{conflict:true},{component:'foreign'},{allVariants:false},{verified:'true'}]){
      assert.equal(check(bad).metrics[key],0,key+JSON.stringify(bad));
    }
    for(const bad of [{role:'comparison'},{role:'code-index'},{conflict:'test'},{vehicle:'wrong'},{requires:'other'},{url:''},{section:''},{grade:'C'}])
      assert.equal(check({},bad).metrics[key],0,key);
  }
  assert.equal(check({cavity:'9'}).metrics.verifiedTerminals,0);
  assert.equal(check({circuit:'missing'}).metrics.verifiedTerminals,0);
  assert.equal(check({vehicle:'wrong'}).search('Vehicle mismatch','Blocked').length,3);
  assert.equal(check({vehicle:'wrong'}).exportData().rejected.length,3);
}
// The production catalog above is the v41 all-estimated result. The cases
// below are isolated fixtures. They must not be copied into workshop-sources.
const mazdaId='mazda-b4000-1994',mazdaProfile=profiles[mazdaId];
const spanIn=built=> (built.world.get('rearAxle').z-built.world.get('frontAxle').z)/(0.0254*B.STAGE);
const production=M.build(T,B,mazdaProfile,D.catalog(mazdaId,mazdaProfile));
const productionSpan=spanIn(production);
function boltFixture(patch={},options=[],record={}){
  const cfg=structuredClone(D.catalog(mazdaId,mazdaProfile));
  const s=cfg.sources.joint;
  Object.assign(s,{grade:'A',requires:'test-driveline',...record});
  s.claims=['torque','fastener'].map(kind=>({kind,key:'joint',component:'joint-bolt-1',
    vehicle:mazdaId,verified:true,description:'Regression fixture only',...patch}));
  cfg.confirmedEquipment=options;
  return V.create(production,cfg,mazdaProfile);
}
const equipment=[{vehicle:mazdaId,option:'test-driveline',confirmed:true,reference:'fixture only'}];
for(const bad of [{conflict:'disputed'},{vehicle:'other'},{section:''},{url:'http://example.invalid'}]){
  const app=boltFixture({},equipment,bad).operation('joint-bolt-1','joint');
  assert.equal(app.verified,false);
  assert.equal(app.available,false);
  assert.equal(app.value,null);
}
assert.equal(boltFixture({value:'wrong value'},equipment).metrics.verifiedTorques,0);
const scoped=boltFixture({},equipment);
assert(scoped.operation('joint-bolt-1','joint').verified);
assert(!scoped.operation('joint-bolt-2','joint').verified);
assert.equal(scoped.operation('rearAxle','joint'),undefined);
for(const field of ['verifiedTorques','verifiedFasteners']){
  assert.equal(boltFixture({},equipment).metrics[field],1);
  assert.equal(boltFixture({}).metrics[field],0);
  assert.equal(boltFixture({},[{...equipment[0],vehicle:'other'}]).metrics[field],0);
  assert.equal(boltFixture({},equipment,{conflict:'test conflict'}).metrics[field],0);
  for(const bad of [{vehicle:'kia-sorento-2011'},{requires:['test-driveline','unknown']},{requires:'wrong'},
    {component:'rearAxle'},{key:'fake'},{vehicle:undefined},{conflict:true}])
    assert.equal(boltFixture(bad,equipment).metrics[field],0);
}
function withLayout(edit){
  const cfg=structuredClone(D.catalog(mazdaId,mazdaProfile));
  edit(cfg);
  const built=M.build(T,B,mazdaProfile,cfg);
  return {cfg,built,view:()=>V.create(built,cfg,mazdaProfile)};
}
const longbed=withLayout(cfg=>{cfg.sources.layout.claims[0].value=114;});
assert(Math.abs(spanIn(longbed.built)-114)<0.05,'binding claim must move the axle stations');
assert(Math.abs(spanIn(longbed.built)-productionSpan)>1);
assert.equal(longbed.view().grade('rearAxle','location'),'E');
assert(Math.abs(longbed.view().exportData().measurements[0].measured-spanIn(longbed.built))<1e-4);
const withdrawn=withLayout(cfg=>{delete cfg.sources.layout.claims;});
assert(Math.abs(spanIn(withdrawn.built)-productionSpan)<1e-6,'removing the claim restores the profile wheelbase');
assert.deepEqual(withdrawn.view().exportData().measurements,[]);
assert.equal(withdrawn.view().metrics.estimated,withdrawn.view().metrics.total);
const mixed=withLayout(cfg=>{
  cfg.sources.fixture={title:'Synthetic span fixture',scope:'Test only',section:'Fixture',date:'Unknown',grade:'C',url:'https://example.invalid/fixture',
    claims:[{kind:'dimension',key:'fixture-span',field:'geometry',component:'joint-bolt-1',parameter:'bodyIn.wheelbase',binds:false,authenticates:true,vehicle:'mazda-b4000-1994',value:125,unit:'in',numericalToleranceIn:0.05,description:'Synthetic geometry claim. Not a vehicle measurement.',verified:false}]};
});
mixed.built.items.get('joint-bolt-1').refs.push('fixture');
assert.equal(mixed.view().grade('joint-bolt-1','geometry'),'E','Wheelbase cannot verify a bolt');
assert.equal(mixed.view().grade('joint-bolt-1','location'),'E');
assert.equal(mixed.view().grade('rearAxle','geometry'),'E');
assert.equal(mixed.view().grade('rearAxle','location'),'E');
assert.equal(mixed.view().metrics.estimated,mixed.view().metrics.total);
delete mixed.cfg.sources.fixture;
assert.equal(V.create(mixed.built,mixed.cfg,mazdaProfile).grade('joint-bolt-1','geometry'),'E');
assert.equal(V.create(mixed.built,mixed.cfg,mazdaProfile).metrics.estimated,V.create(mixed.built,mixed.cfg,mazdaProfile).metrics.total);
const flagged=withLayout(cfg=>{cfg.sources.layout.claims[0].authenticates=true;});
flagged.built.items.get('rearAxle').refs.push('layout');
assert.equal(flagged.view().exportData().measurements[0].authenticates,false);
assert.equal(flagged.view().grade('rearAxle','location'),'E');
assert.equal(flagged.view().metrics.estimated,flagged.view().metrics.total);
const wrongOption=withLayout(cfg=>{
  const claim=cfg.sources.layout.claims[0];
  claim.requires='long-bed';claim.authenticates=true;claim.field='location';
});
wrongOption.built.items.get('rearAxle').refs.push('layout');
assert(Math.abs(spanIn(wrongOption.built)-productionSpan)<1e-6);
assert.equal(wrongOption.view().exportData().measurements[0].applicable,false);
assert.equal(wrongOption.view().grade('rearAxle','location'),'E');
const conflicted=withLayout(cfg=>{
  cfg.sources.layout.conflict='Synthetic conflict';
  cfg.sources.layout.claims[0].authenticates=true;
});
conflicted.built.items.get('rearAxle').refs.push('layout');
assert.equal(conflicted.view().grade('rearAxle','location'),'E');
assert.equal(conflicted.view().metrics.verifiedDimensions,0);
const torque=withLayout(cfg=>{
  cfg.sources.fixture={title:'Torque fixture',scope:'Test only',section:'Fixture',date:'Unknown',grade:'A',url:'https://example.invalid/torque',
    claims:[{kind:'torque',key:'joint',component:'rearAxle',description:'Unrelated torque',verified:true}]};
});
assert.equal(torque.view().grade('rearAxle','geometry'),'E');
assert.equal(torque.view().grade('rearAxle','location'),'E');
assert.equal(torque.view().grade('joint-bolt-1','geometry'),'E');
assert.equal(torque.view().metrics.verifiedTorques,0);
const jeepId='jeep-grand-cherokee-2004',jeepProfile=profiles[jeepId],jeepCfg=structuredClone(D.catalog(jeepId,jeepProfile));
jeepCfg.sources.fixture={title:'Wrong vehicle fixture',scope:'Test only',section:'Fixture',date:'Unknown',grade:'C',url:'https://example.invalid/jeep',
  claims:[{kind:'dimension',key:'wheelbase',field:'location',component:'rearAxle',parameter:'bodyIn.wheelbase',binds:true,authenticates:true,requires:'Cab Plus',value:125,unit:'in',numericalToleranceIn:0.05,description:'Cab Plus span offered to the wrong vehicle.',verified:true}]};
const jeepBuilt=M.build(T,B,jeepProfile,jeepCfg);
jeepBuilt.items.get('rearAxle').refs.push('fixture');
assert(Math.abs(spanIn(jeepBuilt)-105.9)<0.05);
assert.equal(V.create(jeepBuilt,jeepCfg,jeepProfile).grade('rearAxle','location'),'E');
assert.equal(V.create(jeepBuilt,jeepCfg,jeepProfile).grade('rearAxle','geometry'),'E');
console.table(report);
console.log('check-verification: ok');
