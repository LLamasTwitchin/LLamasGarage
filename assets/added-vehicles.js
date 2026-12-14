/* Owner case-study profiles. No VIN is stored. Fuse arrays stay empty until a cover is transcribed, except the 2011 Sorento engine-bay rows, which are a labeled secondary transcription. */
(function(){
  const meters=4.4/5.151;
  function axle(frontM,rearM,trackFrontM,trackRearM){
    const half=m=>((m/2)*meters)/1.16;
    return {front:frontM,rear:rearM,trackFront:half(trackFrontM),trackRear:half(trackRearM||trackFrontM)};
  }
  const sorentoLimit='StartMyCar engine-bay table for the 2011 Sorento (XM), which cites the 2011 owner manual. Retrieved 13 December 2026. Not a photo of this cover. The cover label wins. Two interior tables on that page disagree, so they are not listed.';
  function bayFuse(n,amp,name,extra){
    return Object.assign({n:n,amp:amp,name:name,group:'Powertrain',cavity:String(n),panel:'Engine compartment',limit:sorentoLimit},extra||{});
  }
  window.extraVehicleProfiles={
    'jeep-grand-cherokee-2004':{
      schemaVersion:1,
      id:'jeep-grand-cherokee-2004',
      identity:{year:2004,make:'Jeep',model:'Grand Cherokee',market:null,trim:null,powertrain:null},
      coverage:{
        ownerGuide:'No owner publication is loaded for this Jeep',
        userFuseImages:false,
        serviceManual:false,
        trimVerified:false,
        options:'Engine, drivetrain, and paint are not stated. A 2004 Grand Cherokee was offered with a 4.0L I6 or a 4.7L V8. This page does not choose one.'
      },
      model:{
        kind:'three-webgl-procedural',
        bodyStyle:'suv',
        mark:'WJ',
        geometry:'Approximate procedural SUV using published WJ exterior figures. Not factory CAD and not the Grand Caravan mesh.',
        proportions:{width:1.84,length:4.62,height:1.76},
        standIn:{nose:-1.971,tail:1.971,width:.98},
        axles:axle(-1.275,1.022,1.511,1.511),
        palette:{body:'#5c6560',wheel:'#858e8b',interior:'#30383a'},
        cameraViews:{
          exterior:{position:[4.6,2.6,-5.2],target:[0,.9,0]},
          underhood:{position:[1.5,2.5,-3.6],target:[0,.8,-.8]},
          underside:{position:[.4,-3.4,.8],target:[0,.34,.2]}
        },
        scenes:['exterior','underhood','underside','exploded']
      },
      data:{
        fuses:[],
        groupInfo:{},
        guides:[
          {
            title:'P0505 idle air control',
            reason:'The owner log names P0505, idle air control. A code names a monitored circuit. It does not prove the idle-air motor, the wiring, or the brake booster has failed.',
            checks:[
              'After a code clear, write down whether P0505 is already present at key-on, before the engine is cranked.',
              'The owner log says a powertrain computer can check for an electrical short at power-up, on the order of 100 milliseconds. An instant code, before cranking, is the pattern they treat as an idle-air motor or wiring short rather than a vacuum leak.',
              'The same log says a faulty brake booster can leak vacuum and disturb idle. That is a different question, for a code that shows up with the engine running or with a vacuum symptom.',
              'Do not replace the idle-air control or the booster from the code alone.'
            ],
            meaning:'Two patterns are being separated: an electrical short check at power-up, and a possible vacuum leak at the brake booster. The log does not say which pattern this Jeep has.',
            branch:'Record the timing of the code before you treat it as a part. Key-on before crank is one test. A vacuum symptom with the engine running is another.',
            stop:'Stop if the pedal goes low, braking changes, you smell fuel, or the engine will not stay running safely. This page has no Jeep fuse cavities and no service procedure.',
            refs:[]
          },
          {
            title:'Owner report snapshot',
            reason:'The supplied vehicle report is a snapshot for this case study. It is not an appraisal and it was not rechecked here.',
            checks:[
              'The report lists 277,000 miles, a VICO score of 63 (Good), and an estimated value of $4,113.',
              'It also says 2 active recalls. This page did not confirm that count. A year/make/model recall file is not the same thing as an open campaign on one vehicle.',
              'Paint, trim, engine, and drivetrain were not in the notes used here.'
            ],
            meaning:'Mileage, score, and value stay labeled as the owner report. They are not a market quote from this site.',
            branch:'Use the recall block in the case log before treating "2 active recalls" as a list of campaigns.',
            stop:'Do not buy, sell, or reject a vehicle from this snapshot.',
            refs:[]
          }
        ],
        components:{
          battery:{label:'Battery',zone:'bay',pos:[-.32,-1.15,.82],role:'12-volt supply. Location is approximate on the stand-in SUV.',refs:['No Jeep fuse crosswalk is loaded on this page.'],color:'#d5b444'},
          engine:{label:'Engine',zone:'bay',pos:[.05,-.72,.78],role:'Engine mass only. The owner log does not say whether this Jeep has the 4.0L I6 or a 4.7L V8.',refs:['Published 2004 Grand Cherokee engines included both. This page does not choose.'],color:'#608f87'},
          iac:{label:'Idle air control',zone:'bay',pos:[.22,-.48,.96],role:'The P0505 lesson points at this circuit. The marker is an approximate teaching pin, not a connector and not a proven failed part.',refs:['Owner log · P0505 pattern'],color:'#df7540'},
          brakeBooster:{label:'Brake booster',zone:'bay',pos:[-.28,-.18,.9],role:'A possible vacuum source in the owner log. A leak here can disturb idle. The marker does not mean the booster on this Jeep has failed.',refs:['Owner log · vacuum pattern, separate from an instant power-up code'],color:'#ad6e73'},
          fuelTank:{label:'Fuel tank',zone:'under',pos:[0,.55,.36],role:'Approximate tank mass. JeepSpecs lists 20.5 gallons for the 2004 WJ. That figure is not confirmed for this vehicle.',refs:['https://jeepspecs.com/models/jeep-grand-cherokee/2004-dimensions-and-specifications/'],color:'#c4a242'}
        },
        scenarios:{
          p0505:{
            needs:['timing','booster'],
            name:'P0505 idle air',
            level:'CASE STUDY · NOT A MEASUREMENT',
            copy:'Practice the owner-log pattern for P0505. The readings are written for the lesson. They are not from this Jeep.',
            target:'iac',
            symptom:'P0505 idle air control',
            cause:'the lesson only separates an instant power-up code from a possible booster vacuum leak',
            interrupt:'PATTERN ONLY · NO PART CONDEMNED',
            tests:[
              ['timing','Key-on, before crank','INSTANT','In this lesson the code is already present before the engine turns. The owner log treats that as an electrical short check of the idle-air control or its wiring, because the computer can test for shorts at power-up, on the order of 100 milliseconds.'],
              ['booster','Booster vacuum path','SEPARATE','A faulty brake booster can leak vacuum and affect idle. That pattern is not the same as a code that appears before cranking. This lesson does not decide which one applies.'],
              ['iac','What the code proves','NOT A PART','P0505 names the idle-air circuit. It does not prove the motor, the wiring, or the booster has failed.']
            ],
            hint:'Write down whether the code returns before the engine turns, or only after it runs.',
            code:{PCM:'Training note: P0505 is the owner-log example. The code is not proof a part failed.'},
            repair:'Record the pattern (simulation)',
            done:'The lesson stores the pattern. It does not replace the idle-air control or the brake booster.',
            path:['Battery','Powertrain computer','Idle-air control','Possible booster vacuum']
          }
        }
      },
      caseLog:{
        kicker:'OWNER CASE STUDY',
        title:'2004 Jeep Grand Cherokee',
        lede:'Sections on this profile come from the owner report and from public year/make/model sources. Nothing here was read from a VIN. The 3D body is a procedural SUV, not factory CAD and not the Grand Caravan mesh.',
        blocks:[
          {h:'Report snapshot',p:['Mileage 277,000, VICO score 63 (Good), and an estimated value of $4,113 are copied from the owner report. They are not rechecked and they are not an appraisal.'],items:[]},
          {h:'P0505',p:['The note says a faulty brake booster can cause a vacuum leak that leads to P0505. It also says that if P0505 appears instantly, before cranking, after the codes were cleared, that pattern points at an electrical short in the idle-air motor or its wiring. The reason given is that the powertrain computer checks for shorts at power-up, within about 100 milliseconds. Neither pattern proves a part has failed.'],items:[]},
          {h:'Recalls',p:['The owner report says 2 active recalls. This page did not confirm that count.','On 17 November 2026 the public NHTSA recalls-by-vehicle file for make Jeep, model Grand Cherokee, model year 2004 returned 14 rows. That file is not a ranking and a row does not mean this vehicle is included. Build date and equipment decide eligibility. Several rows are aftermarket equipment, not original-equipment campaigns.'],items:[
            '15V046, 15V673, and 12V527 are Chrysler air-bag control-module campaigns. Their manufacture-date windows are not the same.',
            '06V197 and 09V117 are heated-seat campaigns. They apply only where that equipment, and in one case an earlier repair, matches the campaign.',
            '04V112 is filed under starter assembly, 04V048 under labels, and 03V079 under steering gear. This page does not restate the defect narrative.',
            'The same file includes aftermarket lamp, fuel-pump, and master-cylinder campaigns. Those are not original-equipment recalls.'
          ]},
          {h:'Body and powertrain',p:['JeepSpecs lists the 2004 WJ at 181.7 inches long, 72.3 inches wide at the B-pillar, 69.4 inches high, with a 105.9 inch wheelbase, 32.1 / 43.6 inch overhangs, and a 59.5 inch track. Kelley Blue Book lists overall length as 181.3 inches. The model uses the JeepSpecs length and says the difference out loud. Paint is not known. The color on the model is a teaching gray-green, not a paint code. Engine and drivetrain are not stated, so the underside is a generic center mass, not a transfer case.'],items:[]},
          {h:'What this profile does not have',p:['No owner guide, no fuse-cover transcription, and no service manual are loaded. The Grand Caravan TIPM list, diagrams, walks, and quiz stay on that vehicle. The learning-hub note about fuse rating cites the 2012 Grand Caravan owner guide. It is not a rule transcribed for this Jeep.'],items:[]}
        ],
        links:[
          {href:'https://jeepspecs.com/models/jeep-grand-cherokee/2004-dimensions-and-specifications/',label:'JeepSpecs 2004 WJ dimensions'},
          {href:'https://www.kbb.com/jeep/grand-cherokee/2004/specs/',label:'Kelley Blue Book 2004 Grand Cherokee specs'},
          {href:'https://api.nhtsa.gov/recalls/recallsByVehicle?make=jeep&model=grand%20cherokee&modelYear=2004',label:'NHTSA 2004 Grand Cherokee recall file'}
        ]
      },
      provenance:{
        manual:null,
        report:'Owner vehicle report and repair log. VIN excluded. Mileage, VICO score, value, and the "2 active recalls" line are that report.',
        dimensions:'https://jeepspecs.com/models/jeep-grand-cherokee/2004-dimensions-and-specifications/',
        recalls:'NHTSA recallsByVehicle, Jeep Grand Cherokee, 2004, retrieved 17 November 2026. Count 14. Not a VIN lookup.'
      },
      trainingDataSynthetic:true
    },
    'mazda-b4000-1994':{
      schemaVersion:1,
      id:'mazda-b4000-1994',
      identity:{year:1994,make:'Mazda',model:'B4000',market:null,trim:'Cab Plus',powertrain:'4.0L OHV V6, RWD. Transmission not chosen.'},
      coverage:{
        ownerGuide:'No owner publication is loaded for this truck',
        userFuseImages:false,
        serviceManual:false,
        trimVerified:false,
        options:'Cab Plus, gray paint, RWD, and the 4.0L numbers come from the owner log. The log lists both a 5-speed manual and a 4-speed automatic, so this page does not pick a transmission. Bed length is not measured.'
      },
      model:{
        kind:'three-webgl-procedural',
        bodyStyle:'pickup',
        mark:'B4',
        geometry:'Approximate procedural extended-cab pickup. Cab Plus length and wheelbase follow the 202.7 in / 125 in listings. Not factory CAD and not the Grand Caravan mesh.',
        proportions:{width:1.76,length:5.15,height:1.63},
        standIn:{nose:-2.20,tail:2.20,width:.92},
        axles:axle(-1.356,1.356,1.48,1.48),
        palette:{body:'#8a8c88',wheel:'#4b5458',interior:'#30383a'},
        cameraViews:{
          exterior:{position:[5.1,2.5,-5.6],target:[0,.8,.1]},
          underhood:{position:[1.6,2.4,-3.7],target:[0,.75,-.9]},
          underside:{position:[.5,-3.5,.9],target:[0,.32,.15]}
        },
        scenes:['exterior','underhood','underside','exploded']
      },
      data:{
        fuses:[],
        groupInfo:{},
        guides:[
          {
            title:'Loses fuel prime',
            reason:'The owner log describes crank, wait, crank, then it starts. The suspected cause is a fuel-pump check valve that lets the line drain back to the tank. A successful key-on pause test supports that idea. It does not prove the pump, the valve, or a relay has failed.',
            checks:[
              'Turn the key to ON and do not crank. Leave it there about 3 seconds. Repeat that two or three times, then start.',
              'If it then starts immediately, the owner log treats that as support for the check valve losing prime.',
              'If it still cranks and waits, the same test did not confirm the check valve. Look at the power-box diode note before replacing a pump.'
            ],
            meaning:'The key-on pause is a prime test from this truck\'s log. It is not a pressure specification and it is not a command to open a fuel line.',
            branch:'Immediate start after the pauses supports the check-valve note. A no-start after the pauses means this test did not identify the cause.',
            stop:'Stop if you smell fuel, see a leak, or the cranking drags the battery down. Do not open fuel lines from this page.',
            refs:[]
          },
          {
            title:'PCM power diode',
            reason:'The owner log says a rusted diode in the power distribution box can cause an intermittent stall, a no-start, or a parasitic battery drain. Cleaning the contacts or replacing the diode is the step they recorded.',
            checks:[
              'The log places the diode in the power distribution box, not in a drawn schematic.',
              'The later note on this truck is that replacing the diode left it starting normally. That is one result, not a test limit for every B4000.',
              'Rust on a contact can be cleaned or the part replaced. This page does not give a cavity number.'
            ],
            meaning:'A rusted diode is a reported cause on this truck. An intermittent stall still has other causes, including the prime loss above.',
            branch:'If the truck starts after the diode is cleaned or replaced, the log treats that as the fix on this truck. If it does not, the diode was not the whole story.',
            stop:'Disconnect the battery before you pull a rusty power-box part apart. Stop if a connector is hot or brittle.',
            refs:[]
          },
          {
            title:'Passenger turn signal pigtail',
            reason:'The owner log records a 3-wire pigtail for a 3157 bulb on the passenger side of this truck. The colors are a field note for this connector, not an OEM schematic for every B4000.',
            checks:[
              'Grey is recorded as the turn signal.',
              'Red/blue is recorded as the running light.',
              'Black/yellow is recorded as ground.',
              'Match the bulb number and the connector you actually have before you splice anything.'
            ],
            meaning:'Wire colors from one pigtail do not identify a fuse, a pin number, or the other side of the truck.',
            branch:'If the reported colors match the connector in your hand, the note is usable for this repair. If they do not, stop and trace that connector instead of forcing the colors.',
            stop:'Do not splice a lamp circuit from this note when the colors disagree.',
            refs:[]
          },
          {
            title:'Salvage price note',
            reason:'Pick Your Part prices in the log are an undated quote. They are not a current price.',
            checks:[
              '13–15 inch tire: $24.70 plus a $2.90 state fee.',
              'Steel wheel: $28.95. Aluminum wheel: $56.60.',
              'The log does not date the visit or name the yard location.'
            ],
            meaning:'Use the numbers as a historical note from the owner log. Call the yard for a current price.',
            branch:'A listed price is not a promise that the part is in stock or that it fits this Cab Plus.',
            stop:'Do not treat the quote as a present-day charge.',
            refs:[]
          }
        ],
        components:{
          battery:{label:'Battery',zone:'bay',pos:[-.3,-1.25,.74],role:'12-volt supply on the stand-in truck. Approximate location.',refs:['No fuse crosswalk is loaded for this B4000.'],color:'#d5b444'},
          engine:{label:'4.0L V6',zone:'bay',pos:[0,-.55,.72],role:'Owner log: 4.0L OHV V6, 160 hp, 225 lb-ft, RWD. The block on the model is approximate mass, not a service diagram.',refs:['Owner log · engine'],color:'#608f87'},
          pcmDiode:{label:'PCM power diode',zone:'bay',pos:[.38,-1.2,.7],role:'Owner log: diode in the power distribution box. Rust on it was tied to stalling, no-start, or a battery drain. Replacing it left this truck starting normally. Approximate marker, not a cavity map.',refs:['Owner log · power distribution box'],color:'#df7540'},
          fuelPump:{label:'Fuel pump',zone:'under',pos:[.05,1.15,.32],role:'At the tank on this stand-in. The prime complaint is a check valve that lets fuel drain back. The marker is not a measured pump location.',refs:['Owner log · key-on prime test'],color:'#c4a242'},
          turnSignal:{label:'Passenger turn signal',zone:'exterior',pos:[.55,-1.85,.62],role:'Passenger-side 3157 pigtail reported on this truck. Grey turn, red/blue running light, black/yellow ground. Not an OEM pinout.',refs:['Owner log · this truck only'],color:'#e4c577'}
        },
        scenarios:{
          prime:{
            needs:['prime'],
            name:'Crank, wait, then start',
            level:'CASE STUDY · NOT A MEASUREMENT',
            copy:'The engine cranks, pauses, and then fires. The lesson uses the owner\'s key-on prime test. Readings are fictional.',
            target:'fuelPump',
            symptom:'Loses fuel prime',
            cause:'the lesson treats an immediate start after key-on pauses as support for a check valve that lost prime',
            interrupt:'PRIME LOST IN THE LESSON · PUMP NOT CONDEMNED',
            tests:[
              ['prime','Key ON, do not crank','STARTS AFTER','Leave the key ON about 3 seconds, two or three times, then crank. In this lesson it starts immediately. The owner log reads that as support for the fuel-pump check valve. It does not prove the pump failed.'],
              ['diode','Power-box diode','RUST IN THE LOG','A rusted PCM power diode in the distribution box is a separate note: stall, no-start, or a battery drain. On this truck, replacing the diode left it starting normally. That result is not a specification.'],
              ['signal','Turn-signal colors','THIS TRUCK','Passenger 3157 pigtail in the log: grey turn, red/blue running, black/yellow ground. Not a factory schematic.']
            ],
            hint:'Do the key-on pauses before you buy a pump. Then read the diode note if it still will not start.',
            code:{PCM:'No code is claimed. The lesson is a prime test, not a scan.'},
            repair:'Record the prime test (simulation)',
            done:'The lesson records an immediate start after the key-on pauses. It does not replace the pump.',
            path:['Battery','Power distribution','Fuel pump check valve','Engine']
          }
        }
      },
      caseLog:{
        kicker:'OWNER CASE STUDY',
        title:'1994 Mazda B4000',
        lede:'Cab Plus, gray, RWD, 4.0L OHV V6. The owner log gives 160 hp, 225 lb-ft, and 19.6 gallons. Transmission is listed as 5-speed manual or 4-speed automatic, so neither is selected. The model is a procedural pickup, not factory CAD and not the Grand Caravan mesh.',
        blocks:[
          {h:'Published size',p:['Kelley Blue Book\'s 1994 B-Series Cab Plus page lists overall length 202.7 inches, wheelbase 125 inches, width 69.4 inches, and fuel capacity 19.6 gallons. CarsDirect\'s trim comparison lists the same 202.7 / 125 figures for the Cab Plus columns, and 197.5 inches / 114 inch wheelbase for the 4x2 long-bed column. This model uses the Cab Plus pair. Height on the CarsDirect Cab Plus 4x2 column is 64.0 inches. Track width was not taken from those tables, so the stance is a teaching stand-in. Bed length is not measured.'],items:[]},
          {h:'Parts note from the owner log',p:['The log calls the truck essentially a rebadged Ford Ranger and names 1983–1997 Ranger, 1991–2000 Explorer, Mazda B-Series, and Mazda Navajo as compatible. That is the owner\'s interchange note, not a checked fitment list. A separate parts chart treats the 4.0 OHV as a 1993–1997 Ranger twin. The wider year range and that chart are not the same claim. Confirm the part in hand.'],items:[]},
          {h:'Starting and the diode',p:['Crank, wait, crank, then start. The log suspects the fuel-pump check valve losing prime. The recorded test is key ON, not cranking, for about 3 seconds, repeated two or three times, then start. An immediate start supports the check valve. It does not prove a part failed.','A rusted PCM power diode in the power distribution box is recorded as a cause of intermittent stalling, no-start, or a battery drain. Cleaning the contacts or replacing the diode is the recorded step. On this truck, replacing the diode left it starting normally.'],items:[]},
          {h:'Lamp pigtail and salvage prices',p:['Passenger turn-signal connector, this truck: 3157 bulb, grey turn, red/blue running light, black/yellow ground. That is not an OEM schematic.','Undated Pick Your Part quote: 13–15 inch tire $24.70 plus a $2.90 state fee, steel wheel $28.95, aluminum wheel $56.60. Not a current price.'],items:[]},
          {h:'What this profile does not have',p:['No owner guide and no fuse crosswalk. The Grand Caravan TIPM is a different vehicle. A CarsDirect comparison row lists 20.0 gallons for one Cab Plus trim while the owner log and the KBB Cab Plus fuel figure say 19.6. This page does not pick a tank size.'],items:[]}
        ],
        links:[
          {href:'https://www.kbb.com/mazda/b-series-cab-plus/1994/specs/',label:'Kelley Blue Book 1994 B-Series Cab Plus'},
          {href:'https://www.carsdirect.com/mazda/b4000/1994/specs',label:'CarsDirect 1994 B4000 specs'}
        ]
      },
      provenance:{
        manual:null,
        report:'Owner repair log. VIN excluded. Prime test, diode, pigtail colors, interchange note, and salvage prices are that log.',
        dimensions:'https://www.kbb.com/mazda/b-series-cab-plus/1994/specs/ and CarsDirect 1994 B4000 trim comparison. Cab Plus length and wheelbase disagree with the long-bed column.'
      },
      trainingDataSynthetic:true
    },
    'chevy-equinox-2012':{
      schemaVersion:1,
      id:'chevy-equinox-2012',
      identity:{year:2012,make:'Chevrolet',model:'Equinox',market:null,trim:null,powertrain:'2.4L 4-cylinder, 2WD, 6T45'},
      coverage:{
        ownerGuide:'No owner publication is loaded for this Equinox',
        userFuseImages:false,
        serviceManual:false,
        trimVerified:false,
        options:'The owner log names a 2.4L 4-cylinder, 2WD, and a 6T45 6-speed automatic, then a stuck-in-reverse linkage note, voltage codes, a missing brake-booster relay, and a radiator-fan relay. Paint and trim are unknown.'
      },
      model:{
        kind:'three-webgl-procedural',
        bodyStyle:'crossover',
        mark:'EQ',
        geometry:'Approximate procedural crossover from published 2012 exterior figures. Not factory CAD and not the Grand Caravan mesh.',
        proportions:{width:1.84,length:4.77,height:1.68},
        standIn:{nose:-2.037,tail:2.037,width:.98},
        axles:axle(-1.220,1.220,1.598,1.577),
        palette:{body:'#c5c9c6',wheel:'#858e8b',interior:'#30383a'},
        cameraViews:{
          exterior:{position:[4.8,2.4,-5.3],target:[0,.78,0]},
          underhood:{position:[1.5,2.4,-3.6],target:[0,.72,-.9]},
          underside:{position:[.4,-3.4,.8],target:[0,.32,.1]}
        },
        scenes:['exterior','underhood','underside','exploded']
      },
      data:{
        fuses:[],
        groupInfo:{},
        guides:[
          {
            title:'Stuck in reverse',
            reason:'The log says this Equinox is stuck in reverse. It says a wave plate failure causes loss of reverse, and that being stuck in a gear is a physical linkage problem. The named part is the shift linkage cable.',
            checks:[
              'The log says the plastic bushing or socket at the transmission end of the cable has broken, so the car stays in reverse.',
              'Location in the log: driver side of the engine bay, under the battery tray. The marker is that description, not a measured point.',
              'Option in the log: Dorman HELP! 14110 bushing kit, about $14.49. Clean all of the old plastic out of the metal socket before pressing in the new bushing. The log calls that under 30 minutes.',
              'Other option in the log: replace the cable, OEM 23295736, about $45 to $55, about 1 to 1.5 hours for a mechanic.',
              'Dorman describes 14110 as a kit of several bushing sizes plus a retainer, and lists GM 23295736 among non-direct crosses. A retailer fitment list includes the 2010-2017 Equinox. That supports the numbers. It does not prove which bushing in the kit this vehicle needs. The prices are the log, not a current quote.'
            ],
            meaning:'A broken socket can leave the shifter disconnected, so the transmission stays in the gear it was already in. That is the log\'s mechanism. Finding broken plastic in that socket is what would support it. The note does not prove the bushing has failed until that is seen.',
            branch:'If the car will not go into reverse at all, the log points at the wave plate and this cable note does not apply. If the car is stuck in reverse, the log points at the cable bushing under the battery tray.',
            stop:'Chock the wheels and set the parking brake before working on a car the log says is stuck in reverse. Do not replace the 6T45 because the shifter is stuck. Do not use the Grand Caravan fuse list.',
            refs:[]
          },
          {
            title:'Voltage codes after a jump',
            reason:'The log lists C2100-16, C212A-16, and C1246-1C with the ABS notes. It says the first two are system or battery voltage low and were triggered by jump-starting.',
            checks:[
              'C2100-16 and C212A-16, as the log reads them: system or battery voltage low. The log says to clear the codes and drive, and that they should not return if the battery and alternator are healthy.',
              'C1246-1C, as the log reads it: vacuum pressure sensor supply, and a secondary symptom of the low voltage. A GM service definition for this Equinox was not loaded.',
              'Titles published for C2100-16 and C212A-16 on other vehicles say circuit voltage below threshold. That agrees with the log\'s voltage reading. It is not a 2012 Equinox service printout.',
              'No battery voltage, charging voltage, or scan snapshot from this vehicle is on the page. The readings in the lesson are written for practice.'
            ],
            meaning:'Several modules can store low-voltage codes after a jump. The log treats C1246-1C as following those codes. A code does not prove the ABS module, the vacuum sensor, the battery, or the alternator has failed.',
            branch:'If the same codes return on a later drive, the log\'s "clear and drive" step did not finish the diagnosis. Check battery and charging health before replacing a module.',
            stop:'Clearing a code is not proof the charging system is healthy. Do not replace the ABS unit from these three codes alone.',
            refs:[]
          },
          {
            title:'Brake booster relay and fan relay',
            reason:'The log adds two relay notes after the codes. One has no part number and no location. The other names Mopar relay numbers on a Chevrolet.',
            checks:[
              'Missing brake booster relay, in the log: hard brake pedal and a Service Brake Assist warning. The log says this is unlikely to cause limp mode by itself. No location and no part number are given, so there is no marker.',
              'Radiator fan relay, in the log: front passenger side, near the radiator. The log names 56007080AB or 56007078AB.',
              'A Mopar catalog lists 56007080AB as a Chrysler, Dodge, Jeep, and Ram relay, including radiator-fan use. It is not a Chevrolet part number. 56007078AB was not opened as its own listing. Do not order either number for this Equinox from this page.'
            ],
            meaning:'The booster-relay note is a brake-assist complaint, kept separate from limp mode. The fan-relay location can be used as the log\'s description. The part numbers cannot.',
            branch:'A hard pedal with Service Brake Assist is the log\'s booster-relay complaint. It does not, by the log, explain the car sitting in reverse.',
            stop:'Do not install 56007080AB or 56007078AB on this Equinox from this page. Confirm any relay by the cover label and a Chevrolet listing.',
            refs:[]
          }
        ],
        components:{
          battery:{label:'Battery',zone:'bay',pos:[-.55,-1.45,1.12],role:'Approximate battery mass on the stand-in. The log places the broken shift-cable socket under this tray, on the driver side. The battery marker is not that socket.',refs:['Owner log · jump-start voltage codes'],color:'#d5b444'},
          engine:{label:'2.4L',zone:'bay',pos:[.28,-.95,1.05],role:'Owner log: 2.4L 4-cylinder. The block is approximate mass, not a service diagram. Horsepower is not taken from the log.',refs:['Owner log · engine'],color:'#608f87'},
          shiftCable:{label:'Shift cable',zone:'bay',pos:[-.46,-1.05,.5],role:'Owner log: driver side of the engine bay, under the battery tray. The plastic bushing at the transmission end of the shift cable is the named reason the car is stuck in reverse. Approximate marker, not a measured socket.',refs:['Owner log · Dorman 14110 or cable 23295736'],color:'#df7540'},
          transmission:{label:'6T45',zone:'bay',pos:[-.12,-.2,.78],role:'Owner log: 6T45 6-speed automatic, 2WD. The log says a wave plate failure causes loss of reverse, which is a different complaint from being stuck in reverse. This marker is not a teardown and it does not mean the unit has failed.',refs:['Owner log · transmission'],color:'#8e9c9b'},
          fanRelay:{label:'Fan relay',zone:'bay',pos:[.42,-1.72,.58],role:'Owner log: front passenger side, near the radiator. The part numbers in the log, 56007080AB and 56007078AB, are Mopar numbers. A Mopar listing describes 56007080AB as a Chrysler-family relay. Do not treat this marker as that part on a Chevrolet.',refs:['Owner log · location only'],color:'#9aa7a6'},
          fuelTank:{label:'Fuel tank',zone:'under',pos:[0,.7,.34],role:'Approximate tank. Kelley Blue Book lists 18.8 gallons for the 2012 Equinox trims in its table. Not confirmed for this vehicle.',refs:['https://www.kbb.com/chevrolet/equinox/2012/specs/'],color:'#c4a242'}
        },
        scenarios:{
          reverse:{
            needs:['gear','wave','socket'],
            name:'Stuck in reverse',
            level:'CASE STUDY · LINKAGE',
            copy:'Practice the owner-log split between a car stuck in reverse and a car that has lost reverse. The readings are written for the lesson. They are not from this Equinox.',
            target:'shiftCable',
            symptom:'Stuck in reverse',
            cause:'the lesson treats a broken plastic bushing at the transmission end of the shift cable as the reason the shifter no longer moves the transmission, leaving it in reverse',
            interrupt:'SHIFTER DISCONNECTED · TRAINING',
            tests:[
              ['gear','Which complaint','STUCK IN GEAR','The lesson says the car is stuck in reverse. That is a linkage complaint in this log. It is not proof the cable failed until the socket is inspected.'],
              ['wave','Wave plate','DIFFERENT COMPLAINT','The log says a wave plate failure causes loss of reverse. This lesson does not use that failure for a car that is stuck in a gear.'],
              ['socket','Under the battery tray','BROKEN PLASTIC','Driver side of the engine bay. The lesson finds the plastic bushing gone from the metal socket at the transmission end of the cable. Clean the old plastic out before a new bushing. Dorman 14110 and cable 23295736 are the log\'s part numbers.']
            ],
            hint:'Stuck in a gear and loss of reverse are different complaints in this log.',
            code:{PCM:'No powertrain code is loaded for the linkage lesson.',ABS:'No ABS code is loaded for the linkage lesson.'},
            repair:'Bushing lesson only: clean the socket, then the log\'s Dorman 14110 step',
            done:'Training repair only. The log also allows a full cable, 23295736. Neither option was performed on a vehicle by this page.',
            path:['Shifter','Shift cable','Broken bushing','6T45 left in reverse']
          },
          voltage:{
            needs:['codes','charge'],
            name:'Voltage codes after a jump',
            level:'CASE STUDY · LOW VOLTAGE',
            copy:'Practice the log\'s reading of C2100-16, C212A-16, and C1246-1C after a jump-start. The scan text is written for the lesson.',
            target:'battery',
            symptom:'Voltage codes after a jump',
            cause:'the lesson treats the codes as a low-voltage event from a jump-start, with C1246-1C following that event, not as a failed ABS module',
            interrupt:'LOW SUPPLY · TRAINING',
            tests:[
              ['codes','Code split','C2100-16 · C212A-16','The log calls these system or battery voltage low and ties them to a jump-start. C1246-1C is the log\'s vacuum-sensor supply code and is called a secondary symptom. A code is not a failed part.'],
              ['charge','After a clear','EXPECTATION ONLY','The log says to clear the codes and drive, and expects them to stay gone if the battery and alternator are healthy. This page has no charging-system measurement. A clear is not that measurement.']
            ],
            hint:'Start with supply voltage. The log does not send this complaint to the shift cable.',
            code:{ABS:'Training note: C2100-16 and C212A-16, low system voltage after a jump, and C1246-1C as the log reads the vacuum-sensor supply. Not a live scan.',PCM:'No powertrain code is loaded for the voltage lesson.'},
            repair:'No parts replaced in this lesson',
            done:'Nothing was replaced. If the codes return, the log\'s clear-and-drive step is finished and the charging system is still unchecked.',
            path:['Jump-start','Low supply','ABS codes stored','Clear is not a charge test']
          }
        }
      },
      caseLog:{
        kicker:'OWNER CASE STUDY',
        title:'2012 Chevrolet Equinox',
        lede:'2.4L 4-cylinder, 2WD, 6T45 6-speed automatic. The log then covers a car stuck in reverse, three ABS codes, a brake-booster relay, and a radiator-fan relay. The model is a procedural crossover, not factory CAD and not the Grand Caravan mesh.',
        blocks:[
          {h:'Stuck in reverse',p:['The log says this is not a wave plate failure. A wave plate failure, in the log, causes loss of reverse. Stuck in a gear is a physical linkage problem. The named part is the shift linkage cable: the plastic bushing or socket at the transmission end has broken, and the car stays in reverse.','Location: driver side of the engine bay, under the battery tray. The marker is that description.','Bushing kit in the log: Dorman HELP! 14110, about $14.49, under 30 minutes. Clean all of the old plastic out of the metal socket before pressing in the new bushing. Full cable in the log: OEM 23295736, about $45 to $55, about 1 to 1.5 hours for a mechanic. Dorman lists 14110 as a multi-size kit and lists 23295736 as a non-direct GM cross. A retailer fitment list includes 2010-2017 Equinox. Prices are the log, not a current quote. Chock the wheels before working on a car left in reverse.'],items:[]},
          {h:'ABS codes',p:['C2100-16 and C212A-16, as the log reads them: system or battery voltage low, triggered by jump-starting. The log says to clear the codes and drive, and that they should not return if the battery and alternator are healthy. That expectation is not a measurement.','C1246-1C, as the log reads it: vacuum pressure sensor supply, a secondary symptom of the low voltage. A GM service definition for this Equinox was not loaded. Published titles for the -16 codes on other vehicles say circuit voltage below threshold. A code does not prove a module failed.'],items:[]},
          {h:'Two relay notes',p:['Missing brake booster relay: hard brake pedal and a Service Brake Assist warning. The log says this is unlikely to cause limp mode by itself. No location and no part number, so no marker.','Radiator fan relay: front passenger side, near the radiator. The log names 56007080AB or 56007078AB. A Mopar catalog lists 56007080AB as a Chrysler-family relay, radiator fan among other uses. Those are not Chevrolet part numbers. Do not order them for this Equinox from this page.'],items:[]},
          {h:'Published exterior',p:['Kelley Blue Book lists 187.8 inches long, 72.5 inches wide with mirrors, 66.3 inches high, and a 112.5 inch wheelbase, with 18.8 gallons on the trim table. A front overhang was not used. The wheelbase is centered in the body, and that centering is labeled approximate. Track figures used for the wheels are 62.9 inches front and 62.1 inches rear from a published LTZ size table, not from the owner log. Paint is unknown. The light gray is a teaching color.'],items:[]},
          {h:'What this profile does not have',p:['No fuse crosswalk, no owner guide, and no recall snapshot of this vehicle. Do not read the Grand Caravan TIPM, walks, or quiz as Equinox service data.'],items:[]}
        ],
        links:[
          {href:'https://www.kbb.com/chevrolet/equinox/2012/specs/',label:'Kelley Blue Book 2012 Equinox specs'},
          {href:'https://www.dormanproducts.com/p--14110.aspx',label:'Dorman 14110 shift-cable bushing kit'},
          {href:'https://parts.mopargenuineparts.com/oem-parts/mopar-relay-56007080ab',label:'Mopar listing for 56007080AB, not Equinox fitment'}
        ]
      },
      provenance:{
        manual:null,
        report:'Owner repair log. VIN excluded. Powertrain, stuck-in-reverse linkage, ABS codes, brake-booster relay, and radiator-fan relay are that log. Fan-relay part numbers are recorded and flagged as Mopar.',
        dimensions:'https://www.kbb.com/chevrolet/equinox/2012/specs/'
      },
      trainingDataSynthetic:true
    },
    'kia-sorento-2011':{
      schemaVersion:1,
      id:'kia-sorento-2011',
      identity:{year:2011,make:'Kia',model:'Sorento',market:null,trim:null,powertrain:null},
      coverage:{
        ownerGuide:'No Kia owner PDF is loaded. Engine-bay fuse rows are a secondary transcription.',
        userFuseImages:false,
        serviceManual:false,
        trimVerified:false,
        options:'Engine is not known. Kelley Blue Book lists a 2.4L inline-four and a 3.5L V6 for 2011. This page does not choose. The owner report is a start-then-die after an alternator replacement, with a battery that tested good, plus two incomplete recalls.'
      },
      model:{
        kind:'three-webgl-procedural',
        bodyStyle:'crossover',
        mark:'KS',
        geometry:'Approximate procedural crossover from the 183.9 x 74.2 x 67.3 inch Kelley Blue Book row. Not factory CAD, not the Equinox mesh, and not the Grand Caravan mesh. SX length and height on that table differ.',
        proportions:{width:1.885,length:4.671,height:1.709},
        standIn:{nose:-1.995,tail:1.995,width:1.0},
        axles:axle(-1.153,1.153,1.63,1.63),
        palette:{body:'#5e6a72',wheel:'#858e8b',interior:'#30383a'},
        cameraViews:{
          exterior:{position:[4.8,2.4,-5.3],target:[0,.78,0]},
          underhood:{position:[1.5,2.4,-3.6],target:[0,.72,-.9]},
          underside:{position:[.4,-3.4,.8],target:[0,.32,.1]}
        },
        scenes:['exterior','underhood','underside','exploded']
      },
      data:{
        fuses:[
          bayFuse(8,15,'F/PUMP fuel pump'),
          bayFuse('R2',0,'F/PUMP fuel pump relay',{kind:'relay'}),
          bayFuse(1,20,'ECU 3 engine control'),
          bayFuse(6,15,'TCU1 / ECU1'),
          bayFuse(9,30,'ECU engine control'),
          bayFuse(12,7.5,'ECU 2 engine control'),
          bayFuse(2,10,'SENSOR 1'),
          bayFuse(3,10,'SENSOR 2'),
          bayFuse(4,10,'SENSOR 3'),
          bayFuse(5,15,'SENSOR 4'),
          bayFuse(17,40,'IGN2 ignition'),
          bayFuse(20,30,'IGN1 ignition'),
          bayFuse(33,175,'ALT battery and charging'),
          bayFuse('R8',0,'START1 starter relay',{kind:'relay'}),
          bayFuse('R13',0,'START2 starter relay',{kind:'relay'}),
          bayFuse('R14',0,'START3 starter relay',{kind:'relay'})
        ],
        groupInfo:{},
        guides:[
          {
            title:'Park outside — two open recalls',
            reason:'The owner lookup pasted 13 December 2026 lists two incomplete recalls. One of them says an engine-compartment fire can start while the vehicle is parked. That instruction comes before the stall diagnosis. The VIN is not stored here.',
            checks:[
              '23V652, Kia SC284. The same lookup lists manufacturer recall number SC284XM. Status on that lookup: Recall Incomplete. The hydraulic electronic control unit may short and start a fire in the engine compartment while parked or while driving.',
              'Until that repair is done, park outside and away from structures. The stated remedy is a dealer replacement of the HECU fuse, at no charge. Kia customer service is 1-800-333-4542.',
              '23V877, Kia SC291. Status on that lookup: Recall Incomplete. The record says an engine-compartment fire can occur while driving. The stated remedy is knock-sensor detection software and an engine replacement if Kia finds it necessary, at no charge.',
              'The NHTSA summary retrieved the same day does not name an engine size, a connecting-rod bearing, or a build date for 23V877. A dealer check is what decides inclusion.'
            ],
            meaning:'An incomplete recall is a campaign the lookup still shows as open. It does not prove the HECU has shorted, and it does not prove the engine is the reason this Sorento dies after it starts. It does mean the park-outside instruction is current.',
            branch:'If the lookup still says incomplete, the next step for those two campaigns is the dealer, not a fuse pulled from this page. The stall observations below are a separate list.',
            stop:'Park outside and away from structures until 23V652 is completed. Do not keep diagnosing a stall in a garage while that fire instruction is open. Do not replace an engine from this page.',
            refs:[],
            aliases:['recall','23V652','23V877','SC284','SC291','fire','HECU','park outside']
          },
          {
            title:'Starts, then dies',
            reason:'The owner report says the engine will not stay running. The alternator was just replaced and the battery tested good. That report does not clear the charging path, and it does not name the failed part.',
            checks:[
              'Write down how long it runs: about two seconds, a few seconds of driving, or only at idle. Write down whether it dies again on the next start.',
              'On the next start-and-die, look at the security lamp. A lamp that flashes as it dies is the immobilizer pattern on this page. A lamp that stays off does not clear that system. It only means this observation was not seen.',
              'Key to ON, before cranking, listen at the rear for a short fuel-pump prime. Silence sends you to the fuel-pump row. A hum only means the pump ran. It does not measure pressure.',
              'While a helper cranks, watch the tachometer. A needle that stays at zero is a reason to scan for a crankshaft-position code such as P0335. A needle that moves means this observation was not the one in front of you.',
              'Scan and save pending and history codes before anyone clears them. This page cannot read the car.'
            ],
            meaning:'A new alternator and a good battery test remove two easy answers. They do not prove the engine, the fuel pump, the immobilizer, or a sensor has failed. Each observation above picks a different next check.',
            branch:'Flashing security lamp: security-light guide. No prime sound: fuel-pump guide. Tach stays at zero: tach guide. None of those: record what you saw and scan before replacing a part.',
            stop:'If it dies in traffic, do not keep driving it to reproduce the stall. Park outside while 23V652 is incomplete. Do not bypass the immobilizer, jumper the fuel pump, or unplug the crankshaft sensor as a test from this page.',
            refs:[8,'R2',33],
            aliases:['stall','dies','will not stay running','starts then dies','no stay running']
          },
          {
            title:'No fuel-pump prime',
            reason:'An engine can start on leftover pressure and then die when the pump does not keep running. The secondary engine-bay table lists a 15 A F/PUMP fuse at number 8 and a fuel-pump relay at R2.',
            checks:[
              'Key ON, engine off. Listen at the tank for a short hum. Have a second person listen if the cabin is noisy.',
              'Ignition off. On the engine-compartment cover, find the label that says F/PUMP or fuel pump. The transcription says fuse 8 is 15 A and relay R2 is the fuel-pump relay. If the cover disagrees, follow the cover.',
              'If that fuse is open, replace it once with the same rating printed on the cover. If the new fuse opens, stop.',
              'A relay that matches the cover can be swapped once with an identical relay from the same box, then put back if nothing changes. That swap is a test, not a diagnosis of the pump.'
            ],
            meaning:'No prime sound means the pump did not audibly run. The fuse, the relay, the pump, or the wiring can each do that. A hum does not prove the pressure holds after start.',
            branch:'If you hear the prime and the engine still dies, leave the pump relay alone and use the start-then-die observations. Pressure testing is a shop step. This page does not give one.',
            stop:'Do not jumper the fuel-pump relay or run a wire to the pump. Do not replace the pump because the relay label exists. Fuel vapor plus the open fire recall is a reason to stop and have it towed.',
            refs:[8,'R2'],
            aliases:['fuel pump','R2','F/PUMP','prime','no fuel']
          },
          {
            title:'Security light flashes',
            reason:'On this pattern the engine starts and the control unit then stops injecting fuel because it did not keep a valid key-code signal. The usual hardware people name is the antenna ring at the key cylinder, or the SMARTRA unit that reads it. This page has no Kia bulletin for that test, and it has no bypass.',
            checks:[
              'Watch the security or immobilizer lamp during the start and the stall. Write down whether it flashes, stays on, or never lights.',
              'Try the other key the car was supplied with, if you still have it. A second key that keeps running points at the first key. Both keys dying the same way points away from one key and toward the reader.',
              'Look at the ring around the key cylinder for a cracked housing or a connector that was disturbed. Look only. Do not cut or unplug it while cranking.',
              'If a scanner shows an immobilizer code, save the scanner description with the code. This page does not define a Kia-specific immobilizer code number.'
            ],
            meaning:'A flashing lamp during the stall supports an immobilizer cut. It does not prove the antenna, the SMARTRA unit, or the key has failed. No flash does not prove the system is healthy.',
            branch:'If the lamp never flashes, do not buy an antenna ring from this guide. Go back to the prime-sound and tach observations.',
            stop:'Do not clone a key, bridge the antenna, or defeat the immobilizer. That work is not on this page. A shop with the Kia immobilizer procedure can test the ring and the module.',
            refs:[],
            aliases:['immobilizer','SMARTRA','security light','antitheft','chip key','antenna']
          },
          {
            title:'Tach stays at zero',
            reason:'The crankshaft position sensor is what tells the control unit that the engine is turning. If that signal is missing, a tachometer can sit at zero while the starter is spinning, and the engine can stall or not restart.',
            checks:[
              'Have a helper crank while you watch the tachometer. Write down whether the needle moves.',
              'Scan for P0335 and any other crankshaft-position code. Save pending and history, not only the codes with the light on.',
              'The sensor location depends on the engine. This page does not know whether this Sorento has the 2.4L or the 3.5L, so it does not mark a sensor spot as a service location.',
              'A connector knocked loose during the alternator job is a visual check in that area, not a reason to replace the sensor yet.'
            ],
            meaning:'P0335 names the crankshaft position sensor A circuit. The sensor, the connector, the wiring, and the tone wheel are all in that circuit. The code does not prove which one failed. A tach that moves means this observation is not the one to chase.',
            branch:'If the tach moves and there is no crankshaft code, stop treating the sensor as the cause. Use the security-lamp and fuel-pump observations.',
            stop:'Do not unplug the sensor and crank the engine as a test. Do not replace it because the tach twitched or because a forum said this year eats that sensor.',
            refs:[1,12],
            aliases:['CKP','P0335','crank sensor','tach','rpm','no rpm']
          },
          {
            title:'Alternator was just replaced',
            reason:'The owner report says the alternator is new and the battery tested good. A new alternator can still be wired wrong, and a battery test does not watch the voltage while the engine is dying.',
            checks:[
              'With the key off, look at the alternator connector, the B+ cable nut, and the battery terminals. They should be seated, tight, and not green or melted. Look. Do not pull the 175 A ALT fuse with the cable connected as a casual step.',
              'The secondary table lists fuse 33 as a 175 A ALT feed, fuse 20 as 30 A IGN1, and fuse 17 as 40 A IGN2. Confirm those labels on the cover before you touch them.',
              'A charge warning that comes on as the engine dies belongs in the notes. A warning that never comes on does not prove the new alternator is charging.',
              'A Remy-alternator software campaign was not in the 2011 Sorento recall file retrieved 13 December 2026. It is not used on this page.'
            ],
            meaning:'Replacing the alternator answers the question of a worn alternator only if the new one is actually connected and charging. This report does not include a running voltage. The stall can still be fuel, immobilizer, a sensor, or the open engine campaign.',
            branch:'If a connector at the alternator is loose, seat it and see whether the stall changes. If the connections look intact, the alternator job is not the next part to buy. Use the other observations.',
            stop:'Do not short the alternator output to the case to "test" it. Do not run the engine with the B+ cable off. A loose charging cable can spark, and 23V652 already says park outside.',
            refs:[33,17,20],
            aliases:['alternator','charging','battery','ALT','IGN1','IGN2']
          },
          {
            title:'Battery voltage falls while running',
            reason:'The owner report describes a Sorento that starts with jumper cables, loses voltage while the cables are attached, loses voltage faster after they are removed, and then stalls. The reported 12.76 V was measured with the battery disconnected. These are useful clues, but the setup is not a valid charging-system test: the battery must be connected normally, and voltage must be checked at its posts while the engine runs.',
            confirmedHeading:'What the 2011 Kia manuals say',
            confirmed:[
              'The 2011 Sorento Owner’s Manual identifies the red battery-shaped icon with + and − marks as the Charging System Warning Light. If it illuminates while driving, Kia says to stop at a safe location, switch the engine off, check the generator drive belt for looseness or breakage, and arrange service if the belt is properly adjusted.',
              'Kia service information gives 12.5–12.9 V at 20°C (68°F) as a resting battery-voltage check after surface charge is removed. That is a state-of-charge screening value, not a battery capacity or load-test result.',
              'Sorento XM service information lists a 14.55 ± 0.3 V internal-mode regulator setting. The actual system voltage depends on configuration, temperature, battery state, load, and test conditions; use the service procedure for the exact engine rather than treating one generic meter number as a verdict.'
            ],
            possible:[
              'The alternator may not be charging even though it is new: an incorrect or defective replacement, loose small connector, poor B+ cable connection, belt problem, or control-circuit fault can produce a similar pattern.',
              'An open or high-resistance alternator-to-battery path can leave alternator output unavailable at the battery. The Sorento fuse table labels the 175 A ALT fuse as the charging feed, but this profile’s fuse assignment is a secondary transcription and the vehicle cover wins.',
              'A weak battery can show a plausible resting voltage yet fail under load. A failed battery can also burden the charging system.',
              'A bad engine/body ground or loose/corroded battery terminal can cause voltage drop and misleading readings.',
              'If charging voltage remains stable with a sound battery installed, the engine stall may be a separate fuel, immobilizer, crank signal, or engine-control issue.'
            ],
            checks:[
              'Safety and setup first. The owner lookup recorded 23V652 as incomplete; verify current status by VIN with Kia/NHTSA and follow its park-outside instruction if still open. This profile does not store the VIN. Do not run the vehicle in an enclosed garage if the recall instruction applies.',
              'Never run the engine with the vehicle battery disconnected. Kia expressly warns against disconnecting it while running. The battery stabilizes system voltage; removing it can create damaging voltage spikes and can expose the vehicle to an unstable supply.',
              'Do not use the jumper cables as the test setup. Install a correctly specified, known-good battery normally, tighten the terminals, then remove all jumper cables before taking readings. Follow the owner manual’s jump-start instructions; the donor battery is not a substitute for the Sorento battery.',
              'With the engine off, inspect the battery case for cracks, swelling, leakage, or freezing; do not use a damaged battery. Check that both clamps are fully seated and cannot rotate by hand. Look for loose, frayed, melted, or visibly corroded charging wires. Keep hands and tools away from belts and fans.',
              'Fully charge the battery before judging it. After the vehicle has been off long enough to remove surface charge, measure directly on the lead battery posts (not the cable clamps). Around 12.76 V at rest is plausible, but it does not prove the battery can deliver current. Ask for a conductance/CCA or load test.',
              'With the battery connected and the car secured outdoors, measure directly across the battery posts before starting, immediately after starting, and again after a minute or two. Record the meter mode, time, engine speed if known, headlights/blower status, and whether the warning lamp is on. Do not disconnect anything while running.',
              'A working charging system should raise and maintain battery-terminal voltage above its resting level under ordinary conditions. If it remains near the resting 12.5–12.9 V range or trends downward while the engine runs, that strongly supports a no-charge/undercharge problem; a qualified charging-system test should confirm it.',
              'If the warning light stays on while the engine runs, note it. If it flickers with bumps or engine speed, note that too. No warning lamp does not prove charging is normal; the lamp circuit, alternator control, wiring, or cluster can affect what you see.',
              'With the engine off, visually inspect the alternator belt for a missing, loose, damaged, or contaminated belt. Kia’s manual says an illuminated charging light calls for this check with the engine off. Do not reach near a moving belt or fan.',
              'If voltage is low, have a shop compare alternator output with voltage at the battery, then perform loaded voltage-drop checks on the positive cable and engine/body ground, check the ALT fuse/link and its connections, inspect the alternator connector/control circuit, and test alternator AC ripple/diodes. These checks require the correct meter setup; the alternator B+ stud is live high-current power.',
              'If a replacement battery makes it run longer, that only shows the fresh battery supplied more reserve energy. It does not prove the alternator is charging. If a known-good battery also loses voltage while running, prioritize the alternator, belt, fuse/link, wiring, grounds, and control circuit.',
              'If battery-post voltage stays in the charging range but the engine still dies, stop chasing the battery alone. Save all powertrain and body/security codes before clearing them; note the exact stall timing, warning lamps, security light, fuel-pump prime sound, and tachometer movement, then follow the separate “Starts, then dies” guide.'
            ],
            meaning:'A disconnected battery reading of 12.76 V describes that battery at that moment; it does not show its health under load or the alternator’s output. Falling voltage with the battery installed and the engine running means the vehicle is using stored battery energy faster than it is being replenished, or the measurement path is poor. Jumper cables can mask or distort the result. A new alternator and a good battery test do not rule out an open fuse/link, voltage drop, poor ground, connector/control fault, or faulty replacement part.',
            branch:'Battery-post voltage rises and stays up with the engine running: the charging circuit is at least producing voltage in that test; load-test the battery and investigate a separate stall if it still dies. Voltage stays around resting level or falls: do not drive it; arrange a charging-system test. Voltage at alternator output is good but battery-post voltage is low: ask a technician to check the ALT fuse/link and positive cable voltage drop. Voltage is low at both points: check belt drive, alternator output, connector/control circuit, and grounds. Burning smell, hot/melted cable or fuse box, smoke, or arcing: switch off if safe, move away, and do not restart.',
            stop:'Do not disconnect the battery, alternator plug, or B+ cable with the engine running. Do not short the alternator output to ground, bridge or up-rate the ALT fuse, or probe the exposed B+ stud as an owner check. Do not drive a vehicle that is losing electrical power or stalling. If the battery is damaged, hot, leaking, or frozen, do not jump or charge it. Follow any still-open 23V652 park-outside instruction and tow rather than repeatedly starting the vehicle.',
            refs:[33],
            aliases:['discharge warning light','battery light','charging light','red battery icon','battery symbol','battery disconnected','jump start','jumpers','voltage drops','voltage falling','not charging','no charge','undercharging','dies after jump','stalls after jump','12.76','alternator output','175A ALT']
          }
        ],
        components:{
          battery:{label:'Battery',zone:'bay',pos:[-.55,-1.45,1.12],role:'The owner report says the battery tested good. This marker is approximate. A good test does not measure voltage while the engine is dying.',refs:['Owner report · battery test'],color:'#d5b444'},
          alternator:{label:'Alternator',zone:'bay',pos:[.55,-1.15,.85],role:'The owner report says the alternator was just replaced. The marker is not a measured mount. Check the connector and the B+ cable by looking. The secondary table lists a 175 A ALT fuse.',refs:['Owner report · new alternator','Engine-bay transcription · fuse 33'],color:'#d08a3a'},
          engine:{label:'Engine',zone:'bay',pos:[.15,-.85,.95],role:'Engine size is not known. Kelley Blue Book lists a 2.4L and a 3.5L for 2011. 23V877 can include an engine replacement if Kia finds it necessary. This marker is not a teardown and it does not mean the engine has failed.',refs:['NHTSA 23V877 · Kia SC291'],color:'#608f87'},
          fuelPump:{label:'Fuel pump',zone:'under',pos:[0,.85,.36],role:'Listen here, at the tank, for a short prime when the key is turned ON. The marker is the tank area, not a pump diagram. Silence is the reason to look at fuse 8 and relay R2 on the cover.',refs:['Engine-bay transcription · F/PUMP'],color:'#c4a242'},
          fuelRelay:{label:'R2 pump relay',zone:'bay',pos:[.35,-1.55,.7],role:'Secondary transcription: engine-compartment relay R2 is the fuel-pump relay, next to 15 A fuse 8. This marker is not the box location. The cover label wins.',refs:['Engine-bay transcription · R2'],color:'#df7540'},
          immobilizer:{label:'Key reader',zone:'bay',pos:[-.15,-.15,1.15],role:'Teaching marker for the antenna ring at the key cylinder. A flashing security lamp during the stall is the pattern that points here. The marker is not a connector and there is no bypass on this page.',refs:['Owner-level pattern · no Kia bulletin loaded'],color:'#ad6e73'},
          ckp:{label:'Crank sensor',zone:'bay',pos:[.42,-.55,.72],role:'Teaching marker only. A tach that stays at zero while cranking, or a stored P0335, is a reason to test the crankshaft-position circuit. The engine is unknown, so this is not a service location.',refs:['Generic OBD · P0335'],color:'#8e9c9b'},
          fuelTank:{label:'Fuel tank',zone:'under',pos:[0,.7,.34],role:'Kelley Blue Book lists 18 gallons for the 2011 Sorento trims in its table. The tank marker is where you listen for the prime.',refs:['https://www.kbb.com/kia/sorento/2011/specs/'],color:'#c4a242'}
        },
        scenarios:{
          stall:{
            needs:['lamp','prime','tach'],
            name:'Starts, then dies',
            level:'CASE STUDY · OBSERVATIONS',
            copy:'Practice the three observations for an engine that starts and then dies. The readings are written for the lesson. They are not from this Sorento. The open fire recall is not diagnosed here.',
            target:'fuelRelay',
            symptom:'Starts, then dies',
            cause:'the lesson only records which observation showed up. It does not condemn the pump, the key reader, or the crankshaft sensor',
            interrupt:'PATTERN ONLY · NO PART CONDEMNED',
            tests:[
              ['lamp','Security lamp','NOT FLASHING','In this lesson the security lamp stays off during the stall. That does not clear the immobilizer. It means this lesson does not follow the antenna-ring pattern.'],
              ['prime','Key ON, before crank','SILENT','No hum from the tank. The lesson then looks at the cover for the fuel-pump fuse and relay. The transcription says 15 A fuse 8 and relay R2. The cover wins if it disagrees.'],
              ['tach','While cranking','NEEDLE MOVES','The tach moves, so this lesson does not treat the crankshaft sensor as the cause. P0335 is not stored in the lesson text.']
            ],
            hint:'One observation at a time. A silent pump, a flashing lamp, and a dead tach are different complaints.',
            code:{PCM:'Training note: no powertrain code is stored in this lesson. A real stall still gets a scan before parts are bought.',ABS:'No ABS code is loaded for the stall lesson.'},
            repair:'No parts replaced in this lesson',
            done:'The lesson recorded a silent prime and left the relay in place. It did not jumper the pump.',
            path:['Key ON','No prime sound','Cover label','Fuse 8 or relay R2']
          },
          recalls:{
            needs:['park','dealer'],
            name:'Two incomplete recalls',
            level:'CASE STUDY · PARK OUTSIDE',
            copy:'Practice the owner lookup. Two campaigns are still incomplete. The VIN is not in the lesson.',
            target:'engine',
            symptom:'Recall incomplete',
            cause:'the lesson treats 23V652 as a park-outside instruction and 23V877 as a dealer software and engine inspection, not as a part you buy from the stall notes',
            interrupt:'PARK OUTSIDE · TRAINING',
            tests:[
              ['park','Where it sits','OUTSIDE','23V652 says an engine-compartment fire can start while parked or driving. Until the HECU fuse is replaced, the vehicle stays outside and away from structures.'],
              ['dealer','Who does the repair','KIA','Both campaigns are no-charge dealer repairs. SC284 is the HECU fuse. SC291 is knock-sensor software and an engine if Kia finds that necessary. This page does not perform either repair.']
            ],
            hint:'The stall notes do not close a recall.',
            code:{PCM:'Training note: 23V877 is not a scan code. It is a campaign number.',ABS:'Training note: 23V652 names the hydraulic electronic control unit. It is not an ABS code you clear.'},
            repair:'No repair performed. Dealer campaigns only.',
            done:'Nothing was replaced. The lesson ends with the vehicle parked outside.',
            path:['Owner lookup','23V652 incomplete','Park outside','Dealer']
          }
        }
      },
      caseLog:{
        kicker:'OWNER CASE STUDY',
        title:'2011 Kia Sorento',
        lede:'The engine starts and then dies. The alternator was just replaced and the battery tested good. The owner lookup also shows two incomplete recalls, one of which says park outside because of a fire risk. No VIN is stored. The body is a procedural crossover, not factory CAD.',
        blocks:[
          {h:'Park outside first',p:['The lookup pasted 13 December 2026 says two recalls are unrepaired. Status on both: Recall Incomplete.','23V652, reported 25 September 2023. The lookup lists manufacturer recall number SC284XM, and the remedy text says Kia campaign SC284. Certain 2011-2014 Sorento vehicles are in the population the lookup states. The public NHTSA file also names other Kia models for the same campaign. The hydraulic electronic control unit may short and start an engine-compartment fire while parked or driving. Park outside, away from structures, until the dealer replaces the HECU fuse at no charge. Kia customer service is 1-800-333-4542.','This marker is not the HECU. Do not pull a fuse from this page and call the recall done.'],items:[]},
          {h:'Second open campaign',p:['23V877, reported 21 December 2023. Manufacturer recall number SC291. Certain 2011 Sorento vehicles. An engine-compartment fire can occur while driving. The dealer installs knock-sensor detection software and replaces the engine if necessary, at no charge. Owner letters were mailed 9 February 2024.','The NHTSA summary retrieved 13 December 2026 does not name a 2.4L, a 3.5L, a connecting-rod bearing, or a build date. Inclusion is a dealer VIN check. This page does not store a VIN, so it does not say this engine is included beyond what the owner lookup already marked incomplete.'],items:[]},
          {h:'Charging system · battery discharges while running',p:['The owner reports a resting battery reading of about 12.76 V while it was disconnected, a start with jumper cables attached, voltage falling while the cables were still attached, a faster fall after the cables were removed, and a stall within minutes. The battery must be installed and connected normally for a meaningful running-voltage check. Never disconnect it while the engine runs.','The 2011 Kia Owner’s Manual calls the red battery-shaped +/− icon the Charging System Warning Light. If it comes on while driving, Kia instructs the driver to stop at a safe location, switch the engine off, visually check the generator drive belt for looseness or breakage, and arrange service if the belt is properly adjusted. The lamp warns about the generator/charging system; it is not a battery-health gauge.','A 12.76 V resting measurement is plausible but does not prove battery capacity. Kia service information lists 12.5–12.9 V at 20°C as a resting check after surface charge removal. Have a fully charged battery load-tested or CCA/conductance-tested.','With a correctly specified known-good battery installed and jumper cables removed, measure directly across the battery posts with engine off and then running. Record the readings and conditions. A healthy system normally raises voltage above the resting level. If it remains near resting voltage or keeps falling, suspect undercharging and do not drive it. Exact regulator targets depend on the service procedure and test conditions.','A new alternator is not proof of charge. Possible causes include a defective/wrong alternator, loose control plug or B+ cable, slipping/damaged belt, poor battery or engine ground, high resistance in a cable, or an open ALT fuse/link. This profile’s secondary fuse table lists a 175 A ALT fuse at engine-bay fuse 33; the cover label wins. Do not pull or bridge it based on this page.','A technician can verify alternator output under load, compare alternator and battery voltage, check positive and ground voltage drop, inspect the 175 A fuse/link and connections, check regulator control and AC ripple, and load-test the battery. Avoid touching the alternator output stud: it is live high-current power.','If a replacement battery runs the engine longer, it may simply have more reserve energy. If voltage remains stable while the engine still stalls, follow the separate start-then-die checks: save codes, observe security lamp, fuel prime, and tachometer before replacing parts.'],items:[]},
          {h:'Engine-bay fuse transcription',p:['StartMyCar publishes an engine-compartment table for the 2011 Sorento XM and cites the 2011 owner manual. Retrieved 13 December 2026. It is not a photograph of this cover. Rows used here: fuse 8, 15 A, F/PUMP; relay R2, F/PUMP; fuses 1, 6, 9, and 12 for ECU or TCU; fuses 2 through 5 for sensors; fuse 17, 40 A, IGN2; fuse 20, 30 A, IGN1; fuse 33, 175 A, ALT; relays R8, R13, and R14 for the starter.','The same page shows two different interior panels. Their numbers do not match, so no interior row is listed. A smart-key or starter fuse may exist. Read it on the cover.','Multi-fuse blocks on that engine table have no amp rating in the transcription. They are omitted rather than guessed.'],items:[]},
          {h:'Other 2011 campaigns, not confirmed open here',p:['The public NHTSA recalls-by-vehicle file for a 2011 Kia Sorento, retrieved 13 December 2026, returned eight rows. The two above are the ones the owner lookup marked incomplete. These six are not claimed as open on this vehicle. This is not a ranking.'],items:[
            '15V626, Kia SC124. Brake-shift interlock. Certain 2011-2013 Sorento vehicles built 19 October 2009 through 31 January 2013. The shifter may come out of Park without the brake.',
            '13V114, Kia SC098. Stop-lamp switch. The file includes certain 2007-2011 Sorento vehicles. Brake lights, cruise, shift interlock, and push-button start can misbehave.',
            '11V258, Kia SC089. Certain 2011 Sorento 2WD vehicles with an automatic and a 2.4L, built through 22 May 2010. Intermediate shaft wear can damage the transmission and cause a loss of power. This page does not know the drivetrain.',
            '10V388, Kia SC083. Door accent-lighting harness. Certain 2011 Sorento vehicles built 7 September 2009 through 30 July 2010.',
            '10V599, Kia SC087. Rear brake calipers. Certain 2011 Sorento vehicles built 14 September 2010 through 4 October 2010.',
            '11E041. Curt aftermarket tow-harness converter, not a Kia production campaign. Only if that Curt harness was installed.'
          ]},
          {h:'Published exterior',p:['Kelley Blue Book lists 183.9 inches long, 74.2 inches wide, and 67.3 inches high for three trims, and 183.5 by 74.2 by 68.3 for the SX. Wheelbase is 106.3 inches on all four rows. Fuel is 18 gallons. The width column is also labeled width with mirrors at 74.2. The model uses 183.9, 74.2, and 67.3, converted for the stand-in as 4.671 m, 1.885 m, and 1.709 m. Track is not on that table. Wheel spacing of 1.63 m is a teaching placement, not a Sorento specification. Paint is unknown. The gray is a teaching color.'],items:[]},
          {h:'What this profile does not have',p:['No VIN, no locally bundled Kia owner-manual PDF, and no photo of this fuse cover. The linked 2011 Owner’s Manual and service references are not tied to a verified trim or engine on this page. The Grand Caravan TIPM, walks, and quiz are a different vehicle. A service campaign about a Remy alternator and an ECM update was not in the recall file retrieved 13 December 2026, so it is not used. The stall notes do not say which part failed.'],items:[]}
        ],
        links:[
          {href:'https://www.kia.ca/content/dam/marketing/documents/en/owners/2011/MY11_Sorento_EN.pdf#page=133',label:'2011 Kia Sorento Owner’s Manual · charging warning light'},
          {href:'https://charm.li/Kia/2011/Sorento%204WD%20V6-3.5L/Repair%20and%20Diagnosis/Starting%20and%20Charging/Charging%20System/Service%20and%20Repair/',label:'2011 Sorento service procedure · battery and charging checks'},
          {href:'https://avtotema.org/en/kia-sorento/specification-313.html',label:'Sorento XM charging-system specification transcription · verify engine and procedure'},
          {href:'https://api.nhtsa.gov/recalls/recallsByVehicle?make=kia&model=sorento&modelYear=2011',label:'NHTSA 2011 Sorento recall file'},
          {href:'https://www.nhtsa.gov/vehicle/2011/KIA/SORENTO',label:'NHTSA 2011 Sorento vehicle page'},
          {href:'https://www.startmycar.com/us/kia/sorento/info/fusebox/2011',label:'StartMyCar 2011 Sorento fuse transcription'},
          {href:'https://www.kbb.com/kia/sorento/2011/specs/',label:'Kelley Blue Book 2011 Sorento specs'}
        ]
      },
      provenance:{
        manual:'2011 Kia Sorento Owner’s Manual, charging system warning light (official Kia Canada PDF; p. 55 of the printed manual). Vehicle market is not confirmed.',
        serviceProcedure:'2011 Kia Sorento 4WD V6-3.5L charging-system on-vehicle inspection. Engine on this profile is unknown; use the exact-engine Kia service procedure for measurements and repairs.',
        chargingSpecification:'Sorento XM service-manual specification transcription. Internal-mode regulator setting 14.55 ± 0.3 V; treat as a service specification, not a universal roadside pass/fail number. Engine variant and test mode must be confirmed.',
        report:'Owner stall/charging report and owner recall lookup, pasted 13 December 2026. VIN excluded. Alternator replaced, battery tested good, reported disconnected-battery reading ~12.76 V, voltage fell during jump-start setup, 23V652 and 23V877 incomplete.',
        fuseTranscription:'https://www.startmycar.com/us/kia/sorento/info/fusebox/2011',
        dimensions:'https://www.kbb.com/kia/sorento/2011/specs/',
        recalls:'NHTSA recallsByVehicle, Kia Sorento, 2011, retrieved 13 December 2026. Count 8. Not a VIN lookup. Open status of 23V652 and 23V877 is the owner lookup.'
      },
      trainingDataSynthetic:true
    }
  };
})();
if(document.body.dataset.vehicleProfile==='kia-sorento-2011'){
  const chargeTool=document.createElement('script');
  chargeTool.src='./assets/sorento-charge-worksheet.js';
  document.head.appendChild(chargeTool);
}
