/* Local, approximate educational vehicle viewer. Three.js and OrbitControls are bundled beside index.html. */
(function(){
  const canvas=document.getElementById('van-canvas'),fallbackCanvas=document.getElementById('fallback-canvas'),wrap=document.getElementById('scene-wrap');
  const profile=window.activeVehicleProfile,ui=window.vehicleGuideUi,warning=document.getElementById('scene-render-warning');
  let disposeWebGL=()=>{};
  const showFallback=()=>{disposeWebGL();delete window.vehicleWebGLApi;if(canvas)canvas.style.display='none';if(fallbackCanvas)fallbackCanvas.style.display='block';if(warning)warning.style.display='block';const list=document.getElementById('component-fallback'),toggle=document.getElementById('orbit-toggle');if(list)list.style.display='flex';if(toggle)toggle.setAttribute('aria-pressed','false');const tag=document.getElementById('scene-tag');if(tag)tag.textContent='CANVAS FALLBACK / APPROXIMATE MODEL';setTimeout(()=>window.dispatchEvent(new Event('resize')),0);};
  window.addEventListener('error',function(e){if(e.filename&&e.filename.indexOf('vehicle-webgl.js')!==-1){showFallback();setTimeout(()=>window.dispatchEvent(new Event('resize')),0);}});
  if(!canvas||!profile||!window.THREE||!THREE.OrbitControls||!ui){showFallback();return;}
  let renderer,observePins;
  try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});}catch(err){showFallback();return;}
  try{
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.setSize(wrap.clientWidth,wrap.clientHeight,false);
    renderer.outputEncoding=THREE.sRGBEncoding;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.76;
    renderer.shadowMap.enabled=false;
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  }catch(err){showFallback();return;}

  // r145 defaults to treating CSS sRGB swatches as linear light.
  THREE.ColorManagement.legacyMode=false;
  const scene=new THREE.Scene();
  scene.background=null;
  const camera=new THREE.PerspectiveCamera(36,1,.1,100);
  const controls=new THREE.OrbitControls(camera,canvas);
  controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=true;
  controls.minDistance=2.25;controls.maxDistance=32;controls.minPolarAngle=.12;controls.maxPolarAngle=1.52;
  controls.autoRotate=false;controls.autoRotateSpeed=1.0;

  scene.add(new THREE.HemisphereLight('#f1f7ff','#747377',.78));
  const key=new THREE.DirectionalLight('#fff7ea',1.52);
  key.position.set(-4,6,-4);scene.add(key);
  const rim=new THREE.DirectionalLight('#d6e5ff',1.7);
  rim.position.set(3,3,2);scene.add(rim);
  const inspectionLight=new THREE.DirectionalLight('#d9e4f1',2.6);
  inspectionLight.position.set(-2,-4,-1);scene.add(inspectionLight);
  // Soft boxes at different heights give the shoulder, glass and chrome moving highlights.
  const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;
  const ctx=envCanvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,512);
  for(const [y,c] of [[0,'#b6c1cb'],[.24,'#414751'],[.4,'#91989f'],[.49,'#202228'],[.51,'#08090d'],[.68,'#66676a'],[1,'#161819']])gradient.addColorStop(y,c);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
  ctx.fillStyle='#fff';
  for(const strip of [[18,40,270,93],[192,176,280,26],[559,68,340,83],[620,166,320,27],[38,204,118,10],[510,132,16,126],[112,272,324,7],[665,298,232,14]])ctx.fillRect(...strip);
  const envMap=new THREE.CanvasTexture(envCanvas);
  envMap.mapping=THREE.EquirectangularReflectionMapping;envMap.encoding=THREE.sRGBEncoding;scene.environment=envMap;

  const mat=(color,roughness=.55,metalness=.05,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
  const palette=profile.model.palette||{};
  const paint=new THREE.MeshPhysicalMaterial({color:palette.body||'#641116',roughness:.215,metalness:.67,clearcoat:.55,clearcoatRoughness:.19}),dark=mat('#1c2325',.72,.08),alloy=mat('#858e8b',.32,.62),wheelFinish=mat(palette.wheel||'#858e8b',.32,.62),trim=mat('#272e30',.48,.24),bright=mat('#b2bab5',.3,.68),bayBase=mat('#202a2c',.84,.12),bayEngine=mat('#53635e',.76,.12),bayBattery=mat('#a78d47',.48,.22),bayTipm=mat('#b75435',.5,.12);
  // Calibrate wheelbase and track against published 2012 body dimensions.
  const root=new THREE.Group();root.scale.set(1.16,.73,1);scene.add(root);
  const upholstery=mat(palette.interior||'#30383a',.88,.02),seatInsert=mat(palette.interior||'#30383a',.92,.01);
  const reference=window.WorkshopData?.setups[profile.id]&&window.WorkshopSources
    ?window.VehicleBodies.boundBody(profile,window.WorkshopData.catalog(profile.id,profile)):profile;
  const built=window.VehicleBodies.build({THREE,profile:reference,materials:{paint,wheelFinish,upholstery,seatInsert}});
  const {body:bodyGroup,cabin,under:frameGroup,axles}=built;
  const {front:axleFront,rear:axleRear}=axles;
  const bayGroup=new THREE.Group(),wireframeGroup=new THREE.Group();
  root.add(bodyGroup,cabin,bayGroup,frameGroup);scene.add(wireframeGroup);
  const wheelGroups=[];
  let wireframeOn=false,xrayOn=false,dirty=true;
  for(const side of [-1,1])for(const axle of ['front','rear']){
    const wheel=built.wheel.clone();
    wheel.scale.x*=side;
    wheel.userData={side,z:axles[axle],track:axles[axle==='front'?'trackFront':'trackRear'],y:(.075+built.wheelRadius)/root.scale.y};
    root.add(wheel);wheelGroups.push(wheel);
  }

  const meshesByPart={};
  function groupFor(id){if(!meshesByPart[id]){meshesByPart[id]=new THREE.Group();meshesByPart[id].userData.componentId=id;bayGroup.add(meshesByPart[id]);}return meshesByPart[id];}
  function roundedBlock(parent,w,h,d,pos,material,r=.045){const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.022});const m=new THREE.Mesh(g,material);m.position.set(pos[0],pos[1],pos[2]-d/2);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  // Simplified underbody massing; forms are selectable but are not factory CAD or service locations.
  const underbodyGroup=new THREE.Group();root.add(underbodyGroup);
  const undertray=mat('#2b3031',.9,.12),underFrame=mat('#555d5e',.76,.26),exhaustMetal=mat('#8a908f',.44,.62),tankMat=mat('#33393a',.82,.08),springMat=mat('#a2aaa8',.42,.55);
  function underPart(id){if(!meshesByPart[id]){meshesByPart[id]=new THREE.Group();meshesByPart[id].userData.componentId=id;underbodyGroup.add(meshesByPart[id]);}return meshesByPart[id];}
  function underMat(id,material){const group=underPart(id);group.userData.materials||={};const key=material.uuid;return group.userData.materials[key]||(group.userData.materials[key]=material.clone());}
  function underTube(parent,points,radius,material){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,36,radius,8,false),material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
  roundedBlock(underbodyGroup,.42,.045,1.5,[-.39,.29,-.02],undertray,.06);roundedBlock(underbodyGroup,.42,.045,1.5,[.39,.29,-.02],undertray,.06);
  const tank=underPart('fuelTank');roundedBlock(tank,.94,.12,.96,[0,.38,.48],underMat('fuelTank',tankMat),.1);
  const transaxle=underPart('transaxle');roundedBlock(transaxle,.6,.28,.62,[0,.34,axleFront+.12],underMat('transaxle',underFrame),.08);
  for(const side of [-1,1])underTube(transaxle,[[side*.2,.31,axleFront],[side*.42,.31,axleFront-.03],[side*.66,.34,axleFront]],.035,underMat('transaxle',exhaustMetal));
  roundedBlock(underbodyGroup,1.06,.09,.13,[0,.34,axleFront+.08],underFrame,.035);
  const exhaust=underPart('exhaust');
  underTube(exhaust,[[0,.30,-1.35],[.1,.27,-1.08],[.14,.26,-.7],[.11,.26,-.25],[.08,.26,.25],[.1,.26,.82],[.13,.26,1.25],[.17,.26,1.72]],.035,underMat('exhaust',exhaustMetal));
  const catalytic=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.28,24),underMat('exhaust',exhaustMetal));catalytic.rotation.x=Math.PI/2;catalytic.position.set(.1,.28,-.97);exhaust.add(catalytic);
  roundedBlock(exhaust,.48,.14,.56,[-.08,.27,1.47],underMat('exhaust',exhaustMetal),.08);underTube(exhaust,[[.16,.26,1.67],[.25,.26,1.9],[.42,.27,2.12]],.035,underMat('exhaust',exhaustMetal));
  roundedBlock(underPart('frontSuspension'),1.06,.09,.13,[0,.34,axleFront+.08],underMat('frontSuspension',underFrame),.035);
  roundedBlock(underPart('rearSuspension'),1.22,.09,.12,[0,.30,axleRear],underMat('rearSuspension',underFrame),.04);
  for(const side of [-1,1]){
    const front=underPart('frontSuspension'),rear=underPart('rearSuspension');
    underTube(rear,[[side*.58,.37,axleRear-.46],[side*.66,.29,axleRear-.22],[side*.66,.29,axleRear]],.045,underMat('rearSuspension',underFrame));
    underTube(front,[[side*.52,.34,axleFront-.12],[side*.62,.31,axleFront],[side*.48,.30,axleFront+.24]],.038,underMat('frontSuspension',underFrame));
    underTube(front,[[side*.46,.26,axleFront-.12],[side*.63,.7,axleFront]],.036,underMat('frontSuspension',underFrame));
    underTube(front,[[side*.62,.31,axleFront],[side*.46,.32,axleFront+.22],[0,.32,axleFront+.29]],.023,underMat('frontSuspension',springMat));
    const shock=new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,.34,12),underMat('rearSuspension',underFrame));shock.position.set(side*.61,.43,axleRear-.08);shock.rotation.z=side*.15;rear.add(shock);
    const coilPoints=[];for(let i=0;i<=40;i++){const t=i/40,a=t*Math.PI*8;coilPoints.push(new THREE.Vector3(side*.58+.055*Math.cos(a),.29+t*.23,axleRear-.15+.055*Math.sin(a)));}
    rear.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPoints),96,.009,6,false),underMat('rearSuspension',springMat)));
  }
  underTube(underPart('rearSuspension'),[[-.64,.34,axleRear-.3],[0,.34,axleRear-.22],[.64,.34,axleRear-.3]],.035,underMat('rearSuspension',underFrame));
  underTube(underPart('rearSuspension'),[[-.54,.40,axleRear-.14],[0,.40,axleRear-.04],[.54,.40,axleRear-.14]],.021,underMat('rearSuspension',springMat));

  // Schematic assemblies use the original case-log anchors. Their surfaces and
  // spacing are illustrative and cannot be used for service or connector locations.
  const components=profile.data.components||{};
  const anchor=(id)=>{const p=components[id]?.pos||[0,0,0];return new THREE.Vector3(p[0],p[2],p[1]);};
  const base=batchFor(bayGroup);
  function batchFor(parent){return window.VehicleBodies.batch(THREE,parent);}
  const bayNose=-built.length/2+.078;
  const rearWall=-.088;
  const bayMiddle=(bayNose+rearWall)/2,bayDepth=rearWall-bayNose;
  base.block(bayBase,[0,.29,bayMiddle],1.13,.11,bayDepth,.026);
  base.block(trim,[0,.55,rearWall],1.35,.64,.095,.038);
  base.block(dark,[0,.52,bayNose],1.34,.53,.13,.036);
  for(let j=-14;j<=14;j++)base.block(alloy,[j*.041,.793,bayNose],.012,.019,.095,.004);
  for(const s of [-1,1]){
    base.block(trim,[s*.636,.516,bayMiddle],.09,.38,bayDepth,.031);
    base.block(alloy,[s*.623,.736,bayMiddle],.085,.044,bayDepth,.019);
    base.oval(dark,[s*.542,.658,axleFront],.17,.188,.37);
    base.add(new THREE.CylinderGeometry(.104,.123,.076,28).translate(s*.537,.846,axleFront),alloy);
    base.add(new THREE.CylinderGeometry(.06,.06,.04,28).translate(s*.537,.904,axleFront),trim);
    for(let j=0;j<3;j++)base.add(new THREE.CylinderGeometry(.014,.014,.03,6)
      .translate(s*.537+.079*Math.cos(2.094*j),.892,axleFront+.079*Math.sin(2.094*j)));
    base.bead(dark,.03,u=>[s*(.465-.04*Math.sin(4*u)),.56+.144*Math.sin(u*3),bayNose+.12+u*(bayDepth-.25)]);
  }
  base.finish();
  // Isolate materials by component so highlighting one item does not tint its neighbours.
  function assembly(id,fn){
    if(!components[id])return;
    const parent=groupFor(id),p=anchor(id);
    const detail=batchFor(parent);
    fn(detail,(x,y,z)=>[p.x+x,p.y+y,p.z+z]);
    detail.finish();
    parent.children.forEach(m=>{m.material=m.material.clone();m.userData.componentId=id;});
  }
  assembly('engine',(e,at)=>{
    const width=profile.id.startsWith('jeep')?.444:.547;
    e.block(bayEngine,at(0,-.07,0),width,.51,.743,.064);
    e.block(trim,at(0,.2,0),width+.03,.128,.631,.048);
    e.block(dark,at(0,.271,0),width*.74,.033,.61,.015);
    for(let i=-3;i<=3;i++)e.block(alloy,at(0,.303,i*.067),width*.509,.025,.028,.009);
    for(const s of [-1,1]){
      const runners=profile.id==='ford-f150-2005'?[-1.5,-.5,.5,1.5]:[-1,0,1];
      for(const i of runners){
        e.bead(alloy,.037,u=>at(s*(width*.29+.184*Math.sin(u*2.02)),.225-u*.36,i*.158),12);
        e.add(new THREE.CylinderGeometry(.015,.015,.017,6).translate(...at(s*width*.422,.278,i*.222)));
      }
      e.bead(dark,.026,u=>at(s*(width*.5+.068),.15+.055*Math.sin(u*3.14),u*.55-.275));
    }
    for(const [dx,r] of [[-.168,.091],[.038,.113],[.197,.063]]){
      e.add(new THREE.CylinderGeometry(r,r,.086,28).rotateX(Math.PI/2).translate(...at(dx,-.064,-.4)),dark);
      e.add(new THREE.CylinderGeometry(r*.58,r*.58,.094,20).rotateX(Math.PI/2).translate(...at(dx,-.064,-.4)),alloy);
    }
    e.add(new THREE.CylinderGeometry(.045,.048,.04,18).translate(...at(.119,.309,.249)),bayBattery);
  });
  assembly('battery',(d,at)=>{
    d.block(dark,at(0,0,0),.304,.288,.367,.027);
    d.block(trim,at(0,.151,0),.322,.065,.384,.023);
    d.block(bayBattery,at(0,.189,.026),.221,.013,.099,.005);
    for(let i=-2;i<=2;i++)d.block(dark,at(0,.198,.027+i*.015),.18,.006,.006);
    for(const s of [-1,1]){
      d.block(s<0?bayTipm:alloy,at(s*.102,.195,-.121),.092,.051,.087,.014);
      d.add(new THREE.CylinderGeometry(.025,.025,.033,10).translate(...at(s*.102,.232,-.121)),bright);
    }
  });
  for(const id of ['tipm','pcmDiode','fanRelay','fuelRelay','abs','transmission','rear','harness']){
    assembly(id,(d,at)=>{
      const size=id==='transmission'?.356:id==='tipm'?.31:.217;
      d.block(id==='transmission'?alloy:trim,at(0,0,0),size,.212,size*1.22,.029);
      d.block(dark,at(0,.116,0),size+.016,.047,size*1.22+.013,.019);
      for(let j=-2;j<=2;j++)d.block(j===1?bayTipm:alloy,at(0,.146,j*size*.16),size*.64,.014,.016,.005);
    });
  }
  assembly('alternator',(d,at)=>{
    d.add(new THREE.CylinderGeometry(.13,.13,.216,28).rotateX(Math.PI/2).translate(...at(0,0,0)),alloy);
    for(let j=0;j<13;j++)d.block(trim,at(.125*Math.cos(j*.483),.125*Math.sin(j*.483),0),.021,.022,.136);
    d.add(new THREE.CylinderGeometry(.069,.069,.079,20).rotateX(Math.PI/2).translate(...at(0,0,-.127)),dark);
  });
  assembly('radiator',(d,at)=>{
    d.block(trim,at(0,0,.076),1.084,.452,.075,.028);
    for(let i=-11;i<=11;i++)d.block(alloy,at(i*.044,0,.027),.011,.391,.015);
  });
  const tankGroup=new THREE.Group();root.add(tankGroup);
  if(profile.id!=='dodge-grand-caravan-2012'){
    // Generic shields and crossmembers show the scale of the floor and the two tracks.
    const floorPan=batchFor(frameGroup),length=axleRear-axleFront;
    for(const s of [-1,1]){
      floorPan.block(trim,[s*.32,.369,(axleRear+axleFront)/2],.538,.063,length-.074,.027);
      for(let j=0;j<5;j++)floorPan.block(underFrame,[s*(.13+.084*j),.326,(axleRear+axleFront)/2],.039,.022,length-.271,.009);
      for(const z of [axleRear,axleFront]){
        floorPan.bead(alloy,.028,u=>[s*(.313+u*.323),.196+.025*u,z+.247*(1-u)],8);
        floorPan.bead(alloy,.028,u=>[s*(.313+u*.323),.196+.025*u,z-.247*(1-u)],8);
      }
    }
    for(let j=1;j<4;j++)floorPan.block(underFrame,[0,.228,axleFront+j*length/4],1.12,.061,.067,.015);
    floorPan.finish();
    const id=components.fuelTank?'fuelTank':'fuelPump';
    if(components[id]){
      const a=anchor(id),g=underPart(id),d=batchFor(g);tankGroup.add(g);
      const shell=id==='fuelTank'?underMat(id,tankMat):tankMat;
      const pan=id==='fuelTank'?d:batchFor(tankGroup);
      pan.block(shell,[a.x,.205,a.z],.68,.144,.585,.057);
      for(const s of [-1,1])pan.block(alloy,[a.x+s*.194,.122,a.z],.039,.018,.563,.007);
      if(id==='fuelPump'){
        pan.finish();
        d.add(new THREE.CylinderGeometry(.087,.087,.037,28).translate(a.x,.116,a.z),underMat(id,trim));
      }
      d.finish();
    }
  }
  // Approximate selectable anchors: visual teaching markers, never connector symbols.

  const anchorMeshes={};
  for(const id of Object.keys(components)){
    const point=anchor(id),g=new THREE.Group();g.position.copy(point);g.userData.componentId=id;root.add(g);anchorMeshes[id]=g;
    const color=components[id].color||'#e78a50';
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.27,transparent:true,opacity:.84}));g.add(dot);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.12,.012,6,22),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.67}));ring.rotation.x=Math.PI/2;g.add(ring);
    const hit=new THREE.Mesh(new THREE.SphereGeometry(.19,8,6),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.userData.componentId=id;g.add(hit);
  }

  // Contact shadows stay on the ground and fade away before the edge of the viewer.
  const floor=new THREE.Group();scene.add(floor);
  const shade=document.createElement('canvas');shade.width=shade.height=128;
  const ink=shade.getContext('2d'),fade=ink.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#000');fade.addColorStop(.54,'rgba(0,0,0,.83)');fade.addColorStop(1,'rgba(0,0,0,0)');
  ink.fillStyle=fade;ink.fillRect(0,0,128,128);
  const shadeMap=new THREE.CanvasTexture(shade);
  function contact(x,z,w,l,opacity){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({map:shadeMap,transparent:true,opacity,depthWrite:false}));
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.074,z);floor.add(mesh);
  }
  contact(0,0,built.width*1.72,built.length*1.37,.93);
  for(const w of wheelGroups)contact(w.userData.side*w.userData.track*root.scale.x,w.userData.z,.69,.81,.97);


  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let selected=ui.getSelected(),pathLine=null,pathDashes=[],sceneMode=ui.getSceneMode(),lastWidth=0,lastHeight=0,animationFrame=0,webglFailed=false;const hiddenComponents=new Set(),reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');

  function setGhostMaterials(visible){bodyGroup.traverse(o=>{if(!o.isMesh)return;if(visible){if(!o.userData.wireOriginalMaterial)o.userData.wireOriginalMaterial=o.material;if(!o.userData.wireGhostMaterial){o.userData.wireGhostMaterial=o.material.clone();o.userData.wireGhostMaterial.transparent=true;o.userData.wireGhostMaterial.opacity=o.material===paint?.32:.21;o.userData.wireGhostMaterial.depthWrite=false;}o.material=o.userData.wireGhostMaterial;}else if(o.userData.wireOriginalMaterial){o.material=o.userData.wireOriginalMaterial;}});}
  function refreshWireframe(){while(wireframeGroup.children.length){const o=wireframeGroup.children[0];wireframeGroup.remove(o);if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();}wireframeGroup.visible=wireframeOn&&sceneMode!=='underhood';setGhostMaterials(wireframeGroup.visible&&sceneMode!=='underside');if(!wireframeGroup.visible)return;const edgeMat=new THREE.LineBasicMaterial({color:'#d3f4f4',transparent:true,opacity:.94,depthTest:true});root.updateMatrixWorld(true);const targets=sceneMode==='underside'?[frameGroup,underbodyGroup,tankGroup]:[bodyGroup,cabin];for(const group of targets)group.traverseVisible(o=>{if(o.isMesh&&o.geometry){o.updateWorldMatrix(true,false);const edges=new THREE.EdgesGeometry(o.geometry,34);const lines=new THREE.LineSegments(edges,edgeMat);lines.matrixAutoUpdate=false;lines.matrix.copy(o.matrixWorld);lines.matrixWorldNeedsUpdate=true;lines.renderOrder=5;wireframeGroup.add(lines);}});}
  function fitDistance(){
    if(sceneMode==='underside')return Math.max(4.29,(built.length+.22)/(.566*camera.aspect)+.23);
    if(sceneMode==='underhood')return Math.max(4.61,4.73/camera.aspect);
    if(sceneMode==='exploded')return Math.max(8.45,9.78/camera.aspect);
    const span=Math.hypot(built.length+.12,built.width);
    const tan=Math.tan(camera.fov*Math.PI/360);
    return Math.max(span/(1.947*tan*camera.aspect)+.44,(built.height+.74)/(1.71*tan)+1.04);
  }
  function applyScene(name){
    dirty=true;sceneMode=name;
    const exploded=name==='exploded',underside=name==='underside',exterior=name==='exterior';
    const underParts=new Set(['fuelTank','transaxle','exhaust','frontSuspension','rearSuspension'].concat(Object.keys(components).filter(id=>components[id].zone==='under')));
    bodyGroup.position.set(0,exploded?.98:0,0);
    cabin.position.set(0,exploded?-.37:0,exploded?.35:0);
    bayGroup.position.set(0,exploded?-.75:0,exploded?-.32:0);
    bayGroup.visible=name==='underhood'||exploded||xrayOn&&exterior;
    bodyGroup.visible=cabin.visible=exterior||exploded;
    frameGroup.visible=underside||xrayOn||exploded;
    inspectionLight.visible=underside;
    frameGroup.position.y=exploded?-.58:0;
    tankGroup.visible=underside;
    underbodyGroup.visible=underside&&profile.id==='dodge-grand-caravan-2012';
    wheelGroups.forEach(w=>{
      const {side,track,z,y}=w.userData;
      w.visible=name!=='underhood';
      w.position.set(side*(track+(exploded?.48:0)),exploded?.06:y,z);
    });
    Object.entries(anchorMeshes).forEach(([id,g])=>{
      const p=anchor(id),bay=['battery','tipm','engine','radiator','alternator','abs','rear'].includes(id)||components[id]?.zone==='bay';
      g.position.set(p.x,p.y+(exploded?(bay?-.75:.98):0),p.z+(exploded&&bay?-.32:0));
      g.userData.inView=underside?underParts.has(id):name==='underhood'?bay:!underParts.has(id);
    });
    floor.visible=exterior;
    controls.minPolarAngle=underside?1.62:.12;
    controls.maxPolarAngle=underside?3.02:name==='underhood'?1.38:1.53;
    camera.fov=exterior?17:36;
    camera.updateProjectionMatrix();
    if(exterior){
      controls.target.set(0,.075+built.height*.47,-.191);
      camera.position.set(-.782,.13,-.662).add(controls.target);
    }else if(underside){
      controls.target.set(0,.265,0);camera.position.set(-1,-4.4,-.1);
    }else if(name==='underhood'){
      controls.target.set(0,.443,-1.085);camera.position.set(-.61,3.94,-3.04);
    }else{
      controls.target.set(0,.78,0);camera.position.set(-5.83,3.26,-3.53);
    }
    camera.position.sub(controls.target).setLength(fitDistance()).add(controls.target);
    controls.update();refreshWireframe();if(xrayOn)setXray(true);
    syncZoomSlider();updatePinPositions();
  }
  function resize(){
    const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h||w===lastWidth&&h===lastHeight)return;
    const before=fitDistance();
    lastWidth=w;lastHeight=h;camera.aspect=w/h;
    camera.position.sub(controls.target).multiplyScalar(fitDistance()/before).add(controls.target);
    controls.update();syncZoomSlider();
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;
    updatePinPositions();
  }
  const pins=document.getElementById('component-pins');
  function updatePinPositions(){
    const show=!pins.hidden;
    for(const [id,m] of Object.entries(anchorMeshes)){
      m.visible=m.userData.inView&&!hiddenComponents.has(id)&&(show||sceneMode!=='exterior'||xrayOn);
      if(!pathDashes.length||id!==selected)m.scale.setScalar(id===selected?.79:.51);
    }
    if(!show||!lastWidth)return;
    camera.updateMatrixWorld();root.updateMatrixWorld();
    const buttons=Array.from(pins.querySelectorAll('.component-pin'));
    const points=buttons.map(b=>{
      const id=b.dataset.id,p=project(id,lastWidth,lastHeight);
      return {b,id,...p,w:b.offsetWidth,h:b.offsetHeight};
    }).filter(({b,id,x,y,z})=>{
      b.style.visibility='hidden';
      return !hiddenComponents.has(id)&&z>-1&&z<1&&x>=0&&x<=lastWidth&&y>=0&&y<=lastHeight;
    });
    // Reserve the selected component first. Overflow remains available in the directory.
    const rows=[[],[]],space=[12,12];
    points.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||a.y-b.y);
    for(const item of points){
      const pref=item.y<lastHeight/2?0:1;
      for(const row of [pref,1-pref])if(space[row]+item.w+7<=lastWidth&&item.h<lastHeight*.37){
        space[row]+=item.w+7;rows[row].push(item);break;
      }
    }
    rows.forEach((row,k)=>{
      let left=8,remaining=space[k]-12;
      for(const {b,id,x,y,w,h} of row.sort((a,b)=>a.x-b.x)){
        const l=Math.max(left,Math.min(lastWidth-remaining,x-w/2)),t=k?lastHeight-h-9:9;
        left=l+w+7;remaining-=w+7;
        b.style.visibility='visible';b.style.left=l+'px';b.style.top=t+'px';b.style.transform='none';
        b.setAttribute('aria-pressed',String(id===selected));
        const dx=x-l-w/2,dy=y-t-(k?0:h);
        b.style.setProperty('--leader-y',k?'0':'100%');
        b.style.setProperty('--leader-length',Math.hypot(dx,dy)+'px');
        b.style.setProperty('--leader-angle',Math.atan2(dy,dx)+'rad');
      }
    });
  }
  function project(id,w,h){
    const marker=anchorMeshes[id];
    const p=(marker?marker.getWorldPosition(new THREE.Vector3()):root.localToWorld(anchor(id))).project(camera);
    return {x:(p.x*.5+.5)*w,y:(-p.y*.5+.5)*h,z:p.z};
  }

  function setSelection(id){dirty=true;selected=id;Object.entries(meshesByPart).forEach(([key,g])=>g.traverse(o=>{if(!o.isMesh||!o.material||!('emissive' in o.material))return;if(!o.userData.baseEmissiveColor)o.userData.baseEmissiveColor=o.material.emissive.clone();const base=o.userData.baseEmissive||0;if(key===id){o.material.emissive.set('#ff9a3c');o.material.emissiveIntensity=.72;}else{o.material.emissive.copy(o.userData.baseEmissiveColor);o.material.emissiveIntensity=base;}}));Object.entries(anchorMeshes).forEach(([key,g])=>{g.scale.setScalar(key===id?1.7:1);});if(ui.getShowPath())setPath(true);updatePinPositions();}
  function addRoute(group,curve,halo,coreColor,radius){
    const haloMesh=new THREE.Mesh(new THREE.TubeGeometry(curve,90,radius+.045,8,false),new THREE.MeshBasicMaterial({color:halo,transparent:true,opacity:.72,depthTest:false,depthWrite:false,toneMapped:false}));haloMesh.renderOrder=18;group.add(haloMesh);
    const casing=new THREE.Mesh(new THREE.TubeGeometry(curve,90,radius+.012,8,false),new THREE.MeshBasicMaterial({color:'#071014',depthTest:false,depthWrite:false,toneMapped:false}));casing.renderOrder=19;group.add(casing);
    const core=new THREE.Mesh(new THREE.TubeGeometry(curve,90,radius*.7,8,false),new THREE.MeshBasicMaterial({color:coreColor,depthTest:false,depthWrite:false,toneMapped:false}));core.renderOrder=20;group.add(core);
    const dashes=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(110)),new THREE.LineDashedMaterial({color:'#ffffff',dashSize:.09,gapSize:.07,depthTest:false,depthWrite:false,toneMapped:false}));dashes.computeLineDistances();dashes.renderOrder=21;group.add(dashes);pathDashes.push(dashes);
  }
  function routeMarker(group,position,color,radius){const marker=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshBasicMaterial({color,depthTest:false,depthWrite:false,toneMapped:false}));marker.position.copy(position);marker.renderOrder=22;group.add(marker);}
  function setPath(show){dirty=true;
    pathDashes=[];
    if(pathLine){scene.remove(pathLine);pathLine.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});pathLine=null;}
    if(!show){if(anchorMeshes[selected])anchorMeshes[selected].scale.setScalar(1.7);return;}
    // Amber supply and blue simplified return are drawn above the shell so they stay readable. The return end is near the battery for teaching only. It is not a ground-stud location.
    const endpoint=id=>anchorMeshes[id]?.position.clone()||anchor(id);
    const dest=endpoint(selected),a=endpoint('battery'),b=endpoint(components.tipm?'tipm':components.pcmDiode?'pcmDiode':'engine');
    [dest,a,b].forEach(v=>v.multiply(root.scale));
    const lift=(v,y)=>new THREE.Vector3(v.x,v.y+y,v.z);
    const group=new THREE.Group();
    const supply=new THREE.CatmullRomCurve3([a,lift(a,.55),b,lift(b,.55),lift(dest,.48),dest]);
    addRoute(group,supply,'#ffb000','#ffe08a',.05);
    routeMarker(group,a,'#ffd36a',.09);routeMarker(group,b,'#ff8a1e',.08);routeMarker(group,dest,'#fff6df',.09);
    if(selected!=='battery'){
      const ground=new THREE.Vector3(a.x-.22,Math.min(a.y,dest.y)-.02,a.z+.2);
      const back=new THREE.CatmullRomCurve3([dest,lift(dest,.22),new THREE.Vector3(dest.x,ground.y+.28,dest.z),ground]);
      addRoute(group,back,'#33c7ff','#e9f8ff',.038);
      routeMarker(group,ground,'#7ad7ff',.07);
    }
    pathLine=group;scene.add(pathLine);
  }
  // Map 100 to the framing for this mode and screen, preserving precision around reset.
  function zoomBounds(){
    const fit=fitDistance();
    return {fit,far:Math.min(controls.maxDistance,fit*1.58),near:Math.max(controls.minDistance,fit*.34)};
  }
  function syncZoomSlider(){
    const input=document.getElementById('zoom-range');
    if(!input)return;
    const {fit,near,far}=zoomBounds(),d=controls.getDistance();
    input.value=String(Math.round(100+(fit-d)*(d>fit?35/(far-fit):45/(fit-near))));
  }
  function resetView(name=sceneMode){applyScene(name);syncZoomSlider();}
  function rotate(direction){const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),direction==='left'?.22:-.22);camera.position.copy(controls.target).add(offset);controls.update();updatePinPositions();}
  function setZoom(value){
    const {fit,near,far}=zoomBounds(),offset=Number(value)-100;
    const wanted=fit-offset*(offset<0?(far-fit)/35:(fit-near)/45);
    camera.position.sub(controls.target).setLength(wanted).add(controls.target);
    controls.update();syncZoomSlider();updatePinPositions();
  }
  function setAutoOrbit(value){const toggle=document.getElementById('orbit-toggle'),note=document.getElementById('motion-note');if(reducedMotion.matches){controls.autoRotate=false;if(toggle){toggle.setAttribute('aria-pressed','false');toggle.disabled=true;toggle.title='Disabled because reduced motion is enabled.';}if(note)note.textContent='Auto orbit disabled: reduced-motion preference is on.';return false;}controls.autoRotate=Boolean(value);if(toggle){toggle.disabled=false;toggle.title='Slowly rotate the model automatically.';}if(note)note.textContent='';return controls.autoRotate;}
  function setComponentVisible(id,visible){dirty=true;if(meshesByPart[id])meshesByPart[id].visible=Boolean(visible);if(anchorMeshes[id])anchorMeshes[id].visible=Boolean(visible);if(visible)hiddenComponents.delete(id);else hiddenComponents.add(id);updatePinPositions();}
  function restoreAll(){[...hiddenComponents].forEach(id=>setComponentVisible(id,true));}
  function setAppearance(value={}){dirty=true;if(value.body){paint.color.set(value.body);palette.body=value.body;}if(value.wheel){wheelFinish.color.set(value.wheel);palette.wheel=value.wheel;}if(value.interior){upholstery.color.set(value.interior);seatInsert.color.set(value.interior).multiplyScalar(1.16);palette.interior=value.interior;}bodyGroup.traverse(o=>{if(o.userData.wireOriginalMaterial===paint&&o.userData.wireGhostMaterial)o.userData.wireGhostMaterial.color.copy(paint.color)});return{body:palette.body,wheel:palette.wheel,interior:palette.interior};}
  function rememberXray(m){if(!m||!('opacity' in m)||m.userData.xrayBaseOpacity!=null)return;m.userData.xrayBaseOpacity=m.opacity;m.userData.xrayBaseTransparent=!!m.transparent;m.userData.xrayBaseDepth=m.depthWrite!==false;}
  function restoreXray(m){if(!m||m.userData.xrayBaseOpacity==null)return;m.opacity=m.userData.xrayBaseOpacity;m.transparent=m.userData.xrayBaseTransparent;m.depthWrite=m.userData.xrayBaseDepth;m.needsUpdate=true;}
  function setXray(value){dirty=true;
    xrayOn=Boolean(value);
    if(sceneMode==='exterior')bayGroup.visible=xrayOn;
    frameGroup.visible=sceneMode==='underside'||sceneMode==='exploded'||xrayOn;
    ([bodyGroup,cabin]).forEach(group=>group.traverse(o=>{
      if(!o.isMesh)return;
      [o.material,o.userData.wireOriginalMaterial,o.userData.wireGhostMaterial].forEach(entry=>{
        const list=Array.isArray(entry)?entry:[entry];
        list.forEach(m=>{
          if(!m||!('opacity' in m))return;
          rememberXray(m);
          const active=entry===o.material||(Array.isArray(o.material)&&o.material.indexOf(m)>=0);
          if(xrayOn&&active){m.transparent=true;m.opacity=.16;m.depthWrite=false;m.needsUpdate=true;}
          else if(!xrayOn)restoreXray(m);
        });
      });
    }));
    return xrayOn;
  }
  function setWireframe(value){dirty=true;wireframeOn=Boolean(value);refreshWireframe();if(xrayOn)setXray(true);return wireframeOn;}
  function onPick(event){if(event.button!==0)return;const rect=canvas.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const candidates=[...Object.values(meshesByPart),...Object.values(anchorMeshes)].filter(o=>o.visible&&o.parent.visible);const hits=raycaster.intersectObjects(candidates,true);const hit=hits.find(h=>{let o=h.object;while(o){if(o.userData&&o.userData.componentId)return true;o=o.parent;}return false;});if(hit){let o=hit.object;while(o&&!(o.userData&&o.userData.componentId))o=o.parent;if(o&&o.userData.componentId)ui.selectPart(o.userData.componentId);}}
  canvas.addEventListener('click',onPick);
  controls.addEventListener('change',()=>{dirty=true;syncZoomSlider()});
  window.addEventListener('resize',resize);
  canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();showFallback();});
  disposeWebGL=()=>{if(webglFailed)return;webglFailed=true;if(animationFrame)cancelAnimationFrame(animationFrame);canvas.removeEventListener('click',onPick);controls.dispose();observePins?.disconnect();renderer.dispose();};
  function updateMotionPreference(){if(reducedMotion.matches)setAutoOrbit(false);else{const toggle=document.getElementById('orbit-toggle'),note=document.getElementById('motion-note');if(toggle){toggle.disabled=false;toggle.title='Slowly rotate the model automatically.';}if(note)note.textContent='';}}
  reducedMotion.addEventListener?reducedMotion.addEventListener('change',updateMotionPreference):reducedMotion.addListener(updateMotionPreference);
  canvas.style.display='block';fallbackCanvas.style.display='none';if(warning)warning.style.display='none';
  applyScene(sceneMode);setSelection(selected);resize();updateMotionPreference();
  observePins=new MutationObserver(()=>{dirty=true;updatePinPositions();});
  observePins.observe(pins,{childList:true,attributes:true,attributeFilter:['hidden','style']});
  function frame(){
    if(webglFailed)return;
    animationFrame=requestAnimationFrame(frame);
    if(document.documentElement.classList.contains('ws-open')||!wrap.clientWidth||!wrap.clientHeight||document.hidden)return;
    const rect=wrap.getBoundingClientRect();
    if(rect.bottom<0||rect.top>window.innerHeight)return;
    resize();
    controls.update();
    if(pathDashes.length&&!reducedMotion.matches){
      const shift=performance.now()*.001;
      pathDashes.forEach((line,i)=>{if(line.material)line.material.dashOffset=-(shift*(i?.22:.42));});
      if(anchorMeshes[selected])anchorMeshes[selected].scale.setScalar(1.2*(1+Math.sin(performance.now()/170)*.07));
      dirty=true;
    }
    if(!dirty)return;
    updatePinPositions();
    renderer.render(scene,camera);dirty=false;
  }
  frame();
  window.vehicleWebGLApi={setScene:applyScene,resetView,rotate,setZoom,setAutoOrbit,setSelection,setPath,setComponentVisible,restoreAll,setWireframe,setXray,setAppearance,project};
})();
