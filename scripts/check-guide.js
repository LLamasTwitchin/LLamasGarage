/* Invariants for the 2012 Grand Caravan guide. Run: node scripts/check-guide.js */
const fs=require('fs');
const path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const diagrams=fs.readFileSync(path.join(root,'assets','system-diagrams.js'),'utf8');
const recalls=fs.readFileSync(path.join(root,'assets','reported-issues.js'),'utf8');
const webgl=fs.readFileSync(path.join(root,'assets','vehicle-webgl.js'),'utf8');
const lab=fs.readFileSync(path.join(root,'assets','training-lab.js'),'utf8');
const comms=fs.readFileSync(path.join(root,'assets','mfr-comms.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let failed=0;
function fail(message){console.error('FAIL:',message);failed++;}
if(!html.includes('[12,40,"Rear window defogger","Comfort & body","J14"]'))fail('screenshot #12 must stay the 40 A defogger at cavity J14');
if(!html.includes('cavity:"J12",manualOnly:true')&&!html.includes('cavity:"J12", manualOnly:true'))fail('J12 must stay a manual cavity with no screenshot index');
if(/screenshot #12 is cavity J12/i.test(html+diagrams))fail('screenshot #12 was equated with cavity J12');
if(!diagrams.includes('Not an OEM wiring diagram'))fail('diagrams must say they are not OEM wiring diagrams');
if(!diagrams.includes("fuse:{n:12,cavity:'J14'}")&&!diagrams.includes('cavity:\'J14\''))fail('cooling diagram must point screenshot #12 at J14');
if(!diagrams.includes("cavity:'J12'"))fail('diagrams must name cavity J12');
if(!recalls.includes('not a ranking'))fail('recalls must say they are not a ranking');
if(!recalls.includes('11V487')||!recalls.includes('25V876'))fail('recall snapshot is missing an expected campaign');
if(!html.includes('assets/system-diagrams.js')||!html.includes('assets/reported-issues.js'))fail('new scripts are not linked from index.html');
if(!webgl.includes('simplified return'))fail('power-path return overlay is missing');
if(!webgl.includes('function setXray')||!webgl.includes('dashOffset'))fail('x-ray view or path animation is missing');
if(!html.includes('assets/training-lab.js')||!html.includes('id="xray-toggle"')||!html.includes('id="cavity-filter"'))fail('training controls are not in index.html');
if(!lab.includes('Diagnosing a no-crank condition'))fail('no-crank walkthrough is missing');
if(!lab.includes('not a professional certificate'))fail('quiz must say it is not a professional certificate');
if(!lab.includes('not connector pin numbers'))fail('component roles must reject pin numbers');
if(/\bpin\s*\d+/i.test(lab))fail('component library invented a pin number');
if(!comms.includes('10051775')||!comms.includes('not a fuse'))fail('manufacturer communication record is missing its limit');
if(!sw.includes('llamasgarage-v64'))fail('service worker cache is not llamasgarage-v64');
if(!sw.includes('./assets/vehicle-bodies.js')||!sw.includes('./assets/added-vehicles.js'))fail('vehicle body scripts are not in the offline cache');
if(!html.includes('assets/vehicle-bodies.js'))fail('vehicle-bodies.js is not linked from index.html');
if(!html.includes('assets/added-vehicles.js')||!html.includes('id="vehicle-switch"'))fail('vehicle switch is not wired from index.html');
for(const file of ['garage-nav.js','garage-nav.css']){
  const asset='./assets/'+file;
  if(!html.includes(asset)||!sw.includes(asset)||!fs.existsSync(path.join(root,asset)))fail('Missing navigation asset '+file);
}
const added=fs.readFileSync(path.join(root,'assets','added-vehicles.js'),'utf8');
if(!added.includes('jeep-grand-cherokee-2004')||!added.includes('mazda-b4000-1994')||!added.includes('chevy-equinox-2012')||!added.includes('kia-sorento-2011'))fail('a vehicle profile id is missing');
if(!added.includes('23V652')||!added.includes('23V877')||!added.includes('F/PUMP')||!added.includes("'R2'"))fail('Sorento recall or fuel-pump row is missing');
const profileWindow={VehicleBodies:require('../assets/vehicle-bodies.js')};
require('node:vm').runInNewContext(added,{window:profileWindow});
const ford=profileWindow.extraVehicleProfiles['ford-f150-2005'];
if(!ford||ford.identity.cab!=='Regular Cab'||ford.identity.powertrain!=='4.6L V8 · RWD'||ford.identity.trim!==null||ford.data.fuses.length||!ford.trainingDataSynthetic)fail('Ford configuration or scope changed');
const jeepWindows='./assets/docs/2004-Jeep-Laredo-Windows.pdf';
const jeep=profileWindow.extraVehicleProfiles['jeep-grand-cherokee-2004'];
if(jeep.caseLog.links.find(link=>link.featured)?.href!==jeepWindows)fail('Jeep window checklist is missing from the profile');
if(!fs.existsSync(path.join(root,jeepWindows))||!sw.includes(jeepWindows))fail('Jeep window PDF is missing from the site or offline cache');
const b4000=profileWindow.extraVehicleProfiles['mazda-b4000-1994'];
if(!b4000.caseLog.links.some(link=>link.href==='https://www.cars.com/research/mazda-b4000/'))fail('Cars.com B4000 research link is missing');
const sorento=profileWindow.extraVehicleProfiles['kia-sorento-2011'];
const shiftPdf='./assets/docs/2011-Sorento-shift-lock.pdf';
if(!sorento.caseLog.links.some(link=>link.href===shiftPdf)||!sw.includes(shiftPdf)||!fs.existsSync(path.join(root,shiftPdf)))fail('Sorento shift-lock PDF must be linked and cached');
if(!sorento.caseLog.links.some(link=>link.href===shiftPdf&&link.featured))fail('Sorento printable guide must be easy to find');
if(!sorento.caseLog.title.includes('II (XM)')||!sorento.identity.powertrain.includes('2.4L'))fail('Sorento profile lost its generation or engine');
if(!sorento.caseLog.lede.includes('brake pedal wiring'))fail('Missing Sorento tracker connection');
const park=sorento.data.guides.find(g=>g.title===sorento.caseLog.featuredGuide);
if(!park?.branches?.length || park.title!=='Reverse blocked')fail('Sorento shortcut must open the blocked Reverse guide');
if(!/shift-lock release.*Neutral.*started.*Drive.*won’t move into Reverse/.test(sorento.caseLog.lede))fail('Sorento case log lost the reported shift sequence');
if(!/original battery.*brake lights work normally/.test(sorento.caseLog.lede))fail('Sorento battery and brake-light observations are missing');
if(!park?.checks.some(step=>step.includes('4WD 10 A') && step.includes('cover')))fail('Missing interior shift-lock fuse and panel check');
for(const code of ['P0504','C1513']){
  if(!park?.aliases.includes(code)||!sorento.caseLog.links.some(link=>link.href.includes(code)))fail('Missing Kia brake reference '+code);
}
if(!park?.aliases.includes('stuck in park') || !park?.aliases.includes('no reverse'))fail('Both Sorento shift symptoms must remain searchable');
if(!sorento.data.fuses.some(f=>park?.refs.includes(f.n)&&f.name.includes('STOP LP')&&f.amp===15))fail('Park guide must link the 15 A STOP LP reference');
if(!sorento.data.fuses.some(f=>park?.refs.includes(f.n)&&f.panel==='Interior'&&f.cavity==='4WD'&&f.amp===10))fail('Missing 4WD shift lock feed');
for(const scenario of Object.values(sorento.data.scenarios)){
  if(!sorento.data.guides.some(g=>g.title===scenario.symptom))fail('Missing Sorento scenario guide for '+scenario.symptom);
}
if(!html.includes('kia-sorento-2011'))fail('Sorento is not in the vehicle switch');
if(!recalls.includes('23V652')||!recalls.includes('23V877')||!/park outside/i.test(recalls))fail('Sorento recall snapshot is missing');
if(!added.includes("bodyStyle:'suv'")||!added.includes("bodyStyle:'pickup'")||!added.includes("bodyStyle:'crossover'"))fail('a stand-in body style is missing');
if(/kill[\s-]*switch|starter interrupt/i.test(added))fail('a hidden starter interrupt does not belong on this site');
const bodies=require('../assets/vehicle-bodies.js');
if(typeof bodies.build!=='function'||!webgl.includes('VehicleBodies.build('))fail('procedural vehicle build is missing');
// Exercise the geometry generator with the bundled Three.js build in Node.
const THREE=require('../assets/three-r145.min.js');
const variants=[{id:'dodge-grand-caravan-2012',model:{}},...Object.values(profileWindow.extraVehicleProfiles)];
const finishes=['paint','wheelFinish','upholstery','seatInsert'];
const silhouettes=new Set();
for(const profile of variants){
  const materials=Object.fromEntries(finishes.map(k=>[k,new THREE.MeshStandardMaterial()]));
  const model=bodies.build({THREE,profile,materials});
  const wheelbase=model.axles.rear-model.axles.front;
  if(!(wheelbase>0&&wheelbase<model.length&&model.wheelRadius>0))fail('invalid axles for '+profile.id);
  const paint=model.body.children.find(m=>m.material===materials.paint);
  if(!paint||!model.wheel.children.some(m=>m.material===materials.wheelFinish))fail('custom finishes missing for '+profile.id);
  for(const part of [model.body,model.cabin,model.under,model.wheel]){
    if(!part.children.length)fail('empty '+part.name+' for '+profile.id);
    for(const mesh of part.children){
      const {position,normal}=mesh.geometry.attributes;
      if(!position.array.every(Number.isFinite)||!normal.array.every(Number.isFinite))fail('invalid geometry for '+profile.id);
    }
  }
  const stage=new THREE.Group();
  stage.scale.set(bodies.SX,bodies.SY,1);stage.add(model.body);
  const bounds=new THREE.Box3().setFromObject(stage),size=bounds.getSize(new THREE.Vector3());
  if(Math.abs(size.z-model.length)>.002||Math.abs(bounds.max.y-bodies.GROUND-model.height)>.11)fail('body scale for '+profile.id);
  silhouettes.add([size.x,size.y,size.z].join(','));
}
if(silhouettes.size!==variants.length)fail('vehicle body bounds are duplicated');
if(!sw.includes('./quiz.html'))fail('quiz page is not in the offline cache');
if(!html.includes('href="./quiz.html"'))fail('quiz is not linked from index.html');
const vin=/\b[A-HJ-NPR-Z0-9]{17}\b/;
const quiz=fs.readFileSync(path.join(root,'quiz.html'),'utf8');
if(!quiz.includes('out of ')||!quiz.includes('not a professional certificate'))fail('quiz results line is missing');
if((quiz.match(/answer:/g)||[]).length!==5)fail('quiz must contain 5 questions');
if(vin.test(quiz))fail('possible VIN-like token in quiz');
if(!sw.includes('./diagnostic-walkthrough.html'))fail('walkthrough page is not in the offline cache');
if(!html.includes('href="./diagnostic-walkthrough.html"'))fail('no-crank wizard is not linked from index.html');
const walk=fs.readFileSync(path.join(root,'diagnostic-walkthrough.html'),'utf8');
if(!walk.includes('No-Crank Diagnostic Walkthrough'))fail('walkthrough title is missing');
if(!walk.includes('Above 12.4V')||!walk.includes('Below 12.4V'))fail('battery voltage branch is missing');
if(!walk.includes('J17')||!walk.includes('starter-solenoid'))fail('walkthrough must use the starter-solenoid fuse');
if(!walk.includes('J20 is the 30 A front wiper'))fail('J20 must stay identified as the wiper fuse');
if(/check Fuse J20/i.test(walk))fail('walkthrough sent a no-crank check to cavity J20');
if(!walk.includes('M13')||!walk.includes('M15')||!walk.includes('M20')||!walk.includes('noFUSE'))fail('cluster walk is missing a documented fuse or the noFUSE message');
if(!walk.includes('J13')||!walk.includes('60 A IOD'))fail('cluster walk is missing the IOD main fuse');
if(/M17 is the instrument cluster/i.test(walk))fail('tail-lamp fuse was described as the cluster fuse');
if(vin.test(walk))fail('possible VIN-like token in walkthrough');
if(!html.includes('manifest.webmanifest'))fail('manifest is not linked');
for(const [name,text] of [['index',html],['diagrams',diagrams],['recalls',recalls],['lab',lab],['comms',comms],['added',added]]){
  if(vin.test(text))fail('possible VIN-like token in '+name);
}
if(failed)process.exit(1);
console.log('check-guide: ok');
