/* Front disc studies. The dimensions describe specific replacement rotors,
   never an assertion of installed equipment. All castings, swept annuli,
   vane counts, clearances, clocking and paths remain reconstructions.
   Local X always points outboard. Coordinates here are millimetres. */
(function(root){
  'use strict';
  // Source key "rotor" is scoped by the vehicle catalog, including variant.
  const profiles={
    jeep:  {listing:'BR5118',  diameter:305,thickness:26,height:63.7,bore:72.2,pcd:127,  lugDiameter:15.8},
    kia:   {listing:'BR900892',diameter:300,thickness:28,height:49.2,bore:69,  pcd:114.3,lugDiameter:12.8},
    chevy: {listing:'BR900748',diameter:321,thickness:30,height:51,  bore:67.5,pcd:120,  lugDiameter:16.3},
    dodge: {listing:'BR900524',diameter:302,thickness:28,height:38,  bore:72.5,pcd:127,  lugDiameter:14}
  };
  function frontBrake({T,B,cfg,quality,items,add,artist,block,cyl,torus,M,iron,steel,chrome,rubber,gold,caseMetal,fine,tag,pos,s,brake}){
    const make=cfg.make,jeep=make==='jeep',kia=make==='kia',gm=make==='chevy',van=make==='dodge';
    const {listing,...dimensions}=profiles[make];
    const {diameter,thickness,height,bore,pcd,lugDiameter}=dimensions;
    const U=B.STAGE/1000,R=diameter/2,H=thickness/2,deck=height-H;
    const {PI,cos,sin}=Math,rounds=quality==='low'?32:quality==='ultra'?96:64;
    const mounted=items.get(brake),disc=tag+'-rotor',cal=tag+'-caliper',bracket=tag+'-bracket';
    const note=van?'302 mm option only. Confirm market and exclude heavy-duty brakes. ':'Check fitted brake package. ';
    const catalog=kia||gm?' brakeCatalog':'';
    const calRef='frontBrake'+catalog+(gm||van?' brakePiston':'');
    mounted.name=pos+' disc brake';
    mounted.role=note+'Floating caliper and vented disc study. Keep the vehicle secured. Separation shows relationships only.';
    mounted.refs=kia?['frontBrake','rotor','brakeSystem','brakeSpec']:['frontBrake','rotor'];mounted.identityGrade='B';
    mounted.base.x=s*(40-deck)*U;
    mounted.group.position.copy(mounted.base);mounted.group.scale.x=s;
    const vector=(x,y=0,z=0)=>[x*U,y*U,z*U];
    function part(parent,id,label,at,delta,role,ref='frontBrake',grade='B',specs='',access=''){
      add(parent,id,pos+' · '+label,at,delta,role,ref,specs,access);
      items.get(id).identityGrade=grade;
      return id;
    }
    const box=(id,mat,x,y,z,w,h,d,b=0)=>block(id,mat,vector(x,y,z),w*U,h*U,d*U,b*U);
    const rod=(id,mat,x,y,z,r,length,n=fine)=>cyl(id,mat,vector(x,y,z),r*U,length*U,'x',n);
    const bead=(id,mat,x,y,z,r,t)=>torus(id,mat,vector(x,y,z),r*U,t*U,'x');
    // Each profile band gets independent normals, retaining machined edges.
    function turn(id,mat,y,z,profile,segments=fine){
      const batch=artist(id);
      for(let i=1;i<profile.length;i++){
        const [a,b]=profile[i-1],[c,d]=profile[i];
        batch.patch(mat,segments,1,(u,v)=>{
          const r=v?d:b,angle=u*PI*2;
          return vector(v?c:a,y+r*cos(angle),z+r*sin(angle));
        });
      }
    }
    function ring(id,mat,y,z,a,b,inner,outer,n=fine){
      turn(id,mat,y,z,[[a,inner],[a,outer],[b,outer],[b,inner],[a,inner]],n);
    }
    function plate(id,mat,outline,a,b){
      const g=new T.ExtrudeGeometry(outline,{depth:b-a,bevelEnabled:false,curveSegments:rounds/2});
      artist(id).add(g.rotateY(PI/2).translate(a,0,0).scale(U,U,U),mat);
    }
    const cutIron=M('#acb5ba',.78,.28),casting=M('#646d70',.53,.58),lining=M('#383633',.08,.86);
    const bridge=M('#4f6575',.54,.42);
    part(brake,disc,'Vented rotor',vector(0),vector(62),
      kia?note+'Archive disc 300 × 28 mm ventilated. Brochure lists 11.8 in. Mesh uses the DuraGo '+listing+' example at '+diameter+' × '+thickness+
      ' mm. Overall height '+height+' mm, bore '+bore+' mm, five '+lugDiameter+' mm holes on '+pcd+' mm PCD remain catalog-only. Hat profile and cooling vanes estimated. Front wear limit unresolved.':
      note+'DuraGo '+listing+' catalog example, '+diameter+' × '+thickness+' mm. Overall height '+height+
      ' mm, bore '+bore+' mm, five '+lugDiameter+' mm holes on '+pcd+' mm PCD. Hat profile and cooling vanes estimated. No wear limit inferred.',
      kia?'rotor brakeSystem brakeSpec frontRotorSpec':'rotor','C');
    if(kia)items.get(disc).specs=['frontDisc'];
    // Lift the sliding body before moving the pads and extracting the disc.
    // The carrier moves radially clear of the friction annulus. Pin withdrawal
    // is axial and remains local to the carrier even in isolated group views.
    items.get(disc).travel=[.76,1];
    items.get(disc).rotorDimensions=dimensions;
    items.get(disc).mates=[tag+'-wheel',tag+'-inboard-pad',tag+'-outboard-pad'];
    const shoulder=pcd/2+lugDiameter/2+9,bell=shoulder+5,channel=5;
    for(const sign of [-1,1]){
      const a=sign*channel,b=sign*H;
      turn(disc,cutIron,0,0,[[a,bell],[a,R-1],[a+sign,R],[b-sign,R],[b,R-1],[b,bell],[a,bell]],rounds);

    }
    for(let i=0;i<36;i++){
      const g=new T.BoxGeometry(2*channel,3,R-bell-5);
      artist(disc).add(g.translate(0,0,(R+bell)/2).rotateX(i*PI/18).scale(U,U,U),casting);
    }
    // Bell centre and all lug clearances are actual openings, not painted marks.
    const hat=new T.Shape();
    hat.absarc(0,0,shoulder,0,PI*2,false);
    function hole(y,z,r){const p=new T.Path();p.absarc(-z,y,r,0,PI*2,true);hat.holes.push(p);}
    hole(0,0,bore/2);
    for(let i=0;i<5;i++)hole(pcd/2*cos(i*PI*.4),pcd/2*sin(i*PI*.4),lugDiameter/2);
    plate(disc,casting,hat,deck-6,deck);
    turn(disc,casting,0,0,[[deck-6,shoulder-5],[channel,shoulder-5],[channel,bell],[H,bell],
      [H+2,shoulder],[deck,shoulder],[deck-6,shoulder]],rounds);

    const clampRadius=R-27,padHeight=46,halfSpan=jeep?.59:.54;
    const pistonR=jeep?24:van?33:gm?30:31.5;
    const centers=jeep?[-34,34]:[0],yGuide=jeep?86:80,zGuide=R-39;
    const liningDepth=kia?11:10,padBase=H+liningDepth,contact=padBase+5;
    // Backplates and linings are annular sectors concentric with the disc.
    for(const f of [-1,1]){
      const kind=f<0?'inboard':'outboard',pad=tag+'-'+kind+'-pad';
      part(brake,pad,kind+' brake pad',vector(f*H),vector(f<0?-51:87,0,105),
        f<0?'Receives piston force at its backing plate.':'The sliding body draws this pad against the outboard face.',calRef);
      items.get(pad).travel=[.48,.76];
      items.get(pad).mates=[disc,bracket,cal];
      function sector(mat,inner,outer,angle,x1,x2){
        const path=new T.Shape();
        path.absarc(0,0,outer,PI-angle,PI+angle,false);
        path.absarc(0,0,inner,PI+angle,PI-angle,true);
        path.closePath();
        plate(pad,mat,path,Math.min(f*x1,f*x2),Math.max(f*x1,f*x2));
      }
      sector(lining,R-padHeight-5,R-5,halfSpan-.025,0,liningDepth);
      sector(iron,R-padHeight-9,R-2,halfSpan,liningDepth,liningDepth+5);
      for(const sign of [-1,1]){
        const edge=(R-24)*sin(halfSpan);
        box(pad,iron,f*(liningDepth+2.5),sign*((edge+yGuide)/2-5),zGuide,
          5,yGuide-edge-6,11,1);
      }
    }
    part(brake,bracket,'Caliper carrier',vector(0),vector(-100,0,105),
      'Supports the pad abutments and locates the two sliding guides. Knuckle and anchor geometry unverified.',calRef);
    items.get(bracket).travel=[.48,.76];
    items.get(bracket).mates=[cal,tag+'-upper-guide',tag+'-lower-guide'];
    for(const sign of [-1,1]){
      const y=sign*yGuide;
      // Bridge returns outside rotor sweep. Guide sockets are open at inboard end.
      ring(bracket,casting,y,zGuide,-56,-18,6.4,11);
      box(bracket,casting,-24,y,zGuide+16,12,14,33,2);
      box(bracket,casting,0,y,zGuide+32,60,14,12,3);
      box(bracket,casting,24,y,zGuide+12,12,14,39,2);
      for(const face of [-1,1])box(bracket,chrome,face*23,y-sign*7.4,zGuide,14,1.2,13);
    }
    box(bracket,casting,-23,0,zGuide-26,10,2*yGuide+8,11,2);
    for(const sign of [-1,1])box(bracket,casting,-23,sign*yGuide,zGuide-15,10,12,18,2);

    part(brake,cal,jeep?'Twin-piston caliper':'Sliding caliper',vector(0,0,clampRadius),vector(0,0,222),
      note+'The piston side pushes the inner pad. The bridge reacts through the outer pad. Bore and guide spacing are estimated.',calRef);
    items.get(cal).travel=[.17,.48];
    items.get(cal).mates=[bracket,tag+'-inboard-pad',tag+'-outboard-pad'];
    // Open cast bridge, paired fingers and hollow hydraulic cylinders.
    for(const sign of [-1,1]){
      const y=sign*(jeep?36:24);
      box(cal,bridge,-11,y,38,contact*2+52,25,14,5);
      box(cal,bridge,contact+8,y,13,16,25,56,5);
      // Rounded pressure fingers and cast web at the outboard bridge.
      rod(cal,bridge,contact+8,y,-11,12.4,16);
      box(cal,casting,contact+16,y,13,5,11,44,2);
      box(cal,bridge,-contact-21,y,24,32,25,32,5);
      box(cal,casting,-14,y,45,contact*2+31,9,4,1.5);
    }
    box(cal,bridge,contact+7,0,2,14,jeep?84:62,22,4);
    box(cal,bridge,contact+4,0,35,16,jeep?84:62,14,4);
    if(jeep)box(cal,bridge,-contact-22,0,0,40,14,37,5);
    for(const [i,y] of centers.entries()){
      const total=i+1,piston=tag+'-caliper-piston-'+total;
      const inFace=-contact,boreFace=inFace-5;
      turn(cal,bridge,y,0,[[inFace-53,0],[inFace-53,pistonR+2],[inFace-48,pistonR+8],
        [boreFace,pistonR+8],[boreFace,pistonR+.3],[inFace-10,pistonR+.3],
        [inFace-10,pistonR+2.2],[inFace-14,pistonR+2.2],[inFace-14,pistonR+.3],[inFace-46,pistonR+.3],[inFace-46,0]]);
      part(cal,piston,'Caliper piston '+total,vector(inFace,y),vector(49),
        'Hydraulic pressure loads the closed end. The open lip bears against the inboard backing plate. '+
        (jeep?'WJ manual lists a 48 mm front piston.':van?'Canadian 302 mm option lists a 66 mm piston.':'Dimensions estimated.'),
        calRef,kia||gm?'C':'B');
      items.get(piston).mates=[cal,tag+'-inboard-pad'];
      turn(piston,chrome,0,0,[[-41,0],[-41,pistonR-2],[-39,pistonR],[0,pistonR],
        [0,pistonR-4],[-34,pistonR-4],[-36,pistonR-6],[-36,0]]);
      const boot=tag+'-piston-boot-'+total,seal=tag+'-piston-seal-'+total;
      const sealRef=van?'':calRef,sealGrade=van?'E':jeep?'B':'C';
      part(cal,boot,'Piston dust boot '+total,vector(inFace-3,y),vector(56),
        'External bellows exclude debris from the exposed piston. Lip profiles are illustrative.',sealRef,sealGrade);
      turn(boot,rubber,0,0,[[0,pistonR],[1,pistonR+1],[-1,pistonR+3],[1,pistonR+5],[-2,pistonR+7]]);
      part(cal,seal,'Piston pressure seal '+total,vector(inFace-12,y),vector(14),
        'Hydraulic sealing ring in the bore. Profile and groove depth are illustrative.',sealRef,sealGrade);
      ring(seal,rubber,0,0,-1.6,1.6,pistonR,pistonR+2);
      for(const id of [seal,boot])items.get(id).mates=[cal,piston];
      items.get(piston).travel=items.get(boot).travel=[.53,.88];
      items.get(seal).travel=[.86,1];
    }

    for(const sign of [-1,1]){
      const level=sign>0?'upper':'lower',guide=tag+'-'+level+'-guide',boot=guide+'-boot',id=guide+'-bolt';
      const y=sign*yGuide,z=zGuide-clampRadius,lowerGM=gm&&sign<0;
      const startY=jeep?65:33;
      box(cal,bridge,-83,sign*(startY+yGuide-5)/2,-8,12,yGuide-startY+4,16,3);
      ring(cal,bridge,y,z,-89,-77,5.5,12);
      part(bracket,guide,level+' guide pin',vector(-77,y,zGuide),vector(-91),
        'The pin slides in the carrier. '+(gm?'Only the lower pin has a bushing. Upper and lower pins differ.':'Pin dimensions and grease requirements must be verified.'),calRef);
      items.get(guide).travel=[.62,1];
      items.get(guide).mates=[bracket,id,boot];
      ring(guide,steel,0,0,0,8,4.4,9.5,6);
      ring(guide,chrome,0,0,8,20,4.4,6);
      rod(guide,chrome,lowerGM?34:38,0,0,6,lowerGM?28:36);
      if(lowerGM){
        rod(guide,chrome,52,0,0,4,8);
        const bushing=guide+'-bushing';
        part(bracket,bushing,'Lower guide bushing',vector(-25,y,zGuide),vector(-43),
          'Only the lower guide carries this sleeve. Keep the guide positions distinct.','frontBrake brakeCatalog');
        items.get(bushing).travel=[.62,1];
        items.get(bushing).mates=[guide,bracket];ring(bushing,rubber,0,0,-4,4,4,6.3);
      }
      part(bracket,boot,level+' guide boot',vector(-69,y,zGuide),vector(-68),
        'Excludes grit while the pin moves. Seat both ends according to the matching brake procedure.',calRef);
      items.get(boot).travel=[.62,1];
      items.get(boot).mates=[bracket,guide];
      turn(boot,rubber,0,0,[[0,6],[0,8],[2,10],[4,8],[6,10],[8,8],[10,10],[12,9],[13,11],[13,6]]);
      const upperKia=kia&&sign>0;
      part(cal,id,level+' guide bolt',vector(-89,y,z),vector(-152),
        'Retains the '+level+' caliper ear to its sliding guide. '+(upperKia?'No upper torque assigned. ':'')+
        'Separate from the carrier-to-knuckle hardware. Bolt geometry and drive are illustrative.',
        upperKia?'brakeCatalog':'frontBrake'+catalog,upperKia?'C':'B',
        upperKia?'guidePart':gm||kia?'guidePin guidePart':'guidePin',
        'Professional brake service only. Confirm fitted equipment, secure support, wheel access and the full matching procedure. Protect the hose and support the caliper.');
      Object.assign(items.get(id),{fastener:true,mates:[cal,guide],travel:[0,.17]});
      rod(id,steel,10,0,0,4,20);rod(id,steel,-1,0,0,10,2);
      rod(id,gold,-5,0,0,8,6,6);
      if(quality!=='low')for(let j=0;j<9;j++)bead(id,steel,13+j,0,0,4,.35);
    }
  }
  root.FleetAssemblies={frontBrake};
  if(typeof module!=='undefined')module.exports=root.FleetAssemblies;
})(typeof window==='undefined'?globalThis:window);
