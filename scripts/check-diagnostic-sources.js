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
  if(id==='ford-f150-2005'){
    const c=catalog(id);
    assert.equal(c.cases.length,2);
    for(const [i,key] of ['chargeMessage','theftLight'].entries()){
      const s=c.sources[key];
      assert.equal(s.vehicle,id);
      assert.equal(s.grade,'A');
      assert.equal(new URL(s.url).hostname,'www.fordservicecontent.com');
      for(const answer of ['yes','no'])assert.deepEqual(c.cases[i].evidence[answer].sections.map(t=>t.ref),[key]);
    }
    assert(keys.every(key=>!c.sources[key]));
    continue;
  }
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
assert.deepEqual(terminals.map(t=>t.key),['I/P-A:27','F06:11','F06:10','CF11:8','F06:3','F06:4','F06:5','F06:6','F06:7','F06:9']);
assert.match(terminals[4].description,/MF61.*Smart Key.*M10-A.*BCM-MN/);
assert(terminals.slice(4).every(t=>t.component==='shiftConnector'));
assert(terminals.filter(t=>t.description.includes('GF03')).every(t=>['4','9'].includes(t.cavity)));
assert(terminals.every(t=>!t.verified));
assert.match(terminals[1].description,/supply.*SD452-2/);
assert.match(terminals[2].description,/control.*viewing direction/);
assert.match(sources.kia.shiftDiagram.research,/CHG-A and CLG-A/);
assert(sources.kia.shiftDiagram.claims.some(c=>c.component==='brakeSwitch'&&/do not draw the stop lamp switch/.test(c.description)));
assert.equal(sources.kia.stopLampDiagram.grade,'B');
assert.match(sources.kia.stopLampDiagram.research,/G4KE and G4KD/);
assert.equal(sources.kia.sc098.grade,'A');
assert.match(sources.kia.sc098.claims[0].description,/out of Park/);
assert.match(sources.kia.shift.claims[0].description,/brake pedal/);
assert(!sources.kia.stopLampDiagram.claims.some(c=>c.kind==='terminal'));
assert.equal(sources.jeep.oxygen.parts.length,4);
assert(sources.jeep.oxygen.parts.every((p,i)=>p.component==='o2-'+(i+1)&&!p.verified));
assert(sources.mazda.tempChart.conflict.includes('Fig. 30'));
console.log('check-diagnostic-sources: ok (10 scoped references, 10 conditional terminals)');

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
      if(c.next[answer]){
        const next=cfg.cases.find(row=>row.id===c.next[answer]);
        assert(next&&next!==c&&next.evidence.unknown.status==='unresolved');
      }
      if(!r.sections.length)continue;
      const key=r.sections[0].ref;
      assert(c.refs.includes(key));
      for(const change of [{question:'edited'}, {[answer]:'different advice'}, {refs:[]}]){
        assert.equal(diagnosticEvidence(id,{...c,...change},answer,cfg.sources).status,'incomplete');
      }
      assert.equal(diagnosticEvidence('unrelated',c,answer,cfg.sources).sections.length,0);
      assert.equal(diagnosticEvidence(id,{...c,part:'wrong'},answer,cfg.sources).sections.length,0);
      assert.equal(diagnosticEvidence(id,{...c,title:'different'},answer,cfg.sources).sections.length,0);
      for(const change of [{vehicle:'other'},{role:'code-index'},{role:'comparison'},{url:''},{section:''},{scope:''},{grade:'E'},{scope:'other equipment'},{title:'different source'}]){
        const changed={...cfg.sources,[key]:{...cfg.sources[key],...change}};
        const bad=diagnosticEvidence(id,c,answer,changed);
        assert.equal(bad.status,'incomplete');assert.deepEqual(bad.sections,[]);
      }
      const conflict={...cfg.sources,[key]:{...cfg.sources[key],conflict:'Test discrepancy'}};
      assert.equal(diagnosticEvidence(id,c,answer,conflict).status,'conflict');
    }
  }
}
assert.deepEqual(counts,{conditional:52,missing:36,conflict:2});
assert.equal(catalog('kia-sorento-2011').cases[2].evidence.yes.status,'missing');
assert.equal(catalog('mazda-b4000-1994').cases[8].evidence.no.status,'conflict');
console.log('Answer evidence checks passed across 45 cases');

