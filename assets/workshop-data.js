/* Stable part keys are local to the profile. Geometry and location stay grade E
   unless one scoped measurement matches that field. A reference never supplies
   the grade of a different field or a neighboring part. */
(function(root){
  const grades={A:'OEM or agency document',B:'Workshop or corroborated technical reference',C:'Secondary or contextual reference',D:'Owner report',E:'Illustrative model',UNKNOWN:'Evidence missing'};
  const setups={
    'ford-f150-2005':{
      name:'2005 Ford F-150',config:'Regular Cab · 4.6L V8 · RWD · Drawing only: 6.5 ft Styleside',engine:'4.6L V8',box:'Automatic · catalog example',
      cross:false,banks:2,cyl:8,front:'Double wishbone study',rear:'Leaf-sprung live axle study',structure:'Separate frame',demo:'front-left-1-nut',
      limit:'Confirm trim, market, transmission, rear axle, wheelbase, bed style and wheel hardware. Six lugs shown as an example. No installed wheel pattern, wiring diagram or fuse panel confirmed.',
      danger:'Stop safely for low oil pressure, overheating or fuel odor. Never work under a truck supported only by a jack.',
      specs:[
        ['lug','Wheel lug nut · M14 × 2.0 only','200 N·m','wheel','Ford lists 150 lb·ft (200 N·m). Confirm original application, clean mounting faces and threads free of dirt and rust. Use the correct six- or seven-lug sequence in the guide. Retighten at 500 miles (800 km) after wheel disturbance.']
      ]
    },
    'mazda-b4000-1994':{
      name:'1994 Mazda B4000',config:'Cab Plus · 4.0 OHV V6 · RWD · transmission unknown',engine:'4.0 OHV V6',box:'Transmission · type open',
      cross:false,banks:2,cyl:6,front:'Coil and beam study',rear:'Leaf-sprung live axle',structure:'Separate frame',demo:'joint-bolt-1',
      limit:'Confirm the two-piece shaft and center bearing. Manual versus automatic remains open. Gauge sender and engine ECT are distinct records.',
      danger:'Stop for overheating, fuel odor or unsafe starting. Keep clear of a moving driveshaft. Use a qualified lift operator.',
      specs:[
        ['joint','Universal joint retaining bolts','18–25 N·m','joint','Cab Plus two-piece shaft only. Four retaining bolts at the coupling joint. Keep the original alignment marks. This is not the rear flange or yoke nut.'],
        ['yoke','Center-bearing yoke nut','135–162 N·m','joint','Center-bearing yoke only. Bulletin step 8 specifies holding tool 49-5120-710 or equivalent. Read the complete compound and alignment requirements.'],
        ['ect','Engine coolant input sensor','16–24 N·m','temp','Only the engine management ECT sensor. Never loosen it hot. No value is assigned to the dashboard sender.']
      ]
    },
    'jeep-grand-cherokee-2004':{
      name:'2004 Jeep Grand Cherokee',config:'WJ · reported Laredo 4.0 I6 · drive option open',engine:'4.0 inline six',box:'Longitudinal automatic',
      cross:false,banks:1,cyl:6,front:'Solid front axle · drive open',rear:'Coil-sprung live axle',structure:'Unit body',demo:'rail-bolt-1',
      limit:'Owner reports California split exhaust. The catalog has four 4.0 sensor positions. Inspect the emissions label, connector and build date. No transfer case assumed.',
      danger:'Owner reports oil on hot exhaust and a glowing manifold. Keep parked, engine off. Arrange recovery for leak and overheating diagnosis before running tests.',
      specs:[
        ["guidePin", "Front caliper slide pin bolt", "72 N·m", "frontBrake", "2004 WJ dual-piston front caliper, installation step 3. Verify the installed design, slide-pin preparation and boot seating. Never apply this to the adapter bolts or rear brakes."],
        ['rail','Coil rail mounting screws','29 N·m','bolt','WJ 4.0 one-piece rail only. Seat all four bases lightly first, then tighten progressively. Check your exact edition before work.'],
        ['railNo','Screw and washer · catalog listing','6102146AA','catalog','ER0 listing, item 5. Confirm sales code and supersessions. Fitment is unconfirmed.'],
        ['coilNo','Coil assembly · catalog listing','56041476AA','catalog','ER0 listing, item 2. Confirm by vehicle and connector.']
      ]
    },
    'kia-sorento-2011':{
      name:'2011 Kia Sorento',config:'XM · 2.4 gasoline · FWD automatic',engine:'2.4 inline four',box:'FWD automatic transaxle',
      cross:true,banks:1,cyl:4,front:'MacPherson strut',rear:'Independent multi-link',structure:'Unit body',demo:'mount-bolt',
      limit:'Match bracket callouts to the 2WD procedure. Check MPI and production date before using SC291 information. Switch campaign applicability is separate.',
      danger:'Owner reports 23V652 and 23V877. Park outside away from structures until 23V652 is resolved. Verify current recall status. Never force the selector or bypass interlocks. Arrange recovery if blocked.',
      specs:[
        ['selectorMount','Selector assembly · four mounting bolts','8.8–13.7 N·m','selectorService','Removal step 6, bolts A at assembly B. Excludes the cable attachments. Model numbers do not indicate tightening order.'],
        ['cableRetainer','Shift cable retainer nuts','11.8–14.7 N·m','selectorService','Removal step 8, nuts B at retainer A. Excludes the transaxle lever adjusting nut.'],
        ['cableAdjust','Transaxle cable adjusting nut','7.8–11.8 N·m','selectorService','Adjustment step 3(2), nut B only. Requires both levers in Neutral and the specified free-play procedure. Confirm correspondence at every range afterward.'],
        ["guidePin", "Front guide rod bolt B", "21.6–31.4 N·m", "frontBrake", "Front pad replacement step 1, lower guide bolt B in the illustration only. Confirm the callout on the vehicle. Excludes mounting bolts C and hose eyebolt."],
        ["guidePart", "Guide rod bolt · catalog listing", "5816333000", "brakeCatalog", "Front pair of calipers, four listed in total. Check production date and supersession."],
        ["frontDisc", "Front disc · archive", "300 mm × 28 mm ventilated", "brakeSystem", "2011 2WD 2.4 L archive. Brochure lists 11.8 in. Hat, bore and PCD remain catalog-only. Front wear limit unresolved."],
        ["rearDisc", "Rear disc · archive", "302 mm × 11 mm solid", "brakeSystem", "2011 2WD 2.4 L archive. Brochure lists 11.9 in. Rear wear limit 9.4 mm is archive-only. Installed equipment unconfirmed."],
        ['mount','Transaxle mount through-bolt A','78.5–107.9 N·m','mount','Step 21 only. Separate from the engine bracket in step 20. Powertrain support and the full removal procedure are mandatory.'],
        ['sub','Front subframe mounting bolts','137.3–156.9 N·m','mount','Step 19 only. Confirm the callout. Support the subframe with approved equipment.'],
        ['drain','Oil pan drain bolt','34.3–44.1 N·m','oil','New gasket required. Use the engine oil pan reference only.'],
        ['filter','Engine oil filter','11.8–15.7 N·m','oil','New filter with lubricated seal. Confirm the filter design.'],
        ['fill','Oil with filter change','4.6 L','oil','Drain and refill reference. Confirm actual level per manual.']
      ]
    },
    'chevy-equinox-2012':{
      name:'2012 Chevrolet Equinox',config:'2.4 four · 2WD · reported 6T45',engine:'2.4 inline four',box:'6T45 · reported',
      cross:true,banks:1,cyl:4,front:'MacPherson strut',rear:'Independent multi-link',structure:'Unit body',demo:'coil-bolt-1',
      limit:'Verify engine RPO, transmission tag and cable end. The fan chart is LEA-specific. Owner cross-brand relay notes do not establish interchange.',
      danger:'If range indication and actual gear disagree, do not start or drive. Secure against movement and arrange professional recovery. Fans can start unexpectedly.',
      specs:[
        ["guidePin", "Front caliper guide pin bolts", "27 N·m", "frontBrake", "FWD 2.4, hardware installation step 7. Hand tools only. Hold pin stationary with an open-end wrench clear of the caliper. Lower and upper pins differ."],
        ["guidePart", "Front caliper bolt · catalog listing", "89027183", "brakeCatalog", "Listed M8 × 1.0, 14 mm socket. Front caliper only, four total. Verify actual hardware and brake option."],
        ['coil','Ignition coil retaining bolt','10 N·m','ign','2.4 FWD. The alternate unit is 89 lb-in. Check the exact intake cover and harness.'],
        ['drain','Engine oil drain plug','25 N·m','oil','Engine pan only. Fit the specified seal and inspect threads.'],
        ['filter','Oil filter housing cap','22 N·m','oil','New seal and filter. The procedure calls for EN-44887.']
      ]
    },
    'dodge-grand-caravan-2012':{
      name:'2012 Dodge Grand Caravan',config:'Reported SE · 3.6 V6 / 62TE reference configuration',engine:'Pentastar 3.6 V6 study',box:'62TE six-speed study',
      cross:true,banks:2,cyl:6,front:'MacPherson strut',rear:'Twist beam with coils',structure:'Unit body',demo:'throttle-bolt-1',
      limit:'Model-year reference configuration only. Verify engine label, transaxle and equipment before use. Match the physical TIPM cover. Screenshot numbers are separate.',
      danger:'Secure in Park. No starter jumping, relay bypasses or airbag probing. Stop for heat, smoke or a repeatedly blown fuse. Do not drive with unsafe shifting.',
      specs:[
        ["guidePin", "Front caliper guide pin bolts", "35 N·m", "frontBrake", "Single-piston 3.6 L front caliper installation step 3, upper and lower. Hold the pin stationary by its hex and protect the boots. Confirm brake package."],
        ['throttle','Throttle body mounting bolts','7 N·m','bolt','3.6 only. Four fasteners in a crossing pattern. Inspect the intake seal and follow the complete installation section.'],
        ['negative','Negative battery cable nut','5 N·m','bolt','Negative battery cable nut only in this 3.6 procedure.'],
        ['drain','Engine oil drain plug','27 N·m','oil','3.6 only. Follow the oil filter cap and draining order. Inspect threads and seal.']
      ]
    }
  };

  // Symptom, focal part, observation, evidence for the branch, alternate branch,
  // reference keys and an appropriate confirmation. No code implies failed hardware.
  const branches={
    ford:[
      ['Charging system message','alternator','With the message center fitted, did the charging warning persist or appear at normal engine speed?',
        'Have the electrical system checked promptly. A warning cannot identify the failed component.',
        'If the warning occurred only at low idle with accessories on, reduce nonessential electrical loads when safe. Seek service if it returns at normal speed or persists.',
        'chargeMessage','Record engine state, accessory use and exact wording. Choose Unknown if the display or observations differ.'],
      ['SecuriLock indicator','cluster','With SecuriLock fitted and ignition ON, did the indicator flash rapidly or stay lit beyond its initial check?',
        'Arrange authorized service. The indication alone does not identify a failed key or module. Never bypass the system.',
        'A three-second glow at ON is expected. A flash every two seconds in OFF/LOCK is a different state. Other patterns need confirmation.',
        'theftLight','Compare the exact key position and indicator duration. Use Unknown if the equipment or pattern is unclear.']
    ],
    mazda:[
      ['Fuel gauge jumps or reads full','sender','Did the fuel and temperature indications change together?','Shared cluster feed, ground or connector moves up the list. Compare both channels from the correct cluster diagram.','A fuel-only event favors a local sender, return or indication problem. Request a sender sweep with the correct specifications.','fuel control','Compare gauge response with a known fuel level and observe both channels.'],
      ['Temperature gauge stays cold','tempSender','Is independent temperature evidence inconsistent with the gauge?','Have a technician separate the gauge sender circuit from the PCM coolant input.','Actual coolant temperature remains uncertain. Resolve cooling-system safety first.','temp control','Compare independently verified temperature and gauge movement.'],
      ['Cluster power and ground','cluster','Do other instruments drop out during the event?','Record which gauges and warnings change together. A shared supply or return is a lead only. Match the instrument diagram before tracing it.','Identify the affected gauge and record whether its pointer moves. Other gauges working does not rule out a cluster fault.','instrumentManual','Retest all affected gauges together.'],
      ['Hard start or lost prime','pump','Does it crank normally but start better after repeated key cycles?','Ask a shop to compare the recorded line and hold tests. The archive lists 240–310 kPa at the initial test point and a one-minute reading within 34 kPa of that baseline. A low result alone cannot distinguish the pump, regulator or leaking injectors. Fuel pressure work requires professional precautions.','Separate a no-crank event from missing spark or fuel. Record the exact starting behavior.','pressureHold pressureLine fuel test','Confirm a cold restart after the original soak period.'],
      ['PCM power diode and starting','pcm','Was the original concern no crank?',
        'The chart splits no crank by relay operation. Have a technician distinguish the starter and solenoid path from the start request and interlock path. A click alone cannot settle this. Confirm the transmission first. Never bridge the starter or interlock.',
        'Record whether the engine turned at normal speed, turned slowly or stalled. The PCM power diode is an owner observation. The box locator cannot establish a diode, relay position or fault.',
        'starterChart interlockStudy panelMap panelSide control test','Confirm starter engagement separately from engine starting. Stop for fuel odor or unsafe cranking.'],
      ['Passenger turn signal','lamp','Is only one lamp affected?',
        'Identify the corner first. The diagram lists 3157 for the front park/turn lamp and 3156 for the rear turn lamp. Match the actual socket and bulb markings. The reported pigtail colors are a field note only.',
        'Record which corners fail in turn mode and which fail with the hazards. The diagram shows separate turn and hazard flashers and a shared switch assembly. The pattern alone cannot identify a failed part.',
        'turnCircuit turnLamp','Confirm turn and hazard operation at all four corners and check the front parking lights separately.'],
      ['Driveline ping or creak · 03-001/99','joint','Does the installed shaft have the Cab Plus coupling and center support described in the bulletin?','Have a driveline specialist match the original noise conditions and inspect coupling orientation and prior work against the full bulletin. A matching layout alone does not establish the cause.','Do not transfer the retaining bolt or nut values. Identify the shaft and applicable service information first.','joint rearGear','Have the technician verify orientation and recheck for noise or vibration under the documented conditions.'],
      ["Fuel pointer response · Fig. 12", "sender", "Did the fuel pointer move at key-on, even if the reading was wrong?", "The chart moves to step 7. Request the specified gauge simulator check, including the one-minute settling interval. A 22 Ω test input should indicate empty. This is a test setting, not a sender specification.", "Step 2 separates a stationary pointer from a wider instrument failure. Review the other gauges and warning lights before drawing a conclusion about the sender. Keep away from fuel and sparks.", "fuelChart clusterEntry", "Compare the service test result and a known tank level after the gauge settles."],
      ["Temperature pointer and warning lamps", "cluster", "Is the temperature pointer completely motionless according to existing observations?", "Ask the technician to use temperature flowchart 3. Do not substitute the oil gauge test or the PCM coolant sensor value.", "For a moving pointer, chart 1 checks the other gauges and warnings. Chart 2 separates the fuse 7 feed from cluster power, damage and ground faults.", "tempChart", "Establish actual cooling safety independently, then compare the gauge and other indicators."],
      ['Stationary fuel pointer · cluster checks','cluster',
        'Only if the fuel pointer stayed still at key-on, did the other gauges and warning lights work normally? Choose Unknown if the pointer moved or the observation is incomplete.',
        'The chart goes directly to step 5. Have a technician confirm the cluster feed. Step 6 checks the ground only after the feed passes. A working warning lamp alone cannot clear the cluster.',
        'Step 3 checks the load side of fuse 7. A passing result leads to the cluster feed at step 5. A failed result leads to the supply side at step 4. Ask a technician to follow the matching diagram.',
        'clusterEntry clusterSupply','Confirm the fitted cluster type and compare all gauge and lamp observations again. No sender or cluster failure is established by this check alone.'],
      ['Normal crank but no start','pcm','Did the engine crank at normal speed without starting, with fuel present, a normal battery and no preceding stall?',
        'The chart starts with a key-on, engine-off self-test. Ask a technician to distinguish a pass from a fault code or no response using 1994-compatible equipment. No response alone cannot identify a failed diode or PCM.',
        'Keep slow cranking, a preceding stall and unknown battery or fuel condition separate. Identify the symptom before selecting a chart.',
        'crankChart','Have a technician confirm the original symptom and self-test result. Do not bypass starting or fuel controls.']
    ],
    jeep:[
      ['P0505 · immediate key-on','iac','Did the code return before the engine turned?','The owner reports an immediate return after valve replacements and continuity checks. Match the power-up monitor and IAC driver checks to the installed PCM. Continuity alone cannot exclude cross-shorts. Keep the engine off pending fire clearance.','A running-only return warrants airflow and idle passage review after the fire risk is cleared.','idleChart module power','Technician verifies key-on and safe idle behavior after leak repair.'],
      ['P0161 · heater 2/2','o2-4','Is this a domestic 4.0 L ERH built before 2 June 2003? Choose Unknown if the build date or engine code is missing.','Bulletin 18-032-03 includes P0161 after cold starts. Ask a technician to check the PCM calibration and 2/2 heater chart. Eligibility alone cannot identify the fault. No restart pending fire clearance.','Do not apply the early-build bulletin. Confirm sensor identity, heater feed and control under the correct diagram.','heater heaterChart oxygen','Verify the appropriate heater monitor after safe repair.'],
      ['Oil leak and glowing manifold','manifold','Was oil or smoke observed near the exhaust?','No restart. Arrange towing for leak location and exhaust temperature investigation.','Past overheating still requires professional clearance before operation.','module','Require documented leak and exhaust heat clearance first.'],
      ['Window drops or will not lift','window','Is motor sound present while the glass fails to follow?','Support glass professionally. Inspect regulator and attachment before replacing switches.','Review motor feed and return, door harness and command.','power','Verify glass retention and both control positions.'],
      ['PCM supply and returns','pcm','Do several unrelated controls fail together?','Have a technician verify shared power and ground under load for the exact PCM.','Review the individual control branch and terminal fit.','power module','Retest the same key-on state before considering a controller.'],
      ["P0505 · driver monitor prerequisites", "iac", "For a confirmed matching 4WD 4.0 L application, does the prior report show power-up voltage above 11.5 V?", "Review the four IAC driver circuits for cross-shorts and shorts to supply or ground under the correct service chart. End-to-end continuity can miss these faults.", "Treat monitor eligibility as unresolved. Preserve the original scan report for a technician. Keep the engine off pending professional fire clearance.", "idleChart power", "After fire clearance, verify supply and the power-up monitor before assessing idle quality."],
      ["P0161 · separate heater feed from control", "o2-4", "Does the confirmed 4WD 4.0 L chart and emissions layout identify the same downstream 2/2 heater?", "Ask the shop to trace heater power, control and element separately. P0161 refers to the P0135 test method while retaining the 2/2 circuit. Check early-build bulletin eligibility separately.", "Resolve drivetrain, emissions label and connector first. Do not assume the 1/1 sensor is the target. Keep the vehicle parked and engine off.", "heaterChart heater oxygen", "Require fire-risk clearance before the technician records a completed heater monitor and checks for recurrence."]
    ],
    kia:[
      ['Reverse physically blocked · C1513 / P0504','shiftLock','Does the brake input in compatible scan data disagree with pedal action?','Have the shop compare the HECU brake input (C1513) with the PCM switch correlation (P0504). Working lamps alone cannot clear both paths. Preserve the tracker splice history separately.','Record whether the lever is trapped in Park or stops at Reverse after leaving Park. Ask the shop to distinguish the shift-lock circuit from mechanical cable travel. Never force Reverse.','shift brakeChart signals stop shiftDiagram selectorService sc098 stopLampDiagram','Technician confirms controlled selection, brake lamps and Park retention.'],
      ['Battery drain or jump required','battery','Did a tested, fully charged battery lose charge while parked?','Have a technician review the parked-current record. The matching chart calls for less than 50 mA after 10–20 minutes under its test conditions. Confirm module sleep and prior tracker wiring before attributing the draw to a circuit.','Start with battery condition, connections and charging performance before assuming parasitic draw.','parkDraw hecu engineRecall','Verify stable restarts after the original parking interval.'],
      ['P0106 · MAP / barometric pressure range or performance','map','Does key-on MAP disagree with independent local pressure after unit correction?','Save both readings and units. The 2.4 L chart does not set a key-on comparison limit here. Check the recorded monitor status separately.','Preserve the freeze frame. Agreement at key-on cannot settle a running pressure fault. Check the recorded monitor status separately.','dtcIndex','Confirm plausible data and monitor results under the original conditions.'],
      ['C1260 / C1282 / C1283','abs','Do compatible ABS scan results persist after supply checks?','Match the exact returning code. C1260 concerns an abnormal or inconsistent steering angle signal. C1282 concerns missing yaw sensor messages or bus-off. C1283 concerns sustained disagreement between measured and estimated motion. Have brake service confirm the module. No calibration or replacement is established.','Save the low-voltage history. Absence after a supply check alone cannot establish a successful repair. Require professional brake clearance.','angle yawComms yawSignal hecu','Qualified brake service confirms warning and module status.'],
      ['Starts then stalls or pump silent','pump','Is a pump command recorded during the event?','Compare relay output and pump operation using the exact diagram. No jumpers.','Review key authorization, crank signal and module supply history.','engineRecall','Verify the original start condition after recall and safety review.'],
      ["Brake switch mismatch after SC098", "brakeSwitch", "Was an extra switch pigtail documented after previous brake switch work?", "PS252 describes a polarity problem when an older adapter is retained. Request a dealer check of the switch revision and harness. Compare the HECU brake input with the separate PCM correlation check.", "Compare C1513 brake input history and P0504 dual signal correlation separately. A switch code does not establish recall eligibility. Confirm open HECU fire recall status independently.", "stop brakeChart signals hecu", "Require valid brake lamp operation, compatible module data and documented campaign status before release."],
      ["Shift lock · 4WD label on a FWD vehicle", "shiftLock", "Does the installed automatic selector match the SD452-1 shift-lock circuit?", "The 4WD-labeled supply also serves this shift solenoid. Ask a qualified technician to separate supply, PCM control, brake-switch input and mechanical selector checks with matching connector views.", "Confirm the engine, key system and fitted harness before applying any terminal reference. Never bypass the lock or force Reverse.", "shiftDiagram brakeChart hecu shift signals sc098 stopLampDiagram stop", "Confirm safe Park retention, brake-dependent release and selector movement without force."],
      ['P0106 · monitor status','map',
        'After related MAP and throttle faults were addressed, does a completed monitor report show P0106 as history only? Choose Unknown for incomplete readiness or an unclear report.',
        'Ask the technician to review prior repairs and intermittent sensor or controller connections. History alone cannot identify a failed sensor.',
        'If the report explicitly says present, follow the full current-fault procedure. The controller compares measured and calculated pressure with the monitor enabled. Only review waveform results if the technician reached that step.',
        'mapMonitor mapStrategy mapVerify','After service, confirm completed readiness and check for a present fault again.'],
      ['P0106 · pressure and throttle response','map',
        'At component inspection, did the technician report a normal warm-engine comparison of MAP and throttle position signals? Choose Unknown without a matching waveform report.',
        'The chart directs attention to connector condition and contact quality. Ask the shop to document the inspection and verify the repair.',
        'The chart calls for a technician to compare operation with a known-good MAP sensor. Require the comparison to correct the problem before attributing it to that sensor.',
        'mapResponse mapVerify','Have the shop recheck readiness and fault status. A present fault requires further diagnosis.'],
      ['Stability control · post-repair scan','abs',
        'After professional repair for C1260, C1282 or C1283 and a check under the specific detection conditions, did the scan show any codes? Choose Unknown if the check was incomplete.',
        'Return to the chart for each code present. Do not infer that the previous sensor or repair caused a different code.',
        'The charts accept operation at the time of the completed check. This does not rule out an intermittent fault or establish roadworthiness.',
        'angleVerify yawCommsVerify yawSignalVerify hecu','Require a qualified brake and stability control assessment. Do not attempt a road test from this guide.'],
      ['Blocked Reverse · cable inspection','cable',
        'Did a technician document a control cable defect, damaged boot, damaged or corroded bushing, or damaged or weak spring? Choose Unknown for an incomplete inspection.',
        'Record the affected item and whether cable travel was impaired. The finding alone cannot establish why Reverse was blocked. Keep the vehicle secured for service.',
        'A clear inspection leaves adjustment and the shift lock open. Ask for a separate record of range correspondence after any professional cable work.',
        'selectorService selectorLayout shiftDiagram','After service require documented correspondence between the cabin and transaxle levers, safe Park retention and proper brake-dependent release.'],
      ['Cable service · range correspondence','manualLever',
        'After professional cable adjustment, did the technician confirm that every cabin selection matched the transaxle lever position? Choose Unknown if no complete check is available.',
        'The linkage passed this correspondence check. Internal engagement, Park retention and interlock operation still need their own checks.',
        'Record the mismatch. Keep the vehicle secured and have the shop review both lever positions and the specified free-play adjustment. Arrange recovery if needed.',
        'selectorService selectorLayout','Require a completed check in every range and separate professional safety clearance before use.']
    ],
    chevy:[
      ['Stuck in reverse · cable end','cable','Is there a known mismatch between lever, range data and transmission position?','Secure the vehicle. Technician inspects cable retention, bushing and adjustment before internal transmission diagnosis.','Review mechanical selector resistance and range data with the 6T45 application procedure.','gear','Verify every range and Park retention under controlled conditions.'],
      ['ABS codes after jump','abs','Do the faults return with stable battery supply?','Have brake service follow the returning module codes and live wheel speed data.','Keep the original voltage history and verify charging before attributing a sensor fault.','layout','Require a brake safety check before driving.'],
      ['Brake booster relay history','booster','Is brake pedal effort abnormal?','No road test. Have a technician verify the vacuum source and check for a leak before comparing scan-tool commands with relay and pump response. Confirm equipment and relay identity separately.','Check the repair invoice against the application. Cross-brand relay fit remains unverified.','assistChart','Require documented assist performance.'],
      ['Cooling fan relay · P0480 / P0481','fan','Is this the LEA engine with a returning control code?','Use the LEA control chart to distinguish command, feed, relay and motor.','Identify the RPO and obtain the matching circuit first.','fan','Verify commanded fan response and normal temperature.'],
      ["Low speed missing · shroud resistor", "fan", "On a confirmed 2.4 L single-fan system, did a technician record high speed working but low speed missing?", "Review the low-speed relay feed and shroud resistor path. High speed supplies the motor directly and cannot validate that resistor.", "If both speeds are missing, verify commands, common supply, return and motor before narrowing the fault. Keep clear of the fan.", "fanOperation fan", "A shop should verify both commanded speeds and stable cooling under the applicable procedure."],
      ["P0691 through P0694 · relay feedback", "fanRelay", "Does the LEA scan report identify P0691 or P0692?", "Both identify relay 1 control. P0691 reports low voltage and P0692 reports high voltage. Compare command and feedback with a technician.", "P0693 and P0694 are the corresponding low and high voltage codes for relay 2. Without one of these codes, follow the chart for the recorded fault.", "fanChart fanOperation", "Compare commanded and actual states through both transitions and confirm the same code does not return."]
    ],
    dodge:[
      ['No crank · J17','starter','Is the starter silent with battery condition confirmed?','Separate start authorization from TIPM control and the protected solenoid circuit. No bypass.','Review loaded supply, return and starter operation with the applicable chart.','start tipm fuse','Verify repeatable starting in approved ranges.'],
      ['Charging warning','alternator','Do several modules report supply faults?','Ask the shop to review generator sense or field codes first, then compare controlled charging output, the positive cable and generator ground losses. Keep clear of moving parts.','Have the shop check for generator sense and field faults before using the commanded-output test. A warning lamp alone cannot identify a failed alternator.','chargingChart tipm','Verify stable supply under the original load.'],
      ['Limp mode · range input','transmission','Is a transmission-specific code present?','Record transmission data, power and range input before clearing codes.','Request a full module scan and supply assessment. Do not diagnose from a generic warning.','tipm layout','Technician confirms safe shifts and no returning fault.'],
      ['Cooling fan or rear blower · J12','fan','Did both symptoms appear together?','Verify equipment and lid assignments before considering a shared supply.','Separate blower controls from fan command and motor operation.','fuse tipm','Confirm both loads with the correct command.'],
      ['TIPM and intermittent feeds','distribution','Are multiple loads affected together?','Request loaded power and ground checks and connector inspection.','Review the individual protected branch and its load.','fuse tipm','Verify the affected circuits without increasing fuse rating.'],
      ["Rear blower · missing speeds", "blower", "With rear HVAC installed and the front rear-blower control enabled, were some rear speeds available?", "Request a check of the applicable speed controller or resistor, switch and harness. A working speed narrows the issue beyond total loss of feed.", "Confirm ignition and front-panel enable history. Have a technician verify the protected TIPM supply, control and motor circuit. No bypasses or instrument panel probing.", "blowerEnable blowerChart tipm fuse", "Verify every fitted rear fan speed and front-panel enable function."],
      ["Rear blower · noise or vibration", "blower", "Does the reported noise follow rear blower speed even when front blower speed stays constant?", "Have a technician inspect mounting, debris, wheel condition and bearing wear. The rear motor and wheel are balanced as a unit.", "Separate front blower and housing noise from rear airflow symptoms before replacing any component. Panel work requires restraint-system precautions.", "blowerChart blowerEnable", "Confirm normal airflow and quiet operation across the original speed range."]
    ]
  };

  // These are functional dependencies, not a harness model. A protected load
  // is listed only against rows owned by this exact profile.
  const paths=[
    ['start','Starting','ignition starter'],['charge','Charging','alternator'],['ignition','Ignition','pcm ignitionPack'],
    ['fuel','Fuel delivery','fuelRelay pump'],['engine','Engine management','pcm injectors'],['fan','Cooling fans','fanRelay fan'],
    ['lights','Exterior lights','lamp'],['cabin','Interior lighting','dome'],['cluster','Instrument cluster','cluster'],
    ['hvac','Cabin air','blower'],['windows','Windows','window'],['locks','Power locks','lock'],['brake','Stop lamps','brakeSwitch stopLamp'],
    ['abs','ABS','abs'],['network','Module communication','pcm cluster'],['grounds','Main return','block']
  ];
  // An article on the case is context. Only these specific answers may
  // point to a section. Number, title, part, vehicle and source must agree.
  const branchSources={
    "ford-f150-2005": {
      "case-1": {"title":"Charging system message","part":"alternator","yes":["chargeMessage"],"no":["chargeMessage"]},
      "case-2": {"title":"SecuriLock indicator","part":"cluster","yes":["theftLight"],"no":["theftLight"]}
    },
    "mazda-b4000-1994": {
      "case-5": {"title":"PCM power diode and starting","part":"pcm","yes":["starterChart","interlockStudy"],"no":[]},
      "case-11": {"title":"Normal crank but no start","part":"pcm","yes":["crankChart"],"no":[]},
      "case-4": {"title":"Hard start or lost prime","part":"pump","yes":["pressureHold","pressureLine"],"no":[]},
      "case-6": {
        "title": "Passenger turn signal",
        "part": "lamp",
        "yes": ["turnLamp"],
        "no": ["turnCircuit","turnLamp"]
      },
      "case-7": {
        "title": "Driveline ping or creak · 03-001/99",
        "part": "joint",
        "yes": ["joint"],
        "no": []
      },
      "case-8": {
        "title": "Fuel pointer response · Fig. 12",
        "part": "sender",
        "yes": ["fuelChart"],
        "no": ["clusterEntry"]
      },
      "case-9": {
        "title": "Temperature pointer and warning lamps",
        "part": "cluster",
        "yes": ["tempChart"],
        "no": ["tempChart"]
      },
      "case-10": {
        "title": "Stationary fuel pointer · cluster checks",
        "part": "cluster",
        "yes": ["clusterEntry","clusterSupply"],
        "no": ["clusterEntry","clusterSupply"]
      }
    },
    "jeep-grand-cherokee-2004": {
      "case-1": {"title":"P0505 · immediate key-on","part":"iac","yes":["idleChart"],"no":[]},
      "case-2": {"title":"P0161 · heater 2/2","part":"o2-4","yes":["heater","heaterChart"],"no":["heaterChart"]},
      "case-5": {
        "title": "PCM supply and returns",
        "part": "pcm",
        "yes": ["power"],
        "no": []
      },
      "case-6": {
        "title": "P0505 · driver monitor prerequisites",
        "part": "iac",
        "yes": ["idleChart"],
        "no": ["idleChart"]
      },
      "case-7": {
        "title": "P0161 · separate heater feed from control",
        "part": "o2-4",
        "yes": ["heaterChart"],
        "no": []
      }
    },
    "kia-sorento-2011": {
      "case-1": {"title":"Reverse physically blocked · C1513 / P0504","part":"shiftLock","yes":["brakeChart","signals"],"no":["shiftDiagram","selectorService"]},
      "case-11": {"title":"Blocked Reverse · cable inspection","part":"cable","yes":["selectorService"],"no":["selectorService"]},
      "case-12": {"title":"Cable service · range correspondence","part":"manualLever","yes":["selectorService"],"no":["selectorService"]},
      "case-2": {"title":"Battery drain or jump required","part":"battery","yes":["parkDraw"],"no":[]},
      "case-4": {"title":"C1260 / C1282 / C1283","part":"abs","yes":["angle","yawComms","yawSignal"],"no":[]},
      "case-8": {"title":"P0106 · monitor status","part":"map","yes":["mapMonitor"],"no":["mapMonitor","mapStrategy"]},
      "case-9": {"title":"P0106 · pressure and throttle response","part":"map","yes":["mapResponse","mapVerify"],"no":["mapResponse","mapVerify"]},
      "case-10": {"title":"Stability control · post-repair scan","part":"abs","yes":["angleVerify","yawCommsVerify","yawSignalVerify"],"no":["angleVerify","yawCommsVerify","yawSignalVerify"]},
      "case-6": {
        "title": "Brake switch mismatch after SC098",
        "part": "brakeSwitch",
        "yes": ["stop","brakeChart","signals"],
        "no": ["brakeChart","signals"]
      },
      "case-7": {
        "title": "Shift lock · 4WD label on a FWD vehicle",
        "part": "shiftLock",
        "yes": ["shiftDiagram"],
        "no": []
      }
    },
    "chevy-equinox-2012": {
      "case-3": {"title":"Brake booster relay history","part":"booster","yes":["assistChart"],"no":[]},
      "case-4": {
        "title": "Cooling fan relay · P0480 / P0481",
        "part": "fan",
        "yes": ["fan"],
        "no": []
      },
      "case-5": {
        "title": "Low speed missing · shroud resistor",
        "part": "fan",
        "yes": ["fanOperation"],
        "no": ["fanOperation"]
      },
      "case-6": {
        "title": "P0691 through P0694 · relay feedback",
        "part": "fanRelay",
        "yes": ["fanChart"],
        "no": ["fanChart"]
      }
    },
    "dodge-grand-caravan-2012": {
      "case-2": {"title":"Charging warning","part":"alternator","yes":["chargingChart"],"no":["chargingChart"]},
      "case-1": {
        "title": "No crank · J17",
        "part": "starter",
        "yes": ["start"],
        "no": ["start"]
      },
      "case-6": {
        "title": "Rear blower · missing speeds",
        "part": "blower",
        "yes": ["blowerChart"],
        "no": ["blowerEnable"]
      },
      "case-7": {
        "title": "Rear blower · noise or vibration",
        "part": "blower",
        "yes": ["blowerChart"],
        "no": ["blowerChart"]
      }
    }
  };
  // Hold the reviewed text and source scope apart from the editable profile.
  const reviewed=new Map();
  for(const [vehicle,rules] of Object.entries(branchSources)){
    const make=vehicle.split('-')[0];
    for(const [id,rule] of Object.entries(rules)){
      const row=branches[make][Number(id.slice(5))-1];
      for(const ref of [...rule.yes,...rule.no]){
        const original=root.WorkshopSources?.[make]?.[ref];
        if(original)reviewed.set(vehicle+'/'+ref,{...original});
      }
      [,,rule.question,rule.yesText,rule.noText]=row;
    }
  }
  // A follow-up opens a separate, unanswered question. Never infer an
  // observation from a route, or carry a previous answer to the next case.
  const followUps={
    'mazda-b4000-1994':{1:[3,8],2:[9,0],3:[9,8],5:[0,11],8:[0,10]},
    'jeep-grand-cherokee-2004':{1:[6,0],2:[7,7]},
    'kia-sorento-2011':{1:[6,7],3:[8,8],4:[10,10],7:[11,11],8:[0,9],11:[12,12]},
    'chevy-equinox-2012':{4:[6,0]},
    'dodge-grand-caravan-2012':{4:[6,6]}
  };
  function diagnosticEvidence(vehicle,record,answer,sources){
    const result={vehicle,caseId:record.id,part:record.part,answer,status:'missing',sections:[],verified:false};
    if(answer!=='yes'&&answer!=='no')return {...result,status:'unresolved'};
    const rule=branchSources[vehicle]?.[record.id];
    if(!rule||rule.part!==record.part||rule.title!==record.title)return result;
    const refs=rule[answer];
    if(!refs.length)return result;
    if(record.question!==rule.question||record[answer]!==rule[answer+'Text'])return {...result,status:'incomplete'};
    for(const ref of refs){
      const s=sources[ref];
      const original=reviewed.get(vehicle+'/'+ref);
      if(!record.refs?.includes(ref)||!s||!original||['code-index','comparison'].includes(original.role)||
        ['role','title','url','section','scope','grade','vehicle','revision','date'].some(k=>s[k]!==original[k])||
        (s.vehicle!==undefined&&s.vehicle!==vehicle)||
        !['A','B','C'].includes(s.grade)||![s.title,s.section,s.scope].every(v=>typeof v==='string'&&v.trim())||
        !/^https:\/\/[^/\s]+/.test(s.url))return {...result,status:'incomplete',sections:[]};
      result.sections.push({ref,title:s.title,section:s.section,scope:s.scope,url:s.url,grade:s.grade,conflict:s.conflict||original.conflict||null});
    }
    result.status=result.sections.some(s=>s.conflict)?'conflict':'conditional';
    return result;
  }
  function catalog(id,inventory){
    const config=setups[id],make=id.split('-')[0],src=root.WorkshopSources;
    if(!config||!src[make])throw Error('No matching workshop profile');
    const sources={...src[make],...src.general};
    const cases=branches[make].map(([title,part,question,yes,no,refs,verify],i)=>({id:'case-'+(i+1),title,part,question,yes,no,refs:refs.split(' '),verify}));
    cases.forEach((c,i)=>{
      c.evidence=Object.fromEntries(['yes','no','unknown'].map(answer=>[answer,diagnosticEvidence(id,c,answer,sources)]));
      const pair=followUps[id]?.[i+1]||[];
      c.next={yes:cases[pair[0]-1]?.id||null,no:cases[pair[1]-1]?.id||null};
    });
    const fuses=inventory?.data?.fuses||[];
    const fuseKeys=make==='kia'?{interlock:['4WD'],brake:['22'],fuel:['8','R2'],charge:['33'],start:['R8','R13','R14'],engine:['1','9','12'],gear:['6'],ignition:['17','20']}:
      make==='dodge'?{start:['J17'],hvac:['J12','M11','M34'],fan:['J12','J19'],abs:['J6','J7','M37'],gear:['J18','M28'],brake:['M37','M1'],cluster:['M13','M15'],locks:['M38'],windows:['M26'],fuel:['M37','M25'],engine:['M33','M28']}:{};
    const named={ford:{ignition:'v8'},mazda:{start:'starterChart',cluster:'fuelChart',gauge:'fuelChart',temp:'tempChart',fuel:'fuel',engine:'control',ignition:'control'},jeep:{engine:'module',ignition:'rail',idle:'idleChart',heater:'heaterChart'},kia:{interlock:'shiftDiagram',brake:'brakeChart'},chevy:{fan:'fanOperation',ignition:'ign'},dodge:{start:'start',hvac:'blowerEnable',fan:'fuse',gear:'fuse',abs:'fuse',brake:'fuse'}}[make];
    const variants=config.cross?[['gear','Transmission control','pcm transmission'],['interlock','Shift interlock',make==='kia'?'brakeSwitch pcm shiftConnector shiftLock':'brakeSwitch shiftLock']]:
      make==='ford'?[]:make==='jeep'?[['idle','Idle control','pcm iac'],['heater','Oxygen heater 2/2','o2-4']]:[['gauge','Tank indication','cluster sender'],['temp','Coolant indication','cluster tempSender']];
    const circuits=[...paths,...variants,['temperature','Coolant input','ect pcm'],...(make==='kia'?[['pressure','Manifold pressure input','map pcm']]:[])].map(([key,name,links])=>{
      const nodes=['battery','distribution',...links.split(' '),'ground'];
      const protectedBy=(fuseKeys[key]||[]).map(c=>fuses.find(f=>f.cavity===c)).filter(Boolean);
      return {id:key,name,nodes,protectedBy,source:named[key],grade:'E'};
    });
    const flows=[
      ['coolant','Cooling loop','waterPump block head radiator waterPump','Pump, jacket, head and radiator shown with the long circuit open. Thermostat and bypass states omitted.'],
      ['fuelFlow','Fuel delivery','tank pump injectors','Delivery from tank to metering point. No pressure, pump stages or return plumbing are specified.'],
      ['air','Intake air','throttle intake head','Air passes the throttle into a representative intake port.'],
      ['gas','Exhaust flow','head manifold cat-1 silencer','One representative exhaust path. Split banks and sensor order require the emissions diagram.'],
      ['drive','Torque path',config.cross?'crank converter transmission diff cv-left front-left-wheel':make==='ford'?'crank converter transmission shaft diff rearAxle rear-left-wheel':make==='mazda'?'crank transmission coupling-tube joint rear-tube drive-pinion ring-gear carrier axle-left rear-left-wheel':'crank transmission shaft rearAxle rear-left-wheel','One driven wheel shown. No gear ratios, transfer option or rotation speed inferred.']
    ].map(([id,name,ids,description])=>({id,name,nodes:ids.split(' '),description}));
    return {id,make,...config,flows,grades,sources,cases,circuits,accessed:'2026-12-28',fuses,
      specifications:Object.fromEntries(config.specs.map(([id,label,value,ref,note])=>[id,{id,label,value,ref,note}]))};
  }
  root.WorkshopData={setups,catalog,grades,diagnosticEvidence};
  if(typeof module!=='undefined')module.exports=root.WorkshopData;
})(typeof window==='undefined'?globalThis:window);
