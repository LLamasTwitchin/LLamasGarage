/* Relationships refer to this model only. A mechanical link does not establish
   a thread form, installation sequence or a measured location. */
(function(root){
  'use strict';
  const faults={
    normal:'Intact loop', supply:'Open supply',return:'Open return',
    resistance:'Resistive feed',ground:'Poor ground',relay:'Relay stuck open',
    short:'Short • protection open',sensor:'Open sensor track'
  };
  // An independent, ideal DC bench. The load in sensor mode represents a
  // resistive sensing element. A short represents the state AFTER protection.
  function solve(fault='normal'){
    if(!Object.hasOwn(faults,fault))throw Error('Invalid exercise');
    const ohms=[fault==='resistance'?4:.1,.05,6,fault==='ground'?5:.1];
    const open=({supply:0,short:0,relay:1,sensor:2,return:3})[fault];
    if(open!=null)ohms[open]=Infinity;
    const amps=12/ohms.reduce((a,b)=>a+b);
    const drops=ohms.map(r=>isFinite(r)?amps*r:12);
    const volts=[12];
    for(const drop of drops)volts.push(volts.at(-1)-drop);
    return {amps,drops,volts,ohms,open};
  }
  const points=['Source +','Protected feed','Load +','Load −','Source −'];
  function reading(fault,a,b,test){
    const {ohms,volts}=solve(fault);
    if(![a,b].every(k=>Number.isInteger(k)&&k>=0&&k<points.length))throw Error('Invalid test point');
    if(test==='ohms'){
      const r=ohms.slice(Math.min(a,b),Math.max(a,b)).reduce((a,b)=>a+b,0);
      return isFinite(r)?r.toFixed(2)+' Ω':'OL · open';
    }
    const v=volts[a]-volts[b];
    return (Math.abs(v)<.005?0:v).toFixed(2)+' V';
  }
  function graph(model,cfg){
    const {items}=model,edges=new Map(),mounts=new Map();
    function connect(a,b,type,ref){
      if(!items.has(a)||!items.has(b))throw Error('Unknown '+type+' link '+a+' / '+b);
      if(a===b)return;
      for(const [id,other] of [[a,b],[b,a]]){
        if(!edges.has(id))edges.set(id,[]);
        const list=edges.get(id);
        if(!list.some(e=>e.id===other&&e.type===type&&e.ref===ref))list.push({id:other,type,ref});
      }
    }
    for(const p of items.values()){
      const id=p.id;
      if(p.fastener||p.hardware){
        const pair=p.mates?.length?p.mates:
          id.startsWith('rail-bolt-')?['ignitionPack','head']:
          id.startsWith('throttle-bolt-')?['throttle','intake']:
          id.startsWith('coil-bolt-')?[p.parent,'head']:
          id==='sub-bolt'?['frontAxle','body']:
          id==='mount-bolt'?['mount','transmission']:
          id==='clamp-nut'?['negative','battery']:[p.parent];
        p.mates=[...new Set(pair)].filter(k=>k!==id);
        for(const k of p.mates){
          connect(id,k,'attachment',id);
          if(!mounts.has(k))mounts.set(k,[]);
          mounts.get(k).push(id);
        }
      }else for(const k of p.mates||[])connect(id,k,'mechanical',id);
    }
    for(const route of [...cfg.circuits,...cfg.flows]){
      const ids=route.nodes;
      const type=route.protectedBy?'electrical':route.id==='drive'?'mechanical':'flow';
      for(let i=1;i<ids.length;i++)connect(ids[i-1],ids[i],type,route.id);
      if(type==='electrical')connect(ids.at(-1),'negative',type,route.id);
    }
    return {edges,mounts};
  }
  // Bulletin 03-001/99 page 2. Read-only reference navigation. No animation
  // may be used to infer the actual sequence or a safe method of support.
  function service(cfg){
    if(cfg.id!=='mazda-b4000-1994'||!cfg.sources.joint)return [];
    return [
      ['1–2','Confirm the symptom and original indexing','joint','Check the bulletin application and alignment marks before separation.'],
      ['3','Coupling and rear shaft','shaft','The bulletin separates these shafts before accessing the center support yoke.'],
      ['4','Center yoke retention','yoke-nut','The nut and yoke are addressed together. Check for the previous repair marking in step 11.'],
      ['5–7','Spline preparation and refit','center-yoke','Review both spline preparation and compound restrictions in the original text. The designated compound applies to the yoke splines only.'],
      ['8','Yoke nut','yoke-nut',cfg.specifications.yoke.note+' '+cfg.specifications.yoke.value+'.'],
      ['9–10','Indexing and joint retention','joint-bolt-1',cfg.specifications.joint.note+' '+cfg.specifications.joint.value+'.'],
      ['11','Repair identification','center-yoke','Review marking and future puller requirements in the bulletin.']
    ];
  }
  // The selected route shows functional dependencies. Project the exercise
  // onto one segment for orientation only, never onto a named pin or fuse.
  function trace(nodes,fault,isolated=false){
    const {amps,open}=solve(fault);
    const last=nodes.length;
    const cut=[1,2,last-2,last-1][open];
    const affected=({resistance:1,ground:last-1})[fault]||cut;
    return {active:!isolated&&amps>0,cut,affected,
      nodes:nodes.concat('negative'),rate:isolated?0:amps/solve().amps};
  }
  const api={graph,service,solve,reading,points,faults,trace};
  root.WorkshopEngineering=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
