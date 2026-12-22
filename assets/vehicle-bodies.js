/* Dimension-true shells for the non-Caravan profiles.
   Hardpoints are inches. The viewer then uses the same uniform stage as the
   Grand Caravan (4.4 m of stage per 5.151 m of published length) and the same
   root scale (1.16, 0.73, 1). Surfaces between those hardpoints are a
   silhouette, not a scan and not factory CAD. */
(function(rootFactory){
  const STAGE=4.4/5.151,SX=1.16,SY=0.73,GROUND=0.075;
  const inch=n=>n*0.0254;
  const stage=n=>inch(n)*STAGE;
  function layout(spec){
    const half=stage(spec.length)/2;
    const front=-half+stage(spec.frontOverhang);
    const rear=front+stage(spec.wheelbase);
    const track=n=>stage(n)/2/SX;
    const round=n=>Math.round(n*1000)/1000;
    return {
      proportions:{width:round(inch(spec.width)),length:round(inch(spec.length)),height:round(inch(spec.height))},
      standIn:{nose:round(-half),tail:round(half),width:round(stage(spec.width)/SX)},
      axles:{front:round(front),rear:round(rear),trackFront:round(track(spec.trackFront)),trackRear:round(track(spec.trackRear))}
    };
  }
  function closes(spec){
    return Math.abs(spec.frontOverhang+spec.wheelbase+spec.rearOverhang-spec.length);
  }

  /* t is 0 at the nose and 1 at the tail. y is 0 at the tire contact and 1 at the roof.
     Glass stays inside the upper line. face/hoodWidth/cap are fractions of published width. */
  const SILHOUETTE={
    'jeep-grand-cherokee-2004':{
      style:'suv',
      upper:[[.012,.24],[.012,.62],[.04,.64],[.16,.65],[.20,.74],[.28,.98],[.32,1],[.78,1],[.84,.96],[.90,.70],[.94,.62],[.988,.48],[.988,.26]],
      glass:[[.24,.84],[.31,.96],[.42,.96],[.42,.64]],
      glass2:[[.46,.62],[.46,.96],[.64,.96],[.64,.62]],
      glass3:[[.68,.62],[.68,.94],[.78,.90],[.78,.62]],
      doors:[.44,.66],
      rails:true,grille:'slots',
      cowl:.20,belt:.60,hoodWidth:.97,face:.90,cap:.96,tailCap:.96,roofNarrow:.88,lampY:.48,grilleY:.50
    },
    'chevy-equinox-2012':{
      style:'crossover',
      upper:[[.012,.18],[.012,.42],[.04,.48],[.28,.50],[.34,.58],[.46,.96],[.52,1],[.62,.96],[.76,.84],[.90,.58],[.988,.36],[.988,.20]],
      glass:[[.40,.74],[.49,.94],[.60,.90],[.58,.56]],
      glass2:[[.64,.56],[.66,.88],[.78,.78],[.76,.52]],
      glass3:null,
      doors:[.52,.70],
      rails:true,grille:'bar',
      cowl:.34,belt:.52,hoodWidth:.90,face:.86,cap:.90,tailCap:.90,roofNarrow:.74,lampY:.36,grilleY:.38
    },
    'kia-sorento-2011':{
      style:'crossover',
      upper:[[.012,.22],[.012,.58],[.03,.64],[.14,.66],[.20,.74],[.32,.98],[.38,1],[.70,1],[.78,.94],[.88,.72],[.94,.52],[.988,.40],[.988,.22]],
      glass:[[.25,.82],[.35,.96],[.48,.96],[.48,.66]],
      glass2:[[.52,.64],[.52,.96],[.70,.94],[.70,.62]],
      glass3:null,
      doors:[.50,.68],
      rails:true,grille:'tiger',
      cowl:.20,belt:.60,hoodWidth:.95,face:.92,cap:.96,tailCap:.92,roofNarrow:.80,lampY:.46,grilleY:.48
    },
    'mazda-b4000-1994':{
      style:'pickup',
      upper:[[.012,.18],[.012,.44],[.03,.48],[.14,.50],[.18,.60],[.24,.96],[.28,1],[.56,1],[.60,.78],[.62,.55]],
      glass:[[.225,.82],[.27,.94],[.40,.94],[.40,.56]],
      glass2:[[.44,.56],[.44,.92],[.54,.90],[.54,.54]],
      glass3:null,
      doors:[.36,.50],
      rails:false,grille:'bar',
      cowl:.18,belt:.52,hoodWidth:.90,face:.84,cap:.92,tailCap:.94,roofNarrow:.96,bedWidth:.88,lampY:.36,grilleY:.38
    }
  };

  function build(opts){
    const THREE=opts.THREE,profile=opts.profile,spec=profile.model.bodyIn,sil=SILHOUETTE[profile.id];
    if(!spec||!sil)return null;
    const lay=layout(spec);
    const nose=lay.standIn.nose,tail=lay.standIn.tail,span=tail-nose,width=lay.standIn.width;
    const roofY=(GROUND+stage(spec.height))/SY;
    const groundY=GROUND/SY;
    const yOf=f=>groundY+f*(roofY-groundY);
    const zOf=t=>nose+t*span;
    const radM=(spec.tire[2]*25.4+2*spec.tire[0]*(spec.tire[1]/100))/2000;
    const radW=radM*STAGE;
    const wheelY=(radW+GROUND)/SY;
    const radLocal=radW/SY;
    const gc=spec.groundClearance||spec.height*0.12;
    const rockerY=(GROUND+stage(gc))/SY;
    const archBottom=rockerY;
    const archRZ=radW*1.22;
    const archRY=radLocal*1.20;
    const M=opts.materials;
    const body=new THREE.Group();
    body.name='dimension-body';
    body.userData.note='Published-dimension body. Not factory CAD and not the Grand Caravan mesh.';

    const bulkT=sil.style==='pickup'?1-(spec.bedFloor+2)/spec.length:1;
    const bulkZ=zOf(bulkT);
    const upper=sil.style==='pickup'?sil.upper.filter(p=>p[0]<=bulkT+0.001):sil.upper;
    const shape=new THREE.Shape();
    shape.moveTo(zOf(0.012),archBottom);
    shape.lineTo(zOf(upper[0][0]),yOf(upper[0][1]));
    for(let i=1;i<upper.length;i++)shape.lineTo(zOf(upper[i][0]),yOf(upper[i][1]));
    shape.lineTo(sil.style==='pickup'?bulkZ:zOf(0.988),archBottom);
    function addArch(centerZ){
      const rise=wheelY-archBottom;
      if(!(rise>0&&rise<archRY*0.98))return;
      const start=-Math.asin(rise/archRY),end=Math.PI-start,steps=28;
      for(let i=0;i<=steps;i++){
        const a=start+(end-start)*i/steps;
        shape.lineTo(centerZ+archRZ*Math.cos(a),wheelY+archRY*Math.sin(a));
      }
    }
    if(sil.style==='pickup'){
      addArch(lay.axles.front);
    }else{
      addArch(lay.axles.rear);
      shape.lineTo(lay.axles.front+archRZ,archBottom);
      addArch(lay.axles.front);
    }
    shape.closePath();
    function cutGlass(poly){
      if(!poly)return;
      const hole=new THREE.Path();
      hole.moveTo(zOf(poly[0][0]),yOf(poly[0][1]));
      for(let i=poly.length-1;i>=1;i--)hole.lineTo(zOf(poly[i][0]),yOf(poly[i][1]));
      hole.closePath();
      shape.holes.push(hole);
    }
    cutGlass(sil.glass);cutGlass(sil.glass2);cutGlass(sil.glass3);

    const geo=new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false,steps:1});
    const pos=geo.attributes.position;
    const cabEnd=sil.style==='pickup'?zOf(1-(spec.bedFloor+2)/spec.length):tail;
    const belt=sil.belt||0.62,cowl=sil.cowl||0.30;
    const frontAlong=(lay.axles.front-nose)/span,rearAlong=(lay.axles.rear-nose)/span;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const t=Math.max(0,Math.min(1,(y-groundY)/(roofY-groundY)));
      const along=Math.max(0,Math.min(1,(x-nose)/span));
      let w=1;
      if(t>belt){const u=(t-belt)/(1-belt);w=1-(1-sil.roofNarrow)*u*u;}
      if(along<cowl&&t<0.82)w*=1-(1-(sil.hoodWidth||0.92))*(1-along/cowl);
      if(along<0.045)w*=1-(1-(sil.cap||0.92))*(1-along/0.045);
      else if(along>0.955)w*=1-(1-(sil.tailCap||sil.cap||0.92))*((along-0.955)/0.045);
      const axleDist=Math.min(Math.abs(along-frontAlong),Math.abs(along-rearAlong));
      if(t<belt+0.08&&along>0.06&&along<0.94)w*=axleDist<0.055?1:axleDist<0.10?0.985:0.965;
      if(sil.style==='pickup'&&x>cabEnd&&Math.abs(along-rearAlong)>0.06)w*=sil.bedWidth||0.90;
      pos.setZ(i,width/2+(z-width/2)*Math.max(0.55,w));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
    const shellMat=M.paint.clone();shellMat.side=THREE.DoubleSide;
    const shell=new THREE.Mesh(geo,shellMat);
    shell.userData.shell=true;
    shell.rotation.y=-Math.PI/2;
    shell.position.x=width/2;
    shell.castShadow=true;shell.receiveShadow=true;
    body.add(shell);
    function archLiner(centerZ,xRadius){
      const rise=wheelY-archBottom;
      if(!(rise>0&&rise<archRY*0.98))return;
      const start=-Math.asin(rise/archRY),end=Math.PI-start;
      for(const side of [-1,1]){
        const pts=[];
        for(let i=0;i<=18;i++){
          const a=start+(end-start)*i/18;
          pts.push(new THREE.Vector3(side*(xRadius-0.012),wheelY+archRY*Math.sin(a),centerZ+archRZ*Math.cos(a)));
        }
        body.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.012,6,false),M.dark));
      }
    }
    archLiner(lay.axles.front,width/2);
    archLiner(lay.axles.rear,sil.style==='pickup'?width*(sil.bedWidth||0.88)/2:width/2);

    function pane(poly,side){
      if(!poly)return;
      const pts=poly.map(([t,f])=>[side*(width/2-0.006),yOf(f),zOf(t)]);
      const vertices=pts.flat(),indices=[];
      for(let i=1;i<pts.length-1;i++)indices.push(0,i,i+1);
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      g.setIndex(indices);g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,M.sideWindowGlass||M.glass);
      mesh.castShadow=false;body.add(mesh);
    }
    for(const side of [-1,1]){
      pane(sil.glass,side);pane(sil.glass2,side);pane(sil.glass3,side);
      const seam=new THREE.LineBasicMaterial({color:'#1c2426'});
      const beltY=yOf(belt);
      body.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(side*(width/2-0.012),beltY,zOf(cowl+0.02)),
        new THREE.Vector3(side*(width/2-0.012),beltY,zOf(sil.style==='pickup'?0.58:0.90))
      ]),seam));
      for(const d of sil.doors){
        const z=zOf(d);
        const lineGeo=new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(side*(width/2-0.012),rockerY+0.04,z),
          new THREE.Vector3(side*(width/2-0.012),yOf(0.90),z)
        ]);
        body.add(new THREE.Line(lineGeo,seam));
      }
      const mirror=new THREE.Mesh(new THREE.BoxGeometry(0.10,0.06,0.14),M.dark);
      mirror.userData.mirror=true;
      mirror.position.set(side*(width/2+0.07),yOf(Math.max(belt,0.58)),zOf(sil.style==='pickup'?0.22:cowl+0.04));
      body.add(mirror);
      const lampW=width*0.15;
      const head=new THREE.Mesh(new THREE.BoxGeometry(lampW,0.11,0.03),M.lamp);
      head.position.set(side*width*sil.face*0.30,yOf(sil.lampY),nose+0.02);
      body.add(head);
      const tailLamp=new THREE.Mesh(new THREE.BoxGeometry(width*0.14,0.12,0.03),M.red);
      tailLamp.position.set(side*width*sil.face*0.32,yOf(sil.lampY),tail-0.02);
      body.add(tailLamp);
    }
    const faceW=width*sil.face;
    const bumperH=Math.max(0.07,yOf(sil.lampY)-rockerY-0.04);
    const frontBumper=new THREE.Mesh(new THREE.BoxGeometry(faceW,bumperH,0.05),M.dark);
    frontBumper.position.set(0,rockerY+bumperH/2,nose+0.028);
    body.add(frontBumper);
    const rearBumper=new THREE.Mesh(new THREE.BoxGeometry(faceW*0.96,bumperH*0.7,0.05),M.dark);
    rearBumper.position.set(0,rockerY+bumperH*0.35,tail-0.025);
    body.add(rearBumper);
    const grilleW=faceW*(sil.grille==='tiger'?0.92:0.70);
    const grilleH=sil.grille==='slots'?0.20:0.14;
    const grille=new THREE.Mesh(new THREE.BoxGeometry(grilleW,grilleH,0.025),sil.grille==='tiger'?M.bright:M.dark);
    grille.position.set(0,yOf(sil.grilleY),nose+0.016);
    body.add(grille);
    if(sil.grille==='slots'){
      for(let i=0;i<7;i++){
        const slot=new THREE.Mesh(new THREE.BoxGeometry(grilleW*0.07,grilleH*0.78,0.02),M.trim);
        slot.position.set(-grilleW*0.36+i*grilleW*0.12,yOf(sil.grilleY),nose+0.03);
        body.add(slot);
      }
    }else if(sil.grille==='tiger'){
      const meshBar=new THREE.Mesh(new THREE.BoxGeometry(grilleW*0.86,0.016,0.016),M.dark);
      for(let i=0;i<4;i++){const bar=meshBar.clone();bar.position.set(0,yOf(sil.grilleY)-grilleH*0.36+i*grilleH*0.24,nose+0.028);body.add(bar);}
    }else{
      const bar=new THREE.Mesh(new THREE.BoxGeometry(grilleW*0.88,0.022,0.016),M.bright);
      bar.position.set(0,yOf(sil.grilleY),nose+0.028);body.add(bar);
    }
    if(sil.rails){
      for(const side of [-1,1]){
        const rail=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.018,span*0.40),M.bright);
        rail.position.set(side*width*0.28,roofY-0.009,zOf(0.58));
        body.add(rail);
      }
    }
    if(sil.style==='pickup'){
      const bulkT=1-(spec.bedFloor+2)/spec.length;
      const bulkZ=zOf(bulkT);
      const floorY=yOf(spec.bedFloorIn/spec.height);
      const railY=yOf((spec.bedFloorIn+spec.bedSide)/spec.height);
      const gap0=lay.axles.rear-archRZ,gap1=lay.axles.rear+archRZ;
      const innerW=width*(sil.bedWidth||0.88);
      for(const [a,b] of [[bulkZ+0.02,Math.max(bulkZ+0.02,gap0)],[Math.min(tail-0.04,gap1),tail-0.04]]){
        if(b-a<0.05)continue;
        const floor=new THREE.Mesh(new THREE.BoxGeometry(innerW,0.035,b-a),M.dark);
        floor.position.set(0,floorY,(a+b)/2);
        body.add(floor);
      }
      for(const side of [-1,1]){
        const house=new THREE.Mesh(new THREE.BoxGeometry(width*0.16,Math.max(0.08,railY-floorY),archRZ*1.5),M.trim);
        house.position.set(side*innerW*0.38,(floorY+railY)/2,lay.axles.rear);
        body.add(house);
        for(const [a,b] of [[bulkZ,Math.max(bulkZ,gap0)],[Math.min(tail,gap1),tail]]){
          if(b-a<0.05)continue;
          const rail=new THREE.Mesh(new THREE.BoxGeometry(0.045,Math.max(0.08,railY-floorY),b-a),M.trim);
          rail.position.set(side*innerW*0.48,(floorY+railY)/2,(a+b)/2);
          body.add(rail);
        }
      }
      const gate=new THREE.Mesh(new THREE.BoxGeometry(innerW,railY-floorY,0.04),M.paint);
      gate.position.set(0,(floorY+railY)/2,tail-0.02);
      body.add(gate);
      const bulk=new THREE.Mesh(new THREE.BoxGeometry(width*0.86,railY-floorY,0.04),M.dark);
      bulk.position.set(0,(floorY+railY)/2,bulkZ);
      body.add(bulk);
    }

    const under=new THREE.Group();
    under.name='dimension-under';
    under.userData.note='Frame sized to the published wheelbase and track. Not this vehicle\'s chassis drawing and not the Grand Caravan underside.';
    const railY=groundY+0.12;
    const railZ0=lay.axles.front-stage(6),railZ1=lay.axles.rear+stage(8);
    for(const side of [-1,1]){
      const rail=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.08,railZ1-railZ0),M.trim);
      rail.position.set(side*layout(spec).axles.trackFront*0.72,railY,(railZ0+railZ1)/2);
      under.add(rail);
    }
    const axleMat=M.alloy||M.trim;
    for(const z of [lay.axles.front,lay.axles.rear]){
      const beam=new THREE.Mesh(new THREE.BoxGeometry(lay.axles.trackFront*2,0.06,0.08),axleMat);
      beam.position.set(0,wheelY*0.55,z);
      under.add(beam);
    }
    return {body,under,wheelRadius:radW,axles:lay.axles};
  }

  const api={STAGE,SX,SY,GROUND,layout,closes,build,SILHOUETTE};
  rootFactory.VehicleBodies=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
