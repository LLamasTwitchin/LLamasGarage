/* Procedural coachwork for the vehicle profiles.
   Frame: Three.js Y-up, nose -Z, driver -X. The viewer root scale stays
   (1.16, 0.73, 1). Local X is world/1.16, local Y is world/0.73, local Z is world.
   lx/ly/lz convert real inches into that pre-scale space.
   Hardpoints (length, width, height, wheelbase, overhangs, track, tire, rocker,
   bed) are the published inches. The surface between them is an engineered
   section for that generation, not a scan and not factory CAD. */
(function(rootFactory){
  const STAGE=4.4/5.151,SX=1.16,SY=0.73,GROUND=0.075;
  const inch=n=>n*0.0254;
  const stage=n=>inch(n)*STAGE;
  const round=n=>Math.round(n*1000)/1000;
  // Axle stations are rounded independently to 0.001 stage unit. The span helper uses
  // that same rounding so a recorded wheelbase can be compared with the mesh.
  function stations(spec){
    const half=stage(spec.length)/2;
    return {front:round(-half+stage(spec.frontOverhang)),rear:round(-half+stage(spec.frontOverhang)+stage(spec.wheelbase))};
  }
  function axleSpanInches(spec){
    if(!spec||![spec.length,spec.frontOverhang,spec.wheelbase].every(Number.isFinite))return null;
    const {front,rear}=stations(spec);
    return (rear-front)/inch(1)/STAGE;
  }
  const vanBody={width:1.998/.0254,length:5.151/.0254,height:1.75/.0254,
      frontOverhang:.961/.0254,wheelbase:3.078/.0254,trackFront:1.666/.0254,trackRear:1.647/.0254,tire:[225,65,17]};
  // Normalize only at the model boundary. Do not round metric publications to
  // the accompanying decimal-inch value or match options by substring.
  // A published reference configuration can constrain the illustration.
  // Verified service data additionally needs a documented variant scope.
  function scopeIssue(profile,cfg,source,claim,service=false){
    if(!profile.id||cfg.id!==profile.id||claim.vehicle!==profile.id||
      (source.vehicle!==undefined&&source.vehicle!==profile.id))return 'Vehicle mismatch or missing vehicle ID';
    if(source.conflict||claim.conflict)return 'Unresolved conflict';
    if(source.role==='comparison'||source.role==='code-index')return 'Background reference only';
    const present=x=>typeof x==='string'&&x.trim()&&!/^unknown$/i.test(x.trim());
    if(!present(source.section)||!present(source.url)||!/^https:\/\/[^/\s]+/.test(source.url))return 'Missing reference or section';
    const options=String(cfg.config||'').split('·').map(s=>s.trim());
    const requirements=[];
    for(const record of [source,claim]){
      if(!Object.hasOwn(record,'requires'))continue;
      const values=Array.isArray(record.requires)?record.requires:[record.requires];
      if(!values.length||values.some(v=>!present(v)||/\b(unknown|reported|open|unconfirmed|reference)\b/i.test(v)))return 'Unresolved equipment requirement';
      requirements.push(...values);
    }
    if(!service){
      if(requirements.some(v=>!options.includes(v)))return 'Reference configuration mismatch';
      return '';
    }
    if(source.grade!=='A'||!present(source.title)||!present(source.scope))return 'Direct source and scope required';
    if(!requirements.length&&claim.allVariants!==true)return 'Variant coverage missing';
    // Only reviewed, public configuration evidence belongs in this list.
    // Local inspection notes and profile descriptions cannot raise a grade.
    if(requirements.some(v=>!cfg.confirmedEquipment?.some(item=>item.vehicle===profile.id&&item.option===v&&
      item.confirmed===true&&present(item.reference)&&!item.conflict)))return 'Installed equipment unconfirmed';
    return '';
  }
  function dimensionClaims(profile,cfg,key){
    const height=key==='height';
    const candidates=[];
    for(const [ref,source] of Object.entries(cfg.sources)){
      for(const claim of source.claims||[]){
        if(claim.kind!=='dimension'||claim.parameter!=='bodyIn.'+key)continue;
        const factor=claim.unit==='in'?1:claim.unit==='mm'?25.4:null;
        if(!factor||!Number.isFinite(claim.value)||claim.value<=0)continue;
        const eligible=claim.vehicle===profile.id&&cfg.id===profile.id&&claim.key===key&&claim.binds===true
          &&(height?claim.component==='body'&&claim.field==='geometry'&&claim.from==='Ground plane'&&claim.to==='Highest body point'
            :claim.component==='rearAxle'&&claim.field==='location'&&claim.from==='Front axle centerline'&&claim.to==='Rear axle centerline')
          &&!scopeIssue(profile,cfg,source,claim)
          &&['A','B','C'].includes(source.grade)&&!!source.section&&!!source.url;
        candidates.push({ref,source,claim,factor,eligible});
      }
    }
    const unique=candidates.filter(c=>c.eligible).length===1;
    return candidates.map(c=>({...c,applicable:c.eligible&&unique}));
  }
  const wheelbaseClaims=(p,c)=>dimensionClaims(p,c,'wheelbase');
  const heightClaims=(p,c)=>dimensionClaims(p,c,'height');
  function boundBody(profile,cfg){
    const spec=profile.model.bodyIn||(profile.id==='dodge-grand-caravan-2012'?vanBody:null);
    if(!spec)return profile;
    const binding=wheelbaseClaims(profile,cfg).find(c=>c.applicable);
    const wheelbase=binding?binding.claim.value/binding.factor:spec.wheelbase;
    const vertical=heightClaims(profile,cfg).find(c=>c.applicable);
    const height=vertical?vertical.claim.value/vertical.factor:spec.height;
    if(spec===profile.model.bodyIn&&spec.wheelbase===wheelbase&&spec.height===height)return profile;
    return {...profile,model:{...profile.model,bodyIn:{...spec,wheelbase,height}}};
  }
  function layout(spec){
    const half=stage(spec.length)/2;
    const {front,rear}=stations(spec);
    const track=n=>stage(n)/2/SX;
    return {
      proportions:{width:round(inch(spec.width)),length:round(inch(spec.length)),height:round(inch(spec.height))},
      standIn:{nose:round(-half),tail:round(half),width:round(stage(spec.width)/SX)},
      axles:{front,rear,trackFront:round(track(spec.trackFront)),trackRear:round(track(spec.trackRear))}
    };
  }
  function closes(spec){
    return Math.abs(spec.frontOverhang+spec.wheelbase+spec.rearOverhang-spec.length);
  }
  // Each station runs from the front bumper (0) to the tail (1).
  // The roof stations, window openings, and sheet-metal curvature are artistic fits.
  const shapes={
    ford:{cowl:.285,roof:.391,end:.563,back:.59,hood:.638,belt:.697,sill:.193,roofWidth:.853,panes:[.525],spokes:6},
    mazda:{cowl:.266,roof:.367,end:.551,back:.587,hood:.588,belt:.65,sill:.186,roofWidth:.821,panes:[.481],spokes:8},
    dodge:{cowl:.188,roof:.35,end:.907,back:.981,hood:.515,belt:.623,sill:.124,roofWidth:.857,panes:[.465,.701],spokes:5},
    jeep:{cowl:.264,roof:.392,end:.87,back:.973,hood:.55,belt:.62,sill:.183,roofWidth:.828,panes:[.53,.748],spokes:5},
    chevy:{cowl:.265,roof:.416,end:.84,back:.967,hood:.53,belt:.66,sill:.143,roofWidth:.814,panes:[.552,.766],spokes:5},
    kia:{cowl:.255,roof:.401,end:.853,back:.964,hood:.542,belt:.651,sill:.153,roofWidth:.817,panes:[.546,.75],spokes:5}
  };
  // One indexed draw per material per subassembly, even for the small trim details.
  function batch(T,parent){
    const buckets=new Map();
    function add(geo,material){
      const {position,normal}=geo.attributes;
      if(!buckets.has(material))buckets.set(material,{p:[],n:[],i:[]});
      const {p,n,i}=buckets.get(material),base=p.length/3;
      for(const v of position.array)p.push(v);
      for(const v of normal.array)n.push(v);
      if(geo.index){for(const v of geo.index.array)i.push(base+v);}
      else for(let k=0;k<position.count;k++)i.push(base+k);
      geo.dispose();
    }
    function finish(){
      for(const [material,{p,n,i}] of buckets){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
        g.setIndex(i);
        parent.add(new T.Mesh(g,material));
      }
      buckets.clear();
    }
    function patch(mat,cols,rows,fn){
      const positions=[],indices=[];
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        positions.push(...fn(i/cols,j/rows));
        if(i&&j){
          const d=j*(cols+1)+i,a=d-cols-2;
          indices.push(a,a+1,d,a,d,d-1);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setIndex(indices);g.computeVertexNormals();add(g,mat);
    }
    function bead(mat,r,fn,count=16){
      const pts=Array.from({length:count+1},(_,i)=>new T.Vector3(...fn(i/count)));
      add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),count,r,6,false),mat);
    }
    function oval(mat,pos,x,y,z){
      add(new T.SphereGeometry(1,20,12).scale(x,y,z).translate(...pos),mat);
    }
    function block(mat,pos,x,y,z,r=0,tilt=0){
      if(!r){add(new T.BoxGeometry(x,y,z).rotateX(tilt).translate(...pos),mat);return;}
      // Rounded cross section in the XY plane, softly bevelled along Z.
      const s=new T.Shape(),b=Math.min(r*.55,z*.42),w=x/2-b,h=y/2-b,a=Math.min(w,h,r);
      s.moveTo(-w+a,-h);s.lineTo(w-a,-h);s.quadraticCurveTo(w,-h,w,-h+a);
      s.lineTo(w,h-a);s.quadraticCurveTo(w,h,w-a,h);s.lineTo(-w+a,h);
      s.quadraticCurveTo(-w,h,-w,h-a);s.lineTo(-w,-h+a);s.quadraticCurveTo(-w,-h,-w+a,-h);
      const geo=new T.ExtrudeGeometry(s,{depth:z-2*b,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:4});
      add(geo.translate(0,0,b-z/2).rotateX(tilt).translate(...pos),mat);
    }
    return {add,patch,bead,oval,block,finish};
  }

  function build({THREE:T,profile,materials:M}){
    const make=profile.id.split('-')[0],shape=shapes[make];
    const ford=make==='ford',truck=ford||make==='mazda',van=make==='dodge',jeep=make==='jeep',chevy=make==='chevy',kia=make==='kia';
    const {roof,cowl,end,back,hood,belt,sill,roofWidth,panes}=shape;
    const spec=profile.model.bodyIn||vanBody;
    const L=stage(spec.length),H=stage(spec.height),W=stage(spec.width)/2;
    const {axles}=layout(spec),stations=[axles.front/L+.5,axles.rear/L+.5];
    const [section,aspect,inches]=spec.tire,R=(inches*25.4+2*section*aspect/100)*STAGE/2000;
    const X=x=>W*x,Y=y=>GROUND+H*y,Z=t=>(t-.5)*L,P=(x,y,t)=>[X(x),Y(y),Z(t)];
    const {sin,cos,PI,abs,sqrt,min,max,pow}=Math,lerp=(a,b,t)=>a+(b-a)*t;
    const sat=x=>max(0,min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x));
    const mix=(a,b,u)=>a.map((x,i)=>lerp(x,b[i],u));
    function assembly(name){
      const g=new T.Group();g.name=name;g.scale.set(1/SX,1/SY,1);return g;
    }
    const body=assembly('Coachwork'),cabin=assembly('Interior'),under=assembly('Frame'),wheel=assembly('Tire and alloy');
    const {patch,bead,block,oval,finish}=batch(T,body);
    const {paint,wheelFinish,upholstery,seatInsert}=M;
    const material=(color,roughness=.42,metalness=.2,extra={})=>
      new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...extra});
    paint.side=wheelFinish.side=T.DoubleSide;
    const bright=material('#e7e9ed',.19,.88),satin=material('#a8afb7',.31,.7);
    const black=material('#080a0d',.78,.02),seal=material('#15191d',.42,.13);
    const trim=material('#34383d',.39,.33),rubber=material('#1b1c1f',.73,.03);
    const glass=material('#101418',.1,.32,{transparent:true,opacity:.719,depthWrite:false,envMapIntensity:.84});
    const lens=material('#abb6c2',.18,.65,{emissive:'#34383e'});
    const amber=material('#ff820d',.25,.32,{emissive:'#983000'});
    const red=material('#a30910',.2,.41,{emissive:'#560009'});
    const arch=R*(truck?1.135:jeep?1.142:1.113),power=jeep?2.65:2;
    const bed=truck?1-(spec.bedFloor+2.4)/spec.length:1;
    const rail=truck?(spec.bedFloorIn+spec.bedSide)/spec.height:belt+.019;
    const shoulder=t=>hood+(belt-hood)*sin(sat(t/cowl)*PI/2)+
      (rail-belt)*ease((t-cowl)/(truck?bed-cowl:.71))+(kia||chevy?.03*ease((t-.52)/.42):0);
    const distance=t=>min(...stations.map(s=>abs(t-s)*L));
    const lower=t=>{
      const u=distance(t)/arch;
      return u>=1?sill:(R+arch*pow(1-pow(u,power),1/power))/H;
    };
    const roundEnd=t=>1-(truck?.1:.19)*pow(1-sat(t/(truck?.038:.09)),2.8)
      -.102*pow(1-sat((1-t)/.059),2.6);
    function flank(t,y){
      const v=sat((y-sill)/(shoulder(t)-sill));
      const flare=sat(1-Math.abs(Math.hypot(distance(t),H*y-R)-arch)/.138);
      return roundEnd(t)*(.927+.052*sin(v*2.4)+.022*ease(v/.22)
        -.061*ease((v-.88)/.12)-.012*ease((v-.36)/.22)+.017*ease((v-.68)/.08)
        +flare*(jeep||chevy?.056:.028));
    }
    const side=(s,t,y,offset=0)=>P(s*(flank(t,y)+offset),y,t);
    const edge=t=>flank(t,shoulder(t));
    function lettering(label,position,w,h,rotation){
      if(typeof document==='undefined')return;
      const canvas=document.createElement('canvas');
      canvas.width=384;canvas.height=96;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#edeeef';ctx.font='bold italic 86px Arial';ctx.textAlign='center';
      ctx.fillText(label,192,78,382);
      const map=new T.CanvasTexture(canvas);
      map.encoding=T.sRGBEncoding;map.anisotropy=4;
      const badge=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.23,side:T.DoubleSide}));
      badge.position.set(...position);badge.rotation.y=rotation;
      body.add(badge);
    }
    if(truck)for(const s of [-1,1])lettering(ford?'F-150':'B4000',side(s,.223,.562,.016),.143,.038,s*PI/2);
    if(jeep)lettering('Jeep',[0,Y(hood+.003),Z(0)-.013],.146,.041,PI);
    // Separate panel spans meet the wheel openings at their vertical tangents.
    const segments=[0,...stations.flatMap(t=>[t-arch/L,t+arch/L]),1];
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const a=segments[j],b=segments[j+1],well=j%2;
        const station=u=>lerp(a,b,well?(1-cos(PI*u))/2:u);
        patch(paint,well?56:40,22,(u,v)=>{
          const t=station(u),y=lerp(well?max(R/H,lower(t)):sill,shoulder(t),v);
          return side(s,t,y);
        });
        if(!well){
          patch(trim,28,3,(u,v)=>side(s,station(u),sill+.036*v,.003));
          bead(jeep?trim:bright,.006,u=>side(s,station(u),sill+.044,.006),26);
          if(j===2){
            patch(jeep?trim:paint,30,6,(u,v)=>side(s,station(u),sill+.072+v*(jeep?.141:.042),.004+.014*sin(PI*v)));
            bead(jeep?black:satin,.006,u=>side(s,station(u),sill+(jeep?.217:.12),.009),26);
          }
          continue;
        }
        const center=(a+b)/2,arc=(u,r)=>{
          const phi=PI*sat((u-.055)/.89),d=cos(phi);
          return [center-r*Math.sign(d)*pow(abs(d),2/power)/L,
            (R+r*pow(max(0,sin(phi)),2/power))/H-(R/H-sill)*max(0,1-min(u,1-u)/.055)];
        };
        patch(black,64,3,(u,v)=>{
          const [t,y]=arc(u,arch);
          return side(s,t,y,-.4*v);
        });
        patch(jeep?trim:paint,68,7,(u,v)=>{
          const [t,y]=arc(u,arch+v*(jeep?.064:.038));
          return side(s,t,y,.009+.015*sin(PI*v));
        });
        bead(jeep?trim:paint,.009,u=>side(s,...arc(u,arch),.012),64);
        bead(seal,.005,u=>side(s,...arc(u,arch-.006),.001),64);
      }
      // Belt crease, door shut lines, handles and lock cylinders.
      bead(paint,.009,u=>{const t=lerp(truck?.024:jeep?.045:.077,truck?.973:.934,u);return side(s,t,shoulder(t)-.049,.005);},62);
      const doorStart=stations[0]+arch/L+.01;
      const cuts=[doorStart,panes[0],...(truck?[back,bed]:[panes[1]])];
      for(const t of cuts){
        const low=max(sill+.038,lower(t)+.01);
        bead(seal,.0036,u=>side(s,t-.004*sin(PI*u),lerp(low,shoulder(t),u),.006),22);
      }
      for(const t of (truck?[panes[0]-.035]:[panes[0]-.033,van?panes[0]+.035:panes[1]-.039])){
        const y=shoulder(t)-.079,p=side(s,t,y,.002);
        oval(seal,p,.012,.034,.103);
        block(truck?trim:bright,side(s,t,y+.003,.026),.038,.031,.163,.01);
        oval(bright,side(s,t+.017,y-.032,.009),.012,.012,.012);
      }
      if(van)bead(trim,.013,u=>side(s,lerp(.697,.969,u),shoulder(.7)-.038,.013));
      if(s===-1){
        const t=truck?.665:.841,y=shoulder(t)-.09;
        bead(seal,.0035,u=>side(s,t+.063*cos(u*PI*2)/L,y+.063*sin(u*PI*2)/H,.006),28);
      }
    }
    // Dark wheel wells, rocker returns, fluted cargo box and tailgate.
    if(ford){
      block(black,P(0,.339,(cowl+back)/2),W*1.72,.056,L*(back-cowl));
      for(const s of [-1,1])for(const t of stations)block(black,P(s*.76,.39,t),.185,.047,arch*1.84);
    }else{
      block(black,P(0,sill+.055,.508),W*1.47,H*.156,L*.924);
      for(const t of stations)block(black,P(0,.28,t),W*1.51,H*.26,arch*2.12);
    }
    if(truck){
      const floor=spec.bedFloorIn/spec.height;
      block(trim,P(0,floor-.02,(bed+1)/2),W*1.78,H*.04,L*(1-bed));
      for(let i=-8;i<=8;i++)block(seal,P(i*.089,floor+.004,(bed+1)/2),.035,.016,L*(.976-bed),.006);
      for(const s of [-1,1]){
        patch(paint,24,4,(u,v)=>P(s*lerp(.836,edge(lerp(bed,1,u)),v),shoulder(lerp(bed,1,u))+.004*sin(PI*v),lerp(bed,1,u)));
        block(trim,P(s*.84,(floor+rail)/2,(bed+1)/2),.048,H*(rail-floor),L*(1-bed));
        block(trim,P(s*.745,floor,stations[1]),.214,.30,arch*2.2,.06);
        bead(bright,.009,u=>P(s*.851,rail,lerp(bed,.988,u)));
      }
      for(const t of [bed,.992])block(paint,P(0,(rail+floor)/2,t),W*1.76,(rail-floor)*H,.055,.012);
    }

    // Crown and longitudinal hood stampings, swept glasshouse and pillar seals.
    const deck=(x,t)=>P(edge(t)*x,shoulder(t)+.027*(1-x*x)+.009*sin(PI*t/cowl)*Math.exp(-(((abs(x)-.67)*14)**2)),t);
    patch(paint,46,32,(u,v)=>deck(u*2-1,cowl*v));
    patch(paint,30,14,(u,v)=>deck(u*2-1,lerp(back,bed,v)));
    const crown=(x,t)=>P(x*roofWidth,.964+.025*(1-x*x)+.011*sin(PI*(t-roof)/(end-roof)),t);
    patch(paint,28,20,(u,v)=>crown(u*2-1,lerp(roof,end,v)));
    for(const s of [-1,1]){
      bead(seal,.004,u=>deck(s*(.84+.06*u),u*cowl));
      bead(paint,.008,u=>crown(s*.937,lerp(roof,end,u)));
      if(!truck&&!van){
        const top=u=>P(s*.831,.986+.019*sin(u*PI),lerp(roof+.012,end-.006,u));
        bead(chevy||kia?bright:trim,.021,top,30);
        for(const u of [.025,.52,.968])block(trim,top(u).map((v,i)=>i===1?v-.019:v),.056,.051,.139,.014);
      }
    }
    for(const front of [true,false]){
      const a=front?cowl:back,b=front?roof:end;
      const screen=(x,v,offset=0)=>{
        const point=mix(deck(x,a),crown(x,b),v);
        point[2]+=(front?-1:1)*(.043*(1-x*x)*sin(PI*v)+offset);
        point[1]+=.018*sin(PI*v);
        return point;
      };
      patch(glass,24,14,(u,v)=>screen(u*2-1,v));
      for(const s of [-1,1]){
        patch(paint,5,18,(u,v)=>screen(s*(1-u*(front?.06:truck?.113:.089)),v,.008+.009*sin(PI*u)));
        bead(seal,.011,u=>screen(s*(front?.935:truck?.887:.91),u,.013));
        bead(paint,.014,u=>screen(s,u,.002));
      }
      bead(seal,.016,u=>screen(2*u-1,0,.009),30);
      bead(seal,.008,u=>screen(2*u-1,.98,.006),30);
      bead(paint,.019,u=>screen(2*u-1,1,.002),30);
      if(front){
        for(const x of [-.8,-.02]){
          bead(black,.009,u=>screen(x+.726*u,.103-.046*u,.018));
          bead(trim,.007,u=>screen(x+.364+.25*u,.114-.105*u,.021));
        }
      }else{
        if(!truck)bead(black,.011,u=>screen(-.052+.68*u,.136-.066*u,.018));
        block(paint,P(0,.968,end+.005),W*roofWidth*2,.051,truck?.05:.121,.015);
        block(red,P(0,.964,end+(truck?.012:.02)),.29,.03,.025,.006);
      }
    }
    for(const s of [-1,1]){
      const front=v=>lerp(cowl,roof,v),rear=v=>lerp(back,end,v);
      function greenhouse(t,v,offset=0){
        const q=(t-front(v))/(rear(v)-front(v)),base=lerp(cowl,back,q);
        const p=mix(deck(s,base),crown(s,lerp(roof,end,q)),v);
        p[0]+=s*(offset+.03*sin(PI*v)*sin(PI*q));
        p[1]+=.018*sin(PI*v);
        return p;
      }
      const bars=[v=>front(v),...panes.map((t,i)=>v=>t-(i?.013:.006)*v),v=>rear(v)];
      for(let i=0;i<bars.length-1;i++){
        const last=i===bars.length-2;
        const l=v=>bars[i](v)+(i===0?.015:truck?.011:.009);
        const r=v=>bars[i+1](v)-(last?(truck?.016:jeep?.034:van?.019:.037):.01);
        const top=(u)=>.913-(last&&!truck?.062*u*u:.012);
        const base=u=>(truck?.055:.036)+(last&&(kia||chevy)?.226*pow(u,2.8):.01*u);
        const windowAt=(u,h,d=0)=>{
          const v=lerp(base(u),top(u),h);
          const corner=.01*pow(abs(2*h-1),8);
          return greenhouse(lerp(l(v)+corner,r(v)-corner,u),v,d);
        };
        patch(glass,16,10,(u,v)=>windowAt(u,v));
        for(const upper of [0,1]){
          patch(paint,18,4,(u,v)=>{
            const h=lerp(upper,upper?top(u):base(u),v);
            return greenhouse(lerp(l(h),r(h),u),h,.006);
          });
          bead(seal,.012,u=>windowAt(u,upper,.007),20);
          bead(seal,.011,u=>windowAt(upper,u,.009),16);
        }
      }
      for(let i=0;i<bars.length;i++){
        const first=i===0,last=i===bars.length-1,metal=first||last||truck||jeep;
        patch(metal?paint:seal,9,18,(u,v)=>{
          const a=bars[i](v);
          return greenhouse(lerp(a-(first?0:last?(truck?.016:jeep?.034:van?.019:.037):.01),
            a+(last?0:first?.015:truck?.011:.009),u),v,.007+.01*sin(PI*u));
        });
        if(!first&&!last)bead(black,.004,u=>greenhouse(bars[i](u),u,.018));
      }
      bead(paint,.013,u=>greenhouse(lerp(roof,end,u),1,.001),28);
      bead(chevy||kia?bright:seal,.009,u=>greenhouse(lerp(cowl,back,u),0,.009),38);
      // Mirror stalk, gasket, housing and reflective rear face.
      const t=cowl+.052;
      bead(seal,.028,u=>P(s*(.94+.172*u),belt+.025*u,t+.008*u),6);
      block(seal,P(s*1.106,belt+.065,t),.173,.117,.111,.037);
      block(truck?trim:paint,P(s*1.106,belt+.078,t-.006),.177,.091,.084,.035);
      block(satin,P(s*1.106,belt+.065,t+.014),.147,.087,.01,.017);
    }
    // Continuous fasciae. Appliques follow the same wraparound section as the paint.
    for(const front of [true,false]){
      const t=front?0:1,sign=front?-1:1;
      const tip=(x,y,d=0)=>{
        const limit=shoulder(t),f=sat((y-sill)/(limit-sill));
        const pt=P(x*flank(t,y),y,t);
        pt[2]+=sign*(d+.069*(1-x*x)*sin(f*PI));
        return pt;
      };
      patch(paint,40,22,(u,v)=>{
        const x=2*u-1;
        return tip(x,lerp(sill,shoulder(t)+(truck&&!front?0:.027*(1-x*x)),v));
      });
      const band=(mat,x1,x2,y1,y2,d,bow=0)=>patch(mat,32,6,(u,v)=>
        tip(lerp(x1,x2,u),lerp(y1,y2,v),d+bow*sin(PI*v)));
      const outline=(mat,x1,x2,y1,y2,d,r=.007)=>{
        for(const x of [x1,x2])bead(mat,r,u=>tip(x,lerp(y1,y2,u),d));
        for(const y of [y1,y2])bead(mat,r,u=>tip(lerp(x1,x2,u),y,d),26);
      };
      const top=front?hood:shoulder(1),bumper=front?hood-(truck?.164:jeep?.184:.19):.348;
      band(jeep||truck?trim:seal,-1,1,sill-.006,sill+.06,.012,.012);
      band(truck?bright:jeep?trim:paint,-1,1,sill+.052,bumper,.018,.033);
      band(truck?trim:black,-1,1,bumper-.027,bumper-.011,.042,.004);
      // Return the bumper to both fenders instead of leaving the ends open.
      for(const s of [-1,1]){
        for(const [mat,y0,y1,d,bow] of [[seal,sill-.006,sill+.06,.012,.012],
          [truck?bright:jeep?trim:paint,sill+.052,bumper,.018,.033],[truck?trim:black,bumper-.027,bumper-.011,.042,.004]]){
          patch(mat,14,7,(u,v)=>{
            const y=lerp(y0,y1,v);
            const q=u*u,offset=d+bow*sin(PI*v);
            const point=side(s,t-sign*(front?.052:.036)*q,y,.023*sin(u*PI)+.003);
            point[2]+=sign*offset*(1-u)**2;
            return point;
          });
        }
      }
      if(front){
        const gw=ford?.608:truck?.553:jeep?.541:kia?.532:.561;
        const low=bumper+.012,high=hood-.019;
        const grille=(x,v,d=0)=>tip(x*gw*(1-(van?.185:jeep?.017:.093)*(1-v)),
          lerp(low,high,v)+(kia?.021*(1-2*v)*Math.exp(-((x*3)**2)):0),.019+d);
        patch(black,32,10,(u,v)=>grille(2*u-1,v));
        for(const i of [-1,1]){
          bead(bright,.013,u=>grille(i,u,.011));
          bead(bright,.012,u=>grille(u*2-1,(i+1)/2,.011),26);
        }
        if(jeep){
          for(let j=-3;j<=3;j++){
            const x=j*.277;
            bead(satin,.021,u=>grille(x+.129*Math.sign(cos(PI*2*u))*pow(abs(cos(PI*2*u)),.5),
              .5+.491*Math.sign(sin(PI*2*u))*pow(abs(sin(PI*2*u)),.5),.022),36);
          }
        }else{
          for(let j=1;j<(truck?4:8);j++)bead(truck?satin:trim,truck?.009:.005,
            u=>grille(u*2-1,j/(truck?4:8),.004),22);
          if(ford)bead(bright,.028,u=>grille(u*2-1,.51,.023),24);
          if(van||chevy){
            bead(chevy?paint:bright,chevy?.032:.02,u=>grille(u*2-1,.505,.026),24);
            if(van)bead(bright,.024,u=>grille(0,u,.028));
          }
          const logo=grille(0,.5,.054);
          if(chevy){
            block(amber,logo,.206,.047,.024,.006);
            block(amber,logo,.089,.077,.021,.008);
          }else if(!van){
            oval(bright,logo,.098,.034,.014);
            oval(black,[0,logo[1],logo[2]-.007],.092,.03,.012);
            lettering(ford?'FORD':truck?'MAZDA':'KIA',[0,logo[1],logo[2]-.021],.148,.035,PI);
          }
        }
        const y0=sill+.058,y1=bumper-.044;
        band(black,-.587,.587,y0,y1,.057);
        for(let j=1;j<4;j++)bead(trim,.006,u=>tip(.576*(2*u-1),lerp(y0,y1,j/4),.061),24);
        if(truck)block(trim,tip(0,.288,.071),.307,.137,.029,.008);
        for(const s of [-1,1]){
          const light=(u,v,d=0)=>{
            const x=lerp(gw+.032,.997,u);
            const raise=chevy||kia?.013*u*u:0;
            const p=tip(s*(x-.035*(1-v)),lerp(low+.019+.015*u,high-.001,v)+raise,.019+d);
            p[2]+=.012*u*u;
            return p;
          };
          patch(trim,14,7,(u,v)=>light(u,v));
          patch(lens,16,8,(u,v)=>light(.036+.917*u,.068+.86*v,.009+.013*sin(PI*u)*sin(PI*v)));
          for(const u of [.252,.6]){
            const p=light(u,.522,.024);
            oval(bright,p,.059,.061,.009);
            oval(satin,[p[0],p[1],p[2]-.006],.046,.044,.009);
            oval(lens,[p[0],p[1],p[2]-.013],.03,.031,.005);
          }
          for(let i=0;i<12;i++)bead(i%3===0?bright:satin,.0018,v=>light(.06+i*.063,.12+.78*v,.041),5);
          patch(amber,6,4,(u,v)=>light(.804+u*.17,.05+.888*v,.025));
          if(jeep)patch(amber,12,3,(u,v)=>light(u,.025+v*.182,.026));
          for(const k of [0,1]){
            bead(seal,.009,u=>light(k,u,.012));
            bead(seal,.009,u=>light(u,k,.012));
          }
          const start=truck?.022:chevy||kia?.077:.043;
          const turn=(u,v,d)=>{
            const a=start*u,lowerEdge=low+.031+u*(truck?.002:jeep?.033:.112);
            const p=side(s,a,lerp(lowerEdge,shoulder(a)-.016,v),d);
            return mix(light(1,v,.013),p,sat(u*18));
          };
          patch(lens,22,6,(u,v)=>turn(u,v,.013));
          patch(amber,10,6,(u,v)=>turn(truck?u:.712+.286*u,truck?v:.158+.706*v,.023));
          for(const a of [0,1])bead(seal,.005,u=>turn(u,a,.016));
          if(!truck){
            const y=(y0+y1)/2;
            oval(seal,tip(s*.796,y,.044),.121,.067,.028);
            oval(bright,tip(s*.796,y,.066),.052,.049,.017);
            oval(lens,tip(s*.796,y,.078),.039,.036,.012);
          }
        }
      }else{
        const h=truck?.47:.465;
        outline(seal,-.78,.78,.368,top-.016,.007,.005);
        block(trim,tip(0,h,.011),.319,.145,.037,.015);
        block(satin,tip(0,h,.032),.26,.113,.015,.009);
        block(seal,tip(0,h+.084,.01),.18,.045,.03,.009);
        for(const s of [-1,1]){
          const lampTop=truck?top-.018:top+.002;
          band(red,s*.803,s*.995,.364,lampTop,.022,.012);
          band(lens,s*.809,s*.993,.436,.47,.031,.008);
          const tailT=truck?.978:jeep?.945:.932;
          for(const [mat,y0,y1] of [[red,.388,lampTop],[lens,.436,.466]]){
            patch(mat,15,5,(u,v)=>{
              const a=lerp(tailT,1,u),rise=truck||jeep?0:(1-u)*.093;
              return side(s,a,lerp(y0+rise,y1+rise*.18,v),mat===lens?.021:.013);
            });
          }
        }
      }
    }
    finish();

    // The profile length includes the bumpers. Fit the outer trim inside the
    // overhangs while keeping the wheel openings, bed and axle stations fixed.
    const bounds=new T.Box3().setFromObject(body);
    const frontEdge=axles.front-arch-.025,rearEdge=axles.rear+arch+.025;
    const fitZ=z=>z<frontEdge?lerp(-L/2,frontEdge,(z-bounds.min.z)/(frontEdge-bounds.min.z)):
      z>rearEdge?lerp(rearEdge,L/2,(z-rearEdge)/(bounds.max.z-rearEdge)):z;
    for(const mesh of body.children){
      if(mesh.material.map){mesh.position.z=fitZ(mesh.position.z);continue;}
      const {position,normal}=mesh.geometry.attributes;
      for(let i=0;i<position.count;i++){
        const z=position.getZ(i),k=z<frontEdge?(frontEdge+L/2)/(frontEdge-bounds.min.z):
          z>rearEdge?(L/2-rearEdge)/(bounds.max.z-rearEdge):1;
        if(k===1)continue;
        position.setZ(i,fitZ(z));
        const x=normal.getX(i),y=normal.getY(i),nz=normal.getZ(i)/k,len=Math.hypot(x,y,nz)||1;
        normal.setXYZ(i,x/len,y/len,nz/len);
      }
      mesh.geometry.computeBoundingBox();
    }
    // Keep transparency local to the shell when toggling X-ray.
    body.children.forEach(o=>{if(o.material!==paint)o.material=o.material.clone();});
    const seats=batch(T,cabin);
    for(const s of [-1,1]){
      for(const t of [panes[0]-.039,...(truck?[]:[panes[1]-.041]),...(van?[.846]:[])]){
        seats.block(upholstery,P(s*.474,.554,t),.397,.473,.132,.059,.128);
        seats.block(upholstery,P(s*.474,.408,t-.034),.41,.122,.354,.044);
        seats.block(seatInsert,P(s*.474,.777,t+.009),.225,.151,.102,.045,.115);
      }
    }
    seats.block(trim,P(0,belt-.096,cowl+.038),W*1.79,.194,.33,.05);
    seats.bead(seal,.016,u=>[X(-.46)+.135*cos(PI*2*u),Y(belt)+.123*sin(PI*2*u),Z(cowl+.092)-.057*sin(PI*2*u)],30);
    seats.finish();
    const frame=batch(T,under);
    for(const s of [-1,1])frame.block(trim,[s*axles.trackFront*SX*.72,.192,(axles.front+axles.rear)/2],.067,.071,axles.rear-axles.front+.27);
    for(const t of stations)frame.block(satin,P(0,R/H*.73,t),axles.trackFront*SX*2,.062,.072);
    frame.finish();
    // Wheel cross sections are revolved about their axle. One assembly serves all four corners.
    const rim=inches*.0254*STAGE/2,half=section*STAGE/2000,w=batch(T,wheel);
    const polar=(x,r,u)=>[x,r*cos(u*2*PI),r*sin(u*2*PI)];
    function lathe(mat,points,count=60){
      w.patch(mat,count,points.length-1,(u,v)=>{
        const [x,r]=points[Math.round(v*(points.length-1))];
        return polar(x,r,u);
      });
    }
    function ring(mat,x,r,size){
      w.add(new T.TorusGeometry(r,size,6,56).rotateY(PI/2).translate(x,0,0),mat);
    }
    const sectionPoints=[[.75,rim/R-.02],[.89,rim/R],[1,Math.max(.72,rim/R+.021)],[1.016,.8],[.986,.891],[.906,.959],[.758,.991],[.605,1]];
    lathe(rubber,[...sectionPoints.map(([x,y])=>[-x*half,y*R]),...sectionPoints.slice().reverse().map(([x,y])=>[x*half,y*R])]);
    for(const f of [-.56,-.18,.18,.56])ring(black,f*half,R,.0039);
    for(let j=0;j<40;j++){
      const a=j/40;
      if((j+2)%10<5)w.patch(rubber,2,2,(u,v)=>polar(half*1.019,R*(.763+v*.058),a+.012*u+.003*v));
    }
    for(const f of [.74,.855,.899])ring(black,half*(f>.86?.981:1.01),f*R,.0022);
    for(let j=0;j<56;j++)for(const s of [-1,1]){
      w.patch(black,1,2,(u,v)=>polar(s*half*(.54+.385*v),R*(1.006-.045*v*v),(j+.22*u+.32*v)/56));
    }
    if(M.openWheel){
      // Show the brake through the spokes, keeping the legacy fallback intact.
      lathe(trim,[[-half*.77,rim*.935],[-half*.77,rim],[half*.89,rim],[half*.89,rim*.935],[-half*.77,rim*.935]]);
      lathe(satin,[[.8*half,rim*.34],[.8*half,rim*.27],[.34*half,rim*.27],[.34*half,0]]);
    }else{
      lathe(trim,[[-half*.77,0],[-half*.77,rim],[half*.89,rim],[half*.89,rim*.935],[half*.15,rim*.935]]);
      lathe(satin,[[half*.32,0],[half*.32,rim*.795],[half*.25,rim*.795]]);
    }
    ring(bright,half*.94,rim,.009);
    ring(wheelFinish,half*.91,rim*.932,.009);
    ring(trim,half*.33,rim*.636,.005);
    w.block(trim,[half*.499,rim*.631,0],.033,.061,.126,.009);
    for(let j=0;j<shape.spokes;j++){
      const offset=j/shape.spokes;
      for(const pair of (van||kia?[-1,1]:[0])){
        const pt=(u,v,x)=>{
          const halfArc=truck?.026:pair?.014:jeep?.04:.032;
          const angle=offset+pair*lerp(.014,.042,v)+(u*2-1)*halfArc*lerp(1.67,.79,v);
          return polar(half*(x-.121*v+.079*sin(PI*v)),rim*lerp(.23,.973,v),angle);
        };
        w.patch(wheelFinish,6,8,(u,v)=>pt(u,v,1.049+.05*sin(PI*u)));
        for(const side of [0,1]){
          w.patch(satin,2,6,(u,v)=>pt(side,v,.71+.346*u));
          w.bead(bright,.003,v=>pt(side,v,1.052),8);
        }
      }
    }
    lathe(wheelFinish,[[.8*half,.34*rim],[1.1*half,.34*rim],[1.13*half,.289*rim],[1.13*half,0]],32);
    ring(satin,half*1.118,.31*rim,.005);
    w.oval(bright,[half*1.139,0,0],.011,.026,.026);
    // The explorer supplies individually selectable hardware on the Ford.
    const lugCount=ford?6:5;
    for(let j=0;j<lugCount;j++){
      const p=polar(half*1.15,rim*.224,j/lugCount);
      w.oval(black,p,.007,.012,.012);
      if(!M.separateLugs)w.add(new T.CylinderGeometry(.007,.009,.017,6).rotateZ(PI/2).translate(p[0]+.005,p[1],p[2]),bright);
    }
    w.finish();
    const lugSeats=Array.from({length:lugCount},(_,j)=>polar(half*1.15,rim*.224,j/lugCount));
    return {body,cabin,under,wheel,lugSeats,wheelRadius:R,axles,length:L,width:W*2,height:H};
  }
  const api={STAGE,SX,SY,GROUND,layout,closes,build,batch,stations,axleSpanInches,boundBody,wheelbaseClaims,heightClaims,scopeIssue};
  rootFactory.VehicleBodies=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
