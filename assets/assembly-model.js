/* Original instructional assemblies. World units match VehicleBodies.STAGE per
   metre. Explosions are local offsets inherited through the assembly graph. */
(function(root){
  // Measure actual assembled vertices on the front rotor spindle (world X).
  // The outer two millimetres include the edge bevel and the friction faces.
  function measureRotor(T,B,meshes,center){
    const point=new T.Vector3(),mm=1000/B.STAGE;
    let low=Infinity,high=-Infinity,inner=Infinity,outer=0;
    function walk(sample){
      for(const mesh of meshes){
        const pos=mesh.geometry.getAttribute('position');
        for(let i=0;i<pos.count;i++){
          point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).sub(center).multiplyScalar(mm);
          sample(point.x,Math.hypot(point.y,point.z));
        }
      }
    }
    walk((x,r)=>{low=Math.min(low,x);high=Math.max(high,x);inner=Math.min(inner,r);outer=Math.max(outer,r);});
    if(!Number.isFinite(low+high+inner+outer)||outer<=inner)return null;
    let a=Infinity,b=-Infinity;
    walk((x,r)=>{if(r>=outer-2){a=Math.min(a,x);b=Math.max(b,x);}});
    const round=x=>Math.round(x*10000)/10000;
    return {diameter:round(2*outer),thickness:round(b-a),height:round(high-low),bore:round(2*inner)};
  }
  function build(T,B,profile,cfg,quality='high'){
    const art=new T.Group(),items=new Map(),draw=new Map(),parts=[];
    const {sin,cos,PI}=Math;
    const truck=cfg.make==='mazda',ford=cfg.make==='ford',pickup=truck||ford,wj=cfg.make==='jeep',kia=cfg.make==='kia',gm=cfg.make==='chevy',van=cfg.make==='dodge';
    const M=(color,metalness=.34,roughness=.46)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
    const iron=M('#4f5961',.6),steel=M('#929da3',.7,.32),chrome=M('#d4d9d9',.83,.23),black=M('#181d20',.04,.67),rubber=M('#282b2e',.07,.75),
      orange=M('#df762e',.43),gold=M('#d59b50',.65),blue=M('#487987'),red=M('#b44230'),ivory=M('#d6d3bb',.08),caseMetal=M('#747976',.45);
    const stock=profile.model.palette||{};
    const materials={separateLugs:ford,openWheel:!truck,paint:new T.MeshPhysicalMaterial({color:stock.body||'#94999c',metalness:.63,roughness:.24,clearcoat:.5}),
      wheelFinish:M(stock.wheel||'#aab0b7',.64,.3),upholstery:M(stock.interior||'#30383a',.02,.88),seatInsert:M(stock.interior||'#34383c',.01,.7)};
    const shell=B.build({THREE:T,profile:B.boundBody(profile,cfg),materials});
    // The legacy viewer scales the scene root. This viewer uses the uniform
    // stage directly, so remove the inverse transform on the supplied groups.
    for(const g of [shell.body,shell.cabin,shell.wheel])g.scale.set(1,1,1);
    // Measure finished coachwork independently of the input and the explosion.
    const peak=new T.Vector3(0,-Infinity,0),sample=new T.Vector3();
    shell.body.updateMatrixWorld(true);
    shell.body.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const vertices=mesh.geometry.attributes.position;
      for(let i=0;i<vertices.count;i++){
        sample.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);
        if(sample.y>peak.y)peak.copy(sample);
      }
    });
    shell.peak=peak;shell.renderedHeight=peak.y-B.GROUND;
    const F=shell.axles.front,R=shell.axles.rear,r=shell.wheelRadius,h=B.GROUND+r,L=shell.length,W=shell.width;
    const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const zero=[0,0,0],fine=quality==='ultra'?36:quality==='low'?12:22;
    function add(parent,id,name,at=zero,delta=zero,role='',refs='',specs='',access=''){
      if(items.has(id))throw Error('Duplicate part '+id);
      const group=new T.Group(),base=V(...at),move=V(...delta);
      group.position.copy(base);group.name=id;group.userData.part=id;
      const up=items.get(parent);
      if(parent&&!up)throw Error('Unknown assembly '+parent);
      (up?up.group:art).add(group);
      const item={id,key:cfg.id+'/'+id,parent,name,role,access,base,move,group,children:[],depth:up?up.depth+1:0,
        refs:refs.split(' ').filter(Boolean),specs:specs.split(' ').filter(Boolean),fastener:false};
      if(up)up.children.push(id);items.set(id,item);
      return id;
    }
    function artist(id){
      if(!draw.has(id))draw.set(id,B.batch(T,items.get(id).group));
      return draw.get(id);
    }
    function block(id,mat,at,w,y,d,b=.012){artist(id).block(mat,at,w,y,d,Math.min(b,w*.32,y*.32,d*.32));}
    function cyl(id,mat,at,r,len,axis='y',n=fine,r2=r){
      const g=new T.CylinderGeometry(r,r2,len,n);
      if(axis==='x')g.rotateZ(-PI/2);if(axis==='z')g.rotateX(PI/2);
      artist(id).add(g.translate(...at),mat);
    }
    function torus(id,mat,at,r,t,axis='y'){
      const g=new T.TorusGeometry(r,t,7,fine);
      if(axis==='x')g.rotateY(PI/2);if(axis==='y')g.rotateX(PI/2);
      artist(id).add(g.translate(...at),mat);
    }
    function pipe(id,mat,r,...points){
      const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
      artist(id).add(new T.TubeGeometry(curve,Math.max(5,points.length*3),r,7,false),mat);
    }
    function bolt(parent,id,name,at,vec,axis,role,refs,spec,access,rad=.02){
      add(parent,id,name,at,vec,role,refs,spec,access);
      // Define the attachments before building the offline directory.
      // These identify modeled connections, never a verified removal order.
      const mates=id.startsWith('rail-bolt-')?[parent,'head']:
        id.startsWith('throttle-bolt-')?[parent,'intake']:
        id.startsWith('coil-bolt-')?[parent,'head']:
        id==='sub-bolt'?[parent,'body']:
        id==='mount-bolt'?[parent,'transmission']:
        id==='clamp-nut'?[parent,'battery']:[parent];
      Object.assign(items.get(id),{fastener:true,mates});
      const q='xyz'.indexOf(axis),sign=Math.sign(vec[q])||1;
      function offset(v){const p=[0,0,0];p[q]=v*sign*rad;return p;}
      if(id.endsWith('-nut')){
        const outline=new T.Shape();
        for(let i=0;i<=6;i++)outline[i?'lineTo':'moveTo'](rad*cos(i*PI/3),rad*sin(i*PI/3));
        const hole=new T.Path();hole.absarc(0,0,rad*.5,0,2*PI,true);outline.holes.push(hole);
        const geom=new T.ExtrudeGeometry(outline,{depth:rad*.93,bevelEnabled:false,curveSegments:14});
        if(axis==='y')geom.rotateX(-PI/2);
        if(axis==='x')geom.rotateY(sign*PI/2);
        artist(id).add(geom,gold);
        torus(id,steel,offset(0),rad*.84,rad*.14,axis);
        return;
      }
      const shank=id==='mount-bolt'?6.8:3;
      cyl(id,chrome,offset(.07-shank/2),rad*.56,rad*shank,axis);
      cyl(id,steel,offset(.03),rad*1.19,rad*.26,axis);
      cyl(id,gold,offset(.57),rad,rad*.91,axis,6);
      // Head drive type is unverified. Do not imply a socket size or recess.
      // Single continuous illustrative helix. Density controls tessellation,
      // never a thread pitch, handedness or dimension in a service record.
      if(quality!=='low'){
        const path=new T.Curve(),turns=6;
        path.getPoint=(t,target=new T.Vector3())=>{
          const a=t*turns*2*PI,p=offset(.18-shank+1.41*t);
          p[(q+1)%3]=rad*.551*cos(a);
          p[(q+2)%3]=sign*rad*.551*sin(a);
          return target.set(...p);
        };
        artist(id).add(new T.TubeGeometry(path,turns*(quality==='ultra'?24:14),rad*.05,5,false),iron);
      }
    }
    add(null,'vehicle',cfg.name,zero,zero,cfg.config,'layout');
    const system=(id,name,vec,role,refs='')=>add('vehicle',id,name,zero,vec,role,refs);
    system('body','Body and trim',[0,2.93,0],cfg.structure+' • drag to orbit. Published profile proportions, estimated surfacing.','layout');
    items.get('body').group.add(shell.body);
    system('cabin','Cabin and controls',[0,.76,.48],'Seat rows and controls use representative positions.');
    items.get('cabin').group.add(shell.cabin);
    system('power','Powertrain',[0,.46,-.95],'Engine, mounts and driven wheels. '+cfg.limit,'layout');
    system('chassis','Structure and suspension',[0,-.44,0],cfg.structure+' • crossmember positions are illustrative.','layout');
    system('rolling','Wheels and brakes',[0,-.16,0],'Wheel centers follow the stored tire and track references.');
    system('thermal','Cooling and exhaust',[0,-.02,-.44],'Heat exchange and gas flow. Pipe routing is schematic.');
    system('fuel','Fuel delivery',[0,-.55,.84],'Tank, pump and indication are distinct functions.',truck?'fuel':'');
    system('electrical','Electrical and controls',[0,.65,.03],'Select a circuit to see a functional path. No physical harness route implied.');

    const zEngine=F+(truck?.24:wj?.28:van?.052:gm?.036:.08);
    const xEngine=cfg.cross?.132:0,shaftY=.48,engineY=shaftY+.078;
    // Estimated installation. Align the crank center with the transmission axis
    // and keep the intake below the closed hood on all five bodies.
    add('power','engine',cfg.engine,[xEngine,engineY,zEngine],[0,.245,-.07],
      (cfg.cross?'Transverse':'Longitudinal')+' installation. Representative crank train, heads and accessory drive. Cylinder indices are visual positions only.',ford?'v8':truck?'control':wj?'module':'layout');
    if(cfg.cross)items.get('engine').group.rotation.y=PI/2;
    const n=cfg.cyl/cfg.banks,pitch=wj?.124:cfg.banks===2?.136:.122,depth=n*pitch+.076;
    const centers=Array.from({length:n},(_,j)=>(j-(n-1)/2)*pitch);
    add('engine','block','Cylinder block',zero,[0,0,0],'Carries the cylinders and supports the crankshaft. Deck openings, bore spacing, bank angles and saddles are illustrative.');
    // All dimensions below are illustrative stage-space parameters. The cycle
    // source describes operation only, never dimensions, crank indexing or fit.
    const angle=ford?PI/4:van?PI/6:truck?.52:0;
    const vee=cfg.banks===2,offset=vee?.013:0,rodLength=vee?.131:.099,throwR=.027;
    const halfJournal=vee?.026:.013,cheek=.012,deck=vee?.203:.162;
    const phase=ford?[0,PI/2,-PI/2,PI]:n===4?[0,PI,PI,0]:Array.from({length:n},(_,i)=>2*PI*(i<3?i:5-i)/3);
    const throws=phase.map((a,j)=>[sin(a)*throwR,cos(a)*throwR,centers[j]]);
    const contour=pts=>new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    const extrusion=(shape,d)=>new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:Math.max(8,Math.ceil(fine/3))});
    function journalSleeve(id,mat,x,y,z,inner,outer,width){
      const s=new T.Shape();s.absarc(0,0,outer,0,2*PI,false);
      const hole=new T.Path();hole.absarc(0,0,inner,0,2*PI,true);s.holes.push(hole);
      artist(id).add(extrusion(s,width).translate(x,y,z-width/2),mat);
    }
    // Each pair stays one selectable record. Split shell movement follows the
    // neighboring parts so a closed ring never crosses a journal radially.
    function shells(id,r,R,w,opening){
      const node=items.get(id),halves=[];
      for(const sign of [-1,1]){
        const s=new T.Shape();s.absarc(0,0,R,0,PI,false);s.absarc(0,0,r,PI,0,true);s.closePath();
        const mesh=new T.Mesh(extrusion(s,w).scale(1,sign,1).translate(0,0,-w/2),gold);
        node.group.add(mesh);halves.push(mesh);
      }
      node.extraction=(group,t)=>{
        const [lower,upper]=opening(t);
        halves[0].position.y=lower;halves[1].position.y=upper;
      };
    }
    function study(parent,id,name,at,delta,role,mates,travel){
      add(parent,id,name,at,delta,role+' Illustrative geometry only.','cycle');
      Object.assign(items.get(id),{identityGrade:'E',mates,travel});
      return id;
    }
    // Open crankcase and bank-specific bores. In the vee the rods straddle
    // a common throw, so the deck holes and the pin centers share the stagger.
    for(const side of vee?[-1,1]:[0]){
      const w=vee?.063:.126,d=depth/2,bottom=vee?.096:.049;
      const shape=contour([[-w,-d],[w,-d],[w,d],[-w,d]]);
      for(const z of centers){
        const hole=new T.Path();hole.absarc(0,-z-side*offset,.041,0,2*PI,true);shape.holes.push(hole);
      }
      for(const z of centers){
        for(const edge of [-1,1]){
          const relief=new T.Path();relief.absarc(edge*(vee?.052:.067),-z-side*offset,.0055,0,2*PI,true);
          shape.holes.push(relief);
        }
      }
      const bank=extrusion(shape,deck-bottom).rotateX(-PI/2).translate(0,bottom,0).rotateZ(-side*angle).translate(0,-.078,0);
      artist('block').add(bank,caseMetal);
    }
    for(const side of [-1,1]){
      const width=vee?.122:.119;
      block('block',caseMetal,[side*width,-.081,0],.019,vee?.192:.128,depth,.005);
      for(let i=-1;i<=1;i++)block('block',iron,[side*(width+.011),-.081+.049*i,0],.011,.011,depth,.002);
    }
    add('engine','sump','Engine oil pan',[0,-.213,0],[0,-.386,0],'Collects returning engine oil.',cfg.sources.oil?'oil':'',kia?'fill':'');
    block('sump',iron,zero,.296,.122,depth-.045,.04);block('sump',steel,[0,.068,0],.344,.018,depth,.006);
    for(let j=-2;j<=2;j++)block('sump',iron,[j*.04,-.061,.01],.015,.014,depth*.71,.004);
    if(cfg.sources.oil){
      bolt('sump','drain','Engine oil drain bolt',[0,-.067,-depth*.27],[0,-.157,0],'y','Seals the drain opening of the engine oil pan.','oil','drain','Read the oil-change procedure. Safe lifting, cool surfaces, drain collection and correct seal are required.');
      if(!van){
        add('engine','oilFilter',gm?'Oil filter cap':'Engine oil filter',[-.201,-.051,-.12],[-.26,0,0],'Service point for filtration. Exact placement is unknown.','oil','filter');
        cyl('oilFilter',gm?black:blue,zero,.059,.14);cyl('oilFilter',steel,[0,.066,0],.061,.014);cyl('oilFilter',iron,[0,.076,0],.027,.017,'y',6);
      }
    }
    add('engine','rotating','Crank train',[0,-.078,0],[0,0,.66],'Estimated slider-crank mechanism. Indices describe the illustration, not cylinder numbering or firing order.','cycle');
    add('rotating','crank','Crankshaft',zero,[0,-.16,0],'Turns about the main journals. Throw indexing and counterweights are conceptual.','cycle');
    items.get('crank').rotationAxis='local Z';
    const extent=depth/2+.024;
    for(let j=0;j<=n;j++){
      const start=j?centers[j-1]+halfJournal+cheek:-extent,end=j<n?centers[j]-halfJournal-cheek:extent;
      const at=j===0?centers[0]-pitch/2:j===n?centers[n-1]+pitch/2:(start+end)/2;
      cyl('crank',chrome,[0,0,(start+end)/2],.017,end-start,'z');
      const main=study('crank','main-bearing-'+(j+1),'Main bearing · '+(j+1),[0,0,at],zero,
        'Supports the crankshaft at a main journal. Bearing grades and layout are unverified.',['crank','block'],[.52,1]);
      shells(main,.017,.020,.019,t=>[-t*.065,t*.065]);
      const saddle=contour([[-.119,.05],[.119,.05],[.119,-.029],[.045,-.029],[.031,-.036],[-.031,-.036],[-.045,-.029],[-.119,-.029]]);
      const seat=new T.Path();seat.absarc(0,0,.020,0,2*PI,true);saddle.holes.push(seat);
      artist('block').add(extrusion(saddle,.019).translate(0,-.078,at-.0095),caseMetal);
    }
    for(const [j,[x,y,z]] of throws.entries()){
      const web=study('crank','crank-web-'+(j+1),'Crank webs and counterweights · '+(j+1),[0,0,z],[0,0,0],
        'The webs join adjacent main journals to the offset crankpin. Shown as a fixed part of the crankshaft.',['crank','crankpin-'+(j+1)]);
      const journal=study('crank','crankpin-'+(j+1),'Rod journal · '+(j+1),[x,y,z],zero,
        'Bearing surface on the crankshaft. This detail is not a separately removable pin.',['crank',web]);
      cyl(journal,chrome,zero,.012,halfJournal*2,'z');
      for(const s of [-1,1]){
        const shape=new T.Shape();
        shape.moveTo(.016,.027);shape.absarc(0,.027,.016,0,PI,false);
        shape.lineTo(-.021,-.008);shape.lineTo(-.034,-.026);
        shape.quadraticCurveTo(0,-.055,.034,-.026);shape.lineTo(.021,-.008);shape.closePath();
        artist(web).add(extrusion(shape,cheek).rotateZ(-phase[j]).translate(0,0,s*halfJournal+(s<0?-cheek:0)),iron);
      }
    }
    function pistonStudy(idx,j,side){
      const [x,y,z]=throws[j],a=side*angle,dir=side||1;
      // Resolve the pin along the bore. The rod has the same eye spacing at
      // each station, including when the throw lies off the cylinder axis.
      const lateral=x*cos(a)-y*sin(a),rise=Math.sqrt(rodLength**2-lateral**2);
      const lift=x*sin(a)+y*cos(a)+rise,tilt=Math.atan2(lateral,rise);
      const id='piston-'+idx,rod='rod-'+idx,pin='wrist-pin-'+idx,ring='rings-'+idx;
      const cap='rod-cap-'+idx,bearing='rod-bearing-'+idx,journal='crankpin-'+(j+1);
      add('rotating',id,'Piston · '+idx,[lift*sin(a),lift*cos(a),z+side*offset],
        [.16*sin(a),.16*cos(a),(j-(n-1)/2)*.031],
        'Hollow skirt, crown and wrist pin bosses. Graphical position only. See the connecting rod and rings below.','cycle');
      const piston=items.get(id);
      piston.group.rotation.z=-a;piston.mates=[ring,pin,'block'];piston.travel=[.24,.8];
      // Crown with recessed lands, a relief underneath and two curved skirts.
      const profile=[[0,.029],[.037,.029],[.039,.027],[.039,.025],[.036,.025],[.036,.023],[.039,.023],
        [.039,.020],[.036,.020],[.036,.018],[.039,.018],[.039,.015],[.036,.015],[.036,.012],
        [.039,.012],[.039,.010],[.032,.010],[.031,.021],[0,.021]];
      artist(id).add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),fine*2),steel);
      for(const s of [-1,1]){
        const q=new T.Shape();q.absarc(0,0,.039,-.77,.77,false);q.absarc(0,0,.035,.77,-.77,true);q.closePath();
        artist(id).add(extrusion(q,.034).rotateX(-PI/2).rotateY(s<0?PI:0).translate(0,-.024,0),steel);
        journalSleeve(id,steel,0,0,s*.021,.008,.014,.020);
      }
      study(id,pin,'Wrist pin · '+idx,zero,[0,0,dir*.081],'Hollow pin passing through the piston bosses and the rod small end.',[id,rod],[.56,.86]);
      journalSleeve(pin,chrome,0,0,0,.0048,.008,.067);
      study(id,ring,'Piston ring set · '+idx,zero,[0,.052,0],'Illustrative compression and oil-control ring pack. Check installed design and gap limits.',[id,'block'],[.54,1]);
      items.get(ring).extraction=(group,t)=>{
        const k=1+.13*Math.min(1,t*45,(1-t)*6);group.scale.set(k,1,k);
      };
      for(const [k,h] of [.0135,.019,.024].entries()){
        const w=k?.0009:.0014;
        const shape=new T.Shape();shape.absarc(0,0,.040,0,2*PI-.04,false);shape.absarc(0,0,.036,2*PI-.04,0,true);shape.closePath();
        artist(ring).add(extrusion(shape,2*w).rotateX(-PI/2).rotateY(k*2).translate(0,h-w,0),iron);
      }
      study(id,rod,'Connecting rod · '+idx,zero,[0,-.067,0],'The bored eyes connect the wrist pin to the offset journal. Beam and cap profile estimated.',[pin,cap,bearing],[.87,1]);
      const conrod=items.get(rod);conrod.group.rotation.z=tilt;conrod.eyeSpacing=rodLength;
      journalSleeve(rod,caseMetal,0,0,0,.008,.012,.019);
      const L=rodLength;
      const beam=contour([[-.007,-.009],[.007,-.009],[.005,-.024],[.008,-L+.028],[.013,-L+.014],[-.013,-L+.014],[-.008,-L+.028],[-.005,-.024]]);
      artist(rod).add(extrusion(beam,.006).translate(0,0,-.003),caseMetal);
      for(const s of [-1,1]){
        const flange=contour([[.005,-.009],[.008,-.009],[.007,-.024],[.010,-L+.028],[.014,-L+.014],[.011,-L+.014],[.007,-L+.028],[.004,-.024]]);
        artist(rod).add(extrusion(flange,.014).scale(s,1,1).translate(0,0,-.007),caseMetal);
      }
      const big=[lateral,-rise,0];
      study(id,cap,'Rod cap · '+idx,big,[.264*sin(tilt),-.264*cos(tilt),0],'Completes the big end around its bearing. Separation is explanatory only.',[rod,bearing],[0,.23]);
      items.get(cap).group.rotation.z=tilt;
      for(const s of [-1,1]){
        const half=new T.Shape();half.absarc(0,0,.020,0,PI,false);half.absarc(0,0,.014,PI,0,true);half.closePath();
        const target=s>0?rod:cap,shift=s>0?-L:0;
        artist(target).add(extrusion(half,.022).scale(1,s,1).translate(0,shift,-.011),caseMetal);
        for(const k of [-1,1])block(target,caseMetal,[k*.019,shift+s*.004,0],.007,.008,.019,.001);
      }
      study(id,bearing,'Rod bearing · '+idx,big,zero,'Journal bearing between the rod and crankpin. Shell section and material are illustrative.',[cap,rod,journal]);
      items.get(bearing).group.rotation.z=tilt;
      shells(bearing,.012,.014,.021,t=>[-.21*Math.min(1,t/.23),-.104*Math.max(0,(t-.87)/.13)]);
    }
    for(let bank=0;bank<cfg.banks;bank++){
      const side=cfg.banks===1?0:bank?1:-1;
      const suffix=bank?'-b':'',prefix=cfg.banks===2?(bank?'Far bank':'Near bank'):'Inline';
      const head='head'+suffix;
      add('engine',head,prefix+' cylinder head',[side*.149,.145,0],[side*.24,.246,0],'Valve and port carrier. Bank names describe this drawing only.',truck?'head':'');
      items.get(head).group.rotation.z=-side*angle;
      block(head,steel,zero,.238,.119,depth,.022);
      add(head,'cover'+suffix,'Valve cover',[0,.098,0],[side*.04,.19,0],'Encloses the upper valvetrain.');
      block('cover'+suffix,van||gm?black:iron,zero,.224,.083,depth-.011,.026);
      for(let k=-1;k<=1;k++)block('cover'+suffix,steel,[.052*k,.042,0],.011,.013,depth*.77,.004);
      if(!wj&&!truck)for(const x of (ford?[0]:[-.058,.058]))cyl(head,iron,[x,.042,0],.017,depth,'z');
      for(const [j,z] of centers.entries()){
        const i=j+bank*n+1,idx=String(i);
        pistonStudy(idx,j,side);
        const id='plug-'+idx;
        add(head,id,'Spark plug · '+idx,[wj?-.118:0,.089,z],[wj?-.16:0,.105,0],'Ignites mixture at the plug gap. Index is graphical.','cycle');
        cyl(id,ivory,zero,.014,.093);cyl(id,steel,[0,-.033,0],.019,.024,'y',6);
        if(!wj&&!truck){
          const coil='coil-'+idx;
          add(head,coil,'Ignition coil · '+idx,[0,.163,z],[side*.105,.37,0],'Raises ignition voltage for the corresponding plug.',ford?'v8':gm?'ign ignTest':'');
          block(coil,black,zero,.09,.049,.08);cyl(coil,black,[0,-.052,0],.023,.096);
          block(coil,iron,[-.056,.003,0],.06,.025,.042);
          if(gm)bolt(coil,'coil-bolt-'+idx,'Coil retaining bolt · '+idx,[-.068,.019,0],[0,.124,0],'y',
            'Holds this ignition coil at its mounting ear.','ign','coil','Intake manifold cover → coil electrical connector → bolt → lift coil. See the full service procedure.',.014);
        }
      }
    }
    add('engine','intake','Intake manifold',[0,.292,0],[0,.52,0],'Distributes air to the intake ports.',truck?'fuel':van?'bolt':'');
    const mpos=wj?.253:0;
    block('intake',truck?steel:black,[mpos,.035,0],.176,.112,depth*.83,.038);
    for(const z of centers)for(const s of cfg.banks===2?[-1,1]:[1]){
      pipe('intake',truck?steel:rubber,.029,[mpos,.086,z],[s*.176,.089,z],[s*.221,-.015,z],[s*.121,-.124,z]);
    }
    add('intake','throttle','Throttle body',[mpos,.034,-depth*.49],[0,0,-.223],'Meters intake air at the manifold inlet.',van?'remove bolt':wj?'module':'');
    block('throttle',steel,zero,.198,.19,.028,.018);cyl('throttle',iron,[0,0,-.05],.085,.096,'z');
    torus('throttle',chrome,[0,0,-.102],.08,.008,'z');cyl('throttle',gold,[0,0,-.099],.068,.008,'z');
    if(van)for(let j=0;j<4;j++)bolt('throttle','throttle-bolt-'+(j+1),'Throttle mounting bolt · '+(j+1),
      [j%2?.077:-.077,j>1?.075:-.075,-.017],[0,0,-.16],'z','Clamps the throttle body to the upper intake manifold. Drawing indices are not a tightening order.','remove bolt','throttle',
      'Negative cable isolation → resonator removal → release ETC connector and harness clip → four mounting bolts. Inspect the seal.',.013);
    if(wj){
      add('throttle','iac','Idle air control motor',[.117,.016,0],[.144,.08,0],'PCM-operated idle bypass. A code alone cannot establish motor failure.','module power');
      cyl('iac',iron,zero,.041,.108,'x');block('iac',black,[.056,0,.014],.047,.055,.065);
      add('head','ignitionPack','One-piece coil rail',[-.151,.063,0],[-.293,.147,0],'Three coils share one rail with six integral boots. Check the connector at the rear.','coil rail catalog','coilNo');
      block('ignitionPack',black,zero,.098,.071,depth,.023);
      for(const z of centers)cyl('ignitionPack',rubber,[.034,-.05,z],.027,.103);
      for(const z of [-.24,0,.24])block('ignitionPack',rubber,[-.023,.04,z],.096,.07,.153);
      for(let j=0;j<4;j++){
        const z=(j-1.5)*.239;
        cyl('ignitionPack',iron,[.056,0,z],.034,.069);
        bolt('ignitionPack','rail-bolt-'+(j+1),'Coil rail screw · '+(j+1),[.056,.036,z],[0,.157,0],'y',
          'Secures the one-piece rail to the cylinder head. Figure 14 identifies four screws.','rail bolt catalog','rail railNo',
          'Engine off and negative cable isolated per manual. Four mounting screws precede lifting the rail and accessing its rear connector. Boots stay with the rail.',.017);
      }
    }else{
      add('engine','ignitionPack',truck?'Coil pack':'Ignition supply',[.212,.197,.081],[.28,.15,.081],
        truck?'Illustrative shared coil pack and plug leads.':'Functional link to the individual ignition coils. Connector placement is estimated.',truck?'control':gm?'ign':'');
      block('ignitionPack',black,zero,.092,.052,.174);
      for(const z of [-.056,0,.056])for(const s of [-1,1])cyl('ignitionPack',rubber,[s*.021,.042,z],.014,.043);
    }
    add('engine','injectors','Fuel rail and injectors',[.122,.216,0],[.24,.292,.047],'Meters fuel under engine control. Rail layout is a study only.',truck?'fuel':'');
    for(const s of cfg.banks===2?[-1,1]:[1]){
      const x=s===1?0:-.244;
      cyl('injectors',steel,[x,0,0],.015,depth*.946,'z');
      for(const z of centers)cyl('injectors',blue,[x,-.043,z],.013,.084);
    }
    add('engine','accessory','Accessory drive',[0,0,-depth*.5-.055],[0,0,-.318],'Illustrative pulley arrangement. Never route a belt from this model.');
    for(const [x,y,rad] of [[0,-.096,.092],[.117,.104,.055],[-.159,.067,.058]]){
      cyl('accessory',iron,[x,y,0],rad,.057,'z');cyl('accessory',chrome,[x,y,-.031],rad*.53,.012,'z');torus('accessory',black,[x,y,0],rad,.009,'z');
    }
    pipe('accessory',rubber,.012,[-.19,.112,0],[-.014,.15,0],[.129,.156,0],[.17,.091,0],[.056,-.168,0],[-.028,-.183,0],[-.21,.049,0],[-.19,.112,0]);
    add('accessory','alternator','Alternator',[-.202,.077,.091],[-.253,.065,0],'Converts accessory drive rotation into electrical output.');
    cyl('alternator',steel,zero,.093,.145,'z');
    for(let i=0;i<12;i++)cyl('alternator',iron,[.088*sin(PI*i/6),.088*cos(PI*i/6),0],.009,.126,'z');
    add('accessory','waterPump','Coolant pump',[.082,.074,.053],[.143,0,.069],'Circulates coolant. Exact drive configuration is unverified.');
    cyl('waterPump',caseMetal,zero,.073,.079,'z');
    add('engine','map','Manifold pressure input',[.081,.382,.065],[.18,.52,.01],'Pressure feedback concept. Verify sensing strategy and engine code.');
    block('map',black,zero,.09,.039,.046);cyl('map',blue,[0,-.031,0],.011,.035);
    add('engine','ect','Engine coolant sensor',[.166,.085,-.142],[.227,.056,-.083],'Controller temperature input. Do not infer the gauge sender from this fitting.',truck?'temp':'',truck?'ect':'','Do not open a hot cooling system.');
    cyl('ect',gold,zero,.023,.054,'x',6);cyl('ect',black,[.041,0,0],.018,.046,'x');
    if(truck){
      add('engine','tempSender','Gauge temperature sender',[-.162,.123,-.08],[-.23,.076,0],'Separate gauge branch hypothesis. Exact location, sensor and resistance curve require the 1994 cluster diagram.');
      cyl('tempSender',gold,zero,.022,.058,'x',6);cyl('tempSender',iron,[-.042,0,0],.009,.035,'x');
    }

    // Driven axle and transmission topology follow the selected profile.
    const cross=cfg.cross,tx=cross?-.353:0,tz=cross?F+.037:zEngine+depth/2+.31;
    add('power','transmission',cfg.box,[tx,shaftY,tz],cross?[-.554,0,.09]:[0,0,.26],
      truck?'Neutral envelope only. No clutch, converter or ratio assumed.':'Gearbox casing and drive output are conceptual.',gm?'gear':truck?'joint':'layout');
    const shaft=cross?'x':'z',axis=(v,y=0)=>cross?[v,y,0]:[0,y,v];
    cyl('transmission',caseMetal,zero,.18,cross?.371:.579,shaft,fine,.245);
    for(let i=-2;i<=2;i++)cyl('transmission',steel,axis(i*.074),.226-i*.011,.012,shaft);
    block('transmission',iron,[0,-.176,0],.331,.079,.328,.031);
    if(!truck){
      add('transmission','converter','Torque converter',axis(cross?.192:-.29),[0,.36,0],'Fluid coupling between engine and automatic transmission.',gm?'gear':'layout');
      cyl('converter',steel,zero,.209,.096,shaft);torus('converter',iron,zero,.169,.047,shaft);
    }
    add('transmission','mount','Transmission mount',cross?[-.202,.167,0]:[0,-.187,.167],[-.23,.126,0],
        'Isolates vibration and carries reaction forces between the gearbox and body.',kia?'mount':'');
    block('mount',iron,[0,-.018,0],.234,.027,.137);
    // Open sleeve keeps the through-bolt on the same axis as the bushing.
    const sleeve=(mat,start,end,length)=>{
      const contour=new T.Shape();contour.absarc(0,0,end,0,2*PI,false);
      const hole=new T.Path();hole.absarc(0,0,start,0,2*PI,true);contour.holes.push(hole);
      const geometry=new T.ExtrudeGeometry(contour,{depth:length,curveSegments:fine,bevelEnabled:false});
      artist('mount').add(geometry.translate(0,.054,-length/2),mat);
    };
    sleeve(chrome,.015,.023,.147);sleeve(rubber,.023,.056,.127);sleeve(steel,.056,.064,.121);
    for(const side of [-1,1]){
      torus('mount',iron,[0,.054,.059*side],.063,.004,'z');
      block('mount',iron,[side*.046,.008,0],.022,.036,.097);
      cyl('mount',steel,[side*.093,-.004,0],.014,.004);
    }
    if(kia)bolt('mount','mount-bolt','Transaxle bracket through-bolt A',[0,.054,-.079],[0,0,-.231],'z',
      'Retains the transaxle mounting bracket at the isolator. Distinguish the engine-side bracket and subframe hardware.','mount','mount',
      'Professional lifting work. Follow removal steps 1–20 including disconnections, axle separation, subframe support and engine mount work. Step 21 identifies the ground cable before this bolt.',.026);
    add('power','starter','Starter motor',[tx+.159,.469,tz-.179],[.218,-.17,.08],'Cranks the engine through a pinion. Supply and start request are separate.',van?'start':truck?'starterChart interlockStudy':'');
    cyl('starter',iron,zero,.072,.21,shaft);cyl('starter',steel,[0,.079,0],.042,.13,shaft);
    // Share the two cable attachment points across assembly parents. The
    // intermediate curve and hardware dimensions are illustrative.
    const selectorOrigin=V(0,.511,.016),clipSeat=V(-.068,.018,0);
    if(cross){
      if(kia){
        const origin=V(tx+.035,shaftY+.254,tz+.116);
        const local=p=>p.clone().sub(origin).toArray();
        const retainer=local(V(-.155,.56,F+.673)),end=local(selectorOrigin.clone().add(clipSeat));
        add('transmission','manualLever','Transaxle manual lever',[.035,.234,.116],[-.16,.115,-.073],
          'The automatic transaxle end of the cable. Compare its position with the cabin selection under controlled service conditions.','selectorLayout selectorService');
        block('manualLever',steel,[0,0,-.046],.041,.012,.129);
        cyl('manualLever',iron,[0,-.017,-.095],.023,.061);
        cyl('manualLever',chrome,[0,.014,0],.006,.037);
        add('transmission','cable','Range selector cable',[.035,.254,.116],[-.12,.186,0],
          'Connects the cabin selector to the transaxle lever. The illustrated curve does not establish routing or free play.','selectorLayout selectorService selectorCatalog');
        torus('cable',gold,[0,-.007,0],.013,.006);
        cyl('cable',chrome,[0,-.007,.046],.006,.074,'z');
        add('cable','cableBoot','Cable boot',[0,-.007,.102],[.098,0,.043],'Flexible cover shown at the transmission end. The inspection calls for a damage check.','selectorService');
        cyl('cableBoot',rubber,zero,.012,.068,'z');
        for(let j=-3;j<=3;j++)torus('cableBoot',black,[0,0,j*.009],.012,.0035,'z');
        pipe('cable',black,.01,[0,-.007,.135],[.012,-.014,.22],retainer,
          [retainer[0]+.03,retainer[1]-.025,retainer[2]+.16],[end[0],end[1],end[2]-.25],[end[0],end[1],end[2]-.108]);
        cyl('cable',chrome,[end[0],end[1],end[2]-.059],.0055,.108,'z');
        torus('cable',gold,end,.012,.005,'x');
        add('cable','cablePlate','Shift cable retainer',retainer,[0,-.13,.12],
          'Body pass-through for the cable. The two retaining nuts have a separate specification from the adjusting nut.','selectorLayout selectorService');
        block('cablePlate',steel,zero,.145,.065,.01);
        cyl('cablePlate',rubber,zero,.025,.034,'z');
        for(const side of [-1,1]){
          const id='cable-'+(side<0?1:2)+'-nut';
          cyl('cablePlate',iron,[side*.052,0,.008],.005,.032,'z');
          bolt('cablePlate',id,'Cable retainer nut '+(side<0?1:2),[side*.052,0,.006],[0,0,.091],'z',
            'Retains the cable plate at the body opening.','selectorService','cableRetainer',
            'Professional service only. Secure the vehicle. Step 8 follows separation of both cable ends. Match retainer A and nuts B.',.011);
          items.get(id).mates=['cablePlate','body'];
        }
        bolt('manualLever','adjust-nut','Cable adjusting nut',[0,.02,0],[0,.116,0],'y',
          'Secures the adjusted cable end at the transaxle manual lever.','selectorService selectorLayout','cableAdjust',
          'Professional adjustment only. Secure against movement. Confirm both Neutral positions and the complete free-play procedure before interpreting this reference.',.012);
        items.get('adjust-nut').mates=['manualLever','cable'];
      }else{
        add('transmission','cable','Range selector cable',[.035,.186,.131],[-.12,.186,0],'Links shifter movement to the transmission selector. Verify each cable end and retention before interpreting range.',gm?'gear':'');
        pipe('cable',black,.017,zero,[.081,.075,.19],[.169,.067,.58],[.275,.112,-tz+.059]);
        torus('cable',gold,zero,.032,.01);
      }
      add('transmission','diff','Final drive',[-.017,-.06,.044],[.135,-.25,.29],'Distributes torque through front half-shafts.',gm?'gear':'');
      cyl('diff',steel,zero,.143,.18,'x');
      for(const s of [-1,1]){
        const id=s===1?'cv-right':'cv-left',end=s*shell.axles.trackFront*B.SX-tx;
        add('power',id,(s===1?'Right':'Left')+' CV shaft',[tx,h,F],[s*.44,-.24,.04],'Transfers torque while allowing steering and suspension travel.',kia?'mount':'');
        cyl(id,steel,[end/2,0,0],.024,Math.abs(end),'x');
        for(const u of [.18,.84])for(let j=-2;j<=2;j++)cyl(id,black,[end*u+.018*j,0,0],.059-.004*Math.abs(j),.016,'x');
      }
    }else if(truck){
      const axle=typeof module!=='undefined'?require('./mazda-axle.js'):root.MazdaAxle;
      axle.build({T,B,quality,profile,shell,items,add,artist,block,cyl,torus,pipe,bolt,M,iron,steel,chrome,black,rubber,gold,fine,R,h,tz,zero});
    }else{
      const joint=(tz+.24+R)/2;
      add('power','shaft','Propeller shaft',[0,h,joint],[0,-.27,.43],'Transfers power toward the rear axle. Transfer hardware omitted until the drive option is known.','layout');
      for(const sign of [-1,1])cyl('shaft',iron,[0,0,sign*(R-joint)*.5],.048,R-joint-.064,'z');
      add('shaft','joint','Universal joint',zero,[.234,-.11,0],'Allows changing shaft angle. Orientation is critical.');
      cyl('joint',steel,zero,.076,.106,'z');cyl('joint',chrome,zero,.035,.181,'x');cyl('joint',chrome,zero,.035,.181,'y');
      add('power','diff','Rear differential',[0,h,R],[0,-.256,.69],'Divides input torque between rear wheels. Gear ratio remains unconfirmed.');
      artist('diff').oval(iron,zero,.182,.156,.187);cyl('diff',steel,[0,0,.155],.126,.037,'z');
    }
    add('chassis','rails',pickup?'Longitudinal frame rails':'Floor reinforcements',zero,[0,-.13,0],'Representative primary load paths. Never use the rendering to choose jack or stand points.','layout lift');
    for(const s of [-1,1]){
      const x=s*(pickup?.42:.515);
      if(ford){
        // Closed rail study, with clearance for the live axle.
        block('rails',iron,[x,.47,(F-L*.46)/2],.086,.115,F+L*.46);
        block('rails',iron,[x,.47,(F+R-.63)/2],.086,.115,R-.63-F);
        pipe('rails',iron,.06,[x,.47,R-.63],[x,.61,R-.38],[x,.63,R],[x,.61,L*.46]);
      }else if(truck){
        // Sweep a channel section over the axle rise. Leave the centerline
        // open for the shaft. The support has its own crossmember.
        const path=new T.CatmullRomCurve3([[.37,.414,-L*.459],[.42,.438,F],[.42,.423,F+.334],
          [.42,.42,-.3],[.42,.515,.18],[.42,.584,R-.55],[.42,.592,R],[.42,.598,R+.55],[.41,.568,L*.453]].map(([v,y,z])=>V(s*v,y,z)));
        const section=[[-.056,-.052],[.008,-.052],[.008,.052],[-.056,.052],[-.056,.044],[0,.044],[0,-.044],[-.056,-.044]];
        for(const [i,start] of section.entries()){
          const end=section[(i+1)%section.length];
          artist('rails').patch(iron,48,1,(u,v)=>{
            const pt=path.getPoint(u),[dx,dy]=v?end:start;
            return [pt.x+s*dx,pt.y+dy,pt.z];
          });
        }
      }else{
        pipe('rails',iron,.046,[x*.83,.414,-L*.459],[x,.438,F],[x,.349,0],[x,.478,R],[x*.87,.417,L*.453]);
        block('rails',rubber,[s*.291,.373,(F+R)/2],.508,.064,R-F-.22);
      }
    }
    if(pickup){
      for(const [z,y] of [[F+.334,.414],[R-.35,.589],[R+.66,.58]])block('rails',iron,[0,y,z],.842,.066,.074);
    }else for(const z of [F+.334,(F+R)*.5,R-.35])block('rails',iron,[0,.354,z],1.032,.066,.088);
    for(const front of [true,false]){
      const a=front?'front':'rear',z=front?F:R,track=shell.axles[front?'trackFront':'trackRear']*B.SX,sg=front?-1:1;
      const title=front?'Front':'Rear',ax=a+'Axle',axRef=truck?a:'layout';
      if(truck&&!front)continue; // Rear beam, brake and wheel nodes are built as one coordinated study.
      add('chassis',ax,title+' · '+cfg[a],[0,h,z],[0,-.165,.255*sg],cfg[a]+'. Link lengths and attachment points are illustrative.',axRef);
      block(ax,iron,[0,.016,0],.974,.067,.112);
      if(wj||(!front&&(van||ford)))cyl(ax,iron,zero,.051,track*2,'x');
      if(front){
        add(ax,'steering',wj||truck?'Steering linkage':'Steering rack',[0,.038,.131],[0,-.09,.188],'Links steering input to the front wheel ends.');
        cyl('steering',steel,zero,.023,track*1.94,'x');cyl('steering',iron,zero,.047,.62,'x');
        if(kia)bolt(ax,'sub-bolt','Subframe mounting bolt · example',[.418,-.047,0],[0,-.162,0],'y','Representative attachment of front subframe to body. Count and position unverified.','mount lift','sub',
          'See powertrain removal steps 1–19. Wheel, suspension, steering and shaft disconnections precede supported subframe removal. Do not work below an unsupported load.');
      }
      for(const s of [-1,1]){
        const left=s<0,side=left?'left':'right',pos=title+' '+side,tag=a+'-'+side,x=track*s;
        const corner=tag+'-links';
        add(ax,corner,pos+' links',[x*.77,0,0],[s*.241,.013,0],'Locates the wheel relative to the body.',axRef);
        if(ford&&!front){
          for(let i=0;i<3;i++){
            const a=.54-i*.091,y=-.075-i*.018;
            pipe(corner,iron,.014,[0,y+.126,-a],[0,y+.035,-a*.52],[0,y,0],[0,y+.035,a*.52],[0,y+.126,a]);
          }
        }else for(const q of [-1,1])pipe(corner,iron,.024,[-s*(front&&truck?.66:.275),.032,q*.205],[s*.016,-.044,q*.071],[s*.104,-.04,0]);
        if(!front&&!van&&!wj&&!ford)pipe(corner,steel,.027,[-.042*s,.017,-.405],[0,0,-.14],[s*.125,0,0]);
        if(wj)pipe(corner,iron,.024,[0,0,0],[-s*.155,.122,-sg*.329]);
        const damper=tag+'-damper';
        add(corner,damper,pos+' spring and damper',[0,.157,0],[0,.268,0],'Controls wheel movement. Stored springs can cause severe injury. Do not disassemble from this view.',axRef);
        cyl(damper,iron,[0,-.075,0],.035,.205);cyl(damper,chrome,[0,.08,0],.016,.146);
        if(!ford||front)artist(damper).bead(steel,.011,u=>[.067*cos(u*PI*11),.249*u-.109,.067*sin(u*PI*11)],60);
        const end=tag+'-end';
        add('rolling',end,pos+' wheel end',[x,h,z],[s*.572,0,sg*.145],'Explode to separate the wheel from the brake study.');
        const wheel=tag+'-wheel';
        add(end,wheel,pos+' wheel',zero,[s*.342,0,0],ford?'Six-lug illustration only. Confirm wheel pattern, placard and hardware before using the guide.':'Tire envelope from the selected profile. Verify placard and fitted tire. Decorative lug pattern conveys no torque or count.');
        const mesh=shell.wheel.clone();mesh.scale.set(s,1,1);items.get(wheel).group.add(mesh);
        if(ford)for(const [i,[lx,ly,lz]] of shell.lugSeats.entries()){
          const id=tag+'-'+(i+1)+'-nut';
          bolt(wheel,id,pos+' wheel nut · '+(i+1),[s*lx,ly,lz],[s*.12,ly*1.7,lz*1.7],'x',
            'Illustrative six-lug wheel attachment. Index is a drawing position, never a tightening sequence.','wheel lift','lug',
            'Identify the wheel and hardware before service. Follow all support and tightening instructions on pp. 155–161. Never rely on a jack alone.',.011);
          items.get(id).mates=[wheel,end];
        }
        const brake=tag+'-brake';
        add(end,brake,pos+' brake disc',[-s*.108,0,0],[s*.085,0,0],'Friction braking concept. Confirm installed brake and parking hardware.');
        if(front&&!pickup){
          const fleet=typeof module!=='undefined'?require('./fleet-assemblies.js'):root.FleetAssemblies;
          fleet.frontBrake({T,B,cfg,quality,items,add,artist,block,cyl,torus,pipe,bolt,M,iron,steel,chrome,black,rubber,gold,caseMetal,fine,tag,pos,s,r,brake,zero});
        }else if(kia&&!front){
          const disc=tag+'-rotor';
          items.get(brake).refs=['brakeSystem','brakeSpec','rearRotorSpec'];
          items.get(brake).role='Rear solid disc and drum-in-hat parking brake. Archive disc 302 × 11 mm. Confirm installed hardware.';
          add(brake,disc,pos+' · Solid rotor',[0,0,0],[s*.062,0,0],
            'Archive rear disc 302 mm outer diameter, 11 mm thick, solid. Brochure lists 11.9 in. Hat, bore and parking-drum geometry estimated. Illustrative mesh follows the archive diameter and thickness.','brakeSystem brakeSpec rearRotorSpec','rearDisc');
          items.get(disc).identityGrade='B';
          items.get(disc).rotorDimensions={diameter:302,thickness:11};
          cyl(disc,steel,zero,.151*B.STAGE,.011*B.STAGE,'x');
          cyl(disc,iron,[s*.018,0,0],.078*B.STAGE,.042*B.STAGE,'x');
          const cal=tag+'-caliper';
          add(brake,cal,pos+' caliper',[0,.025,.132],[0,.145,.117],'Pads clamp the rotor. No hydraulic service steps are implied.');
          block(cal,caseMetal,zero,.096,.156,.083,.028);
          for(const b of [-1,1])block(cal,rubber,[b*.023,0,-.029],.016,.129,.061);
        }else{
          cyl(brake,steel,zero,r*.527,.024,'x');cyl(brake,iron,[s*.023,0,0],r*.25,.071,'x');
          torus(brake,chrome,zero,r*.486,.008,'x');
          const cal=tag+'-caliper';
          add(brake,cal,pos+' caliper',[0,.025,r*.438],[0,.145,.117],'Pads clamp the rotor. No hydraulic service steps are implied.');
          block(cal,caseMetal,zero,.096,.156,.083,.028);
          for(const b of [-1,1])block(cal,rubber,[b*.023,0,-.029],.016,.129,.061);
        }
      }
    }

    const radiator=-L/2+.182;
    add('thermal','radiator','Radiator',[0,.571,radiator],[0,0,-.613],'Liquid-to-air heat exchanger. Never open a hot system.');
    block('radiator',iron,zero,1.079,.476,.053);
    for(let j=-17;j<=17;j++)block('radiator',steel,[j*.029,0,-.031],.009,.423,.012,.002);
    for(const s of [-1,1])block('radiator',black,[s*.53,0,0],.063,.498,.085);
    add('radiator','fan','Fan and shroud',[0,0,.076],[0,0,.212],'Moves air across the heat exchanger. Fan count and relay strategy require equipment confirmation.',gm?'fan':van?'fuse':'');
    torus('fan',black,zero,.213,.021,'z');cyl('fan',iron,zero,.052,.066,'z');
    for(let j=0;j<7;j++)artist('fan').add(new T.BoxGeometry(.057,.182,.02).rotateY(.41).translate(0,.111,0).rotateZ(j*PI*2/7),black);
    add('radiator','condenser','A/C condenser',[0,0,-.055],[0,0,-.171],'Rejects heat from refrigerant. Sealed system, professional service only.');
    block('condenser',caseMetal,zero,.943,.344,.035);
    for(let j=-6;j<=6;j++)cyl('condenser',iron,[0,j*.024,-.02],.006,.924,'x');
    add('thermal','hoses','Radiator hoses',zero,[.326,0,-.401],'Conceptual hot and return runs. Hose geometry is not an installation reference.');
    for(const s of [-1,1])pipe('hoses',rubber,.031,[s*.5,.564+s*.137,radiator],[s*.43,.602+s*.126,F-.172],[xEngine+s*.141,engineY+.022+s*.123,zEngine]);
    add('thermal','exhaust','Exhaust line',zero,[.274,-.401,.313],'Routing and converter positions are estimated. Hot surfaces and carbon monoxide hazard.',wj?'oxygen':'');
    add('exhaust','manifold','Exhaust manifold',zero,[.26,.151,-.37],'Collects hot gases from exhaust ports. No heat shield removal is shown.',wj?'oxygen':'');
    const pipes=wj?2:cfg.banks;
    for(let j=0;j<pipes;j++){
      const x=wj?.215+j*.179:cross?.072+j*.163:(j?-.278:.258),z=zEngine+(wj?(j?.18:-.18):cross?(j?.19:-.19):0);
      for(let k=0;k<(wj?3:n);k++)pipe('manifold',caseMetal,.024,
        [cross?(k-(n-1)/2)*pitch+xEngine:x,engineY+.078,z+(cross?0:(k-1)*pitch)],[x,.495,z+.035*k],[x,.264,z+.176]);
      const cat='cat-'+(j+1);
      add('exhaust',cat,wj?(j?'Rear branch catalyst':'Front branch catalyst'):'Catalyst study '+(j+1),[x,.249,z+.375],[(j?1:-1)*.149,-.154,0],'Exhaust treatment. Quantity and layout must be checked against the emissions package.',wj?'oxygen':'');
      cyl(cat,steel,zero,.078,.246,'z');for(const sign of [-1,1])torus(cat,iron,[0,0,sign*.103],.079,.007,'z');
      if(pickup)pipe('exhaust',caseMetal,.029,[x,.264,z+.176],[x,.249,z+.386],[.176,.241,-.081],[.212,.26,R-.762]);
      else pipe('exhaust',caseMetal,.032,[x,.264,z+.176],[x,.249,z+.386],[.174,.225,.411],[.173,.261,R-.19]);
      if(wj)for(const down of [0,1]){
        const i=j*2+down;
        const number=['56028995AA','56028997AA','56028994AA','05139021AA'][i];
        const sensor='o2-'+(i+1);
        add(cat,sensor,(j?'Rear':'Front')+' branch · '+(down?'downstream':'upstream')+' O₂',[.056,.053,down?.14:-.14],[.136,.095,down?.178:-.178],
          'Catalog listing '+number+'. Verify the actual sensor, emissions label and supersession. Position markers follow the reported split exhaust.','oxygen'+(i===3?' heater':''));
        cyl(sensor,chrome,zero,.022,.092);cyl(sensor,gold,zero,.027,.026,'y',6);
      }
    }
    add('exhaust','silencer','Muffler and outlet',pickup?[.212,.26,R-.561]:[.174,.261,R],[.147,-.14,.192],'Attenuates exhaust sound before discharge.');
    block('silencer',steel,zero,pickup?.19:.286,.145,.429,.057);
    if(pickup)pipe('silencer',caseMetal,.029,[0,0,.182],[0,.074,.352],[0,.216,.513],[0,.216,.641],[.021,.058,.853],[.104,0,L/2-R+.561]);
    else pipe('silencer',caseMetal,.036,[0,0,.182],[.081,.068,.348],[.191,0,L/2-R]);
    add('fuel','tank','Fuel tank',pickup?[-.23,.323,R-.648]:[-.142,.358,R-.506],[0,-.156,.184],'Stores fuel. Shape and sender opening are estimated. No cutout or access point is specified.',truck?'fuel':'');
    block('tank',iron,zero,pickup?.236:.742,.215,pickup?.79:.563,.068);
    for(const z of [-.168,.168])block('tank',steel,[0,-.102,z],pickup?.24:.727,.029,.035);
    add('tank','pump','In-tank pump module',[.071,.05,0],[0,.338,0],'Supplies fuel. Electricity, pressure and vapor hazards require the exact service procedure.',truck?'fuel':'');
    cyl('pump',ivory,zero,.069,.176);cyl('pump',blue,[0,.072,0],.088,.033);torus('pump',steel,[0,.067,0],.089,.009);
    add('pump','sender','Fuel level sender',[-.059,-.038,0],[-.158,0,0],'Float position changes the level signal. Sender calibration and wiring are unknown.');
    pipe('sender',chrome,.006,zero,[-.027,.005,-.079],[-.05,.033,-.14]);cyl('sender',rubber,[-.05,.033,-.144],.024,.062,'x');
    add('electrical','battery','Battery',[-W*.323,.709,F-.181],[-.415,.192,-.191],'Energy source for the vehicle. Verify installed group size and polarity.',van?'start':'');
    block('battery',black,zero,.249,.209,.302,.021);block('battery',rubber,[0,.113,0],.263,.036,.316);
    for(const s of [-1,1]){
      const id=s<0?'negative':'positive';
      add('battery',id,s<0?'Negative terminal':'Positive terminal',[s*.084,.14,0],[s*.118,.135,0],'Cable clamp location and orientation are illustrative.',van&&s<0?'bolt':'');
      cyl(id,chrome,zero,.027,.04);block(id,s<0?iron:red,[0,.006,.032],.053,.029,.076);
      if(s<0&&van)bolt(id,'clamp-nut','Negative cable nut',[0,.026,.052],[0,.08,0],'y','Clamps the negative cable terminal.','bolt','negative','See final step of throttle body installation. Check battery safety first.',.012);
    }
    function unit(parent,id,name,point,delta,role,ref='',size=[.154,.116,.165],mat=iron){
      add(parent,id,name,point,delta,role,ref);
      const [x,y,z]=size;
      block(id,mat,zero,x,y,z);block(id,black,[0,y*.47,0],x+.006,.025,z+.006);
      for(let j=-1;j<=1;j++)block(id,steel,[x*.52,0,j*z*.244],.019,y*.43,z*.131,.003);
    }
    unit('electrical','distribution',van?'TIPM':'Power distribution',[truck?-W*.326:W*.326,.772,F+(truck?.212:-.113)],[.421,.18,-.274],'Select a circuit to see available protection references. Verify the actual cover.',van?'tipm fuse':truck?'panelMap panelSide':'',[.237,.133,.331],rubber);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)block('distribution',[blue,gold,red][j],[-.064+j*.063,.09,-.116+i*.076],.037,.032,.041,.005);
    unit('distribution','fuelRelay','Fuel pump relay function',[.084,.089,.083],[.17,.115,0],'Functional switching point. A separate removable relay is not assumed.',truck?'fuel':'',[.061,.06,.059],blue);
    unit('distribution','fanRelay','Cooling relay function',[-.084,.089,-.092],[-.148,.148,0],'Fan control switching. Relay count and serviceability vary.',gm?'fan':'',[.062,.057,.055]);
    unit('electrical','pcm','Powertrain control',[.399,.753,F+.517],[.33,.347,.153],'Controller inputs and outputs. Confirm exact module, connector and calibration.',truck?'control':wj?'module power':'',[.236,.079,.189],steel);
    unit('electrical','ground','Main return',[-.481,.483,F+.372],[-.37,.257,.213],'Illustrative return to battery negative. No ground stud identification.','',[.064,.038,.083]);
    pipe('ground',rubber,.018,zero,[.038,.168,-.095],[.153,.176,-.179]);
    unit('electrical','abs','ABS hydraulic unit',[-.473,.737,F+.359],[-.417,.243,.226],'Brake hydraulic control. No opening, probing or bypassing.',kia?'hecu':van?'fuse':'');
    for(let j=0;j<4;j++)pipe('abs',steel,.007,[-.054+.035*j,.049,0],[-.056+.035*j,.136,0],[.013*j,.158,.124]);
    unit('body','lamp','Passenger front lamp',[W*.387,.764,-L*.469],[.045,.012,-.044],'Lamp and pigtail study. Confirm socket and bulb.','',[.202,.084,.114],ivory);
    const dash=F+.673;
    add('cabin','booster','Brake assist unit',[-.356,.684,dash-.168],[-.389,0,-.263],'Brake assist source. Verify the installed design before diagnosis.');
    cyl('booster',black,zero,.139,.11,'z');cyl('booster',steel,[0,0,-.11],.046,.174,'z');
    unit('cabin','cluster','Instrument cluster',[-.326,.916,dash],[-.17,.34,-.335],'Indication, power and return paths. Use a matching cluster diagram.','',[.329,.115,.101]);
    for(let j=0;j<3;j++)torus('cluster',chrome,[(j-1)*.094,0,.055],.039,.004,'z');
    unit('cabin','ignition','Start request',[-.267,.731,dash+.08],[-.113,.077,-.266],'Request or authorization function. Hardware depends on installed options.','',[.066,.067,.056]);
    unit('cabin','brakeSwitch','Brake pedal switch',[-.314,.559,dash],[-.25,-.157,-.116],'Brake pedal input. Lamp operation alone cannot confirm every channel. Shift-lock release also depends on this input.',kia?'signals stop shift sc098 stopLampDiagram shiftDiagram':'',[.055,.064,.051]);
    pipe('brakeSwitch',iron,.013,zero,[0,-.111,.061],[0,-.147,.142]);block('brakeSwitch',black,[0,-.147,.142],.098,.021,.054);
    unit('cabin','blower',van?'Rear blower':'HVAC blower',[.442,.631,van?R:dash],[.221,-.151,0],'Motor and housing study.',van?'fuse':'');
    cyl('blower',black,[0,.076,0],.099,.108);
    unit('cabin','window','Driver window regulator',[-W*.432,.63,-.221],[-.544,0,0],'Converts motor rotation into glass travel. Support glass before door service.','',[.064,.093,.126]);
    for(const u of [-1,1])pipe('window',steel,.011,[0,-.184,u*.196],[0,0,0],[0,.185,-u*.196]);
    unit('cabin','lock','Door lock actuator',[-W*.43,.749,.103],[-.493,.134,.156],'Moves the latch or lock mechanism.','',[.053,.116,.073]);
    unit('cabin','dome','Interior light',[0,shell.height*.95,0],[0,.307,.068],'Passenger compartment lighting load.','',[.112,.024,.073],ivory);
    unit('body','stopLamp','Rear stop lamp',[-W*.431,.778,L*.475],[-.043,.012,.035],'Brake lamp branch, distinct from interlock feedback.','',[.112,.128,.056],red);
    if(kia){
      add('cabin','selector','Range selector',selectorOrigin.toArray(),[.11,.227,.324],
        'Automatic selector. The lock controls release from Park. The cable carries lever movement to the transaxle. Gate, pivots and connector position are estimates. Never force the lever.',
        'selectorLayout selectorService selectorCatalog shiftDiagram shift');
      const detail=(id,name,at,delta,role,refs='selectorCatalog')=>add('selector',id,name,at,delta,role,refs);
      for(const s of [-1,1]){
        block('selector',iron,[s*.043,.003,0],.012,.122,.144);
        for(const z of [-.062,0,.062])block('selector',steel,[s*.05,-.013,z],.006,.09,.008);
        block('selector',iron,[0,.021,s*.068],.08,.084,.011);
      }
      detail('selectorBase','Selector base plate',[0,-.062,0],[0,-.157,0],'Supports the lever housing and mounting ears.');
      block('selectorBase',black,zero,.12,.016,.204);
      for(let i=0;i<4;i++){
        const x=i%2?.077:-.077,z=i<2?-.084:.084,id='selector-bolt-'+(i+1);
        block('selectorBase',iron,[x*.79,0,z],.045,.014,.035);
        torus('selectorBase',steel,[x,0,z],.012,.005);
        bolt('selector',id,'Selector mounting bolt '+(i+1),[x,-.054,z],[x*.64,.153,z*.67],'y',
          'One of four bolts securing the selector assembly to the floor. Position numbers are illustrative.','selectorService selectorLayout','selectorMount',
          'Secure against movement. Removal steps 1–5 cover the knob, console, sports mode connector and cable retention before the four bolts in step 6. Use the complete service procedure.',.011);
        items.get(id).mates=['selectorBase','body'];
      }
      detail('selectorRod','Gear shift lever',[0,-.018,0],[0,.137,0],'Transfers knob movement to the pivot. The Park-lock demo illustrates release without specifying actual gate travel.');
      cyl('selectorRod',chrome,[0,.11,0],.009,.218);
      cyl('selectorRod',steel,zero,.025,.057,'x');
      cyl('selectorRod',black,[0,.044,0],.017,.06);
      detail('selectorKnob','Shift lever knob',[0,.205,0],[0,.288,0],'Finish and color package are unconfirmed. Check trim before choosing a knob.','selectorLayout selectorCatalog');
      cyl('selectorKnob',chrome,[0,-.031,0],.019,.038,'y',fine,.014);
      artist('selectorKnob').oval(black,zero,.032,.043,.047);
      artist('selectorKnob').oval(steel,[0,.027,-.004],.027,.019,.04);
      torus('selectorKnob',gold,[0,-.041,0],.016,.0018);
      detail('selectorGate','Shift indicator assembly',[0,.071,0],[0,.054,0],'Surrounds the lever. The opening is schematic and does not specify the gate pattern.');
      for(const s of [-1,1]){
        block('selectorGate',black,[s*.039,0,0],.039,.018,.174);
        block('selectorGate',black,[0,0,s*.073],.052,.018,.028);
        block('selectorGate',chrome,[s*.022,.009,0],.004,.003,.121);
        block('selectorGate',chrome,[0,.009,s*.059],.044,.003,.004);
      }
      detail('selectorShaft','Lever pivot shaft',[0,-.018,0],[.267,0,0],'Illustrative pivot axis. Confirm the retention design.');
      cyl('selectorShaft',chrome,zero,.008,.142,'x');cyl('selectorShaft',iron,[.071,0,0],.013,.007,'x');
      detail('selectorLink','Engaging lever',[-.057,-.018,0],[-.113,0,0],'Schematic coupling between the pivot and cabin cable end.');
      block('selectorLink',blue,[0,.016,0],.012,.057,.024);
      cyl('selectorLink',steel,[-.012,.036,0],.006,.034,'x');
      detail('selectorClip','Cable snap pin',clipSeat.toArray(),[-.224,.061,0],'Cabin end retention study. Match clip A in removal step 5.','selectorService selectorCatalog');
      pipe('selectorClip',gold,.0025,[-.012,-.015,.004],[-.012,.014,.004],[-.012,.019,0],[-.012,.014,-.004],[-.012,-.015,-.004]);
      detail('cableClamp','Shift cable clamp',[-.068,.018,-.108],[-.147,0,-.134],'Retains the cable casing at the selector. See clamp B in step 5.','selectorService');
      block('cableClamp',iron,[.01,-.029,0],.026,.045,.018);torus('cableClamp',steel,zero,.014,.005,'z');
      for(const id of ['selectorClip','cableClamp'])Object.assign(items.get(id),{hardware:true,mates:['cable',id==='selectorClip'?'selectorLink':'selectorBase'],access:'Have a technician secure the vehicle and identify cabin cable retention after console access. No bypass or forced travel.'});
      detail('shiftLock','Shift-lock actuator',[.006,-.01,-.094],[0,.049,-.195],'Solenoid for Park release. Separate from the key solenoid. Brake-pedal input is required before release. Never bypass or force it.','shiftDiagram selectorCatalog shift signals stop sc098 stopLampDiagram');
      cyl('shiftLock',steel,zero,.016,.052);cyl('shiftLock',gold,[0,.034,0],.006,.03);
      for(const y of [-.022,.022])cyl('shiftLock',black,[0,y,0],.017,.006);
      detail('lockHolder','Solenoid holder',[.006,-.026,-.094],[.115,-.07,-.12],'Retains the shift-lock actuator.');
      torus('lockHolder',iron,zero,.02,.004);block('lockHolder',iron,[0,0,.025],.032,.01,.012);
      detail('lockCam','Shift-lock cam',[.006,.044,-.094],[-.091,.115,-.149],'Cam associated with the Park lock. Contact profile and release travel are unknown.');
      cyl('lockCam',blue,zero,.015,.021,'x');block('lockCam',blue,[0,0,.019],.015,.01,.035);
      detail('parkSwitch','Park position switch',[.043,.041,.021],[.121,.061,.065],'Reports Park through F06. The destination depends on Smart Key equipment.','shiftDiagram');
      block('parkSwitch',black,zero,.023,.023,.038);block('parkSwitch',red,[0,.014,0],.013,.007,.012);
      detail('sportSwitch','Sport mode switch housing',[.057,.014,0],[.146,.005,-.048],'Select, upshift and downshift share a return on the diagram.','shiftDiagram selectorCatalog');
      block('sportSwitch',blue,zero,.014,.047,.087);
      for(const z of [-.026,0,.026])block('sportSwitch',black,[.008,0,z],.009,.025,.012);
      detail('shiftConnector','F06 selector connector',[-.059,.014,.047],[-.169,.018,.117],'Shared interface for separate solenoid, Park and sport switch circuits. Connector face and harness orientation unconfirmed.','shiftDiagram selectorService');
      block('shiftConnector',ivory,zero,.024,.025,.052);
      block('shiftConnector',ivory,[0,.014,0],.021,.007,.019);
      for(const z of [-3,-2,-1,0,1,2,3])for(const y of [-1,1])if(y<0||Math.abs(z)>1)
        block('shiftConnector',black,[-.012,y*.005,z*.0066],.002,.006,.004,.0004);
      detail('returnSpring','Selector return spring',[.028,-.018,0],[.092,.046,.018],'Illustrative return spring beside the pivot. Free length and rate are unverified.');
      torus('returnSpring',steel,zero,.012,.0016,'x');
      detail('selectorBushing','Pivot bushings',[0,-.018,0],[0,-.092,.04],'Illustrative rubber bushings at the lever pivot. Confirm the retention design.');
      torus('selectorBushing',rubber,[-.034,0,0],.011,.0034,'x');
      torus('selectorBushing',rubber,[.034,0,0],.011,.0034,'x');
    }else if(cross){
      unit('cabin','selector','Range selector',[0,van?.746:.511,van?dash:.016],[.11,.227,.324],'Selects transmission range. Gate shape is schematic.',gm?'gear':'');
      cyl('selector',chrome,[0,.138,0],.017,.146);artist('selector').oval(black,[0,.212,0],.052,.046,.062);
      add('selector','shiftLock','Shift-lock actuator',[.081,0,0],[.259,.088,0],'Permits or blocks lever travel. Never bypass or force it.');
      cyl('shiftLock',steel,zero,.032,.087,'x');cyl('shiftLock',gold,[-.056,0,0],.012,.049,'x');
    }
    for(const batch of draw.values())batch.finish();
    art.updateMatrixWorld(true);
    const world=new Map();
    for(const item of items.values()){
      item.group.traverse(o=>{
        if(!o.isMesh||o.userData.owner)return;
        let a=o;while(a&&!a.userData.part)a=a.parent;
        o.userData.owner=a.userData.part;
        o.material=o.material.clone();
        o.userData.finish={opacity:o.material.opacity,transparent:o.material.transparent,depth:o.material.depthWrite};
        parts.push(o);
      });
      world.set(item.id,item.group.getWorldPosition(V()));
    }
    for(const part of items.values())if(part.rotorDimensions)
      part.renderedRotor=measureRotor(T,B,parts.filter(o=>o.userData.owner===part.id),world.get(part.id));
    const ancestry=new Map();
    for(const item of items.values())ancestry.set(item.id,[...(ancestry.get(item.parent)||[]),item.id]);
    const path=id=>ancestry.get(id)||[];
    const within=(id,base)=>path(id).includes(base);
    // Suspension views include the wheel-end brakes and corresponding
    // drive components without reparenting them or changing service scopes.
    const context=new Map();
    if(kia)context.set('cable',['selector','manualLever']);
    for(const end of ['front','rear']){
      const axle=end+'Axle';
      const targets=[end+'-left-brake',end+'-right-brake'];
      if(end==='front'&&cross)targets.push('cv-left','cv-right','diff');
      if(end==='rear'&&!cross)targets.push('diff');
      context.set(axle,targets.filter(k=>items.has(k)&&!within(k,axle)));
    }
    const inView=(id,scope)=>within(id,scope)||!!context.get(scope)?.some(root=>within(id,root));
    function spread(fraction,level,scope,amounts={}){
      for(const n of items.values()){
        // Optional extraction windows sequence dependent parts while preserving
        // exact zero and full travel, also for isolated subassembly studies.
        const t=n.travel?Math.min(1,Math.max(0,(fraction-n.travel[0])/(n.travel[1]-n.travel[0]))):fraction;
        const amount=n.depth<=level&&within(n.id,scope)?t*(amounts[n.id]??1):0;
        n.group.position.copy(n.base).addScaledVector(n.move,amount);
        if(n.extraction)n.extraction(n.group,amount);
      }
      art.updateMatrixWorld(true);
    }
    return {art,items,parts,world,path,within,context,inView,spread,dimensions:shell,materials};
  }
  root.AssemblyModel={build,measureRotor};
  if(typeof module!=='undefined')module.exports=root.AssemblyModel;
})(typeof window==='undefined'?globalThis:window);
