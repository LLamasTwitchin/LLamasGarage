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
  for(const side of ['left','right']){
    const tag='rear-'+side;
    for(const [key,eye] of [['front','front'],['lower','rear'],['upper',null]]){
      const id=tag+'-pivot-'+key,n=items.get(id);
      assert(n.hardware&&n.access.includes('Stored spring energy')&&!n.refs.length);
      assert.equal(Math.sign(n.move.x),side==='left'?-1:1);
      if(eye){
        const sleeve=tag+'-bushing-'+eye;
        assert(n.mates.includes(sleeve));
        close(world.get(id).distanceTo(world.get(sleeve)),0,'Pivot centered in eye');
      }else assert(n.mates.includes('rails'));
    }
  }
  assert.equal(all.filter(n=>n.specs.includes('joint')).length,4);
  assert.equal(all.filter(n=>n.specs.includes('yoke')).length,1);
  for(const n of all.filter(n=>n.fastener)){
    assert.deepEqual(n.refs,['joint']);
    assert.equal(n.move.x,0);assert.equal(n.move.y,0);assert(n.move.z>0);
    assert(n.mates.length>=2);
    assert(!n.specs.includes('joint')||n.mates.includes('center-yoke'));
  }
  // Sight along each shank in the assembled joint. The axis and four
  // points around its sampled envelope must clear both drilled pads.
  spread(0,5,'vehicle');
  const joint=items.get('joint').group;
  const along=new T.Vector3(0,0,-1).transformDirection(joint.matrixWorld);
  for(let i=1;i<=4;i++){
    const key='joint-bolt-'+i,seat=i<=2?'strap-left':'strap-right';
    const bolt=items.get(key).base;
    assert.equal(Math.sign(bolt.x),i<=2?-1:1);
    assert.equal(Math.sign(bolt.y),i%2?1:-1);
    function hits(id,x,y){
      const origin=new T.Vector3(bolt.x+x,bolt.y+y,.025).applyMatrix4(joint.matrixWorld);
      return new T.Raycaster(origin,along,0,.047).intersectObjects(own(id),false).length;
    }
    for(const target of [seat,'center-yoke']){
      for(const [x,y] of [[0,0],[.006,0],[-.006,0],[0,.006],[0,-.006]]){
        assert.equal(hits(target,x,y),0,key+' obstructed by '+target);
      }
      assert(hits(target,.008,0)&&hits(target,-.008,0),key+' missing lug on '+target);
    }
  }
  for(const side of ['left','right']){
    const root='rear-'+side+'-ubolt-';
    assert(Math.abs(world.get(root+'in').x)<Math.abs(world.get(root+'out').x),side+' spring clamp orientation');
    for(const key of ['in','out'])for(const end of ['front','rear']){
      const nut=world.get(root+key+'-'+end),leg=world.get(root+key);
      close(nut.x,leg.x,'nut on clamp axis');
      close(nut.z-leg.z,end==='front'?-.036:.036,'nut on correct leg');
    }
  }
  for(let sample=0;sample<=40;sample++){
    spread(sample/40,5,'joint');
    close(position('joint-cross').distanceTo(position('rear-yoke')),0,'cross retained by fork');
    const c=items.get('joint-cross').group.position;
    if(c.y<-.0001)close(c.z,.052,'seats cleared before lowering');
    if(sample/40>=.72)assert(c.y<-.08,'clear nut before moving it');
  }
  spread(0,5,'vehicle');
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
