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
    assert.equal(v.search('joint retaining','Torque').length,1,'four actual instances share a torque record');
    assert.equal(v.grade('joint-bolt-1','geometry'),'E');
    assert.equal(v.grade('joint-bolt-1','identity'),'B');
  }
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
console.table(report);
console.log('check-verification: ok');
