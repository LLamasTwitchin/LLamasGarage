'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../assets/three-r145.min.js'),B=require('../assets/vehicle-bodies.js');
require('../assets/workshop-sources.js');
const D=require('../assets/workshop-data.js'),M=require('../assets/assembly-model.js');
const w={VehicleBodies:B};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/added-vehicles.js'),'utf8'),{window:w});
const profiles={'dodge-grand-caravan-2012':{id:'dodge-grand-caravan-2012',model:{}},...w.extraVehicleProfiles};
const expected={
  jeep:['BR5118',305,26,63.7,72.2,127,15.8,'72 N·m'],
  kia:['BR900892',300,28,49.2,69,114.3,12.8,'21.6–31.4 N·m'],
  chevy:['BR900748',321,30,51,67.5,120,16.3,'27 N·m'],
  dodge:['BR900524',302,28,38,72.5,127,14,'35 N·m']
};
const unit=B.STAGE/1000,near=(a,b)=>assert(Math.abs(a-b)<1e-4,a+' != '+b);
const report=[];
for(const [id,p] of Object.entries(profiles)){
  const cfg=D.catalog(id,p),make=cfg.make;
  if(make==='ford'){
    assert.equal(cfg.cyl,8);assert.equal(cfg.banks,2);assert(!cfg.cross);
    assert(!cfg.sources.rotor&&!cfg.sources.joint&&!cfg.specifications.guidePin);
    assert.equal(cfg.specifications.lug.value,'200 N·m');
    const m=M.build(T,B,p,cfg);
    assert(m.items.has('shaft')&&!m.items.has('cv-left')&&!m.items.has('coupling-tube'));
    assert.equal([...m.items.values()].filter(t=>t.fastener).length,24);
    for(const side of ['left','right'])for(const end of ['front','rear']){
      const id=end+'-'+side,wheel=id+'-wheel';
      const seats=m.dimensions.lugSeats;
      assert.equal(seats.length,6);
      assert.equal(new Set(seats.map(v=>v.join(','))).size,6);
      for(const [i,[x,y,z]] of seats.entries()){
        const k=id+'-'+(i+1)+'-nut',nut=m.items.get(k);
        assert.deepEqual(nut.mates,[wheel,id+'-end']);
        assert.deepEqual(nut.specs,['lug']);
        const actual=m.world.get(k).clone().sub(m.world.get(wheel));
        near(actual.x,side==='left'?-x:x);near(actual.y,y);near(actual.z,z);
      }
    }
    const long={...cfg,config:cfg.config.replace('6.5 ft','8 ft')};
    assert.equal(B.wheelbaseClaims(p,long)[0].applicable,false);
    continue;
  }
  if(make==='mazda'){
    assert(!cfg.sources.rotor&&!cfg.specifications.guidePin);
    continue;
  }
  const [sample,d,t,h,bore,pcd,hole,torque]=expected[make];
  assert(cfg.sources.rotor.title.includes(sample));
  assert.equal(cfg.specifications.guidePin.value,torque);
  if(make==='kia'){
    assert.equal(cfg.specifications.frontDisc.value,'300 mm × 28 mm ventilated');
    assert.equal(cfg.specifications.rearDisc.value,'302 mm × 11 mm solid');
    assert.match(cfg.sources.brakeSystem.scope,/300 mm/);
    assert.match(cfg.sources.frontRotorSpec.conflict,/26\.4 mm/);
  }
  for(const quality of ['low','high']){
    const model=M.build(T,B,p,cfg,quality);
    const pos=id=>model.items.get(id).group.getWorldPosition(new T.Vector3()).multiplyScalar(1/unit);
    for(const side of ['left','right']){
      const s=side==='left'?-1:1,tag='front-'+side+'-',part=id=>model.items.get(tag+id);
      const rotor=part('rotor'),wheel=part('wheel');
      assert.deepEqual(rotor.rotorDimensions,{diameter:d,thickness:t,height:h,bore,pcd,lugDiameter:hole});
      const box=new T.Box3().setFromObject(rotor.group).getSize(new T.Vector3()).multiplyScalar(1/unit);
      near(box.x,h);near(box.y,d);near(box.z,d);
      const actual=rotor.renderedRotor;
      near(actual.diameter,d);near(actual.thickness,t);near(actual.height,h);near(actual.bore,bore);
      near(pos(rotor.id).y,pos(wheel.id).y);near(pos(rotor.id).z,pos(wheel.id).z);
      const meshes=model.parts.filter(mesh=>mesh.userData.owner===rotor.id);
      function intersections(y,z){
        const point=pos(rotor.id).add(new T.Vector3(-s*100,y,z)).multiplyScalar(unit);
        return new T.Raycaster(point,new T.Vector3(s,0,0)).intersectObjects(meshes,false);
      }
      // Through-bores and bolt holes must be clear of the bell and swept faces.
      assert(!intersections(0,0).length);
      assert(!intersections(bore/2-.2,0).length && intersections(bore/2+.2,0).length);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4;
        assert(!intersections(pcd/2*Math.cos(a),pcd/2*Math.sin(a)).length);
        // Account for tessellated hole walls at the lowest preset.
        for(const ratio of [.48,.52]){
          const r=pcd/2-hole*ratio;
          assert.equal(!!intersections(r*Math.cos(a),r*Math.sin(a)).length,ratio>.5);
        }
      }
      const hit=intersections(d/2-12,0);
      near((hit.at(-1).distance-hit[0].distance)/unit,t);
      assert.equal(!!part('caliper-piston-2'),make==='jeep');
      assert.equal(!!part('lower-guide-bushing'),make==='chevy');
      const nodes=[...model.items.values()].filter(n=>model.within(n.id,tag+'brake'));
      for(const n of nodes){
        assert(n.key.startsWith(id+'/'));
        for(const mate of n.mates||[])assert(model.items.has(mate));
        if(n.identityGrade!=='E')assert(n.refs.some(ref=>cfg.sources[ref].grade===n.identityGrade),n.id);
        for(const key of n.specs)assert(n.refs.includes(cfg.specifications[key].ref));
      }
      for(const level of ['upper','lower']){
        const bolt=part(level+'-guide-bolt'),pin=part(level+'-guide');
        assert.deepEqual(bolt.mates,[tag+'caliper',pin.id]);
        assert.equal(bolt.specs.includes('guidePin'),make!=='kia'||level==='lower');
        const before=pos(bolt.id),pinBefore=pos(pin.id);
        near(before.y,pos(pin.id).y);near(before.z,pos(pin.id).z);
        model.spread(.17,5,tag+'brake');
        const delta=pos(bolt.id).sub(before).sub(pos(pin.id).sub(pinBefore));
        near(delta.y,0);near(delta.z,0);near(delta.x,-152*s);
        model.spread(0,5,tag+'brake');
      }
      // A face should never pass through a lining at any point in normal spread.
      // The sliding body leaves its guide only after both pin bolts clear.
      for(const f of [.1,.17,.29,.47,.52,.75,1,.81,.21,0]){
        model.spread(f,5,tag+'brake');
        const x=pos(rotor.id).x;
        assert((pos(tag+'inboard-pad').x-x)*s<=-t/2+.0001);
        assert((pos(tag+'outboard-pad').x-x)*s>=t/2-.0001);
        if(f<=.17)near(pos(tag+'caliper').z,model.world.get(tag+'caliper').z/unit);
      }
      for(const n of nodes)near(pos(n.id).distanceTo(model.world.get(n.id).clone().multiplyScalar(1/unit)),0);
      if(quality==='high'&&s===1)report.push({make,nodesAcrossBothSides:nodes.length*2,added:(nodes.length-2)*2});
    }
  }
}
assert.equal(report.length,Object.keys(expected).length);
console.table(report);console.log('check-fleet: ok');
