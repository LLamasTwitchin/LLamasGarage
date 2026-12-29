'use strict';
// Local mesh checks only. No dimension below is a service specification.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const T=require('../assets/three-r145.min.js'),B=require('../assets/vehicle-bodies.js');
require('../assets/workshop-sources.js');
const D=require('../assets/workshop-data.js'),A=require('../assets/assembly-model.js');
const win={VehicleBodies:B};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../assets/added-vehicles.js'),'utf8'),{window:win});
const profiles={...win.extraVehicleProfiles,'dodge-grand-caravan-2012':{id:'dodge-grand-caravan-2012',model:{}}};
const close=(a,b,why)=>assert(a.distanceTo(b)<1e-6,why);
const V=(...a)=>new T.Vector3(...a);
for(const id of Object.keys(D.setups)){
  const profile=profiles[id],cfg=D.catalog(id,profile);
  for(const quality of ['low','high']){
    const m=A.build(T,B,profile,cfg,quality),n=cfg.cyl/cfg.banks;
    const group=k=>m.items.get(k).group;
    const meshes=k=>m.parts.filter(o=>o.userData.owner===k);
    const pos=k=>m.world.get(k);
    const axis=V(0,0,1).transformDirection(group('crank').matrixWorld);
    const train=m.parts.filter(o=>m.within(o.userData.owner,'rotating'));
    const initial=train.map(o=>o.matrixWorld.clone());
    for(let i=1;i<=cfg.cyl;i++){
      const piston='piston-'+i,pin='wrist-pin-'+i,rod='rod-'+i,bearing='rod-bearing-'+i,cap='rod-cap-'+i;
      const crankpin='crankpin-'+((i-1)%n+1);
      const small=pos(pin),large=pos(bearing),boreAxis=V(0,1,0).transformDirection(group(piston).matrixWorld);
      close(small,pos(piston),'wrist pin inside piston');
      close(small,pos(rod),'small eye concentric');
      close(large,group(rod).localToWorld(V(0,-m.items.get(rod).eyeSpacing,0)),'big eye concentric');
      close(large,pos(cap),'matched cap');
      close(large.clone().sub(pos(crankpin)).cross(axis),V(),'crankpin coaxial');
      for(const k of [pin,cap,bearing,'rings-'+i,rod,crankpin]){
        const p=m.items.get(k);
        assert.equal(p.identityGrade,'E');assert(!p.specs.length&&p.mates.every(k=>m.items.has(k)));
        assert(meshes(k).length&&m.path(k).length<=6);
      }
      // Rays along the bore center and wrist pin must pass through real holes.
      const down=new T.Raycaster(small.clone().addScaledVector(boreAxis,.18),boreAxis.clone().negate(),0,.18);
      assert(!down.intersectObjects(meshes('block'),false).length,'blocked cylinder on '+id+' '+i);
      const through=new T.Raycaster(small.clone().addScaledVector(axis,-.07),axis,0,.14);
      assert(!through.intersectObjects([piston,pin,rod].flatMap(meshes),false).length,'blocked wrist pin');
      const journalRay=new T.Raycaster(large.clone().addScaledVector(axis,-.05),axis,0,.1);
      assert(!journalRay.intersectObjects([cap,rod,bearing].flatMap(meshes),false).length,'blocked big end');
      assert(journalRay.intersectObjects(meshes(crankpin),false).length,'journal absent');
      assert.equal(meshes(bearing).length,2);
    }
    for(const scope of ['rotating','crank','piston-1','vehicle']){
      for(const f of [.125,.31,.6,.97,1,0])m.spread(f,5,scope);
      train.forEach((o,i)=>assert(o.matrixWorld.elements.every((v,j)=>Math.abs(v-initial[i].elements[j])<1e-7),'reassembly '+scope));
    }
  }
  console.log(cfg.make,cfg.cyl,'cylinders • pin and crank alignment, open bores, split bearings, reassembly OK');
}
console.log('check-rotating: ok');
