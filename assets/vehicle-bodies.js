/* Dimension-true shells for the non-Caravan profiles.
   Frame: Three.js Y-up, nose −Z, driver −X. The viewer root scale stays
   (1.16, 0.73, 1). Local X is world/1.16, local Y is world/0.73, local Z is world.
   lx/ly/lz convert real inches into that pre-scale space.
   Hardpoints (length, width, height, wheelbase, overhangs, track, tire, rocker,
   bed) are the published inches. The surface between them is an engineered
   section for that generation, not a scan and not factory CAD. */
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
     Glass stays inside the upper line. face/hoodWidth/cap are fractions of published width.
     front/rear sizes are inches. outboard is inches from the centerline. */
  const SILHOUETTE={
    'jeep-grand-cherokee-2004':{
      style:'suv',arch:'square',
      /* Short hood: cowl ~51 in, just behind the front arch. Flat roof, upright tail. */
      upper:[[.012,.20],[.012,.56],[.05,.60],[.18,.62],[.26,.66],[.32,.82],[.38,.98],[.42,1],[.80,1],[.84,.98],[.87,.94],[.885,.55],[.988,.48],[.988,.22]],
      glass:[[.34,.74],[.40,.95],[.52,.95],[.52,.66]],
      glass2:[[.56,.66],[.56,.94],[.70,.90],[.70,.64]],
      glass3:[[.735,.64],[.735,.86],[.80,.82],[.80,.62]],
      doors:[.54,.72],
      rails:true,chmsl:.84,fuel:.70,
      cowl:.28,belt:.64,wind:[.30,.40],back:[.882,.872],
      hoodWidth:.98,face:.96,cap:.98,tailCap:.98,roofNarrow:.92,
      front:{bumper:'dark',valance:7.5,grille:{kind:'slots',w:27,h:13.5,bottom:18.5},lamp:{w:9.5,h:5.4,bottom:21,outboard:21.5,style:'rect'}},
      rear:{bumper:'dark',valance:6,lamp:{w:7.2,h:11,bottom:27,outboard:24},plateBottom:17}
    },
    'chevy-equinox-2012':{
      style:'crossover',arch:'round',
      /* Long hood: cowl ~75 in. Roof peaks behind the windshield and falls to the hatch. */
      upper:[[.012,.15],[.012,.34],[.06,.40],[.22,.44],[.36,.48],[.42,.64],[.50,.96],[.56,1],[.64,.97],[.74,.88],[.84,.72],[.92,.52],[.988,.38],[.988,.16]],
      glass:[[.46,.60],[.54,.92],[.64,.88],[.62,.54]],
      glass2:[[.67,.52],[.70,.80],[.78,.72],[.76,.50]],
      glass3:null,
      doors:[.645,.78],
      rails:true,chmsl:.86,fuel:.72,
      cowl:.40,belt:.52,wind:[.42,.54],back:[.93,.84],
      hoodWidth:.90,face:.90,cap:.90,tailCap:.88,roofNarrow:.72,
      front:{bumper:'dark',valance:9,intake:{w:40,lip:2.4},fog:{w:3.6,h:2.8},grille:{kind:'split',w:34,h:3.4,bottom:23.5,lowerW:38,lowerH:6.5,lowerBottom:10.5},lamp:{w:15,h:4.6,bottom:22.2,outboard:23.5,style:'sweep'}},
      rear:{bumper:'dark',valance:6.5,lamp:{w:14,h:4.2,bottom:26,outboard:22},plateBottom:14}
    },
    'kia-sorento-2011':{
      style:'crossover',arch:'round',
      /* Medium hood: cowl ~62 in. Flat roof, raked hatch, tiger-nose face. */
      upper:[[.012,.18],[.012,.50],[.05,.56],[.18,.58],[.30,.62],[.36,.78],[.44,.98],[.48,1],[.74,1],[.82,.97],[.88,.88],[.93,.62],[.96,.50],[.988,.46],[.988,.20]],
      glass:[[.38,.72],[.46,.96],[.58,.96],[.58,.64]],
      glass2:[[.62,.64],[.62,.95],[.74,.92],[.74,.62]],
      glass3:null,
      doors:[.60,.76],
      rails:true,chmsl:.76,fuel:.70,
      cowl:.33,belt:.62,wind:[.35,.46],back:[.925,.83],
      hoodWidth:.95,face:.94,cap:.95,tailCap:.92,roofNarrow:.82,
      front:{bumper:'dark',valance:8.5,intake:{w:36,lip:2.2},fog:{w:3.4,h:2.6},grille:{kind:'tiger',w:33,h:12,bottom:19.5,topW:34,botW:28},lamp:{w:15.5,h:5.2,bottom:22.5,outboard:25,style:'sweep'}},
      rear:{bumper:'dark',valance:6,lamp:{w:8,h:10,bottom:26,outboard:25},plateBottom:16}
    },
    'mazda-b4000-1994':{
      style:'pickup',arch:'square',
      /* Cab Plus: one door and a quarter window. Cowl ~55 in. Cab ends at the bed bulkhead. */
      upper:[[.012,.16],[.012,.40],[.045,.44],[.16,.46],[.26,.48],[.30,.66],[.36,.98],[.40,1],[.56,1],[.575,.96],[.590,.70],[.630,.66]],
      glass:[[.345,.70],[.385,.94],[.455,.94],[.455,.66]],
      glass2:[[.485,.68],[.485,.84],[.545,.82],[.545,.66]],
      glass3:null,
      doors:[.465],
      rails:false,chmsl:.56,fuel:.655,
      cowl:.28,belt:.64,wind:[.30,.38],back:[.588,.576],
      hoodWidth:.94,face:.97,cap:.97,tailCap:.96,roofNarrow:.94,bedWidth:.96,
      front:{bumper:'bright',valance:7,grille:{kind:'bars',w:23,h:7.5,bottom:16.5},lamp:{w:8.2,h:5.2,bottom:17.2,outboard:17.2,style:'rect',marker:true}},
      rear:{bumper:'bright',valance:5.5,lamp:{w:5.2,h:8.5,bottom:30,outboard:28},plateBottom:28}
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
    const lx=n=>stage(n)/SX,ly=n=>stage(n)/SY,lz=n=>stage(n);
    const yIn=n=>yOf(n/spec.height);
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
    const paint=M.paint.clone();paint.side=THREE.DoubleSide;
    const glassMat=(M.glass||M.sideWindowGlass).clone();glassMat.side=THREE.DoubleSide;
    const sideGlass=(M.sideWindowGlass||M.glass).clone();sideGlass.side=THREE.DoubleSide;
    const amber=M.lamp.clone();
    if(amber.color)amber.color.set('#e2a23a');
    if(amber.emissive)amber.emissive.set('#8a5a12');

    const bulkT=sil.style==='pickup'?1-(spec.bedFloor+2)/spec.length:1;
    const bulkZ=zOf(Math.min(bulkT,0.999));
    const upper=sil.style==='pickup'?sil.upper.filter(p=>p[0]<=bulkT+0.001):sil.upper;
    function outlineF(t){
      const u=upper;
      if(t<=u[0][0])return u[0][1];
      for(let i=1;i<u.length;i++){
        if(t<=u[i][0]){
          const a=u[i-1],b=u[i],k=(t-a[0])/((b[0]-a[0])||1);
          return a[1]+(b[1]-a[1])*k;
        }
      }
      return u[u.length-1][1];
    }
    function archSamples(centerZ){
      const rise=wheelY-archBottom;
      if(!(rise>0&&rise<archRY*0.98))return null;
      const pts=[];
      if(sil.arch==='square'){
        const halfZ=archRZ*1.08;
        const crown=wheelY+radLocal*1.22;
        const zR=centerZ+halfZ,zF=centerZ-halfZ;
        const r=Math.min(halfZ*0.22,(crown-archBottom)*0.28);
        pts.push([zR,archBottom]);
        pts.push([zR,crown-r]);
        for(let i=0;i<=5;i++){
          const a=Math.PI/2*(1-i/5);
          pts.push([zR-r+r*Math.cos(a),crown-r+r*Math.sin(a)]);
        }
        for(let i=0;i<=5;i++){
          const a=Math.PI/2+Math.PI/2*(i/5);
          pts.push([zF+r+r*Math.cos(a),crown-r+r*Math.sin(a)]);
        }
        pts.push([zF,archBottom]);
        return pts;
      }
      const start=-Math.asin(rise/archRY),end=Math.PI-start,steps=28;
      for(let i=0;i<=steps;i++){
        const a=start+(end-start)*i/steps;
        pts.push([centerZ+archRZ*Math.cos(a),wheelY+archRY*Math.sin(a)]);
      }
      return pts;
    }
    const shape=new THREE.Shape();
    shape.moveTo(zOf(0.012),archBottom);
    shape.lineTo(zOf(upper[0][0]),yOf(upper[0][1]));
    for(let i=1;i<upper.length;i++)shape.lineTo(zOf(upper[i][0]),yOf(upper[i][1]));
    shape.lineTo(sil.style==='pickup'?bulkZ:zOf(0.988),archBottom);
    function cutArch(centerZ){
      const pts=archSamples(centerZ);
      if(!pts)return;
      for(const p of pts)shape.lineTo(p[0],p[1]);
    }
    if(sil.style==='pickup')cutArch(lay.axles.front);
    else{cutArch(lay.axles.rear);cutArch(lay.axles.front);}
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
    const cabEnd=sil.style==='pickup'?bulkZ:tail;
    const belt=sil.belt||0.62,cowl=sil.cowl||0.30;
    const frontAlong=(lay.axles.front-nose)/span,rearAlong=(lay.axles.rear-nose)/span;
    function section(along,t){
      let w=1;
      if(t>belt){const u=(t-belt)/(1-belt);w=1-(1-(sil.roofNarrow||0.8))*u*u;}
      if(along<cowl&&t<0.82)w*=1-(1-(sil.hoodWidth||0.92))*(1-along/cowl);
      if(along<0.045)w*=1-(1-(sil.cap||0.92))*(1-along/0.045);
      else if(along>0.955)w*=1-(1-(sil.tailCap||sil.cap||0.92))*((along-0.955)/0.045);
      const axleDist=Math.min(Math.abs(along-frontAlong),Math.abs(along-rearAlong));
      if(t<belt+0.08&&along>0.06&&along<0.94)w*=axleDist<0.055?1:axleDist<0.10?0.985:0.965;
      if(sil.style==='pickup'&&zOf(along)>cabEnd&&Math.abs(along-rearAlong)>0.06)w*=sil.bedWidth||0.94;
      return Math.max(0.55,w);
    }
    function halfX(along,t){return width/2*section(along,t);}
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const t=Math.max(0,Math.min(1,(y-groundY)/(roofY-groundY)));
      const along=Math.max(0,Math.min(1,(x-nose)/span));
      pos.setZ(i,width/2+(z-width/2)*section(along,t));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
    const shell=new THREE.Mesh(geo,paint);
    shell.userData.shell=true;
    shell.rotation.y=-Math.PI/2;
    shell.position.x=width/2;
    shell.castShadow=true;shell.receiveShadow=true;
    body.add(shell);

    function archLiner(centerZ,xRadius){
      const pts=archSamples(centerZ);
      if(!pts||pts.length<4)return;
      for(const side of [-1,1]){
        const curve=pts.map(p=>new THREE.Vector3(side*(xRadius-0.012),p[1],p[0]));
        body.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve),24,0.012,6,false),M.dark));
      }
    }
    archLiner(lay.axles.front,width/2);
    const bedOuterIn=sil.style==='pickup'?spec.width-3:spec.width;
    archLiner(lay.axles.rear,sil.style==='pickup'?lx(bedOuterIn/2):width/2);

    function box(w,h,d,mat,x,y,z){
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(Math.max(w,0.004),Math.max(h,0.004),Math.max(d,0.004)),mat);
      mesh.position.set(x,y,z);
      mesh.castShadow=true;
      body.add(mesh);
      return mesh;
    }
    function finish(name){return name==='bright'?M.bright:name==='paint'?M.paint:M.dark;}
    function pane(poly){
      if(!poly)return;
      for(const side of [-1,1]){
        const pts=poly.map(([t,f])=>[side*(halfX(t,f)-lx(0.35)),yOf(f),zOf(t)]);
        const vertices=pts.flat(),indices=[];
        for(let i=1;i<pts.length-1;i++)indices.push(0,i,i+1);
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
        g.setIndex(indices);g.computeVertexNormals();
        const mesh=new THREE.Mesh(g,sideGlass);
        mesh.castShadow=false;body.add(mesh);
      }
    }
    pane(sil.glass);pane(sil.glass2);pane(sil.glass3);

    function glaze(tA,tB,toward){
      const fA=Math.min(outlineF(tA)+0.035,0.97),fB=Math.min(outlineF(tB)-0.025,0.985);
      const zA=zOf(tA)+toward*lz(0.55),zB=zOf(tB)+toward*lz(0.55);
      const yA=yOf(fA),yB=yOf(Math.max(fB,fA+0.04));
      const xA=Math.min(halfX(tA,fA),halfX(tA,0.7))*0.78;
      const xB=Math.min(halfX(tB,fB),halfX(tB,0.95))*0.72;
      const g=new THREE.BufferGeometry();
      const v=[-xA,yA,zA,xA,yA,zA,xB,yB,zB,-xB,yB,zB];
      g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
      g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,glassMat);
      mesh.castShadow=false;body.add(mesh);
    }
    if(sil.wind)glaze(sil.wind[0],sil.wind[1],-1);
    if(sil.back)glaze(sil.back[0],sil.back[1],1);
    if(sil.wind){
      const wz=zOf(sil.wind[0])+lz(1.6),wy=yOf(Math.min(0.96,outlineF(sil.wind[0])+0.08));
      box(lx(0.35),ly(0.4),lz(12),M.dark,-lx(5.5),wy,wz);
      box(lx(0.35),ly(0.4),lz(12),M.dark,lx(5.5),wy,wz);
    }
    if(sil.chmsl!=null){
      const yC=Math.min(roofY-ly(0.9),yOf(outlineF(sil.chmsl))-ly(0.85));
      box(lx(9),ly(1.05),lz(1.3),M.red,0,yC,zOf(sil.chmsl));
    }

    const zFace=nose+lz(0.10);
    const zBack=tail-lz(0.10);
    function badge(x,y,z,rIn){
      box(lx(rIn*1.7),ly(rIn*1.7),lz(0.35),M.bright,x,y,z);
    }
    function grilleBlock(g,z0){
      const y=yIn(g.bottom+g.h/2);
      if(g.kind==='slots'){
        box(lx(g.w),ly(g.h),lz(0.7),M.bright,0,y,z0+lz(0.5));
        const slotW=(g.w*0.86)/7;
        for(let i=0;i<7;i++){
          box(lx(slotW*0.62),ly(g.h*0.86),lz(0.45),M.dark,-lx(g.w*0.40)+lx(slotW*(i+0.5)),y,z0+lz(0.15));
        }
        badge(0,y,z0-lz(0.05),1.7);
      }else if(g.kind==='tiger'){
        const shapeG=new THREE.Shape();
        const top=lx((g.topW||g.w)/2),bot=lx((g.botW||g.w*0.86)/2),hh=ly(g.h)/2;
        shapeG.moveTo(-bot,-hh);shapeG.lineTo(bot,-hh);shapeG.lineTo(top,hh);shapeG.lineTo(-top,hh);shapeG.closePath();
        const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shapeG,{depth:lz(0.6),bevelEnabled:false}),M.bright);
        mesh.position.set(0,y,z0+lz(0.45));
        body.add(mesh);
        for(let i=0;i<4;i++){
          box(lx(g.w*0.78),ly(0.55),lz(0.35),M.dark,0,y-ly(g.h*0.32)+ly(g.h*0.20)*i,z0+lz(0.12));
        }
        badge(0,y,z0-lz(0.05),1.8);
      }else if(g.kind==='split'){
        box(lx(g.w),ly(g.h),lz(0.55),M.dark,0,y,z0+lz(0.4));
        box(lx(g.w*0.96),ly(0.55),lz(0.35),M.bright,0,y,z0+lz(0.08));
        const ly0=yIn(g.lowerBottom+g.lowerH/2);
        box(lx(g.lowerW),ly(g.lowerH),lz(0.5),M.dark,0,ly0,z0+lz(0.85));
        badge(0,y,z0-lz(0.05),1.5);
      }else{
        box(lx(g.w+1.2),ly(g.h+1.1),lz(0.6),M.dark,0,y,z0+lz(0.55));
        for(let i=0;i<3;i++){
          box(lx(g.w*0.88),ly(0.55),lz(0.35),M.bright,0,y-ly(g.h*0.28)+ly(g.h*0.28)*i,z0+lz(0.12));
        }
        badge(0,y,z0-lz(0.05),1.5);
      }
    }
    function addLamp(side,lamp,z0,forward){
      const y=yIn(lamp.bottom+lamp.h/2);
      const x=side*lx(lamp.outboard);
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(lx(lamp.w),ly(lamp.h),lz(2.2)),M.lamp);
      mesh.position.set(x,y,z0);
      if(lamp.style==='sweep')mesh.rotation.y=-side*0.30;
      body.add(mesh);
      const lens=new THREE.Mesh(new THREE.BoxGeometry(lx(lamp.w*0.62),ly(lamp.h*0.42),lz(0.35)),M.lamp);
      lens.rotation.y=mesh.rotation.y;
      lens.position.set(x,y,z0+forward*lz(0.95));
      body.add(lens);
      if(lamp.marker){
        box(lx(2.4),ly(1.5),lz(0.4),amber,side*lx(lamp.outboard+lamp.w*0.22),y+ly(lamp.h*0.22),z0+forward*lz(0.7));
      }
    }
    function addFront(){
      const F=sil.front,D=lz(2.5),zc=zFace+D/2,face=spec.width*sil.face;
      const mat=finish(F.bumper);
      const vH=F.valance,y=yIn(gc+vH/2);
      if(!F.intake){
        box(lx(face),ly(vH),D,mat,0,y,zc);
      }else{
        const inW=F.intake.w,cheek=(face-inW)/2,lip=F.intake.lip||2.2;
        for(const side of [-1,1])box(lx(Math.max(cheek,1)),ly(vH),D,mat,side*lx(inW/2+cheek/2),y,zc);
        box(lx(face),ly(lip),D,mat,0,yIn(gc+lip/2),zc);
        if(F.fog){
          for(const side of [-1,1]){
            box(lx(F.fog.w),ly(F.fog.h),lz(0.45),M.lamp,side*lx(inW/2-F.fog.w*0.8),yIn(gc+vH*0.55),zFace+lz(0.7));
          }
        }
      }
      grilleBlock(F.grille,zFace+lz(0.35));
      for(const side of [-1,1])addLamp(side,F.lamp,zFace+lz(lampInset(F.lamp)),-1);
    }
    function lampInset(lamp){return lamp.style==='sweep'?3.4:1.5;}
    function addRear(){
      const R=sil.rear,D=lz(2.3),zc=zBack-D/2,face=sil.style==='pickup'?bedOuterIn-1.2:spec.width*(sil.tailCap||sil.face);
      const bumperBottom=sil.style==='pickup'?spec.bedFloorIn-9:gc;
      const bumperH=sil.style==='pickup'?7.5:R.valance;
      box(lx(face),ly(bumperH),D,finish(R.bumper),0,yIn(bumperBottom+bumperH/2),zc);
      for(const side of [-1,1])addLamp(side,R.lamp,zBack-lz(1.5),1);
      const plateY=yIn(R.plateBottom+3);
      box(lx(12.2),ly(6.2),lz(0.35),M.trim,0,plateY,zBack-lz(0.35));
      if(sil.style!=='pickup')box(lx(4.2),ly(1.3),lz(0.4),M.dark,0,plateY+ly(5.2),zBack-lz(0.45));
    }
    addFront();
    addRear();

    const seamMat=M.dark;
    function skinX(side,along,t,proudIn,thickIn){
      const outer=Math.min(halfX(along,t)+lx(proudIn),width/2-lx(0.12));
      return side*(outer-lx(thickIn)/2);
    }
    for(const side of [-1,1]){
      const beltIn=sil.belt*spec.height;
      const xBelt=skinX(side,0.5,sil.belt,0.22,0.55);
      const z0=zOf(cowl+0.03),z1=zOf(sil.style==='pickup'?0.58:0.90);
      box(lx(0.55),ly(0.7),Math.max(0.02,z1-z0),M.bright,xBelt,yIn(beltIn),(z0+z1)/2);
      for(const d of sil.doors){
        const z=zOf(d);
        const x=skinX(side,d,sil.belt*0.5,0.2,0.45);
        box(lx(0.45),ly(Math.max(6,(beltIn-gc)*0.92)),lz(0.55),seamMat,x,yIn(gc+(beltIn-gc)*0.48),z);
        box(lx(0.7),ly(1.25),lz(5.4),M.dark,skinX(side,d-0.03,sil.belt,0.22,0.7),yIn(beltIn-1.6),zOf(d-0.035));
      }
      const mirrorMat=sil.style==='pickup'?M.dark:M.paint;
      const headH=sil.style==='pickup'?5.2:4.4;
      const mz=zOf(sil.style==='pickup'?0.36:cowl+0.07);
      const my=yIn(Math.max(beltIn+2.5,outlineF(cowl)*spec.height+headH*0.85));
      const mx=side*(width/2+lx(3.2));
      const stalk=box(lx(3.4),ly(1.1),lz(1.6),mirrorMat,side*(width/2+lx(1.4)),my,mz);
      stalk.userData.mirror=true;
      const head=box(lx(sil.style==='pickup'?4.2:6.5),ly(sil.style==='pickup'?5.2:4.4),lz(sil.style==='pickup'?7.5:8.5),mirrorMat,mx,my,mz+lz(1.2));
      head.userData.mirror=true;
      if(sil.fuel!=null&&side<0){
        const ft=sil.fuel;
        box(lx(0.5),ly(5.2),lz(7.4),M.trim,skinX(side,ft,0.55,0.2,0.5),yIn(spec.height*(sil.style==='pickup'?0.52:sil.belt-0.06)),zOf(ft));
      }
    }
    const rearArchT=(lay.axles.rear-archRZ-nose)/span;
    const rockerSegs=sil.style==='pickup'
      ?[[0.10,frontAlong-0.07],[frontAlong+0.07,Math.min(0.60,bulkT-0.02)]]
      :[[0.08,frontAlong-0.06],[frontAlong+0.07,rearArchT],[rearAlong+0.11,0.93]];
    for(const [a,b] of rockerSegs){
      if(b-a<0.04)continue;
      for(const side of [-1,1]){
        const mid=(a+b)/2;
        box(lx(0.7),ly(3.2),zOf(b)-zOf(a),M.dark,skinX(side,mid,0.2,0.18,0.7),yIn(gc+1.8),(zOf(a)+zOf(b))/2);
      }
    }
    if(sil.rails){
      const xR=lx(spec.width*sil.roofNarrow*0.28);
      const t0=sil.wind?sil.wind[1]+0.04:0.46;
      const t1=Math.min((sil.chmsl||0.80)-0.03,0.84);
      const steps=4;
      for(let i=0;i<steps;i++){
        const a=t0+(t1-t0)*i/steps,b=t0+(t1-t0)*(i+1)/steps,mid=(a+b)/2;
        const y=Math.min(roofY-ly(0.5),yOf(outlineF(mid))-ly(0.45));
        for(const side of [-1,1])box(lx(1.05),ly(0.55),Math.max(lz(2),zOf(b)-zOf(a)-lz(0.35)),M.bright,side*xR,y,zOf(mid));
      }
    }
    if(sil.style==='pickup'){
      const floorY=yIn(spec.bedFloorIn);
      const railY=yIn(spec.bedFloorIn+spec.bedSide);
      const gap0=lay.axles.rear-archRZ*0.98,gap1=lay.axles.rear+archRZ*0.98;
      const outer=lx(bedOuterIn);
      const inner=outer-lx(3.2);
      for(const [a,b] of [[bulkZ+lz(1.6),Math.max(bulkZ+lz(1.6),gap0)],[Math.min(zBack-lz(1.2),gap1),zBack-lz(1.2)]]){
        if(b-a<0.04)continue;
        box(inner,ly(1.2),b-a,M.dark,0,floorY,(a+b)/2);
      }
      for(const side of [-1,1]){
        box(lx(6),Math.max(ly(4),railY-floorY),archRZ*1.55,M.dark,side*(inner/2-lx(3.2)),(floorY+railY)/2,lay.axles.rear);
        for(const [a,b] of [[bulkZ+lz(0.6),gap0],[gap1,zBack-lz(0.4)]]){
          if(b-a<0.04)continue;
          box(lx(1.5),Math.max(ly(4),railY-floorY),b-a,paint,side*(outer/2-lx(0.85)),(floorY+railY)/2,(a+b)/2);
          box(lx(1.8),ly(0.55),b-a,M.bright,side*(outer/2-lx(1.0)),railY-ly(0.15),(a+b)/2);
        }
      }
      box(inner,Math.max(ly(6),railY-floorY),lz(1.4),M.paint,0,(floorY+railY)/2,zBack-lz(0.9));
      box(lx(spec.width*0.9),Math.max(ly(6),railY-floorY),lz(1.3),M.dark,0,(floorY+railY)/2,bulkZ+lz(0.4));
      box(lx(5),ly(1.4),lz(0.45),M.dark,0,yIn(spec.bedFloorIn+spec.bedSide*0.55),zBack-lz(0.15));
    }

    const under=new THREE.Group();
    under.name='dimension-under';
    under.userData.note='Frame sized to the published wheelbase and track. Not this vehicle\'s chassis drawing and not the Grand Caravan underside.';
    const railY=groundY+0.12;
    const railZ0=lay.axles.front-stage(6),railZ1=lay.axles.rear+stage(8);
    for(const side of [-1,1]){
      const rail=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.08,railZ1-railZ0),M.trim);
      rail.position.set(side*lay.axles.trackFront*0.72,railY,(railZ0+railZ1)/2);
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
