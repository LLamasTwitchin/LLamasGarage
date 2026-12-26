/* NHTSA recall snapshot for the active profile.
   Counts and campaigns are source records, not a ranking of what fails most often.
   Retrieved 7 November 2026 from the public NHTSA recalls-by-vehicle API. */
(function(){
  const library={
    'dodge-grand-caravan-2012':{
      retrieved:'7 November 2026',
      sourceUrl:'https://api.nhtsa.gov/recalls/recallsByVehicle?make=dodge&model=grand%20caravan&modelYear=2012',
      vehicleUrl:'https://www.nhtsa.gov/vehicle/2012/DODGE/GRAND%20CARAVAN',
      recalls:[
        {
          date:'29 September 2011',
          id:'11V487',
          makerId:'Chrysler L33',
          component:'Engine and engine cooling',
          affects:'Certain 2012 vehicles with 3.6 L engines built from 31 August 2011 through 13 September 2011. The Grand Caravan is one of several models named. This guide has not verified the engine in the active profile.',
          issue:'NHTSA summary: connecting-rod bearing failure from debris inside the engine block.',
          risk:'Connecting-rod failure may lead to engine seizure, which may increase the risk of a crash.',
          remedy:'Chrysler was to notify owners and replace the engine. Confirm open status with NHTSA or a dealer before treating a van as included.'
        },
        {
          date:'3 April 2012',
          id:'12V141',
          makerId:'Chrysler M13',
          component:'Rear suspension',
          affects:'Certain 2012 Town & Country and Grand Caravan vehicles built from 15 November 2011 through 21 November 2011 only.',
          issue:'NHTSA summary: some right-rear hub and bearing assemblies were not fully machined.',
          risk:'Durability may decrease and a wheel may separate, increasing the risk of a crash.',
          remedy:'Dealers were to replace the right-rear hub and bearing assembly. A 2012 model year alone does not put a van inside this five-day build window.'
        },
        {
          date:'2 May 2012',
          id:'12V191',
          makerId:'Chrysler M17',
          component:'Equipment · power liftgate',
          affects:'Certain 2012 Town & Country and Grand Caravan vehicles built from 9 March 2012 through 12 March 2012 only.',
          issue:'NHTSA summary: the right-side liftgate pinch sensor may not function properly, so more force may be needed to stop the power liftgate near the end of its close.',
          risk:'The liftgate may close on a person, increasing the risk of injury.',
          remedy:'Dealers were to inspect and replace the right-side liftgate pinch sensor if needed.'
        },
        {
          date:'7 May 2014',
          id:'14V234',
          makerId:'Chrysler P25',
          component:'Electrical system',
          affects:'Certain 2010–2014 Town & Country and Grand Caravan vehicles manufactured from 25 August 2010 through 31 October 2013.',
          issue:'NHTSA summary: the driver-door vent-window switch may overheat.',
          risk:'An overheated switch may result in a vehicle fire.',
          remedy:'Dealers were to replace the vent-window switch. Inclusion follows the build range, not the model year by itself.'
        },
        {
          date:'13 June 2017',
          id:'17V376',
          makerId:'Chrysler T33',
          component:'Frontal air bags',
          affects:'Certain 2011–2012 Dodge Grand Caravan vehicles. The campaign is not a statement that every 2012 van has the condition.',
          issue:'NHTSA summary: the driver frontal air bag may deploy unexpectedly if its wiring harness chafes inside the steering wheel and short-circuits.',
          risk:'Unexpected deployment increases the risk of a crash or injury to the driver.',
          remedy:'Dealers were to inspect the air-bag wiring in the steering wheel, replace it if needed, and install a protective cover. Do not probe the restraint circuit from this guide.'
        },
        {
          date:'18 December 2025',
          id:'25V876',
          makerId:'Rollx Vans',
          component:'Adaptive equipment · wheelchair restraints',
          affects:'Certain vehicles, including some Dodge Grand Caravans, only when equipped with QRT-Deluxe or QRT-Max wheelchair restraints. This is an equipment recall, not a Dodge production campaign.',
          issue:'NHTSA summary: the retractors may not lock, so the wheelchair may not be secured.',
          risk:'An unsecured wheelchair can move in transit and increase the risk of injury.',
          remedy:'Rollx was to work with Q\'Straint to inspect and replace retractors as needed. Owner letters were mailed 5 February 2026. It does not apply to a van without that restraint.'
        }
      ]
    },
    'kia-sorento-2011':{
      retrieved:'13 December 2026',
      sourceUrl:'https://api.nhtsa.gov/recalls/recallsByVehicle?make=kia&model=sorento&modelYear=2011',
      vehicleUrl:'https://www.nhtsa.gov/vehicle/2011/KIA/SORENTO',
      vehicleName:'a 2011 Kia Sorento',
      intro:'The owner lookup pasted 13 December 2026 lists two incomplete recalls on this Sorento. The VIN is not stored. Park outside and away from structures until 23V652 is completed. The first two cards are those campaigns. The rest are the other rows from the public 2011 Sorento recall file retrieved the same day. This is not a ranking, and a year-file row is not an open campaign on this vehicle.',
      recalls:[
        {
          date:'25 September 2023',
          id:'23V652',
          makerId:'Kia SC284 · lookup also lists SC284XM · incomplete',
          component:'Hydraulic electronic control unit · fire risk',
          affects:'The owner lookup marks this recall incomplete on this Sorento. The lookup population is certain 2011-2014 Sorento vehicles. The public file also names other Kia models in 23V652. This page did not store the VIN.',
          issue:'NHTSA summary: the hydraulic electronic control unit may short and start an engine-compartment fire while parked or while driving.',
          risk:'An engine-compartment fire while parked or driving can increase the risk of injury.',
          remedy:'Park outside and away from structures until the repair is done. Dealers replace the HECU fuse at no charge. Kia campaign SC284. Customer service 1-800-333-4542. Interim letters were mailed 14 November 2023. Owner letters were mailed 29 March 2024 through 18 June 2024. Do not treat a fuse pulled from this page as the recall repair.'
        },
        {
          date:'21 December 2023',
          id:'23V877',
          makerId:'Kia SC291 · incomplete',
          component:'Engine · fire risk while driving',
          affects:'The owner lookup marks this recall incomplete on this Sorento. The public summary says certain 2011 Sorento vehicles. It does not name a 2.4L, a 3.5L, a bearing, or a build date. A dealer VIN check decides inclusion. This page did not store the VIN.',
          issue:'NHTSA summary: an engine-compartment fire can occur while driving.',
          risk:'A fire increases the risk of injury.',
          remedy:'Dealers install knock-sensor detection software and replace the engine if necessary, at no charge. Owner letters were mailed 9 February 2024. Kia campaign SC291. The owner reports the stall resolved after wiring repairs. This leaves the recall status unchanged.'
        },
        {
          date:'10 June 2015',
          id:'15V626',
          makerId:'Kia SC124 · not confirmed open on this vehicle',
          component:'Automatic transmission · brake-shift interlock',
          affects:'Certain 2011-2013 Sorento vehicles built from 19 October 2009 through 31 January 2013. A year-file row. The owner lookup did not mark this one incomplete.',
          issue:'NHTSA summary: the brake-shift interlock can chip or crack, so the shifter can leave Park without the brake pedal.',
          risk:'The vehicle may roll and increase the risk of a crash.',
          remedy:'Dealers were to replace the brake-shift interlock at no charge. Kia SC124.'
        },
        {
          date:'4 January 2013',
          id:'13V114',
          makerId:'Kia SC098 · not confirmed open on this vehicle',
          component:'Stop lamp switch',
          affects:'The file includes certain 2007-2011 Sorento vehicles among other Kia models. Not marked incomplete on the owner lookup.',
          issue:'NHTSA summary: the stop-lamp switch may fail, so the brake lights can stay dark, cruise may not cancel, and push-button start or the shift interlock can misbehave.',
          risk:'Dark brake lights or cruise that will not cancel can increase the risk of a crash.',
          remedy:'Dealers were to replace the stop-lamp switch at no charge. Kia SC098.'
        },
        {
          date:'25 April 2011',
          id:'11V258',
          makerId:'Kia SC089 · not confirmed open on this vehicle',
          component:'Driveshaft · intermediate shaft',
          affects:'Certain 2011 Sorento 2WD vehicles with an automatic transmission and a 2.4L engine, built from the start of production through 22 May 2010. This page does not know the drivetrain or the engine.',
          issue:'NHTSA summary: intermediate-shaft wear can damage the automatic transmission.',
          risk:'Transmission damage may cause a loss of power and increase the risk of a crash.',
          remedy:'Dealers were to replace the right-side output gear and intermediate shaft at no charge. Kia SC089.'
        },
        {
          date:'31 August 2010',
          id:'10V388',
          makerId:'Kia SC083 · not confirmed open on this vehicle',
          component:'Interior accent lighting',
          affects:'Certain 2011 Sorento vehicles built from 7 September 2009 through 30 July 2010. Not marked incomplete on the owner lookup.',
          issue:'NHTSA summary: some door-trim accent-lighting harnesses may have been soldered badly.',
          risk:'A short while the lights are on can result in a fire.',
          remedy:'Dealers were to replace the accent-lighting harness at no charge. Kia SC083.'
        },
        {
          date:'24 November 2010',
          id:'10V599',
          makerId:'Kia SC087 · not confirmed open on this vehicle',
          component:'Rear brake calipers',
          affects:'Certain 2011 Sorento vehicles built from 14 September 2010 through 4 October 2010 only. Not marked incomplete on the owner lookup.',
          issue:'NHTSA summary: some rear calipers may have been machined wrong, so brake fluid can leak.',
          risk:'A soft pedal and reduced braking can increase the risk of a crash.',
          remedy:'Dealers were to inspect the rear calipers and replace them if needed, at no charge. Kia SC087.'
        },
        {
          date:'10 June 2011',
          id:'11E041',
          makerId:'Curt · aftermarket · not a Kia campaign',
          component:'Aftermarket tow-harness converter',
          affects:'Only vehicles that had Curt tow-harness part 56024 installed. This is not a Kia production recall, and it was not marked incomplete on the owner lookup.',
          issue:'NHTSA summary: the converter is not watertight, so moisture can defeat its circuit protection.',
          risk:'The module can overheat and possibly start a fire.',
          remedy:'Curt was to replace that harness at no charge. Contact Curt, not a Kia dealer, if that part was installed.'
        }
      ]
    }
  };

  const profileId=document.body.dataset.vehicleProfile||'dodge-grand-caravan-2012';
  const pack=library[profileId];
  const root=document.querySelector('#recalls');
  if(!root)return;
  if(!pack){root.hidden=true;return;}
  root.hidden=false;
  root.classList.add('profile-recalls');
  document.querySelectorAll('[data-scroll="recalls"]').forEach(tab=>{tab.classList.remove('caravan-only');tab.hidden=false;});
  window.vehicleRecallLibrary=library;

  const intro=root.querySelector('#recall-intro');
  intro.textContent=pack.intro||('NHTSA returned '+pack.recalls.length+' recall records for '+(pack.vehicleName||'a 2012 Dodge Grand Caravan')+' on '+pack.retrieved+'. They are listed by report date. This is not a ranking by how often a problem occurs, how severe it is, or whether a particular van is included. A campaign can name many models, a short build window, or one engine. The complaint categories elsewhere on this page are a different dataset: owner reports, not recalls.');

  const links=root.querySelector('#recall-links');
  const api=document.createElement('a');
  api.href=pack.sourceUrl;
  api.target='_blank';
  api.rel='noopener';
  api.textContent='Open the NHTSA recall file';
  const vehicle=document.createElement('a');
  vehicle.href=pack.vehicleUrl;
  vehicle.target='_blank';
  vehicle.rel='noopener';
  vehicle.textContent='Open the NHTSA vehicle page';
  links.append(api,document.createTextNode(' · '),vehicle);

  const list=root.querySelector('#recall-list');
  pack.recalls.forEach(item=>{
    const card=document.createElement('article');
    card.className='recall-card';
    const meta=document.createElement('div');
    meta.className='recall-meta';
    meta.textContent=item.date+' · NHTSA '+item.id+' · '+item.makerId;
    const title=document.createElement('h3');
    title.textContent=item.component;
    function paragraph(label,text){
      const p=document.createElement('p');
      const strong=document.createElement('strong');
      strong.textContent=label+' ';
      p.append(strong,document.createTextNode(text));
      return p;
    }
    const campaign=document.createElement('a');
    campaign.href='https://www.nhtsa.gov/recalls?nhtsaId='+item.id;
    campaign.target='_blank';
    campaign.rel='noopener';
    campaign.textContent='Look up '+item.id+' at NHTSA';
    card.append(meta,title,paragraph('Who it can include.',item.affects),paragraph('What the record says.',item.issue),paragraph('Stated risk.',item.risk),paragraph('Stated remedy.',item.remedy),campaign);
    list.append(card);
  });
})();
