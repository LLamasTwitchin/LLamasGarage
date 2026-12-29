'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const T=require('../assets/three-r145.min.js'),B=require('../assets/vehicle-bodies.js');
require('../assets/workshop-sources.js');
const D=require('../assets/workshop-data.js'),M=require('../assets/assembly-model.js'),E=require('../assets/engineering.js'),V=require('../assets/verification.js');
const window={VehicleBodies:B};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/added-vehicles.js'),'utf8'),{window});
const rows={};
for(const id of Object.keys(D.setups)){
  const p=window.extraVehicleProfiles[id]||{id,model:{}};
  const cfg=D.catalog(id,p),m=M.build(T,B,p,cfg),g=E.graph(m,cfg),v=V.create(m,cfg,p);
  // Model-space regression, not a measurement of real hood clearance.
  assert(Math.abs(m.world.get('crank').y-m.world.get('transmission').y)<1e-6);
  const panels=m.parts.filter(o=>o.userData.owner==='body');
  for(const obj of m.parts){
    if(!m.within(obj.userData.owner,'engine'))continue;
    const box=new T.Box3().setFromObject(obj);
    if(box.max.y<.78)continue;
    const v=box.getCenter(new T.Vector3());v.y=2;
    const surface=new T.Raycaster(v,new T.Vector3(0,-1,0)).intersectObjects(panels,false)[0];
    assert(surface&&surface.point.y>box.max.y,id+' above hood: '+obj.userData.owner);
  }
  const ids=[...m.items.values()];
  for(const [a,list] of g.edges)for(const {id:b,type,ref} of list){
    assert(m.items.has(a)&&m.items.has(b)&&a!==b);
    assert(g.edges.get(b).some(e=>e.id===a&&e.type===type&&e.ref===ref));
  }
  for(const item of ids.filter(k=>k.fastener||k.hardware)){
    assert(item.mates.length>0);
    for(const mate of item.mates)assert(g.mounts.get(mate).includes(item.id));
    if(item.travel)assert(item.travel[0]>=0&&item.travel[1]<=1&&item.travel[0]<item.travel[1]);
  }
  if(cfg.make==='mazda'){
    assert.equal(E.service(cfg).length,7);
    assert(cfg.flows.find(f=>f.id==='drive').nodes.includes('drive-pinion'));
    for(const [,,k] of E.service(cfg))assert(m.items.has(k));
  }else assert.equal(E.service(cfg).length,0);
  for(const part of ids){
    for(const key of part.specs){
      const s=cfg.specifications[key];
      assert(s&&cfg.sources[s.ref]);
      if(s.value.includes('N·m'))assert(/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)? N·m$/.test(s.value));
    }
  }
  rows[cfg.make]={selectable:ids.length-1,components:v.metrics.total,documented:v.metrics.documented,
    hardware:ids.filter(k=>k.hardware||k.fastener).length,links:[...g.edges.values()].reduce((n,r)=>n+r.length,0)/2,
    listedTorques:v.metrics.torques,listedNumbers:v.metrics.partNumbers,sources:v.metrics.sources,cases:cfg.cases.length};
}
for(const key in E.faults){
  const loop=E.solve(key);
  assert(Math.abs(loop.drops.reduce((x,y)=>x+y)-12)<1e-8);
  assert(Math.abs(loop.volts.at(-1))<1e-8);
  assert.equal(loop.amps===0,loop.open!=null);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    assert.equal(E.reading(key,i,j,'ohms'),E.reading(key,j,i,'ohms'));
    assert(Math.abs(parseFloat(E.reading(key,i,j))+parseFloat(E.reading(key,j,i)))<.001);
  }
}
for(const fault in E.faults){
  const nodes=['battery','distribution','relay','load','ground'];
  const trace=E.trace(nodes,fault);
  assert.equal(trace.active,E.solve(fault).amps>0);
  assert.equal(trace.nodes.at(-1),'negative');
  assert.equal(trace.active,!trace.cut);
  if(trace.cut)assert(trace.cut>0&&trace.cut<trace.nodes.length);
  assert.equal(E.trace(nodes,fault,true).rate,0);
}
assert.throws(()=>E.solve('invalid'));
assert.throws(()=>E.reading('normal',-1,2));
assert.equal(E.reading('return',3,4,'ohms'),'OL · open');
assert(E.solve('ground').volts[3]>E.solve('normal').volts[3]);
assert(E.solve('resistance').amps<E.solve('normal').amps);
console.table(rows);
console.log('check-engineering: ok');
