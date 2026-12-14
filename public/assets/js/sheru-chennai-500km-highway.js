(function (global) {
  "use strict";

  // ============================================================================
  // SHERU CITY — CHENNAI 500 KM SCENIC EXPRESSWAY (STREAMING OPEN-WORLD ENGINE)
  // Connects seamlessly from Chennai CMBT (x = 1390, z = NH44_Z) for 500 KM:
  //   • Real sweeping highway bends & mountain ghat S-curves with chevron boards
  //   • Elevated cable-stayed & arch River Bridges over flowing rivers
  //   • Illuminated Mountain Rock Tunnels with portals, ceiling lights & hills
  //   • Dense layered Tropical Rainforest reserves & coconut palm groves
  //   • ECR Bay of Bengal Sea Coastline, sandy beaches, waves, boats & lighthouses
  //   • Pamban-style Open-Sea Causeway Bridge with ocean on both sides
  //   • Streaming 200m chunk window + GPU instancing for smooth 60 FPS on mobile
  // ============================================================================

  function createSheruChennai500KmHighway(THREE, opts) {
    opts = opts || {};
    var scene = opts.scene;
    var nhZ = typeof opts.nhZ === "number" ? opts.nhZ : -324;
    var isMobile = !!opts.isMobile;
    var maxAniso = typeof opts.maxAnisotropy === "number" ? Math.min(8, Math.max(1, opts.maxAnisotropy)) : 4;

    var START_X = 1390;
    var START_Z = nhZ;
    var TOTAL_KM = 500;
    var METERS_PER_KM = 100; // 100 real 3D meters per 1 KM -> 50,000m continuous spline (zero float32 jitter!)
    var TOTAL_S = TOTAL_KM * METERS_PER_KM; // 50,000 meters
    var CHUNK_LEN = 200; // 200m per chunk (= 2 KM)
    var TOTAL_CHUNKS = Math.ceil(TOTAL_S / CHUNK_LEN); // 250 chunks
    var ROAD_HALF_W = 11.2; // 22.4m wide 4-lane divided expressway
    var BARRIER_INNER = 10.6;

    var rootGroup = new THREE.Group();
    rootGroup.name = "SheruChennai500KmHighway";
    if (scene) scene.add(rootGroup);

    // ==========================================================================
    // 1. CURATED 11-ZONE TAMIL NADU GEOGRAPHICAL WORLD (CHENNAI -> KANYAKUMARI)
    //    Zones A-K with distinct road classes, road widths, surfaces, scenery &
    //    4 physically connected mountain/forest branches (Ooty, Kodaikanal,
    //    Valparai & Courtallam)!
    // ==========================================================================
    // roadClass: "national_highway" | "state_highway" | "village_road" |
    //            "coastal_road" | "forest_road" | "town_street" |
    //            "river_bridge" | "sea_bridge" | "tunnel" | "mountain_ghat"
    var FEATURE_ZONES = [
      // ZONE A — CHENNAI METROPOLITAN REGION (6-lane urban expressway, CMRL viaduct, toll plaza)
      { startKm: 0.0,   endKm: 3.2,   type: "gateway",      roadClass: "national_highway", halfW: 13.4, speedLimit: 100, grip: 1.00, atmosphere: "urban",   region: "Zone A · Chennai Metro",        name: "Chennai Metro 6-Lane Expressway",     tamil: "சென்னை மெட்ரோ 6-வழி விரைவுச்சாலை", sub: "CMRL VIADUCT • TOLL PLAZA • FLYOVER" },

      // ZONE B — CHENGALPATTU / MAHABALIPURAM (Palar bridge, ECR coast, forest & state highway)
      { startKm: 3.2,   endKm: 7.2,   type: "river_bridge", roadClass: "river_bridge",     halfW: 11.2, speedLimit: 80,  grip: 0.96, atmosphere: "river",   region: "Zone B · Chengalpattu",         name: "Palar Grand River Bridge",            tamil: "பாலாறு மெகா பாலம்",               sub: "ELEVATED CABLE-STAYED RIVER BRIDGE", archStyle: "cable" },
      { startKm: 7.2,   endKm: 15.6,  type: "sea_coast",    roadClass: "coastal_road",     halfW: 8.2,  speedLimit: 70,  grip: 0.94, atmosphere: "coastal", region: "Zone B · Mahabalipuram ECR",    name: "ECR Mahabalipuram Coastal Road",      tamil: "கிழக்கு கடற்கரை • மாமல்லபுரம்",   sub: "BAY OF BENGAL • SHORE TEMPLE • BEACH" },
      { startKm: 15.6,  endKm: 21.4,  type: "forest",       roadClass: "forest_road",      halfW: 7.2,  speedLimit: 55,  grip: 0.90, atmosphere: "forest",  region: "Zone B · Vandalur Forest",      name: "Vandalur Reserve Forest Road",        tamil: "வண்டலூர் அடர் வனச்சாலை",          sub: "DENSE SHADED FOREST • WILDLIFE ZONE" },
      { startKm: 21.4,  endKm: 26.8,  type: "tunnel",       roadClass: "tunnel",           halfW: 10.6, speedLimit: 60,  grip: 0.94, atmosphere: "tunnel",  region: "Zone B · Eastern Ghats",        name: "Eastern Ghats Rock Tunnel #1",        tamil: "கிழக்கு தொடர்ச்சி மலை சுரங்கம்",  sub: "MOUNTAIN ROCK TUNNEL • HEADLIGHTS ON" },
      { startKm: 26.8,  endKm: 36.0,  type: "hills_bend",   roadClass: "state_highway",    halfW: 8.8,  speedLimit: 70,  grip: 0.96, atmosphere: "rural",   region: "Zone B · Chengalpattu SH-58",   name: "Chengalpattu–Tindivanam State Hwy",   tamil: "செங்கல்பட்டு மாநில நெடுஞ்சாலை",   sub: "2-LANE STATE HIGHWAY • BUS STOPS & SHOPS" },

      // ZONE C — VILLUPURAM / TINDIVANAM (Narrow rural village road, paddy/banana farms, Gingee Fort)
      { startKm: 36.0,  endKm: 52.0,  type: "village",      roadClass: "village_road",     halfW: 6.1,  speedLimit: 40,  grip: 0.88, atmosphere: "rural",   region: "Zone C · Villupuram Villages",  name: "Villupuram & Tindivanam Village Rd",  tamil: "விழுப்புரம் கிராமப்புற சாலை",      sub: "NARROW VILLAGE ROAD • PADDY • BANANA • TEA SHOPS" },
      { startKm: 52.0,  endKm: 58.0,  type: "river_bridge", roadClass: "river_bridge",     halfW: 10.8, speedLimit: 80,  grip: 0.96, atmosphere: "river",   region: "Zone C · Pennaiyar River",      name: "Pennaiyar Twin-Arch River Bridge",    tamil: "பெண்ணையாறு ஆற்றுப்பாலம்",          sub: "STEEL ARCH RIVER BRIDGE", archStyle: "arch" },
      { startKm: 58.0,  endKm: 78.0,  type: "sea_coast",    roadClass: "coastal_road",     halfW: 8.2,  speedLimit: 70,  grip: 0.94, atmosphere: "coastal", region: "Zone C · Pondicherry Coast",    name: "Pondicherry Promenade Coastal Rd",    tamil: "புதுச்சேரி கடற்கரை சாலை",         sub: "FISHING VILLAGES • LIGHTHOUSE • OCEAN BREEZE" },
      { startKm: 78.0,  endKm: 88.0,  type: "tunnel",       roadClass: "tunnel",           halfW: 10.6, speedLimit: 60,  grip: 0.94, atmosphere: "tunnel",  region: "Zone C · Gingee Granite Hills", name: "Gingee Granite Hill Tunnel #2",       tamil: "செஞ்சி கோட்டை மலை சுரங்கம்",      sub: "GINGEE FORT GRANITE PASS" },

      // ZONE E — SALEM / NAMAKKAL & YERCAUD / HOGENAKKAL FOOTHILLS
      { startKm: 88.0,  endKm: 114.0, type: "forest",       roadClass: "forest_road",      halfW: 7.4,  speedLimit: 55,  grip: 0.90, atmosphere: "hills",   region: "Zone E · Salem / Yercaud Pass", name: "Yercaud & Hogenakkal Forest Pass",    tamil: "சேலம் • ஏற்காடு • ஒகேனக்கல் பாதை", sub: "COFFEE FOOTHILLS • WATERFALLS & CANYON" },
      { startKm: 114.0, endKm: 140.0, type: "highway",      roadClass: "national_highway", halfW: 11.4, speedLimit: 100, grip: 1.00, atmosphere: "plains",  region: "Zone E · Salem–Namakkal NH-44", name: "Salem–Namakkal NH-44 Expressway",     tamil: "சேலம்–நாமக்கல் தேசிய நெடுஞ்சாலை", sub: "4-LANE DIVIDED NH-44 • FUEL & REST AREAS" },

      // ZONE D — TRICHY / THANJAVUR CAUVERY DELTA (Kollidam Bridge, Delta Village Road, Cauvery Bridge)
      { startKm: 140.0, endKm: 148.0, type: "river_bridge", roadClass: "river_bridge",     halfW: 11.0, speedLimit: 80,  grip: 0.96, atmosphere: "river",   region: "Zone D · Kollidam River",       name: "Kollidam Mega River Bridge",          tamil: "கொள்ளிடம் மெகா பாலம்",             sub: "CABLE-STAYED DELTA BRIDGE", archStyle: "cable" },
      { startKm: 148.0, endKm: 174.0, type: "village",      roadClass: "village_road",     halfW: 6.2,  speedLimit: 40,  grip: 0.88, atmosphere: "delta",   region: "Zone D · Thanjavur Delta",      name: "Thanjavur Cauvery Delta Village Rd",  tamil: "தஞ்சாவூர் காவிரி டெல்டா சாலை",    sub: "PADDY FIELDS • BANANA GROVES • BIG TEMPLE" },
      { startKm: 174.0, endKm: 186.0, type: "river_bridge", roadClass: "river_bridge",     halfW: 11.0, speedLimit: 80,  grip: 0.96, atmosphere: "river",   region: "Zone D · Trichy Cauvery",       name: "Trichy Cauvery & Kallanai Bridge",    tamil: "திருச்சி காவிரி • கல்லணை பாலம்",  sub: "ROCKFORT HILL & GRAND ANICUT", archStyle: "arch" },

      // ZONE F — COIMBATORE / POLLACHI (NH-544 Bypass -> Ooty Branch @ KM 192; Pollachi Village -> Valparai Branch @ KM 222)
      { startKm: 186.0, endKm: 206.0, type: "highway",      roadClass: "national_highway", halfW: 11.6, speedLimit: 100, grip: 1.00, atmosphere: "urban",   region: "Zone F · Coimbatore NH-544",    name: "Coimbatore Bypass & Nilgiris Jct",    tamil: "கோயம்புத்தூர் • நீலகிரி சந்திப்பு", sub: "EXIT KM 192 ↖ OOTY & COONOOR HAIRPINS" },
      { startKm: 206.0, endKm: 228.0, type: "village",      roadClass: "village_road",     halfW: 6.4,  speedLimit: 45,  grip: 0.90, atmosphere: "rural",   region: "Zone F · Pollachi Coconut Belt", name: "Pollachi Coconut Grove Village Rd",   tamil: "பொள்ளாச்சி தென்னந்தோப்பு சாலை",   sub: "EXIT KM 222 ↘ ALIYAR DAM & VALPARAI GHATS" },
      { startKm: 228.0, endKm: 236.0, type: "forest",       roadClass: "forest_road",      halfW: 7.4,  speedLimit: 55,  grip: 0.90, atmosphere: "forest",  region: "Zone I · Sirumalai Foothills",  name: "Sirumalai Rainforest Ghat Road",      tamil: "சிறுமலை அடர் வனப்பகுதி",           sub: "MISTY FOREST CURVES & WATERFALLS" },

      // ZONE I — MADURAI / DINDIGUL (Dindigul SH -> Kodaikanal Branch @ KM 250; Dense Madurai Market Town Streets!)
      { startKm: 236.0, endKm: 256.0, type: "hills_bend",   roadClass: "state_highway",    halfW: 8.8,  speedLimit: 70,  grip: 0.96, atmosphere: "hills",   region: "Zone I · Dindigul–Batlagundu",  name: "Dindigul–Batlagundu Palani Jct",      tamil: "திண்டுக்கல் • கொடைக்கானல் சந்திப்பு", sub: "EXIT KM 250 ↖ KODAIKANAL PALANI HILLS" },
      { startKm: 256.0, endKm: 264.0, type: "tunnel",       roadClass: "tunnel",           halfW: 10.6, speedLimit: 60,  grip: 0.94, atmosphere: "tunnel",  region: "Zone I · Palani Foothills",     name: "Palani Foothills Rock Tunnel #4",     tamil: "பழனி அடிவார பாறை சுரங்கம்",        sub: "GRANITE HIGHWAY TUNNEL" },
      { startKm: 264.0, endKm: 284.0, type: "town_street",  roadClass: "town_street",      halfW: 9.6,  speedLimit: 50,  grip: 0.95, atmosphere: "urban",   region: "Zone I · Madurai Temple Town",  name: "Madurai Market Streets & Sheru HQ",   tamil: "மதுரை நகர வீதிகள் • மீனாட்சி கோவில்", sub: "TEMPLE MARKET SHOPS • BUS STOPS • SHERU HQ" },
      { startKm: 284.0, endKm: 292.0, type: "river_bridge", roadClass: "river_bridge",     halfW: 11.0, speedLimit: 80,  grip: 0.96, atmosphere: "river",   region: "Zone I · Vaigai River",         name: "Vaigai Express River Bridge",         tamil: "வைகை ஆற்றுப்பாலம்",               sub: "ELEVATED CABLE-STAYED BRIDGE", archStyle: "cable" },
      { startKm: 292.0, endKm: 318.0, type: "highway",      roadClass: "national_highway", halfW: 11.4, speedLimit: 100, grip: 1.00, atmosphere: "plains",  region: "Zone I · Madurai South NH-44",  name: "Madurai–South NH-44 Express Corridor", tamil: "மதுரை தெற்கு தேசிய நெடுஞ்சாலை",   sub: "4-LANE HIGH-SPEED EXPRESSWAY" },

      // PAMBAN & RAMESWARAM COASTAL SPUR (318 -> 372 KM)
      { startKm: 318.0, endKm: 325.0, type: "sea_coast",    roadClass: "coastal_road",     halfW: 8.2,  speedLimit: 70,  grip: 0.94, atmosphere: "coastal", region: "Ramanathapuram Coast",          name: "Ramanathapuram Coastal Road",         tamil: "ராமநாதபுரம் கடற்கரை சாலை",        sub: "TURQUOISE SEA & PALM SHORE" },
      { startKm: 325.0, endKm: 342.0, type: "sea_bridge",   roadClass: "sea_bridge",       halfW: 11.0, speedLimit: 75,  grip: 0.95, atmosphere: "coastal", region: "Pamban Strait",                 name: "Pamban Open-Sea Bridge",              tamil: "பாம்பன் கடல் பாலம்",               sub: "OCEAN ON BOTH SIDES • SEA BRIDGE", archStyle: "cable" },
      { startKm: 342.0, endKm: 372.0, type: "sea_coast",    roadClass: "coastal_road",     halfW: 8.0,  speedLimit: 70,  grip: 0.94, atmosphere: "coastal", region: "Rameswaram & Dhanushkodi",      name: "Rameswaram & Dhanushkodi Coast",      tamil: "ராமேஸ்வரம் • தனுஷ்கோடி கடற்கரை",  sub: "TEMPLE ISLAND • SANDBAR COASTAL ROAD" },

      // ZONE J — TIRUNELVELI / COURTALLAM (SH-39 -> Courtallam Branch @ KM 396; Tirunelveli Town Streets & Windmill Pass)
      { startKm: 372.0, endKm: 405.0, type: "hills_bend",   roadClass: "state_highway",    halfW: 8.6,  speedLimit: 70,  grip: 0.95, atmosphere: "forest",  region: "Zone J · Tenkasi–Tirunelveli",  name: "Tirunelveli–Tenkasi State Highway",   tamil: "திருநெல்வேலி–தென்காசி சாலை",        sub: "EXIT KM 396 ↖ COURTALLAM WATERFALLS" },
      { startKm: 405.0, endKm: 414.0, type: "tunnel",       roadClass: "tunnel",           halfW: 10.6, speedLimit: 60,  grip: 0.94, atmosphere: "tunnel",  region: "Zone J · Western Ghats",        name: "Western Ghats Grand Tunnel #5",       tamil: "மேற்கு தொடர்ச்சி மலை சுரங்கம்",   sub: "DEEP GRANITE MOUNTAIN TUNNEL" },
      { startKm: 414.0, endKm: 425.0, type: "town_street",  roadClass: "town_street",      halfW: 9.4,  speedLimit: 50,  grip: 0.95, atmosphere: "urban",   region: "Zone J · Tirunelveli Town",     name: "Tirunelveli Halwa & Market Streets",  tamil: "திருநெல்வேலி நகர கடைவீதி",          sub: "HALWA SHOPS • MARKET STREETS • BUS STAND" },
      { startKm: 425.0, endKm: 433.0, type: "river_bridge", roadClass: "river_bridge",     halfW: 11.0, speedLimit: 80,  grip: 0.96, atmosphere: "river",   region: "Zone J · Tamiraparani River",   name: "Tamiraparani Twin-Arch Bridge",       tamil: "தாமிரபரணி மகா பாலம்",             sub: "HIGH RIVER BRIDGE OVER TAMIRAPARANI", archStyle: "arch" },
      { startKm: 433.0, endKm: 442.0, type: "highway",      roadClass: "national_highway", halfW: 11.4, speedLimit: 100, grip: 1.00, atmosphere: "plains",  region: "Zone J · Aralvaimozhi Wind Pass", name: "Tirunelveli–Nagercoil Windmill NH-44", tamil: "ஆரல்வாய்மொழி காற்றாலை நெடுஞ்சாலை", sub: "WIND TURBINE VALLEY • NH-44" },

      // ZONE K — KANYAKUMARI (Nagercoil narrow coconut village road -> cliff coastal road -> Cape Comorin town!)
      { startKm: 442.0, endKm: 458.0, type: "village",      roadClass: "village_road",     halfW: 6.2,  speedLimit: 40,  grip: 0.88, atmosphere: "rural",   region: "Zone K · Nagercoil Villages",   name: "Nagercoil Coconut Valley Village Rd", tamil: "நாகர்கோவில் தென்னந்தோப்பு சாலை",   sub: "NARROW VILLAGE ROAD • BANANA • COCONUT PALMS" },
      { startKm: 458.0, endKm: 466.0, type: "tunnel",       roadClass: "tunnel",           halfW: 10.6, speedLimit: 60,  grip: 0.94, atmosphere: "tunnel",  region: "Zone K · Aralvaimozhi Pass",    name: "Aralvaimozhi Pass Tunnel #6",         tamil: "ஆரல்வாய்மொழி மலை சுரங்கம்",        sub: "GATEWAY TUNNEL TO CAPE COMORIN" },
      { startKm: 466.0, endKm: 492.0, type: "sea_coast",    roadClass: "coastal_road",     halfW: 8.2,  speedLimit: 65,  grip: 0.94, atmosphere: "coastal", region: "Zone K · Kanyakumari Coast",    name: "Kanyakumari Ocean Cliff Coastal Rd",  tamil: "கன்னியாகுமரி கடற்கரை சாலை",        sub: "INDIAN OCEAN CLIFFS • SUNRISE VIEWPOINTS" },
      { startKm: 492.0, endKm: 500.0, type: "finish",       roadClass: "town_street",      halfW: 9.8,  speedLimit: 45,  grip: 0.95, atmosphere: "coastal", region: "Zone K · Kanyakumari Cape",     name: "Kanyakumari Town & Cape Comorin",     tamil: "கன்னியாகுமரி முனை • திருவள்ளுவர் சிலை", sub: "VIVEKANANDA ROCK • SUNSET VIEWPOINT • KM 500" }
    ];

    // Iconic Tamil Nadu Discoverable Landmarks across Main Corridor (plus Branch Landmarks appended on init!)
    var DISCOVERY_SPOTS = [
      { id: "chennai_gateway",  km: 1.0,   radiusKm: 1.8, name: "Chennai Metro 6-Lane Expressway",       tamil: "சென்னை மெட்ரோ விரைவுச்சாலை",       region: "Zone A · Chennai Metro" },
      { id: "palar_bridge",     km: 4.8,   radiusKm: 2.0, name: "Palar Grand Cable-Stayed Bridge",       tamil: "பாலாறு மெகா பாலம்",               region: "Zone B · Chengalpattu" },
      { id: "mahabalipuram",    km: 9.0,   radiusKm: 2.5, name: "Mahabalipuram Shore Temple & ECR",      tamil: "மாமல்லபுரம் கடற்கரை கோவில்",      region: "Zone B · Mahabalipuram ECR" },
      { id: "vandalur_forest",  km: 17.5,  radiusKm: 2.4, name: "Vandalur Reserve Forest Road",          tamil: "வண்டலூர் அடர்ந்த வனம்",            region: "Zone B · Vandalur Forest" },
      { id: "ghat_tunnel",      km: 23.5,  radiusKm: 2.4, name: "Eastern Ghats Rock Tunnel",             tamil: "கிழக்கு தொடர்ச்சி மலை சுரங்கம்",  region: "Zone B · Eastern Ghats" },
      { id: "villupuram_vil",   km: 44.0,  radiusKm: 3.5, name: "Villupuram Rural Paddy & Village Rd",   tamil: "விழுப்புரம் கிராமப்புற சாலை",      region: "Zone C · Villupuram" },
      { id: "pondicherry",      km: 68.0,  radiusKm: 3.5, name: "Pondicherry Promenade Coastal Drive",   tamil: "புதுச்சேரி கடற்கரை சாலை",         region: "Zone C · Pondicherry Coast" },
      { id: "gingee_fort",      km: 84.5,  radiusKm: 3.0, name: "Gingee Granite Hill Fort",              tamil: "செஞ்சி கோட்டை",                   region: "Zone C · Villupuram" },
      { id: "yercaud_hills",    km: 100.5, radiusKm: 3.2, name: "Yercaud Shevaroy Coffee Foothills",     tamil: "ஏற்காடு சேர்வராயன் அடிவாரம்",      region: "Zone E · Salem" },
      { id: "hogenakkal_falls", km: 108.5, radiusKm: 3.2, name: "Hogenakkal Waterfalls & Coracle Gorge", tamil: "ஒகேனக்கல் அருவி & பரிசல்",        region: "Zone E · Salem / Dharmapuri" },
      { id: "thanjavur_temple", km: 164.5, radiusKm: 3.2, name: "Thanjavur Brihadeeswarar Big Temple",   tamil: "தஞ்சை பெரிய கோவில்",              region: "Zone D · Cauvery Delta" },
      { id: "trichy_kallanai",  km: 180.5, radiusKm: 3.2, name: "Trichy Rockfort & Kallanai Dam",        tamil: "திருச்சி மலைக்கோட்டை & கல்லணை",   region: "Zone D · Trichy" },
      { id: "coimbatore_jct",   km: 192.0, radiusKm: 3.0, name: "Coimbatore–Ooty Nilgiris Junction",     tamil: "கோவை • ஊட்டி மலை சந்திப்பு",       region: "Zone F · Coimbatore" },
      { id: "pollachi_coconut", km: 222.0, radiusKm: 3.0, name: "Pollachi Coconut Groves & Valparai Jct", tamil: "பொள்ளாச்சி தென்னந்தோப்பு",        region: "Zone F · Pollachi" },
      { id: "sirumalai_falls",  km: 232.5, radiusKm: 3.0, name: "Sirumalai Ghat Waterfalls",             tamil: "சிறுமலை அருவி & வனப்பாதை",        region: "Zone I · Dindigul Hills" },
      { id: "dindigul_jct",     km: 250.0, radiusKm: 3.0, name: "Batlagundu–Kodaikanal Ghat Junction",   tamil: "வத்தலகுண்டு • கொடைக்கானல் சந்திப்பு", region: "Zone I · Dindigul" },
      { id: "sheru_hq",         km: 268.5, radiusKm: 3.2, name: "Sheru Bhai Central Tamil Nadu HQ",      tamil: "ஷேரு பாய் மத்திய தலைமையகம்",      region: "Zone I · Madurai" },
      { id: "madurai_meenakshi", km: 276.5, radiusKm: 3.2, name: "Madurai Meenakshi Temple & Market",    tamil: "மதுரை மீனாட்சி அம்மன் கோவில்",    region: "Zone I · Madurai Town" },
      { id: "pamban_bridge",    km: 332.0, radiusKm: 4.0, name: "Pamban Open-Sea Causeway Bridge",       tamil: "பாம்பன் கடல் பாலம்",               region: "Pamban Strait" },
      { id: "rameswaram_coast", km: 348.5, radiusKm: 3.5, name: "Rameswaram Temple & Dhanushkodi Pier",  tamil: "ராமேஸ்வரம் • தனுஷ்கோடி",          region: "Rameswaram Island" },
      { id: "tirunelveli_town", km: 419.0, radiusKm: 3.2, name: "Tirunelveli Halwa Market & Bridge",     tamil: "திருநெல்வேலி நகர கடைவீதி",          region: "Zone J · Tirunelveli" },
      { id: "kanyakumari",      km: 496.5, radiusKm: 3.5, name: "Kanyakumari Vivekananda Rock & Statue", tamil: "கன்னியாகுமரி திருவள்ளுவர் சிலை",  region: "Zone K · Cape Comorin" }
    ];

    var VILLAGE_NAMES = [
      { en: "Maraimalai Nagar", ta: "மறைமலை நகர்" },
      { en: "Mamallapuram Village", ta: "மாமல்லபுரம் கிராமம்" },
      { en: "Kalpakkam Coast", ta: "கல்பாக்கம்" },
      { en: "Tindivanam Paddy Village", ta: "திண்டிவனம் கிராமம்" },
      { en: "Villupuram Rural", ta: "விழுப்புரம்" },
      { en: "Cuddalore Palm Village", ta: "கடலூர்" },
      { en: "Chidambaram Delta", ta: "சிதம்பரம்" },
      { en: "Kumbakonam Temple Town", ta: "கும்பகோணம்" },
      { en: "Papanasam Cauvery", ta: "பாபநாசம்" },
      { en: "Lalgudi Green Fields", ta: "லால்குடி" },
      { en: "Namakkal Foothills", ta: "நாமக்கல்" },
      { en: "Pollachi Coconut Grove", ta: "பொள்ளாச்சி" },
      { en: "Kinathukadavu Village", ta: "கிணத்துக்கடவு" },
      { en: "Batlagundu Foothills", ta: "வத்தலகுண்டு" },
      { en: "Melur Banana Village", ta: "மேலூர்" },
      { en: "Paramakudi Junction", ta: "பரமக்குடி" },
      { en: "Ramanathapuram Coast", ta: "ராமநாதபுரம்" },
      { en: "Kovilpatti Plains", ta: "கோவில்பட்டி" },
      { en: "Tenkasi Green Valley", ta: "தென்காசி" },
      { en: "Ambasamudram Hills", ta: "அம்பாசமுத்திரம்" },
      { en: "Nanguneri Village", ta: "நாங்குநேரி" },
      { en: "Valliyur Town", ta: "வள்ளியூர்" },
      { en: "Nagercoil Coconut Valley", ta: "நாகர்கோவில்" }
    ];

    function getZoneAtKm(km) {
      var k = Math.max(0, Math.min(TOTAL_KM, km));
      for (var i = 0; i < FEATURE_ZONES.length; i++) {
        var z = FEATURE_ZONES[i];
        if (k >= z.startKm && k <= z.endKm) return z;
      }
      return FEATURE_ZONES[FEATURE_ZONES.length - 1];
    }

    function smoothstep(edge0, edge1, x) {
      var t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)));
      return t * t * (3 - 2 * t);
    }

    // Smoothly interpolate regional road half-width across zone boundaries over an 85m taper!
    function getHalfWidthAt(s) {
      var sc = Math.max(0, Math.min(TOTAL_S, s));
      var km = sc / METERS_PER_KM;
      var zIdx = FEATURE_ZONES.length - 1;
      for (var i = 0; i < FEATURE_ZONES.length; i++) {
        if (km >= FEATURE_ZONES[i].startKm && km <= FEATURE_ZONES[i].endKm) {
          zIdx = i;
          break;
        }
      }
      var z = FEATURE_ZONES[zIdx];
      var baseW = z.halfW || ROAD_HALF_W;
      var blendDist = 42.0; // 42m each side of boundary = 84m smooth width transition
      var dStart = sc - z.startKm * METERS_PER_KM;
      var dEnd = z.endKm * METERS_PER_KM - sc;
      if (zIdx > 0 && dStart < blendDist) {
        var prevW = FEATURE_ZONES[zIdx - 1].halfW || ROAD_HALF_W;
        var midW = (prevW + baseW) * 0.5;
        return midW + (baseW - midW) * smoothstep(0, blendDist, dStart);
      }
      if (zIdx < FEATURE_ZONES.length - 1 && dEnd < blendDist) {
        var nextW = FEATURE_ZONES[zIdx + 1].halfW || ROAD_HALF_W;
        var midW2 = (nextW + baseW) * 0.5;
        return midW2 + (baseW - midW2) * smoothstep(0, blendDist, dEnd);
      }
      return baseW;
    }

    function isDividedRoadClass(roadClass) {
      return roadClass === "national_highway" || roadClass === "river_bridge" || roadClass === "sea_bridge" || roadClass === "tunnel";
    }

    // ==========================================================================
    // 2. ANALYTICAL C²-CONTINUOUS 500 KM CURVED SPLINE & ELEVATION PROFILE
    //    s in [0, 50000] maps smoothly to (x, y, z) with real sweeping bends,
    //    elevated river/sea bridges, and gentle mountain tunnel climbs!
    // ==========================================================================
    function sampleCenterZ(s) {
      if (s <= 0) return START_Z;
      // Smooth startup ramp over first 180m so z(0)=START_Z and z'(0)=0 (seamless join with NH-44!)
      var ramp = smoothstep(0, 180, s);
      // Multi-frequency sweeping real-world highway bends:
      var bend =
        Math.sin(s * 0.00165) * 165 +
        Math.sin(s * 0.0054 + 0.45) * 68 +
        Math.sin(s * 0.0128 - 0.35) * 24;

      // Real tighter mountain ghat S-bend / hairpin switchbacks inside Ooty, Kodaikanal, Yercaud & Valparai hill stations!
      var km = s / METERS_PER_KM;
      var zInfo = getZoneAtKm(km);
      var ghatSwitch = 0;
      if (zInfo.type === "hill_station") {
        var gs0 = zInfo.startKm * METERS_PER_KM;
        var gs1 = zInfo.endKm * METERS_PER_KM;
        var gEnv = smoothstep(0, 160, s - gs0) * smoothstep(0, 160, gs1 - s);
        var amp = zInfo.hillStyle === "valparai" ? 28 : (zInfo.hillStyle === "ooty" ? 24 : 21);
        ghatSwitch = (Math.sin(s * 0.031) * amp + Math.cos(s * 0.019 + 0.9) * (amp * 0.58)) * gEnv;
      } else if (zInfo.type === "gateway") {
        // Chennai Gateway Expressway stays sleek, wide & fast with gentle urban sweeps
        bend *= 0.42;
      }
      return START_Z + (bend + ghatSwitch) * ramp;
    }

    function sampleCenterY(s) {
      if (s <= 0) return 0.22;
      var km = s / METERS_PER_KM;
      var base = 0.22 + 0.16 * smoothstep(0, 36, s);
      var zone = getZoneAtKm(km);
      var localStart = zone.startKm * METERS_PER_KM;
      var localEnd = zone.endKm * METERS_PER_KM;
      var span = Math.max(1, localEnd - localStart);
      var dIn = s - localStart;
      var dOut = localEnd - s;

      // Gentle natural rolling terrain undulation outside flat start
      var rollMask = smoothstep(0, 220, s);
      var roll = (Math.sin(s * 0.0042) * 1.15 + Math.cos(s * 0.0095) * 0.55) * rollMask;

      if (zone.type === "river_bridge") {
        // Smooth 95m climb to +10.2m over wide flowing river!
        var rampLen = Math.min(105, span * 0.32);
        var up = smoothstep(0, rampLen, dIn);
        var dn = smoothstep(0, rampLen, dOut);
        var bridgeEnv = up * dn;
        return base + 10.2 * bridgeEnv + roll * (1 - bridgeEnv);
      }
      if (zone.type === "sea_bridge") {
        // Soaring Pamban Open-Sea Causeway Bridge (+8.8m above glistening ocean!)
        var sRamp = Math.min(130, span * 0.16);
        var sEnv = smoothstep(0, sRamp, dIn) * smoothstep(0, sRamp, dOut);
        // Central ship-clearance arch hump in the middle of the sea bridge
        var midT = (s - localStart) / span;
        var midArch = Math.sin(midT * Math.PI) * 3.8;
        return base + (7.4 + midArch) * sEnv + roll * (1 - sEnv);
      }
      if (zone.type === "tunnel") {
        // Gentle climb up into mountain foothill (+3.8m) then level through the rock tunnel!
        var tRamp = Math.min(100, span * 0.25);
        var tEnv = smoothstep(0, tRamp, dIn) * smoothstep(0, tRamp, dOut);
        return base + 3.6 * tEnv + roll * (1 - tEnv * 0.7);
      }
      if (zone.type === "sea_coast" || zone.type === "finish") {
        // Elevated coastal cliff promenade (+2.4m above sea level so sea & beach sit clearly below!)
        var cRamp = Math.min(110, span * 0.25);
        var cEnv = smoothstep(0, cRamp, dIn) * smoothstep(0, cRamp, dOut);
        return base + 2.25 * cEnv + Math.sin(s * 0.006) * 0.65 * cEnv + roll * (1 - cEnv);
      }
      if (zone.type === "hill_station") {
        // Dramatic, silky-smooth C² mountain ghat climb into Ooty, Kodaikanal, Yercaud & Valparai high ranges (+14m..+22m panoramic ridges!)
        var hsRamp = Math.min(180, span * 0.22);
        var hsEnv = smoothstep(0, hsRamp, dIn) * smoothstep(0, hsRamp, dOut);
        var hsClimb = 13.8 + Math.sin(s * 0.0046) * 4.6 + Math.cos(s * 0.0112) * 2.1;
        return base + hsClimb * hsEnv + roll * (1 - hsEnv * 0.6);
      }
      if (zone.type === "forest" || zone.type === "hills_bend") {
        var hRamp = Math.min(120, span * 0.25);
        var hEnv = smoothstep(0, hRamp, dIn) * smoothstep(0, hRamp, dOut);
        return base + (4.2 + Math.sin(s * 0.0085) * 3.1) * hEnv + roll * (1 - hEnv * 0.5);
      }
      return Math.max(base, base + roll * 0.5);
    }

    function sampleRoad(s) {
      var sc = Math.max(0, Math.min(TOTAL_S, s));
      var eps = 2.0;
      var x = START_X + sc;
      var z = sampleCenterZ(sc);
      var y = sampleCenterY(sc);
      var zPrev = sampleCenterZ(Math.max(0, sc - eps));
      var zNext = sampleCenterZ(Math.min(TOTAL_S, sc + eps));
      var yPrev = sampleCenterY(Math.max(0, sc - eps));
      var yNext = sampleCenterY(Math.min(TOTAL_S, sc + eps));
      var spanX = Math.min(TOTAL_S, sc + eps) - Math.max(0, sc - eps);
      var dzdx = (zNext - zPrev) / (spanX || 1);
      var dydx = (yNext - yPrev) / (spanX || 1);
      var lenXZ = Math.hypot(1, dzdx) || 1;
      var tx = 1 / lenXZ; // unit tangent X
      var tz = dzdx / lenXZ; // unit tangent Z
      // Right-hand perpendicular (South side when heading +X)
      var rx = -tz;
      var rz = tx;
      // Second derivative approximation for curvature (used for chevron signs & subtle visual feel)
      var z2 = (zNext - 2 * z + zPrev) / (eps * eps);
      var km = sc / METERS_PER_KM;
      var zone = getZoneAtKm(km);
      // Three.js player heading rotY where forward = (sin(rotY), cos(rotY))
      var rotY = Math.atan2(tx, tz);

      // Inside tunnel barrel bounds (middle 68% of tunnel zone is enclosed mountain rock tunnel)
      var inTunnelBarrel = false;
      var tunnelProgress = 0;
      if (zone.type === "tunnel") {
        var tSpan = Math.max(1, (zone.endKm - zone.startKm) * METERS_PER_KM);
        var tLoc = (sc - zone.startKm * METERS_PER_KM) / tSpan;
        if (tLoc >= 0.16 && tLoc <= 0.84) {
          inTunnelBarrel = true;
          tunnelProgress = (tLoc - 0.16) / 0.68;
        }
      }

      // On elevated river span bounds (middle 66% of river bridge is over water)
      var overRiverWater = false;
      if (zone.type === "river_bridge") {
        var rSpan = Math.max(1, (zone.endKm - zone.startKm) * METERS_PER_KM);
        var rLoc = (sc - zone.startKm * METERS_PER_KM) / rSpan;
        if (rLoc >= 0.18 && rLoc <= 0.82) overRiverWater = true;
      }

      var halfW = getHalfWidthAt(sc);
      var rClass = zone.roadClass || "national_highway";
      return {
        s: sc,
        km: km,
        x: x,
        y: y,
        z: z,
        tx: tx,
        tz: tz,
        rx: rx,
        rz: rz,
        slopeY: dydx / lenXZ,
        curvature: z2,
        rotY: rotY,
        halfW: halfW,
        roadClass: rClass,
        speedLimit: zone.speedLimit || 80,
        grip: zone.grip || 0.96,
        atmosphere: zone.atmosphere || "plains",
        isBranch: false,
        branchId: null,
        zone: zone,
        inTunnelBarrel: inTunnelBarrel,
        tunnelProgress: tunnelProgress,
        overRiverWater: overRiverWater
      };
    }

    var branchSystem = null;

    // Fast O(1) lookup from world (wx, wz, optional hintY) across Main Corridor AND all 4 Connected Branches!
    function queryRoadAtWorld(wx, wz, hintY) {
      var mainRes = null;
      if (wx >= START_X - 40 && wx <= START_X + TOTAL_S + 80) {
        var sEst = Math.max(0, Math.min(TOTAL_S, wx - START_X));
        var f0 = sampleRoad(sEst);
        var dx = wx - f0.x;
        var dz = wz - f0.z;
        var along = dx * f0.tx + dz * f0.tz;
        var sRef = Math.max(0, Math.min(TOTAL_S, sEst + along * f0.tx));
        var f = sampleRoad(sRef);
        var rdx = wx - f.x;
        var rdz = wz - f.z;
        var lateral = rdx * f.rx + rdz * f.rz;
        mainRes = {
          frame: f,
          s: sRef,
          lateral: lateral,
          absLateral: Math.abs(lateral),
          isBranch: false,
          branchId: null
        };
      }

      if (branchSystem) {
        var brRes = branchSystem.queryAtWorld(wx, wz, hintY);
        if (brRes) {
          if (!mainRes) return brRes;
          // Once the vehicle leaves the main highway width (beyond junction bell-mouth) or is clearly elevated on a branch, prefer branch!
          var mainHalf = mainRes.frame.halfW || ROAD_HALF_W;
          var onBranchClearly = brRes.s > 14 && (mainRes.absLateral > mainHalf - 0.5 || brRes.absLateral < mainRes.absLateral - 1.5);
          if (onBranchClearly || mainRes.absLateral > mainHalf + 6) {
            return brRes;
          }
        }
      }
      return mainRes;
    }

    // ==========================================================================
    // 3. PROCEDURAL PBR TEXTURES & SHARED MATERIALS (ZERO EXTERNAL 404s!)
    // ==========================================================================
    var sharedTextures = [];
    var signTexCache = new Map();

    function makeAsphaltRoadTexture(style) {
      var mode = style || "madurai_nh44";
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      var ctx = c.getContext("2d");

      // Regional real-world Tamil Nadu road asphalt tones
      var baseFill = mode === "ooty_ghat" ? "#1e2329"
        : (mode === "kodai_ghat" ? "#2b333d"
          : (mode === "chennai_exp" ? "#1b212b"
            : (mode === "ecr_coast" ? "#333942" : "#282e36")));
      ctx.fillStyle = baseFill;
      ctx.fillRect(0, 0, 1024, 512);

      // Fine granite aggregate mineral grain (coarser on hill ghats, sleeker on Chennai expressway)
      var grainCount = mode === "chennai_exp" ? 9000 : 13000;
      for (var i = 0; i < grainCount; i++) {
        var gx = (i * 173 + (i % 19) * 7) % 1024;
        var gy = (i * 251 + (i % 13) * 11) % 512;
        var vBase = mode === "ecr_coast" ? 44 : (mode === "kodai_ghat" ? 38 : 26);
        var v = vBase + ((i * 37) % 28);
        ctx.fillStyle = "rgb(" + v + "," + (v + 3) + "," + (v + 7) + ")";
        ctx.fillRect(gx, gy, 2, 2);
      }

      if (mode === "ooty_ghat" || mode === "kodai_ghat") {
        // AUTHENTIC 2-LANE UNDIVIDED MOUNTAIN GHAT ROAD (Ooty Nilgiris / Kodaikanal Palani Hills!)
        // Mossy red-laterite / pine-needle outer hill shoulders
        ctx.fillStyle = mode === "kodai_ghat" ? "#3b473a" : "#5a3b2a";
        ctx.fillRect(0, 0, 118, 512);
        ctx.fillRect(906, 0, 118, 512);
        // Inner wet stone drainage gutter edge
        ctx.fillStyle = mode === "kodai_ghat" ? "#475569" : "#4b3629";
        ctx.fillRect(118, 0, 26, 512);
        ctx.fillRect(880, 0, 26, 512);

        // Tire tracks for 2-lane undivided hill traffic (left lane & right lane)
        [270, 385, 639, 754].forEach(function (tx) {
          var g = ctx.createLinearGradient(tx - 32, 0, tx + 32, 0);
          g.addColorStop(0, "rgba(6,10,14,0)");
          g.addColorStop(0.5, "rgba(6,10,14,0.34)");
          g.addColorStop(1, "rgba(6,10,14,0)");
          ctx.fillStyle = g;
          ctx.fillRect(tx - 32, 0, 64, 512);
        });

        // High-visibility fog edge lines (amber-white on misty Kodaikanal, crisp white on Ooty!)
        ctx.fillStyle = mode === "kodai_ghat" ? "#fde047" : "#f8fafc";
        ctx.fillRect(146, 0, 14, 512);
        ctx.fillRect(864, 0, 14, 512);

        // Iconic DOUBLE SOLID YELLOW NO-OVERTAKING GHAT CENTER LINE (NO concrete median!)
        ctx.fillStyle = "#facc15";
        ctx.fillRect(496, 0, 11, 512);
        ctx.fillRect(517, 0, 11, 512);

        // Bright amber/white mountain fog cat's-eye reflector studs
        for (var syG = 32; syG < 512; syG += 96) {
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(508, syG, 8, 10);
          ctx.fillStyle = mode === "kodai_ghat" ? "#fb923c" : "#ffffff";
          ctx.fillRect(148, syG + 24, 10, 10);
          ctx.fillRect(866, syG + 24, 10, 10);
        }
      } else if (mode === "ecr_coast") {
        // SCENIC 2-LANE COASTAL ECR HIGHWAY (Bay of Bengal / Rameswaram / Kanyakumari!)
        // Drifting golden beach sand shoulders on sea edge
        ctx.fillStyle = "#c8ab74";
        ctx.fillRect(0, 0, 96, 512);
        ctx.fillRect(928, 0, 96, 512);
        // Sun-faded edge lines
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(104, 0, 13, 512);
        ctx.fillRect(907, 0, 13, 512);
        // Wheel wear tracks
        [265, 375, 649, 759].forEach(function (tx) {
          var g = ctx.createLinearGradient(tx - 28, 0, tx + 28, 0);
          g.addColorStop(0, "rgba(10,14,20,0)");
          g.addColorStop(0.5, "rgba(10,14,20,0.24)");
          g.addColorStop(1, "rgba(10,14,20,0)");
          ctx.fillStyle = g;
          ctx.fillRect(tx - 28, 0, 56, 512);
        });
        // Crisp single dashed white coastal highway center line (open ocean view, no concrete median!)
        ctx.fillStyle = "#ffffff";
        for (var cy = 16; cy < 512; cy += 128) {
          ctx.fillRect(505, cy, 14, 72);
        }
        // Coastal aqua/white reflective road studs
        for (var syC = 54; syC < 512; syC += 128) {
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(106, syC, 9, 9);
          ctx.fillRect(909, syC, 9, 9);
        }
      } else if (mode === "chennai_exp") {
        // MODERN 6-LANE CHENNAI URBAN EXPRESSWAY (GST / OMR / Expressway Gateway!)
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, 0, 44, 512);
        ctx.fillRect(980, 0, 44, 512);
        // Continuous bright thermoplastic white edge lines
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(46, 0, 12, 512);
        ctx.fillRect(966, 0, 12, 512);
        // Central expressway median apron + crisp double yellow guide lines
        ctx.fillStyle = "#475569";
        ctx.fillRect(474, 0, 76, 512);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(462, 0, 11, 512);
        ctx.fillRect(551, 0, 11, 512);
        // 3 lanes Eastbound + 3 lanes Westbound crisp dashed white dividers
        ctx.fillStyle = "#f8fafc";
        for (var y6 = 16; y6 < 512; y6 += 128) {
          ctx.fillRect(184, y6, 10, 68);
          ctx.fillRect(324, y6, 10, 68);
          ctx.fillRect(690, y6, 10, 68);
          ctx.fillRect(830, y6, 10, 68);
        }
        // Painted white forward highway lane arrows in expressway lanes
        ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
        [254, 760].forEach(function (ax) {
          ctx.fillRect(ax - 5, 220, 10, 72);
          ctx.beginPath();
          ctx.moveTo(ax - 18, 232);
          ctx.lineTo(ax + 18, 232);
          ctx.lineTo(ax, 198);
          ctx.closePath();
          ctx.fill();
        });
        // Bright modern white & blue expressway LED cat's-eye studs
        for (var sy6 = 48; sy6 < 512; sy6 += 128) {
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(463, sy6, 9, 8);
          ctx.fillRect(552, sy6, 9, 8);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(48, sy6 + 18, 8, 8);
          ctx.fillRect(968, sy6 + 18, 8, 8);
        }
      } else if (mode === "village_road") {
        // AUTHENTIC NARROW TAMIL NADU RURAL VILLAGE ROAD (Patched Asphalt + Concrete Settlement Strips + Red Earth Shoulders!)
        ctx.fillStyle = "#6e4e35"; // Warm Tamil Nadu village red-earth / grass verge shoulder
        ctx.fillRect(0, 0, 126, 512);
        ctx.fillRect(898, 0, 126, 512);
        // Shallow stone roadside drainage gutter trim
        ctx.fillStyle = "#4b5563";
        ctx.fillRect(126, 0, 24, 512);
        ctx.fillRect(874, 0, 24, 512);
        // Patched & repaired darker tar & light cement concrete repair slabs (authentic rural wear!)
        ctx.fillStyle = "rgba(22, 26, 32, 0.55)";
        ctx.fillRect(190, 40, 230, 140);
        ctx.fillRect(580, 270, 240, 165);
        ctx.fillStyle = "rgba(148, 163, 184, 0.24)";
        ctx.fillRect(360, 195, 310, 95);
        // Dusty wheel tracks for narrow single-carriageway village traffic
        [340, 445, 579, 684].forEach(function (tx) {
          var g = ctx.createLinearGradient(tx - 26, 0, tx + 26, 0);
          g.addColorStop(0, "rgba(180,140,95,0)");
          g.addColorStop(0.5, "rgba(180,140,95,0.22)");
          g.addColorStop(1, "rgba(180,140,95,0)");
          ctx.fillStyle = g;
          ctx.fillRect(tx - 26, 0, 52, 512);
        });
        // Faded narrow white edge markings + occasional yellow-black village speed-breaker bar!
        ctx.fillStyle = "rgba(241, 245, 249, 0.65)";
        ctx.fillRect(156, 0, 10, 512);
        ctx.fillRect(858, 0, 10, 512);
        for (var sbX = 166; sbX < 856; sbX += 46) {
          ctx.fillStyle = ((sbX / 46) | 0) % 2 === 0 ? "#facc15" : "#0f172a";
          ctx.fillRect(sbX, 468, 42, 20);
        }
      } else if (mode === "state_highway") {
        // 2-LANE TAMIL NADU STATE HIGHWAY (SH-58 / SH-39 — Crisp White Edges, Dashed Center, Laterite Shoulders)
        ctx.fillStyle = "#6c4832";
        ctx.fillRect(0, 0, 86, 512);
        ctx.fillRect(938, 0, 86, 512);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(94, 0, 13, 512);
        ctx.fillRect(917, 0, 13, 512);
        [270, 380, 644, 754].forEach(function (tx) {
          var g = ctx.createLinearGradient(tx - 26, 0, tx + 26, 0);
          g.addColorStop(0, "rgba(8,12,18,0)");
          g.addColorStop(0.5, "rgba(8,12,18,0.26)");
          g.addColorStop(1, "rgba(8,12,18,0)");
          ctx.fillStyle = g;
          ctx.fillRect(tx - 26, 0, 52, 512);
        });
        ctx.fillStyle = "#f8fafc";
        for (var shY = 18; shY < 512; shY += 128) {
          ctx.fillRect(505, shY, 14, 74);
        }
        for (var stS = 54; stS < 512; stS += 128) {
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(508, stS, 8, 9);
        }
      } else if (mode === "forest_road") {
        // DENSE SHADED FOREST ROAD (Damp Dark Moss-Edged Tarmac + Double Yellow Line + Leaf Litter Shoulders)
        ctx.fillStyle = "#2b4228";
        ctx.fillRect(0, 0, 114, 512);
        ctx.fillRect(910, 0, 114, 512);
        ctx.fillStyle = "#22292d";
        ctx.fillRect(114, 0, 796, 512);
        for (var lf = 0; lf < 450; lf++) {
          var lx = (lf * 131) % 1024;
          if (lx > 180 && lx < 844) continue;
          var ly = (lf * 197) % 512;
          ctx.fillStyle = lf % 2 === 0 ? "#4d5d2b" : "#6b4f2a";
          ctx.fillRect(lx, ly, 5, 4);
        }
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(130, 0, 12, 512);
        ctx.fillRect(882, 0, 12, 512);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(498, 0, 10, 512);
        ctx.fillRect(516, 0, 10, 512);
      } else if (mode === "town_street") {
        // TAMIL NADU TOWN MARKET STREET (Madurai / Tirunelveli / Kanyakumari — Striped Curbs, Shopfront Aprons & Crosswalk)
        ctx.fillStyle = "#94a3b8"; // Concrete shopfront sidewalk edge
        ctx.fillRect(0, 0, 78, 512);
        ctx.fillRect(946, 0, 78, 512);
        for (var ck = 0; ck < 512; ck += 64) {
          ctx.fillStyle = (ck / 64) % 2 === 0 ? "#f8fafc" : "#0f172a";
          ctx.fillRect(78, ck, 20, 64);
          ctx.fillRect(926, ck, 20, 64);
        }
        ctx.fillStyle = "#facc15";
        ctx.fillRect(108, 0, 11, 512);
        ctx.fillRect(905, 0, 11, 512);
        ctx.fillStyle = "#ffffff";
        for (var ty = 18; ty < 512; ty += 128) {
          ctx.fillRect(505, ty, 14, 70);
        }
        // Zebra pedestrian crossing near town stops
        ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
        for (var zx = 136; zx < 890; zx += 56) {
          ctx.fillRect(zx, 438, 32, 48);
        }
      } else {
        // CLASSIC 4-LANE TAMIL NADU NH-44 NATIONAL HIGHWAY (Salem / Madurai / Tirunelveli!)
        ctx.fillStyle = "#6c4832";
        ctx.fillRect(0, 0, 44, 512);
        ctx.fillRect(980, 0, 44, 512);
        ctx.fillStyle = "#475569";
        ctx.fillRect(44, 0, 22, 512);
        ctx.fillRect(958, 0, 22, 512);
        // Tire-polished wheel tracks in all 4 NH-44 lanes
        [136, 206, 330, 400, 624, 694, 818, 888].forEach(function (tx) {
          var g = ctx.createLinearGradient(tx - 24, 0, tx + 24, 0);
          g.addColorStop(0, "rgba(8,12,18,0)");
          g.addColorStop(0.5, "rgba(8,12,18,0.28)");
          g.addColorStop(1, "rgba(8,12,18,0)");
          ctx.fillStyle = g;
          ctx.fillRect(tx - 24, 0, 48, 512);
        });
        // Crisp white thermoplastic edge lines
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(68, 0, 12, 512);
        ctx.fillRect(944, 0, 12, 512);
        // Classic NH-44 black-and-white kerbed median apron + double yellow edge lines
        for (var ky = 0; ky < 512; ky += 64) {
          ctx.fillStyle = (ky / 64) % 2 === 0 ? "#e2e8f0" : "#1e293b";
          ctx.fillRect(474, ky, 76, 64);
        }
        ctx.fillStyle = "#facc15";
        ctx.fillRect(462, 0, 11, 512);
        ctx.fillRect(551, 0, 11, 512);
        // Dashed white lane dividers (2 lanes each side)
        ctx.fillStyle = "#f8fafc";
        for (var y4 = 16; y4 < 512; y4 += 128) {
          ctx.fillRect(268, y4, 12, 68);
          ctx.fillRect(744, y4, 12, 68);
        }
        // Reflective cat's-eye road studs
        for (var sy4 = 64; sy4 < 512; sy4 += 128) {
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(463, sy4, 9, 8);
          ctx.fillRect(552, sy4, 9, 8);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(270, sy4 + 24, 8, 8);
          ctx.fillRect(746, sy4 + 24, 8, 8);
          ctx.fillStyle = "#f87171";
          ctx.fillRect(70, sy4 + 12, 8, 8);
          ctx.fillRect(946, sy4 + 12, 8, 8);
        }
      }

      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = maxAniso;
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makeTerrainGrassTexture(baseHex, midHex, darkHex) {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 1800; i++) {
        var x = (i * 89) % 256;
        var y = (i * 157) % 256;
        ctx.fillStyle = i % 3 === 0 ? midHex : darkHex;
        ctx.fillRect(x, y, 4 + (i % 6), 3 + (i % 5));
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(8, 8);
      tex.anisotropy = maxAniso;
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makeWaterTexture(baseHex, ripple1, ripple2) {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 512, 512);
      // Soft depth current bands
      for (var b = 0; b < 512; b += 64) {
        ctx.fillStyle = "rgba(2, 44, 74, 0.16)";
        ctx.fillRect(0, b, 512, 28);
      }
      // Crisp sunlit water wave crests
      for (var y = 0; y < 512; y += 14) {
        ctx.strokeStyle = y % 28 === 0 ? ripple1 : ripple2;
        ctx.lineWidth = y % 28 === 0 ? 2.6 : 1.6;
        ctx.beginPath();
        for (var x = 0; x <= 512; x += 16) {
          var wy = y + Math.sin((x / 512) * Math.PI * 6 + y * 0.12) * 5.2;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = maxAniso;
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makeTunnelWallTexture() {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      // Shotcrete reinforced tunnel arch upper lining
      ctx.fillStyle = "#2d3540";
      ctx.fillRect(0, 0, 256, 256);
      // Concrete arch ring rib seams
      ctx.fillStyle = "#1f252e";
      for (var y = 0; y < 256; y += 64) {
        ctx.fillRect(0, y, 256, 6);
      }
      // Subtle soot & concrete aggregate texture
      for (var i = 0; i < 900; i++) {
        var rx = (i * 71) % 256;
        var ry = (i * 139) % 256;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(rx, ry, 4, 3);
      }
      // Bright tiled safety lower dado wall with reflective amber/white band (classic modern highway tunnel!)
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(0, 194, 256, 62);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, 190, 256, 7);
      ctx.fillStyle = "#0f172a";
      for (var tx = 0; tx < 256; tx += 32) {
        ctx.fillRect(tx, 197, 2, 59);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(8, 1);
      tex.anisotropy = maxAniso;
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makeChevronTexture() {
      var c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.moveTo(26, 12);
      ctx.lineTo(66, 12);
      ctx.lineTo(106, 64);
      ctx.lineTo(66, 116);
      ctx.lineTo(26, 116);
      ctx.lineTo(66, 64);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 120, 120);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makeGantrySignTex(bgHex, borderHex, title, subtitle) {
      var key = "v2|" + bgHex + "|" + title + "|" + subtitle;
      if (signTexCache.has(key)) return signTexCache.get(key);
      // True 6:1 high-DPI aspect ratio matching the 18.6m x 3.1m overhead NHAI gantry board (ZERO horizontal stretching!)
      var c = document.createElement("canvas");
      c.width = 1536;
      c.height = 256;
      var ctx = c.getContext("2d");

      // Authentic NHAI reflectorized deep highway green / coastal blue / temple terracotta backing
      var grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, bgHex || "#065f46");
      grad.addColorStop(1, "#022c22");
      if (bgHex && bgHex !== "#065f46") {
        ctx.fillStyle = bgHex;
      } else {
        ctx.fillStyle = grad;
      }
      ctx.fillRect(0, 0, 1536, 256);

      // Crisp double white reflective highway border
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 1516, 236);
      ctx.strokeStyle = borderHex || "#facc15";
      ctx.lineWidth = 3;
      ctx.strokeRect(22, 22, 1492, 212);

      // Official Yellow Indian National Highway Shield Badge on Left
      ctx.fillStyle = "#facc15";
      ctx.fillRect(36, 36, 168, 184);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 5;
      ctx.strokeRect(42, 42, 156, 172);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 40px system-ui, sans-serif";
      ctx.fillText("NH-44", 120, 96);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(58, 130, 124, 3);
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 24px system-ui, sans-serif";
      ctx.fillText("TAMIL NADU", 120, 168, 144);

      // Clean Centered Bilingual City / Zone Title + Subtitle (auto-fit width so NEVER clipped or squashed!)
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 50px 'Noto Sans Tamil', system-ui, sans-serif";
      ctx.fillText(title, 830, 88, 1180);

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 32px 'Noto Sans Tamil', system-ui, sans-serif";
      ctx.fillText(subtitle, 830, 158, 1180);

      // Authentic NHAI Downward White Lane Arrows along bottom edge
      ctx.fillStyle = "#ffffff";
      [440, 830, 1220].forEach(function (ax) {
        ctx.beginPath();
        ctx.moveTo(ax - 18, 198);
        ctx.lineTo(ax + 18, 198);
        ctx.lineTo(ax, 220);
        ctx.closePath();
        ctx.fill();
      });

      var tex = new THREE.CanvasTexture(c);
      tex.anisotropy = maxAniso;
      tex.encoding = THREE.sRGBEncoding;
      signTexCache.set(key, tex);
      sharedTextures.push(tex);
      return tex;
    }

    function makeKmStoneTex(kmNum) {
      var key = "km_" + kmNum;
      if (signTexCache.has(key)) return signTexCache.get(key);
      var c = document.createElement("canvas");
      c.width = 192;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 192, 256);
      // Classic Indian National Highway Yellow Crown Top
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, 192, 82);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 26px Inter, system-ui, sans-serif";
      ctx.fillText("NH-44 / ECR", 96, 44);
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText("CHENNAI", 96, 122);
      ctx.font = "900 54px Inter, system-ui, sans-serif";
      ctx.fillText(String(kmNum), 96, 184);
      ctx.font = "700 22px Inter, system-ui, sans-serif";
      ctx.fillText("KM", 96, 230);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      signTexCache.set(key, tex);
      sharedTextures.push(tex);
      return tex;
    }

    var roadTex = makeAsphaltRoadTexture("madurai_nh44");
    roadTex.repeat.set(1, 14);
    var roadTexChennai = makeAsphaltRoadTexture("chennai_exp");
    roadTexChennai.repeat.set(1, 14);
    var roadTexOoty = makeAsphaltRoadTexture("ooty_ghat");
    roadTexOoty.repeat.set(1, 14);
    var roadTexKodai = makeAsphaltRoadTexture("kodai_ghat");
    roadTexKodai.repeat.set(1, 14);
    var roadTexCoast = makeAsphaltRoadTexture("ecr_coast");
    roadTexCoast.repeat.set(1, 14);
    var roadTexVillage = makeAsphaltRoadTexture("village_road");
    roadTexVillage.repeat.set(1, 14);
    var roadTexState = makeAsphaltRoadTexture("state_highway");
    roadTexState.repeat.set(1, 14);
    var roadTexForest = makeAsphaltRoadTexture("forest_road");
    roadTexForest.repeat.set(1, 14);
    var roadTexTown = makeAsphaltRoadTexture("town_street");
    roadTexTown.repeat.set(1, 14);
    var seaTex = makeWaterTexture("#0277b5", "rgba(56,189,248,0.44)", "rgba(224,242,254,0.56)");
    seaTex.repeat.set(22, 8);
    var riverTex = makeWaterTexture("#0369a1", "rgba(34,211,238,0.48)", "rgba(224,242,254,0.58)");
    riverTex.repeat.set(8, 18);
    var grassTex = makeTerrainGrassTexture("#3b7335", "#4b8b42", "#2f5d2a");
    var forestTex = makeTerrainGrassTexture("#25572c", "#316e38", "#1c4322");
    var sandTex = makeTerrainGrassTexture("#dfc38c", "#ebd3a2", "#caa970");
    var tunnelWallTex = makeTunnelWallTexture();
    var chevronTex = makeChevronTexture();

    var rKit = (typeof global !== "undefined" && global.__sheruRealismKit)
      ? global.__sheruRealismKit
      : (typeof global.createSheruRealismKit === "function" ? (global.__sheruRealismKit = global.createSheruRealismKit(THREE, maxAniso)) : null);
    var concPair = rKit ? rKit.getConcreteTextures(2, 2) : null;
    var natMats = rKit ? rKit.getNatureMaterials() : null;
    var natGeos = rKit ? rKit.getNatureGeometries() : null;

    var matAsphalt = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.86, metalness: 0.04 });
    var matAsphaltChennai = new THREE.MeshStandardMaterial({ map: roadTexChennai, roughness: 0.78, metalness: 0.06 });
    var matAsphaltOoty = new THREE.MeshStandardMaterial({ map: roadTexOoty, roughness: 0.82, metalness: 0.07 });
    var matAsphaltKodai = new THREE.MeshStandardMaterial({ map: roadTexKodai, roughness: 0.74, metalness: 0.09 });
    var matAsphaltCoast = new THREE.MeshStandardMaterial({ map: roadTexCoast, roughness: 0.88, metalness: 0.03 });
    var matAsphaltVillage = new THREE.MeshStandardMaterial({ map: roadTexVillage, roughness: 0.92, metalness: 0.02 });
    var matAsphaltState = new THREE.MeshStandardMaterial({ map: roadTexState, roughness: 0.86, metalness: 0.04 });
    var matAsphaltForest = new THREE.MeshStandardMaterial({ map: roadTexForest, roughness: 0.78, metalness: 0.07 });
    var matAsphaltTown = new THREE.MeshStandardMaterial({ map: roadTexTown, roughness: 0.84, metalness: 0.04 });
    var matBananaLeaf = new THREE.MeshStandardMaterial({ color: 0x4d9c28, roughness: 0.68, metalness: 0.04, side: THREE.DoubleSide });
    var matCoastalBluePost = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.15 });
    var matBougainvillea = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.75 });
    var matMedianShrub = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
    var matWoodViewpoint = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.82 });
    var matMirrorGlass = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.08, metalness: 0.94 });

    // Authentic South Indian Police Highway Checkpost Barricade Texture (just like TN / Kerala Police barricades!)
    var policeBarricadeTex = (function () {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");
      // Reflective safety orange-gold barricade panel
      ctx.fillStyle = "#ea580c";
      ctx.fillRect(0, 0, 512, 192);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, 512, 54);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 504, 184);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 32px Inter, sans-serif";
      ctx.fillText("TN / KERALA POLICE", 256, 28);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 28px Inter, sans-serif";
      ctx.fillText("STOP & PROCEED · SLOW DOWN", 256, 98);
      ctx.fillStyle = "#fef08a";
      ctx.font = "800 22px Inter, sans-serif";
      ctx.fillText("DON'T DRINK & DRIVE · WEAR SEATBELT", 256, 148);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    })();
    var matPoliceBarricade = new THREE.MeshStandardMaterial({ map: policeBarricadeTex, roughness: 0.45, metalness: 0.15 });
    var matConcrete = new THREE.MeshStandardMaterial({
      map: concPair ? concPair.map : null,
      bumpMap: concPair ? concPair.bumpMap : null,
      bumpScale: 0.035,
      color: 0xc2cbd6,
      roughness: 0.80,
      metalness: 0.05
    });
    var matDarkConcrete = new THREE.MeshStandardMaterial({
      map: concPair ? concPair.map : null,
      bumpMap: concPair ? concPair.bumpMap : null,
      bumpScale: 0.04,
      color: 0x737d8a,
      roughness: 0.86,
      metalness: 0.06
    });
    var matBearingPad = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 });
    var matGuardrailSteel = new THREE.MeshStandardMaterial({ color: 0xd1dae3, roughness: 0.32, metalness: 0.76, side: THREE.DoubleSide });
    var matBridgeSteel = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.30, metalness: 0.66 });
    var matBridgeCable = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.75 });
    var matBridgeArchRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.50 });
    var matBeaconRed = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    var matTunnelLining = new THREE.MeshStandardMaterial({ map: tunnelWallTex, roughness: 0.78, metalness: 0.08, side: THREE.DoubleSide });
    var matMountainRock = new THREE.MeshStandardMaterial({ color: 0x5d5852, roughness: 0.93, metalness: 0.04, flatShading: true });
    var matHillForest = new THREE.MeshStandardMaterial({ map: forestTex, color: 0x35783d, roughness: 0.92, metalness: 0.02 });
    var matPlainsGrass = new THREE.MeshStandardMaterial({ map: grassTex, color: 0x4b8a42, roughness: 0.92, metalness: 0.02 });
    // Realistic vertex-colored multi-biome mountain & terraced hill terrain material (stratified cliffs + tea gardens + misty peaks!)
    var matRealisticHills = new THREE.MeshStandardMaterial({
      map: forestTex,
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.91,
      metalness: 0.02
    });
    var matPineFoliage = new THREE.MeshStandardMaterial({ color: 0x1e4d32, roughness: 0.86, metalness: 0.02 });
    var matLakeWater = new THREE.MeshStandardMaterial({
      map: riverTex,
      color: 0x0d9488,
      emissive: 0x064e5a,
      emissiveIntensity: 0.28,
      roughness: 0.10,
      metalness: 0.42
    });
    var matOotyTrainBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.22 });
    var matOotyTrainCream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.38, metalness: 0.08 });
    var matGlasshouse = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.62
    });
    var matCoracleWoven = new THREE.MeshStandardMaterial({ color: 0x784421, roughness: 0.92, metalness: 0.04, side: THREE.DoubleSide });
    var matGhatParapetY = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.52, metalness: 0.05 });
    var matGhatParapetB = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.08 });
    var matBeachSand = new THREE.MeshStandardMaterial({ map: sandTex, color: 0xe6cb95, roughness: 0.92, metalness: 0.02 });
    var matRiverbed = new THREE.MeshStandardMaterial({ color: 0x1e3a4c, roughness: 0.95, metalness: 0.04 });
    var matSeaWater = new THREE.MeshStandardMaterial({
      map: seaTex,
      color: 0x0ea5e9,
      emissive: 0x064e78,
      emissiveIntensity: 0.26,
      roughness: 0.14,
      metalness: 0.34,
      side: THREE.DoubleSide
    });
    var matRiverWater = new THREE.MeshStandardMaterial({
      map: riverTex,
      color: 0x0284c7,
      emissive: 0x074b70,
      emissiveIntensity: 0.24,
      roughness: 0.12,
      metalness: 0.36,
      side: THREE.DoubleSide
    });
    var matSurfFoam = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.74, depthWrite: false, side: THREE.DoubleSide });
    var matBark = natMats ? natMats.bark : new THREE.MeshStandardMaterial({ color: 0x4c3a2c, roughness: 0.94 });
    var matPalmBark = natMats ? natMats.palmBark : new THREE.MeshStandardMaterial({ color: 0x6f5a46, roughness: 0.92 });
    var matTreeCrown1 = natMats ? natMats.foliageTintable : new THREE.MeshStandardMaterial({ color: 0x2f5326, roughness: 0.84 });
    var matTreeCrown2 = natMats ? natMats.foliageDeep : new THREE.MeshStandardMaterial({ color: 0x3b632d, roughness: 0.82 });
    var matPalmLeaf = natMats ? natMats.palmFrond : new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.74, side: THREE.DoubleSide });
    var matPole = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.65 });
    var matLampGlow = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    var matTunnelLight = new THREE.MeshBasicMaterial({ color: 0xffb74d });
    var matChevron = new THREE.MeshBasicMaterial({ map: chevronTex, side: THREE.DoubleSide });
    var matReflector = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    function makeTempleStripeTex() {
      var c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      var ctx = c.getContext("2d");
      for (var x = 0; x < 128; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? "#b91c1c" : "#f8fafc";
        ctx.fillRect(x, 0, 32, 128);
      }
      ctx.fillStyle = "rgba(15,23,42,0.14)";
      ctx.fillRect(0, 114, 128, 14);
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 1);
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makePaddyFieldTex() {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#3f8f29";
      ctx.fillRect(0, 0, 256, 256);
      // Terraced flooded rice paddy plots with dark earth bunds & shimmering water channels
      for (var y = 0; y < 256; y += 64) {
        ctx.fillStyle = y % 128 === 0 ? "#4d9e32" : "#65a30d";
        ctx.fillRect(4, y + 4, 248, 54);
        ctx.fillStyle = "rgba(14, 165, 233, 0.22)";
        ctx.fillRect(8, y + 10, 240, 16);
        ctx.fillStyle = "#5c4028";
        ctx.fillRect(0, y, 256, 5);
      }
      ctx.fillStyle = "#5c4028";
      ctx.fillRect(124, 0, 6, 256);
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makeWaterfallTex() {
      var c = document.createElement("canvas");
      c.width = 128;
      c.height = 256;
      var ctx = c.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 128, 0);
      g.addColorStop(0, "rgba(186,230,253,0.45)");
      g.addColorStop(0.25, "rgba(240,249,255,0.92)");
      g.addColorStop(0.5, "rgba(255,255,255,0.98)");
      g.addColorStop(0.75, "rgba(224,242,254,0.90)");
      g.addColorStop(1, "rgba(186,230,253,0.45)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 256);
      for (var i = 0; i < 42; i++) {
        var sx = (i * 29) % 120;
        var sy = (i * 53) % 240;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.85)" : "rgba(56,189,248,0.42)";
        ctx.fillRect(sx, sy, 4 + (i % 4), 28 + (i % 34));
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 2);
      tex.encoding = THREE.sRGBEncoding;
      sharedTextures.push(tex);
      return tex;
    }

    function makeSmallBoardTex(bgHex, textHex, line1, line2) {
      var key = "sb|" + bgHex + "|" + line1 + "|" + line2;
      if (signTexCache.has(key)) return signTexCache.get(key);
      var c = document.createElement("canvas");
      c.width = 384;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, 374, 118);
      ctx.fillStyle = textHex || "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 28px Inter, system-ui, sans-serif";
      ctx.fillText(line1, 192, 46);
      ctx.fillStyle = "#fef08a";
      ctx.font = "700 21px Inter, system-ui, sans-serif";
      ctx.fillText(line2 || "", 192, 92);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      signTexCache.set(key, tex);
      sharedTextures.push(tex);
      return tex;
    }

    var templeStripeTex = makeTempleStripeTex();
    var paddyFieldTex = makePaddyFieldTex();
    var waterfallTex = makeWaterfallTex();
    var teaShopTex = makeSmallBoardTex("#065f46", "#ffffff", "TEA • BUN • VADA", "தமிழ்நாடு தேநீர் கடை");
    var petrolSignTex = makeSmallBoardTex("#1d4ed8", "#ffffff", "TN HIGHWAY FUEL", "PETROL • DIESEL • AIR 24x7");
    var hqBannerTex = makeSmallBoardTex("#0f172a", "#fbbf24", "SHERU BHAI CENTRAL HQ", "TAMIL NADU HIGH-SECURITY COMMAND");

    var matRedStripe = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
    var matWhiteTower = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 });
    var matGraniteTemple = new THREE.MeshStandardMaterial({ color: 0xd6a55c, roughness: 0.78, metalness: 0.06 });
    var matGraniteDark = new THREE.MeshStandardMaterial({ color: 0x736b63, roughness: 0.88, metalness: 0.05 });
    var matTempleStripe = new THREE.MeshStandardMaterial({ map: templeStripeTex, roughness: 0.74 });
    var matTerracottaRoof = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 });
    var matPaddyField = new THREE.MeshStandardMaterial({ map: paddyFieldTex, roughness: 0.76, metalness: 0.08 });
    var matGoldEmblem = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.85
    });
    var matHqGlass = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x075985,
      emissiveIntensity: 0.28,
      roughness: 0.12,
      metalness: 0.78
    });
    var matHqDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.44, metalness: 0.45 });
    var matWaterfall = new THREE.MeshBasicMaterial({
      map: waterfallTex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });
    var matMist = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.48, depthWrite: false });
    var matPlungePool = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0e7490,
      emissiveIntensity: 0.32,
      roughness: 0.14,
      metalness: 0.35
    });
    var matTeaShopSign = new THREE.MeshBasicMaterial({ map: teaShopTex });
    var matPetrolSign = new THREE.MeshBasicMaterial({ map: petrolSignTex });
    var matHqBanner = new THREE.MeshBasicMaterial({ map: hqBannerTex });
    var matPetrolBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.25 });
    var matPetrolOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.2 });
    var matWarmWindow = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    var matVillageWalls = [
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: 0xdcfce7, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.84 })
    ];

    // Shared small reusable geometries (organic multi-branch trees & arching feathered coconut palms!)
    var geoTreeTrunk = natGeos ? natGeos.broadleafTrunk : new THREE.CylinderGeometry(0.32, 0.56, 5.4, 6);
    var geoTreeCrown1 = natGeos ? natGeos.broadleafCrown : new THREE.DodecahedronGeometry(3.4, 1);
    var geoTreeCrown2 = new THREE.DodecahedronGeometry(2.5, 1);
    var geoPalmTrunk = natGeos ? natGeos.palmTrunk : new THREE.CylinderGeometry(0.20, 0.36, 11.2, 6);
    var geoPalmHead = natGeos ? natGeos.palmCrown : new THREE.ConeGeometry(3.8, 2.4, 7);
    var geoPalmTop = new THREE.ConeGeometry(2.6, 1.8, 7);
    var useOrganicNature = !!natGeos;
    // Tall pointed Nilgiri / Palani Pine & Eucalyptus Conifer tree geometries for Ooty, Kodaikanal, Yercaud & Valparai!
    var geoPineTrunk = new THREE.CylinderGeometry(0.18, 0.34, 8.8, 6);
    var geoPineTier1 = new THREE.ConeGeometry(3.2, 6.2, 7);
    var geoPineTier2 = new THREE.ConeGeometry(2.3, 5.4, 7);
    var geoPineTier3 = new THREE.ConeGeometry(1.4, 4.2, 7);
    var geoBoulder = new THREE.DodecahedronGeometry(2.4, 0);
    var geoLampPole = new THREE.CylinderGeometry(0.14, 0.20, 10.6, 6);
    var geoLampArm = new THREE.BoxGeometry(0.22, 0.20, 5.0);
    var geoLampHead = new THREE.BoxGeometry(0.55, 0.16, 1.25);
    var geoChevPost = new THREE.CylinderGeometry(0.08, 0.10, 2.2, 5);
    var geoChevBoard = new THREE.BoxGeometry(0.14, 1.15, 1.15);
    var geoHouseWall = new THREE.BoxGeometry(6.8, 3.6, 5.6);
    var geoHouseRoof = new THREE.ConeGeometry(5.2, 2.2, 4);
    var geoCowBody = new THREE.BoxGeometry(1.5, 0.85, 0.72);
    var geoCowHead = new THREE.BoxGeometry(0.45, 0.42, 0.42);

    // ==========================================================================
    // 4. RIBBON GEOMETRY BUILDERS (CURVED ROAD, BARRIERS, TUNNEL ARCH, TERRAIN)
    //    NOTE: Road frame has T = (tx, 0, tz) forward and R = (-tz, 0, tx) right.
    //    In Three.js right-handed coordinates, R x T = (0, +1, 0) (UPWARD +Y!).
    //    So CCW upward triangles MUST wind (a, b, c) and (b, d, c)!
    // ==========================================================================
    function buildCurvedRibbonGeometry(frames, leftOff, rightOff, yOffset, uTile, vScale, flipWinding) {
      var n = frames.length;
      var positions = new Float32Array(n * 2 * 3);
      var uvs = new Float32Array(n * 2 * 2);
      var indices = [];
      var vAccum = 0;

      for (var i = 0; i < n; i++) {
        var f = frames[i];
        if (i > 0) {
          vAccum += Math.hypot(f.x - frames[i - 1].x, f.z - frames[i - 1].z);
        }
        var lOffVal = typeof leftOff === "function" ? leftOff(f, i) : leftOff;
        var rOffVal = typeof rightOff === "function" ? rightOff(f, i) : rightOff;
        var lx = f.x + f.rx * lOffVal;
        var lz = f.z + f.rz * lOffVal;
        var rx = f.x + f.rx * rOffVal;
        var rz = f.z + f.rz * rOffVal;
        var py = f.y + (typeof yOffset === "function" ? yOffset(f, i) : yOffset);

        var pIdx = i * 6;
        positions[pIdx] = lx;
        positions[pIdx + 1] = py;
        positions[pIdx + 2] = lz;
        positions[pIdx + 3] = rx;
        positions[pIdx + 4] = py;
        positions[pIdx + 5] = rz;

        var uIdx = i * 4;
        var vCoord = vAccum * (vScale || 0.07);
        uvs[uIdx] = 0;
        uvs[uIdx + 1] = vCoord;
        uvs[uIdx + 2] = uTile || 1;
        uvs[uIdx + 3] = vCoord;

        if (i < n - 1) {
          var a = i * 2;
          var b = a + 1;
          var c = a + 2;
          var d = a + 3;
          if (flipWinding) {
            indices.push(a, c, b, b, c, d);
          } else {
            indices.push(a, b, c, b, d, c);
          }
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    // Extrude a cross-section profile (clockwise in road-local { r, y } or dynamic { side, dr, y } space) along frames!
    function buildExtrudedProfileGeometry(frames, profilePts, vScale, flipWinding) {
      var n = frames.length;
      var m = profilePts.length;
      var positions = new Float32Array(n * m * 3);
      var uvs = new Float32Array(n * m * 2);
      var indices = [];
      var vAccum = 0;

      var profU = [0];
      var totP = 0;
      for (var k = 1; k < m; k++) {
        var rPrev = typeof profilePts[k - 1].r === "number" ? profilePts[k - 1].r : ((profilePts[k - 1].side || 1) * ROAD_HALF_W + (profilePts[k - 1].dr || 0));
        var rCur = typeof profilePts[k].r === "number" ? profilePts[k].r : ((profilePts[k].side || 1) * ROAD_HALF_W + (profilePts[k].dr || 0));
        totP += Math.hypot(rCur - rPrev, profilePts[k].y - profilePts[k - 1].y);
        profU.push(totP);
      }
      for (var k2 = 0; k2 < m; k2++) profU[k2] = totP > 0 ? profU[k2] / totP : 0;

      for (var i = 0; i < n; i++) {
        var f = frames[i];
        var fhW = f.halfW || ROAD_HALF_W;
        if (i > 0) vAccum += Math.hypot(f.x - frames[i - 1].x, f.z - frames[i - 1].z);
        var vCoord = vAccum * (vScale || 0.05);
        for (var j = 0; j < m; j++) {
          var pt = profilePts[j];
          var rVal = typeof pt.side === "number" ? (pt.side * fhW + (pt.dr || 0)) : pt.r;
          var idx = (i * m + j);
          positions[idx * 3] = f.x + f.rx * rVal;
          positions[idx * 3 + 1] = f.y + pt.y;
          positions[idx * 3 + 2] = f.z + f.rz * rVal;
          uvs[idx * 2] = profU[j];
          uvs[idx * 2 + 1] = vCoord;
        }
        if (i < n - 1) {
          for (var j2 = 0; j2 < m - 1; j2++) {
            var a = i * m + j2;
            var b = a + 1;
            var c = (i + 1) * m + j2;
            var d = c + 1;
            if (flipWinding) {
              indices.push(a, c, b, b, c, d);
            } else {
              indices.push(a, b, c, b, d, c);
            }
          }
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    // Deterministic 4-octave ridged fBM terrain height noise for authentic Western & Eastern Ghats ridges, crags & tea terraces!
    function hillRidgeNoise(wx, wz) {
      var n1 = Math.sin(wx * 0.0072 + wz * 0.0054) * Math.cos(wx * 0.0041 - wz * 0.0083);
      var r1 = 1.0 - Math.abs(n1);
      var n2 = Math.sin(wx * 0.0175 - wz * 0.0132 + 1.2) * Math.cos(wx * 0.0118 + wz * 0.0195 - 0.7);
      var r2 = 1.0 - Math.abs(n2);
      var n3 = Math.sin(wx * 0.039 + wz * 0.031 + 2.4) * Math.sin(wx * 0.028 - wz * 0.044 + 0.9);
      var n4 = Math.cos(wx * 0.085 - wz * 0.072) * 0.5 + 0.5;
      return r1 * r1 * 0.52 + r2 * r2 * 0.28 + (n3 * 0.5 + 0.5) * 0.14 + n4 * 0.06;
    }

    // Terrain skirt mesh flanking Left (-North) or Right (+South) of the variable-width curved highway!
    function buildCurvedTerrainSide(frames, sideSign, profileFn, colorFn) {
      var n = frames.length;
      var cols = colorFn ? 13 : 7;
      var maxReach = colorFn ? 335 : 228;
      var positions = new Float32Array(n * cols * 3);
      var uvs = new Float32Array(n * cols * 2);
      var colors = colorFn ? new Float32Array(n * cols * 3) : null;
      var indices = [];
      var vAccum = 0;

      for (var i = 0; i < n; i++) {
        var f = frames[i];
        var fhW = f.halfW || ROAD_HALF_W;
        if (i > 0) vAccum += Math.hypot(f.x - frames[i - 1].x, f.z - frames[i - 1].z);
        var prevWy = f.y - 0.35;
        var prevLat = fhW + 0.5;
        for (var c = 0; c < cols; c++) {
          var t = c / (cols - 1);
          var latDist = fhW + 0.65 + Math.pow(t, 1.82) * maxReach;
          var signedLat = sideSign * latDist;
          var wx = f.x + f.rx * signedLat;
          var wz = f.z + f.rz * signedLat;
          var wy = profileFn(f, t, latDist, sideSign, wx, wz);
          var idx = (i * cols + c);
          positions[idx * 3] = wx;
          positions[idx * 3 + 1] = wy;
          positions[idx * 3 + 2] = wz;
          uvs[idx * 2] = latDist * 0.028;
          uvs[idx * 2 + 1] = vAccum * 0.028;
          if (colorFn) {
            var dLat = Math.max(0.8, latDist - prevLat);
            var slope = Math.abs(wy - prevWy) / dLat;
            var relH = wy - f.y;
            var col = colorFn(f, t, relH, slope, wx, wz);
            colors[idx * 3] = col[0];
            colors[idx * 3 + 1] = col[1];
            colors[idx * 3 + 2] = col[2];
          }
          prevWy = wy;
          prevLat = latDist;
        }
        if (i < n - 1) {
          for (var c2 = 0; c2 < cols - 1; c2++) {
            var a = i * cols + c2;
            var b = a + 1;
            var cIdx = (i + 1) * cols + c2;
            var d = cIdx + 1;
            if (sideSign > 0) {
              indices.push(a, b, cIdx, b, d, cIdx);
            } else {
              indices.push(a, cIdx, b, b, cIdx, d);
            }
          }
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      if (colors) geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    // ==========================================================================
    // 5. CHUNK BUILDER (200m = 2 KM PER STREAMING CHUNK, DISPOSABLE & FAST!)
    // ==========================================================================
    var activeChunks = new Map();
    var animatedFoamStrips = [];
    var animatedSeaBoats = [];
    var animatedMistClouds = [];
    var animatedHeliRotors = [];
    var animatedHqGates = [];
    var dummy = new THREE.Object3D();
    var tempColor = new THREE.Color();

    // Exact chunk indices reserved for monumental Tamil Nadu Landmarks (aligned to 11 Zones A-K; Ooty/Kodai/Valparai/Courtallam now have full connected 3D branches!)
    var HERO_LANDMARK_CHUNKS = {
      4: "mahabalipuram",      // KM 8-10: Zone B — Shore Temple & Krishna's Butter Ball
      42: "gingee_fort",       // KM 84-86: Zone C — Hilltop Gingee Fort
      50: "yercaud_hills",     // KM 100-102: Zone E — Yercaud Shevaroy Coffee Foothills & Emerald Lake
      54: "hogenakkal_falls",  // KM 108-110: Zone E — Hogenakkal Cauvery Canyon Waterfalls & Coracles
      82: "thanjavur",         // KM 164-166: Zone D — Brihadeeswarar Big Temple + Cauvery Paddy Fields
      90: "trichy_kallanai",   // KM 180-182: Zone D — Trichy Rockfort Hill Temple & Kallanai Dam
      116: "sirumalai_falls",  // KM 232-234: Zone I — Sirumalai Multi-Tier Ghat Waterfall
      134: "sheru_hq",         // KM 268-270: Zone I — SHERU BHAI CENTRAL TAMIL NADU HEADQUARTERS
      138: "madurai_meenakshi",// KM 276-278: Zone I — Madurai Meenakshi Amman Temple (4 Polychrome Gopurams + Lotus Tank!)
      174: "rameswaram_coast", // KM 348-350: Rameswaram Ramanathaswamy Temple & Dhanushkodi Sea Pier
      248: "kanyakumari"       // KM 496-498: Zone K — Vivekananda Rock Memorial & 133ft Thiruvalluvar Statue
    };

    function deterministicRand(seedVal) {
      var s = (seedVal * 9301 + 49297) % 233280;
      return function () {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
      };
    }

    function buildChunk(chunkIdx) {
      var s0 = chunkIdx * CHUNK_LEN;
      var s1 = Math.min(TOTAL_S, s0 + CHUNK_LEN);
      var steps = 20;
      var frames = [];
      for (var i = 0; i <= steps; i++) {
        var si = s0 + (s1 - s0) * (i / steps);
        frames.push(sampleRoad(si));
      }

      var midFrame = frames[Math.floor(steps * 0.5)];
      var zone = midFrame.zone;
      var rClass = zone.roadClass || "national_highway";
      var isBridgeZone = (zone.type === "river_bridge" || zone.type === "sea_bridge");
      var chunkGroup = new THREE.Group();
      chunkGroup.name = "Chennai500KmChunk_" + chunkIdx;
      var disposableGeos = [];
      var chunkFoams = [];
      var chunkBoats = [];
      var chunkMists = [];
      var chunkRotors = [];
      var chunkGates = [];
      var rand = deterministicRand(chunkIdx * 7919 + 137);

      function addGeoMesh(geo, mat, receiveShadow) {
        disposableGeos.push(geo);
        var m = new THREE.Mesh(geo, mat);
        if (receiveShadow) m.receiveShadow = true;
        chunkGroup.add(m);
        return m;
      }

      // Determine distinct real-world regional road style for this chunk!
      var isHillRoad = (zone.type === "hill_station");
      var isKodaiRoad = (isHillRoad && zone.hillStyle === "kodaikanal");
      var isCoastRoad = (rClass === "coastal_road" || zone.type === "sea_coast");
      var isVillageRoad = (rClass === "village_road");
      var isStateHwy = (rClass === "state_highway");
      var isForestRoad = (rClass === "forest_road");
      var isTownStreet = (rClass === "town_street" || zone.type === "finish");
      var isChennaiExp = (zone.type === "gateway");
      var isUndivided2Lane = !isDividedRoadClass(rClass);

      var chunkRoadMat = isVillageRoad ? matAsphaltVillage
        : (isStateHwy ? matAsphaltState
          : (isForestRoad ? matAsphaltForest
            : (isTownStreet ? matAsphaltTown
              : (isKodaiRoad ? matAsphaltKodai
                : (isHillRoad ? matAsphaltOoty
                  : (isCoastRoad ? matAsphaltCoast
                    : (isChennaiExp ? matAsphaltChennai : matAsphalt)))))));

      // 5A. Dynamic Variable-Width Curved Road Asphalt Deck (6m narrow villages -> 8m coast/SH -> 13.4m Chennai 6-lane!)
      var roadGeo = buildCurvedRibbonGeometry(
        frames,
        function (f) { return -f.halfW; },
        function (f) { return f.halfW; },
        0, 1, isVillageRoad ? 0.095 : 0.068, false
      );
      addGeoMesh(roadGeo, chunkRoadMat, true);

      // On chunk 0 (s = 0..200m), add a flared entry apron tapering smoothly from NH-44's 36m width (18m half-width)
      // down to the Chennai Metro 6-Lane Expressway width over the first 48m!
      var sideFrames = frames;
      if (chunkIdx === 0) {
        var flareSteps = 6;
        var fPos = new Float32Array((flareSteps + 1) * 2 * 3);
        var fUv = new Float32Array((flareSteps + 1) * 2 * 2);
        var fIdx = [];
        for (var fi0 = 0; fi0 <= flareSteps; fi0++) {
          var tFl = fi0 / flareSteps;
          var sf0 = sampleRoad(tFl * 48);
          var hw = 18.0 + (sf0.halfW - 18.0) * (tFl * tFl * (3 - 2 * tFl));
          var bi0 = fi0 * 2;
          fPos[bi0 * 3] = sf0.x + sf0.rx * (-hw);
          fPos[bi0 * 3 + 1] = sf0.y - 0.005;
          fPos[bi0 * 3 + 2] = sf0.z + sf0.rz * (-hw);
          fUv[bi0 * 2] = 0; fUv[bi0 * 2 + 1] = tFl * 3.0;
          fPos[(bi0 + 1) * 3] = sf0.x + sf0.rx * hw;
          fPos[(bi0 + 1) * 3 + 1] = sf0.y - 0.005;
          fPos[(bi0 + 1) * 3 + 2] = sf0.z + sf0.rz * hw;
          fUv[(bi0 + 1) * 2] = 1; fUv[(bi0 + 1) * 2 + 1] = tFl * 3.0;
          if (fi0 < flareSteps) {
            fIdx.push(bi0, bi0 + 1, bi0 + 2, bi0 + 1, bi0 + 3, bi0 + 2);
          }
        }
        var flareGeo = new THREE.BufferGeometry();
        flareGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
        flareGeo.setAttribute("uv", new THREE.BufferAttribute(fUv, 2));
        flareGeo.setIndex(fIdx);
        flareGeo.computeVertexNormals();
        addGeoMesh(flareGeo, chunkRoadMat, true);
        sideFrames = frames.slice(4);
      }

      // Filter out roadside guardrail frames directly over a connected Branch Junction mouth (+/- 26m on exit side)!
      var activeJunctions = branchSystem ? branchSystem.getJunctions() : [];
      function isNearJunctionMouth(f, sideSign) {
        for (var ji = 0; ji < activeJunctions.length; ji++) {
          var jn = activeJunctions[ji];
          if (jn.sideSign === sideSign && Math.abs(f.s - jn.junctionS) < 28) return true;
        }
        return false;
      }

      // 5B. Region-Specific Roadside Walls, Village Stone Drains, Town Curbs, Coastal Bollards & Highway Crash Rails!
      var deckDepth = isBridgeZone ? -0.52 : -1.15;
      var barrierTopY = isBridgeZone ? 1.02 : (isChennaiExp ? 0.82 : (isTownStreet ? 0.34 : 0.32));
      if (isVillageRoad) {
        // AUTHENTIC TAMIL NADU RURAL VILLAGE ROAD EDGE: Shallow stone-lined roadside rainwater drainage channels (NO highway walls!)
        var drainL = [
          { side: -1, dr: -1.15, y: -0.45 },
          { side: -1, dr: -0.55, y: -0.32 },
          { side: -1, dr: -0.18, y: 0.12 },
          { side: -1, dr: 0.0,   y: 0.01 }
        ];
        var drainR = [
          { side: 1, dr: 0.0,   y: 0.01 },
          { side: 1, dr: 0.18,  y: 0.12 },
          { side: 1, dr: 0.55,  y: -0.32 },
          { side: 1, dr: 1.15,  y: -0.45 }
        ];
        addGeoMesh(buildExtrudedProfileGeometry(sideFrames, drainL, 0.06, false), matGraniteDark, true);
        addGeoMesh(buildExtrudedProfileGeometry(sideFrames, drainR, 0.06, false), matGraniteDark, true);
      } else if (isHillRoad) {
        var retainWallProfile = [
          { side: -1, dr: -1.55, y: -1.15 },
          { side: -1, dr: -1.45, y: 2.45 },
          { side: -1, dr: -0.65, y: 2.45 },
          { side: -1, dr: -0.25, y: 0.24 },
          { side: -1, dr: 0.0,   y: 0.01 }
        ];
        addGeoMesh(buildExtrudedProfileGeometry(sideFrames, retainWallProfile, 0.06, false), matGraniteDark, true);
        var valleyKerbProfile = [
          { side: 1, dr: 0.0,  y: 0.01 },
          { side: 1, dr: 0.22, y: 0.26 },
          { side: 1, dr: 0.95, y: 0.26 },
          { side: 1, dr: 1.05, y: -1.45 }
        ];
        addGeoMesh(buildExtrudedProfileGeometry(sideFrames, valleyKerbProfile, 0.05, false), matDarkConcrete, true);
      } else {
        var sideApronProfileL = [
          { side: -1, dr: -1.05, y: deckDepth },
          { side: -1, dr: -1.05, y: barrierTopY },
          { side: -1, dr: -0.34, y: barrierTopY },
          { side: -1, dr: -0.16, y: 0.30 },
          { side: -1, dr: 0.0,   y: 0.01 }
        ];
        var sideApronProfileR = [
          { side: 1, dr: 0.0,  y: 0.01 },
          { side: 1, dr: 0.16, y: 0.30 },
          { side: 1, dr: 0.34, y: barrierTopY },
          { side: 1, dr: 1.05, y: barrierTopY },
          { side: 1, dr: 1.05, y: deckDepth }
        ];
        // Split around branch junction openings so no concrete kerb blocks the branch exit!
        var hasJctL = sideFrames.some(function (f) { return isNearJunctionMouth(f, -1); });
        var hasJctR = sideFrames.some(function (f) { return isNearJunctionMouth(f, 1); });
        if (!hasJctL) addGeoMesh(buildExtrudedProfileGeometry(sideFrames, sideApronProfileL, 0.05, false), matConcrete, true);
        if (!hasJctR) addGeoMesh(buildExtrudedProfileGeometry(sideFrames, sideApronProfileR, 0.05, false), matConcrete, true);
      }

      // Steel Handrails on Bridges, White-Blue Coastal Bollards on ECR, or W-Beam Guardrails on Highways & Forest Roads!
      if (isBridgeZone) {
        [-1, 1].forEach(function (side) {
          var railProfile1 = [
            { side: side, dr: side * 0.63, y: 1.24 },
            { side: side, dr: side * 0.63, y: 1.32 },
            { side: side, dr: side * 0.73, y: 1.32 },
            { side: side, dr: side * 0.73, y: 1.24 },
            { side: side, dr: side * 0.63, y: 1.24 }
          ];
          var railProfile2 = [
            { side: side, dr: side * 0.63, y: 1.50 },
            { side: side, dr: side * 0.63, y: 1.58 },
            { side: side, dr: side * 0.73, y: 1.58 },
            { side: side, dr: side * 0.73, y: 1.50 },
            { side: side, dr: side * 0.63, y: 1.50 }
          ];
          addGeoMesh(buildExtrudedProfileGeometry(frames, railProfile1, 0.08, false), matGuardrailSteel, false);
          addGeoMesh(buildExtrudedProfileGeometry(frames, railProfile2, 0.08, false), matGuardrailSteel, false);
        });
        var stanchionGeo = new THREE.BoxGeometry(0.10, 0.62, 0.10);
        disposableGeos.push(stanchionGeo);
        var stanchions = new THREE.InstancedMesh(stanchionGeo, matGuardrailSteel, (steps + 1) * 2);
        var stIdx = 0;
        for (var si2 = 0; si2 <= steps; si2++) {
          var sf2 = frames[si2];
          for (var ss = -1; ss <= 1; ss += 2) {
            dummy.position.set(sf2.x + sf2.rx * (ss * (sf2.halfW + 0.68)), sf2.y + 1.30, sf2.z + sf2.rz * (ss * (sf2.halfW + 0.68)));
            dummy.rotation.set(0, sf2.rotY, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            stanchions.setMatrixAt(stIdx++, dummy.matrix);
          }
        }
        stanchions.instanceMatrix.needsUpdate = true;
        stanchions.frustumCulled = false;
        chunkGroup.add(stanchions);
      } else if (isCoastRoad) {
        var cBolGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.86, 8);
        var cCapGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.22, 8);
        disposableGeos.push(cBolGeo, cCapGeo);
        var cBols = new THREE.InstancedMesh(cBolGeo, matWhiteTower, sideFrames.length * 2);
        var cCaps = new THREE.InstancedMesh(cCapGeo, matCoastalBluePost, sideFrames.length * 2);
        var cbIdx = 0;
        for (var cbi = 0; cbi < sideFrames.length; cbi++) {
          var cbf = sideFrames[cbi];
          for (var cbs = -1; cbs <= 1; cbs += 2) {
            dummy.position.set(cbf.x + cbf.rx * (cbs * (cbf.halfW + 0.62)), cbf.y + 0.56, cbf.z + cbf.rz * (cbs * (cbf.halfW + 0.62)));
            dummy.rotation.set(0, cbf.rotY, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            cBols.setMatrixAt(cbIdx, dummy.matrix);
            dummy.position.y = cbf.y + 0.88;
            dummy.updateMatrix();
            cCaps.setMatrixAt(cbIdx, dummy.matrix);
            cbIdx++;
          }
        }
        cBols.instanceMatrix.needsUpdate = true;
        cCaps.instanceMatrix.needsUpdate = true;
        cBols.frustumCulled = false;
        cCaps.frustumCulled = false;
        chunkGroup.add(cBols, cCaps);
      } else if (zone.type !== "tunnel" && !isHillRoad && !isVillageRoad && !isTownStreet) {
        // Galvanized Metallic W-Beam Guardrails on National Highways, State Highways & Forest Roads (skipped at branch exits!)
        [-1, 1].forEach(function (side) {
          if (sideFrames.some(function (f) { return isNearJunctionMouth(f, side); })) return;
          var wBeamProfile = [
            { side: side, dr: side * 0.57, y: 0.56 },
            { side: side, dr: side * 0.57, y: 0.86 },
            { side: side, dr: side * 0.67, y: 0.86 },
            { side: side, dr: side * 0.67, y: 0.56 },
            { side: side, dr: side * 0.57, y: 0.56 }
          ];
          addGeoMesh(buildExtrudedProfileGeometry(sideFrames, wBeamProfile, 0.08, false), matGuardrailSteel, false);
        });
        var postGeo = new THREE.BoxGeometry(0.12, 0.92, 0.12);
        disposableGeos.push(postGeo);
        var gPostCoords = [];
        for (var gi2 = 0; gi2 < sideFrames.length; gi2++) {
          var gf2 = sideFrames[gi2];
          for (var gs = -1; gs <= 1; gs += 2) {
            if (isNearJunctionMouth(gf2, gs)) continue;
            gPostCoords.push({ f: gf2, s: gs });
          }
        }
        if (gPostCoords.length > 0) {
          var gPosts = new THREE.InstancedMesh(postGeo, matPole, gPostCoords.length);
          for (var gpIdx = 0; gpIdx < gPostCoords.length; gpIdx++) {
            var gItem = gPostCoords[gpIdx];
            var gff = gItem.f;
            dummy.position.set(gff.x + gff.rx * (gItem.s * (gff.halfW + 0.68)), gff.y + 0.44, gff.z + gff.rz * (gItem.s * (gff.halfW + 0.68)));
            dummy.rotation.set(0, gff.rotY, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            gPosts.setMatrixAt(gpIdx, dummy.matrix);
          }
          gPosts.instanceMatrix.needsUpdate = true;
          gPosts.frustumCulled = false;
          chunkGroup.add(gPosts);
        }
      }

      // 5C. Central Median Divider — ONLY on 4/6-Lane Divided National Highways, Bridges & Tunnels!
      // Rural Villages, State Highways, Coastal Roads, Forest Roads & Town Streets are authentic UNDIVIDED roads!
      if (!isUndivided2Lane) {
        var medProfile = [
          { r: -0.66, y: 0.0 },
          { r: -0.52, y: 0.28 },
          { r: -0.34, y: isChennaiExp ? 0.96 : 0.82 },
          { r: 0.34, y: isChennaiExp ? 0.96 : 0.82 },
          { r: 0.52, y: 0.28 },
          { r: 0.66, y: 0.0 }
        ];
        // Leave central median gap at branch junctions so both directions can turn onto Ooty / Kodaikanal / Valparai!
        var hasAnyJct = frames.some(function (f) { return isNearJunctionMouth(f, -1) || isNearJunctionMouth(f, 1); });
        if (!hasAnyJct) {
          addGeoMesh(buildExtrudedProfileGeometry(frames, medProfile, 0.05, false), matConcrete, true);
        }

        // Chennai Expressway Signature Bougainvillea & Oleander Median Planter Shrubs!
        if (isChennaiExp) {
          var shGeo = new THREE.DodecahedronGeometry(0.46, 0);
          var flGeo = new THREE.DodecahedronGeometry(0.26, 0);
          disposableGeos.push(shGeo, flGeo);
          var shCount = Math.floor(steps / 2);
          var shInst = new THREE.InstancedMesh(shGeo, matMedianShrub, shCount);
          var flInst = new THREE.InstancedMesh(flGeo, matBougainvillea, shCount);
          for (var shi = 0; shi < shCount; shi++) {
            var shf = frames[shi * 2 + 1];
            dummy.position.set(shf.x, shf.y + 1.18, shf.z);
            dummy.rotation.set(0, shi * 0.8, 0);
            dummy.scale.set(1.1, 0.85, 1.5);
            dummy.updateMatrix();
            shInst.setMatrixAt(shi, dummy.matrix);
            dummy.position.set(shf.x, shf.y + 1.48, shf.z);
            dummy.scale.set(1.0, 0.65, 1.2);
            dummy.updateMatrix();
            flInst.setMatrixAt(shi, dummy.matrix);
          }
          shInst.instanceMatrix.needsUpdate = true;
          flInst.instanceMatrix.needsUpdate = true;
          shInst.frustumCulled = false;
          flInst.frustumCulled = false;
          chunkGroup.add(shInst, flInst);
        }
      }

      // Shared helper: Engineered Trapezoidal Box-Girder + Grounded Hammerhead Concrete Bridge Piers
      function buildEngineeredBridgeStructure(isMarine) {
        // 1. Solid Closed Trapezoidal Concrete Box-Girder Underside (y = -0.52 -> -1.95, zero gaps!)
        var girderProfile = [
          { r: ROAD_HALF_W + 1.05, y: -0.50 },
          { r: ROAD_HALF_W - 1.15, y: -1.95 },
          { r: -ROAD_HALF_W + 1.15, y: -1.95 },
          { r: -ROAD_HALF_W - 1.05, y: -0.50 }
        ];
        addGeoMesh(buildExtrudedProfileGeometry(frames, girderProfile, 0.04, false), matDarkConcrete, false);

        // 2. Grounded Concrete Piers with Submerged Pile-Cap Footings, Twin Columns, Hammerhead Cap & Bearing Pads!
        for (var pi = 1; pi <= steps - 1; pi += 4) {
          var pf = frames[pi];
          if (pf.y < 1.2) continue;
          var capTopY = pf.y - 1.92;
          var capH = 1.12;
          var capBotY = capTopY - capH;
          var footingTopY = isMarine ? -0.55 : -0.50;
          var colH = Math.max(0.8, capBotY - footingTopY + 0.55);

          // Wide submerged concrete pile-cap pedestal extending deep into riverbed/seabed (y = -5.6)
          var footGeo = new THREE.BoxGeometry(21.4, 5.2, 4.8);
          disposableGeos.push(footGeo);
          var foot = new THREE.Mesh(footGeo, matDarkConcrete);
          foot.position.set(pf.x, footingTopY - 2.35, pf.z);
          foot.rotation.y = pf.rotY;
          chunkGroup.add(foot);

          // Twin tapered octagonal concrete pier columns resting firmly on pile-cap & supporting hammerhead cap
          for (var ps = -1; ps <= 1; ps += 2) {
            var colGeo = new THREE.CylinderGeometry(1.22, 1.48, colH, 8);
            disposableGeos.push(colGeo);
            var col = new THREE.Mesh(colGeo, isMarine ? matConcrete : matDarkConcrete);
            col.position.set(pf.x + pf.rx * (ps * 6.8), footingTopY + colH * 0.5 - 0.15, pf.z + pf.rz * (ps * 6.8));
            chunkGroup.add(col);

            // Elastomeric steel bearing pads directly between pier cap and box-girder soffit
            var padGeo = new THREE.BoxGeometry(1.85, 0.24, 1.85);
            disposableGeos.push(padGeo);
            var pad = new THREE.Mesh(padGeo, matBearingPad);
            pad.position.set(pf.x + pf.rx * (ps * 6.8), capTopY + 0.04, pf.z + pf.rz * (ps * 6.8));
            pad.rotation.y = pf.rotY;
            chunkGroup.add(pad);
          }

          // Cross Hammerhead Pier Cap Beam sitting flush beneath box-girder
          var capGeo = new THREE.BoxGeometry(22.4, capH, 3.1);
          disposableGeos.push(capGeo);
          var cap = new THREE.Mesh(capGeo, matConcrete);
          cap.position.set(pf.x, capBotY + capH * 0.5, pf.z);
          cap.rotation.y = pf.rotY;
          chunkGroup.add(cap);
        }

        // 3. Solid Reinforced Concrete Bridge Abutment Retaining Walls sealing land-to-bridge deck edges cleanly!
        for (var aiA = 1; aiA < steps; aiA++) {
          var prevWater = frames[aiA - 1].overRiverWater;
          var currWater = frames[aiA].overRiverWater;
          if (prevWater !== currWater) {
            var afAb = frames[aiA];
            var abH = Math.max(4.5, afAb.y + 3.6);
            var abGeo = new THREE.BoxGeometry(26.2, abH, 4.2);
            disposableGeos.push(abGeo);
            var abWall = new THREE.Mesh(abGeo, matDarkConcrete);
            abWall.position.set(afAb.x, afAb.y - abH * 0.5 - 0.45, afAb.z);
            abWall.rotation.y = afAb.rotY;
            chunkGroup.add(abWall);
            // Flared concrete wing walls on both riverbanks
            [-1, 1].forEach(function (ws) {
              var wgGeo = new THREE.BoxGeometry(1.8, abH * 0.88, 9.5);
              disposableGeos.push(wgGeo);
              var wg = new THREE.Mesh(wgGeo, matConcrete);
              wg.position.set(
                afAb.x + afAb.rx * (ws * (ROAD_HALF_W + 1.8)),
                afAb.y - abH * 0.46,
                afAb.z + afAb.rz * (ws * (ROAD_HALF_W + 1.8))
              );
              wg.rotation.y = afAb.rotY + ws * 0.22;
              chunkGroup.add(wg);
            });
          }
        }
      }

      // 5D. RIVER BRIDGE SPECIAL STRUCTURES (Box-Girder, Grounded Piers, Tied Arches / Cable-Stayed Pylons & Wide River!)
      if (zone.type === "river_bridge") {
        buildEngineeredBridgeStructure(false);

        // Tall Soaring Cable-Stayed Pylons OR Engineered Bowstring Red Steel Arches over elevated water span!
        if (midFrame.overRiverWater) {
          if (zone.archStyle === "cable") {
            // Iconic Cable-Stayed Bridge Twin White A/H-Frame Pylons + Taut Stay-Cable Harps
            var pfMid = frames[Math.floor(steps * 0.5)];
            var pylonBaseY = -3.8;
            var pylonTopY = pfMid.y + 33.5;
            var pylonH = pylonTopY - pylonBaseY;
            for (var ts = -1; ts <= 1; ts += 2) {
              var latOff = ts * (ROAD_HALF_W + 0.92);
              var px = pfMid.x + pfMid.rx * latOff;
              var pz = pfMid.z + pfMid.rz * latOff;
              // Massive pier-pylon tower rising continuously from riverbed through deck to spire!
              var twGeo = new THREE.BoxGeometry(1.85, pylonH, 2.5);
              disposableGeos.push(twGeo);
              var tw = new THREE.Mesh(twGeo, matBridgeSteel);
              tw.position.set(px, pylonBaseY + pylonH * 0.5, pz);
              tw.rotation.y = pfMid.rotY;
              chunkGroup.add(tw);

              // Glowing red aviation warning beacon on pylon tip
              var bcnGeo = new THREE.SphereGeometry(0.45, 8, 8);
              disposableGeos.push(bcnGeo);
              var bcn = new THREE.Mesh(bcnGeo, matBeaconRed);
              bcn.position.set(px, pylonTopY + 0.45, pz);
              chunkGroup.add(bcn);

              // Symmetrical fan of 8 taut white-sheathed stay-cables anchored flush into deck edge!
              for (var ci = -4; ci <= 4; ci++) {
                if (ci === 0) continue;
                var anchorIdx = Math.max(1, Math.min(steps - 1, Math.floor(steps * 0.5) + ci * 2));
                var af = frames[anchorIdx];
                var cableTopY = pylonTopY - 2.4 - (Math.abs(ci) - 1) * 1.9;
                var ax = af.x + af.rx * (ts * (ROAD_HALF_W + 0.72));
                var ay = af.y + 0.92;
                var az = af.z + af.rz * (ts * (ROAD_HALF_W + 0.72));
                var cableLen = Math.hypot(ax - px, ay - cableTopY, az - pz);
                var cGeo = new THREE.CylinderGeometry(0.085, 0.085, cableLen, 6);
                disposableGeos.push(cGeo);
                var cable = new THREE.Mesh(cGeo, matBridgeCable);
                cable.position.set((px + ax) * 0.5, (cableTopY + ay) * 0.5, (pz + az) * 0.5);
                cable.quaternion.setFromUnitVectors(
                  new THREE.Vector3(0, 1, 0),
                  new THREE.Vector3(ax - px, ay - cableTopY, az - pz).normalize()
                );
                chunkGroup.add(cable);
              }
            }
            // Twin Architectural Portal Crossbars connecting the pylons high above the highway
            [pylonTopY - 3.6, pylonTopY - 12.2].forEach(function (cy) {
              var crossGeo = new THREE.BoxGeometry(25.4, 1.85, 2.2);
              disposableGeos.push(crossGeo);
              var cross = new THREE.Mesh(crossGeo, matBridgeSteel);
              cross.position.set(pfMid.x, cy, pfMid.z);
              cross.rotation.y = pfMid.rotY;
              chunkGroup.add(cross);
            });
          } else {
            // Engineered Tied-Arch (Bowstring) Crimson-Red Steel Bridge with Concrete Springer Blocks & Overhead K-Bracing!
            var archLat = ROAD_HALF_W + 0.72;
            for (var as = -1; as <= 1; as += 2) {
              var archPts = [];
              for (var ai = 1; ai <= steps - 1; ai++) {
                var af2 = frames[ai];
                var u = (ai - 1) / (steps - 2);
                var archH = Math.sin(u * Math.PI) * 19.0;
                archPts.push(new THREE.Vector3(
                  af2.x + af2.rx * (as * archLat),
                  af2.y + 0.85 + archH,
                  af2.z + af2.rz * (as * archLat)
                ));
                // Vertical steel hanger cables anchored into outer deck edge beam
                if (ai > 1 && ai < steps - 1 && ai % 2 === 0 && archH > 2.4) {
                  var rodGeo = new THREE.CylinderGeometry(0.10, 0.10, archH, 6);
                  disposableGeos.push(rodGeo);
                  var rod = new THREE.Mesh(rodGeo, matBridgeCable);
                  rod.position.set(
                    af2.x + af2.rx * (as * archLat),
                    af2.y + 0.85 + archH * 0.5,
                    af2.z + af2.rz * (as * archLat)
                  );
                  chunkGroup.add(rod);
                }
              }
              var archCurve = new THREE.CatmullRomCurve3(archPts);
              var archTube = new THREE.TubeGeometry(archCurve, 28, 0.62, 8, false);
              addGeoMesh(archTube, matBridgeArchRed, false);

              // Heavy Concrete Arch-Springer Thrust Blocks anchoring both ends of the red arch into the bridge girder!
              [frames[1], frames[steps - 1]].forEach(function (sfEnd) {
                var sbGeo = new THREE.BoxGeometry(1.75, 2.2, 3.6);
                disposableGeos.push(sbGeo);
                var sb = new THREE.Mesh(sbGeo, matConcrete);
                sb.position.set(sfEnd.x + sfEnd.rx * (as * archLat), sfEnd.y + 0.35, sfEnd.z + sfEnd.rz * (as * archLat));
                sb.rotation.y = sfEnd.rotY;
                chunkGroup.add(sb);
              });
            }
            // Overhead Steel Lateral Wind-Bracing Struts connecting Left & Right Arch Ribs!
            [5, 8, 10, 12, 15].forEach(function (bi2) {
              var bf = frames[bi2];
              var u2 = (bi2 - 1) / (steps - 2);
              var bh = Math.sin(u2 * Math.PI) * 19.0;
              if (bh > 11.5) {
                var strutGeo = new THREE.BoxGeometry(archLat * 2 + 0.6, 0.72, 0.72);
                disposableGeos.push(strutGeo);
                var strut = new THREE.Mesh(strutGeo, matBridgeArchRed);
                strut.position.set(bf.x, bf.y + 0.85 + bh, bf.z);
                strut.rotation.y = bf.rotY;
                chunkGroup.add(strut);
              }
            });
          }

          // River fishing boat drifting gently beneath the bridge
          var bGrp = buildCoastalBoat();
          bGrp.position.set(midFrame.x + midFrame.rx * 48, -0.08, midFrame.z + midFrame.rz * 48);
          bGrp.rotation.y = midFrame.rotY + 0.4;
          chunkGroup.add(bGrp);
          chunkBoats.push({ mesh: bGrp, baseY: -0.08, phase: chunkIdx * 1.7 });
        }

        // Continuous Wide Sparkling Curved River Water + Submerged Riverbed across EVERY chunk of the river bridge!
        // (Eliminates all skybox void & hard water edges!)
        var riverWaterRibbon = buildCurvedRibbonGeometry(frames, -340, 340, function (f) { return -f.y - 0.35; }, 16, 0.045, false);
        addGeoMesh(riverWaterRibbon, matRiverWater, false);
        var riverbedRibbon = buildCurvedRibbonGeometry(frames, -360, 360, function (f) { return -f.y - 3.6; }, 4, 0.02, false);
        addGeoMesh(riverbedRibbon, matRiverbed, false);

        // Smooth Continuous Terraced Riverbanks (NO sudden vertical cliff cutting across the river water!)
        var zStartS = zone.startKm * METERS_PER_KM;
        var zEndS = zone.endKm * METERS_PER_KM;
        var zSpan = Math.max(1, zEndS - zStartS);
        var bankProfile = function (f, t) {
          var u = Math.max(0, Math.min(1, (f.s - zStartS) / zSpan));
          // Smooth 0..1 water-channel mask: 0 on land approach ends, 1 across middle river span
          var enterRamp = smoothstep(0.08, 0.24, u);
          var exitRamp = 1.0 - smoothstep(0.76, 0.92, u);
          var waterMask = enterRamp * exitRamp;
          var riverY = t > 0.66 ? (-1.4 + (t - 0.66) * 14.0) : -3.4;
          var landY = (f.y - 0.55) * Math.max(0, 1 - t * 2.8) + Math.max(-0.2, 0.6 + t * 4.5) * Math.min(1, t * 2.0);
          return landY * (1 - waterMask) + riverY * waterMask + Math.sin(f.s * 0.025 + t * 4) * 0.45 * (1 - waterMask * 0.8);
        };
        addGeoMesh(buildCurvedTerrainSide(frames, -1, bankProfile), matPlainsGrass, true);
        addGeoMesh(buildCurvedTerrainSide(frames, 1, bankProfile), matPlainsGrass, true);
      }

      // 5E. PAMBAN OPEN-SEA CAUSEWAY BRIDGE (OCEAN ON BOTH SIDES!)
      else if (zone.type === "sea_bridge") {
        buildEngineeredBridgeStructure(true);

        // Massive Curved Open-Sea Ocean Surface stretching 420m on BOTH left and right sides!
        var openSeaRibbon = buildCurvedRibbonGeometry(frames, -420, 420, function (f) { return -f.y - 0.25; }, 22, 0.035, false);
        addGeoMesh(openSeaRibbon, matSeaWater, false);

        // Ships / fishing trawlers on both sides of the sea bridge!
        for (var sb = -1; sb <= 1; sb += 2) {
          var boat = buildCoastalBoat();
          boat.position.set(midFrame.x + midFrame.rx * (sb * (52 + rand() * 55)), 0.05, midFrame.z + midFrame.rz * (sb * (52 + rand() * 55)));
          boat.rotation.y = midFrame.rotY + sb * 0.7;
          chunkGroup.add(boat);
          chunkBoats.push({ mesh: boat, baseY: 0.05, phase: chunkIdx * 2.1 + sb });
        }
      }

      // 5F. MOUNTAIN ROCK TUNNEL (VAULTED ARCH + GLOWING AMBER LIGHTS + TOWERING GRANITE HILLS OVERHEAD!)
      else if (zone.type === "tunnel") {
        // Check which frame range in this chunk is inside the enclosed tunnel barrel
        var barrelFrames = [];
        for (var bi = 0; bi < frames.length; bi++) {
          if (frames[bi].inTunnelBarrel) barrelFrames.push(frames[bi]);
        }

        if (barrelFrames.length >= 2) {
          // 1. Vaulted Horse-Shoe Tunnel Concrete/Rock Interior Arch (12.6m half-width, 9.2m tall — massive bus clearance!)
          var archPts = [];
          var archSegs = 12;
          for (var ai = 0; ai <= archSegs; ai++) {
            var ang = Math.PI - (ai / archSegs) * Math.PI; // left floor -> crown -> right floor
            var ar = Math.cos(ang) * (ROAD_HALF_W + 1.55);
            var ay = Math.max(-0.1, Math.sin(ang) * 9.6);
            if (ai === 0) { ar = -(ROAD_HALF_W + 1.55); ay = -0.1; }
            if (ai === archSegs) { ar = (ROAD_HALF_W + 1.55); ay = -0.1; }
            archPts.push({ r: ar, y: ay });
          }
          addGeoMesh(buildExtrudedProfileGeometry(barrelFrames, archPts, 0.055), matTunnelLining, false);

          // 2. Sculpted Towering Mountain Ridge Massif arching right OVER the tunnel!
          var hillProfile = [];
          var hSegs = 10;
          for (var hi = 0; hi <= hSegs; hi++) {
            var u = hi / hSegs; // 0 (far left) -> 0.5 (peak over tunnel) -> 1 (far right)
            var hr = -145 + u * 290;
            var dome = Math.sin(u * Math.PI);
            var hy = -2.5 + dome * dome * 34 + (hi % 2 === 0 ? 2.4 : -1.2);
            // Guarantee mountain roof stays above tunnel vault (y >= 11.2 near center)
            if (Math.abs(hr) < 16) hy = Math.max(hy, 14.5 + (1 - Math.abs(hr) / 16) * 16);
            hillProfile.push({ r: hr, y: hy });
          }
          addGeoMesh(buildExtrudedProfileGeometry(barrelFrames, hillProfile, 0.025), matMountainRock, false);

          // 3. Glowing Warm Amber Sodium Tunnel Ceiling Luminaires every ~26m!
          for (var li = 1; li < barrelFrames.length - 1; li += 2) {
            var lf = barrelFrames[li];
            for (var ls = -1; ls <= 1; ls += 2) {
              var lampGeo = new THREE.BoxGeometry(0.65, 0.24, 3.2);
              disposableGeos.push(lampGeo);
              var lamp = new THREE.Mesh(lampGeo, matTunnelLight);
              lamp.position.set(lf.x + lf.rx * (ls * 4.8), lf.y + 8.65, lf.z + lf.rz * (ls * 4.8));
              lamp.rotation.y = lf.rotY;
              chunkGroup.add(lamp);
            }
          }

          // 4. Concrete Monumental Tunnel Portals at Entrance & Exit!
          var firstB = barrelFrames[0];
          var lastB = barrelFrames[barrelFrames.length - 1];
          if (firstB.tunnelProgress < 0.08) {
            addTunnelPortal(chunkGroup, disposableGeos, firstB, zone.name, zone.tamil);
          }
          if (lastB.tunnelProgress > 0.92) {
            addTunnelPortal(chunkGroup, disposableGeos, lastB, zone.name + " EXIT", "DAYLIGHT AHEAD • DRIVE SAFE");
          }
        }

        // Flanking steep realistic craggy mountain slopes outside the barrel on approach/exit
        var tunnelSideProfile = function (f, t, latDist, sign, wx, wz) {
          var rn = hillRidgeNoise(wx, wz);
          var boost = f.inTunnelBarrel ? 64 : 44;
          return f.y - 0.8 + Math.pow(t, 0.74) * boost * (0.58 + rn * 0.78) + Math.sin(f.s * 0.032 + t * 5) * 3.2;
        };
        var tunnelHillColor = function (f, t, relH, slope, wx, wz) {
          var rn = hillRidgeNoise(wx * 1.5, wz * 1.5);
          var rockMix = smoothstep(0.24, 0.62, slope);
          var r = 0.22 + rn * 0.10, g = 0.42 + rn * 0.12, b = 0.19 + rn * 0.05;
          r = r * (1 - rockMix) + (0.37 + rn * 0.14) * rockMix;
          g = g * (1 - rockMix) + (0.35 + rn * 0.13) * rockMix;
          b = b * (1 - rockMix) + (0.32 + rn * 0.11) * rockMix;
          var hMix = smoothstep(0.55, 1.0, t) * 0.42;
          return [r * (1 - hMix) + 0.34 * hMix, g * (1 - hMix) + 0.46 * hMix, b * (1 - hMix) + 0.52 * hMix];
        };
        addGeoMesh(buildCurvedTerrainSide(frames, -1, tunnelSideProfile, tunnelHillColor), matRealisticHills, false);
        addGeoMesh(buildCurvedTerrainSide(frames, 1, tunnelSideProfile, tunnelHillColor), matRealisticHills, false);
      }

      // 5G. ECR BAY OF BENGAL / INDIAN OCEAN SEA COAST HIGHWAY!
      else if (zone.type === "sea_coast" || zone.type === "finish") {
        // North side (-1): Realistic Lush Green Coastal Hills & Granite Outcrops rising inland
        var northCoastProfile = function (f, t, latDist, sign, wx, wz) {
          var rn = hillRidgeNoise(wx, wz);
          return f.y - 0.35 + Math.pow(t, 0.85) * 36.0 * (0.45 + rn * 0.85) + Math.sin(f.s * 0.02 + t * 4) * 2.2;
        };
        var northCoastColor = function (f, t, relH, slope, wx, wz) {
          var rn = hillRidgeNoise(wx * 1.4, wz * 1.4);
          var rockMix = smoothstep(0.38, 0.72, slope);
          var r = 0.24 + rn * 0.11, g = 0.50 + rn * 0.12, b = 0.21 + rn * 0.05;
          r = r * (1 - rockMix) + (0.42 + rn * 0.12) * rockMix;
          g = g * (1 - rockMix) + (0.39 + rn * 0.11) * rockMix;
          b = b * (1 - rockMix) + (0.34 + rn * 0.10) * rockMix;
          var hMix = smoothstep(0.55, 1.0, t) * 0.38;
          return [r * (1 - hMix) + 0.34 * hMix, g * (1 - hMix) + 0.49 * hMix, b * (1 - hMix) + 0.56 * hMix];
        };
        addGeoMesh(buildCurvedTerrainSide(frames, -1, northCoastProfile, northCoastColor), matRealisticHills, false);

        // South side (+1): Reinforced Coastal Riprap Sea-Wall dropping onto Golden Sandy Beach & Submerged Seabed!
        var beachProfile = function (f, t) {
          if (t < 0.14) return f.y - 0.45 - (t / 0.14) * 1.65;
          if (t < 0.34) return 0.42 - ((t - 0.14) / 0.20) * 0.75; // Golden dry-to-wet sandy beach sloping to water!
          return -0.35 - (t - 0.34) * 2.2; // Submerged seabed
        };
        addGeoMesh(buildCurvedTerrainSide(frames, 1, beachProfile), matBeachSand, false);

        // Vast Shimmering Turquoise Ocean / Sea Plane stretching 480m to the South horizon!
        var oceanRibbon = buildCurvedRibbonGeometry(frames, ROAD_HALF_W + 22, ROAD_HALF_W + 480, function (f) { return -f.y + 0.05; }, 16, 0.03);
        addGeoMesh(oceanRibbon, matSeaWater, false);

        // Animated White Rolling Surf Foam Lines hugging the curved beach shore!
        for (var fi = 0; fi < 2; fi++) {
          var foamOff = ROAD_HALF_W + 25 + fi * 12;
          var foamGeo = buildCurvedRibbonGeometry(frames, foamOff, foamOff + 3.8, function (f) { return -f.y + 0.11; }, 1, 0.05);
          disposableGeos.push(foamGeo);
          var foamMesh = new THREE.Mesh(foamGeo, matSurfFoam);
          chunkGroup.add(foamMesh);
          chunkFoams.push({ mesh: foamMesh, baseX: foamMesh.position.x, baseZ: foamMesh.position.z, nx: midFrame.rx, nz: midFrame.rz, phase: chunkIdx * 0.8 + fi * 2.2 });
        }

        // Moored Tamil Nadu Coastal Fishing Boat gently bobbing on the sea waves!
        if (chunkIdx % 2 === 0) {
          var seaBoat = buildCoastalBoat();
          var bDist = ROAD_HALF_W + 58 + rand() * 48;
          seaBoat.position.set(midFrame.x + midFrame.rx * bDist, 0.22, midFrame.z + midFrame.rz * bDist);
          seaBoat.rotation.y = midFrame.rotY + 0.65;
          chunkGroup.add(seaBoat);
          chunkBoats.push({ mesh: seaBoat, baseY: 0.22, phase: chunkIdx * 1.3 });
        }

        // Iconic Red-and-White Striped Coastal Lighthouse every ~6 KM along sea stretches!
        if (chunkIdx % 3 === 1) {
          var lh = buildCoastalLighthouse();
          lh.position.set(midFrame.x + midFrame.rx * (ROAD_HALF_W + 17), 0.5, midFrame.z + midFrame.rz * (ROAD_HALF_W + 17));
          chunkGroup.add(lh);
        }
      }

      // 5H. REALISTIC MULTI-OCTAVE SCULPTED HILLS, TEA ESTATES, GRANITE GHATS & MISTY PEAKS!
      else {
        var isHillStation = (zone.type === "hill_station");
        var isForest = (zone.type === "forest");
        var isHillsBend = (zone.type === "hills_bend");
        var isTeaHills = isHillStation && (zone.hillStyle === "ooty" || zone.hillStyle === "valparai" || zone.hillStyle === "yercaud");
        var peakHeight = isHillStation ? 96.0 : (isHillsBend ? 62.0 : (isForest ? 54.0 : 18.0));

        // Realistic asymmetric mountain ghat profile:
        // On high hill stations, Left (-1) rises dramatically into soaring terraced peaks & granite cliffs,
        // while Right (+1) drops into a scenic misty valley before rising into distant blue mountain ranges!
        var realisticHillProfile = function (f, t, latDist, sign, wx, wz) {
          var rn = hillRidgeNoise(wx, wz);
          var rn2 = hillRidgeNoise(wx * 1.9 + 140, wz * 1.9 - 90);
          if (isHillStation) {
            if (sign < 0) {
              // Towering Nilgiri / Palani / Anamalai terraced cliffside mountain rising up to ~105m!
              var baseRise = Math.pow(t, 0.78) * peakHeight * (0.58 + rn * 0.78);
              var terrace = isTeaHills ? Math.sin(t * 28.0 + rn * 5.0) * 1.15 * smoothstep(0.06, 0.55, t) : 0;
              var ridgeBump = (rn2 - 0.35) * 14.0 * smoothstep(0.10, 0.75, t);
              return f.y - 0.35 + baseRise + terrace + ridgeBump;
            } else {
              // Dramatic panoramic hill-station valley plunge (-14m) rising into sweeping layered blue ranges (+74m) in distance!
              var valleyDip = -Math.sin(Math.min(1, t / 0.38) * Math.PI) * 14.5 * smoothstep(0.02, 0.14, t);
              var farRange = Math.pow(Math.max(0, (t - 0.24) / 0.76), 1.05) * (peakHeight * 0.88) * (0.52 + rn * 0.85);
              var teaWave = isTeaHills ? Math.sin(t * 24.0 + rn * 4.5) * 0.95 * smoothstep(0.08, 0.65, t) : 0;
              return f.y - 0.35 + valleyDip + farRange + teaWave;
            }
          }
          if (isHillsBend || isForest) {
            // Layered rolling Western/Eastern Ghats foothills with rocky crests & natural gullies!
            var climb = Math.pow(t, 0.86) * peakHeight * (0.45 + rn * 0.85);
            var gully = Math.sin(f.s * 0.015 + sign * 1.7 + rn * 3.8) * 5.2 * smoothstep(0.08, 0.65, t);
            return f.y - 0.35 + climb + gully;
          }
          // Gentle scenic Tamil Nadu countryside undulations with distant hillocks
          var gentle = Math.pow(t, 0.95) * peakHeight * (0.35 + rn * 0.85);
          return f.y - 0.35 + gentle;
        };

        // Natural elevation + slope + biome vertex coloring (laterite road-cut -> emerald tea/shola -> weathered granite cliff -> misty blue peaks!)
        var hillColorFn = function (f, t, relH, slope, wx, wz) {
          var rn = hillRidgeNoise(wx * 1.6, wz * 1.6);
          // 1. Base vegetation palette
          var r = 0.28, g = 0.56, b = 0.24;
          if (isTeaHills) {
            // Lush sunlit Nilgiri / Valparai / Yercaud terraced emerald tea-leaf & coffee greens!
            var stripe = 0.5 + 0.5 * Math.sin(t * 32.0 + rn * 4.0);
            r = 0.20 + stripe * 0.12 + rn * 0.05;
            g = 0.52 + stripe * 0.16 + rn * 0.06;
            b = 0.18 + stripe * 0.05;
          } else if (isHillStation || isForest) {
            // Deep cool shola & pine mountain forest greens
            r = 0.15 + rn * 0.10;
            g = 0.38 + rn * 0.14;
            b = 0.18 + rn * 0.06;
          } else if (isHillsBend) {
            r = 0.24 + rn * 0.12;
            g = 0.46 + rn * 0.13;
            b = 0.20 + rn * 0.06;
          } else {
            r = 0.30 + rn * 0.10;
            g = 0.55 + rn * 0.11;
            b = 0.24 + rn * 0.06;
          }

          // 2. Warm red Tamil Nadu laterite & earthy rock road-cut right beside ghat shoulder
          if (t < 0.12 && (isHillStation || isHillsBend || isForest)) {
            var cutMix = (1 - t / 0.12) * 0.58;
            r = r * (1 - cutMix) + 0.48 * cutMix;
            g = g * (1 - cutMix) + 0.34 * cutMix;
            b = b * (1 - cutMix) + 0.23 * cutMix;
          }

          // 3. Exposed weathered Western/Eastern Ghats granite cliffs on steep slopes!
          var rockMix = smoothstep(0.36, 0.72, slope);
          if (rockMix > 0.01) {
            var rCol = 0.38 + rn * 0.14;
            var gCol = 0.36 + rn * 0.13;
            var bCol = 0.33 + rn * 0.11;
            r = r * (1 - rockMix) + rCol * rockMix;
            g = g * (1 - rockMix) + gCol * rockMix;
            b = b * (1 - rockMix) + bCol * rockMix;
          }

          // 4. Atmospheric Nilgiri blue-green mountain mist & depth on high distant ridges!
          var hazeMix = smoothstep(0.50, 1.0, t) * (isHillStation ? 0.55 : 0.38) + smoothstep(45, 110, relH) * 0.22;
          hazeMix = Math.min(0.68, hazeMix);
          if (hazeMix > 0.01) {
            var hR = isHillStation ? 0.36 : 0.32;
            var hG = isHillStation ? 0.52 : 0.46;
            var hB = isHillStation ? 0.58 : 0.52;
            r = r * (1 - hazeMix) + hR * hazeMix;
            g = g * (1 - hazeMix) + hG * hazeMix;
            b = b * (1 - hazeMix) + hB * hazeMix;
          }
          return [r, g, b];
        };

        addGeoMesh(buildCurvedTerrainSide(frames, -1, realisticHillProfile, hillColorFn), matRealisticHills, false);
        addGeoMesh(buildCurvedTerrainSide(frames, 1, realisticHillProfile, hillColorFn), matRealisticHills, false);

        // Drifting Translucent Mountain Valley Mist Clouds floating along Hill Station valleys & ridges!
        if (isHillStation || (isForest && chunkIdx % 2 === 0)) {
          var mistCount = isHillStation ? (isMobile ? 2 : 4) : 2;
          for (var hmi = 0; hmi < mistCount; hmi++) {
            var mf = frames[Math.min(steps, Math.floor((hmi + 0.5) * (steps / mistCount)))];
            var mSide = (hmi % 2 === 0) ? 1 : -1;
            var mLat = ROAD_HALF_W + 42 + hmi * 28;
            var mGeo = new THREE.DodecahedronGeometry(isHillStation ? 14.5 : 10.5, 1);
            disposableGeos.push(mGeo);
            var mCloud = new THREE.Mesh(mGeo, matMist);
            mCloud.scale.set(2.4, 0.45, 1.7);
            var mBaseY = mf.y + (mSide > 0 ? 4.0 : 24.0) + (hmi % 2) * 8.5;
            mCloud.position.set(mf.x + mf.rx * (mSide * mLat), mBaseY, mf.z + mf.rz * (mSide * mLat));
            chunkGroup.add(mCloud);
            chunkMists.push({ mesh: mCloud, baseY: mBaseY, phase: chunkIdx * 0.7 + hmi * 1.9 });
          }
        }

        // Authentic Tamil Nadu Yellow-and-Black Ghat Parapet Guard Blocks along high-altitude hill-station drop-offs!
        if (isHillStation) {
          var paraGeo = new THREE.BoxGeometry(0.65, 0.85, 1.85);
          disposableGeos.push(paraGeo);
          for (var gpi = 0; gpi < steps; gpi += 2) {
            var gpf = frames[gpi];
            var paraMesh = new THREE.Mesh(paraGeo, (gpi % 4 === 0) ? matGhatParapetY : matGhatParapetB);
            paraMesh.position.set(
              gpf.x + gpf.rx * (ROAD_HALF_W + 0.55),
              gpf.y + 0.42,
              gpf.z + gpf.rz * (ROAD_HALF_W + 0.55)
            );
            paraMesh.rotation.y = gpf.rotY;
            chunkGroup.add(paraMesh);
          }
        }
      }

      // 5I. GPU-INSTANCED ROADSIDE TREES, HIGH-ALTITUDE PINE/EUCALYPTUS CONIFERS & COCONUT PALMS
      if (zone.type !== "sea_bridge") {
        var treeList = [];
        var palmList = [];
        var pineList = [];
        var boulderList = [];
        var isDenseForest = (zone.type === "forest");
        var isHillSt = (zone.type === "hill_station");
        var isCoast = (zone.type === "sea_coast" || zone.type === "finish");
        var stepInc = (isDenseForest || isHillSt) ? 1 : 2;
        var rowsPerSide = (isDenseForest || isHillSt) ? (isMobile ? 3 : 4) : (isMobile ? 1 : 2);

        for (var ti = 0; ti < steps; ti += stepInc) {
          var tf = frames[ti];
          if (tf.inTunnelBarrel || tf.overRiverWater) continue;

          for (var side = -1; side <= 1; side += 2) {
            // On sea coast, South side (+1) has iconic beach coconut palms along the shore only!
            if (isCoast && side === 1) {
              if (ti % 2 === 0) {
                var palmLat = ROAD_HALF_W + 7.5 + rand() * 8.0;
                palmList.push({
                  x: tf.x + tf.rx * palmLat,
                  y: Math.max(0.35, tf.y - 1.25),
                  z: tf.z + tf.rz * palmLat,
                  s: 0.92 + rand() * 0.42,
                  r: rand() * Math.PI * 2
                });
              }
              continue;
            }

            for (var rIdx = 0; rIdx < rowsPerSide; rIdx++) {
              var lat = ROAD_HALF_W + 5.5 + rIdx * ((isDenseForest || isHillSt) ? 11.5 : 14.0) + rand() * 6.5;
              var latT = Math.min(1, Math.pow((lat - ROAD_HALF_W) / 335, 1 / 1.82));
              var px = tf.x + tf.rx * (side * lat) + (rand() - 0.5) * 4.5;
              var pz = tf.z + tf.rz * (side * lat) + (rand() - 0.5) * 4.5;
              var rn = hillRidgeNoise(px, pz);
              var estY = tf.y - 0.25 + (isHillSt
                ? (side < 0 ? Math.pow(latT, 0.78) * 96.0 * (0.58 + rn * 0.78) : -Math.sin(Math.min(1, latT / 0.38) * Math.PI) * 14.5 * smoothstep(0.02, 0.14, latT))
                : Math.pow(latT, 0.86) * (isDenseForest ? 54 : 32) * (0.45 + rn * 0.85));
              var sc = ((isDenseForest || isHillSt) ? 0.98 : 0.82) + rand() * 0.68;

              if (isHillSt) {
                // High-altitude Nilgiri / Palani / Shevaroy hill stations feature tall Eucalyptus & Pine conifers + Shola broadleaf!
                if (rand() < 0.72) {
                  pineList.push({ x: px, y: estY, z: pz, s: sc * 1.15, r: rand() * Math.PI * 2 });
                } else {
                  treeList.push({ x: px, y: estY, z: pz, s: sc, r: rand() * Math.PI * 2 });
                }
              } else if (isCoast || rand() < (isDenseForest ? 0.20 : 0.44)) {
                palmList.push({ x: px, y: estY, z: pz, s: sc, r: rand() * Math.PI * 2 });
              } else {
                treeList.push({ x: px, y: estY, z: pz, s: sc, r: rand() * Math.PI * 2 });
              }
            }
            if ((isDenseForest || isHillSt || zone.type === "tunnel" || zone.type === "hills_bend") && rand() < 0.38) {
              var bLat = ROAD_HALF_W + 4.8 + rand() * 14;
              boulderList.push({
                x: tf.x + tf.rx * (side * bLat),
                y: tf.y + 0.4,
                z: tf.z + tf.rz * (side * bLat),
                s: 0.72 + rand() * 1.55,
                r: rand() * Math.PI * 2
              });
            }
          }
        }

        if (pineList.length > 0) {
          var piCount = pineList.length;
          var piTrunk = new THREE.InstancedMesh(geoPineTrunk, matBark, piCount);
          var piT1 = new THREE.InstancedMesh(geoPineTier1, matPineFoliage, piCount);
          var piT2 = new THREE.InstancedMesh(geoPineTier2, matPineFoliage, piCount);
          var piT3 = new THREE.InstancedMesh(geoPineTier3, matPineFoliage, piCount);
          var pineTints = [0x1c4b30, 0x225c39, 0x183f2c, 0x2a6640, 0x1f4f38];
          for (var pii = 0; pii < piCount; pii++) {
            var pp2 = pineList[pii];
            var sy2 = pp2.s * (0.90 + (pii % 4) * 0.08);
            dummy.position.set(pp2.x, pp2.y + 4.2 * sy2, pp2.z);
            dummy.rotation.set(0, pp2.r, 0);
            dummy.scale.set(pp2.s, sy2, pp2.s);
            dummy.updateMatrix();
            piTrunk.setMatrixAt(pii, dummy.matrix);

            dummy.position.set(pp2.x, pp2.y + 6.4 * sy2, pp2.z);
            dummy.updateMatrix();
            piT1.setMatrixAt(pii, dummy.matrix);

            dummy.position.set(pp2.x, pp2.y + 9.4 * sy2, pp2.z);
            dummy.updateMatrix();
            piT2.setMatrixAt(pii, dummy.matrix);

            dummy.position.set(pp2.x, pp2.y + 12.1 * sy2, pp2.z);
            dummy.updateMatrix();
            piT3.setMatrixAt(pii, dummy.matrix);

            tempColor.setHex(pineTints[pii % pineTints.length]);
            piT1.setColorAt(pii, tempColor);
            piT2.setColorAt(pii, tempColor);
            piT3.setColorAt(pii, tempColor);
          }
          [piTrunk, piT1, piT2, piT3].forEach(function (im) {
            im.instanceMatrix.needsUpdate = true;
            if (im.instanceColor) im.instanceColor.needsUpdate = true;
            im.frustumCulled = false;
          });
          chunkGroup.add(piTrunk, piT1, piT2, piT3);
        }

        if (treeList.length > 0) {
          var tCount = treeList.length;
          var tTrunk = new THREE.InstancedMesh(geoTreeTrunk, matBark, tCount);
          var tCrown1 = new THREE.InstancedMesh(geoTreeCrown1, matTreeCrown1, tCount);
          var tCrown2 = useOrganicNature ? null : new THREE.InstancedMesh(geoTreeCrown2, matTreeCrown2, tCount);
          var foliageTints = [0xe4edd4, 0xd4e4c2, 0xc7dab4, 0xebf0d2, 0xcfdcc0];
          for (var j = 0; j < tCount; j++) {
            var tp = treeList[j];
            if (useOrganicNature) {
              var sy = tp.s * (0.92 + (j % 4) * 0.07);
              dummy.position.set(tp.x, tp.y - 0.15, tp.z);
              dummy.rotation.set(0, tp.r, 0);
              dummy.scale.set(tp.s, sy, tp.s);
              dummy.updateMatrix();
              tTrunk.setMatrixAt(j, dummy.matrix);
              tCrown1.setMatrixAt(j, dummy.matrix);
              tempColor.setHex(foliageTints[j % foliageTints.length]);
              tCrown1.setColorAt(j, tempColor);
            } else {
              dummy.position.set(tp.x, tp.y + 2.6 * tp.s, tp.z);
              dummy.rotation.set(0, tp.r, 0);
              dummy.scale.set(tp.s, tp.s, tp.s);
              dummy.updateMatrix();
              tTrunk.setMatrixAt(j, dummy.matrix);

              dummy.position.set(tp.x, tp.y + 6.3 * tp.s, tp.z);
              dummy.scale.set(tp.s * 1.18, tp.s * 0.86, tp.s * 1.18);
              dummy.updateMatrix();
              tCrown1.setMatrixAt(j, dummy.matrix);

              dummy.position.set(tp.x + 0.8 * tp.s, tp.y + 7.9 * tp.s, tp.z - 0.6 * tp.s);
              dummy.scale.set(tp.s * 0.94, tp.s * 0.78, tp.s * 0.94);
              dummy.updateMatrix();
              tCrown2.setMatrixAt(j, dummy.matrix);

              tempColor.setHSL(0.35 + (j % 5) * 0.014, 0.56, 0.24 + (j % 4) * 0.035);
              tCrown1.setColorAt(j, tempColor);
            }
          }
          tTrunk.instanceMatrix.needsUpdate = true;
          tCrown1.instanceMatrix.needsUpdate = true;
          if (tCrown1.instanceColor) tCrown1.instanceColor.needsUpdate = true;
          tTrunk.frustumCulled = false;
          tCrown1.frustumCulled = false;
          chunkGroup.add(tTrunk, tCrown1);
          if (tCrown2) {
            tCrown2.instanceMatrix.needsUpdate = true;
            tCrown2.frustumCulled = false;
            chunkGroup.add(tCrown2);
          }
        }

        if (palmList.length > 0) {
          var pCount = palmList.length;
          var pTrunk = new THREE.InstancedMesh(geoPalmTrunk, matPalmBark, pCount);
          var pHead = new THREE.InstancedMesh(geoPalmHead, matPalmLeaf, pCount);
          var pTop = useOrganicNature ? null : new THREE.InstancedMesh(geoPalmTop, matTreeCrown2, pCount);
          for (var jp = 0; jp < pCount; jp++) {
            var pp = palmList[jp];
            if (useOrganicNature) {
              var psy = pp.s * (0.94 + (jp % 4) * 0.06);
              dummy.position.set(pp.x, pp.y - 0.15, pp.z);
              dummy.rotation.set(0, pp.r, 0);
              dummy.scale.set(pp.s, psy, pp.s);
              dummy.updateMatrix();
              pTrunk.setMatrixAt(jp, dummy.matrix);
              pHead.setMatrixAt(jp, dummy.matrix);
            } else {
              dummy.position.set(pp.x, pp.y + 5.5 * pp.s, pp.z);
              dummy.rotation.set(0.06, pp.r, 0.05);
              dummy.scale.set(pp.s, pp.s, pp.s);
              dummy.updateMatrix();
              pTrunk.setMatrixAt(jp, dummy.matrix);

              dummy.position.set(pp.x + 0.38 * pp.s, pp.y + 10.9 * pp.s, pp.z + 0.28 * pp.s);
              dummy.rotation.set(Math.PI, pp.r, 0);
              dummy.scale.set(pp.s, pp.s, pp.s);
              dummy.updateMatrix();
              pHead.setMatrixAt(jp, dummy.matrix);

              dummy.position.set(pp.x + 0.38 * pp.s, pp.y + 11.7 * pp.s, pp.z + 0.28 * pp.s);
              dummy.rotation.set(0, pp.r + 0.5, 0);
              dummy.scale.set(pp.s, pp.s, pp.s);
              dummy.updateMatrix();
              pTop.setMatrixAt(jp, dummy.matrix);
            }
          }
          pTrunk.instanceMatrix.needsUpdate = true;
          pHead.instanceMatrix.needsUpdate = true;
          pTrunk.frustumCulled = false;
          pHead.frustumCulled = false;
          chunkGroup.add(pTrunk, pHead);
          if (pTop) {
            pTop.instanceMatrix.needsUpdate = true;
            pTop.frustumCulled = false;
            chunkGroup.add(pTop);
          }
        }

        if (boulderList.length > 0) {
          var bInst = new THREE.InstancedMesh(geoBoulder, matMountainRock, boulderList.length);
          for (var jb = 0; jb < boulderList.length; jb++) {
            var bp = boulderList[jb];
            dummy.position.set(bp.x, bp.y, bp.z);
            dummy.rotation.set(bp.r, bp.r * 0.7, 0);
            dummy.scale.set(bp.s * 1.25, bp.s * 0.72, bp.s);
            dummy.updateMatrix();
            bInst.setMatrixAt(jb, dummy.matrix);
          }
          bInst.instanceMatrix.needsUpdate = true;
          bInst.frustumCulled = false;
          chunkGroup.add(bInst);
        }
      }

      // 5J. HIGHWAY COBRA-HEAD STREETLIGHTS (Only on Urban Expressways, NH-44, Town Streets & Bridges — skipped on Rural Villages, Forests & Tunnels!)
      var lampFrames = [];
      if (!isHillRoad && !isForestRoad && !isVillageRoad) {
        var lampStep = (isChennaiExp || isTownStreet) ? 4 : 5;
        for (var lmi = 2; lmi < steps; lmi += lampStep) {
          if (!frames[lmi].inTunnelBarrel) lampFrames.push(frames[lmi]);
        }
      }
      if (lampFrames.length > 0) {
        var lCount = lampFrames.length;
        var lPoles = new THREE.InstancedMesh(geoLampPole, matPole, lCount);
        var lArms = new THREE.InstancedMesh(geoLampArm, matPole, lCount);
        var lHead1 = new THREE.InstancedMesh(geoLampHead, matLampGlow, lCount);
        var lHead2 = new THREE.InstancedMesh(geoLampHead, matLampGlow, lCount);
        for (var li2 = 0; li2 < lCount; li2++) {
          var lf2 = lampFrames[li2];
          var poleOff = isUndivided2Lane ? -(lf2.halfW + 1.35) : 0;
          var pxL = lf2.x + lf2.rx * poleOff;
          var pzL = lf2.z + lf2.rz * poleOff;
          dummy.position.set(pxL, lf2.y + 5.3, pzL);
          dummy.rotation.set(0, lf2.rotY, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          lPoles.setMatrixAt(li2, dummy.matrix);

          dummy.position.set(pxL, lf2.y + 10.6, pzL);
          dummy.rotation.set(0, lf2.rotY + Math.PI * 0.5, 0);
          dummy.updateMatrix();
          lArms.setMatrixAt(li2, dummy.matrix);

          dummy.position.set(pxL + lf2.rx * 2.1, lf2.y + 10.46, pzL + lf2.rz * 2.1);
          dummy.updateMatrix();
          lHead1.setMatrixAt(li2, dummy.matrix);

          dummy.position.set(pxL - lf2.rx * (isUndivided2Lane ? -2.1 : 2.1), lf2.y + 10.46, pzL - lf2.rz * (isUndivided2Lane ? -2.1 : 2.1));
          dummy.updateMatrix();
          lHead2.setMatrixAt(li2, dummy.matrix);
        }
        lPoles.instanceMatrix.needsUpdate = true;
        lArms.instanceMatrix.needsUpdate = true;
        lHead1.instanceMatrix.needsUpdate = true;
        lHead2.instanceMatrix.needsUpdate = true;
        lPoles.frustumCulled = false;
        lArms.frustumCulled = false;
        lHead1.frustumCulled = false;
        lHead2.frustumCulled = false;
        chunkGroup.add(lPoles, lArms, lHead1, lHead2);
      }

      // 5J-2. AUTHENTIC MOUNTAIN GHAT CONVEX BLIND-TURN MIRRORS, HAIRPIN SIGNS & CLIFFSIDE SCENIC VIEWPOINT PULL-OUTS!
      if (isHillRoad && !midFrame.inTunnelBarrel) {
        // Convex red-and-white safety mirror at tightest bend in every hill chunk
        var mirF = frames[Math.floor(steps * 0.32)];
        var mirGrp = new THREE.Group();
        mirGrp.position.set(mirF.x + mirF.rx * (ROAD_HALF_W + 1.25), mirF.y, mirF.z + mirF.rz * (ROAD_HALF_W + 1.25));
        mirGrp.rotation.y = mirF.rotY;
        var mirPoleGeo = new THREE.CylinderGeometry(0.06, 0.07, 3.1, 8);
        var mirRimGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.12, 16);
        var mirFaceGeo = new THREE.CircleGeometry(0.45, 16);
        disposableGeos.push(mirPoleGeo, mirRimGeo, mirFaceGeo);
        var mirPole = new THREE.Mesh(mirPoleGeo, matRedStripe);
        mirPole.position.set(0, 1.55, 0);
        var mirRim = new THREE.Mesh(mirRimGeo, matRedStripe);
        mirRim.rotation.x = Math.PI / 2;
        mirRim.position.set(0, 2.95, 0);
        var mirFace = new THREE.Mesh(mirFaceGeo, matMirrorGlass);
        mirFace.position.set(0, 2.95, -0.07);
        mirFace.rotation.y = Math.PI;
        mirGrp.add(mirPole, mirRim, mirFace);
        chunkGroup.add(mirGrp);

        // Numbered Hairpin Bend / Sound Horn Ghat Signboard on uphill cliff side
        var hpNum = ((chunkIdx % 36) + 1);
        var hpTitle = zone.hillStyle === "kodaikanal" ? ("KODAI HAIRPIN " + hpNum) : (zone.hillStyle === "valparai" ? ("VALPARAI BEND " + hpNum + "/40") : ("OOTY HAIRPIN " + hpNum + "/36"));
        var hpBoardTex = makeSmallBoardTex("#facc15", "#0f172a", hpTitle, "SOUND HORN · DRIVE SLOW IN GHAT");
        var hpPostGeo = new THREE.CylinderGeometry(0.07, 0.08, 2.9, 6);
        var hpFaceGeo = new THREE.PlaneGeometry(2.8, 1.05);
        disposableGeos.push(hpPostGeo, hpFaceGeo);
        var hpF = frames[Math.floor(steps * 0.68)];
        var hpGrp = new THREE.Group();
        hpGrp.position.set(hpF.x - hpF.rx * (ROAD_HALF_W + 1.55), hpF.y, hpF.z - hpF.rz * (ROAD_HALF_W + 1.55));
        hpGrp.rotation.y = hpF.rotY + Math.PI;
        var hpPost = new THREE.Mesh(hpPostGeo, matPole);
        hpPost.position.set(0, 1.45, 0);
        var hpBoard = new THREE.Mesh(hpFaceGeo, new THREE.MeshBasicMaterial({ map: hpBoardTex, side: THREE.DoubleSide }));
        hpBoard.position.set(0, 2.55, 0);
        hpGrp.add(hpPost, hpBoard);
        chunkGroup.add(hpGrp);
      }

      // Scenic Valley / Ocean Cliff Viewpoint Lookout Balcony Pull-Out (Ooty, Kodaikanal, Yercaud, Valparai & ECR Coast!)
      if ((isHillRoad || isCoastRoad) && chunkIdx % 2 === 0 && !HERO_LANDMARK_CHUNKS[chunkIdx] && !midFrame.inTunnelBarrel) {
        var vpF = frames[Math.floor(steps * 0.55)];
        var vpGrp = new THREE.Group();
        vpGrp.position.set(vpF.x + vpF.rx * (ROAD_HALF_W + 5.8), vpF.y, vpF.z + vpF.rz * (ROAD_HALF_W + 5.8));
        vpGrp.rotation.y = vpF.rotY;

        // Cantilevered paved stone viewing balcony + support piers plunging into valley
        var vpDeckGeo = new THREE.BoxGeometry(10.5, 0.65, 18.0);
        var vpPierGeo = new THREE.BoxGeometry(1.4, 14.0, 1.4);
        var vpRailGeo = new THREE.BoxGeometry(0.18, 1.05, 17.6);
        var vpRoofGeo = new THREE.ConeGeometry(3.4, 1.8, 6);
        var vpColGeo = new THREE.CylinderGeometry(0.12, 0.14, 3.1, 6);
        var vpBenchGeo = new THREE.BoxGeometry(0.65, 0.48, 2.2);
        var vpScopeGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.72, 8);
        disposableGeos.push(vpDeckGeo, vpPierGeo, vpRailGeo, vpRoofGeo, vpColGeo, vpBenchGeo, vpScopeGeo);

        var vpDeck = new THREE.Mesh(vpDeckGeo, matConcrete);
        vpDeck.position.set(0, -0.25, 0);
        vpGrp.add(vpDeck);
        [-6.5, 6.5].forEach(function (pzV) {
          var prV = new THREE.Mesh(vpPierGeo, matGraniteDark);
          prV.position.set(3.8, -7.2, pzV);
          vpGrp.add(prV);
        });
        // Valley-side safety viewing railing
        var vpRail = new THREE.Mesh(vpRailGeo, isHillRoad ? matWoodViewpoint : matWhiteTower);
        vpRail.position.set(5.05, 0.55, 0);
        vpGrp.add(vpRail);
        // Scenic Hill-Station Wooden Pagoda / Coastal Gazebo Shelter
        var vpRoof = new THREE.Mesh(vpRoofGeo, isHillRoad ? matTerracottaRoof : matCoastalBluePost);
        vpRoof.position.set(1.2, 3.85, -3.2);
        vpGrp.add(vpRoof);
        for (var vc = 0; vc < 4; vc++) {
          var angV = (vc / 4) * Math.PI * 2 + Math.PI / 4;
          var vCol = new THREE.Mesh(vpColGeo, matWoodViewpoint);
          vCol.position.set(1.2 + Math.cos(angV) * 2.1, 1.55, -3.2 + Math.sin(angV) * 2.1);
          vpGrp.add(vCol);
        }
        // Tourist Benches & Twin Brass Coin-Operated Viewpoint Telescopes
        [-3.2, 3.5].forEach(function (bzV) {
          var bV = new THREE.Mesh(vpBenchGeo, matWoodViewpoint);
          bV.position.set(2.2, 0.34, bzV);
          vpGrp.add(bV);
        });
        [1.5, 5.2].forEach(function (tzV) {
          var tPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.25, 6), matPole);
          tPost.position.set(4.35, 0.65, tzV);
          var tScope = new THREE.Mesh(vpScopeGeo, matGoldEmblem);
          tScope.rotation.z = Math.PI * 0.45;
          tScope.position.set(4.52, 1.32, tzV);
          vpGrp.add(tPost, tScope);
        });
        // Bold Regional Viewpoint Signboard
        var vpName = zone.hillStyle === "ooty" ? "OOTY DODDABETTA VIEWPOINT"
          : (zone.hillStyle === "kodaikanal" ? "KODAI COAKER'S WALK POINT"
            : (zone.hillStyle === "valparai" ? "VALPARAI LOAM'S VIEWPOINT"
              : (zone.hillStyle === "yercaud" ? "YERCAUD PAGODA VIEWPOINT" : "ECR BAY OF BENGAL VIEWPOINT")));
        var vpSub = isHillRoad ? "STOP & ENJOY PANORAMIC VALLEY · TEA & SNACKS" : "SCENIC OCEAN LOOKOUT · BREEZE POINT";
        var vpSignTex = makeSmallBoardTex(isHillRoad ? "#0f766e" : "#0369a1", "#ffffff", vpName, vpSub);
        var vpSignGeo = new THREE.PlaneGeometry(4.4, 1.45);
        disposableGeos.push(vpSignGeo);
        var vpSign = new THREE.Mesh(vpSignGeo, new THREE.MeshBasicMaterial({ map: vpSignTex, side: THREE.DoubleSide }));
        vpSign.position.set(-1.5, 2.35, -7.8);
        vpSign.rotation.y = Math.PI;
        vpGrp.add(vpSign);
        chunkGroup.add(vpGrp);
      }

      // 5J-3. AUTHENTIC SOUTH INDIAN POLICE ZIG-ZAG CHECKPOST BARRICADES (Spaced wide so buses weave cleanly!)
      if (!isBridgeZone && zone.type !== "tunnel" && chunkIdx > 0 && (chunkIdx % 9 === 3 || chunkIdx === 2 || chunkIdx === 67 || chunkIdx === 120 || chunkIdx === 137)) {
        var barGeo = new THREE.BoxGeometry(3.8, 1.35, 0.18);
        var barLegGeo = new THREE.BoxGeometry(0.14, 1.42, 0.68);
        disposableGeos.push(barGeo, barLegGeo);
        // Staggered chicane: left lane barricade at step 6, right lane barricade 30m ahead at step 9 (wide open passable slot!)
        [{ idx: 6, lat: -5.4 }, { idx: 9, lat: 5.4 }].forEach(function (bc) {
          var bf = frames[bc.idx];
          if (!bf || bf.inTunnelBarrel) return;
          var bGrp = new THREE.Group();
          bGrp.position.set(bf.x + bf.rx * bc.lat, bf.y, bf.z + bf.rz * bc.lat);
          bGrp.rotation.y = bf.rotY;
          var bPanel = new THREE.Mesh(barGeo, matPoliceBarricade);
          bPanel.position.set(0, 0.86, 0);
          var legL = new THREE.Mesh(barLegGeo, matPole);
          legL.position.set(-1.75, 0.71, 0);
          var legR = new THREE.Mesh(barLegGeo, matPole);
          legR.position.set(1.75, 0.71, 0);
          bGrp.add(bPanel, legL, legR);
          chunkGroup.add(bGrp);
        });
      }

      // 5K. REFLECTIVE YELLOW/BLACK CHEVRON BEND SIGNS ON OUTER CURVE OF REAL BENDS!
      var chevFrames = [];
      for (var ci2 = 1; ci2 < steps; ci2 += 3) {
        var cf = frames[ci2];
        if (cf.inTunnelBarrel) continue;
        if (Math.abs(cf.curvature) > 0.0014) {
          // Outer side of the bend is opposite the curvature sign
          var outerSide = cf.curvature > 0 ? -1 : 1;
          chevFrames.push({ f: cf, side: outerSide });
        }
      }
      if (chevFrames.length > 0) {
        var chP = new THREE.InstancedMesh(geoChevPost, matPole, chevFrames.length);
        var chB = new THREE.InstancedMesh(geoChevBoard, matChevron, chevFrames.length);
        for (var cj = 0; cj < chevFrames.length; cj++) {
          var cItem = chevFrames[cj];
          var cff = cItem.f;
          var cx = cff.x + cff.rx * (cItem.side * (cff.halfW + 1.55));
          var cz = cff.z + cff.rz * (cItem.side * (cff.halfW + 1.55));
          dummy.position.set(cx, cff.y + 1.1, cz);
          dummy.rotation.set(0, cff.rotY, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          chP.setMatrixAt(cj, dummy.matrix);

          dummy.position.set(cx, cff.y + 2.35, cz);
          dummy.rotation.set(0, cff.rotY + Math.PI * 0.5, 0);
          dummy.updateMatrix();
          chB.setMatrixAt(cj, dummy.matrix);
        }
        chP.instanceMatrix.needsUpdate = true;
        chB.instanceMatrix.needsUpdate = true;
        chP.frustumCulled = false;
        chB.frustumCulled = false;
        chunkGroup.add(chP, chB);
      }

      // 5L. AUTHENTIC TAMIL NADU YELLOW-TOP KILOMETER MILESTONE STONES (Every 1 KM = 100m!)
      for (var kmOff = 0; kmOff < 2; kmOff++) {
        var kmNum = chunkIdx * 2 + kmOff;
        if (kmNum < 1 || kmNum > TOTAL_KM) continue;
        var kmFrame = frames[kmOff === 0 ? 0 : Math.floor(steps * 0.5)];
        if (kmFrame.inTunnelBarrel || isNearJunctionMouth(kmFrame, 1)) continue;
        var stGeo = new THREE.BoxGeometry(0.42, 1.55, 1.15);
        disposableGeos.push(stGeo);
        var stoneMat = new THREE.MeshStandardMaterial({ map: makeKmStoneTex(kmNum), roughness: 0.65 });
        var stMesh = new THREE.Mesh(stGeo, stoneMat);
        stMesh.position.set(
          kmFrame.x + kmFrame.rx * (kmFrame.halfW + 1.65),
          kmFrame.y + 0.78,
          kmFrame.z + kmFrame.rz * (kmFrame.halfW + 1.65)
        );
        stMesh.rotation.y = kmFrame.rotY + Math.PI * 0.5;
        chunkGroup.add(stMesh);
      }

      // 5M. MONUMENTAL GREEN NHAI OVERHEAD SIGN GANTRIES AT EVERY ZONE START & KM 0 / KM 500!
      if (chunkIdx === 0) {
        addHighwayGantryAtFrame(
          chunkGroup, disposableGeos, frames[2],
          "#065f46", "#facc15",
          "சென்னை 500 கி.மீ தமிழ்நாடு நெடுஞ்சாலை • CHENNAI TO KANYAKUMARI",
          "6-LANE EXPRESSWAY • VILLAGES • OOTY & KODAI GHATS • COAST • TEMPLES"
        );
      } else {
        for (var zi = 0; zi < FEATURE_ZONES.length; zi++) {
          var fz = FEATURE_ZONES[zi];
          var zStartS = fz.startKm * METERS_PER_KM;
          if (zStartS >= s0 && zStartS < s1 && fz.startKm > 0.5) {
            var gf = sampleRoad(Math.min(s1 - 10, zStartS + 18));
            if (!gf.inTunnelBarrel) {
              var gBg = fz.roadClass === "coastal_road" || fz.type === "sea_bridge" ? "#0369a1"
                : (fz.type === "tunnel" ? "#9a3412"
                  : (fz.roadClass === "village_road" ? "#15803d"
                    : (fz.roadClass === "town_street" ? "#7c2d12" : "#065f46")));
              addHighwayGantryAtFrame(
                chunkGroup, disposableGeos, gf,
                gBg, "#facc15",
                "KM " + Math.round(fz.startKm) + " • " + fz.name.toUpperCase(),
                fz.tamil + "  |  " + fz.sub
              );
            }
          }
        }
      }

      // KM 500 Grand Finish Arch & Coastal Victory Turnaround Plaza!
      if (chunkIdx === TOTAL_CHUNKS - 1) {
        addHighwayGantryAtFrame(
          chunkGroup, disposableGeos, frames[steps - 3],
          "#b45309", "#fef08a",
          "KM 500 • CHENNAI TO KANYAKUMARI CAPE COMORIN COMPLETE!",
          "TAMIL NADU OPEN-WORLD ROAD NETWORK • INDIAN OCEAN TERMINUS"
        );
      }

      // 5N-0. ZONE-AUTHENTIC REGIONAL ARCHITECTURE & ROADSIDE ENVIRONMENTS!
      // A) CHENNAI METROPOLITAN ZONE A (chunks 0-1): Parallel CMRL Metro Concrete Viaduct, FASTag Toll Plaza & Urban Towers!
      if (isChennaiExp) {
        var viaDeckGeo = new THREE.BoxGeometry(6.4, 1.45, 200);
        var viaPierGeo = new THREE.BoxGeometry(2.0, 11.5, 2.0);
        var viaCapGeo = new THREE.BoxGeometry(6.8, 1.1, 2.4);
        disposableGeos.push(viaDeckGeo, viaPierGeo, viaCapGeo);
        var vMid = frames[Math.floor(steps * 0.5)];
        var metroGrp = new THREE.Group();
        metroGrp.position.set(vMid.x - vMid.rx * (vMid.halfW + 12.5), vMid.y, vMid.z - vMid.rz * (vMid.halfW + 12.5));
        metroGrp.rotation.y = vMid.rotY;
        var vDeck = new THREE.Mesh(viaDeckGeo, matConcrete);
        vDeck.position.set(0, 11.8, 0);
        metroGrp.add(vDeck);
        for (var mpz = -84; mpz <= 84; mpz += 28) {
          var pierM = new THREE.Mesh(viaPierGeo, matDarkConcrete);
          pierM.position.set(0, 5.75, mpz);
          var capM = new THREE.Mesh(viaCapGeo, matConcrete);
          capM.position.set(0, 10.9, mpz);
          metroGrp.add(pierM, capM);
        }
        // Urban Chennai IT/Commercial Glass Buildings behind the metro viaduct
        var bldGeo = new THREE.BoxGeometry(16, 26, 22);
        disposableGeos.push(bldGeo);
        for (var cbi2 = 0; cbi2 < 3; cbi2++) {
          var cBld = new THREE.Mesh(bldGeo, cbi2 % 2 === 0 ? matHqGlass : matConcrete);
          cBld.position.set(-22, 13, -60 + cbi2 * 60);
          metroGrp.add(cBld);
        }
        chunkGroup.add(metroGrp);

        // Chennai FASTag Toll Plaza Canopy at chunk 1!
        if (chunkIdx === 1) {
          var tfToll = frames[10];
          var tollGrp = new THREE.Group();
          tollGrp.position.set(tfToll.x, tfToll.y, tfToll.z);
          tollGrp.rotation.y = tfToll.rotY;
          var tRoofG = new THREE.BoxGeometry(tfToll.halfW * 2 + 5.0, 1.35, 11.0);
          var tBoothG = new THREE.BoxGeometry(1.4, 3.8, 4.6);
          var tColG = new THREE.BoxGeometry(0.9, 6.4, 0.9);
          var tSignG = new THREE.PlaneGeometry(24.0, 2.2);
          disposableGeos.push(tRoofG, tBoothG, tColG, tSignG);
          var tRoof = new THREE.Mesh(tRoofG, matPetrolBlue);
          tRoof.position.set(0, 6.6, 0);
          var tSign = new THREE.Mesh(tSignG, new THREE.MeshBasicMaterial({
            map: makeSmallBoardTex("#1d4ed8", "#ffffff", "CHENNAI NH-44 FASTag TOLL PLAZA", "சென்னை சுங்கச்சாவடி • DRIVE SLOW"),
            side: THREE.DoubleSide
          }));
          tSign.position.set(0, 6.6, -5.6);
          tSign.rotation.y = Math.PI;
          tollGrp.add(tRoof, tSign);
          [-tfToll.halfW - 1.2, 0, tfToll.halfW + 1.2].forEach(function (bx) {
            var booth = new THREE.Mesh(tBoothG, matWhiteTower);
            booth.position.set(bx, 1.9, 0);
            var colT = new THREE.Mesh(tColG, matConcrete);
            colT.position.set(bx, 3.2, 0);
            tollGrp.add(booth, colT);
          });
          chunkGroup.add(tollGrp);
        }
      }

      // B) RURAL VILLAGE ROADS (Villupuram, Thanjavur Delta, Pollachi, Nagercoil):
      //    Lush Flooded Paddy Fields + GPU-Instanced Banana Plantations + Roadside Cattle + Pillaiyar Shrine!
      if (isVillageRoad && !HERO_LANDMARK_CHUNKS[chunkIdx]) {
        var banList = [];
        for (var vfi = 2; vfi < steps - 1; vfi += 3) {
          var vf = frames[vfi];
          for (var vs = -1; vs <= 1; vs += 2) {
            if (isNearJunctionMouth(vf, vs)) continue;
            // Flooded lush green paddy terrace patch right alongside narrow village road!
            if (vfi % 6 === 2) {
              var padGeo = new THREE.PlaneGeometry(34, 44);
              padGeo.rotateX(-Math.PI / 2);
              disposableGeos.push(padGeo);
              var pad = new THREE.Mesh(padGeo, matPaddyField);
              pad.position.set(vf.x + vf.rx * (vs * (vf.halfW + 22)), vf.y - 0.12, vf.z + vf.rz * (vs * (vf.halfW + 22)));
              pad.rotation.y = vf.rotY;
              chunkGroup.add(pad);
            }
            // Banana plantation clumps lining rural village lanes!
            for (var bn = 0; bn < (isMobile ? 2 : 3); bn++) {
              var bLat = vf.halfW + 3.4 + bn * 3.8 + rand() * 1.8;
              banList.push({
                x: vf.x + vf.rx * (vs * bLat) + (rand() - 0.5) * 2.5,
                y: vf.y - 0.05,
                z: vf.z + vf.rz * (vs * bLat) + (rand() - 0.5) * 2.5,
                s: 0.85 + rand() * 0.45,
                r: rand() * Math.PI * 2
              });
            }
          }
        }
        if (banList.length > 0) {
          var banStemG = new THREE.CylinderGeometry(0.14, 0.22, 2.6, 5);
          var banLeafG = new THREE.ConeGeometry(1.7, 1.9, 6);
          disposableGeos.push(banStemG, banLeafG);
          var banStems = new THREE.InstancedMesh(banStemG, matMedianShrub, banList.length);
          var banLeaves = new THREE.InstancedMesh(banLeafG, matBananaLeaf, banList.length);
          for (var biB = 0; biB < banList.length; biB++) {
            var bpB = banList[biB];
            dummy.position.set(bpB.x, bpB.y + 1.2 * bpB.s, bpB.z);
            dummy.rotation.set(0, bpB.r, 0);
            dummy.scale.set(bpB.s, bpB.s, bpB.s);
            dummy.updateMatrix();
            banStems.setMatrixAt(biB, dummy.matrix);
            dummy.position.y = bpB.y + 2.75 * bpB.s;
            dummy.rotation.set(Math.PI, bpB.r, 0);
            dummy.updateMatrix();
            banLeaves.setMatrixAt(biB, dummy.matrix);
          }
          banStems.instanceMatrix.needsUpdate = true; banStems.frustumCulled = false;
          banLeaves.instanceMatrix.needsUpdate = true; banLeaves.frustumCulled = false;
          chunkGroup.add(banStems, banLeaves);
        }
      }

      // C) TOWN MARKET STREETS (Madurai, Tirunelveli, Kanyakumari Town):
      //    Dense Multi-Story Tamil Nadu Shopfronts, Silk/Halwa/Jigarthanda Boards & Awnings on BOTH Sides!
      if (isTownStreet && !HERO_LANDMARK_CHUNKS[chunkIdx]) {
        var shopTitles = [
          ["MADURAI SILK HOUSE", "மதுரை பட்டு மாளிகை"],
          ["IRUTTUKADAI HALWA", "திருநெல்வேலி அல்வா கடை"],
          ["FAMOUS JIGARTHANDA", "மதுரை ஜிகர்தண்டா"],
          ["HOTEL SARAVANA BHAVAN", "சைவ உணவகம் • டிபன் • காபி"],
          ["TN MEDICAL & STORES", "மருந்தகம் & பொது அங்காடி"]
        ];
        var shopBoxG = new THREE.BoxGeometry(9.5, 7.2, 13.5);
        var shopAwnG = new THREE.BoxGeometry(2.6, 0.22, 13.0);
        var shopBrdG = new THREE.PlaneGeometry(8.5, 1.55);
        disposableGeos.push(shopBoxG, shopAwnG, shopBrdG);
        for (var sti = 2; sti < steps - 1; sti += 4) {
          var stf = frames[sti];
          for (var sts = -1; sts <= 1; sts += 2) {
            if (isNearJunctionMouth(stf, sts)) continue;
            if (zone.type === "finish" && sts === 1) continue; // keep sea open on South side of Kanyakumari!
            var sGrp = new THREE.Group();
            sGrp.position.set(
              stf.x + stf.rx * (sts * (stf.halfW + 6.4)),
              stf.y,
              stf.z + stf.rz * (sts * (stf.halfW + 6.4))
            );
            sGrp.rotation.y = stf.rotY + (sts < 0 ? Math.PI : 0);
            var sb = new THREE.Mesh(shopBoxG, matVillageWalls[(chunkIdx + sti + (sts > 0 ? 1 : 0)) % matVillageWalls.length]);
            sb.position.set(0, 3.6, 0);
            var awn = new THREE.Mesh(shopAwnG, (sti % 8 === 2) ? matPetrolBlue : matPetrolOrange);
            awn.position.set(-5.6, 3.3, 0);
            awn.rotation.z = 0.25;
            var sPair = shopTitles[(chunkIdx + sti) % shopTitles.length];
            var brd = new THREE.Mesh(shopBrdG, new THREE.MeshBasicMaterial({
              map: makeSmallBoardTex((sti % 8 === 2) ? "#9a3412" : "#1e3a8a", "#ffffff", sPair[0], sPair[1]),
              side: THREE.DoubleSide
            }));
            brd.position.set(-4.85, 4.6, 0);
            brd.rotation.y = -Math.PI / 2;
            sGrp.add(sb, awn, brd);
            chunkGroup.add(sGrp);
          }
        }
      }

      // D) TIRUNELVELI–ARALVAIMOZHI WINDMILL PASS (KM 433–442, chunks 216–221): Giant Spinning Wind Turbines!
      if (chunkIdx >= 216 && chunkIdx <= 221) {
        var wtTowerG = new THREE.CylinderGeometry(0.45, 0.95, 34, 8);
        var wtBladeG = new THREE.BoxGeometry(0.55, 13.5, 0.22);
        disposableGeos.push(wtTowerG, wtBladeG);
        for (var wti = 0; wti < 2; wti++) {
          var wfT = frames[wti === 0 ? 6 : 14];
          var wSide = (wti + chunkIdx) % 2 === 0 ? -1 : 1;
          var wtGrp = new THREE.Group();
          wtGrp.position.set(wfT.x + wfT.rx * (wSide * (wfT.halfW + 34)), wfT.y + 2.0, wfT.z + wfT.rz * (wSide * (wfT.halfW + 34)));
          wtGrp.rotation.y = wfT.rotY;
          var twr = new THREE.Mesh(wtTowerG, matWhiteTower);
          twr.position.y = 17;
          var hub = new THREE.Group();
          hub.position.set(0, 34, 0.9);
          for (var wb = 0; wb < 3; wb++) {
            var blHolder = new THREE.Group();
            blHolder.rotation.z = (wb / 3) * Math.PI * 2;
            var bl = new THREE.Mesh(wtBladeG, matWhiteTower);
            bl.position.y = 6.75;
            blHolder.add(bl);
            hub.add(blHolder);
          }
          // Spin turbine rotor along Z via animatedHeliRotors-compatible wrapper!
          var spinWrap = new THREE.Group();
          spinWrap.rotation.x = Math.PI / 2;
          spinWrap.add(hub);
          hub.rotation.x = -Math.PI / 2;
          wtGrp.add(twr, spinWrap);
          chunkGroup.add(wtGrp);
          chunkRotors.push(hub);
        }
      }

      // 5N. ICONIC TAMIL NADU HERO LANDMARKS & LIVING ROADSIDE VILLAGES!
      var heroKey = HERO_LANDMARK_CHUNKS[chunkIdx] || null;
      if (heroKey) {
        buildTamilNaduHeroLandmark(
          heroKey, chunkGroup, disposableGeos, frames, midFrame,
          chunkMists, chunkRotors, chunkGates, chunkBoats
        );
      } else if (
        chunkIdx > 0 &&
        chunkIdx < TOTAL_CHUNKS - 2 &&
        zone.type !== "river_bridge" &&
        zone.type !== "sea_bridge" &&
        zone.type !== "tunnel" &&
        !isTownStreet &&
        (isVillageRoad || chunkIdx % 2 === 1)
      ) {
        // Living Tamil Nadu Village / Town settlement (dense on Rural Village Roads & spaced along highways!)
        buildRoadsideTamilVillage(chunkGroup, disposableGeos, frames, chunkIdx, zone, rand);
      }

      rootGroup.add(chunkGroup);
      // Freeze static world matrices on non-animated chunk meshes to slash per-frame Three.js matrix CPU overhead!
      var animSet = new Set();
      for (var cf2 = 0; cf2 < chunkFoams.length; cf2++) {
        animatedFoamStrips.push(chunkFoams[cf2]);
        if (chunkFoams[cf2] && chunkFoams[cf2].mesh) animSet.add(chunkFoams[cf2].mesh);
      }
      for (var cb2 = 0; cb2 < chunkBoats.length; cb2++) {
        animatedSeaBoats.push(chunkBoats[cb2]);
        if (chunkBoats[cb2] && chunkBoats[cb2].mesh) animSet.add(chunkBoats[cb2].mesh);
      }
      for (var cm2 = 0; cm2 < chunkMists.length; cm2++) {
        animatedMistClouds.push(chunkMists[cm2]);
        if (chunkMists[cm2] && chunkMists[cm2].mesh) animSet.add(chunkMists[cm2].mesh);
      }
      for (var cr2 = 0; cr2 < chunkRotors.length; cr2++) {
        animatedHeliRotors.push(chunkRotors[cr2]);
        if (chunkRotors[cr2]) animSet.add(chunkRotors[cr2]);
      }
      for (var cg2 = 0; cg2 < chunkGates.length; cg2++) {
        animatedHqGates.push(chunkGates[cg2]);
        if (chunkGates[cg2] && chunkGates[cg2].pivot) animSet.add(chunkGates[cg2].pivot);
      }
      if (typeof window !== "undefined" && window._tnWindmillRotors && window._tnWindmillRotors.length) {
        for (var wr = 0; wr < window._tnWindmillRotors.length; wr++) {
          if (window._tnWindmillRotors[wr]) animSet.add(window._tnWindmillRotors[wr]);
        }
      }
      var keepDynamic = new Set();
      animSet.forEach(function (obj) {
        var cur = obj;
        while (cur && cur !== rootGroup) {
          keepDynamic.add(cur);
          cur = cur.parent;
        }
        if (obj && typeof obj.traverse === "function") {
          obj.traverse(function (child) { keepDynamic.add(child); });
        }
      });
      chunkGroup.updateMatrixWorld(true);
      chunkGroup.traverse(function (node) {
        if (node !== chunkGroup && !keepDynamic.has(node)) {
          node.matrixAutoUpdate = false;
        }
      });

      return {
        index: chunkIdx,
        group: chunkGroup,
        geos: disposableGeos,
        foams: chunkFoams,
        boats: chunkBoats,
        mists: chunkMists,
        rotors: chunkRotors,
        gates: chunkGates
      };
    }

    // ==========================================================================
    // 5N-1. LIVING TAMIL NADU ROADSIDE VILLAGES, TEA SHOPS, PADDY FIELDS & FUEL
    // ==========================================================================
    function buildRoadsideTamilVillage(parent, geoList, frames, chunkIdx, zone, rand) {
      var midF = frames[Math.floor(frames.length * 0.5)];
      if (!midF || midF.inTunnelBarrel || midF.overRiverWater) return;
      // On sea coast, place village strictly on North landward side (-1); inland alternates nicely
      var vSide = (zone.type === "sea_coast" || zone.type === "finish") ? -1 : ((chunkIdx % 4 === 1) ? -1 : 1);
      var vInfo = VILLAGE_NAMES[chunkIdx % VILLAGE_NAMES.length];

      var vGrp = new THREE.Group();
      var baseLat = ROAD_HALF_W + 24;
      var baseY = midF.y + 0.25;
      vGrp.position.set(midF.x + midF.rx * (vSide * baseLat), baseY, midF.z + midF.rz * (vSide * baseLat));
      vGrp.rotation.y = midF.rotY + (vSide < 0 ? Math.PI : 0);

      // Leveled warm village earth plinth so houses & tea shop sit cleanly without floating on slopes!
      var plinthGeo = new THREE.BoxGeometry(44, 3.6, 78);
      geoList.push(plinthGeo);
      var plinth = new THREE.Mesh(plinthGeo, matPlainsGrass);
      plinth.position.set(8, -1.85, 0);
      vGrp.add(plinth);

      // 1. Bilingual Tamil Nadu Village Name Welcome Arch/Signboard facing highway
      var boardGeo = new THREE.BoxGeometry(0.32, 2.3, 6.2);
      var postGeo = new THREE.CylinderGeometry(0.14, 0.16, 4.2, 6);
      geoList.push(boardGeo, postGeo);
      var vSignMat = new THREE.MeshBasicMaterial({ map: makeSmallBoardTex("#065f46", "#ffffff", vInfo.en.toUpperCase(), vInfo.ta) });
      var vSign = new THREE.Mesh(boardGeo, vSignMat);
      vSign.position.set(-10.5, 3.4, -26);
      var p1 = new THREE.Mesh(postGeo, matPole); p1.position.set(-10.5, 2.0, -28.4);
      var p2 = new THREE.Mesh(postGeo, matPole); p2.position.set(-10.5, 2.0, -23.6);
      vGrp.add(vSign, p1, p2);

      // 2. Authentic Tamil Nadu Roadside Tea Shop ("TEA • BUN • VADA")
      var shopWallGeo = new THREE.BoxGeometry(5.2, 3.2, 6.8);
      var awningGeo = new THREE.BoxGeometry(2.6, 0.18, 7.4);
      var shopSignGeo = new THREE.PlaneGeometry(5.6, 1.35);
      geoList.push(shopWallGeo, awningGeo, shopSignGeo);
      var shopWall = new THREE.Mesh(shopWallGeo, matVillageWalls[0]);
      shopWall.position.set(-4.5, 1.6, -15);
      var awning = new THREE.Mesh(awningGeo, matPetrolBlue);
      awning.position.set(-7.8, 2.75, -15);
      awning.rotation.z = 0.25;
      var shopSign = new THREE.Mesh(shopSignGeo, matTeaShopSign);
      shopSign.position.set(-7.15, 3.35, -15);
      shopSign.rotation.y = -Math.PI / 2;
      var shopGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 3.8), matWarmWindow);
      shopGlow.position.set(-7.15, 1.5, -15);
      geoList.push(shopGlow.geometry);
      vGrp.add(shopWall, awning, shopSign, shopGlow);

      // 3. Village Bus Stop Shelter with Yellow-Blue Roof
      var shelterRoofGeo = new THREE.BoxGeometry(3.2, 0.26, 6.4);
      var shelterBackGeo = new THREE.BoxGeometry(0.22, 2.6, 6.2);
      geoList.push(shelterRoofGeo, shelterBackGeo);
      var sRoof = new THREE.Mesh(shelterRoofGeo, matGoldEmblem);
      sRoof.position.set(-8.6, 2.85, -3);
      var sBack = new THREE.Mesh(shelterBackGeo, matPetrolBlue);
      sBack.position.set(-7.2, 1.4, -3);
      vGrp.add(sRoof, sBack);

      // 4. Cluster of Traditional Odu Veedu (Terracotta Roof) & Modern Pastel Tamil Houses
      var houseCoords = [
        { x: 4, z: -24, tiled: true, col: 0 },
        { x: 14, z: -14, tiled: false, col: 1 },
        { x: 4, z: -5, tiled: true, col: 2 },
        { x: 15, z: 6, tiled: true, col: 3 },
        { x: 4, z: 16, tiled: false, col: 4 }
      ];
      for (var hi = 0; hi < houseCoords.length; hi++) {
        var hc = houseCoords[hi];
        var wall = new THREE.Mesh(geoHouseWall, matVillageWalls[(hc.col + chunkIdx) % matVillageWalls.length]);
        wall.position.set(hc.x, 1.8, hc.z);
        vGrp.add(wall);
        if (hc.tiled) {
          var roof = new THREE.Mesh(geoHouseRoof, matTerracottaRoof);
          roof.position.set(hc.x, 4.65, hc.z);
          roof.rotation.y = Math.PI * 0.25;
          vGrp.add(roof);
        } else {
          // Flat Tamil concrete terrace with parapet wall
          var paraGeo = new THREE.BoxGeometry(7.1, 0.65, 5.9);
          geoList.push(paraGeo);
          var para = new THREE.Mesh(paraGeo, matConcrete);
          para.position.set(hc.x, 3.85, hc.z);
          vGrp.add(para);
        }
        var winGeo = new THREE.BoxGeometry(0.14, 1.0, 1.4);
        geoList.push(winGeo);
        var winM = new THREE.Mesh(winGeo, matWarmWindow);
        winM.position.set(hc.x - 3.42, 1.9, hc.z);
        vGrp.add(winM);
      }

      // 5. Village Sacred Landmark (rotates Temple -> Church -> Mosque across Tamil Nadu!)
      var faithKind = chunkIdx % 3;
      if (faithKind === 0) {
        // Traditional Tamil Village Temple with red-white striped compound wall & colorful gopuram!
        var tWallGeo = new THREE.BoxGeometry(9.6, 2.2, 9.6);
        var tTier1 = new THREE.BoxGeometry(4.4, 2.4, 4.4);
        var tTier2 = new THREE.BoxGeometry(3.2, 2.1, 3.2);
        var tTier3 = new THREE.ConeGeometry(2.1, 2.8, 4);
        geoList.push(tWallGeo, tTier1, tTier2, tTier3);
        var tw = new THREE.Mesh(tWallGeo, matTempleStripe); tw.position.set(5, 1.1, 29);
        var g1 = new THREE.Mesh(tTier1, matGraniteTemple); g1.position.set(5, 3.4, 29);
        var g2 = new THREE.Mesh(tTier2, matRedStripe); g2.position.set(5, 5.6, 29);
        var g3 = new THREE.Mesh(tTier3, matGoldEmblem); g3.position.set(5, 8.0, 29); g3.rotation.y = Math.PI * 0.25;
        vGrp.add(tw, g1, g2, g3);
      } else if (faithKind === 1) {
        // White Village Church with Bell Tower & Golden Cross
        var cBody = new THREE.BoxGeometry(6.8, 4.4, 9.2);
        var cSpire = new THREE.ConeGeometry(1.7, 5.8, 6);
        geoList.push(cBody, cSpire);
        var cb = new THREE.Mesh(cBody, matWhiteTower); cb.position.set(5, 2.2, 29);
        var cs = new THREE.Mesh(cSpire, matWhiteTower); cs.position.set(2.4, 7.2, 29);
        vGrp.add(cb, cs);
      } else {
        // Village Mosque with White Dome & Twin Minarets
        var mBody = new THREE.BoxGeometry(8.2, 4.0, 8.2);
        var mDome = new THREE.SphereGeometry(2.6, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
        var mMin = new THREE.CylinderGeometry(0.45, 0.55, 8.5, 8);
        geoList.push(mBody, mDome, mMin);
        var mb = new THREE.Mesh(mBody, matWhiteTower); mb.position.set(5, 2.0, 29);
        var md = new THREE.Mesh(mDome, matTreeCrown2); md.position.set(5, 4.0, 29);
        var mn1 = new THREE.Mesh(mMin, matWhiteTower); mn1.position.set(1.2, 4.2, 25.2);
        var mn2 = new THREE.Mesh(mMin, matWhiteTower); mn2.position.set(1.2, 4.2, 32.8);
        vGrp.add(mb, md, mn1, mn2);
      }

      // 6. Lush Green Terraced Rice Paddy Field & Grazing Kangayam Cows adjacent to village!
      var paddyGeo = new THREE.PlaneGeometry(34, 46);
      paddyGeo.rotateX(-Math.PI / 2);
      geoList.push(paddyGeo);
      var paddy = new THREE.Mesh(paddyGeo, matPaddyField);
      paddy.position.set(28, 0.12, 8);
      vGrp.add(paddy);

      for (var cw = 0; cw < 3; cw++) {
        var cowBody = new THREE.Mesh(geoCowBody, matWhiteTower);
        var cx = 14 + cw * 4.5 + (rand() - 0.5) * 2;
        var cz = -20 + cw * 6;
        cowBody.position.set(cx, 0.72, cz);
        cowBody.rotation.y = rand() * Math.PI * 2;
        var cowHead = new THREE.Mesh(geoCowHead, matWhiteTower);
        cowHead.position.set(cx + 0.85, 0.96, cz);
        vGrp.add(cowBody, cowHead);
      }

      // 7. Highway Petrol Bunk (IndianOil / HP style Canopy) every 5th village!
      if (chunkIdx % 10 === 5) {
        var canGeo = new THREE.BoxGeometry(10.5, 0.9, 13.5);
        var colG = new THREE.CylinderGeometry(0.32, 0.36, 5.2, 8);
        var pumpG = new THREE.BoxGeometry(0.9, 1.85, 0.7);
        var pSignG = new THREE.PlaneGeometry(11.8, 1.4);
        geoList.push(canGeo, colG, pumpG, pSignG);
        var canopy = new THREE.Mesh(canGeo, matPetrolOrange);
        canopy.position.set(-4, 5.4, 14);
        var fSign = new THREE.Mesh(pSignG, matPetrolSign);
        fSign.position.set(-9.3, 5.45, 14);
        fSign.rotation.y = -Math.PI / 2;
        vGrp.add(canopy, fSign);
        for (var pc = -1; pc <= 1; pc += 2) {
          var col = new THREE.Mesh(colG, matWhiteTower);
          col.position.set(-4, 2.6, 14 + pc * 4.2);
          var pump = new THREE.Mesh(pumpG, matPetrolBlue);
          pump.position.set(-4, 0.95, 14 + pc * 2.1);
          vGrp.add(col, pump);
        }
      }

      parent.add(vGrp);
    }

    // ==========================================================================
    // 5N-2. ICONIC REAL TAMIL NADU HERO LANDMARKS & SHERU BHAI CENTRAL HQ
    // ==========================================================================
    function buildTamilNaduHeroLandmark(heroKey, parent, geoList, frames, midF, chunkMists, chunkRotors, chunkGates, chunkBoats) {
      if (!midF) return;
      chunkBoats = chunkBoats || [];

      // Helper to add disposable box/cylinder/cone cleanly to a group
      function mkBox(grp, w, h, d, mat, x, y, z, ry) {
        var g = new THREE.BoxGeometry(w, h, d);
        geoList.push(g);
        var m = new THREE.Mesh(g, mat);
        m.position.set(x, y, z);
        if (ry) m.rotation.y = ry;
        grp.add(m);
        return m;
      }
      function mkCyl(grp, rt, rb, h, segs, mat, x, y, z) {
        var g = new THREE.CylinderGeometry(rt, rb, h, segs);
        geoList.push(g);
        var m = new THREE.Mesh(g, mat);
        m.position.set(x, y, z);
        grp.add(m);
        return m;
      }

      // ----------------------------------------------------------------------
      // A. MAHABALIPURAM SHORE TEMPLE + KRISHNA'S BUTTER BALL (Chunk 4, KM 9)
      // ----------------------------------------------------------------------
      if (heroKey === "mahabalipuram") {
        // 1. Shore Temple perched on the Golden Beach overlooking Bay of Bengal (+South side!)
        var stGrp = new THREE.Group();
        var stLat = ROAD_HALF_W + 24;
        stGrp.position.set(midF.x + midF.rx * stLat, 0.2, midF.z + midF.rz * stLat);
        stGrp.rotation.y = midF.rotY;
        // Granite courtyard plinth & compound wall
        mkBox(stGrp, 24, 2.2, 32, matGraniteDark, 0, 1.1, 0);
        // Tall 5-tier Pallava East Shore Vimana Tower
        for (var t = 0; t < 5; t++) {
          var s = 9.2 - t * 1.45;
          mkBox(stGrp, s, 2.6, s, matGraniteTemple, 1.5, 3.5 + t * 2.5, 4);
        }
        mkCyl(stGrp, 0.3, 1.6, 2.8, 8, matGraniteTemple, 1.5, 16.8, 4);
        // Smaller twin West Vimana Tower
        for (var t2 = 0; t2 < 4; t2++) {
          var s2 = 6.6 - t2 * 1.25;
          mkBox(stGrp, s2, 2.1, s2, matGraniteTemple, -2.5, 3.2 + t2 * 2.0, -7);
        }
        mkCyl(stGrp, 0.25, 1.2, 2.2, 8, matGraniteTemple, -2.5, 11.8, -7);
        // Landmark sign facing highway
        var stSignGeo = new THREE.PlaneGeometry(11, 2.8);
        geoList.push(stSignGeo);
        var stSign = new THREE.Mesh(stSignGeo, new THREE.MeshBasicMaterial({ map: makeSmallBoardTex("#78350f", "#fef08a", "MAHABALIPURAM SHORE TEMPLE", "மாமல்லபுரம் கடற்கரை கோவில் • UNESCO") }));
        stSign.position.set(-11.5, 4.6, 0);
        stSign.rotation.y = -Math.PI / 2;
        stGrp.add(stSign);
        parent.add(stGrp);

        // 2. Krishna's Butter Ball (Giant balanced granite boulder on North rocky hill!)
        var kbGrp = new THREE.Group();
        var kbLat = -(ROAD_HALF_W + 22);
        kbGrp.position.set(midF.x + midF.rx * kbLat, midF.y + 1.2, midF.z + midF.rz * kbLat);
        var slopeRockGeo = new THREE.CylinderGeometry(7.5, 12.5, 5.5, 8);
        var butterGeo = new THREE.DodecahedronGeometry(4.4, 2);
        geoList.push(slopeRockGeo, butterGeo);
        var slopeRock = new THREE.Mesh(slopeRockGeo, matGraniteDark);
        slopeRock.position.y = 1.8;
        slopeRock.rotation.z = 0.24;
        var butterBall = new THREE.Mesh(butterGeo, matGraniteTemple);
        butterBall.position.set(0.8, 7.6, 0);
        butterBall.scale.set(1.08, 1.12, 1.0);
        kbGrp.add(slopeRock, butterBall);
        parent.add(kbGrp);
      }

      // ----------------------------------------------------------------------
      // B. GINGEE GRANITE HILL FORT (Chunk 42, KM 85)
      // ----------------------------------------------------------------------
      else if (heroKey === "gingee_fort") {
        var gfGrp = new THREE.Group();
        var gfLat = -(ROAD_HALF_W + 46);
        gfGrp.position.set(midF.x + midF.rx * gfLat, midF.y + 12, midF.z + midF.rz * gfLat);
        gfGrp.rotation.y = midF.rotY;
        // Towering granite peak base
        mkCyl(gfGrp, 18, 34, 22, 8, matMountainRock, 0, -6, 0);
        // Crenellated granite rampart walls & 4 bastions
        mkBox(gfGrp, 28, 6.5, 36, matGraniteDark, 0, 7.5, 0);
        [[-14, -18], [14, -18], [-14, 18], [14, 18]].forEach(function (c) {
          mkCyl(gfGrp, 3.6, 4.2, 10.5, 8, matGraniteDark, c[0], 9.2, c[1]);
        });
        // Iconic stepped Kalyana Mahal Watchtower
        for (var kt = 0; kt < 5; kt++) {
          var kw = 9.5 - kt * 1.4;
          mkBox(gfGrp, kw, 3.2, kw, matGraniteTemple, 0, 12.2 + kt * 3.1, 0);
        }
        parent.add(gfGrp);
      }

      // ----------------------------------------------------------------------
      // C. THANJAVUR BRIHADEESWARAR BIG TEMPLE (Chunk 85, KM 171)
      // ----------------------------------------------------------------------
      else if (heroKey === "thanjavur") {
        var tjGrp = new THREE.Group();
        var tjLat = -(ROAD_HALF_W + 44);
        tjGrp.position.set(midF.x + midF.rx * tjLat, midF.y + 0.5, midF.z + midF.rz * tjLat);
        tjGrp.rotation.y = midF.rotY;

        // Lush Cauvery Delta Green Paddy Fields surrounding the Big Temple!
        var dPaddyGeo = new THREE.PlaneGeometry(115, 130);
        dPaddyGeo.rotateX(-Math.PI / 2);
        geoList.push(dPaddyGeo);
        var dPaddy = new THREE.Mesh(dPaddyGeo, matPaddyField);
        dPaddy.position.set(0, -0.35, 0);
        tjGrp.add(dPaddy);

        // Grand Red-and-White Striped Chola Temple Enclosure Courtyard
        mkBox(tjGrp, 58, 2.2, 74, matGraniteDark, 0, 1.0, 0);
        mkBox(tjGrp, 58, 4.2, 2.0, matTempleStripe, 0, 3.8, -36);
        mkBox(tjGrp, 58, 4.2, 2.0, matTempleStripe, 0, 3.8, 36);
        mkBox(tjGrp, 2.0, 4.2, 72, matTempleStripe, -28, 3.8, 0);
        mkBox(tjGrp, 2.0, 4.2, 72, matTempleStripe, 28, 3.8, 0);

        // Monumental 11-tier Towering Golden-Granite Vimana (44m Tall Chola Masterpiece!)
        mkBox(tjGrp, 20, 7.5, 20, matGraniteTemple, -6, 5.8, 0);
        for (var vt = 0; vt < 10; vt++) {
          var vw = 18.2 - vt * 1.38;
          mkBox(tjGrp, vw, 2.85, vw, matGraniteTemple, -6, 10.8 + vt * 2.75, 0);
        }
        // Iconic Octagonal Monolith Shikara Dome + Gleaming Golden Kalasam Spire!
        mkCyl(tjGrp, 4.4, 5.2, 4.6, 8, matGraniteTemple, -6, 40.2, 0);
        var kalG = new THREE.ConeGeometry(1.3, 4.2, 8);
        geoList.push(kalG);
        var kal = new THREE.Mesh(kalG, matGoldEmblem);
        kal.position.set(-6, 44.4, 0);
        tjGrp.add(kal);

        // Front Pillared Nandi Mandapam + Sculpted Granite Nandi Statue
        mkBox(tjGrp, 10, 5.2, 10, matGraniteTemple, 12, 4.4, 0);
        mkBox(tjGrp, 3.8, 2.6, 5.4, matGraniteDark, 12, 3.2, 0);
        // Twin Gateway Rajarajan Gopuram facing the highway!
        for (var gt = 0; gt < 4; gt++) {
          mkBox(tjGrp, 7.2 - gt * 1.1, 2.8, 13.5 - gt * 1.6, matGraniteTemple, 26, 4.8 + gt * 2.7, 0);
        }

        // Golden Heritage Signboard facing the expressway
        var tjSignGeo = new THREE.PlaneGeometry(16, 3.4);
        geoList.push(tjSignGeo);
        var tjSign = new THREE.Mesh(tjSignGeo, new THREE.MeshBasicMaterial({ map: makeSmallBoardTex("#7c2d12", "#fef08a", "THANJAVUR BRIHADEESWARAR BIG TEMPLE", "தஞ்சாவூர் பெரிய கோவில் • UNESCO CHOLA HERITAGE") }));
        tjSign.position.set(30.5, 6.2, 0);
        tjSign.rotation.y = Math.PI / 2;
        tjGrp.add(tjSign);
        parent.add(tjGrp);
      }

      // ----------------------------------------------------------------------
      // D. TRICHY ROCKFORT HILL TEMPLE & KALLANAI GRAND ANICUT DAM (Chunk 94, KM 189)
      // ----------------------------------------------------------------------
      else if (heroKey === "trichy_kallanai") {
        // 1. Trichy Rockfort Monolith & Summit Ucchi Pillayar Temple on North side (-1)
        var rfGrp = new THREE.Group();
        var rfLat = -(ROAD_HALF_W + 58);
        rfGrp.position.set(midF.x + midF.rx * rfLat, -1.5, midF.z + midF.rz * rfLat);
        rfGrp.rotation.y = midF.rotY;
        var rockGeo = new THREE.DodecahedronGeometry(28, 1);
        geoList.push(rockGeo);
        var rock = new THREE.Mesh(rockGeo, matMountainRock);
        rock.scale.set(1.25, 1.38, 1.15);
        rock.position.y = 18;
        rfGrp.add(rock);
        // Summit Temple & Illuminated Golden Gopuram
        mkBox(rfGrp, 12, 5.5, 12, matWhiteTower, 0, 48.5, 0);
        mkBox(rfGrp, 12.6, 1.6, 12.6, matTempleStripe, 0, 46.2, 0);
        var rfTop = new THREE.ConeGeometry(4.4, 7.2, 4);
        geoList.push(rfTop);
        var rfSpire = new THREE.Mesh(rfTop, matGoldEmblem);
        rfSpire.position.set(0, 54.8, 0);
        rfSpire.rotation.y = Math.PI * 0.25;
        rfGrp.add(rfSpire);
        parent.add(rfGrp);

        // 2. MONUMENTAL ENGINEERED KALLANAI (GRAND ANICUT) STONE & CONCRETE SLUICE DAM (+South side of Cauvery!)
        var damGrp = new THREE.Group();
        var damLat = ROAD_HALF_W + 46;
        damGrp.position.set(midF.x + midF.rx * damLat, -0.45, midF.z + midF.rz * damLat);
        damGrp.rotation.y = midF.rotY;

        // Wide submerged concrete stilling basin & stepped granite foundation apron (prevents floating edges!)
        mkBox(damGrp, 28, 2.2, 126, matDarkConcrete, 2.5, -0.6, 0);
        // Massive battered granite masonry gravity dam core + raised crest roadway & concrete parapet walls
        mkBox(damGrp, 12.4, 8.6, 118, matGraniteDark, 0, 4.1, 0);
        mkBox(damGrp, 13.6, 1.2, 120, matConcrete, 0, 8.8, 0);
        mkBox(damGrp, 0.55, 1.15, 118, matConcrete, -6.2, 9.85, 0);
        mkBox(damGrp, 0.55, 1.15, 118, matConcrete, 6.2, 9.85, 0);

        // Twin Flared Concrete Abutment Wing-Wall Embankments anchoring both dam ends cleanly into the banks!
        [-61, 61].forEach(function (endZ) {
          mkBox(damGrp, 24, 11.2, 12, matGraniteTemple, -1.5, 5.2, endZ);
          mkBox(damGrp, 18, 1.0, 13, matConcrete, -1.5, 10.9, endZ);
        });

        // Elevated Upstream Emerald Reservoir Water Basin held high behind the dam (-X upstream side!)
        var resWaterGeo = new THREE.PlaneGeometry(82, 118);
        geoList.push(resWaterGeo);
        var resWater = new THREE.Mesh(resWaterGeo, matRiverWater);
        resWater.rotation.x = -Math.PI / 2;
        resWater.position.set(-46.5, 6.6, 0);
        damGrp.add(resWater);

        // Sloped Concrete Spillway Ogee Apron on Downstream (+X) Face
        var apronGeo = new THREE.BoxGeometry(10.5, 1.4, 112);
        geoList.push(apronGeo);
        var apron = new THREE.Mesh(apronGeo, matDarkConcrete);
        apron.position.set(8.8, 2.7, 0);
        apron.rotation.z = -0.58;
        damGrp.add(apron);

        // 8 Arched Masonry Sluice Piers, Steel Radial Crest Gates, Overhead Hoist Gantry Deck & Cascading Water Chutes!
        for (var si = -4; si <= 4; si++) {
          var sz = si * 12.6;
          // Heavy curved granite cutwater sluice pier + hoist tower column
          mkBox(damGrp, 15.2, 11.4, 2.8, matGraniteTemple, 0.8, 5.5, sz);
          mkBox(damGrp, 2.4, 4.2, 2.4, matConcrete, 4.2, 12.2, sz);
          if (si < 4) {
            var bayZ = sz + 6.3;
            // Dark painted steel radial sluice shutter gate partially raised
            mkBox(damGrp, 0.65, 3.8, 9.6, matBearingPad, 4.4, 7.0, bayZ);
            // Sloped foaming white water spillway cascade rushing down the ogee chute!
            var spillGeo = new THREE.PlaneGeometry(9.4, 9.8);
            geoList.push(spillGeo);
            var spill = new THREE.Mesh(spillGeo, matWaterfall);
            spill.position.set(8.6, 3.9, bayZ);
            spill.rotation.y = Math.PI / 2;
            spill.rotation.x = 0.56;
            damGrp.add(spill);
          }
        }
        // Continuous Overhead Steel Hoist Gantry Walkway Bridge connecting all dam sluice gate towers
        mkBox(damGrp, 3.2, 0.65, 108, matBridgeSteel, 4.2, 14.3, 0);
        mkBox(damGrp, 0.16, 1.1, 108, matGuardrailSteel, 5.7, 15.1, 0);
        mkBox(damGrp, 0.16, 1.1, 108, matGuardrailSteel, 2.7, 15.1, 0);

        // Crisp Bilingual Granite Dam Nameplate Monument visible from the Cauvery Bridge!
        var damBoardGeo = new THREE.BoxGeometry(0.65, 3.2, 22.0);
        geoList.push(damBoardGeo);
        var damBoard = new THREE.Mesh(damBoardGeo, matGraniteDark);
        damBoard.position.set(-6.6, 11.4, 0);
        var damSignFace = new THREE.Mesh(
          new THREE.PlaneGeometry(21.2, 2.8),
          new THREE.MeshBasicMaterial({ map: makeSmallBoardTex("#065f46", "#facc15", "KALLANAI GRAND ANICUT DAM", "கல்லணை அணை • CAUVERY RESERVOIR • 2ND CENTURY CHOLA") })
        );
        damSignFace.position.set(-6.98, 11.4, 0);
        damSignFace.rotation.y = -Math.PI / 2;
        damGrp.add(damBoard, damSignFace);

        // Rising foaming river spray mist along dam stilling basin
        var sprayGeo = new THREE.BoxGeometry(8.5, 2.4, 104);
        geoList.push(sprayGeo);
        var spray = new THREE.Mesh(sprayGeo, matMist);
        spray.position.set(13.2, 1.1, 0);
        damGrp.add(spray);
        chunkMists.push({ mesh: spray, baseY: 1.1, phase: 1.2 });
        parent.add(damGrp);
      }

      // ----------------------------------------------------------------------
      // E. VELANKANNI WHITE COASTAL BASILICA (Chunk 100, KM 201)
      // ----------------------------------------------------------------------
      else if (heroKey === "velankanni") {
        var vbGrp = new THREE.Group();
        var vbLat = -(ROAD_HALF_W + 34);
        vbGrp.position.set(midF.x + midF.rx * vbLat, midF.y + 0.6, midF.z + midF.rz * vbLat);
        vbGrp.rotation.y = midF.rotY;
        mkBox(vbGrp, 28, 1.4, 42, matConcrete, 0, 0.7, 0);
        // Main gleaming white neo-Gothic Nave
        mkBox(vbGrp, 16, 13.5, 32, matWhiteTower, 0, 8.1, 0);
        // Twin Gothic Front Spires
        [-6.2, 6.2].forEach(function (sx) {
          mkBox(vbGrp, 4.4, 21, 4.4, matWhiteTower, sx, 11.5, 14);
          var spG = new THREE.ConeGeometry(2.6, 11.5, 6);
          geoList.push(spG);
          var sp = new THREE.Mesh(spG, matWhiteTower);
          sp.position.set(sx, 27.5, 14);
          vbGrp.add(sp);
        });
        // Central Crossing Dome + Golden Cross
        var domeG = new THREE.SphereGeometry(5.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
        geoList.push(domeG);
        var dome = new THREE.Mesh(domeG, matWhiteTower);
        dome.position.set(0, 14.8, -2);
        mkBox(vbGrp, 0.55, 4.8, 0.55, matGoldEmblem, 0, 21.8, -2);
        mkBox(vbGrp, 2.6, 0.55, 0.55, matGoldEmblem, 0, 22.8, -2);
        vbGrp.add(dome);
        parent.add(vbGrp);
      }

      // ----------------------------------------------------------------------
      // F. SIRUMALAI & COURTALLAM MULTI-TIER GHAT WATERFALLS (Chunks 116 & 193)
      // ----------------------------------------------------------------------
      else if (heroKey === "sirumalai_falls" || heroKey === "courtallam_falls") {
        var wfGrp = new THREE.Group();
        var wfLat = -(ROAD_HALF_W + 32);
        wfGrp.position.set(midF.x + midF.rx * wfLat, midF.y - 0.5, midF.z + midF.rz * wfLat);
        wfGrp.rotation.y = midF.rotY;

        // Sculpted Multi-Tiered Natural Granite Ghat Cliff Amphitheater behind the waterfall (zero rectangular boxes!)
        var cliffClusters = [
          { x: -19, y: 18, z: 0,   rx: 15, ry: 26, rz: 28, mat: matMountainRock },
          { x: -16, y: 26, z: -18, rx: 14, ry: 22, rz: 18, mat: matMountainRock },
          { x: -16, y: 24, z: 18,  rx: 14, ry: 21, rz: 18, mat: matMountainRock },
          { x: -12, y: 34, z: -6,  rx: 12, ry: 15, rz: 16, mat: matGraniteDark },
          { x: -12, y: 32, z: 10,  rx: 11, ry: 14, rz: 15, mat: matGraniteDark },
          { x: -7,  y: 12, z: -24, rx: 14, ry: 16, rz: 18, mat: matHillForest },
          { x: -7,  y: 12, z: 24,  rx: 14, ry: 16, rz: 18, mat: matHillForest }
        ];
        cliffClusters.forEach(function (cc) {
          var cg = new THREE.DodecahedronGeometry(1.0, 1);
          var cpos = cg.attributes.position;
          for (var cvi = 0; cvi < cpos.count; cvi++) {
            var vx = cpos.getX(cvi), vy = cpos.getY(cvi), vz = cpos.getZ(cvi);
            var jag = 0.82 + 0.34 * Math.abs(Math.sin(vx * 3.4 + vy * 2.1 - vz * 2.8));
            cpos.setXYZ(cvi, vx * cc.rx * jag, vy * cc.ry * (vy < 0 ? 0.78 : jag), vz * cc.rz * jag);
          }
          cg.computeVertexNormals();
          geoList.push(cg);
          var cm = new THREE.Mesh(cg, cc.mat);
          cm.position.set(cc.x, cc.y, cc.z);
          wfGrp.add(cm);
        });

        // 3 Cascading Animated White Waterfall Ribbons tumbling down the cliff!
        var fallsSpec = [
          { z: -7.5, w: 6.4, h: 36, y: 18.5, x: -2.4 },
          { z: 0.5,  w: 8.6, h: 40, y: 20.5, x: -2.0 },
          { z: 9.0,  w: 5.2, h: 32, y: 16.5, x: -2.6 }
        ];
        for (var wi = 0; wi < fallsSpec.length; wi++) {
          var fs = fallsSpec[wi];
          var wfGeo = new THREE.PlaneGeometry(fs.w, fs.h);
          geoList.push(wfGeo);
          var wfMesh = new THREE.Mesh(wfGeo, matWaterfall);
          wfMesh.position.set(fs.x, fs.y, fs.z);
          wfMesh.rotation.y = Math.PI / 2;
          wfMesh.rotation.x = 0.08;
          wfGrp.add(wfMesh);
        }

        // Turquoise Plunge Pool & Rising Animated Waterfall Mist Plumes!
        var poolGeo = new THREE.CylinderGeometry(16, 17, 1.2, 14);
        geoList.push(poolGeo);
        var pool = new THREE.Mesh(poolGeo, matPlungePool);
        pool.position.set(6, 0.2, 0);
        wfGrp.add(pool);

        for (var mi = 0; mi < 4; mi++) {
          var mGeo = new THREE.DodecahedronGeometry(3.8 + mi * 0.7, 1);
          geoList.push(mGeo);
          var mist = new THREE.Mesh(mGeo, matMist);
          mist.position.set(1.5 + mi * 1.4, 2.4 + (mi % 2) * 1.6, -7 + mi * 5.2);
          wfGrp.add(mist);
          chunkMists.push({ mesh: mist, baseY: mist.position.y, phase: mi * 1.4 });
        }

        // Scenic Falls Signboard
        var wfTitle = heroKey === "courtallam_falls" ? "COURTALLAM WESTERN GHATS FALLS" : "SIRUMALAI GHAT WATERFALLS";
        var wfTa = heroKey === "courtallam_falls" ? "குற்றாலம் மெயின் அருவி" : "சிறுமலை அருவி • இயற்கை வனம்";
        var wfSignGeo = new THREE.PlaneGeometry(13, 2.8);
        geoList.push(wfSignGeo);
        var wfSign = new THREE.Mesh(wfSignGeo, new THREE.MeshBasicMaterial({ map: makeSmallBoardTex("#0369a1", "#ffffff", wfTitle, wfTa) }));
        wfSign.position.set(17.5, 4.6, 14);
        wfSign.rotation.y = Math.PI / 2;
        wfGrp.add(wfSign);
        parent.add(wfGrp);
      }

      // ----------------------------------------------------------------------
      // G. SHERU BHAI'S HEAVILY SECURED CENTRAL TAMIL NADU HEADQUARTERS (Chunk 133, KM 267)
      // ----------------------------------------------------------------------
      else if (heroKey === "sheru_hq") {
        var hqGrp = new THREE.Group();
        var hqLat = -(ROAD_HALF_W + 52);
        var hqWorldX = midF.x + midF.rx * hqLat;
        var hqWorldZ = midF.z + midF.rz * hqLat;
        hqGrp.position.set(hqWorldX, midF.y + 0.35, hqWorldZ);
        hqGrp.rotation.y = midF.rotY;

        // 1. Massive Leveled Concrete & Granite Royal Compound Terrace + Paved VIP Access Apron
        mkBox(hqGrp, 86, 4.2, 92, matDarkConcrete, 0, -2.0, 0);
        mkBox(hqGrp, 28, 0.45, 22, matAsphalt, 36, 0.08, 0); // Access apron joining highway edge

        // 2. Fortified High-Security Perimeter Compound Wall with Gold Crown Coping
        mkBox(hqGrp, 84, 4.8, 1.4, matConcrete, 0, 2.4, -45);
        mkBox(hqGrp, 84, 4.8, 1.4, matConcrete, 0, 2.4, 45);
        mkBox(hqGrp, 1.4, 4.8, 90, matConcrete, -42, 2.4, 0);
        // Front perimeter wall split for Security Checkpoint Gatehouse!
        mkBox(hqGrp, 1.4, 4.8, 34, matConcrete, 42, 2.4, -28);
        mkBox(hqGrp, 1.4, 4.8, 34, matConcrete, 42, 2.4, 28);
        mkBox(hqGrp, 84.4, 0.45, 1.7, matGoldEmblem, 0, 4.95, -45);
        mkBox(hqGrp, 84.4, 0.45, 1.7, matGoldEmblem, 0, 4.95, 45);

        // 3. 4 Fortified Corner Security Watchtowers with Searchlight Cabins
        [[-41, -44], [-41, 44], [41, -44], [41, 44]].forEach(function (wc) {
          mkBox(hqGrp, 5.2, 12.5, 5.2, matHqDark, wc[0], 6.25, wc[1]);
          mkBox(hqGrp, 6.2, 3.2, 6.2, matHqGlass, wc[0], 13.8, wc[1]);
          mkBox(hqGrp, 6.8, 0.65, 6.8, matGoldEmblem, wc[0], 15.6, wc[1]);
        });

        // 4. Security Checkpoint Gatehouse + Auto-Lifting Red/White Security Barrier!
        mkBox(hqGrp, 6.4, 5.2, 5.4, matHqDark, 40, 2.6, -9.2);
        mkBox(hqGrp, 6.4, 5.2, 5.4, matHqDark, 40, 2.6, 9.2);
        mkBox(hqGrp, 5.8, 3.4, 24.5, matHqDark, 40, 8.6, 0);
        var hqBannerGeo = new THREE.PlaneGeometry(21.5, 2.8);
        geoList.push(hqBannerGeo);
        var hqBanner = new THREE.Mesh(hqBannerGeo, matHqBanner);
        hqBanner.position.set(43.05, 8.6, 0);
        hqBanner.rotation.y = Math.PI / 2;
        hqGrp.add(hqBanner);

        // Animated Boom Barrier pivoting smoothly open when player approaches KM 267!
        var gatePivot = new THREE.Group();
        gatePivot.position.set(42.2, 1.45, -6.2);
        var boomGeo = new THREE.BoxGeometry(0.28, 0.28, 12.2);
        geoList.push(boomGeo);
        var boomMesh = new THREE.Mesh(boomGeo, matRedStripe);
        boomMesh.position.set(0, 0, 6.1);
        gatePivot.add(boomMesh);
        hqGrp.add(gatePivot);
        var gateWorldX = midF.x + midF.rx * (-(ROAD_HALF_W + 10));
        var gateWorldZ = midF.z + midF.rz * (-(ROAD_HALF_W + 10));
        chunkGates.push({ pivot: gatePivot, wx: gateWorldX, wz: gateWorldZ, curAngle: 0 });

        // 5. Monumental Sheru Bhai HQ Glass-and-Gold Command Tower (38m Tall!)
        mkBox(hqGrp, 24, 34, 28, matHqGlass, -12, 17, 0);
        // Sculpted dark steel & gold horizontal skyscraper mullions
        for (var fl = 0; fl < 6; fl++) {
          mkBox(hqGrp, 25.0, 0.75, 29.0, fl % 2 === 0 ? matGoldEmblem : matHqDark, -12, 5.5 + fl * 5.2, 0);
        }
        // Giant 3D Glowing Golden Lion Crown Emblem mounted proudly on front of HQ Tower!
        var lionBackGeo = new THREE.CylinderGeometry(5.2, 5.2, 0.8, 12);
        lionBackGeo.rotateZ(Math.PI / 2);
        geoList.push(lionBackGeo);
        var lionBack = new THREE.Mesh(lionBackGeo, matHqDark);
        lionBack.position.set(0.4, 25, 0);
        var lionManeGeo = new THREE.TorusGeometry(3.8, 0.85, 8, 14);
        lionManeGeo.rotateY(Math.PI / 2);
        geoList.push(lionManeGeo);
        var lionMane = new THREE.Mesh(lionManeGeo, matGoldEmblem);
        lionMane.position.set(0.95, 25, 0);
        var lionFaceGeo = new THREE.DodecahedronGeometry(2.4, 0);
        geoList.push(lionFaceGeo);
        var lionFace = new THREE.Mesh(lionFaceGeo, matGoldEmblem);
        lionFace.position.set(1.2, 25, 0);
        hqGrp.add(lionBack, lionMane, lionFace);

        // 6. Rooftop Helipad ("H") + Royal Black-and-Gold Sheru Helicopter with Spinning Rotor!
        mkCyl(hqGrp, 8.8, 9.2, 0.8, 16, matDarkConcrete, -12, 34.4, 0);
        mkBox(hqGrp, 1.2, 0.12, 7.6, matGoldEmblem, -15, 34.86, 0);
        mkBox(hqGrp, 1.2, 0.12, 7.6, matGoldEmblem, -9, 34.86, 0);
        mkBox(hqGrp, 6.2, 0.12, 1.2, matGoldEmblem, -12, 34.86, 0);
        // Helicopter fuselage & tail boom
        mkBox(hqGrp, 3.2, 2.2, 6.4, matHqDark, -12, 36.6, 0);
        mkBox(hqGrp, 2.8, 1.3, 2.4, matHqGlass, -12, 36.9, 2.8);
        mkBox(hqGrp, 0.75, 0.75, 6.6, matGoldEmblem, -12, 36.8, -5.8);
        var rotorHub = new THREE.Group();
        rotorHub.position.set(-12, 38.2, 0.4);
        var b1G = new THREE.BoxGeometry(11.6, 0.12, 0.45);
        var b2G = new THREE.BoxGeometry(0.45, 0.12, 11.6);
        geoList.push(b1G, b2G);
        rotorHub.add(new THREE.Mesh(b1G, matGoldEmblem), new THREE.Mesh(b2G, matGoldEmblem));
        hqGrp.add(rotorHub);
        chunkRotors.push(rotorHub);

        // 7. VIP Glass Vehicle Showroom (North Wing), Private Residence Villa (South Wing) & Royal Fountain!
        // VIP Showroom
        mkBox(hqGrp, 18, 6.4, 22, matHqGlass, 10, 3.2, -25);
        mkBox(hqGrp, 19, 0.9, 23, matGoldEmblem, 10, 6.8, -25);
        // Sheru Private Residence Villa
        mkBox(hqGrp, 18, 7.8, 22, matWhiteTower, 10, 3.9, 25);
        mkBox(hqGrp, 19.2, 1.2, 23.2, matTerracottaRoof, 10, 8.2, 25);
        // Central Royal Fountain Courtyard
        mkCyl(hqGrp, 7.2, 7.8, 1.4, 16, matWhiteTower, 18, 0.7, 0);
        mkCyl(hqGrp, 6.4, 6.4, 0.4, 16, matPlungePool, 18, 1.3, 0);
        mkCyl(hqGrp, 1.4, 2.2, 4.5, 10, matGoldEmblem, 18, 2.8, 0);
        parent.add(hqGrp);
      }

      // ----------------------------------------------------------------------
      // H. KANYAKUMARI VIVEKANANDA ROCK MEMORIAL & 133-FT THIRUVALLUVAR STATUE (Chunk 248, KM 497)
      // ----------------------------------------------------------------------
      else if (heroKey === "kanyakumari") {
        // 1. Vivekananda Rock Memorial Island off the South Indian Ocean shore!
        var vkGrp = new THREE.Group();
        var vkLat = ROAD_HALF_W + 76;
        vkGrp.position.set(midF.x + midF.rx * vkLat, -0.2, midF.z + midF.rz * vkLat);
        vkGrp.rotation.y = midF.rotY;
        mkCyl(vkGrp, 18, 26, 6.5, 10, matMountainRock, 0, 2.2, 0);
        mkBox(vkGrp, 16, 6.2, 16, matTerracottaRoof, 0, 8.4, 0);
        mkBox(vkGrp, 11, 3.6, 11, matGraniteTemple, 0, 13.0, 0);
        var vkDomeG = new THREE.SphereGeometry(4.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
        geoList.push(vkDomeG);
        var vkDome = new THREE.Mesh(vkDomeG, matTerracottaRoof);
        vkDome.position.set(0, 14.8, 0);
        var vkSpireG = new THREE.ConeGeometry(1.1, 4.2, 8);
        geoList.push(vkSpireG);
        var vkSpire = new THREE.Mesh(vkSpireG, matGoldEmblem);
        vkSpire.position.set(0, 20.6, 0);
        vkGrp.add(vkDome, vkSpire);
        parent.add(vkGrp);

        // 2. Towering 133-ft Thiruvalluvar Granite Statue on adjacent sea rock!
        var tvGrp = new THREE.Group();
        var tvLat = ROAD_HALF_W + 96;
        tvGrp.position.set(midF.x + midF.rx * tvLat + midF.tx * 34, -0.2, midF.z + midF.rz * tvLat + midF.tz * 34);
        tvGrp.rotation.y = midF.rotY;
        mkCyl(tvGrp, 11, 18, 6.0, 10, matMountainRock, 0, 2.0, 0);
        // 38-ft Sculpted Atharapeedam Pedestal
        mkBox(tvGrp, 11, 10.5, 11, matGraniteTemple, 0, 10.0, 0);
        // 95-ft Standing Poet-Saint Statue Silhouette
        mkBox(tvGrp, 6.2, 22.0, 4.6, matGraniteDark, 0, 26.2, 0);
        var tvHeadG = new THREE.SphereGeometry(2.4, 10, 8);
        geoList.push(tvHeadG);
        var tvHead = new THREE.Mesh(tvHeadG, matGraniteDark);
        tvHead.position.set(0, 39.2, 0);
        var tvBunG = new THREE.SphereGeometry(1.1, 8, 6);
        geoList.push(tvBunG);
        var tvBun = new THREE.Mesh(tvBunG, matGraniteDark);
        tvBun.position.set(0, 41.8, -0.5);
        tvGrp.add(tvHead, tvBun);
        parent.add(tvGrp);
      }

      // ----------------------------------------------------------------------
      // I. OOTY — QUEEN OF HILL STATIONS (NILGIRIS: TOY TRAIN VIADUCT, TEA HILLS,
      //    OOTY BOAT LAKE & BOTANICAL GLASSHOUSE! — Chunk 68, KM 136-138)
      // ----------------------------------------------------------------------
      else if (heroKey === "ooty_nilgiris") {
        // 1. North side (-1): Iconic Nilgiri Mountain Railway Stone Viaduct Arch Bridge + UNESCO Blue & Cream Steam Toy Train!
        var ootyGrp = new THREE.Group();
        var oLat = -(ROAD_HALF_W + 34);
        ootyGrp.position.set(midF.x + midF.rx * oLat, midF.y + 0.4, midF.z + midF.rz * oLat);
        ootyGrp.rotation.y = midF.rotY;

        // Multi-arch stone mountain viaduct spanning the terraced tea ravine
        mkBox(ootyGrp, 6.2, 1.4, 88, matGraniteDark, -8, 12.6, 0);
        for (var vp = -36; vp <= 36; vp += 14.4) {
          mkBox(ootyGrp, 5.6, 14.0, 3.2, matMountainRock, -8, 5.5, vp);
          var archG = new THREE.TorusGeometry(5.6, 1.0, 6, 12, Math.PI);
          geoList.push(archG);
          var archM = new THREE.Mesh(archG, matGraniteDark);
          archM.position.set(-8, 6.8, vp + 7.2);
          archM.rotation.y = Math.PI / 2;
          if (vp < 35) ootyGrp.add(archM);
        }
        // Classic Blue & Cream Nilgiri Mountain Railway Steam Engine + 3 Heritage Passenger Coaches on the viaduct!
        mkBox(ootyGrp, 2.7, 3.1, 8.6, matHqDark, -8, 15.2, -26); // Black steam locomotive boiler & cab
        mkCyl(ootyGrp, 0.48, 0.56, 2.4, 8, matHqDark, -8, 17.5, -28.6); // Steam funnel chimney
        mkBox(ootyGrp, 2.8, 1.0, 3.2, matRedStripe, -8, 14.0, -29.8); // Red buffer beam
        // Puffing white steam plume above funnel
        for (var sp = 0; sp < 3; sp++) {
          var smG = new THREE.DodecahedronGeometry(1.4 + sp * 0.65, 1);
          geoList.push(smG);
          var smM = new THREE.Mesh(smG, matMist);
          smM.position.set(-8, 19.8 + sp * 1.8, -28.6 + sp * 2.8);
          ootyGrp.add(smM);
          chunkMists.push({ mesh: smM, baseY: smM.position.y, phase: sp * 1.6 });
        }
        for (var oc = 0; oc < 3; oc++) {
          var cz = -14 + oc * 12.6;
          mkBox(ootyGrp, 2.75, 1.65, 11.2, matOotyTrainBlue, -8, 14.4, cz);
          mkBox(ootyGrp, 2.78, 1.45, 11.2, matOotyTrainCream, -8, 15.9, cz);
          mkBox(ootyGrp, 2.95, 0.42, 11.6, matWhiteTower, -8, 16.85, cz);
          mkBox(ootyGrp, 2.84, 0.72, 9.4, matWarmWindow, -8, 15.9, cz);
        }

        // Botanical Garden Victorian Glasshouse Conservatory nestled on a landscaped hill terrace
        mkBox(ootyGrp, 16, 4.8, 22, matWhiteTower, 6, 2.4, 24);
        var ghRoofG = new THREE.CylinderGeometry(8.0, 8.0, 22, 12, 1, false, 0, Math.PI);
        ghRoofG.rotateX(Math.PI / 2);
        ghRoofG.rotateZ(-Math.PI / 2);
        geoList.push(ghRoofG);
        var ghRoof = new THREE.Mesh(ghRoofG, matGlasshouse);
        ghRoof.position.set(6, 4.8, 24);
        ootyGrp.add(ghRoof);

        // Welcome to Ooty Iconic Tamil Nadu Tourism Arch Signboard
        var oSignGeo = new THREE.PlaneGeometry(16, 3.4);
        geoList.push(oSignGeo);
        var oSign = new THREE.Mesh(oSignGeo, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#065f46", "#fef08a", "WELCOME TO OOTY • 2,240m", "உதகமண்டலம் • நீலகிரி மலை ராணி")
        }));
        oSign.position.set(17.5, 5.2, -16);
        oSign.rotation.y = Math.PI / 2;
        mkCyl(ootyGrp, 0.22, 0.26, 6.2, 6, matPole, 17.5, 3.1, -23.2);
        mkCyl(ootyGrp, 0.22, 0.26, 6.2, 6, matPole, 17.5, 3.1, -8.8);
        ootyGrp.add(oSign);
        parent.add(ootyGrp);

        // 2. South side (+1): Shimmering Ooty Boat Lake & Wooden Boat House with Colorful Paddle Boats!
        var lakeGrp = new THREE.Group();
        var lkLat = ROAD_HALF_W + 46;
        lakeGrp.position.set(midF.x + midF.rx * lkLat, midF.y - 6.8, midF.z + midF.rz * lkLat);
        lakeGrp.rotation.y = midF.rotY;
        var lkGeo = new THREE.CylinderGeometry(36, 38, 1.4, 20);
        geoList.push(lkGeo);
        var lkMesh = new THREE.Mesh(lkGeo, matLakeWater);
        lkMesh.scale.set(1.0, 1.0, 1.55);
        lakeGrp.add(lkMesh);
        // Classic Red-Roofed Ooty Boat House & Jetty Pier
        mkBox(lakeGrp, 10, 4.8, 15, matWhiteTower, -26, 3.1, 0);
        var bhRoofG = new THREE.ConeGeometry(9.2, 3.6, 4);
        geoList.push(bhRoofG);
        var bhRoof = new THREE.Mesh(bhRoofG, matRedStripe);
        bhRoof.position.set(-26, 7.2, 0);
        bhRoof.rotation.y = Math.PI / 4;
        mkBox(lakeGrp, 14, 0.65, 4.2, matTerracottaRoof, -15, 1.0, 0);
        lakeGrp.add(bhRoof);
        // 4 Colorful Rowboats gently bobbing on Ooty Lake!
        var boatCols = [matRedStripe, matGoldEmblem, matOotyTrainBlue, matWhiteTower];
        for (var bi = 0; bi < 4; bi++) {
          var bt = new THREE.Group();
          mkBox(bt, 1.8, 0.72, 4.2, boatCols[bi], 0, 0.36, 0);
          bt.position.set(-4 + bi * 8, 0.85, -18 + bi * 13);
          bt.rotation.y = 0.4 + bi * 0.7;
          lakeGrp.add(bt);
          chunkBoats.push({ mesh: bt, baseY: 0.85, phase: bi * 1.5 });
        }
        parent.add(lakeGrp);
      }

      // ----------------------------------------------------------------------
      // J. KODAIKANAL — PRINCESS OF HILL STATIONS (PALANI HILLS: PILLAR ROCKS,
      //    STAR LAKE, COAKER'S WALK & SILVER CASCADE FALLS! — Chunk 121, KM 242-244)
      // ----------------------------------------------------------------------
      else if (heroKey === "kodaikanal_hills") {
        // 1. Iconic KODAIKANAL PILLAR ROCKS (3 towering sheer sculpted vertical granite monoliths rising out of clouds!)
        var kodaiGrp = new THREE.Group();
        var kLat = -(ROAD_HALF_W + 46);
        kodaiGrp.position.set(midF.x + midF.rx * kLat, midF.y - 2.0, midF.z + midF.rz * kLat);
        kodaiGrp.rotation.y = midF.rotY;

        var pillarSpecs = [
          { x: -16, z: -18, rBot: 11.5, rTop: 7.4, h: 74 },
          { x: -18, z: 0,   rBot: 13.0, rTop: 8.2, h: 88 },
          { x: -14, z: 19,  rBot: 10.8, rTop: 6.8, h: 70 }
        ];
        pillarSpecs.forEach(function (ps, pi) {
          var pg = new THREE.CylinderGeometry(ps.rTop, ps.rBot, ps.h, 11, 8);
          var ppos = pg.attributes.position;
          for (var vi = 0; vi < ppos.count; vi++) {
            var vx = ppos.getX(vi), vy = ppos.getY(vi), vz = ppos.getZ(vi);
            var crag = 0.84 + 0.30 * Math.abs(Math.sin(vx * 0.32 + vy * 0.14 + pi) * Math.cos(vz * 0.28 - vy * 0.11));
            ppos.setXYZ(vi, vx * crag, vy, vz * crag);
          }
          pg.computeVertexNormals();
          geoList.push(pg);
          var pm = new THREE.Mesh(pg, pi === 1 ? matGraniteDark : matMountainRock);
          pm.position.set(ps.x, ps.h * 0.5, ps.z);
          kodaiGrp.add(pm);
          // Lush green shola moss cap crowning each Pillar Rock monolith!
          var capG = new THREE.DodecahedronGeometry(ps.rTop * 0.92, 1);
          geoList.push(capG);
          var capM = new THREE.Mesh(capG, matMedianShrub);
          capM.scale.set(1.1, 0.42, 1.1);
          capM.position.set(ps.x, ps.h + 1.2, ps.z);
          kodaiGrp.add(capM);
        });

        // Silver Cascade Waterfall cascading beside Pillar Rocks!
        var scGeo = new THREE.PlaneGeometry(7.5, 42);
        geoList.push(scGeo);
        var scMesh = new THREE.Mesh(scGeo, matWaterfall);
        scMesh.position.set(-4.5, 22, 30);
        scMesh.rotation.y = Math.PI / 2;
        kodaiGrp.add(scMesh);
        // Drifting White Valley Clouds hugging Pillar Rocks!
        for (var kmi = 0; kmi < 5; kmi++) {
          var kmG = new THREE.DodecahedronGeometry(7.2 + (kmi % 2) * 2.5, 1);
          geoList.push(kmG);
          var kmM = new THREE.Mesh(kmG, matMist);
          kmM.scale.set(1.9, 0.55, 1.6);
          kmM.position.set(-4 + kmi * 2.5, 22 + (kmi % 3) * 14, -22 + kmi * 12);
          kodaiGrp.add(kmM);
          chunkMists.push({ mesh: kmM, baseY: kmM.position.y, phase: kmi * 1.3 });
        }

        // Welcome to Kodaikanal Arch Signboard
        var kSignG = new THREE.PlaneGeometry(16, 3.4);
        geoList.push(kSignG);
        var kSign = new THREE.Mesh(kSignG, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#0f766e", "#fef08a", "KODAIKANAL • PILLAR ROCKS • 2,133m", "கொடைக்கானல் • மலைகளின் இளவரசி")
        }));
        kSign.position.set(27, 5.8, -14);
        kSign.rotation.y = Math.PI / 2;
        mkCyl(kodaiGrp, 0.22, 0.26, 6.5, 6, matPole, 27, 3.2, -21);
        mkCyl(kodaiGrp, 0.22, 0.26, 6.5, 6, matPole, 27, 3.2, -7);
        kodaiGrp.add(kSign);
        parent.add(kodaiGrp);

        // 2. South side (+1): Coaker's Walk Viewpoint Pavilion & Kodaikanal Star Lake gleaming in the valley below!
        var cwGrp = new THREE.Group();
        var cwLat = ROAD_HALF_W + 24;
        cwGrp.position.set(midF.x + midF.rx * cwLat, midF.y - 0.3, midF.z + midF.rz * cwLat);
        cwGrp.rotation.y = midF.rotY;
        mkBox(cwGrp, 10, 1.2, 46, matConcrete, 0, 0.3, 0);
        mkBox(cwGrp, 0.45, 1.2, 46, matWhiteTower, 4.8, 1.5, 0); // Coaker's Walk cliff railing
        // Star-shaped Kodaikanal Lake down in the pine valley
        var stLakeG = new THREE.CylinderGeometry(28, 30, 1.2, 10);
        geoList.push(stLakeG);
        var stLake = new THREE.Mesh(stLakeG, matLakeWater);
        stLake.position.set(26, -8.5, 0);
        cwGrp.add(stLake);
        parent.add(cwGrp);
      }

      // ----------------------------------------------------------------------
      // K. YERCAUD — JEWEL OF THE SOUTH (SHEVAROY HILLS: EMERALD LAKE & PAGODA POINT! — Chunk 33, KM 66-68)
      // ----------------------------------------------------------------------
      else if (heroKey === "yercaud_hills") {
        var yrGrp = new THREE.Group();
        var yrLat = ROAD_HALF_W + 42;
        yrGrp.position.set(midF.x + midF.rx * yrLat, midF.y - 5.5, midF.z + midF.rz * yrLat);
        yrGrp.rotation.y = midF.rotY;
        // Yercaud Emerald Lake with Central Island & Pagoda Gazebo
        var yLakeG = new THREE.CylinderGeometry(32, 34, 1.2, 18);
        geoList.push(yLakeG);
        var yLake = new THREE.Mesh(yLakeG, matLakeWater);
        yLake.scale.set(1.0, 1.0, 1.4);
        var yIslG = new THREE.CylinderGeometry(7.5, 10.5, 2.4, 10);
        geoList.push(yIslG);
        var yIsl = new THREE.Mesh(yIslG, matHillForest);
        yIsl.position.set(0, 1.4, 0);
        mkBox(yrGrp, 4.8, 3.6, 4.8, matWhiteTower, 0, 4.4, 0);
        var pagG = new THREE.ConeGeometry(4.4, 2.8, 4);
        geoList.push(pagG);
        var pag = new THREE.Mesh(pagG, matTerracottaRoof);
        pag.position.set(0, 7.6, 0);
        pag.rotation.y = Math.PI / 4;
        var ySignG = new THREE.PlaneGeometry(14.5, 3.1);
        geoList.push(ySignG);
        var ySign = new THREE.Mesh(ySignG, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#065f46", "#fef08a", "YERCAUD SHEVAROY HILLS • 1,515m", "ஏற்காடு ஏரி & காபி தோட்டங்கள்")
        }));
        ySign.position.set(-24, 9.2, -16);
        ySign.rotation.y = -Math.PI / 2;
        yrGrp.add(yLake, yIsl, pag, ySign);
        parent.add(yrGrp);
      }

      // ----------------------------------------------------------------------
      // L. HOGENAKKAL WATERFALLS — NIAGARA OF INDIA (CAUVERY GORGE & CORACLE BOATS! — Chunk 52, KM 104-106)
      // ----------------------------------------------------------------------
      else if (heroKey === "hogenakkal_falls") {
        var hgGrp = new THREE.Group();
        var hgLat = -(ROAD_HALF_W + 36);
        hgGrp.position.set(midF.x + midF.rx * hgLat, midF.y - 1.5, midF.z + midF.rz * hgLat);
        hgGrp.rotation.y = midF.rotY;

        // Carved dark carbonatite horseshoe canyon gorge cliffs
        [
          { x: -18, y: 15, z: -20, rx: 14, ry: 20, rz: 16 },
          { x: -24, y: 18, z: 0,   rx: 15, ry: 24, rz: 20 },
          { x: -18, y: 15, z: 20,  rx: 14, ry: 20, rz: 16 }
        ].forEach(function (hc) {
          var cg = new THREE.DodecahedronGeometry(1.0, 1);
          cg.scale(hc.rx, hc.ry, hc.rz);
          geoList.push(cg);
          var cm = new THREE.Mesh(cg, matGraniteDark);
          cm.position.set(hc.x, hc.y, hc.z);
          hgGrp.add(cm);
        });
        // Wide multi-curtain roaring horseshoe waterfalls!
        [-14, -5, 4, 13].forEach(function (fz, fi) {
          var fg = new THREE.PlaneGeometry(7.6, 26 + (fi % 2) * 5);
          geoList.push(fg);
          var fm = new THREE.Mesh(fg, matWaterfall);
          fm.position.set(-8.5 + Math.abs(fz) * 0.25, 13.5, fz);
          fm.rotation.y = Math.PI / 2 - fz * 0.025;
          hgGrp.add(fm);
        });
        // Turquoise Cauvery Canyon Gorge River + 4 Authentic Round Woven Coracle Boats (பரிசல்)!
        var gPoolG = new THREE.CylinderGeometry(20, 22, 1.4, 16);
        geoList.push(gPoolG);
        var gPool = new THREE.Mesh(gPoolG, matPlungePool);
        gPool.scale.set(1.0, 1.0, 1.45);
        gPool.position.set(4, 0.2, 0);
        hgGrp.add(gPool);
        for (var ci = 0; ci < 4; ci++) {
          var corG = new THREE.CylinderGeometry(2.1, 1.6, 0.85, 12, 1, true);
          geoList.push(corG);
          var cor = new THREE.Mesh(corG, matCoracleWoven);
          cor.position.set(2 + (ci % 2) * 7, 1.0, -14 + ci * 9.5);
          hgGrp.add(cor);
          chunkBoats.push({ mesh: cor, baseY: 1.0, phase: ci * 1.4 });
        }
        // Hanging Steel Suspension Footbridge across the gorge!
        mkBox(hgGrp, 1.8, 0.45, 46, matBridgeSteel, 14, 11.5, 0);
        mkCyl(hgGrp, 0.45, 0.55, 16, 6, matBridgeArchRed, 14, 8, -23);
        mkCyl(hgGrp, 0.45, 0.55, 16, 6, matBridgeArchRed, 14, 8, 23);

        var hSignG = new THREE.PlaneGeometry(15.5, 3.2);
        geoList.push(hSignG);
        var hSign = new THREE.Mesh(hSignG, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#0369a1", "#fef08a", "HOGENAKKAL WATERFALLS • CORACLES", "ஒகேனக்கல் அருவி • காவிரி பள்ளத்தாக்கு")
        }));
        hSign.position.set(22, 5.2, 18);
        hSign.rotation.y = Math.PI / 2;
        hgGrp.add(hSign);
        parent.add(hgGrp);
      }

      // ----------------------------------------------------------------------
      // M. MADURAI MEENAKSHI AMMAN TEMPLE PRECINCT (4 POLYCHROME GOPURAMS + GOLDEN LOTUS TANK — Chunk 138, KM 276)
      // ----------------------------------------------------------------------
      else if (heroKey === "madurai_meenakshi") {
        var mdGrp = new THREE.Group();
        var mdLat = -(ROAD_HALF_W + 48);
        mdGrp.position.set(midF.x + midF.rx * mdLat, midF.y + 0.2, midF.z + midF.rz * mdLat);
        mdGrp.rotation.y = midF.rotY;

        // Sacred Temple Compound Wall & Golden Lotus Tank (Porramarai Kulam)
        mkBox(mdGrp, 64, 3.6, 64, matTempleStripe, 0, 1.8, 0);
        mkBox(mdGrp, 58, 3.8, 58, matConcrete, 0, 1.7, 0);
        var tankG = new THREE.BoxGeometry(20, 0.6, 20);
        geoList.push(tankG);
        var tankM = new THREE.Mesh(tankG, matLakeWater);
        tankM.position.set(0, 3.65, 0);
        mdGrp.add(tankM);
        mkCyl(mdGrp, 1.4, 2.2, 5.2, 8, matGoldEmblem, 0, 6.2, 0); // Golden Lotus finial in center

        // 4 Towering Polychrome Sculpted Raja Gopurams (North, South, East, West!)
        var gopCoords = [
          { x: 28, z: 0, ry: Math.PI / 2 },
          { x: -28, z: 0, ry: Math.PI / 2 },
          { x: 0, z: 28, ry: 0 },
          { x: 0, z: -28, ry: 0 }
        ];
        var gopMats = [matGraniteTemple, matRedStripe, matOotyTrainBlue, matGoldEmblem, matTerracottaRoof];
        gopCoords.forEach(function (gc) {
          var gGrp = new THREE.Group();
          gGrp.position.set(gc.x, 3.6, gc.z);
          gGrp.rotation.y = gc.ry;
          for (var gt = 0; gt < 7; gt++) {
            var gw = 13.5 - gt * 1.45;
            var gd = 8.4 - gt * 0.85;
            mkBox(gGrp, gw, 4.2, gd, gopMats[gt % gopMats.length], 0, 2.1 + gt * 4.2, 0);
          }
          // Barrel-vaulted Sala crest + row of 7 Golden Kalasams
          var crestG = new THREE.CylinderGeometry(1.7, 2.1, 6.4, 8);
          crestG.rotateZ(Math.PI / 2);
          geoList.push(crestG);
          var crest = new THREE.Mesh(crestG, matGoldEmblem);
          crest.position.set(0, 32.8, 0);
          gGrp.add(crest);
          mdGrp.add(gGrp);
        });
        var mdSignG = new THREE.PlaneGeometry(16.5, 3.3);
        geoList.push(mdSignG);
        var mdSign = new THREE.Mesh(mdSignG, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#9f1239", "#fef08a", "MADURAI MEENAKSHI AMMAN TEMPLE", "மதுரை மீனாட்சி சுந்தரேசுவரர் கோவில்")
        }));
        mdSign.position.set(35, 6.2, 0);
        mdSign.rotation.y = Math.PI / 2;
        mdGrp.add(mdSign);
        parent.add(mdGrp);
      }

      // ----------------------------------------------------------------------
      // N. VALPARAI — 40 HAIRPIN BENDS, ANAMALAI TEA HILLS & ALIYAR DAM VISTA (Chunk 153, KM 306)
      // ----------------------------------------------------------------------
      else if (heroKey === "valparai_ghats") {
        var vpGrp = new THREE.Group();
        var vpLat = ROAD_HALF_W + 46;
        vpGrp.position.set(midF.x + midF.rx * vpLat, midF.y - 9.5, midF.z + midF.rz * vpLat);
        vpGrp.rotation.y = midF.rotY;
        // Aliyar Dam Concrete Wall & Sparkling Reservoir far down in the Anamalai Valley!
        mkBox(vpGrp, 10, 14, 66, matConcrete, -18, 5, 0);
        var resG = new THREE.PlaneGeometry(54, 72);
        resG.rotateX(-Math.PI / 2);
        geoList.push(resG);
        var resM = new THREE.Mesh(resG, matLakeWater);
        resM.position.set(14, 10.2, 0);
        var vpSignG = new THREE.PlaneGeometry(16.5, 3.3);
        geoList.push(vpSignG);
        var vpSign = new THREE.Mesh(vpSignG, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#065f46", "#facc15", "VALPARAI • 40 HAIRPIN BENDS", "வால்பாறை தேயிலை மலை & ஆழியார் அணை")
        }));
        vpSign.position.set(-28, 13.8, -16);
        vpSign.rotation.y = -Math.PI / 2;
        vpGrp.add(resM, vpSign);
        parent.add(vpGrp);
      }

      // ----------------------------------------------------------------------
      // O. RAMESWARAM RAMANATHASWAMY TEMPLE & DHANUSHKODI SEA PIER (Chunk 173, KM 346)
      // ----------------------------------------------------------------------
      else if (heroKey === "rameswaram_coast") {
        var rmGrp = new THREE.Group();
        var rmLat = -(ROAD_HALF_W + 38);
        rmGrp.position.set(midF.x + midF.rx * rmLat, midF.y + 0.2, midF.z + midF.rz * rmLat);
        rmGrp.rotation.y = midF.rotY;
        mkBox(rmGrp, 44, 3.8, 52, matTempleStripe, 0, 1.9, 0);
        // Monumental 126-ft Rameswaram East Raja Gopuram in sandstone & gold
        for (var rt = 0; rt < 8; rt++) {
          mkBox(rmGrp, 14.5 - rt * 1.35, 3.8, 9.2 - rt * 0.78, rt % 2 === 0 ? matGraniteTemple : matWhiteTower, 14, 5.4 + rt * 3.8, 0);
        }
        mkBox(rmGrp, 5.2, 2.8, 3.6, matGoldEmblem, 14, 36.8, 0);
        var rmSignG = new THREE.PlaneGeometry(16, 3.2);
        geoList.push(rmSignG);
        var rmSign = new THREE.Mesh(rmSignG, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#0369a1", "#fef08a", "RAMESWARAM & DHANUSHKODI ISLAND", "ராமேஸ்வரம் கோவில் • தனுஷ்கோடி கடற்கரை")
        }));
        rmSign.position.set(24, 5.6, 16);
        rmSign.rotation.y = Math.PI / 2;
        rmGrp.add(rmSign);
        parent.add(rmGrp);

        // Dhanushkodi Ocean Sandbar Pier jutting into the turquoise Palk Strait on South (+1) side!
        var dhGrp = new THREE.Group();
        var dhLat = ROAD_HALF_W + 42;
        dhGrp.position.set(midF.x + midF.rx * dhLat, 0.65, midF.z + midF.rz * dhLat);
        dhGrp.rotation.y = midF.rotY;
        mkBox(dhGrp, 56, 1.2, 8.5, matBeachSand, 18, 0, 0);
        mkBox(dhGrp, 52, 0.35, 5.2, matAsphalt, 18, 0.65, 0);
        mkCyl(dhGrp, 1.8, 2.4, 9.5, 8, matWhiteTower, 44, 4.8, 0); // Ashoka Pillar memorial at Land's End
        mkCyl(dhGrp, 1.1, 1.4, 2.4, 8, matGoldEmblem, 44, 10.6, 0);
        parent.add(dhGrp);
      }
    }

    function addTunnelPortal(parent, geoList, f, title, subtitle) {
      var pGrp = new THREE.Group();
      pGrp.position.set(f.x, f.y, f.z);
      pGrp.rotation.y = f.rotY;

      // Heavy Reinforced Concrete Tunnel Portal Headwall framing the arch cleanly
      var colGeo = new THREE.BoxGeometry(3.2, 11.8, 2.8);
      var lintelGeo = new THREE.BoxGeometry(28.8, 3.6, 2.8);
      var signGeo = new THREE.PlaneGeometry(24.5, 2.6);
      geoList.push(colGeo, lintelGeo, signGeo);

      var cL = new THREE.Mesh(colGeo, matConcrete);
      cL.position.set(-(ROAD_HALF_W + 2.4), 5.9, 0);
      var cR = new THREE.Mesh(colGeo, matConcrete);
      cR.position.set(ROAD_HALF_W + 2.4, 5.9, 0);
      var lintel = new THREE.Mesh(lintelGeo, matDarkConcrete);
      lintel.position.set(0, 10.6, 0);

      var signMat = new THREE.MeshBasicMaterial({ map: makeGantrySignTex("#9a3412", "#facc15", title.toUpperCase(), subtitle), side: THREE.DoubleSide });
      var sFront = new THREE.Mesh(signGeo, signMat);
      sFront.position.set(0, 10.7, -1.48);
      sFront.rotation.y = Math.PI;
      var sBack = new THREE.Mesh(signGeo, signMat);
      sBack.position.set(0, 10.7, 1.48);

      // Blinking-style amber portal warning beacons
      var bGeo = new THREE.BoxGeometry(1.1, 0.45, 0.35);
      geoList.push(bGeo);
      var b1 = new THREE.Mesh(bGeo, matTunnelLight); b1.position.set(-10.5, 8.8, -1.52);
      var b2 = new THREE.Mesh(bGeo, matTunnelLight); b2.position.set(10.5, 8.8, -1.52);
      pGrp.add(cL, cR, lintel, sFront, sBack, b1, b2);
      parent.add(pGrp);
    }

    function addHighwayGantryAtFrame(parent, geoList, f, bgHex, borderHex, title, subtitle) {
      var gGrp = new THREE.Group();
      gGrp.position.set(f.x, f.y, f.z);
      gGrp.rotation.y = f.rotY;

      var spanHalf = ROAD_HALF_W + 1.55;
      // Engineered Galvanized Steel Twin-Chord Truss Portal Gantry (exact authentic Indian NHAI style!)
      var plinthGeo = new THREE.BoxGeometry(1.45, 1.2, 1.85);
      var colGeo = new THREE.CylinderGeometry(0.28, 0.34, 10.4, 8);
      var chordGeo = new THREE.BoxGeometry(spanHalf * 2 + 0.6, 0.34, 0.34);
      var boardGeo = new THREE.BoxGeometry(19.0, 3.25, 0.42);
      // True 6:1 board matching 1536x256 canvas texture (ZERO squashed or stretched city nameplates!)
      var faceGeo = new THREE.PlaneGeometry(18.6, 3.10);
      geoList.push(plinthGeo, colGeo, chordGeo, boardGeo, faceGeo);

      [-1, 1].forEach(function (side) {
        var sx = side * spanHalf;
        var plinth = new THREE.Mesh(plinthGeo, matConcrete);
        plinth.position.set(sx, 0.55, 0);
        var cFront = new THREE.Mesh(colGeo, matBridgeSteel);
        cFront.position.set(sx, 5.7, 0.46);
        var cBack = new THREE.Mesh(colGeo, matBridgeSteel);
        cBack.position.set(sx, 5.7, -0.46);
        gGrp.add(plinth, cFront, cBack);
      });

      // Top & bottom horizontal truss chords spanning cleanly over all 4 highway lanes
      var chordTop = new THREE.Mesh(chordGeo, matBridgeSteel);
      chordTop.position.set(0, 10.65, 0);
      var chordBot = new THREE.Mesh(chordGeo, matBridgeSteel);
      chordBot.position.set(0, 7.65, 0);

      var board = new THREE.Mesh(boardGeo, matDarkConcrete);
      board.position.set(0, 9.15, 0);

      var signMat = new THREE.MeshBasicMaterial({ map: makeGantrySignTex(bgHex, borderHex, title, subtitle) });
      var faceBack = new THREE.Mesh(faceGeo, signMat);
      faceBack.position.set(0, 9.15, -0.24);
      faceBack.rotation.y = Math.PI;
      var faceFront = new THREE.Mesh(faceGeo, signMat);
      faceFront.position.set(0, 9.15, 0.24);

      gGrp.add(chordTop, chordBot, board, faceBack, faceFront);
      parent.add(gGrp);
    }

    function buildCoastalBoat() {
      var b = new THREE.Group();
      var hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 7.6), matWhiteTower);
      var stripe = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.28, 7.7), matRedStripe);
      stripe.position.y = 0.25;
      var cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.25, 2.8), matDarkConcrete);
      cabin.position.set(0, 1.1, -0.7);
      var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.8, 5), matPole);
      mast.position.set(0, 2.6, 1.2);
      b.add(hull, stripe, cabin, mast);
      return b;
    }

    function buildCoastalLighthouse() {
      var lh = new THREE.Group();
      for (var i = 0; i < 6; i++) {
        var rBot = 2.6 - i * 0.22;
        var rTop = 2.6 - (i + 1) * 0.22;
        var band = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 4.2, 10), i % 2 === 0 ? matWhiteTower : matRedStripe);
        band.position.y = 2.1 + i * 4.2;
        lh.add(band);
      }
      var lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.8, 10), matLampGlow);
      lantern.position.y = 26.6;
      var cap = new THREE.Mesh(new THREE.ConeGeometry(1.8, 2.2, 10), matRedStripe);
      cap.position.y = 29.1;
      lh.add(lantern, cap);
      return lh;
    }

    function disposeChunk(chunk) {
      if (!chunk) return;
      rootGroup.remove(chunk.group);
      for (var i = 0; i < chunk.geos.length; i++) {
        try { chunk.geos[i].dispose(); } catch (e) {}
      }
      if (chunk.foams && chunk.foams.length) {
        animatedFoamStrips = animatedFoamStrips.filter(function (item) {
          return chunk.foams.indexOf(item) === -1;
        });
      }
      if (chunk.boats && chunk.boats.length) {
        animatedSeaBoats = animatedSeaBoats.filter(function (item) {
          return chunk.boats.indexOf(item) === -1;
        });
      }
      if (chunk.mists && chunk.mists.length) {
        animatedMistClouds = animatedMistClouds.filter(function (item) {
          return chunk.mists.indexOf(item) === -1;
        });
      }
      if (chunk.rotors && chunk.rotors.length) {
        animatedHeliRotors = animatedHeliRotors.filter(function (item) {
          return chunk.rotors.indexOf(item) === -1;
        });
      }
      if (chunk.gates && chunk.gates.length) {
        animatedHqGates = animatedHqGates.filter(function (item) {
          return chunk.gates.indexOf(item) === -1;
        });
      }
    }

    // ==========================================================================
    // 6. STREAMING CURVED-SPLINE HIGHWAY TRAFFIC (COLORFUL PRIVATE LED BUSES,
    //    YELLOW TNSTC LOCAL GOV BUSES, CARS & LORRIES FOLLOWING BENDS!)
    // ==========================================================================
    var trafficPool = [];
    function initHighwayTraffic() {
      var specs = [
        { laneLat: 6.2,  dir: 1,  speed: 31, kind: "private_bus", color: 0x1d4ed8, lightA: 0x38bdf8, lightB: 0xf43f5e, rimHex: 0xfacc15, sOff: 85 },
        { laneLat: 3.1,  dir: 1,  speed: 37, kind: "car",         color: 0xe2e8f0, sOff: 190 },
        { laneLat: 6.2,  dir: 1,  speed: 28, kind: "local_bus",   color: 0xf5c410, sOff: 310 },
        { laneLat: 6.2,  dir: 1,  speed: 32, kind: "private_bus", color: 0x059669, lightA: 0x84cc16, lightB: 0x22d3ee, rimHex: 0xfde047, sOff: 460 },
        { laneLat: 6.4,  dir: 1,  speed: 24, kind: "lorry",       color: 0xd97706, sOff: 590 },
        { laneLat: 6.2,  dir: 1,  speed: 33, kind: "private_bus", color: 0xea580c, lightA: 0xec4899, lightB: 0x38bdf8, rimHex: 0xf8fafc, sOff: 720 },
        { laneLat: -6.2, dir: -1, speed: 32, kind: "private_bus", color: 0x6d28d9, lightA: 0xf472b6, lightB: 0x22d3ee, rimHex: 0xfacc15, sOff: 140 },
        { laneLat: -3.2, dir: -1, speed: 38, kind: "car",         color: 0xdc2626, sOff: 270 },
        { laneLat: -6.2, dir: -1, speed: 29, kind: "local_bus",   color: 0xf5c410, sOff: 390 },
        { laneLat: -6.2, dir: -1, speed: 33, kind: "private_bus", color: 0xdb2777, lightA: 0x3b82f6, lightB: 0xfacc15, rimHex: 0xfde047, sOff: 530 },
        { laneLat: -6.4, dir: -1, speed: 23, kind: "lorry",       color: 0x1d4ed8, sOff: 660 },
        { laneLat: -6.2, dir: -1, speed: 31, kind: "private_bus", color: 0x0d9488, lightA: 0xfb7185, lightB: 0x22d3ee, rimHex: 0xfacc15, sOff: 790 }
      ];
      for (var i = 0; i < specs.length; i++) {
        var sp = specs[i];
        var mesh = buildSimpleStreamVehicle(sp.kind, sp.color, sp);
        mesh.visible = false;
        rootGroup.add(mesh);
        trafficPool.push({
          mesh: mesh,
          kind: sp.kind,
          color: sp.color,
          laneLat: sp.laneLat,
          dir: sp.dir,
          speed: sp.speed,
          s: sp.sOff
        });
      }
    }

    function buildSimpleStreamVehicle(kind, hex, sp) {
      var g = new THREE.Group();
      var isBus = kind === "bus" || kind === "private_bus" || kind === "local_bus";
      var isPriv = kind === "private_bus";
      var isLocal = kind === "local_bus";
      var bodyMat = new THREE.MeshStandardMaterial({ color: hex, roughness: isPriv ? 0.22 : 0.32, metalness: isPriv ? 0.42 : 0.35 });
      var glassMat = new THREE.MeshStandardMaterial({
        color: isPriv ? 0x040609 : (isLocal ? 0x1e3448 : 0x0f172a),
        roughness: isPriv ? 0.05 : 0.14,
        metalness: isPriv ? 0.35 : 0.65
      });
      var wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
      var headMat = new THREE.MeshBasicMaterial({ color: isPriv && sp && sp.lightA ? sp.lightA : 0xfef9c3 });
      var tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

      var w = kind === "car" ? 2.05 : 2.55;
      var h = kind === "car" ? 1.45 : (isBus ? 3.30 : 3.05);
      var l = kind === "car" ? 4.6 : (isBus ? 11.2 : 9.4);

      var body = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.72, l), bodyMat);
      body.position.y = 0.52 + h * 0.36;
      g.add(body);

      if (kind === "car") {
        var cab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, h * 0.45, l * 0.52), glassMat);
        cab.position.set(0, 0.52 + h * 0.86, -0.2);
        g.add(cab);
      } else if (isPriv) {
        // Colorful Multi-Light Private Luxury Tourist Coach with Glossy Jet-Black Glass & Glowing Neon LEDs!
        var pGlass = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 1.18, l * 0.88), glassMat);
        pGlass.position.set(0, 2.34, 0.15);
        var pFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, 1.56, 0.12), glassMat);
        pFrontGlass.position.set(0, 2.15, l * 0.5 + 0.02);
        var pAc = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.28, 3.6), matWhiteTower);
        pAc.position.set(0, 0.52 + h * 0.72 + 0.14, 0.2);

        var colA = (sp && sp.lightA) || 0x38bdf8;
        var colB = (sp && sp.lightB) || 0xa855f7;
        var ledMatA = new THREE.MeshBasicMaterial({ color: colA });
        var ledMatB = new THREE.MeshBasicMaterial({ color: colB });
        var fogMatY = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        var stripeMatW = new THREE.MeshBasicMaterial({ color: 0xffffff });

        // Roofline, window-line, underglow & front chin LED bars + 3 crisp white lower side stripes!
        for (var ls = -1; ls <= 1; ls += 2) {
          var rBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, l * 0.92), ledMatA);
          rBar.position.set(ls * (w * 0.5 + 0.03), 2.95, 0);
          var wBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, l * 0.86), ledMatB);
          wBar.position.set(ls * (w * 0.5 + 0.04), 1.66, 0.1);
          var uBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, l * 0.86), ledMatB);
          uBar.position.set(ls * (w * 0.45), 0.26, 0);
          var sStr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, l * 0.78), stripeMatW);
          sStr.position.set(ls * (w * 0.5 + 0.03), 0.96, 0);
          g.add(rBar, wBar, uBar, sStr);
        }
        var fBrow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.07, 0.07), ledMatA);
        fBrow.position.set(0, 2.94, l * 0.5 + 0.04);
        var fChin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.09, 0.09), ledMatA);
        fChin.position.set(0, 0.30, l * 0.5 + 0.04);
        var fFog = new THREE.Mesh(new THREE.BoxGeometry(w * 0.80, 0.14, 0.08), fogMatY);
        fFog.position.set(0, 0.56, l * 0.5 + 0.04);
        var rGlow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.08, 0.08), ledMatB);
        rGlow.position.set(0, 2.95, -l * 0.5 - 0.04);
        g.add(pGlass, pFrontGlass, pAc, fBrow, fChin, fFog, rGlow);
        g.userData.streamNeon = {
          matA: ledMatA,
          matB: ledMatB,
          cA: new THREE.Color(colA),
          cB: new THREE.Color(colB),
          tmp: new THREE.Color()
        };
      } else if (isLocal) {
        // Yellow & Metallic Charcoal TNSTC 188 ECR Government Local Bus!
        var charMat = new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.34, metalness: 0.36 });
        var navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.40 });
        var chromeBarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.82 });
        var ledOrgMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });
        var ecrMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

        var upperBelt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 1.30, l + 0.02), charMat);
        upperBelt.position.set(0, 2.38, 0);
        var lGlass = new THREE.Mesh(new THREE.BoxGeometry(w + 0.07, 0.96, l * 0.84), glassMat);
        lGlass.position.set(0, 2.28, 0.1);
        var lFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 1.48, 0.10), glassMat);
        lFrontGlass.position.set(0, 2.12, l * 0.5 + 0.02);
        var navyLine = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.14, l * 0.98), navyMat);
        navyLine.position.set(0, 1.12, 0);
        var ledSign = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.26, 0.06), ledOrgMat);
        ledSign.position.set(0, 2.74, l * 0.5 + 0.06);
        var ecrBadge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.06), ecrMat);
        ecrBadge.position.set(0, 2.48, l * 0.5 + 0.07);
        for (var gs = -1; gs <= 1; gs += 2) {
          [1.88, 2.02, 2.16].forEach(function (by) {
            var bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, l * 0.82), chromeBarMat);
            bar.position.set(gs * (w * 0.5 + 0.05), by, 0.1);
            g.add(bar);
          });
        }
        g.add(upperBelt, lGlass, lFrontGlass, navyLine, ledSign, ecrBadge);
      } else if (kind === "bus") {
        var winStrip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 1.05, l * 0.84), glassMat);
        winStrip.position.set(0, 2.35, 0.1);
        var roofAc = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 3.6), matWhiteTower);
        roofAc.position.set(0, 0.52 + h * 0.72 + 0.16, 0.2);
        g.add(winStrip, roofAc);
      } else {
        var cargo = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 2.2, l * 0.68), matConcrete);
        cargo.position.set(0, 2.0, -1.2);
        g.add(cargo);
      }

      // Crisp LED headlights & taillights
      var hl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.22, 0.08), headMat);
      hl.position.set(0, 0.92, l * 0.5 + 0.03);
      var tl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.22, 0.08), tailMat);
      tl.position.set(0, 0.95, -l * 0.5 - 0.03);
      g.add(hl, tl);

      var wGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.32, 10);
      wGeo.rotateZ(Math.PI / 2);
      var rimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.35, 10);
      rimGeo.rotateZ(Math.PI / 2);
      var rimMat = isPriv && sp && sp.rimHex
        ? new THREE.MeshStandardMaterial({ color: sp.rimHex, roughness: 0.32, metalness: 0.4 })
        : (isLocal ? new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 }) : null);
      var wzs = kind === "car" ? [-1.45, 1.45] : [-3.3, 3.1];
      for (var wi = 0; wi < wzs.length; wi++) {
        for (var ws = -1; ws <= 1; ws += 2) {
          var wh = new THREE.Mesh(wGeo, wheelMat);
          wh.position.set(ws * (w * 0.5), 0.44, wzs[wi]);
          g.add(wh);
          if (rimMat) {
            var rm = new THREE.Mesh(rimGeo, rimMat);
            rm.position.set(ws * (w * 0.5), 0.44, wzs[wi]);
            g.add(rm);
          }
        }
      }
      return g;
    }

    initHighwayTraffic();

    // Initialize the 4 Real Connected Tamil Nadu Mountain Ghat & Forest Branches (Ooty, Kodaikanal, Valparai, Courtallam)!
    if (typeof global.createSheruTamilNaduBranches === "function") {
      branchSystem = global.createSheruTamilNaduBranches(THREE, {
        rootGroup: rootGroup,
        isMobile: isMobile,
        sampleMainRoad: sampleRoad,
        makeSmallBoardTex: makeSmallBoardTex,
        makeGantrySignTex: makeGantrySignTex,
        hillRidgeNoise: hillRidgeNoise,
        mats: {
          asphaltMain: matAsphalt,
          asphaltOoty: matAsphaltOoty,
          asphaltKodai: matAsphaltKodai,
          asphaltVillage: matAsphaltVillage,
          asphaltForest: matAsphaltForest,
          concrete: matConcrete,
          darkConcrete: matDarkConcrete,
          graniteDark: matGraniteDark,
          mountainRock: matMountainRock,
          realisticHills: matRealisticHills,
          hillForest: matHillForest,
          ghatParapetY: matGhatParapetY,
          ghatParapetB: matGhatParapetB,
          redStripe: matRedStripe,
          whiteTower: matWhiteTower,
          mirrorGlass: matMirrorGlass,
          pole: matPole,
          bridgeSteel: matBridgeSteel,
          bark: matBark,
          palmBark: matPalmBark,
          treeCrown: matTreeCrown1,
          palmLeaf: matPalmLeaf,
          pineFoliage: matPineFoliage,
          mist: matMist,
          lakeWater: matLakeWater,
          riverWater: matRiverWater,
          waterfall: matWaterfall,
          plungePool: matPlungePool,
          woodViewpoint: matWoodViewpoint,
          terracottaRoof: matTerracottaRoof,
          ootyTrainBlue: matOotyTrainBlue,
          ootyTrainCream: matOotyTrainCream,
          glasshouse: matGlasshouse,
          petrolBlue: matPetrolBlue,
          villageWalls: matVillageWalls
        },
        geos: {
          useOrganicNature: useOrganicNature,
          treeTrunk: geoTreeTrunk,
          treeCrown: geoTreeCrown1,
          palmTrunk: geoPalmTrunk,
          palmHead: geoPalmHead,
          pineTrunk: geoPineTrunk,
          pineTier1: geoPineTier1,
          pineTier2: geoPineTier2
        }
      });
      if (branchSystem && branchSystem.DISCOVERY_SPOTS) {
        for (var bds = 0; bds < branchSystem.DISCOVERY_SPOTS.length; bds++) {
          DISCOVERY_SPOTS.push(branchSystem.DISCOVERY_SPOTS[bds]);
        }
      }
    }

    // Preload smooth continuous chunks ahead with strict 1-chunk/frame budget for silky-smooth FPS!
    function ensureChunksAroundS(playerS, immediate) {
      var baseIdx = Math.floor(Math.max(0, Math.min(TOTAL_S - 1, playerS)) / CHUNK_LEN);
      var behind = isMobile ? 2 : 3;
      var ahead = isMobile ? 4 : 6;
      var minIdx = Math.max(0, baseIdx - behind);
      var maxIdx = Math.min(TOTAL_CHUNKS - 1, baseIdx + ahead);

      activeChunks.forEach(function (chunk, idx) {
        if (idx < minIdx || idx > maxIdx) {
          disposeChunk(chunk);
          activeChunks.delete(idx);
        }
      });

      var builtCount = 0;
      var order = [];
      for (var idx = minIdx; idx <= maxIdx; idx++) order.push(idx);
      order.sort(function (a, b) { return Math.abs(a - baseIdx) - Math.abs(b - baseIdx); });

      for (var i = 0; i < order.length; i++) {
        var cIdx = order[i];
        if (!activeChunks.has(cIdx)) {
          activeChunks.set(cIdx, buildChunk(cIdx));
          builtCount++;
          if (!immediate && builtCount >= 1) break;
        }
      }
    }

    // Boot fast: build only the entrance portal chunks immediately; stream the rest smoothly on approach!
    for (var bootIdx = 0; bootIdx < (isMobile ? 2 : 3); bootIdx++) {
      activeChunks.set(bootIdx, buildChunk(bootIdx));
    }

    // ==========================================================================
    // 7. PER-FRAME UPDATE (STREAMING CHUNKS, BRANCHES, SEA WAVES & TRAFFIC)
    // ==========================================================================
    var lastTunnelFactor = 0;

    function update(dt, now, focusX, focusZ, focusY) {
      var onCorridor = (focusX >= START_X - 780 && focusX <= START_X + TOTAL_S + 600);
      rootGroup.visible = onCorridor;

      if (focusX >= START_X - 620) {
        var curS = Math.max(0, Math.min(TOTAL_S, focusX - START_X));
        ensureChunksAroundS(curS, false);
      } else if (activeChunks.size > 3) {
        // Unload distant highway chunks when player is deep inside Sheru City!
        activeChunks.forEach(function (chunk, idx) {
          if (idx > 2) {
            disposeChunk(chunk);
            activeChunks.delete(idx);
          }
        });
      }

      if (branchSystem && onCorridor) {
        branchSystem.update(dt, now, focusX, focusZ, focusY);
      }

      if (!onCorridor) {
        for (var hti = 0; hti < trafficPool.length; hti++) {
          if (trafficPool[hti].mesh.visible) trafficPool[hti].mesh.visible = false;
        }
        lastTunnelFactor = 0;
        return { onHighway: false, tunnelFactor: 0, query: null, atmosphere: null };
      }

      seaTex.offset.x = (now * 0.000045) % 1;
      seaTex.offset.y = (now * 0.000032) % 1;
      riverTex.offset.y = (now * 0.00018) % 1;
      waterfallTex.offset.y = (now * 0.00085) % 1;

      var animCullSq = 560 * 560;
      for (var fi = 0; fi < animatedFoamStrips.length; fi++) {
        var fm = animatedFoamStrips[fi];
        var fdx = fm.baseX - focusX;
        var fdz = fm.baseZ - focusZ;
        if (fdx * fdx + fdz * fdz > animCullSq) continue;
        var wave = Math.sin(now * 0.0022 + fm.phase) * 2.2;
        fm.mesh.position.set(fm.baseX + fm.nx * wave, 0, fm.baseZ + fm.nz * wave);
      }
      for (var bi = 0; bi < animatedSeaBoats.length; bi++) {
        var bt = animatedSeaBoats[bi];
        var bdx = bt.mesh.position.x - focusX;
        var bdz = bt.mesh.position.z - focusZ;
        if (bdx * bdx + bdz * bdz > animCullSq) continue;
        bt.mesh.position.y = bt.baseY + Math.sin(now * 0.0024 + bt.phase) * 0.16;
        bt.mesh.rotation.z = Math.sin(now * 0.0019 + bt.phase) * 0.045;
      }
      for (var mi = 0; mi < animatedMistClouds.length; mi++) {
        var mc = animatedMistClouds[mi];
        var mdx = mc.mesh.position.x - focusX;
        var mdz = mc.mesh.position.z - focusZ;
        if (mdx * mdx + mdz * mdz > animCullSq) continue;
        mc.mesh.position.y = mc.baseY + Math.sin(now * 0.0026 + mc.phase) * 0.75;
        var ms = 0.92 + Math.sin(now * 0.002 + mc.phase) * 0.14;
        mc.mesh.scale.set(ms, ms, ms);
      }
      for (var ri = 0; ri < animatedHeliRotors.length; ri++) {
        animatedHeliRotors[ri].rotation.y += dt * 4.5;
      }
      for (var gi = 0; gi < animatedHqGates.length; gi++) {
        var gt = animatedHqGates[gi];
        var distSq = (focusX - gt.wx) * (focusX - gt.wx) + (focusZ - gt.wz) * (focusZ - gt.wz);
        var targetAng = distSq < 68 * 68 ? -Math.PI * 0.44 : 0;
        if (Math.abs(targetAng - gt.curAngle) > 0.001) {
          gt.curAngle += (targetAng - gt.curAngle) * Math.min(1, dt * 4.5);
          gt.pivot.rotation.x = gt.curAngle;
        }
      }

      // Query current road (Main Corridor or Connected Branch)
      var q = queryRoadAtWorld(focusX, focusZ, focusY);
      var onBranchNow = !!(q && q.isBranch);

      // Update Curved-Spline AI Highway Traffic (auto-scaled inside dynamic lane widths & hidden when deep up a mountain branch)
      var showTraffic = focusX >= START_X - 180 && !onBranchNow;
      var pS = Math.max(0, Math.min(TOTAL_S, focusX - START_X));
      var nowMs = typeof now === "number" ? now : performance.now();
      for (var ti = 0; ti < trafficPool.length; ti++) {
        var tv = trafficPool[ti];
        if (tv.mesh.visible !== showTraffic) tv.mesh.visible = showTraffic;
        if (!showTraffic) continue;

        var yieldNow = nowMs < (tv.yieldUntil || 0);
        if (!yieldNow && tv.mesh.position) {
          var tdx = focusX - tv.mesh.position.x;
          var tdz = focusZ - tv.mesh.position.z;
          var distSqT = tdx * tdx + tdz * tdz;
          if (distSqT < 15.5 * 15.5) {
            var tfCheck = sampleRoad(tv.s);
            var fwdDot = (tdx * tfCheck.tx + tdz * tfCheck.tz) * tv.dir;
            var latDot = Math.abs(tdx * tfCheck.rx + tdz * tfCheck.rz);
            if ((fwdDot > -4.0 && fwdDot < 15.0 && latDot < 3.8) || distSqT < 5.6 * 5.6) {
              yieldNow = true;
            }
          }
        }

        var tf = sampleRoad(tv.s);
        // Adapt AI traffic speed smoothly to regional road class (slower in villages & town streets!)
        var speedScale = tf.roadClass === "village_road" ? 0.52 : (tf.roadClass === "town_street" ? 0.62 : 1.0);
        if (!yieldNow) {
          tv.s += tv.dir * tv.speed * speedScale * dt;
        }
        if (tv.s < pS - 360) tv.s = Math.min(TOTAL_S - 20, pS + 520 + (ti * 47) % 180);
        if (tv.s > pS + 680) tv.s = Math.max(20, pS - 260 - (ti * 39) % 140);
        if (tv.s < 20) tv.s = Math.min(TOTAL_S - 40, pS + 420);
        if (tv.s > TOTAL_S - 20) tv.s = Math.max(40, pS - 240);

        tf = sampleRoad(tv.s);
        var dynLaneMax = Math.max(2.1, (tf.halfW || ROAD_HALF_W) * 0.48);
        var safeLat = (tv.laneLat >= 0 ? 1 : -1) * Math.min(Math.abs(tv.laneLat), dynLaneMax);
        tv.mesh.position.set(
          tf.x + tf.rx * safeLat,
          tf.y + 0.04,
          tf.z + tf.rz * safeLat
        );
        tv.mesh.rotation.y = tv.dir > 0 ? tf.rotY : (tf.rotY + Math.PI);
        tv.mesh.rotation.x = tv.dir > 0 ? -tf.slopeY * 0.85 : tf.slopeY * 0.85;
        if (tv.mesh.userData && tv.mesh.userData.streamNeon) {
          var sn = tv.mesh.userData.streamNeon;
          var pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0024 + ti * 1.3);
          sn.matA.color.copy(sn.cA).lerp(sn.cB, pulse);
          sn.matB.color.copy(sn.cB).lerp(sn.cA, pulse);
        }
      }

      var curHalf = (q && q.frame && q.frame.halfW) ? q.frame.halfW : ROAD_HALF_W;
      var targetTunnel = (q && !q.isBranch && q.absLateral <= curHalf + 2 && q.frame.inTunnelBarrel) ? 1 : 0;
      lastTunnelFactor += (targetTunnel - lastTunnelFactor) * Math.min(1, dt * 6.5);
      return {
        onHighway: !!(q && (q.isBranch || (q.absLateral <= curHalf + 18 && focusX >= START_X - 10))),
        tunnelFactor: lastTunnelFactor,
        query: q,
        atmosphere: q && q.frame ? q.frame.atmosphere : null
      };
    }

    // ==========================================================================
    // 8. PUBLIC API FOR DRIVING PHYSICS, COLLISIONS, ELEVATION & WORLD MAP
    // ==========================================================================
    function getElevationAt(wx, wz, hintY) {
      if (wx < START_X - 24) return null;
      var q = queryRoadAtWorld(wx, wz, hintY);
      if (!q) return null;
      return q.frame.y;
    }

    function getSlopeAt(wx, wz, hintY) {
      if (wx < START_X - 12) return 0;
      var q = queryRoadAtWorld(wx, wz, hintY);
      var hw = (q && q.frame && q.frame.halfW) ? q.frame.halfW : ROAD_HALF_W;
      if (!q || q.absLateral > hw + 3) return 0;
      return q.frame.slopeY;
    }

    function getRoadMetadataAt(wx, wz, hintY) {
      if (wx < START_X - 12) return null;
      var q = queryRoadAtWorld(wx, wz, hintY);
      if (!q || !q.frame) return null;
      return {
        roadClass: q.frame.roadClass || "national_highway",
        halfW: q.frame.halfW || ROAD_HALF_W,
        speedLimit: q.frame.speedLimit || 80,
        grip: q.frame.grip || 0.96,
        atmosphere: q.frame.atmosphere || "plains",
        regionName: (q.frame.zone && (q.frame.zone.region || q.frame.zone.name)) || "Tamil Nadu",
        zoneName: (q.frame.zone && q.frame.zone.name) || "Tamil Nadu Highway",
        isBranch: !!q.isBranch,
        branchId: q.branchId || null,
        km: q.frame.km || 0,
        elevation: q.frame.y || 0,
        slopeY: q.frame.slopeY || 0
      };
    }

    // Dynamic variable-width & branch-aware road containment (leaves junction mouths open for real turn-offs!)
    function constrainToRoad(wx, wz, radius, hintY) {
      if (wx < START_X + 2) return null;
      var q = queryRoadAtWorld(wx, wz, hintY);
      if (!q) return null;

      if (q.isBranch && branchSystem) {
        return branchSystem.constrainToBranch(q, wx, wz, radius);
      }

      var f = q.frame;
      var curHalfW = f.halfW || ROAD_HALF_W;
      var maxLat = Math.max(2.6, curHalfW - 0.55 - (radius || 1.2));
      var hit = false;
      var outX = wx;
      var outZ = wz;

      // Check if vehicle is at one of the 4 connected Branch Junction mouths (leave exit side wide open!)
      var openSide = 0;
      if (branchSystem) {
        var jList = branchSystem.getJunctions();
        for (var ji = 0; ji < jList.length; ji++) {
          if (Math.abs(q.s - jList[ji].junctionS) < 26) {
            openSide = jList[ji].sideSign;
            break;
          }
        }
      }

      if (q.lateral > maxLat && openSide !== 1) {
        var push = q.lateral - maxLat;
        outX -= f.rx * push;
        outZ -= f.rz * push;
        hit = true;
      } else if (q.lateral < -maxLat && openSide !== -1) {
        var pushL = -maxLat - q.lateral;
        outX += f.rx * pushL;
        outZ += f.rz * pushL;
        hit = true;
      }

      // Central Jersey barrier ONLY on divided 4/6-lane highways, bridges & tunnels (and open at branch junctions!)
      var medHalf = 0.72 + (radius || 1.1);
      if (q.s > 22 && openSide === 0 && isDividedRoadClass(f.roadClass) && Math.abs(q.lateral) < medHalf) {
        var sign = q.lateral >= 0 ? 1 : -1;
        var medPush = medHalf - Math.abs(q.lateral);
        outX += f.rx * (sign * medPush);
        outZ += f.rz * (sign * medPush);
        hit = true;
      }

      if (q.s >= TOTAL_S - 14) {
        var backF = sampleRoad(TOTAL_S - 14);
        outX = backF.x + backF.rx * Math.max(-maxLat, Math.min(maxLat, q.lateral));
        outZ = backF.z + backF.rz * Math.max(-maxLat, Math.min(maxLat, q.lateral));
        hit = true;
      }
      return { x: outX, z: outZ, hit: hit, frame: f };
    }

    var ROAD_CLASS_LABELS = {
      national_highway: "National Hwy",
      state_highway: "State Hwy",
      village_road: "Village Road",
      coastal_road: "Coastal Road",
      forest_road: "Forest Road",
      town_street: "Town Street",
      mountain_ghat: "Mountain Ghat",
      river_bridge: "River Bridge",
      sea_bridge: "Sea Bridge",
      tunnel: "Mountain Tunnel"
    };

    function getZoneLabelAt(wx, wz, hintY) {
      if (wx < START_X - 8) return null;
      var q = queryRoadAtWorld(wx, wz, hintY);
      var hw = (q && q.frame && q.frame.halfW) ? q.frame.halfW : ROAD_HALF_W;
      if (!q || q.absLateral > hw + 45) return null;
      var rcTag = ROAD_CLASS_LABELS[q.frame.roadClass] || "Highway";
      if (q.isBranch) {
        var altM = Math.round(800 + Math.max(0, q.frame.y) * 10.5);
        return q.frame.zone.name + " · " + rcTag + " · " + altM + "m";
      }
      var kmStr = (Math.round(q.frame.km * 10) / 10).toFixed(1);
      return "KM " + kmStr + " · " + q.frame.zone.name + " (" + rcTag + ")";
    }

    function getAnchorForKm(km, label) {
      var s = Math.max(10, Math.min(TOTAL_S - 40, km * METERS_PER_KM));
      var f = sampleRoad(s);
      var laneLat = Math.min(5.2, Math.max(2.1, (f.halfW || ROAD_HALF_W) * 0.44));
      return {
        x: f.x + f.rx * laneLat,
        y: f.y,
        z: f.z + f.rz * laneLat,
        rotY: f.rotY,
        s: s,
        label: label || ("KM " + Math.round(km) + " · " + f.zone.name)
      };
    }

    function getAnchorForBranch(branchId, progressT, label) {
      if (!branchSystem) return null;
      return branchSystem.getAnchor(branchId, progressT, label);
    }

    function preloadAtWorld(wx, wz, hintY) {
      if (wx >= START_X - 240) {
        var s = Math.max(0, Math.min(TOTAL_S, wx - START_X));
        ensureChunksAroundS(s, true);
        if (branchSystem && typeof wz === "number") {
          branchSystem.preloadAtWorld(wx, wz, hintY);
        }
      }
    }

    function getTrafficPool() {
      return trafficPool;
    }

    function getDiscoverySpotAt(wx, wz, hintY) {
      if (wx < START_X - 20) return null;
      var q = queryRoadAtWorld(wx, wz, hintY);
      if (!q) return null;
      if (q.isBranch && branchSystem) {
        return branchSystem.getDiscoverySpotAt(wx, wz, hintY);
      }
      if (q.absLateral > (q.frame.halfW || ROAD_HALF_W) + 90) return null;
      var km = q.frame.km;
      for (var i = 0; i < DISCOVERY_SPOTS.length; i++) {
        var sp = DISCOVERY_SPOTS[i];
        if (sp.branchId) continue;
        if (Math.abs(km - sp.km) <= sp.radiusKm) return sp;
      }
      return null;
    }

    // Export complete Tamil Nadu Regional Road Network topology for Interactive 2D World Map & Live GPS!
    function getWorldMapData() {
      var mainPoly = [];
      for (var km = 0; km <= TOTAL_KM; km += 4) {
        var f = sampleRoad(km * METERS_PER_KM);
        mainPoly.push({ x: f.x, y: f.y, z: f.z, km: km, roadClass: f.roadClass, region: f.zone.region || f.zone.name });
      }
      var mainSpots = [];
      for (var i = 0; i < DISCOVERY_SPOTS.length; i++) {
        var sp = DISCOVERY_SPOTS[i];
        if (sp.branchId) continue;
        var fs = sampleRoad(sp.km * METERS_PER_KM);
        mainSpots.push({
          id: sp.id,
          name: sp.name,
          tamil: sp.tamil,
          region: sp.region,
          km: sp.km,
          roadClass: fs.roadClass,
          x: fs.x,
          y: fs.y,
          z: fs.z
        });
      }
      return {
        startX: START_X,
        startZ: START_Z,
        totalKm: TOTAL_KM,
        mainPolyline: mainPoly,
        mainLandmarks: mainSpots,
        branches: branchSystem ? branchSystem.getMapData() : []
      };
    }

    return {
      rootGroup: rootGroup,
      START_X: START_X,
      TOTAL_S: TOTAL_S,
      TOTAL_KM: TOTAL_KM,
      MAX_X: START_X + TOTAL_S + 80,
      DISCOVERY_SPOTS: DISCOVERY_SPOTS,
      sampleRoad: sampleRoad,
      queryRoadAtWorld: queryRoadAtWorld,
      update: update,
      getElevationAt: getElevationAt,
      getSlopeAt: getSlopeAt,
      getRoadMetadataAt: getRoadMetadataAt,
      constrainToRoad: constrainToRoad,
      getZoneLabelAt: getZoneLabelAt,
      getDiscoverySpotAt: getDiscoverySpotAt,
      getAnchorForKm: getAnchorForKm,
      getAnchorForBranch: getAnchorForBranch,
      preloadAtWorld: preloadAtWorld,
      getTrafficPool: getTrafficPool,
      getWorldMapData: getWorldMapData
    };
  }

  global.createSheruChennai500KmHighway = createSheruChennai500KmHighway;
})(typeof window !== "undefined" ? window : globalThis);
