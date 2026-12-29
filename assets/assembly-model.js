/* Original instructional assemblies. World units match VehicleBodies.STAGE per
   metre. Explosions are local offsets inherited through the assembly graph. */
(function(root){
  function build(T,B,profile,cfg,quality='high'){
    const art=new T.Group(),items=new Map(),draw=new Map(),parts=[];
    const {sin,cos,PI}=Math;
    const truck=cfg.make==='mazda',wj=cfg.make==='jeep',kia=cfg.make==='kia',gm=cfg.make==='chevy',van=cfg.make==='dodge';
    const M=(color,metalness=.34,roughness=.46)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
    const iron=M('#4f5961',.6),steel=M('#929da3',.7,.32),chrome=M('#d4d9d9',.83,.23),black=M('#181d20',.04,.67),rubber=M('#282b2e',.07,.75),
      orange=M('#df762e',.43),gold=M('#d59b50',.65),blue=M('#487987'),red=M('#b44230'),ivory=M('#d6d3bb',.08),caseMetal=M('#747976',.45);
    const stock=profile.model.palette||{};
    const materials={openWheel:!truck,paint:new T.MeshPhysicalMaterial({color:stock.body||'#94999c',metalness:.63,roughness:.24,clearcoat:.5}),
      wheelFinish:M(stock.wheel||'#aab0b7',.64,.3),upholstery:M(stock.interior||'#30383a',.02,.88),seatInsert:M(stock.interior||'#34383c',.01,.7)};
    const shell=B.build({THREE:T,profile,materials});
    // The legacy viewer scales the scene root. This viewer uses the uniform
    // stage directly, so remove the inverse transform on the supplied groups.
    for(const g of [shell.body,shell.cabin,shell.wheel])g.scale.set(1,1,1);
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
      items.get(id).fastener=true;
      const q='xyz'.indexOf(axis),sign=Math.sign(vec[q])||1;
      function offset(v){const p=[0,0,0];p[q]=v*sign*rad;return p;}
      if(id.endsWith('-nut')){
        const outline=new T.Shape();
        for(let i=0;i<=6;i++)outline[i?'lineTo':'moveTo'](rad*cos(i*PI/3),rad*sin(i*PI/3));
        const hole=new T.Path();hole.absarc(0,0,rad*.5,0,2*PI,true);outline.holes.push(hole);
        const geom=new T.ExtrudeGeometry(outline,{depth:rad*.93,bevelEnabled:false,curveSegments:14});
        if(axis==='y')geom.rotateX(-PI/2);
        artist(id).add(geom,gold);
        torus(id,steel,offset(0),rad*.84,rad*.14,axis);
        return;
      }
      const shank=id==='mount-bolt'?6.8:3;
      cyl(id,chrome,offset(.07-shank/2),rad*.56,rad*shank,axis);
      cyl(id,steel,offset(.03),rad*1.19,rad*.26,axis);
      cyl(id,gold,offset(.57),rad,rad*.91,axis,6);
      // Head drive type is unverified. Do not imply a socket size or recess.
      if(quality!=='low')for(let j=0;j<6;j++)torus(id,iron,offset(.3-shank+j*.235),rad*.555,rad*.052,axis);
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
      (cfg.cross?'Transverse':'Longitudinal')+' installation. Representative crank train, heads and accessory drive. Cylinder indices are visual positions only.',truck?'control':wj?'module':'layout');
    if(cfg.cross)items.get('engine').group.rotation.y=PI/2;
    const n=cfg.cyl/cfg.banks,pitch=wj?.124:cfg.banks===2?.136:.122,depth=n*pitch+.076;
    const centers=Array.from({length:n},(_,j)=>(j-(n-1)/2)*pitch);
    add('engine','block','Cylinder block',zero,[0,0,0],'Carries the cylinders and supports the crankshaft.');
    block('block',caseMetal,[0,-.026,0],cfg.banks===2?.409:.29,.302,depth,.034);
    for(let i=-1;i<=1;i++)block('block',iron,[0,-.094+.074*i,0],cfg.banks===2?.422:.304,.014,depth+.01,.005);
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
    add('engine','rotating','Crank train',[0,-.078,0],[0,0,.66],'Simplified internal study. The animation isolates one cylinder and uses illustrative stroke geometry.','cycle');
    add('rotating','crank','Crankshaft',zero,[0,-.16,0],'Converts piston travel into shaft rotation.','cycle');
    cyl('crank',steel,zero,.028,depth+.048,'z');
    const angle=van?PI/6:truck?.52:0;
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
      if(!wj&&!truck)for(const x of [-.058,.058])cyl(head,iron,[x,.042,0],.017,depth,'z');
      for(const [j,z] of centers.entries()){
        const i=j+bank*n+1,idx=String(i);
        const cylId='piston-'+idx,phi=2*PI*j/n;
        add('rotating',cylId,'Piston and rod · '+idx,[side*.074,.12,z+side*.013],[side*.18,.163,(j-(n-1)/2)*.032],
          'Visual position in the model. No firing order or exact pin offset inferred.','cycle');
        items.get(cylId).group.rotation.z=-side*angle;
        cyl(cylId,steel,zero,.047,.071);
        for(const y of [.009,.019,.029])torus(cylId,iron,[0,y,0],.046,.0027);
        block(cylId,caseMetal,[0,-.071,0],.029,.117,.026,.007);
        torus(cylId,steel,[0,-.127,0],.021,.008,'z');
        cyl('crank',iron,[.014*cos(phi),.014*sin(phi),z+side*.023],.051,.026,'z');
        const id='plug-'+idx;
        add(head,id,'Spark plug · '+idx,[wj?-.118:0,.089,z],[wj?-.16:0,.105,0],'Ignites mixture at the plug gap. Index is graphical.','cycle');
        cyl(id,ivory,zero,.014,.093);cyl(id,steel,[0,-.033,0],.019,.024,'y',6);
        if(!wj&&!truck){
          const coil='coil-'+idx;
          add(head,coil,'Ignition coil · '+idx,[0,.163,z],[side*.105,.37,0],'Raises ignition voltage for the corresponding plug.',gm?'ign ignTest':'');
          block(coil,black,zero,.09,.049,.08);cyl(coil,black,[0,-.052,0],.023,.096);
          block(coil,iron,[-.056,.003,0],.06,.025,.042);
          if(gm)bolt(coil,'coil-bolt-'+idx,'Coil retaining bolt · '+idx,[-.068,.019,0],[0,.124,0],'y',
            'Holds this ignition coil at its mounting ear.','ign','coil','Intake manifold cover → coil electrical connector → bolt → lift coil. See the full service procedure.',.014);
        }
      }
    }
    if(wj||truck)cyl('block',steel,[0,.031,0],.021,depth+.027,'z');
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
    add('power','starter','Starter motor',[tx+.159,.469,tz-.179],[.218,-.17,.08],'Cranks the engine through a pinion. Supply and start request are separate.',van?'start':'');
    cyl('starter',iron,zero,.072,.21,shaft);cyl('starter',steel,[0,.079,0],.042,.13,shaft);
    if(cross){
      add('transmission','cable','Range selector cable',[.035,.186,.131],[-.12,.186,0],'Links shifter movement to the transmission selector. Verify each cable end and retention before interpreting range.',gm?'gear':kia?'mount':'');
      pipe('cable',black,.017,zero,[.081,.075,.19],[.169,.067,.58],[.275,.112,-tz+.059]);
      torus('cable',gold,zero,.032,.01);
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
    add('chassis','rails',truck?'Longitudinal frame rails':'Floor reinforcements',zero,[0,-.13,0],'Representative primary load paths. Never use the rendering to choose jack or stand points.','layout lift');
    for(const s of [-1,1]){
      const x=s*(truck?.42:.515);
      if(truck){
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
    if(truck){
      for(const [z,y] of [[F+.334,.414],[R-.35,.589],[R+.66,.58]])block('rails',iron,[0,y,z],.842,.066,.074);
    }else for(const z of [F+.334,(F+R)*.5,R-.35])block('rails',iron,[0,.354,z],1.032,.066,.088);
    for(const front of [true,false]){
      const a=front?'front':'rear',z=front?F:R,track=shell.axles[front?'trackFront':'trackRear']*B.SX,sg=front?-1:1;
      const title=front?'Front':'Rear',ax=a+'Axle',axRef=truck?a:'layout';
      if(truck&&!front)continue; // Rear beam, brake and wheel nodes are built as one coordinated study.
      add('chassis',ax,title+' · '+cfg[a],[0,h,z],[0,-.165,.255*sg],cfg[a]+'. Link lengths and attachment points are illustrative.',axRef);
      block(ax,iron,[0,.016,0],.974,.067,.112);
      if(wj||(!front&&van))cyl(ax,iron,zero,.051,track*2,'x');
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
        for(const q of [-1,1])pipe(corner,iron,.024,[-s*(front&&truck?.66:.275),.032,q*.205],[s*.016,-.044,q*.071],[s*.104,-.04,0]);
        if(!front&&!van&&!wj)pipe(corner,steel,.027,[-.042*s,.017,-.405],[0,0,-.14],[s*.125,0,0]);
        if(wj)pipe(corner,iron,.024,[0,0,0],[-s*.155,.122,-sg*.329]);
        const damper=tag+'-damper';
        add(corner,damper,pos+' spring and damper',[0,.157,0],[0,.268,0],'Controls wheel movement. Stored springs can cause severe injury. Do not disassemble from this view.',axRef);
        cyl(damper,iron,[0,-.075,0],.035,.205);cyl(damper,chrome,[0,.08,0],.016,.146);
        artist(damper).bead(steel,.011,u=>[.067*cos(u*PI*11),.249*u-.109,.067*sin(u*PI*11)],60);
        const end=tag+'-end';
        add('rolling',end,pos+' wheel end',[x,h,z],[s*.572,0,sg*.145],'Explode to separate the wheel from the brake study.');
        const wheel=tag+'-wheel';
        add(end,wheel,pos+' wheel',zero,[s*.342,0,0],'Tire envelope from the selected profile. Verify placard and fitted tire. Decorative lug pattern conveys no torque or count.');
        const mesh=shell.wheel.clone();mesh.scale.set(s,1,1);items.get(wheel).group.add(mesh);
        const brake=tag+'-brake';
        add(end,brake,pos+' brake disc',[-s*.108,0,0],[s*.085,0,0],'Friction braking concept. Confirm installed brake and parking hardware.');
        if(front&&!truck){
          const fleet=typeof module!=='undefined'?require('./fleet-assemblies.js'):root.FleetAssemblies;
          fleet.frontBrake({T,B,cfg,quality,items,add,artist,block,cyl,torus,pipe,bolt,M,iron,steel,chrome,black,rubber,gold,caseMetal,fine,tag,pos,s,r,brake,zero});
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
      if(truck)pipe('exhaust',caseMetal,.029,[x,.264,z+.176],[x,.249,z+.386],[.176,.241,-.081],[.212,.26,R-.762]);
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
    add('exhaust','silencer','Muffler and outlet',truck?[.212,.26,R-.561]:[.174,.261,R],[.147,-.14,.192],'Attenuates exhaust sound before discharge.');
    block('silencer',steel,zero,truck?.19:.286,.145,.429,.057);
    if(truck)pipe('silencer',caseMetal,.029,[0,0,.182],[0,.074,.352],[0,.216,.513],[0,.216,.641],[.021,.058,.853],[.104,0,L/2-R+.561]);
    else pipe('silencer',caseMetal,.036,[0,0,.182],[.081,.068,.348],[.191,0,L/2-R]);
    add('fuel','tank','Fuel tank',truck?[-.23,.323,R-.648]:[-.142,.358,R-.506],[0,-.156,.184],'Stores fuel. Shape and sender opening are estimated. No cutout or access point is specified.',truck?'fuel':'');
    block('tank',iron,zero,truck?.236:.742,.215,truck?.79:.563,.068);
    for(const z of [-.168,.168])block('tank',steel,[0,-.102,z],truck?.24:.727,.029,.035);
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
    unit('electrical','distribution',van?'TIPM':'Power distribution',[W*.326,.772,F-.113],[.421,.18,-.274],'Select a circuit to see available protection references. Verify the actual cover.',van?'tipm fuse':'',[.237,.133,.331],rubber);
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
    unit('cabin','brakeSwitch','Brake pedal switch',[-.314,.559,dash],[-.25,-.157,-.116],'Brake pedal input. Lamp operation alone cannot confirm every channel.',kia?'signals stop':'',[.055,.064,.051]);
    pipe('brakeSwitch',iron,.013,zero,[0,-.111,.061],[0,-.147,.142]);block('brakeSwitch',black,[0,-.147,.142],.098,.021,.054);
    unit('cabin','blower',van?'Rear blower':'HVAC blower',[.442,.631,van?R:dash],[.221,-.151,0],'Motor and housing study.',van?'fuse':'');
    cyl('blower',black,[0,.076,0],.099,.108);
    unit('cabin','window','Driver window regulator',[-W*.432,.63,-.221],[-.544,0,0],'Converts motor rotation into glass travel. Support glass before door service.','',[.064,.093,.126]);
    for(const u of [-1,1])pipe('window',steel,.011,[0,-.184,u*.196],[0,0,0],[0,.185,-u*.196]);
    unit('cabin','lock','Door lock actuator',[-W*.43,.749,.103],[-.493,.134,.156],'Moves the latch or lock mechanism.','',[.053,.116,.073]);
    unit('cabin','dome','Interior light',[0,shell.height*.95,0],[0,.307,.068],'Passenger compartment lighting load.','',[.112,.024,.073],ivory);
    unit('body','stopLamp','Rear stop lamp',[-W*.431,.778,L*.475],[-.043,.012,.035],'Brake lamp branch, distinct from interlock feedback.','',[.112,.128,.056],red);
    if(cross){
      unit('cabin','selector','Range selector',[0,van?.746:.511,van?dash:.016],[.11,.227,.324],'Selects transmission range. Gate shape is schematic.',kia?'shift':gm?'gear':'');
      cyl('selector',chrome,[0,.138,0],.017,.146);artist('selector').oval(black,[0,.212,0],.052,.046,.062);
      add('selector','shiftLock','Shift-lock actuator',[.081,0,0],[.259,.088,0],'Permits or blocks lever travel. Never bypass or force it.',kia?'shift signals':'');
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
    const ancestry=new Map();
    for(const item of items.values())ancestry.set(item.id,[...(ancestry.get(item.parent)||[]),item.id]);
    const path=id=>ancestry.get(id)||[];
    const within=(id,base)=>path(id).includes(base);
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
    return {art,items,parts,world,path,within,spread,dimensions:shell,materials};
  }
  root.AssemblyModel={build};
  if(typeof module!=='undefined')module.exports=root.AssemblyModel;
})(typeof window==='undefined'?globalThis:window);
