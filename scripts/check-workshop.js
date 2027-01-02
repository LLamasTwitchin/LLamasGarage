'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const T=require('../assets/three-r145.min.js'),B=require('../assets/vehicle-bodies.js');
require('../assets/workshop-sources.js');
const D=require('../assets/workshop-data.js'),M=require('../assets/assembly-model.js');
const win={VehicleBodies:B};
vm.runInNewContext(read('assets/added-vehicles.js'),{window:win});
const profiles={'dodge-grand-caravan-2012':{id:'dodge-grand-caravan-2012',model:{}},...win.extraVehicleProfiles};
assert.deepEqual(Object.keys(profiles).sort(),Object.keys(D.setups).sort());
const index={},report={},directory={},indexEvidence={};
for(const [id,profile] of Object.entries(profiles)){
  const cfg=D.catalog(id,profile),model=M.build(T,B,profile,cfg);
  const nodes=Array.from(model.items.values());
  assert(model.items.get(cfg.demo).fastener);
  const shell=model.dimensions,dim=profile.model.bodyIn;
  for(const g of [shell.body,shell.cabin,shell.wheel])assert.deepEqual(g.scale.toArray(),[1,1,1]);
  const unit=.0254*B.STAGE;
  const expected=dim?dim.wheelbase*unit:3.078*B.STAGE;
  assert(Math.abs(shell.axles.rear-shell.axles.front-expected)<.002);
  for(const a of ['front','rear'])for(const side of ['left','right']){
    const hub=model.world.get(a+'-'+side+'-wheel');
    assert(Math.abs(hub.z-shell.axles[a])<.001&&Math.abs(hub.y-shell.wheelRadius-B.GROUND)<.001);
  }
  for(const s of Object.values(cfg.sources))assert(s.title&&s.scope&&s.section&&s.date&&/^https:\/\//.test(s.url));
  for(const p of nodes){
    assert.equal(model.path(p.id)[0],'vehicle');
    assert(model.path(p.id).length<=6);
    assert(p.role&&p.name&&p.key.startsWith(id+'/'));
    for(const r of p.refs)assert(cfg.sources[r],'unknown reference '+r);
    for(const spec of p.specs)assert(cfg.sources[cfg.specifications[spec]?.ref]);
    if(p.fastener)assert(p.access&&p.specs.length&&p.refs.length);
    assert(model.parts.some(m=>model.within(m.userData.owner,p.id)));
  }
  for(const p of model.parts){
    assert(p.geometry.attributes.position.array.every(Number.isFinite));
    assert(p.geometry.attributes.normal.array.every(Number.isFinite));
    assert(model.items.has(p.userData.owner));
  }
  assert.equal(cfg.flows.length,5);
  for(const c of cfg.flows)assert(c.nodes.every(k=>model.items.has(k)),c.name);
  assert.equal(new Set(cfg.circuits.map(c=>c.id)).size,cfg.circuits.length);
  assert(cfg.specs.every(([key])=>nodes.some(n=>n.specs.includes(key))));
  for(const c of cfg.circuits){
    assert(c.nodes.every(k=>model.items.has(k)),c.name);
    if(c.source)assert(cfg.sources[c.source]);
    if(!['kia','dodge'].includes(cfg.make))assert.equal(c.protectedBy.length,0);
  }
  for(const c of cfg.cases)assert(c.refs.every(k=>cfg.sources[k])&&model.items.has(c.part)&&c.question&&c.yes&&c.no&&c.verify);
  assert.equal(model.items.has('shaft'),!cfg.cross);
  assert.equal(model.items.has('cv-left'),cfg.cross);
  assert.equal(nodes.filter(n=>n.id.startsWith('piston-')).length,cfg.cyl);
  assert.equal(model.items.has('converter'),cfg.make!=='mazda');
  assert.equal(nodes.filter(n=>n.id.startsWith('o2-')).length,cfg.make==='jeep'?4:0);
  const position=n=>n.group.getWorldPosition(new T.Vector3());
  if(cfg.make==='kia'){
    assert(model.inView('selectorClip','cable')&&model.inView('adjust-nut','cable'));
    assert(!model.inView('brakeSwitch','cable'));
    const cable=model.parts.filter(o=>o.userData.owner==='cable');
    for(const k of ['selectorClip','adjust-nut','cablePlate','cableClamp']){
      const seat=model.world.get(k);
      assert(cable.some(m=>new T.Box3().setFromObject(m).distanceToPoint(seat)<.002),k);
    }
    for(const k of ['selector','cable','manualLever']){
      model.spread(1,5,k);
      for(const n of nodes.filter(n=>model.within(n.id,k)))assert(position(n).distanceTo(model.world.get(n.id))>.03);
      model.spread(0,5,k);
      for(const n of nodes)assert(position(n).distanceTo(model.world.get(n.id))<1e-6);
    }
  }else assert(!model.items.has('shiftConnector')&&!cfg.sources.selectorCatalog&&!cfg.sources.selectorService);
  const demo=model.items.get(cfg.demo),other=model.items.get('body');
  model.spread(1,5,demo.parent);
  assert(position(demo).distanceTo(model.world.get(demo.id))>.03);
  assert(position(other).distanceTo(model.world.get(other.id))<1e-6);
  for(let i=0;i<=5;i++)model.spread(.76,i,'vehicle');
  model.spread(0,5,'vehicle');
  for(const n of nodes)assert(position(n).distanceTo(model.world.get(n.id))<1e-6);
  index[id]=nodes.map(n=>[n.id,n.name,n.specs.map(key=>cfg.specifications[key].value).concat(n.role.match(/\b[0-9]{7,8}[A-Z]{2}\b/g)||[]).join(' '),n.parent]);
  // Low-memory evidence directory for devices without WebGL. Derive ownership
  // and references from the same graph used by the 3D renderer.
  const owners=new Set(model.parts.map(m=>m.userData.owner));
  for(const n of nodes)if(n.fastener||n.hardware)assert(n.mates?.length&&n.mates.every(k=>model.items.has(k)),n.id+' must have connections before the 3D graph is opened');
  directory[id]=nodes.map(n=>[n.refs,n.specs,n.identityGrade||'',Number(owners.has(n.id)),n.fastener?2:n.hardware?1:0,n.rotorDimensions||null,n.role,
    ...(n.renderedRotor?[null,null,null,null,null,n.renderedRotor]:n.fastener||n.hardware?[null,null,n.parent,n.mates||[],n.access||null]:n.id==='body'?[null,shell.renderedHeight]:/^(front|rear)(Axle|-(left|right)-wheel)$/.test(n.id)?[model.world.get(n.id).z]:[])]);
  indexEvidence[id]=require('../assets/verification.js').create(model,cfg,profile).exportData();
  report[id]={documented:nodes.filter(n=>!n.children.length&&n.refs.some(k=>['A','B','C'].includes(cfg.sources[k].grade)&&!['cycle','lift','layout'].includes(k))).length,
    selectable:nodes.length-1,assemblies:nodes.filter(n=>n.id!=='vehicle'&&n.children.length&&!model.within(n.id,'electrical')).length,fasteners:nodes.filter(n=>n.fastener).length,
    paths:cfg.circuits.length,guides:cfg.cases.length,specs:cfg.specs.length,sources:new Set(Object.entries(cfg.sources).filter(([k])=>!['cycle','lift'].includes(k)).map(([,r])=>r.url.split('#')[0])).size};
}
const script='// Generated by node scripts/check-workshop.js --index\nwindow.WorkshopIndex='+JSON.stringify(index)+';\nwindow.WorkshopDirectory='+JSON.stringify(directory)+';\n';
if(process.argv.includes('--index'))fs.writeFileSync(path.join(root,'assets/workshop-index.js'),script);
assert.equal(read('assets/workshop-index.js').replace(/\r\n/g,'\n'),script);
const rendered={};vm.runInNewContext(script,{window:rendered});
const V=require('../assets/verification.js');
for(const [id,profile] of Object.entries(profiles)){
  const cfg=D.catalog(id,profile);
  const directory=V.fromDirectory(cfg,profile,rendered.WorkshopIndex[id],rendered.WorkshopDirectory[id]);
  assert.equal(JSON.stringify(directory.register.exportData()),JSON.stringify(indexEvidence[id]),id+' evidence mismatch');
}
const files=['mazda-axle.js','fleet-assemblies.js','engineering.js','verification.js','verification.css','workshop-sources.js','workshop-data.js','assembly-model.js','workshop-view.js','GLTFLoader-r145.js','sorento-shifter.js','workshop.js','workshop-index.js','workshop.css'];
for(const name of files){
  assert(read('sw.js').includes('./assets/'+name)&&read('index.html').includes('./assets/'+name));
  if(name.endsWith('.js'))new vm.Script(read('assets/'+name));
}
console.table(report);console.log('check-workshop: ok');
