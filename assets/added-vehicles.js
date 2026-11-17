/* Owner case-study profiles. No VIN is stored. Fuse arrays stay empty until a cover is transcribed. */
(function(){
  const meters=4.4/5.151;
  function axle(frontM,rearM,trackFrontM,trackRearM){
    const half=m=>((m/2)*meters)/1.16;
    return {front:frontM,rear:rearM,trackFront:half(trackFrontM),trackRear:half(trackRearM||trackFrontM)};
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
    }
  };
})();
