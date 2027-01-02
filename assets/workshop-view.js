/* Interactive workbench. Instantiated on first open for the active profile only. */
(function(root){
  const T=root.THREE;
  function mount(host,model,config,pick){
    const canvas=host.querySelector('canvas'),note=host.querySelector('.ws-callout'),leader=host.querySelector('line');
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
    renderer.localClippingEnabled=true;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.005,120),control=new T.OrbitControls(camera,canvas);
    const V=(...a)=>new T.Vector3(...a);
    control.minDistance=.068;control.maxDistance=52;control.enableDamping=true;control.dampingFactor=.15;
    const {items,art,parts,path,within,world}=model;
    const overlay=new T.Group(),ghost=new T.Group(),lab=new T.Group();
    scene.add(art,overlay,ghost,lab,new T.HemisphereLight('#f4f8ff','#898688',.83));
    for(const [x,y,z,color,power] of [[-3,5,-4,'#fff8ed',1.6],[4,3,2,'#c8e3ff',1.88],[0,-4,1,'#fff2e1',.91]]){
      const lamp=new T.DirectionalLight(color,power);lamp.position.set(x,y,z);scene.add(lamp);
    }
    const env=document.createElement('canvas');env.width=512;env.height=256;
    const ctx=env.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,256);
    ['#ecf2fc','#5c6b78','#161d26','#929a9e','#25282c'].forEach((s,i)=>grad.addColorStop(i/4,s));
    ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);ctx.fillStyle='#fff';
    for(const r of [[36,10,186,58],[291,20,173,77],[19,97,193,11],[292,142,139,5]])ctx.fillRect(...r);
    const map=new T.CanvasTexture(env);map.mapping=T.EquirectangularReflectionMapping;map.encoding=T.sRGBEncoding;scene.environment=map;
    const layer=new T.Group();scene.add(layer);
    const grid=new T.GridHelper(12,36,0x678288,0x425458);
    grid.material.transparent=true;grid.material.opacity=.19;grid.position.y=-1.52;layer.add(grid);
    const clip=new T.Plane(V(1,0,0),0),ray=new T.Raycaster();
    const vectors={exploded:[-.97,.195,-.49],joint:[.39,.19,1],quarter:[-.83,.48,-.63],rearQuarter:[.82,.46,.63],cycle:[.08,.09,1],front:[0,.06,-1],rear:[0,.06,1],driver:[-1,.07,0],passenger:[1,.07,0],top:[0,1,-.001],bottom:[0,-1,-.001],
      engine:[-.27,1,-.46],interior:[-.81,.42,.67],dashboard:[0,.26,1],gearbox:config.cross?[-.43,.38,-1]:[-.98,.15,-.45],frontAxle:[-.81,.35,-.68],rearAxle:[-.78,.34,.74],power:[.22,.94,-.31]};
    let width=0,height=0,frame=0,dirty=true,visible=true,last=0,lastScaleChange=0,slow=0,scale=1,ratio=1;
    const state={selected:'power',scope:'vehicle',isolated:null,hidden:new Set(),fasteners:true,level:5,amounts:{},fraction:.68,
      xray:false,wire:false,opacity:1,cut:'off',depth:0,ghost:false,trails:true,labels:true,measure:false,quality:'auto',mode:'parts',circuit:null,fault:'normal',speed:1,play:false,phase:0};
    const original=new Map(parts.map(m=>[m.material,{
      color:m.material.color?.clone(),metalness:m.material.metalness,roughness:m.material.roughness
    }]));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let hover='',anchor=null,tween=null,focusTween=null,paths=[],dots=[],baseScale=0;
    const disposables=new Set(),direction=()=>camera.position.clone().sub(control.target).normalize();
    const invalidate=()=>{dirty=true;schedule();};
    control.addEventListener('change',invalidate);
    control.addEventListener('start',()=>{focusTween=null;});
    function allocate(){
      const dpr=window.devicePixelRatio||1;
      const value={low:.75,medium:1,high:Math.min(1.55,dpr),ultra:Math.min(2,Math.max(1.45,dpr)),auto:Math.min(1.5,dpr)*scale}[state.quality];
      if(value!==ratio){ratio=value;renderer.setPixelRatio(ratio);invalidate();}
    }
    function resize(){
      const w=host.clientWidth,h=host.clientHeight;
      if(!w||!h||w===width&&h===height)return;
      width=w;height=h;camera.aspect=w/h;camera.updateProjectionMatrix();
      allocate();renderer.setSize(w,h,false);invalidate();
      if(visible)fit(null,focusTween?focusTween.goal.clone().sub(focusTween.target):direction(),false);
    }
    function allowed(id){
      if(state.mode==='parts'){
        if(state.only&&!state.only.has(id))return false;
        if(state.verification&&state.verification.grade!=='all'&&state.verification.lookup(id)!==state.verification.grade)return false;
      }
      if(state.bay&&!state.isolated){
        const p=path(id);
        if(!['engine','starter','transmission','radiator','hoses','frontAxle','electrical','cv-left','cv-right'].some(k=>p.includes(k)))return false;
      }
      return !(state.underside&&!state.isolated&&['body','cabin'].includes(path(id)[1]))&&(!state.isolated||model.inView(id,state.isolated))&&(!(items.get(id).fastener||items.get(id).hardware)||state.fasteners)&&!path(id).some(k=>state.hidden.has(k));
    }
    function bounds(id,all=false){
      const a=new T.Box3();
      if(state.mode==='motion')return a.setFromObject(lab);
      for(const m of parts){
        if(!m.userData.proceduralSelector&&(all||m.visible)&&(!id||within(m.userData.owner,id))){
          if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
          a.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
        }
      }
      if(a.isEmpty())a.setFromCenterAndSize(V(0,.5,0),V(1,1,1));
      return a;
    }
    function center(id){return bounds(id,true).getCenter(V());}
    function fit(id=null,dir=direction(),smooth=true){
      if(dir.length()<.1)dir=V(...vectors.quarter);
      dir.normalize();
      const box=bounds(id),target=box.getCenter(V()),ext=box.getSize(V()).multiplyScalar(.5);
      const right=V().crossVectors(V(0,1,0),dir).normalize(),up=V().crossVectors(dir,right);
      const tan=Math.tan(camera.fov*Math.PI/360);
      let distance=.09;
      for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
        const v=V(ext.x*x,ext.y*y,ext.z*z);
        distance=Math.max(distance,v.dot(dir)+Math.max(Math.abs(v.dot(right))/(camera.aspect*.88),Math.abs(v.dot(up))/.83)/tan);
      }
      const goal=target.clone().addScaledVector(dir,Math.min(50,distance));
      if(reduced.matches||!smooth){focusTween=null;control.target.copy(target);camera.position.copy(goal);control.update();}
      else focusTween={time:performance.now(),target,goal,start:camera.position.clone(),from:control.target.clone()};
      invalidate();
    }
    // Prefer the centre of the physical mesh, even for a child displaced by a parent.
    const anchorAt=id=>items.get(id).children.length?items.get(id).group.getWorldPosition(V()):center(id);
    function clear(group){
      const geos=new Set(),mats=new Set();
      group.traverse(o=>{if(o.geometry&&!o.userData.shared)geos.add(o.geometry);if(o.material)mats.add(o.material);});
      group.clear();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
    }
    function stroke(points,color,opacity,always=false){
      const mat=new T.LineBasicMaterial({color,transparent:true,opacity,depthTest:!always,depthWrite:false,toneMapped:false});
      const geo=new T.BufferGeometry().setFromPoints(points),l=new T.Line(geo,mat);l.renderOrder=5;overlay.add(l);
    }
    function rebuild(){
      clear(overlay);clear(ghost);paths=[];dots=[];
      host.querySelector('.ws-distance').textContent='';
      if(state.mode==='motion')return;
      // Isolated studies use the assembly's own origin for trails and ghosts.
      const offset=id=>items.get(id).group.getWorldPosition(V()).sub(world.get(id));
      const shift=state.isolated?offset(state.isolated):V();
      if(state.trails&&state.fraction>0&&state.mode!=='electric'){
        const shown=path(state.selected);
        for(const n of items.values()){
          if(!n.parent||!allowed(n.id))continue;
          if(!shown.includes(n.id)&&n.parent!==state.selected&&n.depth!==1)continue;
          const target=anchorAt(n.id),diff=offset(n.id).sub(shift);
          if(diff.length()>.025)stroke([target.clone().sub(diff),target],n.id===state.selected?'#ffab50':'#85bfc5',.67,true);
        }
      }
      if(state.ghost&&state.fraction>0){
        const material=new T.MeshBasicMaterial({color:'#97c7d0',transparent:true,opacity:.064,depthWrite:false});
        for(const mesh of parts)if(mesh.visible){
          const id=mesh.userData.owner,d=offset(id).sub(shift);
          if(d.length()<.01)continue;
          const obj=new T.Mesh(mesh.geometry,material);obj.matrixAutoUpdate=false;obj.matrix.copy(mesh.matrixWorld);
          obj.matrix.elements[12]-=d.x;obj.matrix.elements[13]-=d.y;obj.matrix.elements[14]-=d.z;
          obj.userData.shared=true;ghost.add(obj);
        }
      }
      if(state.mode==='flow'||state.mode==='electric'&&state.circuit){
        const flow=state.mode==='flow',trace=flow?null:root.WorkshopEngineering.trace(state.circuit.nodes,state.fault,state.disconnected);
        const ids=flow?state.flow.nodes:trace.nodes;
        for(let j=1;j<ids.length;j++){
          const a=center(ids[j-1]),b=center(ids[j]),end=j>=ids.length-2;
          const peak=a.clone().lerp(b,.5).add(V(0,end?-.21:.29,0));
          const curve=new T.QuadraticBezierCurve3(a,peak,b);
          const color=flow?({coolant:j===4?'#45d2ff':'#ff6338',fuelFlow:'#ffbc45',air:'#80ebfa',gas:'#ff8945',drive:'#c4f257'}[state.flow.id]):j===trace.affected?'#ff6d5a':state.disconnected?'#a8b3b8':end?'#49caff':'#ffb43b';
          const open=!flow&&trace.cut===j;
          if(open){
            const line=curve.getPoints(20);stroke(line.slice(0,9),color,1,true);stroke(line.slice(12),color,1,true);
          }else{
            const track=new T.Mesh(new T.TubeGeometry(curve,24,.012,6,false),new T.MeshBasicMaterial({color,depthTest:false,transparent:true,opacity:.89,toneMapped:false}));
            track.renderOrder=8;overlay.add(track);
            const arrow=new T.Mesh(new T.ConeGeometry(.039,.104,10),track.material);
            arrow.position.copy(curve.getPoint(.64));
            arrow.quaternion.setFromUnitVectors(V(0,1,0),curve.getTangent(.64));
            arrow.renderOrder=9;overlay.add(arrow);
          }
          if(flow||trace.active){
            const dot=new T.Mesh(new T.SphereGeometry(.027,10,8),new T.MeshBasicMaterial({color:'#fff9d4',depthTest:false,transparent:true}));
            dot.renderOrder=10;overlay.add(dot);paths.push(curve);dots.push(dot);
          }
        }
      }
      if(state.measure&&anchor){
        const p=center(anchor),q=center(state.selected);
        stroke([p,q],'#c6f460',1,true);
        host.querySelector('.ws-distance').textContent='Model centres ≈ '+(state.imperial?(p.distanceTo(q)/root.VehicleBodies.STAGE/.0254).toFixed(1)+' in':Math.round(1000*p.distanceTo(q)/root.VehicleBodies.STAGE)+' mm')+' · illustrative';
      }else host.querySelector('.ws-distance').textContent='';
    }
    function style(){
      const chosen=state.selected,circuit=state.mode==='electric'?state.circuit:state.mode==='flow'?state.flow:null;
      const measure=state.cut==='off'?0:'xyz'.indexOf(state.cut);
      clip.normal.set(0,0,0).setComponent(measure,1);clip.constant=-state.depth;
      const active=state.mode==='parts'?state.verification:null;
      renderer.toneMappingExposure=active?.overlay?.34:.83;
      const mates=state.mode==='parts'&&state.isolated!==chosen?items.get(chosen).mates||[]:[];
      const near=chosen!=='vehicle'&&items.get(chosen).depth>1;
      for(const m of parts){
        const id=m.userData.owner,mat=m.material,orig=m.userData.finish;
        m.visible=allowed(id)&&!m.userData.proceduralSelector;
        const inPath=circuit?.nodes.includes(id)||state.mode==='electric'&&id==='negative';
        const selected=state.isolated!==chosen&&(chosen===id||near&&within(id,chosen))||state.multi?.has(id);
        const mating=mates.includes(id);
        const finish=original.get(mat);
        const tint=active?.overlay&&active.colors[active.lookup(id)];
        if(finish?.color){
          if(tint)mat.color.set(tint);else mat.color.copy(finish.color);
          if(finish.metalness!=null){
            mat.metalness=tint?.08:finish.metalness;
            mat.roughness=tint?.56:finish.roughness;
          }
        }
        const dim=state.xray&&['body','cabin'].includes(path(id)[1])&&!selected;
        const housing=state.housingClear&&m.userData.housing;
        const amount=circuit&&!inPath?.072:dim?.14:housing?.22:state.opacity;
        mat.transparent=orig.transparent||amount<.996;mat.opacity=orig.opacity*amount;mat.depthWrite=orig.depth&&amount>.5;
        mat.wireframe=state.wire;
        if(!!mat.clippingPlanes!==(state.cut!=='off')){
          mat.clippingPlanes=state.cut==='off'?null:[clip];mat.needsUpdate=true;
        }
        if(mat.emissive){
          mat.emissive.set(tint||(mating?'#28cbd8':inPath?'#ff9227':id===hover?'#acd8e1':'#ff8519'));
          mat.emissiveIntensity=tint?(id===hover?.6:.08):id===hover?.36:mating?.38:selected?(items.get(chosen).children.length?.085:.43):inPath?.22:0;
        }
      }
      art.visible=state.mode!=='motion';lab.visible=!art.visible;
      layer.visible=art.visible&&!state.isolated;
      invalidate();
    }
    // Open differential in the carrier frame. Ratios below describe the
    // displayed tooth samples (14:10), never the final drive of the truck.
    function differential(){
      if(config.make!=='mazda')return;
      const a=state.mode==='differential'?state.phase*Math.PI/180:0;
      const slip=a*(state.bias||0);
      items.get('carrier').group.rotation.x=a;
      for(const s of [-1,1]){
        const suffix=s<0?'left':'right';
        items.get('side-gear-'+suffix).group.rotation.x=s*slip;
        items.get('spider-'+(s<0?'lower':'upper')).group.rotation.y=-s*slip*14/10;
        items.get('carrier-bearing-'+suffix).group.rotation.x=-a;
      }
      art.updateMatrixWorld(true);
    }
    function update(){
      differential();
      model.spread(state.fraction,state.level,state.scope,state.amounts);
      style();rebuild();
    }
    function animateSpread(amount,instant=false,refit=true){
      const end=Math.min(1,Math.max(0,amount));
      tween=null;
      if(instant||reduced.matches){
        state.fraction=end;update();if(refit)fit(null,direction(),!instant);
      }else{
        tween={start:state.fraction,end,time:performance.now(),refit};
        clear(overlay);clear(ghost);dots=[];paths=[];
      }
      invalidate();
    }
    function isolate(id=null,dir=direction()){
      state.isolated=id;
      if(id==='selector'&&state.quality==='auto'){scale=1;allocate();}
      update();fit(null,dir);
    }
    function preset(key){
      const obj={engine:'engine',interior:'cabin',dashboard:'cluster',gearbox:'transmission',frontAxle:'frontAxle',rearAxle:'rearAxle',power:'electrical'}[key];
      if(obj){state.selected=obj;state.hidden.clear();}
      state.underside=key==='bottom';state.bay=key==='engine';
      if(state.underside)state.selected='chassis';
      isolate(state.bay?null:obj||null,V(...vectors[key]));
    }
    function hit(e){
      const box=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-box.x)/box.width-1,y:1-2*(e.clientY-box.y)/box.height},camera);
      return ray.intersectObjects(parts.filter(m=>m.visible&&!(state.housingClear&&m.userData.housing)),false).find(i=>{
        if(state.cut!=='off'&&clip.distanceToPoint(i.point)<0)return false;
        return !state.xray||!['body','cabin'].includes(path(i.object.userData.owner)[1])||state.isolated;
      })?.object?.userData.owner;
    }
    let down=null,hoverTime=0;
    canvas.onpointerdown=e=>{down=[e.clientX,e.clientY];};
    canvas.onpointerup=e=>{
      if(down&&state.mode!=='motion'&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5){
        const id=hit(e);if(id)pick(id,e.shiftKey||e.ctrlKey);
      }
      down=null;
    };
    canvas.onpointermove=e=>{
      if(e.buttons||state.mode==='motion'||performance.now()-hoverTime<80)return;
      hoverTime=performance.now();
      const id=hit(e)||'';
      if(hover!==id){hover=id;canvas.style.cursor=id?'pointer':'grab';style();}
    };
    canvas.onpointerleave=()=>{hover='';style();};
    const ruler=host.querySelector('.ws-wheelbase');
    function projectSpan(){
      ruler.style.display='none';
      if(!state.wheelbase||state.mode!=='parts'||state.fraction||state.cut!=='off'||state.isolated)return;
      if(state.wheelbase==='height'){
        if(!allowed('body'))return;
        const {peak,renderedHeight}=model.dimensions;
        const ends=[peak.clone(),peak.clone().setY(root.VehicleBodies.GROUND)].map(v=>v.project(camera));
        if(ends.some(p=>Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>1))return;
        const [[x,y],[a,b]]=ends.map(p=>[(p.x+1)*width/2,(1-p.y)*height/2]);
        if(Math.abs(b-y)<55)return;
        const left=(x+a)/2>width/2,guide=left?25:width-25;
        ruler.children[0].setAttribute('d','M'+x+' '+y+'H'+guide+'V'+b+'H'+a);
        for(const [i,point] of [[x,y],[a,b]].entries()){
          ruler.children[i+1].setAttribute('cx',point[0]);ruler.children[i+1].setAttribute('cy',point[1]);
        }
        const mm=renderedHeight*1000/root.VehicleBodies.STAGE;
        ruler.querySelector('text').textContent='MODEL · '+(state.imperial?(mm/25.4).toFixed(2)+' in':mm.toFixed(1)+' mm');
        const rotate=Math.abs(y-b)>165;
        const tx=rotate?guide:left?84:width-84;
        ruler.lastElementChild.setAttribute('transform','translate('+tx+' '+((y+b)/2)+')'+(rotate?' rotate(-90)':''));
        ruler.style.display='';return;
      }
      const side=camera.position.x<0?'left':'right';
      const points=[];
      for(const end of ['front','rear']){
        const id=end+'-'+side+'-wheel';
        if(!allowed(id))return;
        const point=items.get(id).group.getWorldPosition(V()).project(camera);
        if(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))>1)return;
        points.push([(point.x+1)*width/2,(1-point.y)*height/2]);
      }
      const [[x,y],[a,b]]=points;
      if(Math.abs(x-a)<82)return;
      const line=Math.min(height-25,Math.max(y,b)+Math.min(110,height*.22));
      if(line<Math.max(y,b)+14)return;
      ruler.style.display='';
      ruler.children[0].setAttribute('d','M'+x+' '+y+'V'+(line+7)+'M'+a+' '+b+'V'+(line+7)+'M'+x+' '+line+'H'+a);
      points.forEach(([u,v],i)=>{
        ruler.children[i+1].setAttribute('cx',u);ruler.children[i+1].setAttribute('cy',v);
      });
      ruler.lastElementChild.setAttribute('transform','translate('+((x+a)/2)+' '+line+')');
      const mm=(world.get('rearAxle').z-world.get('frontAxle').z)*1000/root.VehicleBodies.STAGE;
      ruler.querySelector('text').textContent='MODEL · '+(state.imperial?(mm/25.4).toFixed(4)+' in':mm.toFixed(2)+' mm');
    }
    function label(){
      projectSpan();
      const id=state.selected;
      const show=!(id==='selector'&&state.isolated==='selector'&&model.selectorAsset?.loaded)&&state.labels&&allowed(id)&&state.mode!=='motion'&&id!=='vehicle';
      note.hidden=true;leader.style.display='none';if(!show)return;
      const target=center(id);
      if(state.cut!=='off'&&clip.distanceToPoint(target)<-.03)return;
      const p=target.clone().project(camera);
      if(Math.abs(p.x)>.995||Math.abs(p.y)>.99||Math.abs(p.z)>1)return;
      const endX=(p.x+1)*width/2,endY=(1-p.y)*height/2;
      const pointer={x:p.x,y:p.y};
      ray.setFromCamera(pointer,camera);
      const occluded=!focusTween&&!state.play&&!state.xray&&!state.wire&&!tween&&state.mode!=='electric'&&state.mode!=='flow'&&ray.intersectObjects(parts.filter(o=>o.visible&&o.material.opacity>.5&&!within(o.userData.owner,id)&&!['body','cabin'].includes(id)),false)
        .some(o=>o.distance<camera.position.distanceTo(target)-.005&&(state.cut==='off'||clip.distanceToPoint(o.point)>0));
      note.textContent=(occluded?'Behind • ':'')+items.get(id).name;
      note.hidden=false;
      const x=Math.min(width-note.offsetWidth-9,Math.max(9,endX-note.offsetWidth/2+(p.x>0?-56:56)));
      const y=p.y>0?Math.max(36,host.querySelector('.ws-viewmark').offsetHeight+21,x+note.offsetWidth>width-86?83:0):height-note.offsetHeight-14;
      note.style.left=x+'px';note.style.top=y+'px';
      leader.style.display='';leader.setAttribute('stroke-dasharray',occluded?'4 4':'none');
      for(const [k,v] of Object.entries({x1:x+note.offsetWidth/2,y1:y+(p.y>0?note.offsetHeight:0),x2:endX,y2:endY}))leader.setAttribute(k,v);
    }

    // Single-cylinder teaching rig. Slider-crank geometry is constrained to
    // a constant rod length. Two complete crank revolutions per cam turn.
    const piston=new T.Group(),rotor=new T.Group(),rod=new T.Group(),cam=new T.Group(),valves=[],flow=new T.Group();
    const metal=(color,m=.55)=>new T.MeshStandardMaterial({color,metalness:m,roughness:.32});
    const aluminum=metal('#aebbc2'),rim=metal('#414c54'),brass=metal('#f0ab54'),inlet=metal('#62cbd3'),outlet=metal('#eb7134');
    function rig(parent,geometry,mat,x=0,y=0,z=0){
      const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
    }
    function cylinder(parent,r,h,mat,x=0,y=0,z=0){return rig(parent,new T.CylinderGeometry(r,r,h,36),mat,x,y,z);}
    lab.add(piston,rotor,rod,cam,flow);
    for(const x of [-.373,.373])rig(lab,new T.BoxGeometry(.081,1.252,.44),rim,x,1.019,-.122);
    rig(lab,new T.BoxGeometry(.963,.127,.475),aluminum,0,1.704,-.122);
    cylinder(piston,.309,.282,aluminum);
    for(const y of [.077,.038,-.078])cylinder(piston,.313,.017,rim,0,y);
    const radius=.319,rodLength=1.021;
    rig(rod,new T.BoxGeometry(.106,rodLength,.083),aluminum);
    for(const s of [-1,1])cylinder(rod,.096,.119,brass,0,s*rodLength/2).rotation.x=Math.PI/2;
    cylinder(rotor,.135,.405,aluminum).rotation.x=Math.PI/2;
    rig(rotor,new T.BoxGeometry(.196,.671,.113),rim,0,0,.108);
    cylinder(rotor,.096,.205,brass,0,radius,.183).rotation.x=Math.PI/2;
    cylinder(rotor,.196,.161,rim,0,-radius,.09).rotation.x=Math.PI/2;
    // Illustrative flat followers. The circular nose meets the base circle's
    // lower tangent at +/-45 cam degrees. Both geometry and lift use that offset.
    const baseRadius=.162,eccentric=.144,nose=baseRadius-eccentric*Math.SQRT1_2;
    const springs=[],charge=new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false});
    const gas=cylinder(lab,.305,1,charge);
    cam.position.y=1.623+.306+.021+baseRadius;
    cylinder(cam,.081,.967,rim).rotation.z=PIhalf();
    function PIhalf(){return Math.PI/2;}
    for(const s of [-1,1]){
      const mat=s<0?inlet:outlet;
      const valve=new T.Group();valve.position.x=.192*s;lab.add(valve);valves.push(valve);
      cylinder(valve,.028,.318,aluminum,0,.151);cylinder(valve,.097,.03,mat);
      cylinder(valve,.113,.042,brass,0,.306);
      const wire=[];
      for(let j=0;j<=96;j++){
        const t=j/96,a=t*10*Math.PI;wire.push(V(.069*Math.cos(a),t*.134,.069*Math.sin(a)));
      }
      springs.push(rig(lab,new T.TubeGeometry(new T.CatmullRomCurve3(wire),96,.008,6,false),rim,.192*s,1.772,0));
      const phi=s<0?Math.PI/4:Math.PI*7/4;
      cylinder(cam,baseRadius,.111,mat,.192*s).rotation.z=PIhalf();
      cylinder(cam,nose,.111,mat,.192*s,-eccentric*Math.cos(phi),eccentric*Math.sin(phi)).rotation.z=PIhalf();
      valve.userData.phase=phi;
    }
    for(let i=0;i<3;i++){
      const arrow=new T.ArrowHelper(V(0,-1,0),V(),.153,0x67dae8,.067,.056);flow.add(arrow);
    }
    let lastAngle=-1;
    function cycle(){
      const a=state.phase*Math.PI/180,x=-radius*Math.sin(a),y=radius*Math.cos(a);
      const rise=Math.sqrt(rodLength*rodLength-x*x);
      rotor.rotation.z=a;piston.position.y=y+rise;
      rod.position.set(x/2,y+rise/2,.286);rod.rotation.z=Math.atan2(x,rise);
      cam.rotation.x=a/2;
      const idx=Math.floor(state.phase/180)%4,f=state.phase%180/180;
      valves.forEach((v,i)=>{
        const lift=Math.max(0,nose+eccentric*Math.cos(cam.rotation.x-v.userData.phase)-baseRadius);
        v.position.y=1.623-lift;
        springs[i].scale.y=1-lift/.134;
      });
      const crown=piston.position.y+.141;
      gas.position.y=(1.606+crown)/2;gas.scale.y=1.606-crown;
      charge.color.set([0x4ddcf2,0x63a8ff,0xff9b32,0xeb6231][idx]);
      charge.opacity=[.23,.23+.33*f,.72-.45*f,.26][idx];
      flow.visible=idx===0||idx===3;
      flow.children.forEach((arrow,j)=>{
        arrow.position.set((idx===0?-1:1)*(.075+.102*j),1.56-.166*(idx===0?f:1-f),.309);
        arrow.setDirection(V(0,idx===0?-1:1,0));arrow.setColor(idx===0?0x67dae8:0xff953c);
      });
      const degree=Math.floor(state.phase);
      if(degree!==lastAngle){lastAngle=degree;host.dispatchEvent(new CustomEvent('stroke',{detail:degree}));}
    }
    function advance(deg){
      state.phase=(state.phase+deg+720)%720;
      if(state.mode==='motion')cycle();
      if(state.mode==='differential')differential();
      for(let j=0;j<paths.length;j++)dots[j].position.copy(paths[j].getPoint(state.phase/720));
      invalidate();
    }
    const stats={frames:0,totalMs:0};
    function tick(now){
      frame=0;if(!visible||document.hidden)return;
      const dt=last?Math.min(200,now-last):16;last=now;
      if(state.play)advance(dt*.236*state.speed*(state.mode==='electric'?state.currentRatio:1));
      if(state.parkDemo&&root.SorentoShifter){
        state.parkT=Math.min(1,(state.parkT||0)+(reduced.matches?1:dt/2000));
        root.SorentoShifter.pose(model,state.parkT,!!state.brake);
        dirty=true;
        if(state.parkT>=1){
          state.parkDemo=false;
          host.dispatchEvent(new Event('parkend'));
        }
      }
      if(tween){
        const t=Math.min(1,Math.max(0,(now-tween.time)/(state.scope==="selector"?1250:585)));
        state.fraction=tween.start+(tween.end-tween.start)*t*t*(3-2*t);
        model.spread(state.fraction,state.level,state.scope,state.amounts);
        host.dispatchEvent(new CustomEvent('spread',{detail:state.fraction}));
        if(t>=1){if(state.scope==='selector'&&state.quality==='auto'){scale=1;allocate();lastScaleChange=now;}const reframe=tween.refit;tween=null;update();if(reframe)fit();host.dispatchEvent(new Event('spreadend'));}
        invalidate();
      }
      if(focusTween){
        const f=focusTween,t=Math.min(1,Math.max(0,(now-f.time)/375)),a=t*t*(3-2*t);
        camera.position.lerpVectors(f.start,f.goal,a);control.target.lerpVectors(f.from,f.target,a);
        if(t>=1)focusTween=null;invalidate();
      }
      const moved=control.update();
      if(dirty||moved){
        if(state.isolated!=='selector'&&state.quality==='auto'&&now-lastScaleChange>1100&&(moved||state.play||tween)){
          slow=dt>40?slow+1:Math.max(0,slow-1);
          if(slow>5&&scale>.67||slow===0&&dt<19&&scale<1){
            scale=slow?Math.max(.67,scale-.17):Math.min(1,scale+.08);
            lastScaleChange=now;slow=0;allocate();
          }
        }
        renderer.render(scene,camera);label();stats.frames++;stats.totalMs+=dt;dirty=false;
      }
      if(tween||state.play||focusTween||moved||state.parkDemo)schedule();
    }
    function schedule(){if(visible&&!frame)frame=requestAnimationFrame(tick);}
    const observer=new ResizeObserver(()=>{resize();schedule();});observer.observe(host);
    control.addEventListener('change',schedule);
    const wake=()=>{invalidate();schedule();};
    document.addEventListener('visibilitychange',wake);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.classList.add('ws-lost');});
    canvas.addEventListener('webglcontextrestored',()=>{host.classList.remove('ws-lost');wake();});
    function show(){visible=true;last=0;resize();update();schedule();}
    function pause(){visible=false;state.play=false;cancelAnimationFrame(frame);frame=0;}
    function dispose(){
      pause();control.dispose();observer.disconnect();document.removeEventListener('visibilitychange',wake);
      scene.traverse(o=>{if(o.material?.map)disposables.add(o.material.map);});
      clear(scene);disposables.forEach(o=>o.dispose());map.dispose();renderer.dispose();
    }
    camera.position.set(-5,3,-4);cycle();show();
    function pose(){
      return {eye:camera.position.toArray(),target:control.target.toArray()};
    }
    function restorePose(p){
      if(![p?.eye,p?.target].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)))return;
      focusTween=null;camera.position.fromArray(p.eye);control.target.fromArray(p.target);control.update();invalidate();
    }
    return {pose,restorePose,state,canShow:allowed,show,pause,dispose,stats,refresh(){update();schedule();},preset(key){preset(key);schedule();},
      fit(id,instant=false){fit(id,direction(),!instant);schedule();},angle(key){fit(null,V(...vectors[key]));schedule();},
      isolate(id){isolate(id);schedule();},spread(...args){animateSpread(...args);schedule();},
      step(d){advance(d);schedule();},measure(id){anchor=id;state.measure=!!id;rebuild();wake();},
      quality(q){state.quality=q;allocate();wake();},get info(){return renderer.info;},wake,
      adopt(meshes){
        for(const m of meshes){
          if(!m.userData.finish)m.userData.finish={opacity:m.material.opacity??1,transparent:!!m.material.transparent,depth:m.material.depthWrite!==false};
          original.set(m.material,{color:m.material.color?.clone(),metalness:m.material.metalness,roughness:m.material.roughness});
        }
        update();schedule();
      }};
  }
  root.WorkshopView={mount};
})(window);
