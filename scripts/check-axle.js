'use strict';
// Model-space controls. No nominal fitment dimensions are asserted here.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('../assets/three-r145.min.js'),B=require('../assets/vehicle-bodies.js');
require('../assets/workshop-sources.js');
const D=require('../assets/workshop-data.js'),Model=require('../assets/assembly-model.js'),E=require('../assets/engineering.js');
const win={VehicleBodies:B};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../assets/added-vehicles.js'),'utf8'),{window:win});
const id='mazda-b4000-1994',profile=win.extraVehicleProfiles[id],cfg=D.catalog(id,profile);
const close=(a,b,why)=>assert(Math.abs(a-b)<1e-6,why+' '+a+' vs '+b);
function inspect(quality){
  const model=Model.build(T,B,profile,cfg,quality),{items,world,parts,spread,within}=model;
  const graph=E.graph(model,cfg);
  const position=k=>items.get(k).group.getWorldPosition(new T.Vector3());
  const own=k=>parts.filter(p=>p.userData.owner===k);
  const bounds=k=>own(k).reduce((b,p)=>b.expandByObject(p,true),new T.Box3());
  const all=[...items.values()].filter(n=>within(n.id,'shaft')||within(n.id,'rearAxle'));
  for(const n of all){
    for(const m of n.mates||[])assert(graph.edges.get(m).some(e=>e.id===n.id),'No return link '+n.id);
    if(n.hardware){
      assert(n.mates.length>=2);
      assert(!n.fastener&&!n.specs.length,'No service data on illustrative hardware');
    }
    for(const mesh of own(n.id)){
      assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
      assert(mesh.geometry.attributes.normal.array.every(Number.isFinite));
    }
  }
  assert.deepEqual(model.path('ring-gear'),['vehicle','chassis','rearAxle','diff','carrier','ring-gear']);
  assert.deepEqual(model.path('joint-bolt-1'),['vehicle','power','shaft','joint','joint-bolt-1']);
  assert.equal(all.filter(n=>n.fastener).length,5);
  assert.equal(all.filter(n=>n.specs.includes('joint')).length,4);
  assert.equal(all.filter(n=>n.specs.includes('yoke')).length,1);
  for(const n of all.filter(n=>n.fastener)){
    assert.deepEqual(n.refs,['joint']);
    assert.equal(n.move.x,0);assert.equal(n.move.y,0);assert(n.move.z>0);
    assert(n.mates.length>=2);
    assert(!n.specs.includes('joint')||n.mates.includes('center-yoke'));
  }
  // Axle and brake centers follow the current wheel-axis hardpoints.
  const fitted=new Map(all.map(n=>[n.id,bounds(n.id)]));
  for(const side of ['left','right']){
    const tag='rear-'+side,w=world.get(tag+'-wheel');
    for(const k of ['side-gear-'+side,'carrier-bearing-'+side,'axle-'+side,'axle-bearing-'+side,'axle-seal-'+side,tag+'-brake',tag+'-drum']){
      close(world.get(k).y,w.y,k+' height');close(world.get(k).z,w.z,k+' axle station');
    }
    const out=side==='left'?'min':'max';
    close(fitted.get(tag+'-drum')[out].x,w.x-Math.sign(w.x)*.77*profile.model.bodyIn.tire[0]*B.STAGE/2000,'wheel seat');
    // A centerline ray through an isolated bearing, seal or ring must pass.
    for(const k of ['carrier-bearing-'+side,'axle-bearing-'+side,'axle-seal-'+side,'ring-gear',tag+'-drum']){
      const center=world.get(k);
      const ray=new T.Raycaster(new T.Vector3(-2,center.y,center.z),new T.Vector3(1,0,0));
      assert.equal(ray.intersectObjects(own(k),false).length,0,k+' closed bore');
    }
  }
  const axleBox=bounds('axle-housing');
  assert(bounds('tank').max.z<axleBox.min.z,'Tank envelope reaches axle');
  for(const k of ['pinion-inner','pinion-outer','pinion-seal','pinion-spacer','pinion-flange','rear-joint']){
    for(const axis of ['x','y'])close(world.get(k)[axis],world.get('drive-pinion')[axis],k+' alignment');
  }
  const axis=world.get('rear-joint').clone().sub(world.get('front-joint')).normalize();
  for(const k of ['coupling-tube','bearing','joint','rear-tube']){
    close(world.get(k).clone().sub(world.get('front-joint')).cross(axis).length(),0,k+' shaft axis');
  }
  // At every sampled position the drum must lead the shaft flange after
  // extraction starts, and the cover must stay behind the moving carrier.
  for(let i=0;i<=50;i++){
    spread(i/50,5,'rearAxle');
    const delta=k=>position(k).sub(world.get(k));
    for(const side of ['left','right']){
      const d=delta('rear-'+side+'-drum'),a=delta('axle-'+side).sub(delta('rearAxle'));
      assert(Math.abs(d.x)>=Math.abs(a.x));
      close(a.y,0,'Shaft moves axially');close(a.z,0,'Shaft moves axially');
    }
    assert(delta('diff-cover').z>=delta('carrier').z);
    assert(delta('cover-screw-1').z>=delta('diff-cover').z);
    close(delta('joint').length(),0,'Independent shaft');
  }
  spread(.88,5,'carrier');
  assert(position('cross-pin').y>position('carrier').y+.12);
  assert(position('spider-upper').z>position('carrier').z+.035);
  close(position('side-gear-left').x,world.get('side-gear-left').x,'Side gear stays in case until the spiders clear');
  spread(.96,5,'carrier');
  assert(position('side-gear-left').z>position('carrier').z+.08);
  close(position('side-gear-left').x,world.get('side-gear-left').x,'Side gear clears through window');
  for(const scope of ['joint','carrier','diff','rearAxle','vehicle']){
    for(const f of [1,.6,.23,0])spread(f,5,scope);
    close(items.get('spider-upper').group.rotation.x,0,'Spider orientation returned');
    for(const n of all)close(position(n.id).distanceTo(world.get(n.id)),0,n.id+' returned');
  }
  return {quality,selectable:all.length,hardware:all.filter(n=>n.hardware).length,
    drawCalls:all.reduce((r,n)=>r+own(n.id).length,0),
    triangles:all.reduce((r,n)=>r+own(n.id).reduce((v,m)=>v+m.geometry.index.count/3,0),0)};
}
const result=['low','high','ultra'].map(inspect);
assert(result[0].triangles<result[1].triangles&&result[1].triangles<result[2].triangles);
console.table(result);
console.log('check-axle: ok');
