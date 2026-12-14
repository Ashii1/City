(function (global) {
  "use strict";

  // ============================================================================
  // SHERU CITY — REAL CONNECTED TAMIL NADU MOUNTAIN GHAT & FOREST BRANCHES
  // 4 Physically Connected Multi-Kilometer 3D Branches Anchored to Main Corridor:
  //   1. NILGIRIS / OOTY / COONOOR  (KM 192 North — 9 real 180° hairpin bends,
  //      continuous +136m climb, tea terraces, Toy Train viaduct, mist, Ooty Lake)
  //   2. KODAIKANAL / PALANI HILLS  (KM 250 North — 7 organic forest switchbacks,
  //      +122m climb, pine/eucalyptus canopy, Silver Cascade, Pillar Rocks, Star Lake)
  //   3. POLLACHI / VALPARAI GHATS  (KM 222 South — Pollachi coconut road,
  //      Aliyar Dam reservoir, Monkey Falls, 8 Anamalai rainforest hairpins, tea estates)
  //   4. COURTALLAM WESTERN GHATS   (KM 396 North — Tenkasi rural village approach
  //      into shaded Western Ghats forest road & roaring Courtallam Waterfalls)
  // Mobile Android optimized: 160m lazy-streamed chunks, GPU instancing, zero leaks.
  // ============================================================================

  function createSheruTamilNaduBranches(THREE, ctx) {
    ctx = ctx || {};
    var rootGroup = new THREE.Group();
    rootGroup.name = "SheruTamilNaduBranches";
    if (ctx.rootGroup) ctx.rootGroup.add(rootGroup);

    var isMobile = !!ctx.isMobile;
    var sampleMainRoad = ctx.sampleMainRoad;
    var mats = ctx.mats || {};
    var geos = ctx.geos || {};
    var makeSmallBoardTex = ctx.makeSmallBoardTex;
    var makeGantrySignTex = ctx.makeGantrySignTex;
    var hillRidgeNoise = ctx.hillRidgeNoise || function (wx, wz) {
      return 0.5 + 0.5 * Math.sin(wx * 0.01 + wz * 0.01);
    };

    var SAMPLE_STEP = 6.0; // 6m dense uniform resampling along every branch spline
    var CHUNK_LEN = 160.0; // 160m lazy streaming chunk size
    var CELL_SIZE = 100.0; // spatial grid cell size for O(1) lookup

    var dummy = new THREE.Object3D();
    var tempColor = new THREE.Color();
    var animatedMists = [];
    var animatedBoats = [];

    function smoothstep(e0, e1, x) {
      var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 || 1)));
      return t * t * (3 - 2 * t);
    }

    function deterministicRand(seedVal) {
      var s = Math.abs(Math.floor(seedVal * 9301 + 49297)) % 233280;
      return function () {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
      };
    }

    // Helper: Convert branch-local coordinates (u = along junction normal outward from main road,
    // v = parallel to main road tangent, dy = height above junction road) into world THREE.Vector3!
    function localToWorld(anchor, sideSign, u, v, dy) {
      var outX = anchor.rx * sideSign;
      var outZ = anchor.rz * sideSign;
      return new THREE.Vector3(
        anchor.x + outX * u + anchor.tx * v,
        anchor.y + dy,
        anchor.z + outZ * u + anchor.tz * v
      );
    }

    // Build an authentic serpentine mountain ghat waypoint list with genuine ~180° hairpin bends
    // where each switchback leg rises smoothly and maintains >= 56m lateral tier clearance!
    function generateOotyHairpinWaypoints(anchor, sideSign) {
      var pts = [];
      // 0. Smooth bell-mouth exit curving smoothly off NH-544 Coimbatore/Mettupalayam northward!
      pts.push(localToWorld(anchor, sideSign, 0, 0, 0.0));
      pts.push(localToWorld(anchor, sideSign, 16, 14, 0.25));
      pts.push(localToWorld(anchor, sideSign, 52, 24, 1.4));
      pts.push(localToWorld(anchor, sideSign, 115, 22, 4.2));
      pts.push(localToWorld(anchor, sideSign, 195, 5, 8.0));
      pts.push(localToWorld(anchor, sideSign, 265, -26, 12.2));

      // 1..9: 9 REAL 180° Nilgiri Mountain Hairpin Switchbacks!
      // Each tier advances +64m deeper into the Nilgiri mountainside (u) and climbs +11.6m (dy),
      // sweeping +/- 145m laterally along the mountain face (v) with generous R≈32m hairpin arcs!
      var curU = 315;
      var curY = 16.5;
      var sweepHalf = 138;
      var dir = 1; // alternates +1 / -1 across mountain face
      for (var h = 0; h < 9; h++) {
        var vStart = -dir * sweepHalf;
        var vMid = 0;
        var vEnd = dir * sweepHalf;
        // Straight-ish diagonal traverse across mountain face
        pts.push(localToWorld(anchor, sideSign, curU, vStart * 0.62, curY));
        pts.push(localToWorld(anchor, sideSign, curU + 14, vMid, curY + 3.4));
        pts.push(localToWorld(anchor, sideSign, curU + 26, vEnd * 0.72, curY + 6.8));
        // Hairpin bend apex (outer sweeping ~180° loop with generous bus turning radius!)
        pts.push(localToWorld(anchor, sideSign, curU + 44, vEnd + dir * 24, curY + 9.2));
        pts.push(localToWorld(anchor, sideSign, curU + 64, vEnd + dir * 10, curY + 11.4));
        curU += 72;
        curY += 12.2;
        dir = -dir;
      }

      // Upper Nilgiri Ridge -> Coonoor Tea Town -> Toy Train Viaduct -> Doddabetta Viewpoint -> Ooty Boat Lake!
      pts.push(localToWorld(anchor, sideSign, curU + 35, dir * 55, curY + 3.2));
      pts.push(localToWorld(anchor, sideSign, curU + 105, dir * 10, curY + 5.6));
      pts.push(localToWorld(anchor, sideSign, curU + 185, -dir * 38, curY + 7.4));
      pts.push(localToWorld(anchor, sideSign, curU + 275, -dir * 12, curY + 8.8));
      pts.push(localToWorld(anchor, sideSign, curU + 365, dir * 32, curY + 9.5));
      pts.push(localToWorld(anchor, sideSign, curU + 455, dir * 18, curY + 9.8));
      return pts;
    }

    // Distinct organic forest-valley switchback geometry for Kodaikanal / Palani Hills!
    // Wider sweeping S-curves & forest shelf climbs (visually & geometrically distinct from Ooty!)
    function generateKodaikanalWaypoints(anchor, sideSign) {
      var pts = [];
      pts.push(localToWorld(anchor, sideSign, 0, 0, 0.0));
      pts.push(localToWorld(anchor, sideSign, 16, 15, 0.25));
      pts.push(localToWorld(anchor, sideSign, 56, 36, 1.8));
      pts.push(localToWorld(anchor, sideSign, 130, 62, 6.2));
      pts.push(localToWorld(anchor, sideSign, 210, 108, 12.0));

      // 7 Wide Sweeping Palani Forest Switchbacks with organic asymmetric valley ledges
      var steps = [
        [270,  165, 19.5], [320,  118, 26.0], [365,  -45, 33.5], [420, -155, 41.5], // Bend 1-2 -> Silver Cascade
        [485, -135, 48.0], [540,   20, 56.0], [605,  175, 64.5], [670,  155, 72.0], // Bend 3-4 -> Pine Forest
        [725,  -20, 79.5], [790, -168, 87.5], [855, -142, 95.0], [915,   35, 102.5], // Bend 5-6 -> Guna Caves
        [980,  162, 109.5], [1045, 118, 114.5], [1110,  15, 118.0], // Bend 7 -> Pillar Rocks
        [1190, -48, 120.5], [1285, -18, 122.0], [1385,  42, 122.4], [1480,  20, 122.6] // Coaker's Walk -> Star Lake
      ];
      for (var i = 0; i < steps.length; i++) {
        pts.push(localToWorld(anchor, sideSign, steps[i][0], steps[i][1], steps[i][2]));
      }
      return pts;
    }

    // Pollachi Coconut Groves -> Aliyar Dam Reservoir -> Monkey Falls -> 8 Valparai Rainforest Hairpins!
    function generateValparaiWaypoints(anchor, sideSign) {
      var pts = [];
      pts.push(localToWorld(anchor, sideSign, 0, 0, 0.0));
      pts.push(localToWorld(anchor, sideSign, 16, 14, 0.15));
      pts.push(localToWorld(anchor, sideSign, 64, 28, 0.7));
      pts.push(localToWorld(anchor, sideSign, 145, 18, 1.4));
      pts.push(localToWorld(anchor, sideSign, 235, -16, 2.2));
      // Aliyar Dam Embankment Curve
      pts.push(localToWorld(anchor, sideSign, 330, -32, 4.8));
      pts.push(localToWorld(anchor, sideSign, 425, 8, 8.2));
      // Monkey Falls Foothill Entry
      pts.push(localToWorld(anchor, sideSign, 505, 58, 14.5));

      // 8 Tight Anamalai Rainforest Hairpin Bends climbing through tea estates!
      var curU = 560;
      var curY = 20.5;
      var dir = 1;
      for (var h = 0; h < 8; h++) {
        var sw = 122;
        pts.push(localToWorld(anchor, sideSign, curU, -dir * sw * 0.55, curY));
        pts.push(localToWorld(anchor, sideSign, curU + 16, 0, curY + 3.2));
        pts.push(localToWorld(anchor, sideSign, curU + 28, dir * sw * 0.75, curY + 6.4));
        pts.push(localToWorld(anchor, sideSign, curU + 46, dir * (sw + 22), curY + 8.8));
        pts.push(localToWorld(anchor, sideSign, curU + 64, dir * (sw + 6), curY + 10.6));
        curU += 68;
        curY += 10.8;
        dir = -dir;
      }
      // Loam's Viewpoint & Valparai Tea Town Plateau
      pts.push(localToWorld(anchor, sideSign, curU + 45, dir * 28, curY + 2.4));
      pts.push(localToWorld(anchor, sideSign, curU + 125, -dir * 18, curY + 4.0));
      pts.push(localToWorld(anchor, sideSign, curU + 215, 0, curY + 4.4));
      return pts;
    }

    // Tenkasi Rural Village -> Shaded Western Ghats Forest Road -> Courtallam Main & Five Falls!
    function generateCourtallamWaypoints(anchor, sideSign) {
      var pts = [];
      pts.push(localToWorld(anchor, sideSign, 0, 0, 0.0));
      pts.push(localToWorld(anchor, sideSign, 16, 12, 0.12));
      pts.push(localToWorld(anchor, sideSign, 68, 22, 0.6));
      pts.push(localToWorld(anchor, sideSign, 155, -14, 1.4));
      pts.push(localToWorld(anchor, sideSign, 250, -48, 2.8));
      pts.push(localToWorld(anchor, sideSign, 355, -10, 5.2));
      pts.push(localToWorld(anchor, sideSign, 465, 58, 9.0));
      pts.push(localToWorld(anchor, sideSign, 585, 86, 14.2));
      pts.push(localToWorld(anchor, sideSign, 700, 32, 19.8));
      pts.push(localToWorld(anchor, sideSign, 810, -45, 25.4));
      pts.push(localToWorld(anchor, sideSign, 930, -68, 30.2));
      pts.push(localToWorld(anchor, sideSign, 1045, -15, 34.4));
      pts.push(localToWorld(anchor, sideSign, 1155, 34, 37.2));
      pts.push(localToWorld(anchor, sideSign, 1265, 18, 38.4));
      return pts;
    }

    var BRANCH_SPECS = [
      {
        id: "nilgiris_ooty",
        name: "Ooty & Coonoor Nilgiri Ghats",
        shortName: "Ooty Nilgiris",
        tamil: "உதகமண்டலம் (ஊட்டி) நீலகிரி மலை",
        region: "Zone G · Nilgiris • 2,240m",
        roadClass: "mountain_ghat",
        atmosphere: "mist_ooty",
        junctionKm: 192.0,
        sideSign: -1, // North (-Z) off Coimbatore Bypass
        halfW: 6.4,
        speedLimit: 40,
        grip: 0.86,
        roadStyle: "ooty_ghat",
        hairpinCount: 9,
        gantryBg: "#0f766e",
        gantryTitle: "↖ OOTY · COONOOR · NILGIRIS GHAT (36 KM)",
        gantrySub: "ஊட்டி நீலகிரி மலைப்பாதை • 9 HAIRPIN BENDS • TEA ESTATES • TOY TRAIN",
        buildWaypoints: generateOotyHairpinWaypoints,
        landmarks: [
          { t: 0.14, id: "ooty_hairpins", name: "Nilgiris Hairpin Climb Start", tamil: "நீலகிரி கொண்டை ஊசி வளைவுகள்", kind: "hairpin_gate" },
          { t: 0.66, id: "coonoor_toy_train", name: "Coonoor Tea Town & Toy Train Viaduct", tamil: "குன்னூர் மலை ரயில் பாலம்", kind: "ooty_viaduct" },
          { t: 0.80, id: "ooty_viewpoint", name: "Doddabetta Nilgiri Valley Viewpoint", tamil: "தொட்டபெட்டா மலை காட்சி முனை", kind: "viewpoint" },
          { t: 0.94, id: "ooty_boat_lake", name: "Ooty Town, Botanical Garden & Boat Lake", tamil: "ஊட்டி படகு ஏரி & தாவரவியல் பூங்கா", kind: "ooty_lake" }
        ]
      },
      {
        id: "kodaikanal_palani",
        name: "Kodaikanal Palani Hills Ghat",
        shortName: "Kodaikanal",
        tamil: "கொடைக்கானல் பழனி மலைப்பாதை",
        region: "Zone H · Palani Hills • 2,133m",
        roadClass: "mountain_ghat",
        atmosphere: "mist_kodai",
        junctionKm: 250.0,
        sideSign: -1, // North (-Z) off Dindigul–Batlagundu Highway
        halfW: 6.2,
        speedLimit: 40,
        grip: 0.84,
        roadStyle: "kodai_ghat",
        hairpinCount: 7,
        gantryBg: "#115e59",
        gantryTitle: "↖ KODAIKANAL · PALANI HILLS GHAT (35 KM)",
        gantrySub: "கொடைக்கானல் மலைப்பாதை • PINE FOREST • PILLAR ROCKS • STAR LAKE",
        buildWaypoints: generateKodaikanalWaypoints,
        landmarks: [
          { t: 0.34, id: "silver_cascade", name: "Silver Cascade Mountain Waterfall", tamil: "சில்வர் கேஸ்கேட் நீர்வீழ்ச்சி", kind: "waterfall" },
          { t: 0.58, id: "guna_caves", name: "Guna Caves Misty Shola Forest", tamil: "குணா குகை அடர் வனம்", kind: "guna_rocks" },
          { t: 0.74, id: "pillar_rocks", name: "Kodaikanal Pillar Rocks", tamil: "கொடைக்கானல் தூண் பாறைகள்", kind: "pillar_rocks" },
          { t: 0.93, id: "kodai_star_lake", name: "Coaker's Walk & Kodaikanal Star Lake", tamil: "கொடைக்கானல் நட்சத்திர ஏரி", kind: "kodai_lake" }
        ]
      },
      {
        id: "valparai_ghats",
        name: "Pollachi–Aliyar–Valparai Tea Ghats",
        shortName: "Valparai Ghats",
        tamil: "பொள்ளாச்சி • ஆழியாறு • வால்பாறை மலை",
        region: "Zone F · Anamalai Hills • 1,193m",
        roadClass: "mountain_ghat",
        atmosphere: "mist_forest",
        junctionKm: 222.0,
        sideSign: 1, // South (+Z) off Pollachi Coconut Corridor
        halfW: 6.2,
        speedLimit: 40,
        grip: 0.85,
        roadStyle: "ooty_ghat",
        hairpinCount: 8,
        gantryBg: "#15803d",
        gantryTitle: "↘ ALIYAR DAM · MONKEY FALLS · VALPARAI (33 KM)",
        gantrySub: "வால்பாறை 40 கொண்டை ஊசி வளைவு • ANAMALAI RAINFOREST • TEA ESTATES",
        buildWaypoints: generateValparaiWaypoints,
        landmarks: [
          { t: 0.24, id: "aliyar_dam", name: "Aliyar Dam & Emerald Reservoir", tamil: "ஆழியாறு அணைக்கட்டு", kind: "aliyar_dam" },
          { t: 0.38, id: "monkey_falls", name: "Monkey Falls Anamalai Stream", tamil: "குரங்கு அருவி", kind: "waterfall" },
          { t: 0.92, id: "valparai_town", name: "Loam's Viewpoint & Valparai Tea Town", tamil: "வால்பாறை தேயிலை நகரம்", kind: "valparai_tea" }
        ]
      },
      {
        id: "courtallam_falls",
        name: "Tenkasi–Courtallam Waterfalls Forest Road",
        shortName: "Courtallam Falls",
        tamil: "தென்காசி • குற்றாலம் அருவி வனச்சாலை",
        region: "Zone J · Western Ghats",
        roadClass: "forest_road",
        atmosphere: "forest_cool",
        junctionKm: 396.0,
        sideSign: -1, // North (-Z) off Tirunelveli–Tenkasi Highway
        halfW: 5.9,
        speedLimit: 50,
        grip: 0.88,
        roadStyle: "forest_road",
        hairpinCount: 0,
        gantryBg: "#166534",
        gantryTitle: "↖ TENKASI · COURTALLAM WATERFALLS (18 KM)",
        gantrySub: "குற்றாலம் அருவி • RURAL VILLAGE TO WESTERN GHATS FOREST ROAD",
        buildWaypoints: generateCourtallamWaypoints,
        landmarks: [
          { t: 0.30, id: "tenkasi_village", name: "Tenkasi Paddy & Coconut Village", tamil: "தென்காசி கிராமம்", kind: "village_cluster" },
          { t: 0.92, id: "courtallam_main", name: "Courtallam Main & Five Falls", tamil: "குற்றாலம் பேரருவி & ஐந்தருவி", kind: "courtallam_falls" }
        ]
      }
    ];

    var branches = [];
    var branchById = new Map();
    var allDiscoverySpots = [];
    var junctions = [];

    function cellKey(cx, cz) {
      return cx + "," + cz;
    }

    // Build sampled frames, curvature/hairpin markers, spatial grid & junction aprons for all 4 branches
    function initBranches() {
      if (typeof sampleMainRoad !== "function") return;
      for (var bi = 0; bi < BRANCH_SPECS.length; bi++) {
        var spec = BRANCH_SPECS[bi];
        var jS = spec.junctionKm * 100;
        var anchor = sampleMainRoad(jS);
        var waypoints = spec.buildWaypoints(anchor, spec.sideSign);
        var curve = new THREE.CatmullRomCurve3(waypoints, false, "catmullrom", 0.45);
        var totalLen = curve.getLength();
        var count = Math.max(40, Math.ceil(totalLen / SAMPLE_STEP));
        var spaced = curve.getSpacedPoints(count);

        var frames = [];
        var accumS = 0;
        var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;

        for (var i = 0; i < spaced.length; i++) {
          var p = spaced[i];
          var pPrev = spaced[Math.max(0, i - 1)];
          var pNext = spaced[Math.min(spaced.length - 1, i + 1)];
          if (i > 0) accumS += p.distanceTo(pPrev);
          var dx = pNext.x - pPrev.x;
          var dy = pNext.y - pPrev.y;
          var dz = pNext.z - pPrev.z;
          var hLen = Math.hypot(dx, dz) || 1;
          var tx = dx / hLen;
          var tz = dz / hLen;
          var rx = -tz;
          var rz = tx;
          var slopeY = dy / (hLen || 1);
          var rotY = Math.atan2(tx, tz);

          // Local curvature estimate (signed turn rate rad/m)
          var curv = 0;
          if (i > 1 && i < spaced.length - 2) {
            var a1 = Math.atan2(spaced[i].x - spaced[i - 2].x, spaced[i].z - spaced[i - 2].z);
            var a2 = Math.atan2(spaced[i + 2].x - spaced[i].x, spaced[i + 2].z - spaced[i].z);
            var dAng = a2 - a1;
            while (dAng > Math.PI) dAng -= Math.PI * 2;
            while (dAng < -Math.PI) dAng += Math.PI * 2;
            curv = dAng / (SAMPLE_STEP * 4);
          }

          var tNorm = i / (spaced.length - 1);
          // Smoothly widen near junction (first 36m) and turnaround plaza (last 40m)
          var jBlend = 1 - smoothstep(0, 36, accumS);
          var endBlend = smoothstep(totalLen - 48, totalLen - 12, accumS);
          var localHalfW = spec.halfW + jBlend * 2.4 + endBlend * 4.2;

          // Courtallam begins as a rural village road (0..38%) then transitions to forest road
          var segRoadClass = spec.roadClass;
          if (spec.id === "courtallam_falls" && tNorm < 0.38) segRoadClass = "village_road";
          if (spec.id === "valparai_ghats" && tNorm < 0.18) segRoadClass = "village_road";

          var frame = {
            idx: i,
            s: accumS,
            t: tNorm,
            km: accumS / 100,
            x: p.x,
            y: p.y,
            z: p.z,
            tx: tx,
            tz: tz,
            rx: rx,
            rz: rz,
            slopeY: slopeY,
            curvature: curv,
            rotY: rotY,
            halfW: localHalfW,
            isBranch: true,
            branchId: spec.id,
            roadClass: segRoadClass,
            speedLimit: segRoadClass === "village_road" ? 40 : spec.speedLimit,
            grip: spec.grip,
            atmosphere: spec.atmosphere,
            inTunnelBarrel: false,
            tunnelProgress: 0,
            overRiverWater: false,
            zone: {
              type: spec.roadClass === "mountain_ghat" ? "hill_station" : "forest",
              roadClass: segRoadClass,
              name: spec.name,
              tamil: spec.tamil,
              sub: spec.region,
              atmosphere: spec.atmosphere
            }
          };
          frames.push(frame);
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.z < minZ) minZ = p.z;
          if (p.z > maxZ) maxZ = p.z;
        }

        // Detect distinct hairpin apex frames (local peaks in |curvature| spaced >= 110m apart)
        var hairpins = [];
        if (spec.hairpinCount > 0) {
          var lastHpS = -999;
          for (var hi = 8; hi < frames.length - 12; hi++) {
            var ac = Math.abs(frames[hi].curvature);
            if (ac > 0.015 && frames[hi].s - lastHpS > 115) {
              // Find peak in local +/- 6 window
              var bestH = hi;
              var bestC = ac;
              for (var w = Math.max(4, hi - 5); w <= Math.min(frames.length - 6, hi + 5); w++) {
                if (Math.abs(frames[w].curvature) > bestC) {
                  bestC = Math.abs(frames[w].curvature);
                  bestH = w;
                }
              }
              if (bestH === hi) {
                hairpins.push({
                  num: hairpins.length + 1,
                  frameIdx: hi,
                  s: frames[hi].s,
                  outerSide: frames[hi].curvature > 0 ? -1 : 1
                });
                lastHpS = frames[hi].s;
              }
            }
          }
        }

        // Build spatial grid hash for O(1) lookup
        var grid = new Map();
        for (var gi = 0; gi < frames.length; gi++) {
          var fr = frames[gi];
          var cx = Math.floor(fr.x / CELL_SIZE);
          var cz = Math.floor(fr.z / CELL_SIZE);
          var key = cellKey(cx, cz);
          var bucket = grid.get(key);
          if (!bucket) { bucket = []; grid.set(key, bucket); }
          bucket.push(gi);
        }

        var numChunks = Math.ceil(totalLen / CHUNK_LEN);
        var branchObj = {
          spec: spec,
          anchor: anchor,
          junctionS: jS,
          totalLen: totalLen,
          frames: frames,
          hairpins: hairpins,
          grid: grid,
          numChunks: numChunks,
          activeChunks: new Map(),
          bounds: { minX: minX - 180, maxX: maxX + 180, minZ: minZ - 180, maxZ: maxZ + 180 },
          junctionGroup: null
        };

        // Build permanent lightweight junction flare apron + overhead exit gantry at main road!
        branchObj.junctionGroup = buildJunctionPortal(branchObj);
        rootGroup.add(branchObj.junctionGroup);

        branches.push(branchObj);
        branchById.set(spec.id, branchObj);
        junctions.push({
          branchId: spec.id,
          name: spec.shortName,
          junctionKm: spec.junctionKm,
          junctionS: jS,
          sideSign: spec.sideSign,
          x: anchor.x,
          y: anchor.y,
          z: anchor.z
        });

        // Register discovery spots along this branch
        for (var li = 0; li < spec.landmarks.length; li++) {
          var lm = spec.landmarks[li];
          var lf = frames[Math.min(frames.length - 1, Math.floor(lm.t * (frames.length - 1)))];
          allDiscoverySpots.push({
            id: lm.id,
            branchId: spec.id,
            progressT: lm.t,
            x: lf.x,
            y: lf.y,
            z: lf.z,
            radiusM: 120,
            name: lm.name,
            tamil: lm.tamil,
            region: spec.region
          });
        }
      }
    }

    // Build junction bell-mouth paving & overhead bilingual exit gantry right where branch meets main road
    function buildJunctionPortal(br) {
      var g = new THREE.Group();
      var anchor = br.anchor;
      var spec = br.spec;
      var f0 = br.frames[0];
      var f1 = br.frames[Math.min(5, br.frames.length - 1)];

      // Paved flared bell-mouth slab bridging Main Corridor shoulder into Branch start
      var apronGeo = new THREE.BoxGeometry(36, 0.24, 24);
      var apronMat = mats.asphaltMain || mats.concrete || new THREE.MeshStandardMaterial({ color: 0x2a313b, roughness: 0.85 });
      var apron = new THREE.Mesh(apronGeo, apronMat);
      apron.position.set(
        anchor.x + anchor.rx * (spec.sideSign * 10),
        anchor.y - 0.11,
        anchor.z + anchor.rz * (spec.sideSign * 10)
      );
      apron.rotation.y = anchor.rotY;
      apron.receiveShadow = true;
      g.add(apron);

      // Overhead Exit Signboard Gantry straddling the Branch Entry (at ~24m into branch)
      var fg = br.frames[Math.min(4, br.frames.length - 1)];
      if (fg && typeof makeGantrySignTex === "function") {
        var gGrp = new THREE.Group();
        gGrp.position.set(fg.x, fg.y, fg.z);
        gGrp.rotation.y = fg.rotY;
        var spanHalf = fg.halfW + 1.5;
        var colMat = mats.bridgeSteel || new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.35, metalness: 0.6 });
        var cGeo = new THREE.CylinderGeometry(0.24, 0.30, 9.2, 7);
        var bGeo = new THREE.BoxGeometry(spanHalf * 2 + 0.5, 0.30, 0.30);
        var faceGeo = new THREE.PlaneGeometry(14.8, 2.5);
        [-1, 1].forEach(function (side) {
          var col = new THREE.Mesh(cGeo, colMat);
          col.position.set(side * spanHalf, 4.6, 0);
          gGrp.add(col);
        });
        var bar = new THREE.Mesh(bGeo, colMat);
        bar.position.set(0, 8.8, 0);
        var signMat = new THREE.MeshBasicMaterial({
          map: makeGantrySignTex(spec.gantryBg, "#facc15", spec.gantryTitle, spec.gantrySub),
          side: THREE.DoubleSide
        });
        var face = new THREE.Mesh(faceGeo, signMat);
        face.position.set(0, 7.6, 0);
        gGrp.add(bar, face);
        g.add(gGrp);
      }

      // Advance Exit Direction Sign on Main Highway 45m before junction!
      var preS = Math.max(20, br.junctionS - 48);
      var preF = sampleMainRoad(preS);
      if (preF && typeof makeSmallBoardTex === "function") {
        var dirBoard = new THREE.Group();
        var sOff = (preF.halfW || 11.2) + 2.4;
        dirBoard.position.set(
          preF.x + preF.rx * (spec.sideSign * sOff),
          preF.y,
          preF.z + preF.rz * (spec.sideSign * sOff)
        );
        dirBoard.rotation.y = preF.rotY + Math.PI;
        var post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.11, 4.2, 6),
          mats.pole || new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
        );
        post.position.y = 2.1;
        var sign = new THREE.Mesh(
          new THREE.PlaneGeometry(5.6, 1.9),
          new THREE.MeshBasicMaterial({
            map: makeSmallBoardTex(spec.gantryBg, "#ffffff", (spec.sideSign < 0 ? "↖ " : "↘ ") + spec.shortName.toUpperCase() + " 50m", spec.tamil),
            side: THREE.DoubleSide
          })
        );
        sign.position.set(0, 3.6, 0);
        dirBoard.add(post, sign);
        g.add(dirBoard);
      }
      return g;
    }

    // Dynamic variable-width curved ribbon builder for branch roads
    function buildBranchRibbon(frames, leftFn, rightFn, yOffFn, uTile, vScale) {
      var n = frames.length;
      var positions = new Float32Array(n * 2 * 3);
      var uvs = new Float32Array(n * 2 * 2);
      var indices = [];
      var vAccum = 0;
      for (var i = 0; i < n; i++) {
        var f = frames[i];
        if (i > 0) vAccum += Math.hypot(f.x - frames[i - 1].x, f.z - frames[i - 1].z);
        var lOff = typeof leftFn === "function" ? leftFn(f, i) : leftFn;
        var rOff = typeof rightFn === "function" ? rightFn(f, i) : rightFn;
        var yOff = typeof yOffFn === "function" ? yOffFn(f, i) : (yOffFn || 0);
        var pIdx = i * 6;
        positions[pIdx] = f.x + f.rx * lOff;
        positions[pIdx + 1] = f.y + yOff;
        positions[pIdx + 2] = f.z + f.rz * lOff;
        positions[pIdx + 3] = f.x + f.rx * rOff;
        positions[pIdx + 4] = f.y + yOff;
        positions[pIdx + 5] = f.z + f.rz * rOff;
        var uIdx = i * 4;
        var vCoord = vAccum * (vScale || 0.085);
        uvs[uIdx] = 0; uvs[uIdx + 1] = vCoord;
        uvs[uIdx + 2] = uTile || 1; uvs[uIdx + 3] = vCoord;
        if (i < n - 1) {
          var a = i * 2;
          indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    // Extrude cross-section relative to f.halfW along branch frames
    function buildBranchExtrude(frames, sideSign, profileOffsets, vScale) {
      var n = frames.length;
      var m = profileOffsets.length;
      var positions = new Float32Array(n * m * 3);
      var uvs = new Float32Array(n * m * 2);
      var indices = [];
      var vAccum = 0;
      for (var i = 0; i < n; i++) {
        var f = frames[i];
        if (i > 0) vAccum += Math.hypot(f.x - frames[i - 1].x, f.z - frames[i - 1].z);
        var vCoord = vAccum * (vScale || 0.06);
        for (var j = 0; j < m; j++) {
          var pt = profileOffsets[j];
          var r = sideSign < 0 ? (-f.halfW + pt.dr) : (f.halfW + pt.dr);
          var idx = i * m + j;
          positions[idx * 3] = f.x + f.rx * r;
          positions[idx * 3 + 1] = f.y + pt.y;
          positions[idx * 3 + 2] = f.z + f.rz * r;
          uvs[idx * 2] = j / (m - 1);
          uvs[idx * 2 + 1] = vCoord;
        }
        if (i < n - 1) {
          for (var j2 = 0; j2 < m - 1; j2++) {
            var a = i * m + j2;
            var b = a + 1;
            var c = (i + 1) * m + j2;
            var d = c + 1;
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

    // Sculpted mountain / valley skirt along each side of a branch chunk (width kept tight to avoid crossing adjacent hairpins!)
    function buildBranchTerrainSkirt(frames, sideSign, isUphill, spec) {
      var n = frames.length;
      var cols = 7;
      var maxReach = spec.roadClass === "mountain_ghat" ? 30 : 72;
      var positions = new Float32Array(n * cols * 3);
      var uvs = new Float32Array(n * cols * 2);
      var colors = new Float32Array(n * cols * 3);
      var indices = [];
      var vAccum = 0;
      var isTea = (spec.id === "nilgiris_ooty" || spec.id === "valparai_ghats");
      var isKodai = (spec.id === "kodaikanal_palani");

      for (var i = 0; i < n; i++) {
        var f = frames[i];
        if (i > 0) vAccum += Math.hypot(f.x - frames[i - 1].x, f.z - frames[i - 1].z);
        for (var c = 0; c < cols; c++) {
          var t = c / (cols - 1);
          var latDist = f.halfW + 0.55 + Math.pow(t, 1.45) * maxReach;
          var wx = f.x + f.rx * (sideSign * latDist);
          var wz = f.z + f.rz * (sideSign * latDist);
          var rn = hillRidgeNoise(wx * 1.4, wz * 1.4);
          var wy;
          if (spec.roadClass === "mountain_ghat") {
            if (isUphill) {
              // Steep rock-cut mountain bank rising up to next terrace
              wy = f.y - 0.15 + Math.pow(t, 0.72) * (11.5 + rn * 9.5);
              if (isTea && t > 0.25) wy += Math.sin(t * 20 + rn * 3) * 0.55;
            } else {
              // Dramatic valley drop-off plunging down below parapet
              wy = f.y - 0.35 - Math.pow(t, 0.85) * (13.5 + rn * 7.5);
            }
          } else {
            // Courtallam village / forest rolling banks
            wy = f.y - 0.28 + Math.pow(t, 0.9) * (f.roadClass === "village_road" ? 4.5 : 22.0) * (0.45 + rn * 0.8);
          }

          var idx = i * cols + c;
          positions[idx * 3] = wx;
          positions[idx * 3 + 1] = wy;
          positions[idx * 3 + 2] = wz;
          uvs[idx * 2] = latDist * 0.04;
          uvs[idx * 2 + 1] = vAccum * 0.04;

          // Vertex coloring: red laterite / granite road-cut -> emerald tea terraces or deep pine forest!
          var r = 0.22, g = 0.50, b = 0.20;
          if (isTea) {
            var tr = 0.5 + 0.5 * Math.sin(t * 22 + rn * 4);
            r = 0.18 + tr * 0.11; g = 0.52 + tr * 0.15; b = 0.17 + tr * 0.04;
          } else if (isKodai) {
            r = 0.14 + rn * 0.08; g = 0.36 + rn * 0.12; b = 0.19 + rn * 0.06;
          } else {
            r = 0.26 + rn * 0.10; g = 0.54 + rn * 0.12; b = 0.20 + rn * 0.05;
          }
          if (isUphill && t < 0.38 && spec.roadClass === "mountain_ghat") {
            var cut = (1 - t / 0.38) * 0.65;
            r = r * (1 - cut) + 0.42 * cut;
            g = g * (1 - cut) + 0.36 * cut;
            b = b * (1 - cut) + 0.30 * cut;
          }
          colors[idx * 3] = r;
          colors[idx * 3 + 1] = g;
          colors[idx * 3 + 2] = b;
        }
        if (i < n - 1) {
          for (var c2 = 0; c2 < cols - 1; c2++) {
            var a = i * cols + c2;
            var bIdx = a + 1;
            var cIdx = (i + 1) * cols + c2;
            var d = cIdx + 1;
            if (sideSign > 0) indices.push(a, bIdx, cIdx, bIdx, d, cIdx);
            else indices.push(a, cIdx, bIdx, bIdx, cIdx, d);
          }
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    // Build iconic regional landmark structures along each mountain / forest branch
    function buildBranchLandmark(lm, f, chunkGroup, disposableGeos, chunkMists, chunkBoats) {
      var grp = new THREE.Group();
      grp.position.set(f.x, f.y, f.z);
      grp.rotation.y = f.rotY;
      var latBase = f.halfW + 10.5;

      if (lm.kind === "ooty_viaduct") {
        // Nilgiri Mountain Railway (UNESCO Toy Train) Stone Masonry Arch Viaduct + Blue/Cream Train!
        var vLen = 74;
        var deckGeo = new THREE.BoxGeometry(5.0, 1.4, vLen);
        var pierGeo = new THREE.BoxGeometry(4.4, 16, 2.6);
        var coachGeo = new THREE.BoxGeometry(2.6, 2.8, 9.2);
        var roofGeo = new THREE.BoxGeometry(2.8, 0.4, 9.5);
        disposableGeos.push(deckGeo, pierGeo, coachGeo, roofGeo);
        var deck = new THREE.Mesh(deckGeo, mats.graniteDark || mats.darkConcrete);
        deck.position.set(-latBase - 8, 9.5, 0);
        grp.add(deck);
        for (var pi = -30; pi <= 30; pi += 15) {
          var pier = new THREE.Mesh(pierGeo, mats.graniteDark || mats.darkConcrete);
          pier.position.set(-latBase - 8, 1.5, pi);
          grp.add(pier);
        }
        // Heritage Blue & Cream Steam Engine + 3 Coaches
        for (var ci = 0; ci < 4; ci++) {
          var cz = -16 + ci * 10.5;
          var cBot = new THREE.Mesh(coachGeo, ci === 3 ? (mats.darkConcrete || mats.graniteDark) : (mats.ootyTrainBlue || mats.petrolBlue));
          cBot.position.set(-latBase - 8, 11.6, cz);
          var cRoof = new THREE.Mesh(roofGeo, mats.ootyTrainCream || mats.whiteTower);
          cRoof.position.set(-latBase - 8, 13.1, cz);
          grp.add(cBot, cRoof);
        }
      } else if (lm.kind === "ooty_lake" || lm.kind === "kodai_lake") {
        // Turquoise Mountain Boat Lake + Boathouse + Glass Conservatory (Ooty) / Bryant Park (Kodai)!
        var lakeGeo = new THREE.CircleGeometry(lm.kind === "kodai_lake" ? 68 : 62, 24);
        lakeGeo.rotateX(-Math.PI / 2);
        disposableGeos.push(lakeGeo);
        var lake = new THREE.Mesh(lakeGeo, mats.lakeWater || mats.riverWater);
        lake.position.set(latBase + 52, -3.2, 8);
        grp.add(lake);

        // Boathouse jetty & colorful pedal boats
        var jettyGeo = new THREE.BoxGeometry(14, 0.7, 5.5);
        var bhGeo = new THREE.BoxGeometry(10, 4.4, 7.2);
        var bhRoofGeo = new THREE.ConeGeometry(7.2, 2.8, 4);
        disposableGeos.push(jettyGeo, bhGeo, bhRoofGeo);
        var jetty = new THREE.Mesh(jettyGeo, mats.woodViewpoint || mats.bark);
        jetty.position.set(latBase + 8, -2.2, 0);
        var bh = new THREE.Mesh(bhGeo, mats.whiteTower || mats.concrete);
        bh.position.set(latBase + 4, 0.3, -8);
        var bhRoof = new THREE.Mesh(bhRoofGeo, mats.terracottaRoof || mats.redStripe);
        bhRoof.position.set(latBase + 4, 3.8, -8);
        bhRoof.rotation.y = Math.PI / 4;
        grp.add(jetty, bh, bhRoof);

        for (var bi = 0; bi < 3; bi++) {
          var bGeo = new THREE.BoxGeometry(1.8, 0.65, 3.8);
          disposableGeos.push(bGeo);
          var boat = new THREE.Mesh(bGeo, bi % 2 === 0 ? (mats.redStripe || mats.whiteTower) : (mats.ghatParapetY || mats.whiteTower));
          boat.position.set(latBase + 26 + bi * 14, -2.95, -8 + bi * 12);
          boat.rotation.y = bi * 1.1;
          grp.add(boat);
          chunkBoats.push({ mesh: boat, baseY: -2.95, phase: bi * 1.9 });
        }

        // Ooty Botanical Garden Glasshouse Conservatory on the uphill side!
        if (lm.kind === "ooty_lake" && mats.glasshouse) {
          var ghGeo = new THREE.CylinderGeometry(8.5, 8.5, 18, 10, 1, false, 0, Math.PI);
          ghGeo.rotateZ(Math.PI / 2);
          disposableGeos.push(ghGeo);
          var gh = new THREE.Mesh(ghGeo, mats.glasshouse);
          gh.position.set(-latBase - 10, 0.4, 0);
          grp.add(gh);
        }
      } else if (lm.kind === "pillar_rocks") {
        // Iconic 3 Vertical Towering Granite Monoliths rising out of Kodaikanal valley mist!
        var pSpecs = [
          { dx: latBase + 32, dz: -14, r: 6.2, h: 52 },
          { dx: latBase + 38, dz: 2,   r: 7.4, h: 62 },
          { dx: latBase + 30, dz: 18,  r: 5.8, h: 48 }
        ];
        for (var pIdx = 0; pIdx < pSpecs.length; pIdx++) {
          var ps = pSpecs[pIdx];
          var pg = new THREE.CylinderGeometry(ps.r * 0.72, ps.r, ps.h, 8);
          disposableGeos.push(pg);
          var pm = new THREE.Mesh(pg, mats.graniteDark || mats.mountainRock);
          pm.position.set(ps.dx, ps.h * 0.5 - 22, ps.dz);
          grp.add(pm);
        }
      } else if (lm.kind === "guna_rocks") {
        // Dramatic Mossy Granite Rock Arches & Misty Shola Caverns
        for (var gi = 0; gi < 4; gi++) {
          var rg = new THREE.DodecahedronGeometry(6.8 + (gi % 2) * 3.2, 0);
          disposableGeos.push(rg);
          var rm = new THREE.Mesh(rg, mats.graniteDark || mats.mountainRock);
          rm.position.set(-latBase - 6 - gi * 4, 3.5 + gi * 1.5, -18 + gi * 12);
          rm.scale.set(1.2, 2.2, 1.1);
          grp.add(rm);
        }
      } else if (lm.kind === "waterfall" || lm.kind === "courtallam_falls") {
        // Towering Animated Mountain Waterfall (Silver Cascade / Monkey Falls / Courtallam Main & Five Falls!)
        var fallsCount = lm.kind === "courtallam_falls" ? 3 : 1;
        for (var fi = 0; fi < fallsCount; fi++) {
          var cliffH = lm.kind === "courtallam_falls" ? 36 : 30;
          var cliffGeo = new THREE.DodecahedronGeometry(12, 0);
          var wfGeo = new THREE.PlaneGeometry(lm.kind === "courtallam_falls" ? 8.5 : 10.5, cliffH);
          disposableGeos.push(cliffGeo, wfGeo);
          var cliff = new THREE.Mesh(cliffGeo, mats.graniteDark || mats.mountainRock);
          cliff.position.set(-latBase - 14, cliffH * 0.42, -16 + fi * 16);
          cliff.scale.set(1.1, 1.9, 1.2);
          var wf = new THREE.Mesh(wfGeo, mats.waterfall || mats.lakeWater);
          wf.position.set(-latBase - 6.5, cliffH * 0.46, -16 + fi * 16);
          wf.rotation.y = Math.PI / 2;
          grp.add(cliff, wf);
        }
        // Turquoise Plunge Pool + Rising Mist Clouds
        var poolGeo = new THREE.CircleGeometry(14, 16);
        poolGeo.rotateX(-Math.PI / 2);
        var mGeo = new THREE.DodecahedronGeometry(5.5, 1);
        disposableGeos.push(poolGeo, mGeo);
        var pool = new THREE.Mesh(poolGeo, mats.plungePool || mats.lakeWater);
        pool.position.set(-latBase - 2, -0.35, 0);
        grp.add(pool);
        for (var mi = 0; mi < 3; mi++) {
          var mist = new THREE.Mesh(mGeo, mats.mist);
          mist.position.set(-latBase - 4, 1.8 + mi * 1.4, -10 + mi * 10);
          mist.scale.set(1.6, 0.7, 1.4);
          grp.add(mist);
          chunkMists.push({ mesh: mist, baseY: 1.8 + mi * 1.4, phase: mi * 2.1 });
        }
      } else if (lm.kind === "aliyar_dam") {
        // Iconic Aliyar Dam Concrete Wall & Huge Turquoise Reservoir!
        var wallGeo = new THREE.BoxGeometry(6.5, 14, 90);
        var resGeo = new THREE.PlaneGeometry(140, 120);
        resGeo.rotateX(-Math.PI / 2);
        disposableGeos.push(wallGeo, resGeo);
        var wall = new THREE.Mesh(wallGeo, mats.concrete);
        wall.position.set(latBase + 8, -4.5, 0);
        var res = new THREE.Mesh(resGeo, mats.lakeWater || mats.riverWater);
        res.position.set(latBase + 80, -1.5, 0);
        grp.add(wall, res);
      } else if (lm.kind === "viewpoint" || lm.kind === "valparai_tea") {
        // Cantilevered Panoramic Mountain Viewpoint Balcony & Gazebo
        var deckG = new THREE.BoxGeometry(9.5, 0.6, 16);
        var roofG = new THREE.ConeGeometry(3.5, 1.8, 6);
        var colG = new THREE.CylinderGeometry(0.12, 0.14, 3.0, 6);
        disposableGeos.push(deckG, roofG, colG);
        var dk = new THREE.Mesh(deckG, mats.concrete);
        dk.position.set(f.halfW + 5.2, -0.2, 0);
        var rf = new THREE.Mesh(roofG, mats.terracottaRoof || mats.redStripe);
        rf.position.set(f.halfW + 5.8, 3.6, 0);
        grp.add(dk, rf);
        for (var vc = 0; vc < 4; vc++) {
          var ang = (vc / 4) * Math.PI * 2 + Math.PI / 4;
          var cl = new THREE.Mesh(colG, mats.woodViewpoint || mats.bark);
          cl.position.set(f.halfW + 5.8 + Math.cos(ang) * 2.0, 1.5, Math.sin(ang) * 2.0);
          grp.add(cl);
        }
      } else if (lm.kind === "village_cluster") {
        // Traditional Tenkasi Tamil Nadu Rural Village Houses & Tea Shop
        var hWalls = mats.villageWalls || [mats.whiteTower];
        var wallG = new THREE.BoxGeometry(6.6, 3.4, 5.4);
        var roofG2 = new THREE.ConeGeometry(5.0, 2.0, 4);
        disposableGeos.push(wallG, roofG2);
        for (var vi = 0; vi < 4; vi++) {
          var sideV = vi % 2 === 0 ? -1 : 1;
          var hw = new THREE.Mesh(wallG, hWalls[vi % hWalls.length]);
          hw.position.set(sideV * (f.halfW + 9.5), 1.6, -24 + vi * 16);
          var hr = new THREE.Mesh(roofG2, mats.terracottaRoof || mats.redStripe);
          hr.position.set(sideV * (f.halfW + 9.5), 4.2, -24 + vi * 16);
          hr.rotation.y = Math.PI / 4;
          grp.add(hw, hr);
        }
      }

      // Bilingual Destination Landmark Signboard right beside the road!
      if (typeof makeSmallBoardTex === "function") {
        var bGeo = new THREE.PlaneGeometry(5.2, 1.75);
        var pGeo = new THREE.CylinderGeometry(0.08, 0.10, 3.4, 6);
        disposableGeos.push(bGeo, pGeo);
        var post = new THREE.Mesh(pGeo, mats.pole);
        post.position.set(-(f.halfW + 2.2), 1.7, -8);
        var board = new THREE.Mesh(bGeo, new THREE.MeshBasicMaterial({
          map: makeSmallBoardTex("#0f766e", "#ffffff", lm.name.toUpperCase(), lm.tamil),
          side: THREE.DoubleSide
        }));
        board.position.set(-(f.halfW + 2.2), 3.1, -8);
        board.rotation.y = Math.PI;
        grp.add(post, board);
      }

      chunkGroup.add(grp);
    }

    // Build a single lazy-streamed 160m chunk of a branch road!
    function buildBranchChunk(br, cIdx) {
      var spec = br.spec;
      var s0 = cIdx * CHUNK_LEN;
      var s1 = Math.min(br.totalLen, s0 + CHUNK_LEN + SAMPLE_STEP);
      var frames = [];
      for (var i = 0; i < br.frames.length; i++) {
        var fr = br.frames[i];
        if (fr.s >= s0 - SAMPLE_STEP && fr.s <= s1 + SAMPLE_STEP) {
          frames.push(fr);
        }
      }
      if (frames.length < 2) return null;

      var chunkGroup = new THREE.Group();
      chunkGroup.name = "Branch_" + spec.id + "_" + cIdx;
      var disposableGeos = [];
      var chunkMists = [];
      var chunkBoats = [];
      var rand = deterministicRand((cIdx + 1) * 4099 + spec.junctionKm * 37);

      function addGeo(geo, mat, recv) {
        disposableGeos.push(geo);
        var m = new THREE.Mesh(geo, mat);
        if (recv) m.receiveShadow = true;
        chunkGroup.add(m);
        return m;
      }

      // Choose authentic regional road surface material!
      var midF = frames[Math.floor(frames.length * 0.5)];
      var roadMat = mats.asphaltOoty;
      if (midF.roadClass === "village_road" && mats.asphaltVillage) roadMat = mats.asphaltVillage;
      else if (spec.roadStyle === "kodai_ghat" && mats.asphaltKodai) roadMat = mats.asphaltKodai;
      else if (spec.roadStyle === "forest_road" && mats.asphaltForest) roadMat = mats.asphaltForest;

      // 1. Variable-Width Curved Branch Road Deck
      addGeo(
        buildBranchRibbon(frames, function (f) { return -f.halfW; }, function (f) { return f.halfW; }, 0, 1, 0.095),
        roadMat,
        true
      );

      // 2. Mountain Ghat Rock-Cut Retaining Wall (-1 uphill) & Valley Kerb + Parapet Blocks (+1 drop-off)
      // Skip first 28m on chunk 0 so main highway junction opens seamlessly!
      var edgeFrames = (cIdx === 0) ? frames.slice(5) : frames;
      if (edgeFrames.length >= 2) {
        if (spec.roadClass === "mountain_ghat") {
          // Left (-1): Rough-cut Granite Retaining Wall + Roadside Drainage Gutter
          var retProf = [
            { dr: -1.45, y: -1.2 },
            { dr: -1.35, y: 2.65 },
            { dr: -0.55, y: 2.65 },
            { dr: -0.20, y: 0.22 },
            { dr: 0.0, y: 0.01 }
          ];
          addGeo(buildBranchExtrude(edgeFrames, -1, retProf, 0.07), mats.graniteDark || mats.darkConcrete, true);

          // Right (+1): Low stone valley edge + Authentic Yellow/Black Ghat Parapet Guard Blocks!
          var valProf = [
            { dr: 0.0, y: 0.01 },
            { dr: 0.22, y: 0.26 },
            { dr: 0.92, y: 0.26 },
            { dr: 1.02, y: -1.65 }
          ];
          addGeo(buildBranchExtrude(edgeFrames, 1, valProf, 0.06), mats.darkConcrete || mats.concrete, true);

          var paraGeo = new THREE.BoxGeometry(0.58, 0.86, 1.75);
          disposableGeos.push(paraGeo);
          var pYCount = 0, pBCount = 0;
          for (var pi = 0; pi < edgeFrames.length; pi += 2) {
            if (pi % 4 === 0) pYCount++; else pBCount++;
          }
          if (pYCount > 0 && mats.ghatParapetY && mats.ghatParapetB) {
            var pY = new THREE.InstancedMesh(paraGeo, mats.ghatParapetY, pYCount);
            var pB = new THREE.InstancedMesh(paraGeo, mats.ghatParapetB, Math.max(1, pBCount));
            var iy = 0, ib = 0;
            for (var pi2 = 0; pi2 < edgeFrames.length; pi2 += 2) {
              var pf = edgeFrames[pi2];
              dummy.position.set(
                pf.x + pf.rx * (pf.halfW + 0.52),
                pf.y + 0.44,
                pf.z + pf.rz * (pf.halfW + 0.52)
              );
              dummy.rotation.set(0, pf.rotY, 0);
              dummy.scale.set(1, 1, 1);
              dummy.updateMatrix();
              if (pi2 % 4 === 0) pY.setMatrixAt(iy++, dummy.matrix);
              else if (ib < pBCount) pB.setMatrixAt(ib++, dummy.matrix);
            }
            pY.instanceMatrix.needsUpdate = true; pY.frustumCulled = false;
            pB.instanceMatrix.needsUpdate = true; pB.frustumCulled = false;
            chunkGroup.add(pY, pB);
          }
        } else {
          // Forest / Village Stone Roadside Drainage Channels & Low Safety Bollards
          var drL = [{ dr: -0.95, y: -0.45 }, { dr: -0.45, y: -0.25 }, { dr: -0.15, y: 0.14 }, { dr: 0.0, y: 0.01 }];
          var drR = [{ dr: 0.0, y: 0.01 }, { dr: 0.15, y: 0.14 }, { dr: 0.45, y: -0.25 }, { dr: 0.95, y: -0.45 }];
          addGeo(buildBranchExtrude(edgeFrames, -1, drL, 0.07), mats.graniteDark || mats.concrete, true);
          addGeo(buildBranchExtrude(edgeFrames, 1, drR, 0.07), mats.graniteDark || mats.concrete, true);
        }
      }

      // 3. Sculpted Mountainside / Valley Terrain Skirts (compact width prevents tier overlap!)
      var hillMat = mats.realisticHills || mats.hillForest;
      addGeo(buildBranchTerrainSkirt(frames, -1, true, spec), hillMat, false);
      addGeo(buildBranchTerrainSkirt(frames, 1, false, spec), hillMat, false);

      // 4. Hairpin Apex Signboards + Red-Framed Convex Traffic Mirrors + Outer Chevron Markers!
      for (var hi = 0; hi < br.hairpins.length; hi++) {
        var hp = br.hairpins[hi];
        if (hp.s >= s0 && hp.s < s1) {
          var hf = br.frames[hp.frameIdx];
          if (!hf) continue;
          var outS = hp.outerSide;
          // Convex Safety Mirror on outer apex
          var mGrp = new THREE.Group();
          mGrp.position.set(
            hf.x + hf.rx * (outS * (hf.halfW + 1.1)),
            hf.y,
            hf.z + hf.rz * (outS * (hf.halfW + 1.1))
          );
          mGrp.rotation.y = hf.rotY;
          var mPoleG = new THREE.CylinderGeometry(0.06, 0.07, 3.2, 7);
          var mRimG = new THREE.CylinderGeometry(0.56, 0.56, 0.12, 14);
          var mFaceG = new THREE.CircleGeometry(0.46, 14);
          disposableGeos.push(mPoleG, mRimG, mFaceG);
          var mPole = new THREE.Mesh(mPoleG, mats.redStripe);
          mPole.position.y = 1.6;
          var mRim = new THREE.Mesh(mRimG, mats.redStripe);
          mRim.rotation.x = Math.PI / 2;
          mRim.position.y = 3.05;
          var mFace = new THREE.Mesh(mFaceG, mats.mirrorGlass);
          mFace.position.set(0, 3.05, -0.07);
          mFace.rotation.y = Math.PI;
          mGrp.add(mPole, mRim, mFace);
          chunkGroup.add(mGrp);

          // Numbered Hairpin Warning Signboard 18m before apex
          var warnIdx = Math.max(2, hp.frameIdx - 3);
          var wf = br.frames[warnIdx];
          if (wf && typeof makeSmallBoardTex === "function") {
            var wGrp = new THREE.Group();
            wGrp.position.set(
              wf.x - wf.rx * (wf.halfW + 1.35),
              wf.y,
              wf.z - wf.rz * (wf.halfW + 1.35)
            );
            wGrp.rotation.y = wf.rotY + Math.PI;
            var wPostG = new THREE.CylinderGeometry(0.07, 0.08, 3.0, 6);
            var wFaceG = new THREE.PlaneGeometry(3.2, 1.15);
            disposableGeos.push(wPostG, wFaceG);
            var wPost = new THREE.Mesh(wPostG, mats.pole);
            wPost.position.y = 1.5;
            var hpLabel = spec.id === "valparai_ghats"
              ? ("VALPARAI HAIRPIN " + (hp.num * 5) + "/40")
              : ("HAIRPIN BEND " + hp.num + "/" + br.hairpins.length);
            var wBoard = new THREE.Mesh(wFaceG, new THREE.MeshBasicMaterial({
              map: makeSmallBoardTex("#facc15", "#0f172a", hpLabel, "SHARP U-TURN · SOUND HORN · 20 KM/H"),
              side: THREE.DoubleSide
            }));
            wBoard.position.y = 2.75;
            wGrp.add(wPost, wBoard);
            chunkGroup.add(wGrp);
          }
        }
      }

      // 5. GPU-Instanced Regional Trees (Nilgiri Eucalyptus/Pine, Shola Forest, Coconut Palms & Tea Bushes!)
      var pineList = [];
      var treeList = [];
      var palmList = [];
      var stepInc = isMobile ? 3 : 2;
      for (var ti = 0; ti < frames.length; ti += stepInc) {
        var tf = frames[ti];
        if (cIdx === 0 && ti < 5) continue;
        for (var side = -1; side <= 1; side += 2) {
          var lat = tf.halfW + 5.2 + rand() * 14.5;
          var px = tf.x + tf.rx * (side * lat);
          var pz = tf.z + tf.rz * (side * lat);
          var rn = hillRidgeNoise(px * 1.4, pz * 1.4);
          var frac = Math.min(1, (lat - tf.halfW) / 30);
          var py = tf.y - 0.2 + (spec.roadClass === "mountain_ghat"
            ? (side < 0 ? Math.pow(frac, 0.72) * (10 + rn * 8) : -Math.pow(frac, 0.85) * (11 + rn * 6))
            : Math.pow(frac, 0.9) * 5.0);
          var sc = 0.85 + rand() * 0.55;
          if (tf.roadClass === "village_road") {
            if (rand() < 0.65) palmList.push({ x: px, y: py, z: pz, s: sc, r: rand() * Math.PI * 2 });
            else treeList.push({ x: px, y: py, z: pz, s: sc, r: rand() * Math.PI * 2 });
          } else if (spec.id === "kodaikanal_palani" || spec.id === "nilgiris_ooty") {
            if (rand() < 0.76) pineList.push({ x: px, y: py, z: pz, s: sc * 1.08, r: rand() * Math.PI * 2 });
            else treeList.push({ x: px, y: py, z: pz, s: sc * 0.92, r: rand() * Math.PI * 2 });
          } else {
            if (rand() < 0.25) pineList.push({ x: px, y: py, z: pz, s: sc, r: rand() * Math.PI * 2 });
            else treeList.push({ x: px, y: py, z: pz, s: sc * 1.08, r: rand() * Math.PI * 2 });
          }
        }
      }

      if (pineList.length > 0 && geos.pineTrunk) {
        var pc = pineList.length;
        var pTr = new THREE.InstancedMesh(geos.pineTrunk, mats.bark, pc);
        var p1 = new THREE.InstancedMesh(geos.pineTier1, mats.pineFoliage, pc);
        var p2 = new THREE.InstancedMesh(geos.pineTier2, mats.pineFoliage, pc);
        var pTints = [0x1c4b30, 0x225c39, 0x163d28, 0x27623d];
        for (var j = 0; j < pc; j++) {
          var pp = pineList[j];
          dummy.position.set(pp.x, pp.y + 4.1 * pp.s, pp.z);
          dummy.rotation.set(0, pp.r, 0);
          dummy.scale.set(pp.s, pp.s, pp.s);
          dummy.updateMatrix();
          pTr.setMatrixAt(j, dummy.matrix);
          dummy.position.y = pp.y + 6.5 * pp.s;
          dummy.updateMatrix();
          p1.setMatrixAt(j, dummy.matrix);
          dummy.position.y = pp.y + 9.6 * pp.s;
          dummy.updateMatrix();
          p2.setMatrixAt(j, dummy.matrix);
          tempColor.setHex(pTints[j % pTints.length]);
          p1.setColorAt(j, tempColor);
          p2.setColorAt(j, tempColor);
        }
        [pTr, p1, p2].forEach(function (im) {
          im.instanceMatrix.needsUpdate = true;
          if (im.instanceColor) im.instanceColor.needsUpdate = true;
          im.frustumCulled = false;
        });
        chunkGroup.add(pTr, p1, p2);
      }

      if (treeList.length > 0 && geos.treeTrunk) {
        var tc = treeList.length;
        var tTr = new THREE.InstancedMesh(geos.treeTrunk, mats.bark, tc);
        var tCr = new THREE.InstancedMesh(geos.treeCrown, mats.treeCrown, tc);
        var bTreeTints = [0xe2ecd2, 0xd1e2be, 0xc4d8b0, 0xe8efd0, 0xcbdab8];
        for (var k = 0; k < tc; k++) {
          var tp = treeList[k];
          if (geos.useOrganicNature) {
            dummy.position.set(tp.x, tp.y - 0.15, tp.z);
            dummy.rotation.set(0, tp.r, 0);
            dummy.scale.set(tp.s, tp.s, tp.s);
            dummy.updateMatrix();
            tTr.setMatrixAt(k, dummy.matrix);
            tCr.setMatrixAt(k, dummy.matrix);
          } else {
            dummy.position.set(tp.x, tp.y + 2.5 * tp.s, tp.z);
            dummy.rotation.set(0, tp.r, 0);
            dummy.scale.set(tp.s, tp.s, tp.s);
            dummy.updateMatrix();
            tTr.setMatrixAt(k, dummy.matrix);
            dummy.position.y = tp.y + 6.0 * tp.s;
            dummy.updateMatrix();
            tCr.setMatrixAt(k, dummy.matrix);
          }
          tempColor.setHex(bTreeTints[k % bTreeTints.length]);
          tCr.setColorAt(k, tempColor);
        }
        tTr.instanceMatrix.needsUpdate = true; tTr.frustumCulled = false;
        tCr.instanceMatrix.needsUpdate = true; tCr.frustumCulled = false;
        if (tCr.instanceColor) tCr.instanceColor.needsUpdate = true;
        chunkGroup.add(tTr, tCr);
      }

      if (palmList.length > 0 && geos.palmTrunk) {
        var pmc = palmList.length;
        var pmTr = new THREE.InstancedMesh(geos.palmTrunk, mats.palmBark, pmc);
        var pmHd = new THREE.InstancedMesh(geos.palmHead, mats.palmLeaf, pmc);
        for (var m = 0; m < pmc; m++) {
          var pl = palmList[m];
          dummy.position.set(pl.x, geos.useOrganicNature ? pl.y - 0.15 : pl.y + 5.2 * pl.s, pl.z);
          dummy.rotation.set(0, pl.r, 0);
          dummy.scale.set(pl.s, pl.s, pl.s);
          dummy.updateMatrix();
          pmTr.setMatrixAt(m, dummy.matrix);
          if (!geos.useOrganicNature) {
            dummy.position.y = pl.y + 10.6 * pl.s;
            dummy.rotation.set(Math.PI, pl.r, 0);
            dummy.updateMatrix();
          }
          pmHd.setMatrixAt(m, dummy.matrix);
        }
        pmTr.instanceMatrix.needsUpdate = true; pmTr.frustumCulled = false;
        pmHd.instanceMatrix.needsUpdate = true; pmHd.frustumCulled = false;
        chunkGroup.add(pmTr, pmHd);
      }

      // 6. Drifting Translucent Mountain Valley Mist Clouds on High-Altitude Ghat Chunks!
      if (spec.roadClass === "mountain_ghat" && cIdx >= 2 && mats.mist) {
        var mistCount = isMobile ? 1 : 2;
        var mistGeo = new THREE.DodecahedronGeometry(11.5, 1);
        disposableGeos.push(mistGeo);
        for (var mi = 0; mi < mistCount; mi++) {
          var mf = frames[Math.floor(frames.length * (0.3 + mi * 0.4))];
          var mMesh = new THREE.Mesh(mistGeo, mats.mist);
          mMesh.scale.set(2.2, 0.45, 1.6);
          var mBaseY = mf.y + (mi === 0 ? 2.5 : 13.0);
          mMesh.position.set(mf.x + mf.rx * (26 + mi * 14), mBaseY, mf.z + mf.rz * (26 + mi * 14));
          chunkGroup.add(mMesh);
          chunkMists.push({ mesh: mMesh, baseY: mBaseY, phase: cIdx * 1.1 + mi * 2.4 });
        }
      }

      // 7. Iconic Branch Landmarks inside this chunk!
      for (var li = 0; li < spec.landmarks.length; li++) {
        var lm = spec.landmarks[li];
        var lmS = lm.t * br.totalLen;
        if (lmS >= s0 && lmS < s1) {
          var lIdx = Math.min(br.frames.length - 1, Math.floor(lm.t * (br.frames.length - 1)));
          buildBranchLandmark(lm, br.frames[lIdx], chunkGroup, disposableGeos, chunkMists, chunkBoats);
        }
      }

      // 8. Summit / Terminus Turnaround Plaza Arch on Final Chunk!
      if (cIdx === br.numChunks - 1 && typeof makeGantrySignTex === "function") {
        var endF = br.frames[br.frames.length - 3];
        if (endF) {
          var tGrp = new THREE.Group();
          tGrp.position.set(endF.x, endF.y, endF.z);
          tGrp.rotation.y = endF.rotY;
          var signGeo = new THREE.PlaneGeometry(13.5, 2.4);
          disposableGeos.push(signGeo);
          var signM = new THREE.Mesh(signGeo, new THREE.MeshBasicMaterial({
            map: makeGantrySignTex(spec.gantryBg, "#fef08a", "WELCOME TO " + spec.shortName.toUpperCase(), spec.tamil + " · SCENIC TURNAROUND"),
            side: THREE.DoubleSide
          }));
          signM.position.set(0, 6.2, 0);
          tGrp.add(signM);
          chunkGroup.add(tGrp);
        }
      }

      rootGroup.add(chunkGroup);
      // Freeze static world matrices on non-animated branch chunk meshes for lower CPU overhead
      var dynSet = new Set();
      for (var cm = 0; cm < chunkMists.length; cm++) {
        animatedMists.push(chunkMists[cm]);
        if (chunkMists[cm] && chunkMists[cm].mesh) dynSet.add(chunkMists[cm].mesh);
      }
      for (var cb = 0; cb < chunkBoats.length; cb++) {
        animatedBoats.push(chunkBoats[cb]);
        if (chunkBoats[cb] && chunkBoats[cb].mesh) dynSet.add(chunkBoats[cb].mesh);
      }
      var keepDyn = new Set();
      dynSet.forEach(function (obj) {
        var cur = obj;
        while (cur && cur !== rootGroup) {
          keepDyn.add(cur);
          cur = cur.parent;
        }
        if (obj && typeof obj.traverse === "function") {
          obj.traverse(function (ch) { keepDyn.add(ch); });
        }
      });
      chunkGroup.updateMatrixWorld(true);
      chunkGroup.traverse(function (node) {
        if (node !== chunkGroup && !keepDyn.has(node)) {
          node.matrixAutoUpdate = false;
        }
      });

      return {
        group: chunkGroup,
        geos: disposableGeos,
        mists: chunkMists,
        boats: chunkBoats
      };
    }

    function disposeBranchChunk(chunk) {
      if (!chunk) return;
      rootGroup.remove(chunk.group);
      for (var i = 0; i < chunk.geos.length; i++) {
        try { chunk.geos[i].dispose(); } catch (e) {}
      }
      if (chunk.mists && chunk.mists.length) {
        animatedMists = animatedMists.filter(function (item) { return chunk.mists.indexOf(item) === -1; });
      }
      if (chunk.boats && chunk.boats.length) {
        animatedBoats = animatedBoats.filter(function (item) { return chunk.boats.indexOf(item) === -1; });
      }
    }

    // O(1) Spatial-Hash Lookup with 3D Elevation Disambiguation (prevents multi-tier hairpin cross-snapping!)
    function queryBranchAtWorld(wx, wz, hintY) {
      var bestResult = null;
      var bestScore = Infinity;
      var hasY = typeof hintY === "number" && isFinite(hintY);

      for (var bi = 0; bi < branches.length; bi++) {
        var br = branches[bi];
        var b = br.bounds;
        if (wx < b.minX || wx > b.maxX || wz < b.minZ || wz > b.maxZ) continue;

        var cx = Math.floor(wx / CELL_SIZE);
        var cz = Math.floor(wz / CELL_SIZE);
        var candIdx = -1;
        var candScore = Infinity;

        for (var dxC = -1; dxC <= 1; dxC++) {
          for (var dzC = -1; dzC <= 1; dzC++) {
            var bucket = br.grid.get(cellKey(cx + dxC, cz + dzC));
            if (!bucket) continue;
            for (var k = 0; k < bucket.length; k++) {
              var fi = bucket[k];
              var f = br.frames[fi];
              var ddx = wx - f.x;
              var ddz = wz - f.z;
              var hSq = ddx * ddx + ddz * ddz;
              if (hSq > 90 * 90) continue;
              var yPen = hasY ? Math.pow((f.y - hintY) * 2.4, 2) : 0;
              var sc = hSq + yPen;
              if (sc < candScore) {
                candScore = sc;
                candIdx = fi;
              }
            }
          }
        }

        if (candIdx >= 0 && candScore < bestScore) {
          // Refine smoothly between adjacent frames [candIdx-1 .. candIdx+1]
          var f0 = br.frames[candIdx];
          var ddx0 = wx - f0.x;
          var ddz0 = wz - f0.z;
          var along = ddx0 * f0.tx + ddz0 * f0.tz;
          var fInterp = f0;
          var fS = f0.s;
          if (along > 0.2 && candIdx < br.frames.length - 1) {
            var fNext = br.frames[candIdx + 1];
            var segL = Math.max(0.1, fNext.s - f0.s);
            var alpha = Math.max(0, Math.min(1, along / segL));
            fInterp = interpolateFrames(f0, fNext, alpha);
            fS = fInterp.s;
          } else if (along < -0.2 && candIdx > 0) {
            var fPrev = br.frames[candIdx - 1];
            var segL2 = Math.max(0.1, f0.s - fPrev.s);
            var alpha2 = Math.max(0, Math.min(1, 1 + along / segL2));
            fInterp = interpolateFrames(fPrev, f0, alpha2);
            fS = fInterp.s;
          }
          var rdx = wx - fInterp.x;
          var rdz = wz - fInterp.z;
          var lateral = rdx * fInterp.rx + rdz * fInterp.rz;
          var absLat = Math.abs(lateral);
          if (absLat <= fInterp.halfW + 34) {
            bestScore = candScore;
            bestResult = {
              branch: br,
              branchId: br.spec.id,
              frame: fInterp,
              s: fS,
              lateral: lateral,
              absLateral: absLat,
              isBranch: true
            };
          }
        }
      }
      return bestResult;
    }

    function interpolateFrames(a, b, t) {
      var tx = a.tx + (b.tx - a.tx) * t;
      var tz = a.tz + (b.tz - a.tz) * t;
      var tl = Math.hypot(tx, tz) || 1;
      tx /= tl; tz /= tl;
      return {
        idx: a.idx,
        s: a.s + (b.s - a.s) * t,
        t: a.t + (b.t - a.t) * t,
        km: a.km + (b.km - a.km) * t,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
        tx: tx,
        tz: tz,
        rx: -tz,
        rz: tx,
        slopeY: a.slopeY + (b.slopeY - a.slopeY) * t,
        curvature: a.curvature + (b.curvature - a.curvature) * t,
        rotY: Math.atan2(tx, tz),
        halfW: a.halfW + (b.halfW - a.halfW) * t,
        isBranch: true,
        branchId: a.branchId,
        roadClass: a.roadClass,
        speedLimit: a.speedLimit,
        grip: a.grip,
        atmosphere: a.atmosphere,
        inTunnelBarrel: false,
        tunnelProgress: 0,
        overRiverWater: false,
        zone: a.zone
      };
    }

    // Stream chunks around focus position ONLY when near a branch; dispose all chunks when far!
    function ensureBranchChunks(focusX, focusZ, focusY, immediate) {
      var q = queryBranchAtWorld(focusX, focusZ, focusY);
      var aheadChunks = isMobile ? 3 : 4;
      var behindChunks = isMobile ? 1 : 2;

      for (var bi = 0; bi < branches.length; bi++) {
        var br = branches[bi];
        var jDist = Math.hypot(focusX - br.anchor.x, focusZ - br.anchor.z);
        var onThisBranch = (q && q.branchId === br.spec.id);

        if (!onThisBranch && jDist > 620) {
          // Far from this branch -> unload all streamed chunks to keep Android GPU memory lean!
          if (br.activeChunks.size > 0) {
            br.activeChunks.forEach(function (ch) { disposeBranchChunk(ch); });
            br.activeChunks.clear();
          }
          continue;
        }

        var centerS = onThisBranch ? q.s : 0;
        var baseIdx = Math.floor(Math.max(0, Math.min(br.totalLen - 1, centerS)) / CHUNK_LEN);
        var minIdx = Math.max(0, baseIdx - behindChunks);
        var maxIdx = Math.min(br.numChunks - 1, baseIdx + (onThisBranch ? aheadChunks : 2));

        br.activeChunks.forEach(function (ch, idx) {
          if (idx < minIdx || idx > maxIdx) {
            disposeBranchChunk(ch);
            br.activeChunks.delete(idx);
          }
        });

        var built = 0;
        for (var idx = minIdx; idx <= maxIdx; idx++) {
          if (!br.activeChunks.has(idx)) {
            var ch = buildBranchChunk(br, idx);
            if (ch) br.activeChunks.set(idx, ch);
            built++;
            if (!immediate && built >= 1) break;
          }
        }
      }
      return q;
    }

    function update(dt, now, focusX, focusZ, focusY) {
      var q = ensureBranchChunks(focusX, focusZ, focusY, false);
      var cullSq = 480 * 480;
      for (var i = 0; i < animatedMists.length; i++) {
        var mc = animatedMists[i];
        var dx = mc.mesh.position.x - focusX;
        var dz = mc.mesh.position.z - focusZ;
        if (dx * dx + dz * dz > cullSq) continue;
        mc.mesh.position.y = mc.baseY + Math.sin(now * 0.0024 + mc.phase) * 0.85;
      }
      for (var j = 0; j < animatedBoats.length; j++) {
        var bt = animatedBoats[j];
        bt.mesh.position.y = bt.baseY + Math.sin(now * 0.0028 + bt.phase) * 0.14;
      }
      return q;
    }

    function preloadAtWorld(wx, wz, hintY) {
      ensureBranchChunks(wx, wz, hintY, true);
    }

    function constrainToBranch(q, wx, wz, radius) {
      if (!q || !q.branch) return null;
      var f = q.frame;
      // Leave first 22m wide open so player seamlessly drives between Main Highway and Branch!
      if (q.s < 22) return { x: wx, z: wz, hit: false, frame: f };
      var maxLat = Math.max(2.2, f.halfW - 0.55 - (radius || 1.1));
      var outX = wx;
      var outZ = wz;
      var hit = false;
      if (q.lateral > maxLat) {
        var push = q.lateral - maxLat;
        outX -= f.rx * push;
        outZ -= f.rz * push;
        hit = true;
      } else if (q.lateral < -maxLat) {
        var pushL = -maxLat - q.lateral;
        outX += f.rx * pushL;
        outZ += f.rz * pushL;
        hit = true;
      }
      if (q.s >= q.branch.totalLen - 12) {
        var endF = q.branch.frames[q.branch.frames.length - 3];
        var clLat = Math.max(-maxLat, Math.min(maxLat, q.lateral));
        outX = endF.x + endF.rx * clLat;
        outZ = endF.z + endF.rz * clLat;
        hit = true;
      }
      return { x: outX, z: outZ, hit: hit, frame: f };
    }

    function getAnchor(branchId, progressT, label) {
      var br = branchById.get(branchId);
      if (!br) return null;
      var t = Math.max(0.015, Math.min(0.96, typeof progressT === "number" ? progressT : 0.05));
      var idx = Math.min(br.frames.length - 1, Math.floor(t * (br.frames.length - 1)));
      var f = br.frames[idx];
      var laneLat = Math.min(2.3, f.halfW * 0.36);
      return {
        x: f.x + f.rx * laneLat,
        y: f.y,
        z: f.z + f.rz * laneLat,
        rotY: f.rotY,
        branchId: branchId,
        label: label || br.spec.name
      };
    }

    function getDiscoverySpotAt(wx, wz, hintY) {
      var q = queryBranchAtWorld(wx, wz, hintY);
      if (!q) return null;
      for (var i = 0; i < allDiscoverySpots.length; i++) {
        var sp = allDiscoverySpots[i];
        if (sp.branchId !== q.branchId) continue;
        var d = Math.hypot(wx - sp.x, wz - sp.z);
        if (d <= sp.radiusM) return sp;
      }
      return null;
    }

    function getMapData() {
      return branches.map(function (br) {
        var poly = [];
        for (var i = 0; i < br.frames.length; i += 4) {
          var f = br.frames[i];
          poly.push({ x: f.x, y: f.y, z: f.z, roadClass: f.roadClass });
        }
        var last = br.frames[br.frames.length - 1];
        poly.push({ x: last.x, y: last.y, z: last.z, roadClass: last.roadClass });
        return {
          id: br.spec.id,
          name: br.spec.name,
          shortName: br.spec.shortName,
          tamil: br.spec.tamil,
          region: br.spec.region,
          roadClass: br.spec.roadClass,
          junctionKm: br.spec.junctionKm,
          junctionPoint: { x: br.anchor.x, y: br.anchor.y, z: br.anchor.z },
          hairpinCount: br.hairpins.length,
          maxElevation: Math.round(last.y),
          polyline: poly,
          landmarks: br.spec.landmarks.map(function (lm) {
            var lf = br.frames[Math.min(br.frames.length - 1, Math.floor(lm.t * (br.frames.length - 1)))];
            return {
              id: lm.id,
              name: lm.name,
              tamil: lm.tamil,
              branchId: br.spec.id,
              progressT: lm.t,
              roadClass: lf.roadClass,
              region: br.spec.region,
              x: lf.x,
              y: lf.y,
              z: lf.z
            };
          })
        };
      });
    }

    initBranches();

    return {
      DISCOVERY_SPOTS: allDiscoverySpots,
      getJunctions: function () { return junctions; },
      queryAtWorld: queryBranchAtWorld,
      constrainToBranch: constrainToBranch,
      update: update,
      preloadAtWorld: preloadAtWorld,
      getAnchor: getAnchor,
      getDiscoverySpotAt: getDiscoverySpotAt,
      getMapData: getMapData
    };
  }

  global.createSheruTamilNaduBranches = createSheruTamilNaduBranches;
})(typeof window !== "undefined" ? window : globalThis);
