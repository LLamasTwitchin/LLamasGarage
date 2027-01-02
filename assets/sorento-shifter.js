/* Loads the original illustrative Sorento shifter GLB onto existing component IDs. */
(function(root){
  const IDS=['selector','selectorBase','selector-bolt-1','selector-bolt-2','selector-bolt-3','selector-bolt-4',
    'selectorRod','selectorKnob','selectorGate','selectorShaft','selectorLink','selectorClip','cableClamp',
    'shiftLock','lockHolder','lockCam','parkSwitch','sportSwitch','shiftConnector','returnSpring','selectorBushing'];
  function ownerOf(obj){
    for(let n=obj;n;n=n.parent){
      if(n.userData?.component)return n.userData.component;
      const name=String(n.name||'');
      if(IDS.includes(name))return name;
      const head=name.split(':')[0];
      if(IDS.includes(head))return head;
    }
    return null;
  }
  function hideProcedural(model){
    for(const mesh of model.parts){
      if(IDS.includes(mesh.userData.owner)||mesh.userData.owner==='selector'){
        mesh.userData.proceduralSelector=true;
        mesh.visible=false;
      }
    }
  }
  function adopt(T,model,rootObj){
    const added=[];
    rootObj.updateMatrixWorld(true);
    rootObj.traverse(obj=>{
      if(!obj.isMesh)return;
      const id=ownerOf(obj);
      const item=id&&model.items.get(id);
      if(!item)return;
      const mesh=obj.clone();
      mesh.geometry=obj.geometry;
      mesh.material=obj.material.clone();
      mesh.userData.owner=id;
      mesh.userData.glbSelector=true;
      mesh.userData.housing=id==='selector'||id==='selectorGate';
      mesh.castShadow=false;mesh.receiveShadow=false;
      mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.scale.set(1,1,1);
      mesh.updateMatrix();
      // Keep the authored local offset from the component empty.
      const local=new T.Matrix4().copy(item.group.matrixWorld).invert().multiply(obj.matrixWorld);
      local.decompose(mesh.position,mesh.quaternion,mesh.scale);
      mesh.material.side=T.DoubleSide;
      if(mesh.material.emissive==null)mesh.material.emissive=new T.Color('#000000');
      mesh.userData.finish={opacity:mesh.material.opacity??1,transparent:!!mesh.material.transparent,depth:mesh.material.depthWrite!==false};
      item.group.add(mesh);
      model.parts.push(mesh);
      added.push(mesh);
    });
    return added;
  }
  function apply(T,model,url='./assets/models/sorento-shifter.glb'){
    if(!T.GLTFLoader||!model.items.has('selector'))return Promise.resolve(false);
    return new Promise(resolve=>{
      new T.GLTFLoader().load(url,gltf=>{
        hideProcedural(model);
        const added=adopt(T,model,gltf.scene);
        model.selectorAsset={loaded:added.length>0,count:added.length,accuracy:'Illustrative geometry — not dimensionally verified.'};
        resolve(added.length>0);
      },undefined,()=>resolve(false));
    });
  }
  function setHousingTransparent(model,on){
    for(const mesh of model.parts){
      if(!mesh.userData.housing)continue;
      mesh.material.transparent=on||mesh.userData.finish.transparent;
      mesh.material.opacity=on?.22:mesh.userData.finish.opacity;
      mesh.material.depthWrite=on?false:mesh.userData.finish.depth;
      mesh.material.needsUpdate=true;
    }
  }
  function pose(model,t,brake){
    const rod=model.items.get('selectorRod')?.group,knob=model.items.get('selectorKnob')?.group;
    const cam=model.items.get('lockCam')?.group,lock=model.items.get('shiftLock')?.group;
    if(!rod||!cam||!lock)return;
    const released=brake?Math.min(1,t*1.4):0;
    const travel=brake?Math.max(0,(t-.35)/.65):0;
    cam.rotation.x=-released*.55;
    lock.rotation.x=0;
    for(const mesh of lock.children){
      if(mesh.isMesh&&/plunger|nose/.test(mesh.name))mesh.position.y=(mesh.userData.baseY??(mesh.userData.baseY=mesh.position.y))+released*.012;
    }
    const angle=travel*.42;
    rod.rotation.x=angle;if(knob)knob.rotation.x=angle;
  }
  function resetPose(model){
    pose(model,0,false);
    for(const id of ['selectorRod','selectorKnob','lockCam']){
      const g=model.items.get(id)?.group;if(g)g.rotation.set(0,0,0);
    }
    const lock=model.items.get('shiftLock')?.group;
    if(lock)for(const mesh of lock.children)if(mesh.userData.baseY!=null)mesh.position.y=mesh.userData.baseY;
  }
  root.SorentoShifter={apply,setHousingTransparent,pose,resetPose,IDS};
})(typeof window==='undefined'?globalThis:window);
