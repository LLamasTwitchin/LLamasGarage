/* Sorento-only local charging worksheet. No readings are stored or transmitted. */
(function(){
  if(document.body.dataset.vehicleProfile!=='kia-sorento-2011')return;
  const guide=document.getElementById('guide-content');
  if(!guide)return;

  function field(labelText,id,attrs){
    const label=document.createElement('label');
    label.className='charge-field';
    const title=document.createElement('span');title.textContent=labelText;label.appendChild(title);
    const input=document.createElement('input');input.id=id;input.type='number';input.inputMode='decimal';input.min='0';input.max='20';input.step='0.01';input.placeholder='e.g. 12.76';
    Object.entries(attrs||{}).forEach(([key,value])=>input.setAttribute(key,value));
    label.appendChild(input);return label;
  }
  function checkbox(text,id){
    const label=document.createElement('label');label.className='charge-check';
    const input=document.createElement('input');input.type='checkbox';input.id=id;label.append(input,document.createTextNode(text));return label;
  }
  function makeWorksheet(){
    const section=document.createElement('section');section.className='charge-worksheet';section.setAttribute('aria-labelledby','charge-worksheet-title');
    const head=document.createElement('div');head.className='charge-worksheet-head';
    const eyebrow=document.createElement('p');eyebrow.className='charge-eyebrow';eyebrow.textContent='SORENTO FIELD TOOL · LOCAL ONLY';head.appendChild(eyebrow);
    const title=document.createElement('h4');title.id='charge-worksheet-title';title.textContent='Charging-system check';head.appendChild(title);
    const intro=document.createElement('p');intro.textContent='Enter readings taken directly on the battery posts, with the battery installed and connected. This worksheet interprets a pattern; it cannot test alternator current, battery capacity, or wiring under load.';head.appendChild(intro);section.appendChild(head);
    const caution=document.createElement('div');caution.className='charge-setup-alert';caution.textContent='Never run this vehicle with its battery disconnected. Remove jumper cables before measuring. If the 23V652 park-outside recall is still open, do this outdoors and away from buildings.';section.appendChild(caution);

    const grid=document.createElement('div');grid.className='charge-worksheet-grid';
    const setup=document.createElement('fieldset');setup.className='charge-step';
    const legend=document.createElement('legend');legend.textContent='01 · Confirm the test setup';setup.appendChild(legend);
    setup.append(checkbox('Battery is installed and connected normally','charge-battery-connected'),checkbox('Jumper cables are removed','charge-jumpers-removed'));
    const lampLabel=document.createElement('label');lampLabel.className='charge-field';
    const lampTitle=document.createElement('span');lampTitle.textContent='Battery-shaped warning light while engine runs';lampLabel.appendChild(lampTitle);
    const lamp=document.createElement('select');lamp.id='charge-lamp';
    [['unknown','Not checked / unsure'],['off','Off after starting'],['on','Stays on'],['flicker','Flickers']].forEach(([value,text])=>{const option=document.createElement('option');option.value=value;option.textContent=text;lamp.appendChild(option);});lampLabel.appendChild(lamp);setup.appendChild(lampLabel);
    const setupNote=document.createElement('small');setupNote.className='charge-help';setupNote.textContent='At key ON with the engine stopped, the lamp may illuminate for its bulb check. Record whether it remains on after the engine starts.';setup.appendChild(setupNote);
    const readings=document.createElement('fieldset');readings.className='charge-step';
    const readLegend=document.createElement('legend');readLegend.textContent='02 · Record voltage at the battery posts';readings.appendChild(readLegend);
    const readGrid=document.createElement('div');readGrid.className='charge-reading-grid';
    readGrid.append(field('Engine OFF · volts DC','charge-off',{'aria-describedby':'charge-off-help'}),field('Engine RUNNING · volts DC','charge-running',{ 'aria-describedby':'charge-running-help'}));
    const offHelp=document.createElement('small');offHelp.id='charge-off-help';offHelp.className='charge-help';offHelp.textContent='Kia service inspection reference: 12.5–12.9 V at 20°C after removing surface charge. This does not load-test the battery.';
    const runHelp=document.createElement('small');runHelp.id='charge-running-help';runHelp.className='charge-help';runHelp.textContent='Use a safe, stable reading taken with the battery connected. Stop the engine if it stalls, the reading falls, or anything smells hot.';
    readGrid.append(offHelp,runHelp);readings.appendChild(readGrid);
    grid.append(setup,readings);section.appendChild(grid);

    const actions=document.createElement('div');actions.className='charge-actions';
    const run=document.createElement('button');run.type='button';run.className='charge-run';run.textContent='Interpret my readings';actions.appendChild(run);
    const reset=document.createElement('button');reset.type='reset';reset.className='charge-reset';reset.textContent='Clear worksheet';actions.appendChild(reset);section.appendChild(actions);
    const result=document.createElement('div');result.id='charge-result';result.className='charge-result';result.setAttribute('aria-live','polite');result.setAttribute('aria-atomic','true');result.textContent='Your entries stay on this device for this page session only. Nothing is sent or saved.';section.appendChild(result);
    const foot=document.createElement('p');foot.className='charge-worksheet-foot';foot.textContent='Screening aid · not an OEM pass/fail test. Engine, temperature, load, regulator mode, and exact service procedure are not confirmed for this vehicle.';section.appendChild(foot);

    run.addEventListener('click',()=>{
      result.replaceChildren();
      if(!document.getElementById('charge-battery-connected').checked||!document.getElementById('charge-jumpers-removed').checked){
        result.className='charge-result is-stop';
        const h=document.createElement('strong');h.textContent='Do not interpret this reading yet.';result.appendChild(h);
        const p=document.createElement('p');p.textContent='Install and connect the Sorento battery normally, remove the jumper cables, and measure at the battery posts. Never disconnect the battery while the engine is running.';result.appendChild(p);return;
      }
      const off=Number(document.getElementById('charge-off').value),running=Number(document.getElementById('charge-running').value),lampValue=document.getElementById('charge-lamp').value;
      if(!Number.isFinite(off)||!Number.isFinite(running)||document.getElementById('charge-off').value===''||document.getElementById('charge-running').value===''){
        result.className='charge-result is-stop';const p=document.createElement('p');p.textContent='Enter both engine-off and engine-running readings in volts DC.';result.appendChild(p);return;
      }
      let level='is-watch',heading='Result needs a controlled retest',body='This value sits near a screening boundary. Repeat the measurement with sound connections and the correct engine-specific service procedure, or request a charging-system test.';
      if(running<13.2){level='is-stop';heading='Low charging voltage at the battery posts';body='The running reading is close to resting-battery voltage or below. Under these test conditions, this supports a no-charge or undercharge fault. Do not drive a vehicle that is losing voltage or stalling; arrange a charging-system test or tow.';}
      else if(running>=13.8&&running<=15.2){level='is-good';heading='Charging voltage is present in this snapshot';body='Voltage rose above the resting level during this reading, which suggests the alternator is contributing at that moment. It does not prove battery capacity, alternator output under load, cable integrity, or intermittent operation. If the engine still stalls, continue with the separate start-then-die checks.';}
      else if(running>15.2){level='is-stop';heading='Voltage may be excessively high';body='Stop the engine and have the charging system checked. A regulation or sensing fault can overcharge the battery and damage electronics.';}
      if(lampValue==='on'||lampValue==='flicker'){level='is-stop';heading='Charging warning light is on or flickering';body='Kia’s Owner’s Manual treats this as a generator/charging-system warning. Stop at a safe place, turn the engine off, inspect the belt visually only with the engine off, and arrange service. Do not continue driving if the vehicle is losing power or stalling.';}
      result.className='charge-result '+level;
      const h=document.createElement('strong');h.textContent=heading;result.appendChild(h);
      const p=document.createElement('p');p.textContent=body;result.appendChild(p);
      const delta=document.createElement('p');delta.className='charge-delta';delta.textContent='Recorded change: '+(running-off>=0?'+':'')+(running-off).toFixed(2)+' V from engine off to running.';result.appendChild(delta);
      const branch=document.createElement('p');branch.textContent=running<13.2?'Next split: a technician should compare alternator output with battery-post voltage. Good alternator output but low battery-post voltage points to the high-current path, ALT fuse/link, cable, or connection. Low output at both points points to belt drive, alternator, control circuit, or grounds.':running>15.2?'Do not replace the battery or alternator by guesswork. Have regulation, battery sensing, and charging voltage checked using the exact service procedure.':'If the result looks normal but the engine dies, preserve the codes and check the separate stall patterns: security light, fuel-pump prime, tachometer while cranking, and scan data.';result.appendChild(branch);
    });
    reset.addEventListener('click',()=>{section.querySelectorAll('input').forEach(input=>{if(input.type==='checkbox')input.checked=false;else input.value='';});document.getElementById('charge-lamp').value='unknown';result.className='charge-result';result.textContent='Your entries stay on this device for this page session only. Nothing is sent or saved.';});
    return section;
  }
  function sync(){
    const title=guide.querySelector('h3');
    const active=title&&title.textContent==='Battery voltage falls while running';
    const old=guide.querySelector('.charge-worksheet');
    if(active&&!old)guide.appendChild(makeWorksheet());
    if(!active&&old)old.remove();
  }
  new MutationObserver(sync).observe(guide,{childList:true});
  sync();
})();
