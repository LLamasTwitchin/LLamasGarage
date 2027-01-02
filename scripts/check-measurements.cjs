'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../assets/three-r145.min.js'),B=require('../assets/vehicle-bodies.js');
require('../assets/workshop-sources.js');
const D=require('../assets/workshop-data.js'),M=require('../assets/assembly-model.js');
const read=file=>fs.readFileSync(require.resolve('../assets/'+file),'utf8');
const w={VehicleBodies:B};
vm.runInNewContext(read('added-vehicles.js'),{window:w});
const profiles={'dodge-grand-caravan-2012':{id:'dodge-grand-caravan-2012',model:{}},...w.extraVehicleProfiles};
const ui=read('workshop.js'),fragment=ui.slice(ui.indexOf('function centerSpans('),ui.indexOf('function inspection(p)'));
assert.equal(Object.keys(profiles).length,6);
for(const [id,p] of Object.entries(profiles)){
  const cfg=D.catalog(id,p);
  for(const quality of ['low','high','ultra']){
    const m=M.build(T,B,p,cfg,quality);
    const api=vm.runInNewContext(fragment+';({centerSpans,measurementCard,difference})',{cfg,model:m,VehicleBodies:B,esc:String});
    const spans=()=>api.centerSpans(m.world,B.STAGE);
    const card=k=>api.measurementCard(m.items.get(k));
    const initial=card('vehicle');
    assert.equal((initial.match(/data-distance=/g)||[]).length,4);
    assert.equal(initial,card('front-left-wheel'));
    const v=spans().map(r=>r[1]);
    const a=m.dimensions.axles;
    const target=[2*a.trackFront*B.SX,2*a.trackRear*B.SX,a.rear-a.front,a.rear-a.front];
    v.forEach((mm,i)=>assert(Math.abs(mm-target[i]*1000/B.STAGE)<.001));
    for(const side of ['left','right']){
      const key='front-'+side+'-rotor';
      if(cfg.sources.rotor)assert(card(key).includes('Outer diameter'),id);
      else if(m.items.has(key))assert.equal(card(key),'');
    }
    m.spread(1,10,'vehicle');assert.equal(card('vehicle'),initial);
    m.spread(0,10,'vehicle');assert.equal(card('vehicle'),initial);
    const bad=new Map(m.world);bad.delete('rear-left-wheel');
    assert(!api.centerSpans(bad,B.STAGE).length);
    bad.set('rear-left-wheel',bad.get('rear-right-wheel'));
    assert(!api.centerSpans(bad,B.STAGE).length);
    for(const x of ['',0,-1,Infinity,'bad'])assert.equal(api.difference(x,100),'—');
    assert.equal(api.difference('99.2',100),'-0.8');
    assert.equal(api.difference('101',100),'+1.0');
    if(quality==='high')console.log(id,v.map(x=>x.toFixed(1)).join(' '));
  }
}
console.log('check-measurements: ok');
