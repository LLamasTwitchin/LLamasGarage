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
const check=vm.runInNewContext(fragment+';compareShaft',{});
assert.match(check('',700,'',''),/Enter A/);
assert.match(check(700,760,1460,''),/Rear span is longer by 60 mm.*maximum error/);
assert.match(check(700,760,1460,1),/ruled out.*sum agrees/);
assert.match(check(700,702,1402,1),/overlap/);
assert.match(check(700,700,1380,1),/straight model cannot/);
assert.match(check(700,700,1403,1),/sum agrees/);
assert.match(check(700,700,1404,1),/cannot form/);
assert.match(check(760,700,55,1),/cannot form/);
assert.match(check(700,700,1400,0),/overlap.*sum agrees/);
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
    // Compare wheel centers against the profile inputs, independently of layout().
    const spec=B.boundBody(p,cfg).model.bodyIn;
    const nominal=[spec.trackFront,spec.trackRear,spec.wheelbase,spec.wheelbase];
    v.forEach((mm,i)=>assert(Math.abs(mm-nominal[i]*25.4)<1e-6,id+' wheel center error '+i));
    assert.equal(initial.includes('autodetective.com'),cfg.make==='mazda');
    assert.equal(initial.includes('mazdatruck1994_02_022.jpg'),cfg.make==='mazda');
    assert.equal(initial.includes('2011-sorento.pdf'),cfg.make==='kia');
    if(cfg.make==='kia'){
      assert.deepEqual(Array.from(v,x=>+x.toFixed(4)),[1618,1621,2700,2700]);
      assert.deepEqual(Array.from(v,x=>+(x/25.4).toFixed(1)),[63.7,63.8,106.3,106.3]);
      assert.deepEqual(Array.from(spec.tire),[235,65,17]);
      assert.match(initial,/P235\/65R17 on 7.0J×17.*P235\/60R18 on 7.0J×18/);
      assert(!card('front-left-rotor').includes('2011-sorento.pdf'));
      assert.match(card('front-left-rotor'),/300 mm \(11\.81 in\) ventilated, 28 mm thick/);
      assert.match(card('front-left-rotor'),/26\.4 mm.*26 mm/);
      assert.match(card('rear-left-rotor'),/302 mm \(11\.89 in\) solid, 11 mm thick/);
      assert.match(card('rear-left-rotor'),/11\.8 in ventilated front discs and 11\.9 in solid rear discs/);
      assert(card('rear-left-rotor').includes('Outer diameter'));
    }
    if(cfg.make==='mazda'){
      assert.deepEqual(nominal,[56.7,57.3,125,125]);
      assert(initial.includes('3175.0 mm'));
      assert(initial.includes('125.00 in')&&initial.includes('56.70 in')&&initial.includes('57.30 in'));
    }
    const a=m.dimensions.axles;
    const target=[2*a.trackFront*B.SX,2*a.trackRear*B.SX,a.rear-a.front,a.rear-a.front];
    v.forEach((mm,i)=>assert(Math.abs(mm-target[i]*1000/B.STAGE)<.001));
    for(const side of ['left','right']){
      const key='front-'+side+'-rotor';
      if(cfg.sources.rotor)assert(card(key).includes('Outer diameter'),id);
      else if(m.items.has(key))assert.equal(card(key),'');
    }
    if(cfg.make==='mazda'){
      const shaft=card('shaft');
      assert(shaft.includes('halfway')&&shaft.includes('Actual layout and lengths are unknown'));
      for(const key of ['bearing','joint','rear-joint','front-joint']){
        assert(shaft.includes('data-hw-pick="'+key+'"'));
        assert.equal(card(key),shaft);
      }
      const values=Array.from(shaft.matchAll(/data-model="([\d.]+)"/g),v=>Number(v[1]));
      assert.equal(values.length,4);
      const xyz=k=>m.items.get(k).group.getWorldPosition(new T.Vector3());
      const pairs=[['front-joint','joint'],['joint','rear-joint'],['bearing','joint'],['front-joint','rear-joint']];
      pairs.forEach(([a,b],i)=>assert(Math.abs(xyz(a).distanceTo(xyz(b))*1000/B.STAGE-values[i])<=.051));
      assert.equal(values[0],values[1]);
      const original=m.world.get('bearing');
      m.world.delete('bearing');assert.equal(card('shaft'),'');
      m.world.set('bearing',m.world.get('rear-joint'));assert.equal(card('shaft'),'');
      m.world.set('bearing',original.clone().add(new T.Vector3(.001,0,0)));assert.equal(card('shaft'),'');
      m.world.set('bearing',original);
      for(const fraction of [.5,1,0]){
        m.spread(fraction,10,'vehicle');assert.equal(card('shaft'),shaft);
      }
      if(quality==='high')console.log('Mazda assembled spans',values);
    }else if(m.items.has('shaft'))assert.equal(card('shaft'),'');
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
