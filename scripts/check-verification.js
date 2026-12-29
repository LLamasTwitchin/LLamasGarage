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
  assert.equal(v.grade(cfg.demo,'specification'),'B');
  assert.equal(v.grade(cfg.demo,'procedure'),'B');
  assert.equal(v.grade('foreign-id'),'UNKNOWN');
  assert.equal(m.diagnostics,cfg.cases.length);
  assert.equal(m.circuits,cfg.circuits.length);
  assert.equal(m.sources,new Set(Object.entries(cfg.sources).filter(([k])=>!['cycle','lift'].includes(k)).map(([,s])=>s.url.split('#')[0])).size);
  assert.equal(v.search('','Torque').length,m.torques);
  assert.equal(v.search('','Dimension').length,m.dimensions);
  assert.equal(v.search('','Missing assembly').length,m.missing);
  assert(v.search('wiring harness','Missing assembly').length);
  assert.equal(v.search('','Conflict').length,m.conflicts);
  assert(v.search('geometry','Research').length);
  assert.equal(v.search('1FAA-26-012','Catalog').length,cfg.make==='mazda'?1:0);
  if(cfg.make==='mazda'){
    assert(v.search('8.5','Conflict').length);
    assert.match(v.search('8.5','Conflict')[0].note,/thrust washer/);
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
    assert(Math.abs(row.difference)<=0.05&&Math.abs(row.difference)>0);
    assert.equal(row.numericalTolerance,0.05);
    assert.equal(v.grade('rearAxle','geometry'),'E');
    assert.equal(v.grade('rearAxle','location'),'E');
    assert.equal(m.verifiedDimensions,0);
    assert.equal(m.estimated,m.total);
  }
  const spans={
    mazda:{recorded:125,unit:'in',grade:'C',dimensions:1},
    jeep:{recorded:105.9,unit:'in',grade:'C',dimensions:7},
    kia:{recorded:106.3,unit:'in',grade:'C',dimensions:7},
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
  assert(Math.abs(spanRow.difference)>0&&Math.abs(spanRow.difference)<=spanRow.numericalTolerance);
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
  const source={title:'Test fixture',scope:'Test only',url:'https://example.invalid/test',grade:'A',
    parts:[{number:'fixture',component:cfg.demo,verified:true}],
    claims:[{kind:'terminal',key:'fixture',component:cfg.demo,verified:true,description:'Fixture'}]};
  const check=()=>V.create(model,{...cfg,sources:{...cfg.sources,fixture:source}},p).metrics;
  assert.equal(check().verifiedTerminals,m.verifiedTerminals+1);
  assert.equal(check().verifiedPartNumbers,m.verifiedPartNumbers+1);
  source.claims.push({kind:'torque',key:cfg.specs.find(r=>r[2].includes('N·m'))[0],component:'body',verified:true,description:'Wrong part'});
  assert.equal(check().verifiedTorques,m.verifiedTorques);
  source.parts.push({number:'missing-owner',verified:true});
  assert.equal(check().verifiedPartNumbers,m.verifiedPartNumbers+1);
  source.conflict='Test conflict';
  assert.equal(check().verifiedTerminals,m.verifiedTerminals);
  assert.equal(check().verifiedPartNumbers,m.verifiedPartNumbers);
}
// The production catalog above is the v41 all-estimated result. The cases
// below are isolated fixtures. They must not be copied into workshop-sources.
const mazdaId='mazda-b4000-1994',mazdaProfile=profiles[mazdaId];
const spanIn=built=> (built.world.get('rearAxle').z-built.world.get('frontAxle').z)/(0.0254*B.STAGE);
const production=M.build(T,B,mazdaProfile,D.catalog(mazdaId,mazdaProfile));
const productionSpan=spanIn(production);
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
assert.equal(mixed.view().grade('joint-bolt-1','geometry'),'C');
assert.equal(mixed.view().grade('joint-bolt-1','location'),'E');
assert.equal(mixed.view().grade('rearAxle','geometry'),'E');
assert.equal(mixed.view().grade('rearAxle','location'),'E');
assert.equal(mixed.view().metrics.estimated,mixed.view().metrics.total-1);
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
