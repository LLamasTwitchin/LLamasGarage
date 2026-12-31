/* 1994 B4000 Cab Plus, 2WD. Parametric instructional reconstruction.
   Vehicle frame: +X passenger, +Y up, +Z aft. Dimensions below are drawing
   coordinates in VehicleBodies.STAGE units per metre. They do NOT identify
   the installed axle, brake diameter, gear ratio, clearances or bolt pattern. */
(function(root){
  'use strict';
  function build({T,B,quality,profile,shell,items,add,artist,block,cyl,torus,pipe,bolt,M,iron,steel,chrome,black,rubber,gold,fine,R,h,tz,zero}){
    const {sin,cos,PI}=Math, tau=PI*2, low=quality==='low', steps=low?18:fine*2;
    const cast=M('#56616a',.48,.63), dark=M('#343e46',.51,.47), machined=M('#b5c2ca',.77,.26);
    const gear=M('#85929c',.72,.31), bronze=M('#b88652',.51,.43), lining=M('#886753',.07,.84);
    const track=shell.axles.trackRear*B.SX;
    // Align the drum mounting surface with the inner face of the existing wheel.
    const tireHalf=profile.model.bodyIn.tire[0]*B.STAGE/2000;
    const face=track-.77*tireHalf, backing=face-.067;
    const axle='rearAxle', X=x=>[x,0,0],Y=y=>[0,y,0],Z=z=>[0,0,z];
    function part(parent,id,name,at,move,role,ref='',mates=[],travel){
      add(parent,id,name,at,move,role,ref);
      const n=items.get(id);
      if(ref)n.identityGrade=ref==='joint'?'B':'C';
      if(mates.length)n.mates=mates;
      if(travel)n.travel=travel;
      return id;
    }
    function hardware(id){items.get(id).hardware=true;return id;}
    function rotation(id,axis){items.get(id).rotationAxis=axis;return id;}
    // The profile includes the inner surface, so a section or isolated bearing
    // shows a bore. Each profile is closed and revolved about its working axis.
    function axisOf(g,axis){
      if(axis==='x')g.rotateZ(-PI/2);
      if(axis==='z')g.rotateX(PI/2);
      return g;
    }
    function lathe(id,mat,at,axis,profile,count=steps){
      const path=profile.concat([profile[0]]).map(([z,r])=>new T.Vector2(r,z));
      artist(id).add(axisOf(new T.LatheGeometry(path,count),axis).translate(...at),mat);
    }
    function annulus(id,mat,at,axis,bore,od,width,N=steps){
      const d=width/2,b=Math.min(width*.19,(od-bore)*.21,.0015);
      lathe(id,mat,at,axis,[[-d,bore],[-d,od-b],[-d+b,od],[d-b,od],[d,od-b],[d,bore]],N);
    }
    function plate(id,mat,at,axis,outline,holes,depth){
      const shape=new T.Shape(outline.map(v=>new T.Vector2(...v)));
      for(const [x,y,r] of holes){
        const hole=new T.Path();hole.absarc(x,y,r,0,tau,true);shape.holes.push(hole);
      }
      const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:low?4:9});
      g.translate(0,0,-depth/2);
      if(axis==='x')g.rotateY(PI/2);
      if(axis==='y')g.rotateX(-PI/2);
      artist(id).add(g.translate(...at),mat);
    }
    function circle(radius,count=steps){
      return Array.from({length:count},(_,i)=>[radius*cos(tau*i/count),radius*sin(tau*i/count)]);
    }
    function bearing(id,axis,bore,radius,w){
      const a=(radius-bore)*.25,b=(radius+bore)*.5;
      annulus(id,gear,zero,axis,bore,bore+a,w);
      annulus(id,machined,zero,axis,radius-a,radius,w);
      const n=low?10:18;
      for(let i=0;i<n;i++){
        const u=b*cos(tau*i/n),v=b*sin(tau*i/n);
        cyl(id,chrome,axis==='z'?[u,v,0]:[0,u,v],a,w*.84,axis,low?5:8);
      }
      for(const k of [-1,1])annulus(id,bronze,axis==='z'?Z(k*w*.45):X(k*w*.45),axis,b-.7*a,b+.7*a,w*.09);
    }
    // Tapered tooth flanks sweep across the face. Counts, pressure angle and
    // helix are graphic samples. Never derive gear ratio from this depiction.
    function teeth(id,axis,sign,rootR,tipR,start,width,n,sweep,slope=0,phase=0){
      const dst=artist(id),pitch=tau/n;
      const contour=[[-.39,rootR],[-.21,tipR],[.21,tipR],[.39,rootR]];
      for(let i=0;i<n;i++){
        function point(k,t){
          const [f,r]=contour[k],a=(i+phase+f+sweep*t)*pitch;
          const x=(r+slope*t)*cos(a),y=(r+slope*t)*sin(a),z=sign*(start+t*width);
          return axis==='x'?[z,x,y]:axis==='y'?[x,z,y]:[x,y,z];
        }
        for(let j=0;j<3;j++)dst.patch(machined,1,low?1:3,(u,v)=>point(j+u,v));
        for(let j=0;j<2;j++)dst.patch(gear,1,1,(u,v)=>point(v?2-u:u?3:0,j));
      }
    }

    part('chassis',axle,'Rear axle · leaf suspension and drums',[0,h,R],[0,-.165,.255],
      'Cab Plus 2WD study. Check the axle tag, brake package and installed driveline. Open carrier shown as one possibility. Model distances, tooth counts and hardware positions are illustrative.','rear');
    part(axle,'diff','Rear differential · open example',zero,zero,
      'Turns the drive through the final reduction and allows different wheel speeds. Catalog variants include different ring gears, ratios and limited slip. Installed configuration remains unknown.','rearGear');
    const body=part('diff','axle-housing','Center casting and axle tubes',zero,zero,
      'Stationary wall around the carrier, with open bearing tunnels. Casting, rib pattern and wall sections are reconstructed.','',['diff-cover','drive-pinion','carrier']);
    const outline=[[-.115,-.055],[-.074,-.113],[.066,-.113],[.115,-.055],[.115,.053],[.062,.113],[-.066,.113],[-.115,.062]];
    const edge=outline.map(([x,y])=>[x*1.115,y*1.115]);
    const loop=outline.map(([x,y])=>[x*.935,y*.935]);
    const holes=[[-.121,0],[-.098,-.088],[-.026,-.119],[.044,-.119],[.095,-.087],[.121,0],[.093,.088],[.028,.119],[-.043,.119],[-.098,.092]].map(([x,y])=>[x,y,.0045]);
    function flange(id,z,mat){
      const shape=new T.Shape(edge.map(p=>new T.Vector2(...p)));
      shape.holes.push(new T.Path(loop.map(p=>new T.Vector2(...p))));
      for(const [x,y,r] of holes){
        const hole=new T.Path();hole.absarc(x,y,r,0,tau,true);shape.holes.push(hole);
      }
      const g=new T.ExtrudeGeometry(shape,{depth:.008,bevelEnabled:false,curveSegments:6});
      artist(id).add(g.translate(0,0,z),mat);
    }
    flange(body,.024,cast);
    plate(body,cast,Z(-.113),'z',outline,[[0,-.015,.034]],.008);
    for(let i=0;i<outline.length;i++){
      const [x,y]=outline[i],[xx,yy]=outline[(i+1)%outline.length];
      if(x===xx){
        plate(body,cast,X(x),'x',[[-.026,y],[.117,y],[.117,yy],[-.026,yy]],[[0,0,.024]],.008);
      }else{
        const g=new T.BoxGeometry(Math.hypot(xx-x,yy-y)+.002,.008,.143);
        artist(body).add(g.rotateZ(Math.atan2(yy-y,xx-x)).translate((x+xx)/2,(y+yy)/2,-.0455),cast);
      }
    }
    lathe(body,cast,[0,-.015,0],'z',[[-.211,.03],[-.211,.044],[-.185,.044],[-.128,.059],[-.117,.067],[-.116,.034]]);
    for(const k of [-1,1]){
      for(const j of [-1,1]){
        const g=new T.BoxGeometry(.007,.038,.111).rotateY(k*.62);
        artist(body).add(g.translate(k*.058,j*.027,-.153),cast);
      }
      lathe(body,cast,zero,'x',[[.111,.024],[.111,.059],[.134,.051],[.178,.039],[.185,.039],[.185,.03],[.158,.024]].map(([x,r])=>[k*x,r]));
      // Bearing saddle and inner shoulder stop at the outer race.
      annulus(body,cast,X(k*.103),'x',.023,.048,.021);
      const saddle=new T.TorusGeometry(.045,.0048,7,steps,.5*tau).rotateY(PI/2).rotateX(PI/2);
      artist(body).add(saddle.translate(k*.081,0,0),cast);
      for(const sign of [-1,1])block(body,cast,[k*.092,sign*.045,0],.043,.012,.017,.002);
      annulus(body,dark,X(k*(backing+.158)/2),'x',.021,.031,backing-.158);
      for(const j of [-1,1]){
        const g=new T.BoxGeometry(.146,.008,.045).rotateZ(-k*j*.31);
        artist(body).add(g.translate(k*.177,j*.051,-.006),cast);
      }
      annulus(body,cast,X(k*(backing-.023)),'x',.021,.038,.046);
    }
    const cover=part('diff','diff-cover','Inspection cover',Z(.032),Z(.59),
      'Closes the rear opening and retains lubricant. Cover material and mounting pattern depend on the installed axle.','rearGear',[body],[.13,.89]);
    flange(cover,0,gear);
    const stations=[[.007,.995],[.027,.97],[.066,.88],[.079,.76],[.085,.49],[.085,.001]];
    for(const inset of [0,.004])artist(cover).patch(gear,outline.length,stations.length-1,(u,v)=>{
      const [x,y]=outline[Math.round(u*outline.length)%outline.length], [z,k]=stations[Math.round(v*(stations.length-1))];
      return [x*k,y*k,z-inset];
    });
    for(let i=-1;i<=1;i++)block(cover,gear,[i*.029,0,.085],.009,.083,.007,.002);
    for(const [i,[x,y]] of holes.entries()){
      const id=hardware(part('diff','cover-screw-'+(i+1),'Cover screw · study '+(i+1),[x,y,.04],Z(.675),
        'Illustrative clamping position. Confirm fastener layout, seal method and procedure before service.','',[cover,body],[0,.88]));
      cyl(id,steel,Z(-.011),.004,.022,'z',10);
      cyl(id,bronze,Z(.0035),.008,.007,'z',6);
      cyl(id,steel,Z(.0006),.009,.0012,'z',12);
    }
    const carrier=rotation(part('diff','carrier','Differential carrier',zero,Z(.287),
      'Windowed case supports the cross shaft and carries the ring gear. Open example only. Verify axle identification and differential type.','rearGear',['ring-gear','cross-pin'],[.40,.84]),'x');
    for(const k of [-1,1]){
      lathe(carrier,cast,zero,'x',[[.037,.016],[.037,.046],[.046,.05],[.055,.044],[.062,.025],[.093,.025],[.093,.016]].map(([x,r])=>[k*x,r]));
      for(const j of [-1,1])block(carrier,cast,[0,k*.042,j*.015],.085,.012,.017,.005);
      annulus(carrier,gear,Y(.042*k),'y',.007,.017,.015);
    }
    annulus(carrier,gear,X(-.054),'x',.04,.068,.014);
    const ring=rotation(part(carrier,'ring-gear','Final drive ring gear',X(-.04),X(-.162),
      'Mesh with the drive pinion turns torque into the carrier. Graphic teeth do not specify count, ratio, backlash or contact pattern.','rearGear',[carrier,'drive-pinion'],[.76,1]),'x');
    lathe(ring,gear,zero,'x',[[-.007,.051],[-.007,.085],[.014,.075],[.014,.061],[.003,.051]]);
    teeth(ring,'x',1,.084,.091,-.007,.021,42,.88,-.01);
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      cyl(ring,bronze,[-.025,.059*cos(a),.059*sin(a)],.006,.008,'x',6);
      cyl(ring,machined,[-.013,.059*cos(a),.059*sin(a)],.0036,.018,'x',8);
    }
    const pinion=rotation(part('diff','drive-pinion','Drive pinion',[0,-.015,-.083],Z(-.26),
      'Receives drive from the shaft flange. Tooth geometry and center offset are illustrative.','rearGear',[ring,'pinion-flange'],[.33,.92]),'z');
    cyl(pinion,machined,Z(-.077),.014,.15,'z');
    cyl(pinion,gear,zero,.019,.026,'z',steps,.025);
    teeth(pinion,'z',1,.025,.031,-.013,.026,12,-.4,-.006);
    for(const [name,z,travel] of [['inner',-.124,.30],['outer',-.192,.46]]){
      const id=part('diff','pinion-'+name,'Pinion bearing · '+name,[0,-.015,z],Z(-travel),
        'Supports the drive pinion and reacts thrust. Preload, shims and bearing selection are unresolved.','rearGear',[body,pinion],[.26,.94]);
      bearing(id,'z',.014,.03,.023);
    }
    const spacer=part('diff','pinion-spacer','Bearing spacer',[0,-.015,-.158],Z(-.38),
      'Separates the bearing seats. No reuse, preload or adjustment specification is inferred.','rearGear',['pinion-inner','pinion-outer'],[.26,.94]);
    annulus(spacer,steel,zero,'z',.014,.019,.045);
    const seal=part('diff','pinion-seal','Drive pinion oil seal',[0,-.015,-.208],Z(-.52),'Seals around the rotating flange journal.','rearGear',[body,'pinion-flange'],[.24,.9]);
    annulus(seal,rubber,zero,'z',.019,.03,.009);
    torus(seal,steel,Z(-.003),.022,.0013,'z');
    const flangeId=part('diff','pinion-flange','Companion flange',[0,-.015,-.23],Z(-.575),'Illustrative input flange joins the rear universal joint to the pinion. Hardware and spline profile unverified.','',[pinion,'rear-joint'],[.2,.9]);
    lathe(flangeId,steel,zero,'z',[[-.009,.014],[-.009,.058],[.002,.058],[.006,.031],[.011,.019],[.026,.019],[.026,.014]]);

    const pin=part(carrier,'cross-pin','Differential cross shaft',zero,Y(.19),'Supports the two differential pinions in the illustrated open carrier.','rearGear',['spider-upper','spider-lower'],[.69,.83]);
    // Withdraw the gears through the open windows. Sending gears straight
    // along their axes would push them through a smaller bearing journal.
    const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
    cyl(pin,machined,zero,.0069,.1,'y');
    for(const s of [-1,1]){
      const side=s<0?'left':'right',label=s<0?'Left':'Right',tag='rear-'+side;
      const spider=part(carrier,s<0?'spider-lower':'spider-upper',s<0?'Lower spider gear':'Upper spider gear',Y(s*.023),Y(s*.084),
        'Allows side gears to rotate at different speeds while rolling around the cross shaft.','rearGear',[pin,'side-gear-left','side-gear-right'],[.78,1]);
      // Both pitch cones share an apex and follow the displayed 14:10
      // tooth samples. Offset the planet by half a tooth to enter the gap.
      lathe(spider,gear,zero,'y',[[-.006,.007],[-.006,.0105],[.008,.0205],[.011,.0205],[.011,.007]].map(([x,r])=>[x*s,r]));
      teeth(spider,'y',s,.0105,.0138,-.006,.014,10,0,.01,.5);
      items.get(spider).extraction=(g,t)=>{
        // Roll away from the cross shaft hole before fanning the two pinions.
        const angle=PI*.5*ramp(t,0,.31),exit=ramp(t,.31,.65);
        g.rotation.x=angle;
        g.position.y=s*(.023*cos(angle)+.098*Math.max(0,(t-.65)/.35));
        g.position.z=s*(.023*sin(angle)+.058*exit);
      };
      const sideGear=part(carrier,'side-gear-'+side,label+' side gear',X(s*.028),X(s*.085),
        'The splined center couples a half shaft to the differential.','rearGear',['axle-'+side,'spider-upper','spider-lower'],[.91,1]);
      items.get(sideGear).extraction=(g,t)=>{
        // Opposite windows. Keep the side gears between the case cheeks
        // until they clear the case, then move out along the shaft axes.
        g.position.z=-s*.116*ramp(t,0,.68);
        g.position.x=s*(.028+.083*Math.max(0,(t-.68)/.32));
      };
      lathe(sideGear,gear,zero,'x',[[-.016,.013],[-.016,.0153],[-.006,.0293],[-.003,.0293],[.002,.024],[.009,.021],[.009,.013]].map(([x,r])=>[x*s,r]));
      teeth(sideGear,'x',s,.0153,.0185,-.016,.01,14,0,.014);
      const cb=part(carrier,'carrier-bearing-'+side,label+' carrier bearing',X(s*.08),X(s*.213),
        'Carries the differential journals in the stationary casting. Bearing variant depends on axle.','rearGear',[carrier,body],[.74,1]);
      bearing(cb,'x',.025,.041,.025);
      const axleId=rotation(part(axle,'axle-'+side,label+' axle shaft and flange',X(s*(face-.016)/2),X(s*.366),
        'Transfers torque from the side gear to the wheel mounting flange. Spline and stud counts are representative.','',[sideGear,tag+'-drum','axle-bearing-'+side],[.15,.77]),'x');
      const c=(face-.016)/2;
      cyl(axleId,machined,X(s*.007),.0125,2*c-.014,'x');
      for(let i=0;i<(low?8:18);i++){
        const a=tau*i/(low?8:18);
        cyl(axleId,steel,[s*(.035-c),.012*cos(a),.012*sin(a)],.00135,.042,'x',5);
      }
      lathe(axleId,steel,zero,'x',[[-.03,.0125],[-.018,.024],[0,.032],[0,.06],[.009,.06],[.009,.024],[.016,.022],[.016,.001],[-.03,.001]].map(([x,r])=>[s*(x+c),r]));
      const studs=circle(.041,5);
      for(const [y,z] of studs)cyl(axleId,bronze,[s*(c+.016),y,z],.004,.032,'x',10);
      const bearingId=part(axle,'axle-bearing-'+side,label+' axle bearing',X(s*(backing-.022)),X(.143*s),
        'Supports the rotating shaft at the tube end. Confirm installed housing and bearing family.','rearGear',[body,axleId],[.45,.97]);
      items.get(bearingId).refs.push('rearBrake');
      bearing(bearingId,'x',.0125,.021,.022);
      const lip=part(axle,'axle-seal-'+side,label+' axle oil seal',X(s*(backing-.005)),X(s*.192),
        'Retains lubricant where the rotating shaft exits the tube.','rearGear',[axleId,body],[.39,.96]);
      items.get(lip).refs.push('rearBrake');
      annulus(lip,black,zero,'x',.0125,.021,.01);
      torus(lip,steel,X(s*.004),.017,.001,'x');

      const end=part('rolling',tag+'-end',label+' rear wheel assembly',[s*track,h,R],[s*.59,0,.09],'The brake assembly stays with the live axle in this study.');
      const wheel=part(end,tag+'-wheel',label+' rear wheel',zero,X(s*.35),'Wheel and tire envelope from the vehicle profile. Decorative lug pattern only.','',[axleId],[0,.65]);
      const mesh=shell.wheel.clone();mesh.scale.set(s,1,1);items.get(wheel).group.add(mesh);
      const brake=part(axle,tag+'-brake',label+' rear drum brake',X(s*backing),X(s*.047),
        'Catalog includes multiple drum sizes. The shoe geometry, lever layout and spring positions are illustrative. No brake adjustment or service sequence implied.','rearBrake',[axleId],[.73,1]);
      annulus(brake,dark,zero,'x',.031,.113,.005);
      for(const r of [.05,.069,.111])torus(brake,cast,X(.002*s),r,.003,'x');
      const drum=part(brake,tag+'-drum',label+' brake drum',X(s*.06),X(s*.53),
        'Cylinder rotates with the axle flange around the stationary shoes. Confirm brake diameter on the vehicle.','rearBrake',[axleId,tag+'-wheel'],[0,.69]);
      lathe(drum,cast,zero,'x',[[-.051,.108],[-.051,.122],[-.045,.122],[-.04,.116],[-.005,.116],[.004,.107],[.004,.096],[-.002,.096],[-.007,.108]].map(([x,r])=>[x*s,r]));
      plate(drum,gear,X(s*.0035),'x',circle(.099),[[0,0,.024],...studs.map(([y,z])=>[-z,y,.005])],.007);
      for(const x of [-.025,-.018,-.011])annulus(drum,cast,X(x*s),'x',.115,.119,.003);
      for(const q of [-1,1]){
        const shoe=part(brake,tag+(q<0?'-shoe-front':'-shoe-rear'),label+(q<0?' forward shoe':' aft shoe'),X(s*.026),[s*.064,0,q*.074],
          'Curved friction lining bears on the rotating drum. Illustration only. Confirm shoe and return hardware before service.','',[brake,drum],[.55,1]);
        function arc(mat,r1,r2,width){
          const perimeter=[];
          for(const k of [1,-1])for(let i=-10;i<=10;i++){
            const a=1.235*i*k/10,r=k>0?r1:r2;
            perimeter.push([-q*r*cos(a),r*sin(a)]);
          }
          plate(shoe,mat,zero,'x',perimeter,[],width);
        }
        arc(gear,.082,.099,.004);arc(steel,.098,.101,.034);arc(lining,.101,.106,.033);
      }
      const wc=part(brake,tag+'-wheel-cylinder',label+' wheel cylinder',[s*.026,.086,0],Y(.117),
        'Hydraulic pressure spreads the shoes through opposed push rods. Do not open the hydraulic system using this study.','rearBrake',[brake]);
      cyl(wc,cast,zero,.014,.052,'z');
      block(wc,cast,[-s*.016,0,0],.02,.021,.039,.004);
      for(const k of [-1,1]){
        cyl(wc,black,Z(k*.025),.015,.009,'z');
        cyl(wc,steel,Z(k*.031),.006,.011,'z');
      }
      const springs=part(brake,tag+'-returns',label+' shoe return springs',X(s*.035),X(s*.103),'Spring paths are conceptual. Stored energy hazard.','',[tag+'-shoe-front',tag+'-shoe-rear'],[.42,.85]);
      for(const k of [-1,1])artist(springs).bead(k===1?bronze:steel,.0016,u=>[.004*cos(u*tau*14),k*.059+.004*sin(u*tau*14),.143*(u-.5)],low?50:110);
      const adjust=part(brake,tag+'-adjuster',label+' shoe adjuster',[s*.026,-.086,0],Y(-.104),
        'Illustrative threaded adjuster spans the lower shoe ends. Thread handedness and setting unverified.');
      cyl(adjust,steel,zero,.006,.071,'z');
      cyl(adjust,bronze,Z(-.012),.011,.007,'z',10);

      const springX=.399, links=part(axle,tag+'-links',label+' leaf suspension',X(s*springX),Y(.203),
        'Leaf pack, shackle and shock study. Confirm spring code and ride package. Never release loaded spring hardware from this view.','rear',[body],[.36,1]);
      const spring=part(links,tag+'-leaf',label+' spring pack',zero,Y(.115),'Spring carries vertical load and locates the axle. Leaf count and curvature are illustrative.','rear',[tag+'-plate',tag+'-shackle'],[.46,1]);
      for(let layer=0;layer<4;layer++){
        const length=.55-.106*layer;
        const perimeter=[];
        for(const k of [1,-1])for(let i=-14;i<=14;i++){
          const z=k*length*i/14;
          perimeter.push([-z,.074-.008*layer+.0039*k+.067*(z/.55)**2]);
        }
        plate(spring,layer%2?cast:dark,zero,'x',perimeter,[],.052);
      }
      for(const k of [-1,1]){
        annulus(spring,cast,[0,.151,k*.55],'x',.014,.024,.052);
        const eye=part(spring,tag+'-bushing-'+(k<0?'front':'rear'),label+(k<0?' front':' rear')+' spring eye bushing',
          [0,.151,k*.55],X(-s*.145),'Illustrative bushing and inner sleeve. Confirm the spring code and eye position.','rear',[spring],[.28,.82]);
        annulus(eye,rubber,zero,'x',.007,.014,.057);
        annulus(eye,machined,zero,'x',.004,.007,.067);
      }
      for(const k of [-1,1]){
        const z=k*.246,y=.063+.067*(z/.55)**2;
        for(const x of [-.028,.028])block(spring,steel,[x,y,z],.004,.034,.017,.001);
        block(spring,steel,[0,y-.015,z],.061,.004,.017,.001);
        cyl(spring,machined,[0,y+.016,z],.002,.065,'x',8);
      }
      // The catalog lists a spring bolt but does not distinguish all three pivots.
      // Keep each drawing instance separate and leave the number unassigned.
      function pivot(parent,key,title,at,other){
        const id=hardware(part(parent,tag+'-pivot-'+key,label+' '+title,at,X(s*.18),
          'Illustrative pivot. Thread, direction, nut, reuse and tightening requirements are unknown.','',[parent,other],[0,.32]));
        items.get(id).access='Stored spring energy. Confirm the exact support and unloading procedure before any work. Never release loaded hardware.';
        cyl(id,steel,zero,.004,.08,'x');
        cyl(id,machined,X(s*.043),.008,.006,'x',6);
      }
      pivot(spring,'front','front spring bolt',[0,.151,-.55],tag+'-bushing-front');
      const shackle=part(links,tag+'-shackle',label+' rear shackle',[0,.151,.55],Z(.112),'Pivots as the leaf spring changes effective length.','rear',[spring,'rails']);
      for(const k of [-1,1]){
        block(shackle,cast,[k*.031,.033,0],.007,.09,.029,.004);
        block(spring,cast,[k*.031,.175,-.55],.007,.075,.043,.005);
      }
      pivot(shackle,'lower','lower shackle bolt',zero,tag+'-bushing-rear');
      pivot(shackle,'upper','upper shackle bolt',Y(.064),'rails');
      block(links,cast,Y(.038),.056,.017,.092,.003);
      const cap=part(links,tag+'-plate',label+' spring plate',Y(.083),Y(.195),'Distributes spring clamping load across the pack.','rear',[spring,body],[.31,1]);
      const pattern=[];
      for(const k of [-1,1])for(const j of [-1,1])pattern.push([k*.037,j*.036,.0054]);
      plate(cap,gear,zero,'y',[[-.048,-.049],[.048,-.049],[.048,.049],[-.048,.049]],pattern,.009);
      for(const k of [-1,1]){
        const inward=k!==s,location=inward?'inboard':'outboard';
        const id=hardware(part(links,tag+'-ubolt-'+(inward?'in':'out'),label+' axle U-bolt · '+location,X(k*.037),Y(-.43),
          'Example clamp around the axle. Verify orientation, hardware, replacement requirements and torque for this spring package.','',[body,cap,spring],[.13,.63]));
        artist(id).bead(steel,.0048,t=>[0,-.036*sin(PI*t),.036*cos(PI*t)],20);
        for(const j of [-1,1]){
          cyl(id,steel,[0,.052,j*.036],.0048,.104,'y',10);
          const nut=hardware(part(links,id+'-'+(j<0?'front':'rear'),label+' spring clamp nut · '+location+(j<0?' front':' rear'),[k*.037,.094,j*.036],Y(.256),'Illustrative nut and washer. No thread, torque or reuse rule assigned.','',[id,cap],[0,.82]));
          annulus(nut,bronze,zero,'y',.0048,.01,.01,6);
          annulus(nut,steel,Y(-.0055),'y',.0048,.011,.002);
        }
      }
      const damper=part(links,tag+'-damper',label+' rear shock',[-s*.08,.061,s*.067],X(-s*.15),'Damps axle motion. Brackets and inclination are estimated.','rear',[body,'rails']);
      items.get(damper).group.rotation.x=s*.48;
      cyl(damper,dark,Y(-.038),.023,.134);
      cyl(damper,chrome,Y(.064),.009,.07);
      cyl(damper,steel,Y(.028),.024,.009);
      for(const k of [-1,1]){
        annulus(damper,cast,Y(k*.106),'x',.011,.018,.037);
        annulus(damper,rubber,Y(k*.106),'x',.005,.011,.039);
      }
      pipe(links,cast,.012,[-s*.08,0,0],[-s*.08,-.03,s*.016],[-s*.08,-.033,s*.018]);
      pipe(links,cast,.012,[-s*.08,.155,s*.116],[-s*.027,.164,s*.116],[0,.167,s*.116]);
    }

    // Shaft local +Z spans the two joint centers, independent of wheelbase.
    const frontZ=tz+.375,rearZ=R-.304,frontY=.48,rearY=h-.015;
    const half=Math.hypot(rearZ-frontZ,rearY-frontY)/2;
    const shaft=part('power','shaft','Two-piece propeller shaft · Cab Plus',[0,(frontY+rearY)/2,(frontZ+rearZ)/2],[0,-.27,.17],
      'Conditional two-piece arrangement from Mazda bulletin 03-001/99. Confirm equipment before using that bulletin. No transmission type, working angles or phasing inferred.','joint',['transmission','pinion-flange']);
    const inclination=Math.atan2(frontY-rearY,rearZ-frontZ);
    items.get(shaft).group.rotation.x=inclination;
    const coupling=part(shaft,'coupling-tube','Coupling shaft',Z(-half/2),Z(-.37),
      'Front section carries the splined output into the center support. Mating orientation matters.','joint',['front-joint','bearing','center-yoke'],[.35,1]);
    const tube=part(shaft,'rear-tube','Rear driveshaft',Z(half/2),Z(.32),
      'Connects the coupling joint to the rear flange. Existing orientation must be preserved.','joint',['joint','rear-joint'],[.31,1]);
    for(const k of [-1,1]){
      const id=k<0?coupling:tube;
      const a=-half/2+.062,b=half/2-(k<0?.18:.062);
      lathe(id,gear,zero,'z',[[a,.023],[a,.028],[a+.03,.039],[b-.03,.039],[b,.028],[b,.023],[b-.03,.034],[a+.03,.034]]);
      for(const v of [a+.031,b-.031])torus(id,machined,Z(v),.039,.002,'z');
    }
    cyl(coupling,steel,Z(half/2-.106),.015,.154,'z');
    for(let i=0;i<16;i++)cyl(coupling,chrome,[.015*cos(i*tau/16),.015*sin(i*tau/16),half/2-.073],.001,.058,'z',6);
    const support=part(shaft,'bearing','Center bearing and support',Z(-.137),Y(.216),
      'Supports the coupling output. Bearing mount shape and crossmember placement are illustrative.','joint',[coupling,'rails'],[.48,1]);
    bearing(support,'z',.015,.034,.036);
    annulus(support,rubber,zero,'z',.034,.059,.044);
    annulus(support,cast,zero,'z',.059,.067,.05);
    for(const k of [-1,1])block(support,cast,[k*.062,.033,0],.012,.086,.05,.003);
    block(support,steel,[0,.078,0],.206,.014,.052,.003);
    block(support,cast,[0,.097,0],.88,.027,.064,.005);
    for(const k of [-1,1])cyl(support,bronze,[k*.087,.068,0],.01,.01,'y',6);

    function cruciform(id){
      for(const axis of ['x','y']){
        cyl(id,gear,zero,.009,.078,axis);
        for(const k of [-1,1]){
          const v=axis==='x'?X:Y;
          cyl(id,machined,v(k*.035),.014,.022,axis);
          torus(id,dark,v(k*.025),.013,.0017,axis);
        }
      }
    }
    function fork(id,k,alongX){
      const axis=alongX?'x':'y';
      for(const s of [-1,1]){
        const x=alongX?s*.035:0,y=alongX?0:s*.035;
        annulus(id,cast,[x,y,0],axis,.014,.021,.018);
        block(id,cast,[x,y,k*.033],alongX?.018:.034,alongX?.034:.018,.043,.005);
      }
      lathe(id,cast,zero,'z',[[.047,.016],[.047,.038],[.054,.044],[.063,.044],[.063,.016]].map(([z,r])=>[k*z,r]));
    }
    for(const k of [-1,1]){
      const id=part(shaft,k<0?'front-joint':'rear-joint',k<0?'Transmission universal joint':'Axle universal joint',Z(half*k),Z(k*.54),
        'Cross, bearing caps and opposed yokes accommodate shaft angle. This is not the bulletin coupling fastener location.','',k<0?['transmission',coupling]:[tube,'pinion-flange'],[.27,1]);
      items.get(id).group.rotation.x=-inclination;
      cruciform(id);fork(id,-1,true);fork(id,1,false);
      if(k===1)cyl(id,machined,Z(.063),.058,.009,'z');
      else cyl(id,steel,Z(-.073),.026,.032,'z');
    }
    const joint=part(shaft,'joint','Coupling universal joint',zero,zero,
      'Universal joint at the separable center connection. The bulletin documents four bolts. Strap shape, bolt locations, dimensions and head style are estimated.','joint',[coupling,tube]);
    const cross=part(joint,'joint-cross','Coupling cross and bearing cups',zero,[0,-.119,.052],
      'Orthogonal trunnions in bearing cups transfer rotation while allowing articulation.','',['center-yoke','rear-yoke'],[.38,.79]);
    cruciform(cross);
    const yoke=part(joint,'center-yoke','Center bearing yoke',zero,Z(-.113),
      'Fits the coupling output splines. The bulletin distinguishes this connection from the joint retaining bolts.','joint',[coupling,cross],[.5,1]);
    // The split saddle exposes the bearing cup when its strap lifts.
    // These are illustrative stations and radii in drawing coordinates.
    lathe(yoke,cast,zero,'z',[[-.063,.016],[-.063,.044],[-.054,.044],[-.047,.038],[-.047,.016]]);
    annulus(yoke,gear,Z(-.089),'z',.016,.026,.054);
    function halfSeat(id,x,side,finish){
      const path=[],n=low?10:22;
      for(const radius of [.0198,.0142]){
        for(let i=0;i<=n;i++){
          const t=PI*(radius===.0198?i:n-i)/n;
          path.push([-side*radius*sin(t),radius*cos(t)]);
        }
      }
      plate(id,finish,X(x),'x',path,[],.017);
    }
    function lug(id,mat,x,y,z,d){
      const a=.010,b=.0025,c=a-b;
      plate(id,mat,[x,y,z],'z',[[-c,-a],[c,-a],[a,-c],[a,c],[c,a],[-c,a],[-a,c],[-a,-c]],[[0,0,.0065]],d);
    }
    const rearYoke=part(joint,'rear-yoke','Rear shaft yoke',zero,[0,-.119,.052],'Illustrative fork at the front of the rear section. The cross remains captured in the fork during this exploded study.','',[tube,cross],[.38,.79]);
    // The full eyes retain the cross. Clear the open seats axially before
    // lowering this pair out of the line of sight to the yoke nut.
    for(const id of [cross,rearYoke])items.get(id).extraction=(g,t)=>{
      g.position.z=.052*ramp(t,0,.44);
      g.position.y=-.119*ramp(t,.44,1);
    };
    fork(rearYoke,1,false);
    bolt(joint,'yoke-nut','Center yoke retaining nut',Z(-.047),Z(.228),'z',
      'Retains the yoke on the coupling output. This specification applies only to the bulletin arrangement.','joint','yoke',
      'Confirm applicability, mark mating orientation and separate sections as directed. Step 8 requires holding tool 49-5120-710 or equivalent. Read all preparation and compound precautions.',.021);
    Object.assign(items.get('yoke-nut'),{mates:[yoke,coupling],identityGrade:'B',travel:[.72,1]});
    for(const s of [-1,1]){
      const strap=hardware(part(joint,s<0?'strap-left':'strap-right',s<0?'Left retaining strap · study':'Right retaining strap · study',X(s*.035),Z(.092),
        'Representative bearing cup retention only. The bulletin does not establish strap geometry or thread engagement.','',[cross,yoke],[.18,.50]));
      halfSeat(strap,0,1,steel);
      halfSeat(yoke,s*.035,-1,cast);
      block(yoke,cast,[s*.035,0,-.0365],.018,.038,.038,.002);
      for(const j of [-1,1]){
        const n=(s>0?2:0)+(j>0?1:2),id='joint-bolt-'+n;
        lug(strap,steel,0,j*.027,.004,.008);
        lug(yoke,cast,s*.035,j*.027,-.0105,.021);
        bolt(joint,id,'U-joint retaining bolt · '+n,[s*.035,j*.027,.009],Z(.173),'z',
          'One of four retaining bolts joining the Cab Plus coupling and rear shaft assembly. Exact holes and mating faces are reconstructed. Index is not a tightening order.','joint','joint',
          'Confirm two-piece shaft. Use professional support and preserve original alignment marks. See the full bulletin including orientation before step 10. Do not apply this torque to the axle flange.',.01);
        Object.assign(items.get(id),{mates:[strap,yoke,cross],identityGrade:'B',travel:[0,.32],quantity:4});
      }
    }
  }
  root.MazdaAxle={build};
  if(typeof module!=='undefined')module.exports=root.MazdaAxle;
})(typeof window==='undefined'?globalThis:window);
