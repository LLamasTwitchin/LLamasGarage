// Section locators and original summaries only. No redistributed service pages.
(function(root){
  const records={
  "mazda": {
    "layout": {
      "title": "KBB · Cab Plus body dimensions",
      "section": "Specifications • length and wheelbase",
      "scope": "Cab Plus body family only",
      "grade": "C",
      "date": "Unknown",
      "url": "https://www.kbb.com/mazda/b-series-cab-plus/1994/"
    },
    "front": {
      "title": "Mazda parts catalog · front suspension",
      "section": "2WD coil spring listing",
      "scope": "2WD • confirm equipment",
      "grade": "C",
      "date": "Unknown",
      "url": "https://www.mazdawholesaledirect.com/v/1994/mazda/b4000/suspension--front-suspension"
    },
    "rear": {
      "title": "Mazda parts catalog · rear suspension",
      "section": "Leaf and damper listing",
      "scope": "Cab Plus • check load rating",
      "grade": "C",
      "date": "Unknown",
      "url": "https://www.mazdapartsnow.com/parts-list/1994-mazda-b4000/suspension/rear-suspension-components"
    },
    "joint": {
      "title": "Mazda driveline bulletin 03-001/99",
      "section": "Cab Plus • page 2 • steps 2–10",
      "scope": "Two-piece shaft with center bearing only",
      "grade": "B",
      "date": "1999-11",
      "url": "https://workshop-manuals.com/mazda/b4000_2wd/v6-4.0l_ohv/transmission_and_drivetrain/drive/propeller_shafts_bearings_and_joints/drive/propeller_shaft/component_information/technical_service_bulletins/customer_interest_for_drive/propeller_shaft/0300199/nov/99/driveline_pinging/creaking_noise/page_4576/"
    },
    "temp": {
      "title": "Service archive · coolant temperature sensor",
      "section": "Removal and installation",
      "scope": "PCM coolant input only",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Sensors%20and%20Switches/Sensors%20and%20Switches%20-%20Cooling%20System/Engine%20-%20Coolant%20Temperature%20Sensor%2FSwitch/Service%20and%20Repair/"
    },
    "head": {
      "title": "Service archive · engine tightening sequences",
      "section": "Cylinder head • revision E00196",
      "scope": "New cylinder head bolts only",
      "grade": "B",
      "date": "1996-02",
      "url": "https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Specifications/Mechanical%20Specifications/Engine/System%20Specifications/Torque%20Specifications/"
    },
    "fuel": {
      "title": "Service archive · fuel delivery",
      "section": "System description",
      "scope": "4.0 OHV",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Powertrain%20Management/Fuel%20Delivery%20and%20Air%20Induction/Description%20and%20Operation/Fuel%20Delivery%20System/"
    },
    "control": {
      "title": "Service archive · engine controls",
      "section": "Inputs and outputs",
      "scope": "Transmission-dependent outputs excluded",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Powertrain%20Management/Description%20and%20Operation/General%20System%20Description/"
    },
    "test": {
      "title": "Service archive · symptom charts",
      "section": "Engine management • diagnostic flow",
      "scope": "Use model-year diagnostic equipment",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Mazda/1994/B4000%202WD%20V6-4.0L%20OHV/Repair%20and%20Diagnosis/Powertrain%20Management/Computers%20and%20Control%20Systems/Testing%20and%20Inspection/Symptom%20Related%20Diagnostic%20Procedures/Symptom%20Charts/"
    }
  },
  "jeep": {
    "layout": {
      "title": "Jeep WJ brochure · technical specifications",
      "section": "Printed page 22 • chassis and engine",
      "scope": "Laredo reported • driven front axle unconfirmed",
      "grade": "B",
      "date": "Unknown",
      "url": "https://wjbible.com/brochures/14_2004%20Jeep%20Grand%20Cherokee%20WJ%2024%20Page%20Brochure.pdf#page=12"
    },
    "module": {
      "title": "Service archive · PCM control",
      "section": "Operation • idle speed and sensor inputs",
      "scope": "4WD 4.0 example • match PCM",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Jeep/2004/Grand%20Cherokee%204WD%20L6-4.0L%20VIN%20S/Repair%20and%20Diagnosis/Powertrain%20Management/Computers%20and%20Control%20Systems/Engine%20Control%20Module/Description%20and%20Operation/"
    },
    "power": {
      "title": "Service archive · PCM supply tests",
      "section": "Power and ground checks",
      "scope": "4WD reference • verify configuration first",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Jeep/2004/Grand%20Cherokee%204WD%20L6-4.0L%20VIN%20S/Repair%20and%20Diagnosis/Powertrain%20Management/Computers%20and%20Control%20Systems/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/Checking%20the%20PCM%20Power%20and%20Ground%20Circuits/"
    },
    "coil": {
      "title": "Service archive · 4.0 coil rail",
      "section": "Figures 11–12 • connector and rail",
      "scope": "4.0 I6 rail only",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Jeep/2004/Grand%20Cherokee%204WD%20L6-4.0L%20VIN%20S/Repair%20and%20Diagnosis/Powertrain%20Management/Ignition%20System/Ignition%20Coil/Description%20and%20Operation/"
    },
    "rail": {
      "title": "WJ workshop excerpt · coil rail",
      "section": "8I-9 • figures 11–13 • removal",
      "scope": "WJ 4.0 one-piece rail • edition unknown",
      "grade": "B",
      "date": "Unknown",
      "url": "https://ww2-secure.justanswer.com/uploads/brownjeff/2011-08-05_171251_coil.pdf#page=1"
    },
    "bolt": {
      "title": "WJ workshop excerpt · coil rail",
      "section": "8I-10 • installation step 2 • figure 14",
      "scope": "WJ 4.0 one-piece rail • check edition before work",
      "grade": "B",
      "date": "Unknown",
      "url": "https://ww2-secure.justanswer.com/uploads/brownjeff/2011-08-05_171251_coil.pdf#page=2"
    },
    "catalog": {
      "title": "2004 WJ parts book · ignition",
      "section": "Spark plugs and coils • items 2 and 5",
      "scope": "ER0 listing • confirm sales code and supersession",
      "grade": "B",
      "date": "Unknown",
      "url": "https://oljeep.com/gw/97_2005_parts_lists/Jeep%20Parts%20List%202004%20WJ.PDF#page=121"
    },
    "oxygen": {
      "title": "Mopar electrical parts catalog",
      "section": "Oxygen sensors • WJ 2004 4.0 rows",
      "scope": "Match emissions label and connector before ordering",
      "grade": "A",
      "date": "Unknown",
      "url": "https://starparts.chrysler.com/starlibrary/marketing/electrical.pdf#page=22"
    },
    "heater": {
      "title": "Jeep bulletin 18-032-03",
      "section": "Symptom and application",
      "scope": "Domestic ERH built before 2 June 2003 only",
      "grade": "B",
      "date": "2003-09-12",
      "url": "https://charm.li/Jeep/2004/Grand%20Cherokee%204WD%20L6-4.0L%20VIN%20S/Repair%20and%20Diagnosis/Technical%20Service%20Bulletins/Customer%20Interest/Engine%20Controls%20-%20MIL%20ON%2FErroneous%20O2%20Sensor%20DTC%27s/"
    }
  },
  "kia": {
    "layout": {
      "title": "Kia Media · 2011 Sorento",
      "section": "Powertrain and suspension",
      "scope": "US 2.4 option • FWD automatic reported",
      "grade": "A",
      "date": "Unknown",
      "url": "https://www.kiamedia.com/us/en/models/sorento/2011"
    },
    "mount": {
      "title": "Service archive · powertrain removal",
      "section": "Engine removal • steps 1–22 • especially 19–21",
      "scope": "2WD 2.4 • verify bracket figure and transmission",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Engine%2C%20Cooling%20and%20Exhaust/Engine/Service%20and%20Repair/Removal%20and%20Replacement/"
    },
    "oil": {
      "title": "Service archive · oil and filter",
      "section": "Engine lubrication • steps 2–5",
      "scope": "2WD 2.4 • original pan and plug",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/Engine%2C%20Cooling%20and%20Exhaust/Engine/Engine%20Lubrication/Service%20and%20Repair/"
    },
    "stop": {
      "title": "Kia PS252 · stop switch",
      "section": "Page 1 • post-campaign special case",
      "scope": "Only after SC098 with applicable switch",
      "grade": "A",
      "date": "2013-05",
      "url": "https://static.nhtsa.gov/odi/tsbs/2013/MC-10090438-5448.pdf#page=1"
    },
    "hecu": {
      "title": "NHTSA campaign 23V-652",
      "section": "HECU • affected vehicles and fire risk",
      "scope": "Certain vehicles only • confirm completion",
      "grade": "A",
      "date": "2023",
      "url": "https://static.nhtsa.gov/odi/rcl/2023/RCAK-23V652-7830.pdf#page=1"
    },
    "engineRecall": {
      "title": "Kia SC291 · 23V-877",
      "section": "Page 1 • production scope",
      "scope": "Georgia-built Theta II MPI production subset",
      "grade": "A",
      "date": "2023",
      "url": "https://static.nhtsa.gov/odi/rcl/2023/RCLRPT-23V877-5210.PDF"
    },
    "shift": {
      "title": "Kia owner manual · shift lock",
      "section": "5-18 • interior fuse list 7-55",
      "scope": "2011 Sorento • existing manual link, recheck cover",
      "grade": "C",
      "date": "Unknown",
      "url": "https://cdn.dealereprocess.com/cdn/servicemanuals/kia/2011-sorento.pdf#page=232"
    },
    "signals": {
      "title": "Kia service archive · P0504",
      "section": "General information • existing profile link",
      "scope": "2.4 2WD • availability unconfirmed",
      "grade": "C",
      "date": "Unknown",
      "url": "https://charm.li/Kia/2011/Sorento%202WD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/P%20Code%20Charts/P0504/General%20Information/"
    }
  },
  "chevy": {
    "layout": {
      "title": "Car and Driver · Equinox LS FWD",
      "section": "Chassis, engine and dimensions",
      "scope": "LS FWD reference • trim unknown",
      "grade": "C",
      "date": "Unknown",
      "url": "https://www.caranddriver.com/chevrolet/equinox/specs/2012/chevrolet_equinox_chevrolet-equinox_2012"
    },
    "ign": {
      "title": "Service archive · ignition coil replacement",
      "section": "Removal 1–4 • installation 1–3",
      "scope": "2.4 FWD coil-on-plug",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Chevrolet/2012/Equinox%20FWD%20L4-2.4L/Repair%20and%20Diagnosis/Powertrain%20Management/Ignition%20System/Ignition%20Coil/Service%20and%20Repair/"
    },
    "oil": {
      "title": "Service archive · oil and filter",
      "section": "Installation steps 1–5",
      "scope": "2.4 FWD • original pan and housing",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Chevrolet/2012/Equinox%20FWD%20L4-2.4L/Repair%20and%20Diagnosis/Maintenance/Fluids/Engine%20Oil/Service%20and%20Repair/"
    },
    "gear": {
      "title": "Service archive · automatic transaxle",
      "section": "6T family description",
      "scope": "6T45 reported • verify RPO",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Chevrolet/2012/Equinox%20FWD%20L4-2.4L/Repair%20and%20Diagnosis/Transmission%20and%20Drivetrain/Automatic%20Transmission%2FTransaxle/Description%20and%20Operation/6T30%2F6T40%2F6T45%2F6T50%20-%20Automatic%20Transmission/Transmission%20Component%20and%20System%20Description/"
    },
    "fan": {
      "title": "Service archive · fan control",
      "section": "P0480 / P0481 • circuit description",
      "scope": "LEA only • verify engine code",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Chevrolet/2012/Equinox%20FWD%20L4-2.4L/Repair%20and%20Diagnosis/A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/P%20Code%20Charts/P0481/"
    },
    "ignTest": {
      "title": "Service archive · electronic ignition",
      "section": "Diagnostic overview",
      "scope": "2.4 FWD • match engine code",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Chevrolet/2012/Equinox%20FWD%20L4-2.4L/Repair%20and%20Diagnosis/Powertrain%20Management/Computers%20and%20Control%20Systems/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/Electronic%20Ignition%20%28EI%29%20System%20Diagnosis/"
    }
  },
  "dodge": {
    "layout": {
      "title": "Dodge · 2012 Grand Caravan specifications",
      "section": "Body, suspension, engine and transaxle",
      "scope": "Canadian preliminary reference • US equipment unconfirmed",
      "grade": "A",
      "date": "Unknown",
      "url": "https://www.fcapresskit.ca/2012/data/contents/Press-Releases/Dodge/Grand-Caravan/CN_2012_DG_GrCaravan_SP.pdf#page=1"
    },
    "remove": {
      "title": "Service archive · throttle body removal",
      "section": "Steps 1–6 • ETC and resonator",
      "scope": "3.6 only",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Dodge%20and%20Ram/2012/Grand%20Caravan%20V6-3.6L/Repair%20and%20Diagnosis/Powertrain%20Management/Fuel%20Delivery%20and%20Air%20Induction/Throttle%20Body/Service%20and%20Repair/Throttle%20Body%20-%20Removal/"
    },
    "bolt": {
      "title": "Service archive · throttle body fitting",
      "section": "Installation steps 1–7",
      "scope": "3.6 only",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Dodge%20and%20Ram/2012/Grand%20Caravan%20V6-3.6L/Repair%20and%20Diagnosis/Powertrain%20Management/Fuel%20Delivery%20and%20Air%20Induction/Throttle%20Body/Service%20and%20Repair/Throttle%20Body%20-%20Installation/"
    },
    "oil": {
      "title": "Service archive · engine oil",
      "section": "Drain and refill procedure",
      "scope": "3.6 only",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Dodge%20and%20Ram/2012/Grand%20Caravan%20V6-3.6L/Repair%20and%20Diagnosis/Maintenance/Fluids/Engine%20Oil/Service%20and%20Repair/"
    },
    "fuse": {
      "title": "Mopar · 2012 Grand Caravan manual",
      "section": "Fuses • TIPM cavity chart",
      "scope": "Verify lid and optional equipment",
      "grade": "A",
      "date": "Unknown",
      "url": "https://vehicleinfo.mopar.com/assets/publications/en-us/Dodge/2012/Grand_Caravan/328.pdf#page=583"
    },
    "tipm": {
      "title": "Service archive · TIPM",
      "section": "Power distribution • operation",
      "scope": "3.6 configuration",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Dodge%20and%20Ram/2012/Grand%20Caravan%20V6-3.6L/Repair%20and%20Diagnosis/Starting%20and%20Charging/Power%20and%20Ground%20Distribution/Power%20Distribution%20Module/Description%20and%20Operation/Totally%20Integrated%20Power%20Module%20%28TIPM%29%20-%20Operation/"
    },
    "start": {
      "title": "Service archive · starting system",
      "section": "Component and circuit checks",
      "scope": "3.6 configuration",
      "grade": "B",
      "date": "Unknown",
      "url": "https://charm.li/Dodge%20and%20Ram/2012/Grand%20Caravan%20V6-3.6L/Repair%20and%20Diagnosis/Starting%20and%20Charging/Starting%20System/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/"
    }
  },
  "general": {
    "lift": {
      "title": "HSE · working under vehicles",
      "section": "Lifting and supporting vehicles",
      "scope": "General safety only",
      "grade": "C",
      "date": "Unknown",
      "url": "https://www.hse.gov.uk/mvr/mechanical-repair/under-vehicles.htm"
    },
    "cycle": {
      "title": "NASA Glenn · Otto cycle",
      "section": "Four-stroke operation",
      "scope": "Idealized spark-ignition cycle",
      "grade": "C",
      "date": "Unknown",
      "url": "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/internal-combustion-engine-otto-cycle/"
    }
  }
};
  root.WorkshopSources=records;
  if(typeof module!=='undefined')module.exports=records;
})(typeof window==='undefined'?globalThis:window);