const cases52={
  "mazda-b4000-1994": {
    "4": [
      "Hard start or lost prime",
      "pump",
      [
        "pressureHold",
        "pressureLine"
      ]
    ]
  },
  "jeep-grand-cherokee-2004": {
    "1": [
      "P0505 · immediate key-on",
      "iac",
      [
        "idleChart"
      ]
    ],
    "2": [
      "P0161 · heater 2/2",
      "o2-4",
      [
        "heater",
        "heaterChart"
      ],
      [
        "heaterChart"
      ]
    ]
  },
  "kia-sorento-2011": {
    "1": [
      "Reverse physically blocked · C1513 / P0504",
      "shiftLock",
      [
        "brakeChart",
        "signals"
      ],
      [
        "shiftDiagram",
        "selectorService"
      ]
    ],
    "2": [
      "Battery drain or jump required",
      "battery",
      [
        "parkDraw"
      ]
    ]
  },
  "chevy-equinox-2012": {
    "3": [
      "Brake booster relay history",
      "booster",
      [
        "assistChart"
      ]
    ]
  },
  "dodge-grand-caravan-2012": {
    "2": [
      "Charging warning",
      "alternator",
      [
        "chargingChart"
      ],
      [
        "chargingChart"
      ]
    ]
  }
};
for(const [vehicle,rows] of Object.entries(cases52)){
  const cfg=catalog(vehicle);
  for(const [i,[title,part,yes,no=[]]] of Object.entries(rows)){
    const row=cfg.cases[Number(i)-1];
    assert.equal(row.title,title);
    assert.equal(row.part,part);
    for(const [answer,refs] of Object.entries({yes,no})){
      assert.deepEqual(row.evidence[answer].sections.map(s=>s.ref),refs);
      for(const key of refs){
        const source=cfg.sources[key];
        assert(source.url.includes('/'+vehicle.split('-').at(-1)+'/')||key==='heater');
      }
    }
  }
}
const sorento=catalog('kia-sorento-2011');
assert.deepEqual(sorento.cases[6].next,{yes:'case-11',no:'case-11'});
assert.deepEqual(sorento.cases[10].next,{yes:'case-12',no:'case-12'});
for(const row of sorento.cases.slice(10,12)){
  for(const choice of ['yes','no']){
    assert.deepEqual(row.evidence[choice].sections.map(s=>s.ref),['selectorService']);
    const s=sorento.sources.selectorService;
    assert.match(s.url,/Sorento%202WD%20L4-2.4L.*Shifter%20A%2FT.*Repair%20Procedures/);
    const wrong={...sorento.sources,selectorService:{...s,url:s.url.replace('L4-2.4L','V6-3.5L')}};
    assert.equal(diagnosticEvidence(sorento.id,row,choice,wrong).status,'incomplete');
  }
}
const mapCase=sorento.cases[2];
assert.deepEqual(mapCase.refs,['dtcIndex']);
assert.equal(sorento.sources.dtcIndex.role,'code-index');
for(const c of sorento.cases.filter(c=>c.refs.includes('dtcIndex'))){
  for(const answer of ['yes','no']){
    assert.equal(c.evidence[answer].status,'missing');
    assert.deepEqual(c.evidence[answer].sections,[]);
  }
}
assert.equal(mapCase.question,'Does key-on MAP disagree with independent local pressure after unit correction?');
assert.deepEqual(mapCase.next,{yes:'case-8',no:'case-8'});
const [status,response,retest]=sorento.cases.slice(7);
assert.deepEqual(status.next,{yes:null,no:response.id});
assert.equal(retest.id,'case-10');
assert.match(status.question,/completed monitor.*Unknown/);
assert.match(response.question,/technician.*warm-engine.*waveform/);
assert.equal(sorento.cases[3].evidence.no.status,'missing');
for(const [row,answer,refs] of [
  [status,'yes',['mapMonitor']],[status,'no',['mapMonitor','mapStrategy']],
  [response,'yes',['mapResponse','mapVerify']],[response,'no',['mapResponse','mapVerify']],
  [sorento.cases[3],'yes',['angle','yawComms','yawSignal']],
  [retest,'yes',['angleVerify','yawCommsVerify','yawSignalVerify']],
  [retest,'no',['angleVerify','yawCommsVerify','yawSignalVerify']]
]){
  assert.deepEqual(row.evidence[answer].sections.map(s=>s.ref),refs);
  for(const key of refs){
    const s=sorento.sources[key];
    assert.equal(s.vehicle,sorento.id);
    assert(s.url.includes('/Kia/2011/Sorento%202WD%20L4-2.4L/'));
    assert(s.url.includes('/'+s.title.split(' · ')[1].split(' ')[1]+'/'));
    for(const wrong of [undefined,sorento.sources.dtcIndex,{...s,url:s.url.replace('L4-2.4L','V6-3.5L')}]){
      const bad=diagnosticEvidence(sorento.id,row,answer,{...sorento.sources,[key]:wrong});
      assert.equal(bad.status,'incomplete');
      assert.deepEqual(bad.sections,[]);
    }
  }
}
const archived=catalog('mazda-b4000-1994');
const start=archived.cases[4],cranking=archived.cases[10];
assert.equal(start.question,'Was the original concern no crank?');
assert.deepEqual(start.next,{yes:null,no:'case-11'});
assert.deepEqual(start.evidence.yes.sections.map(s=>s.ref),['starterChart','interlockStudy']);
assert.equal(start.evidence.no.status,'missing');
assert.equal(cranking.evidence.no.status,'missing');
assert.equal(cranking.evidence.yes.sections[0].ref,'crankChart');
assert.match(archived.sources.interlockStudy.section,/typical/);
assert(!archived.sources.panelMap.claims);
const lamp=archived.cases[5];
assert.equal(lamp.id,'case-6');
assert.equal(lamp.question,'Is only one lamp affected?');
assert.deepEqual(lamp.refs,['turnCircuit','turnLamp']);
assert.match(lamp.yes,/3157.*front.*3156.*rear.*field note only/);
assert.match(lamp.no,/separate turn and hazard flashers.*shared switch/);
assert.deepEqual(lamp.evidence.yes.sections.map(s=>s.ref),['turnLamp']);
assert.deepEqual(lamp.evidence.no.sections.map(s=>s.ref),['turnCircuit','turnLamp']);
assert(archived.sources.turnLamp.url.endsWith('/page_6597/'));
assert(archived.sources.turnCircuit.url.endsWith('/page_6596/'));
for(const ref of lamp.refs){
  assert.equal(archived.sources[ref].grade,'B');
  assert(!archived.sources[ref].claims);
  const missingSheet={...archived.sources,[ref]:undefined};
  assert.equal(diagnosticEvidence(archived.id,lamp,'no',missingSheet).status,'incomplete');
  assert.equal(diagnosticEvidence(archived.id,lamp,'yes',missingSheet).status,ref==='turnLamp'?'incomplete':'conditional');
}
const [general,entry,temperature,stationary]=[2,7,8,9].map(i=>archived.cases[i]);
assert.equal(stationary.id,'case-10');
assert.equal(entry.next.no,stationary.id);
assert.equal(entry.next.yes,null);
assert.deepEqual(entry.evidence.yes.sections.map(s=>s.ref),['fuelChart']);
assert.deepEqual(entry.evidence.no.sections.map(s=>s.ref),['clusterEntry']);
assert.match(stationary.question,/Only if the fuel pointer stayed still/);
assert.match(stationary.yes,/step 5.*Step 6/);
assert.match(stationary.no,/Step 3.*load side.*step 5.*supply side.*step 4/);
assert.deepEqual(temperature.refs,['tempChart']);
for(const answer of ['yes','no']){
  assert.equal(general.evidence[answer].status,'missing');
  assert.equal(temperature.evidence[answer].status,'conflict');
  assert.equal(stationary.evidence[answer].status,'conditional');
  assert.deepEqual(stationary.evidence[answer].sections.map(s=>s.ref),['clusterEntry','clusterSupply']);
  const mismatch=diagnosticEvidence(archived.id,stationary,answer,{...archived.sources,clusterSupply:archived.sources.fuelChart});
  assert.equal(mismatch.status,'incomplete');
  assert.equal(mismatch.sections.length,0);
}
assert.deepEqual(archived.cases.filter(c=>c.next.no===stationary.id||c.next.yes===stationary.id).map(c=>c.id),[entry.id]);
assert.equal(archived.sources.clusterSupply.url,archived.sources.clusterEntry.url+'page_6191/');
assert(!archived.sources.clusterSupply.claims&&!archived.sources.clusterEntry.claims);
const disputed=archived.cases[8];
const noWarning={...archived.sources,tempChart:{...archived.sources.tempChart,conflict:null}};
assert.equal(diagnosticEvidence(archived.id,disputed,'yes',noWarning).status,'conflict');
