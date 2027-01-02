'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assets = path.resolve(__dirname, '../assets');
const T = require(assets+'/three-r145.min.js'), B = require(assets+'/vehicle-bodies.js');
require(assets+'/workshop-sources.js');
const D = require(assets+'/workshop-data.js'), M = require(assets+'/assembly-model.js');
const window = {VehicleBodies:B};
vm.runInNewContext(fs.readFileSync(assets+'/added-vehicles.js','utf8'), {window});
const id = 'kia-sorento-2011', profile = window.extraVehicleProfiles[id];
const cfg = D.catalog(id,profile);
const build = quality => M.build(T,B,profile,cfg,quality);

const revision='62e4cb1fe619e35d0bb4d7b103a477843c140503';
const mm=1000/B.STAGE, round=x=>Math.round(x*100)/100;
const xyz=v=>v.toArray().map(n=>round(n*mm));
const bolts=[1,2,3,4].map(i=>'selector-bolt-'+i);
const landmarks=['selector','selectorBase',...bolts,'selectorRod','selectorShaft','selectorLink','selectorClip','cableClamp','shiftLock','shiftConnector'];
function inspect(model,p=profile,config=cfg) {
  assert.equal(p.id,id,'vehicle ID');
  assert.equal(config.id,id,'catalog ID');
  assert.equal(config.make,'kia','catalog make');
  const a=p.identity;
  assert.deepEqual([a.year,a.make,a.model,a.generation,a.market,a.powertrain],
    [2011,'Kia','Sorento','II (XM)','US','2.4L gasoline, FWD, automatic'],'configuration');
  assert(Number.isFinite(mm)&&mm>0);
  model.art.updateMatrixWorld(true);
  const item=k=>model.items.get(k), group=k=>item(k).group;
  const pos=k=>group(k).getWorldPosition(new T.Vector3());
  for(const k of landmarks){
    const n=item(k);
    assert(n&&n.id===k&&n.key===id+'/'+k&&n.group.userData.part===k,'missing or mismatched '+k);
    assert.equal(n.parent,k==='selector'?'cabin':'selector','parent '+k);
    assert.equal(n.group.parent,group(n.parent),'hierarchy '+k);
    assert(n.group.children.some(x=>x.isMesh),'missing mesh '+k);
    for(let j=n;j;j=item(j.parent)){
      assert(j.group.position.distanceTo(j.base)<1e-9,'exploded or displaced '+j.id);
      assert(j.group.scale.distanceTo(new T.Vector3(1,1,1))<1e-9,'scale '+j.id);
      assert(j.group.quaternion.angleTo(new T.Quaternion())<1e-7,'rotation '+j.id);
    }
  }
  // Baked cylinder vertices. Use the long axis to find the shaft, excluding
  // head, washer and thread meshes. Bounds are in assembled world coordinates.
  function cylinder(k,axis){
    const boxes=group(k).children.filter(o=>o.isMesh).map(o=>{
      const box=new T.Box3(), v=new T.Vector3(), attr=o.geometry.attributes.position;
      for(let i=0;i<attr.count;i++)box.expandByPoint(v.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld));
      const size=box.getSize(new T.Vector3());
      assert(size.toArray().every(t=>Number.isFinite(t)&&t>0),'degenerate mesh '+k);
      return {center:box.getCenter(new T.Vector3()),size};
    });
    const matches=boxes.filter(({size:s})=>s[axis]>2*Math.max(...[...'xyz'].filter(t=>t!==axis).map(t=>s[t])));
    assert.equal(matches.length,1,'ambiguous shaft mesh '+k);
    return matches[0];
  }
  const base=pos('selectorBase'), shaft=cylinder('selectorShaft','x'),pin=cylinder('selectorLink','x');
  const seats=bolts.map(k=>{
    const v=cylinder(k,'y').center;
    assert(Math.hypot(v.x-pos(k).x,v.z-pos(k).z)*mm<.001,'bolt mesh off axis '+k);
    return v.setY(base.y);
  });
  const [fl,fr,rl,rr]=seats;
  assert(fl.x<fr.x&&rl.x<rr.x&&fl.z<rl.z&&fr.z<rr.z,'reversed bolt axes');
  const rel=v=>xyz(v.clone().sub(base));
  const spans={};
  for(const [name,i,j] of [['front',0,1],['rear',2,3],['left',0,2],['right',1,3],['FL_RR',0,3],['FR_RL',1,2]]){
    spans[name]={from:bolts[i],to:bolts[j],modelMm:round(seats[i].distanceTo(seats[j])*mm),physicalMm:null,uncertaintyMm:null,source:null,status:'unknown'};
  }
  return {vehicleId:id,profile:a,baseline:revision,pose:'assembled',stagePerMetre:B.STAGE,
    datum:'selectorBase group origin at plate midplane. World axes +X right, +Y up, +Z rear. Bolt axes projected onto XZ at datum height.',
    precision:'Rounded to 0.01 mm for software comparisons only. Physical accuracy unknown.',
    modelOnlyMm:{baseWorld:xyz(base),boltCenters:seats.map(rel),shaftCenter:rel(shaft.center),
      shaftBarAxialLength:round(shaft.size.x*mm),linkPinCenter:rel(pin.center),
      groupOrigins:Object.fromEntries(landmarks.map(k=>[k,rel(pos(k))]))},spans};
}
function verify(model,expected,p=profile,config=cfg){
  const result=inspect(model,p,config);
  assert.deepEqual(JSON.parse(JSON.stringify(result)),expected,'assembled selector drift. Review the model and evidence before changing the baseline.');
  return result;
}
function run(){
  const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'selector-baseline.json'),'utf8'));
  const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
  const sheet=read('selector-review.html');
  const ui=read('assets/workshop.js');
  const render=ui.slice(ui.indexOf('function selectorFace('),ui.indexOf('function bindSelectorFace('));
  function face(vehicle,conflict=false){
    const row={id:'interlock',source:'shiftDiagram',conflict,
      terminals:['3','4','5','6','7','9','10','11'].map(cavity=>({connector:'F06',cavity,description:'test'}))};
    return vm.runInNewContext(render+';selectorFace(row)',{row,cfg:{id:vehicle},esc:String});
  }
  const card=face(id);
  assert(card.includes('RCRIT-15V626-8157.pdf#page=5')&&card.includes('F06 location unconfirmed'));
  assert.equal((card.match(/data-cavity=/g)||[]).length,8);
  assert.equal(face('mazda-b4000-1994'),'');
  assert.equal(face(id,true),'');
  assert.deepEqual(Array.from(sheet.matchAll(/data-mm="([0-9.]+)"/g),m=>Number(m[1])),Object.values(baseline.spans).map(s=>s.modelMm));
  assert(sheet.includes('The model is illustrative')&&read('sw.js').includes('./selector-review.html')&&read('assets/workshop.js').includes('./selector-review.html'));
  for(const level of ['low','high','ultra']){
    const m=build(level);
    verify(m,baseline);
    for(const scope of ['selector','vehicle']){
      for(const fraction of [.5,1]){
        m.spread(fraction,10,scope);
        assert.throws(()=>inspect(m),/exploded or displaced/);
        m.spread(0,10,scope);
        verify(m,baseline);
      }
    }
  }
  const m=build('high'), n=m.items.get(bolts[0]);
  assert.throws(()=>inspect(m,{...profile,id:'mazda-b4000-1994'}),/vehicle ID/);
  assert.throws(()=>inspect(m,{...profile,identity:{...profile.identity,powertrain:'AWD'}}),/configuration/);
  assert.throws(()=>inspect(m,profile,{...cfg,id:'other'}),/catalog ID/);
  const key=n.key; n.key='wrong';assert.throws(()=>inspect(m),/mismatched/);n.key=key;
  m.items.delete(bolts[0]);assert.throws(()=>inspect(m),/missing/);m.items.set(bolts[0],n);
  n.group.position.x+=.001;assert.throws(()=>inspect(m),/displaced/);m.spread(0,10,'vehicle');
  const old=n.base.x;
  n.group.position.x=n.base.x=-old;assert.throws(()=>inspect(m),/reversed bolt axes/);
  n.group.position.x=n.base.x=old+1/mm;assert.throws(()=>verify(m,baseline),/drift/);
  n.group.position.x=n.base.x=old;
  const shaft=m.items.get('selectorShaft').group;
  shaft.children.filter(o=>o.isMesh).forEach(o=>o.position.y+=1/mm);
  assert.throws(()=>verify(m,baseline),/drift/);
  shaft.children.filter(o=>o.isMesh).forEach(o=>o.position.y-=1/mm);
  const result=verify(m,baseline);
  if(process.argv.includes('--json')) console.log(JSON.stringify(result,null,2));
  else console.log('PASS | 3 detail levels, 12 explosion/return cycles, 9 negative cases. Model only. No physical dimensions verified.');
}
if(require.main===module)run();
module.exports={inspect,build,verify};
