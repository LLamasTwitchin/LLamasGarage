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
      // The GLB origin is the assembled selector, independent of the vehicle pose
      // and of any explosion already in progress when the network request returns.
      const local=obj.matrixWorld.clone();
      if(id!=='selector')local.premultiply(new T.Matrix4().makeTranslation(-item.base.x,-item.base.y,-item.base.z));
      local.decompose(mesh.position,mesh.quaternion,mesh.scale);
      mesh.material.side=T.DoubleSide;
      if(mesh.material.emissive==null)mesh.material.emissive=new T.Color('#000000');
      mesh.userData.finish={opacity:mesh.material.opacity??1,transparent:!!mesh.material.transparent,depth:mesh.material.depthWrite!==false};
      mesh.userData.rest=mesh.position.clone();
      added.push(mesh);
    });
    return added;
  }
  function apply(T,model,url='./assets/models/sorento-shifter.glb'){
    if(!T.GLTFLoader||!model.items.has('selector'))return Promise.resolve(false);
    return new Promise(resolve=>{
      new T.GLTFLoader().load(url,gltf=>{
        let added;
        try{added=adopt(T,model,gltf.scene);}catch(error){console.warn(error);resolve(false);return;}
        const mapped=new Set(added.map(m=>m.userData.owner));
        if(!IDS.every(id=>mapped.has(id))){resolve(false);return;}
        hideProcedural(model);
        for(const mesh of added){
          model.items.get(mesh.userData.owner).group.add(mesh);
          model.parts.push(mesh);
        }
        // Extraction order is illustrative. Movement is relative to the assembly.
        for(const id of IDS.slice(1)){
          const item=model.items.get(id);
          item.travel=id.startsWith('selector-bolt')||id==='selectorKnob'?[0,.38]:
            ['selectorGate','shiftConnector','selectorClip'].includes(id)?[.16,.57]:
            ['selectorShaft','selectorLink','lockHolder','cableClamp'].includes(id)?[.33,.8]:[.48,1];
        }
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
    if(!model.selectorAsset?.loaded)return;
    const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
    const release=brake?smooth(t/.32):0;
    const angle=brake?.35*smooth((t-.35)/.65):0;
    // Rotate surfaces in selector space around the common shaft. Preserve
    // item origins so the existing hierarchical spread and focus still work.
    for(const id of ['selectorRod','selectorKnob','selectorLink','selectorClip','lockCam','shiftLock','cableClamp']){
      const item=model.items.get(id);
      const cam=id==='lockCam',actuator=id==='shiftLock',cable=id==='cableClamp';
      const a=cam?-.42*release:actuator||cable?0:angle;
      const py=cam?.054:-.018,pz=cam?-.104:0;
      for(const mesh of item.group.children){
        if(!mesh.userData.glbSelector)continue;
        const rest=mesh.userData.rest;
        mesh.userData.homeQ??=mesh.quaternion.clone();
        const y=rest.y+item.base.y-py,z=rest.z+item.base.z-pz;
        mesh.position.copy(rest);
        mesh.position.y+=y*(Math.cos(a)-1)-z*Math.sin(a);
        mesh.position.z+=z*(Math.cos(a)-1)+y*Math.sin(a);
        mesh.quaternion.copy(mesh.userData.homeQ);
        mesh.rotateOnWorldAxis(item.base.clone().set(1,0,0),a);
        if(actuator&&/plunger|nose/.test(mesh.name))mesh.position.y+=release*.008;
        if(cable&&mesh.name.includes('inner-cable'))mesh.position.z+=.036*Math.sin(angle);
      }
    }
  }
  function resetPose(model){pose(model,0,false);}
  root.SorentoShifter={apply,setHousingTransparent,pose,resetPose,IDS};
})(typeof window==='undefined'?globalThis:window);
