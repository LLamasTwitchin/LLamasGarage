'use strict';
const assert=require('node:assert/strict');
const sources=require('../assets/workshop-sources.js');
const {setups,catalog}=require('../assets/workshop-data.js');
const expected={
  mazda:[7,'fuelChart','tempChart','sender','cluster'],
  jeep:[5,'idleChart','heaterChart','iac','o2-4'],
  kia:[5,'brakeChart','shiftDiagram','brakeSwitch','shiftLock'],
  chevy:[4,'fanOperation','fanChart','fan','fanRelay'],
  dodge:[5,'blowerEnable','blowerChart','blower','blower']
};
const keys=Object.values(expected).flatMap(r=>r.slice(1,3));
const refs=new Set();
for(const id of Object.keys(setups)){
  const c=catalog(id),[previous,a,b,one,two]=expected[c.make];
  for(const key of keys){
    assert.equal(Object.hasOwn(c.sources,key),key===a||key===b);
  }
  for(const [i,key,part] of [[previous,a,one],[previous+1,b,two]]){
    const row=c.cases[i],s=c.sources[key];
    assert.equal(row.id,'case-'+(i+1));
    assert.equal(row.part,part);
    assert(row.refs.includes(key));
    assert(row.refs.every(ref=>Object.hasOwn(c.sources,ref)));
    assert(row.yes!==row.no&&row.verify&&row.question.endsWith('?'));
    assert(s.section&&s.scope&&s.date&&s.accessed&&s.status&&s.revision);
    assert.equal(s.grade,'B');
    assert.equal(new URL(s.url).hostname,'charm.li');
    assert(s.url.includes('/'+id.split('-').at(-1)+'/'));
    refs.add(s.url);
    for(const claim of s.claims||[]){
      assert.equal(claim.verified,false);
      if(claim.kind==='circuit')assert(c.circuits.some(r=>r.id===claim.key&&r.source===key));
    }
  }
}
assert.equal(refs.size,10);
const terminals=sources.kia.shiftDiagram.claims.filter(r=>r.kind==='terminal');
assert.deepEqual(terminals.map(t=>t.key),['I/P-A:27','F06:11','F06:10','CF11:8']);
assert.equal(sources.jeep.oxygen.parts.length,4);
assert(sources.jeep.oxygen.parts.every((p,i)=>p.component==='o2-'+(i+1)&&!p.verified));
assert(sources.mazda.tempChart.conflict.includes('Fig. 30'));
console.log('check-diagnostic-sources: ok (10 new cases, 10 scoped references, 4 conditional terminals)');

// Evidence never transfers across cases, responses, or vehicle profiles.
const {diagnosticEvidence}=require('../assets/workshop-data.js');
const counts={conditional:0,missing:0,conflict:0};
for(const id of Object.keys(setups)){
  const cfg=catalog(id);
  for(const c of cfg.cases){
    assert.equal(c.evidence.unknown.status,'unresolved');
    assert.equal(c.evidence.unknown.sections.length,0);
    for(const answer of ['yes','no']){
      const r=c.evidence[answer];
      assert.equal(r.verified,false);
      assert.equal(r.caseId,c.id);
      assert.equal(r.vehicle,id);
      assert.equal(r.answer,answer);
      counts[r.status]++;
      if(!r.sections.length)continue;
      const key=r.sections[0].ref;
      assert(c.refs.includes(key));
      assert.equal(diagnosticEvidence('unrelated',c,answer,cfg.sources).sections.length,0);
      assert.equal(diagnosticEvidence(id,{...c,part:'wrong'},answer,cfg.sources).sections.length,0);
      assert.equal(diagnosticEvidence(id,{...c,title:'different'},answer,cfg.sources).sections.length,0);
      for(const change of [{vehicle:'other'},{url:''},{section:''},{scope:''},{grade:'E'}]){
        const changed={...cfg.sources,[key]:{...cfg.sources[key],...change}};
        const bad=diagnosticEvidence(id,c,answer,changed);
        assert.equal(bad.status,'incomplete');assert.deepEqual(bad.sections,[]);
      }
      const conflict={...cfg.sources,[key]:{...cfg.sources[key],conflict:'Test discrepancy'}};
      assert.equal(diagnosticEvidence(id,c,answer,conflict).status,'conflict');
    }
  }
}
assert.deepEqual(counts,{conditional:21,missing:49,conflict:2});
assert.equal(catalog('kia-sorento-2011').cases[2].evidence.yes.status,'missing');
assert.equal(catalog('mazda-b4000-1994').cases[8].evidence.no.status,'conflict');
console.log('Answer evidence checks passed across 36 cases');
