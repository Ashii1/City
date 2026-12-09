(function (global) {
  "use strict";

  // ===========================================================================
  // SHERU CITY RACING LEAGUE — V1 ADDITIVE OPEN-WORLD & CIRCUIT ENGINE
  // Built directly on top of Sheru City's existing vehicles, driving physics,
  // mobile controls, realistic human avatars, and multiplayer WebSocket server.
  // ===========================================================================

  function createSheruRacingLeague(opts) {
    var THREE = opts.THREE;
    var scene = opts.scene;
    var sheruVehicles = opts.sheruVehicles;
    var getGroundY = opts.getGroundY;
    var getPlayerInfo = opts.getPlayerInfo;
    var vehicleAdapter = opts.vehicleAdapter;
    var onToast = opts.onToast || function () {};
    var onHudUpdate = opts.onHudUpdate || function () {};
    var onStateChange = opts.onStateChange || function () {};
    var onResultsReady = opts.onResultsReady || function () {};

    var NH44_Z = typeof opts.NH44_Z === "number" ? opts.NH44_Z : -324;

    // -------------------------------------------------------------------------
    // TRACK DEFINITIONS (100% ZERO OVERLAP WITH FOLLOWER HOUSES)
    // -------------------------------------------------------------------------
    var TRACKS = [
      {
        id: "motorsport_circuit",
        name: "Sheru International Circuit",
        subtitle: "Dedicated FIA Track • Pit Lane & Grandstands",
        category: "circuit",
        laps: 3,
        isLoop: true,
        checkpointRadius: 18,
        spawnYaw: Math.PI / 2,
        // Clockwise dedicated motorsport circuit inside reserved pad (x: 205..540, z: -565..-375)
        waypoints: [
          { x: 280, z: -396 },
          { x: 390, z: -396 },
          { x: 486, z: -396 },
          { x: 520, z: -424 },
          { x: 520, z: -492 },
          { x: 486, z: -536 },
          { x: 404, z: -536 },
          { x: 368, z: -486 },
          { x: 318, z: -486 },
          { x: 286, z: -536 },
          { x: 234, z: -522 },
          { x: 222, z: -454 },
          { x: 242, z: -406 }
        ]
      },
      {
        id: "downtown_circuit",
        name: "Downtown Sheru Street GP",
        subtitle: "Open-City 4-Avenue Traffic-Free Loop",
        category: "street",
        laps: 2,
        isLoop: true,
        checkpointRadius: 18,
        spawnYaw: Math.PI / 2,
        // Wide unobstructed 20m avenues: x = ±96, z = 96 & 252
        waypoints: [
          { x: -30, z: 96 },
          { x: 48, z: 96 },
          { x: 96, z: 112 },
          { x: 96, z: 180 },
          { x: 96, z: 244 },
          { x: 44, z: 252 },
          { x: -44, z: 252 },
          { x: -96, z: 236 },
          { x: -96, z: 168 },
          { x: -96, z: 108 }
        ]
      },
      {
        id: "nh44_sprint",
        name: "NH-44 Chennai → Kanyakumari",
        subtitle: "Tamil Nadu Intercity High-Speed Sprint",
        category: "highway",
        laps: 1,
        isLoop: false,
        checkpointRadius: 22,
        spawnYaw: -Math.PI / 2,
        waypoints: [
          { x: 560, z: NH44_Z - 7 },
          { x: 380, z: NH44_Z - 7 },
          { x: 180, z: NH44_Z - 7 },
          { x: 0, z: NH44_Z - 7 },
          { x: -200, z: NH44_Z - 7 },
          { x: -420, z: NH44_Z - 7 },
          { x: -640, z: NH44_Z - 7 },
          { x: -840, z: NH44_Z - 7 }
        ]
      },
      {
        id: "drag_strip",
        name: "Sheru Quarter-Mile Drag",
        subtitle: "Pure Top-Speed Acceleration Showdown",
        category: "drag",
        laps: 1,
        isLoop: false,
        checkpointRadius: 18,
        spawnYaw: Math.PI / 2,
        waypoints: [
          { x: 252, z: -396 },
          { x: 340, z: -396 },
          { x: 430, z: -396 },
          { x: 515, z: -396 }
        ]
      }
    ];

    var TRACK_MAP = {};
    for (var ti = 0; ti < TRACKS.length; ti++) TRACK_MAP[TRACKS[ti].id] = TRACKS[ti];

    // -------------------------------------------------------------------------
    // SHARED VISUAL HELPERS (CACHED FOR SMOOTH 60 FPS ON MOBILE)
    // -------------------------------------------------------------------------
    var districtGroup = new THREE.Group();
    districtGroup.name = "SheruMotorsportDistrict";
    scene.add(districtGroup);

    var raceRuntimeGroup = new THREE.Group();
    raceRuntimeGroup.name = "SheruRacingRuntime";
    scene.add(raceRuntimeGroup);

    function makeBannerTex(title, sub, bgHex, accentHex) {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.fillStyle = bgHex || "#0f172a";
      ctx.fillRect(0, 0, 512, 128);
      // Checkered flag edges
      for (var row = 0; row < 4; row++) {
        for (var col = 0; col < 3; col++) {
          ctx.fillStyle = (row + col) % 2 === 0 ? "#ffffff" : "#090d16";
          ctx.fillRect(col * 18, row * 32, 18, 32);
          ctx.fillRect(512 - (col + 1) * 18, row * 32, 18, 32);
        }
      }
      ctx.strokeStyle = accentHex || "#f59e0b";
      ctx.lineWidth = 6;
      ctx.strokeRect(56, 8, 400, 112);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = accentHex || "#fde047";
      ctx.font = "800 18px Inter, system-ui, sans-serif";
      ctx.fillText(sub, 256, 90);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // -------------------------------------------------------------------------
    // 1. DEDICATED SHERU INTERNATIONAL MOTORSPORT DISTRICT (ALWAYS EXPLORABLE!)
    //    Located right north of NH-44 at x: 198..548, z: -574..-364 (zero houses!)
    // -------------------------------------------------------------------------
    var districtBuilt = false;
    function buildMotorsportDistrict() {
      if (districtBuilt) return;
      districtBuilt = true;

      var padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.90, metalness: 0.04 });
      var infieldMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.92, metalness: 0.02 });
      var tarmacMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.84, metalness: 0.06 });
      var redCurbMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
      var whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
      var standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 });
      var goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.65 });
      var cyanGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      // Main circuit compound grass infield + raised asphalt pad (y = 0.22)
      var basePad = new THREE.Mesh(new THREE.BoxGeometry(348, 0.22, 208), infieldMat);
      basePad.position.set(372, 0.11, -468);
      districtGroup.add(basePad);

      // Connector Entry Slip Road directly from NH-44 (x = 324, z = -345..-382)
      var entrySlip = new THREE.Mesh(new THREE.BoxGeometry(22, 0.24, 48), tarmacMat);
      entrySlip.position.set(324, 0.12, -366);
      districtGroup.add(entrySlip);

      // Build crisp continuous tarmac segments along motorsport_circuit waypoints
      var wps = TRACK_MAP.motorsport_circuit.waypoints;
      var trackWidth = 22;
      for (var i = 0; i < wps.length; i++) {
        var a = wps[i];
        var b = wps[(i + 1) % wps.length];
        var dx = b.x - a.x;
        var dz = b.z - a.z;
        var segLen = Math.hypot(dx, dz) + 12;
        var angle = Math.atan2(dx, dz);

        var seg = new THREE.Mesh(new THREE.BoxGeometry(trackWidth, 0.08, segLen), tarmacMat);
        seg.position.set((a.x + b.x) * 0.5, 0.22, (a.z + b.z) * 0.5);
        seg.rotation.y = angle;
        districtGroup.add(seg);

        // Red & White FIA Curbs along outer and inner shoulders
        var curbCount = Math.max(2, Math.floor(segLen / 14));
        var nx = Math.cos(angle);
        var nz = -Math.sin(angle);
        for (var ci = 0; ci < curbCount; ci++) {
          var t = (ci + 0.5) / curbCount;
          var cx = a.x + dx * t;
          var cz = a.z + dz * t;
          var cMat = ci % 2 === 0 ? redCurbMat : whiteMat;
          for (var side = -1; side <= 1; side += 2) {
            var curb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 11), cMat);
            curb.position.set(cx + nx * side * (trackWidth * 0.5 + 0.6), 0.24, cz + nz * side * (trackWidth * 0.5 + 0.6));
            curb.rotation.y = angle;
            districtGroup.add(curb);
          }
        }
      }

      // Illuminated Start / Finish Gantry Arch at (x = 278, z = -396)
      var archGroup = new THREE.Group();
      archGroup.position.set(278, 0.24, -396);
      var pillarGeo = new THREE.BoxGeometry(1.4, 9.2, 1.4);
      var pLeft = new THREE.Mesh(pillarGeo, whiteMat);
      pLeft.position.set(0, 4.6, -13);
      var pRight = new THREE.Mesh(pillarGeo, whiteMat);
      pRight.position.set(0, 4.6, 13);
      var beam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 28), padMat);
      beam.position.set(0, 8.6, 0);
      var signMat = new THREE.MeshBasicMaterial({
        map: makeBannerTex("SHERU RACING LEAGUE", "START / FINISH • FIA CIRCUIT", "#090d16", "#f59e0b")
      });
      var signFront = new THREE.Mesh(new THREE.PlaneGeometry(24, 2.2), signMat);
      signFront.position.set(-1.14, 8.6, 0);
      signFront.rotation.y = -Math.PI / 2;
      var signBack = new THREE.Mesh(new THREE.PlaneGeometry(24, 2.2), signMat);
      signBack.position.set(1.14, 8.6, 0);
      signBack.rotation.y = Math.PI / 2;
      // Checkered Start Line Strip
      for (var sq = 0; sq < 10; sq++) {
        var tile = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.03, 2.1),
          sq % 2 === 0 ? whiteMat : padMat
        );
        tile.position.set(0, 0.05, -9.5 + sq * 2.1);
        archGroup.add(tile);
      }
      archGroup.add(pLeft, pRight, beam, signFront, signBack);
      districtGroup.add(archGroup);

      // 4 Starting Grid Painted Boxes behind Start Line (x = 266..252)
      for (var gi = 0; gi < 4; gi++) {
        var gx = 268 - gi * 6.5;
        var gz = -396 + (gi % 2 === 0 ? -4.2 : 4.2);
        var gBox = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 3.6), whiteMat);
        gBox.position.set(gx + 2.2, 0.27, gz);
        districtGroup.add(gBox);
      }

      // Main Spectator Grandstand (South of Start Straight, z = -376)
      var stand = new THREE.Group();
      stand.position.set(365, 0.22, -374);
      for (var tier = 0; tier < 4; tier++) {
        var step = new THREE.Mesh(new THREE.BoxGeometry(82, 1.1, 2.4), tier % 2 === 0 ? standMat : redCurbMat);
        step.position.set(0, 0.55 + tier * 1.1, tier * 2.2);
        stand.add(step);
      }
      var canopy = new THREE.Mesh(new THREE.BoxGeometry(84, 0.45, 11), whiteMat);
      canopy.position.set(0, 8.2, 3.5);
      canopy.rotation.x = 0.14;
      stand.add(canopy);
      districtGroup.add(stand);

      // Pit Lane Garage Complex (North of Start Straight, z = -424)
      var pitBuilding = new THREE.Mesh(new THREE.BoxGeometry(68, 5.2, 12), padMat);
      pitBuilding.position.set(370, 2.82, -424);
      var pitTrim = new THREE.Mesh(new THREE.BoxGeometry(69, 0.55, 12.6), cyanGlow);
      pitTrim.position.set(370, 5.35, -424);
      var pitSign = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 2.4),
        new THREE.MeshBasicMaterial({ map: makeBannerTex("PIT LANE & GARAGE", "CAR & BIKE PADDOCK", "#0f172a", "#38bdf8") })
      );
      pitSign.position.set(370, 4.1, -417.9);
      districtGroup.add(pitBuilding, pitTrim, pitSign);

      // Winner Podium Plaza (1st Gold, 2nd Silver, 3rd Bronze) next to Pit Lane
      var podiumGroup = new THREE.Group();
      podiumGroup.position.set(312, 0.22, -424);
      var p1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.2), goldMat);
      p1.position.set(0, 1.1, 0);
      var p2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.5, 3.0), whiteMat);
      p2.position.set(-3.3, 0.75, 0);
      var p3 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.0, 3.0), redCurbMat);
      p3.position.set(3.3, 0.5, 0);
      podiumGroup.add(p1, p2, p3);
      districtGroup.add(podiumGroup);
    }

    // -------------------------------------------------------------------------
    // 2. AUDIO BEEPS (COUNTDOWN 3-2-1-GO & CHECKPOINT PING — ZERO EXTERNAL FILES!)
    // -------------------------------------------------------------------------
    var audioCtx = null;
    function playTone(freq, durSec, vol) {
      try {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === "suspended") audioCtx.resume();
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol || 0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + durSec);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + durSec);
      } catch (_e) {}
    }

    // -------------------------------------------------------------------------
    // 3. RUNTIME RACE STATE MACHINE
    // -------------------------------------------------------------------------
    var state = {
      phase: "IDLE", // IDLE | COUNTDOWN | RUNNING | FINISHED
      track: null,
      vehicleType: "car",
      difficulty: "pro", // beginner | pro | expert | multiplayer
      isMultiplayer: false,
      roomId: null,
      raceSessionId: "",
      countdownEndMs: 0,
      lastCountdownSec: -1,
      raceStartMs: 0,
      lapStartMs: 0,
      bestLapMs: 0,
      elapsedMs: 0,
      playerLap: 1,
      playerCpIndex: 0,
      playerFinished: false,
      playerFinishMs: 0,
      wrongWay: false,
      savedFreeRoam: null,
      aiRacers: [],
      remoteRacers: {},
      checkpointMeshes: [],
      guideArrow: null,
      lastWsSendAt: 0,
      lastHudEmitAt: 0
    };

    // -------------------------------------------------------------------------
    // 4. HOLOGRAPHIC 3D CHECKPOINT RINGS & DIRECTIONAL GUIDANCE ARROW
    // -------------------------------------------------------------------------
    var cpRingGeo = new THREE.TorusGeometry(6.8, 0.36, 8, 24);
    var cpActiveMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
    var cpFinishMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.95 });
    var cpNextMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.32 });

    function buildCheckpointsForTrack(track) {
      clearRuntimeObjects();
      var wps = track.waypoints;
      for (var i = 0; i < wps.length; i++) {
        var wp = wps[i];
        var nextWp = wps[(i + 1) % wps.length];
        var yaw = Math.atan2(nextWp.x - wp.x, nextWp.z - wp.z);
        var gy = getGroundY(wp.x, wp.z);

        var ring = new THREE.Mesh(cpRingGeo, i === 0 ? cpActiveMat : cpNextMat);
        ring.position.set(wp.x, gy + 5.2, wp.z);
        ring.rotation.y = yaw;
        ring.visible = i < 2;
        raceRuntimeGroup.add(ring);
        state.checkpointMeshes.push(ring);
      }

      // Floating neon guidance chevron above player vehicle pointing to active checkpoint
      var arrowGroup = new THREE.Group();
      var cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 1.75, 4),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      cone.rotation.x = Math.PI / 2;
      arrowGroup.add(cone);
      raceRuntimeGroup.add(arrowGroup);
      state.guideArrow = arrowGroup;
    }

    function clearRuntimeObjects() {
      while (raceRuntimeGroup.children.length > 0) {
        raceRuntimeGroup.remove(raceRuntimeGroup.children[0]);
      }
      state.checkpointMeshes = [];
      state.aiRacers = [];
      state.remoteRacers = {};
      state.guideArrow = null;
    }

    // -------------------------------------------------------------------------
    // 5. AI OPPONENTS (USING EXISTING SHERU CITY CAR & SPORTBIKE MODELS)
    // -------------------------------------------------------------------------
    var AI_PROFILES = [
      { name: "Karthik GT", color: 0x2563eb, plate: "TN 01 GT 0777" },
      { name: "Arjun Turbo", color: 0x10b981, plate: "TN 58 RX 2026" },
      { name: "Priya Apex", color: 0xf59e0b, plate: "TN 72 SP 9999" }
    ];

    function getGridPosition(track, slotIndex) {
      var wps = track.waypoints;
      var p0 = wps[0];
      var p1 = wps[1] || { x: p0.x + 20, z: p0.z };
      var yaw = typeof track.spawnYaw === "number" ? track.spawnYaw : Math.atan2(p1.x - p0.x, p1.z - p0.z);
      var fx = Math.sin(yaw);
      var fz = Math.cos(yaw);
      var rx = Math.cos(yaw);
      var rz = -Math.sin(yaw);
      var backDist = 10 + slotIndex * 6.5;
      var sideDist = slotIndex % 2 === 0 ? -3.4 : 3.4;
      var gx = p0.x - fx * backDist + rx * sideDist;
      var gz = p0.z - fz * backDist + rz * sideDist;
      return { x: gx, y: getGroundY(gx, gz), z: gz, yaw: yaw };
    }

    function spawnAiOpponents(track, vehicleType, difficulty, count, startSlot) {
      var diffScale = difficulty === "expert" ? 1.07 : difficulty === "beginner" ? 0.78 : 0.94;
      var baseMaxSpeed = (vehicleType === "bike" ? 41 : 39) * diffScale;

      for (var i = 0; i < count; i++) {
        var prof = AI_PROFILES[i % AI_PROFILES.length];
        var mesh = vehicleType === "bike"
          ? sheruVehicles.buildRealIndianBike(prof.color)
          : sheruVehicles.buildRealIndianCar({ style: "race", color: prof.color, plate: prof.plate, racingStripe: true });
        var grid = getGridPosition(track, startSlot + i);
        mesh.position.set(grid.x, grid.y, grid.z);
        mesh.rotation.y = grid.yaw;
        raceRuntimeGroup.add(mesh);

        state.aiRacers.push({
          id: "ai_" + i,
          name: prof.name,
          isAi: true,
          mesh: mesh,
          x: grid.x,
          y: grid.y,
          z: grid.z,
          yaw: grid.yaw,
          speed: 0,
          maxSpeed: baseMaxSpeed * (0.95 + (i % 3) * 0.045),
          accel: (vehicleType === "bike" ? 21 : 18) * diffScale,
          laneOffset: (i - 1) * 2.4,
          lap: 1,
          cpIndex: 0,
          finished: false,
          finishMs: 0,
          progress: 0
        });
      }
    }

    // -------------------------------------------------------------------------
    // 6. MULTIPLAYER WEBSOCKET BRIDGE (REUSES EXISTING /ws/world SERVER!)
    // -------------------------------------------------------------------------
    var raceWs = null;
    var mpState = {
      connected: false,
      mySessionId: null,
      room: null,
      openRooms: [],
      listeners: []
    };

    function notifyMpListeners() {
      for (var i = 0; i < mpState.listeners.length; i++) {
        try { mpState.listeners[i](mpState); } catch (_e) {}
      }
    }

    function ensureRaceSocket(onOpenCb) {
      if (raceWs && raceWs.readyState === WebSocket.OPEN) {
        if (onOpenCb) onOpenCb();
        return;
      }
      if (raceWs && raceWs.readyState === WebSocket.CONNECTING) {
        if (onOpenCb) raceWs.addEventListener("open", onOpenCb, { once: true });
        return;
      }
      try {
        var proto = global.location.protocol === "https:" ? "wss:" : "ws:";
        var url = proto + "//" + global.location.host + "/ws/world";
        raceWs = new WebSocket(url);
        raceWs.onopen = function () {
          mpState.connected = true;
          notifyMpListeners();
          if (onOpenCb) onOpenCb();
        };
        raceWs.onclose = function () {
          mpState.connected = false;
          mpState.room = null;
          notifyMpListeners();
        };
        raceWs.onmessage = function (ev) {
          try {
            var msg = JSON.parse(ev.data);
            handleMpMessage(msg);
          } catch (_e) {}
        };
      } catch (_e) {}
    }

    function sendRaceWs(payload) {
      if (raceWs && raceWs.readyState === WebSocket.OPEN) {
        raceWs.send(JSON.stringify(payload));
      }
    }

    function handleMpMessage(msg) {
      if (!msg || !msg.type) return;
      if (msg.type === "race:rooms") {
        mpState.openRooms = Array.isArray(msg.rooms) ? msg.rooms : [];
        notifyMpListeners();
      } else if (msg.type === "race:joined") {
        mpState.mySessionId = msg.sessionId;
        mpState.room = msg.room;
        notifyMpListeners();
      } else if (msg.type === "race:room_update") {
        mpState.room = msg.room;
        notifyMpListeners();
      } else if (msg.type === "race:left") {
        mpState.room = null;
        notifyMpListeners();
      } else if (msg.type === "race:error") {
        onToast(msg.error || "Multiplayer race room error");
      } else if (msg.type === "race:started" && msg.room) {
        mpState.room = msg.room;
        notifyMpListeners();
        var mySlot = 0;
        for (var i = 0; i < msg.room.members.length; i++) {
          if (msg.room.members[i].sessionId === mpState.mySessionId) {
            mySlot = msg.room.members[i].slot;
          }
        }
        startRaceInternal({
          trackId: msg.room.trackId,
          vehicleType: msg.room.vehicleType,
          difficulty: "multiplayer",
          isMultiplayer: true,
          roomId: msg.room.roomId,
          raceSessionId: msg.raceSessionId,
          playerSlot: mySlot,
          mpMembers: msg.room.members
        });
      } else if (msg.type === "race:opponent_state") {
        if (state.phase !== "RUNNING" && state.phase !== "COUNTDOWN") return;
        var r = state.remoteRacers[msg.sessionId];
        if (!r) {
          var vMesh = msg.vehicleType === "bike"
            ? sheruVehicles.buildRealIndianBike(0xec4899)
            : sheruVehicles.buildRealIndianCar({ style: "race", color: 0xec4899, racingStripe: true });
          raceRuntimeGroup.add(vMesh);
          r = {
            id: msg.sessionId,
            name: msg.displayName || "Racer",
            isRemote: true,
            mesh: vMesh,
            x: msg.x, y: msg.y, z: msg.z,
            tx: msg.x, ty: msg.y, tz: msg.z,
            yaw: msg.rotY, tyaw: msg.rotY,
            speed: msg.speed || 0,
            lap: msg.lap || 1,
            cpIndex: msg.checkpoint || 0,
            finished: false,
            finishMs: 0,
            progress: 0
          };
          state.remoteRacers[msg.sessionId] = r;
        } else {
          r.tx = msg.x;
          r.ty = msg.y;
          r.tz = msg.z;
          r.tyaw = msg.rotY;
          r.speed = msg.speed || 0;
          r.lap = msg.lap || r.lap;
          r.cpIndex = msg.checkpoint || r.cpIndex;
        }
      } else if (msg.type === "race:opponent_finished") {
        var rf = state.remoteRacers[msg.sessionId];
        if (rf) {
          rf.finished = true;
          rf.finishMs = msg.finishMs;
        }
      }
    }

    // -------------------------------------------------------------------------
    // 7. START RACE / RETURN TO CITY (PRESERVES EXISTING FREE ROAM & VEHICLES!)
    // -------------------------------------------------------------------------
    function startRaceInternal(cfg) {
      buildMotorsportDistrict();
      var track = TRACK_MAP[cfg.trackId] || TRACKS[0];
      var vehicleType = cfg.vehicleType === "bike" ? "bike" : "car";
      var difficulty = cfg.difficulty || "pro";
      var playerSlot = typeof cfg.playerSlot === "number" ? cfg.playerSlot : 0;

      // Snapshot player's pre-race city location only on first entry
      if (!state.savedFreeRoam) {
        state.savedFreeRoam = vehicleAdapter.captureSnapshot();
      }

      state.phase = "COUNTDOWN";
      state.track = track;
      state.vehicleType = vehicleType;
      state.difficulty = difficulty;
      state.isMultiplayer = !!cfg.isMultiplayer;
      state.roomId = cfg.roomId || null;
      state.raceSessionId = cfg.raceSessionId || ("SRL-" + Date.now() + "-" + Math.floor(Math.random() * 99999));
      state.countdownEndMs = performance.now() + 3400;
      state.lastCountdownSec = 4;
      state.raceStartMs = 0;
      state.lapStartMs = 0;
      state.bestLapMs = 0;
      state.elapsedMs = 0;
      state.playerLap = 1;
      state.playerCpIndex = 0;
      state.playerFinished = false;
      state.playerFinishMs = 0;
      state.wrongWay = false;

      buildCheckpointsForTrack(track);

      // Position player's existing Sheru City Car or Bike directly on the starting grid!
      var myGrid = getGridPosition(track, playerSlot);
      vehicleAdapter.enterRaceVehicle(vehicleType, myGrid.x, myGrid.y, myGrid.z, myGrid.yaw);
      vehicleAdapter.setMovementLocked(true);

      // Fill remaining slots (up to 4 total racers) with realistic AI racers!
      var humanCount = state.isMultiplayer && Array.isArray(cfg.mpMembers) ? cfg.mpMembers.length : 1;
      var aiNeeded = Math.max(0, 4 - humanCount);
      spawnAiOpponents(track, vehicleType, difficulty === "multiplayer" ? "pro" : difficulty, aiNeeded, humanCount);

      onStateChange("COUNTDOWN", track);
      onToast("🏁 " + track.name + " — Get Ready!");
    }

    function startQuickRace(trackId, vehicleType, difficulty) {
      startRaceInternal({
        trackId: trackId,
        vehicleType: vehicleType,
        difficulty: difficulty || "pro",
        isMultiplayer: false,
        playerSlot: 0
      });
    }

    function exitToCity() {
      if (state.isMultiplayer && state.roomId) {
        sendRaceWs({ type: "race:leave" });
      }
      state.phase = "IDLE";
      state.track = null;
      state.roomId = null;
      state.isMultiplayer = false;
      clearRuntimeObjects();
      vehicleAdapter.setMovementLocked(false);
      if (state.savedFreeRoam) {
        vehicleAdapter.restoreSnapshot(state.savedFreeRoam);
        state.savedFreeRoam = null;
      }
      onStateChange("IDLE", null);
      onToast("🏙️ Returned to Sheru City Free Roam");
    }

    // -------------------------------------------------------------------------
    // 8. PROGRESS CALCULATION & LIVE 1ST–4TH STANDINGS
    // -------------------------------------------------------------------------
    function computeProgressScore(track, lap, cpIndex, x, z, finished, finishMs) {
      if (finished) {
        return 10000000 - (finishMs || 999999);
      }
      var wps = track.waypoints;
      var target = wps[cpIndex % wps.length];
      var dist = Math.hypot(target.x - x, target.z - z);
      return (lap - 1) * wps.length * 1000 + cpIndex * 1000 - Math.min(999, dist);
    }

    function getStandings(playerState) {
      var track = state.track;
      var pInfo = getPlayerInfo();
      var list = [
        {
          id: "player",
          name: pInfo.displayName || "You",
          isPlayer: true,
          finished: state.playerFinished,
          finishMs: state.playerFinishMs,
          score: computeProgressScore(track, state.playerLap, state.playerCpIndex, playerState.x, playerState.z, state.playerFinished, state.playerFinishMs)
        }
      ];
      for (var i = 0; i < state.aiRacers.length; i++) {
        var ai = state.aiRacers[i];
        list.push({
          id: ai.id,
          name: ai.name,
          isAi: true,
          finished: ai.finished,
          finishMs: ai.finishMs,
          score: computeProgressScore(track, ai.lap, ai.cpIndex, ai.x, ai.z, ai.finished, ai.finishMs)
        });
      }
      for (var sid in state.remoteRacers) {
        if (!Object.prototype.hasOwnProperty.call(state.remoteRacers, sid)) continue;
        var rm = state.remoteRacers[sid];
        list.push({
          id: rm.id,
          name: rm.name,
          isRemote: true,
          finished: rm.finished,
          finishMs: rm.finishMs,
          score: computeProgressScore(track, rm.lap, rm.cpIndex, rm.x, rm.z, rm.finished, rm.finishMs)
        });
      }
      list.sort(function (a, b) { return b.score - a.score; });
      return list;
    }

    // -------------------------------------------------------------------------
    // 9. FINISH & SERVER-AUTHORITATIVE RESULT SUBMISSION
    // -------------------------------------------------------------------------
    function handlePlayerFinish(now, playerState) {
      state.playerFinished = true;
      state.playerFinishMs = Math.max(1000, Math.round(now - state.raceStartMs));
      var lastLapMs = Math.max(1000, Math.round(now - state.lapStartMs));
      if (!state.bestLapMs || lastLapMs < state.bestLapMs) state.bestLapMs = lastLapMs;
      state.phase = "FINISHED";
      vehicleAdapter.setMovementLocked(true);
      playTone(880, 0.22, 0.12);
      setTimeout(function () { playTone(1174, 0.34, 0.12); }, 160);

      if (state.isMultiplayer && state.roomId) {
        sendRaceWs({ type: "race:finish", roomId: state.roomId, elapsedMs: state.playerFinishMs });
      }

      var standings = getStandings(playerState);
      var placement = 1;
      for (var i = 0; i < standings.length; i++) {
        if (standings[i].isPlayer) { placement = i + 1; break; }
      }

      var pInfo = getPlayerInfo();
      var payload = {
        raceSessionId: state.raceSessionId,
        uid: pInfo.uid || ("guest_" + (pInfo.displayName || "racer").toLowerCase().replace(/[^a-z0-9]/g, "")),
        displayName: pInfo.displayName || "Sheru Racer",
        trackId: state.track.id,
        vehicleType: state.vehicleType,
        placement: placement,
        totalRacers: standings.length,
        lapsCompleted: state.track.laps,
        elapsedMs: state.playerFinishMs,
        bestLapMs: state.bestLapMs || state.playerFinishMs,
        isMultiplayer: state.isMultiplayer,
        difficulty: state.difficulty
      };

      onStateChange("FINISHED", state.track);

      // Persist verified race finish & fetch XP/Coins/Personal Best from backend!
      fetch("/api/racing/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          onResultsReady({
            track: state.track,
            vehicleType: state.vehicleType,
            placement: placement,
            totalRacers: standings.length,
            standings: standings,
            elapsedMs: state.playerFinishMs,
            bestLapMs: payload.bestLapMs,
            coinsEarned: data && data.result ? data.result.coinsEarned : (placement === 1 ? 200 : 100),
            xpEarned: data && data.result ? data.result.xpEarned : (placement === 1 ? 140 : 75),
            isPersonalBest: !!(data && data.isPersonalBest),
            profile: data ? data.profile : null
          });
        })
        .catch(function () {
          onResultsReady({
            track: state.track,
            vehicleType: state.vehicleType,
            placement: placement,
            totalRacers: standings.length,
            standings: standings,
            elapsedMs: state.playerFinishMs,
            bestLapMs: payload.bestLapMs,
            coinsEarned: placement === 1 ? 200 : 90,
            xpEarned: placement === 1 ? 130 : 65,
            isPersonalBest: false,
            profile: null
          });
        });
    }

    // -------------------------------------------------------------------------
    // 10. FRAME UPDATE LOOP (CALLED ONCE PER FRAME IN animate())
    // -------------------------------------------------------------------------
    function updateAiRacers(dt, now) {
      var track = state.track;
      var wps = track.waypoints;
      for (var i = 0; i < state.aiRacers.length; i++) {
        var ai = state.aiRacers[i];
        if (ai.finished) {
          ai.speed *= Math.max(0, 1 - dt * 3.0);
        } else {
          var target = wps[ai.cpIndex % wps.length];
          var nextWp = wps[(ai.cpIndex + 1) % wps.length];
          var segYaw = Math.atan2(nextWp.x - target.x, nextWp.z - target.z);
          var tx = target.x + Math.cos(segYaw) * ai.laneOffset;
          var tz = target.z - Math.sin(segYaw) * ai.laneOffset;
          var dx = tx - ai.x;
          var dz = tz - ai.z;
          var dist = Math.hypot(dx, dz);

          var desiredYaw = Math.atan2(dx, dz);
          var diff = desiredYaw - ai.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;

          // Smooth steering + realistic corner braking
          var turnRate = Math.min(Math.abs(diff), dt * 3.4);
          ai.yaw += (diff >= 0 ? 1 : -1) * turnRate;
          var cornerFactor = Math.max(0.45, 1.0 - Math.min(1.0, Math.abs(diff) / 1.15) * 0.55);
          var targetSpeed = ai.maxSpeed * cornerFactor;

          if (ai.speed < targetSpeed) {
            ai.speed = Math.min(targetSpeed, ai.speed + ai.accel * dt);
          } else {
            ai.speed = Math.max(targetSpeed, ai.speed - ai.accel * 1.45 * dt);
          }

          if (dist < track.checkpointRadius + 2) {
            ai.cpIndex += 1;
            if (ai.cpIndex >= wps.length) {
              if (track.isLoop && ai.lap < track.laps) {
                ai.lap += 1;
                ai.cpIndex = 0;
              } else {
                ai.finished = true;
                ai.finishMs = Math.max(1000, Math.round(now - state.raceStartMs));
              }
            }
          }
        }

        // Gentle racer-to-racer separation so AI cars never stack inside each other
        for (var j = 0; j < state.aiRacers.length; j++) {
          if (i === j) continue;
          var other = state.aiRacers[j];
          var sx = ai.x - other.x;
          var sz = ai.z - other.z;
          var sd = Math.hypot(sx, sz);
          if (sd > 0.01 && sd < 3.6) {
            ai.x += (sx / sd) * (3.6 - sd) * dt * 2.4;
            ai.z += (sz / sd) * (3.6 - sd) * dt * 2.4;
          }
        }

        ai.x += Math.sin(ai.yaw) * ai.speed * dt;
        ai.z += Math.cos(ai.yaw) * ai.speed * dt;
        ai.y = getGroundY(ai.x, ai.z);
        ai.mesh.position.set(ai.x, ai.y, ai.z);
        ai.mesh.rotation.y = ai.yaw;

        // Spin AI wheels smoothly
        var wheels = ai.mesh.userData && ai.mesh.userData.wheels;
        if (wheels && wheels.length) {
          var rad = ai.mesh.userData.wheelRadius || 0.36;
          var spin = (ai.speed * dt) / rad;
          for (var wi = 0; wi < wheels.length; wi++) wheels[wi].rotation.x += spin;
        }
      }
    }

    function update(dt, now) {
      if (state.phase === "IDLE" || !state.track) return;

      var track = state.track;
      var pState = vehicleAdapter.getPlayerVehicleState();

      // Animate active checkpoint ring & floating directional arrow
      if (state.checkpointMeshes.length > 0) {
        var activeIdx = state.playerCpIndex % state.checkpointMeshes.length;
        var nextIdx = (activeIdx + 1) % state.checkpointMeshes.length;
        var isFinalCp = !track.isLoop && activeIdx === track.waypoints.length - 1;
        for (var ci = 0; ci < state.checkpointMeshes.length; ci++) {
          var ring = state.checkpointMeshes[ci];
          if (ci === activeIdx) {
            ring.visible = true;
            ring.material = (isFinalCp || (track.isLoop && state.playerLap === track.laps && activeIdx === 0 && state.playerCpIndex > 0)) ? cpFinishMat : cpActiveMat;
            ring.scale.setScalar(1 + Math.sin(now * 0.008) * 0.06);
          } else if (ci === nextIdx && (track.isLoop || activeIdx + 1 < track.waypoints.length)) {
            ring.visible = true;
            ring.material = cpNextMat;
            ring.scale.setScalar(0.85);
          } else {
            ring.visible = false;
          }
        }

        var targetWp = track.waypoints[activeIdx];
        if (state.guideArrow && targetWp) {
          state.guideArrow.position.set(pState.x, pState.y + 3.45 + Math.sin(now * 0.007) * 0.16, pState.z);
          state.guideArrow.rotation.y = Math.atan2(targetWp.x - pState.x, targetWp.z - pState.z);
        }
      }

      // Smoothly interpolate multiplayer opponents
      for (var sid in state.remoteRacers) {
        if (!Object.prototype.hasOwnProperty.call(state.remoteRacers, sid)) continue;
        var rm = state.remoteRacers[sid];
        var blend = Math.min(1, dt * 11);
        rm.x += (rm.tx - rm.x) * blend;
        rm.y += (rm.ty - rm.y) * blend;
        rm.z += (rm.tz - rm.z) * blend;
        var yd = rm.tyaw - rm.yaw;
        while (yd > Math.PI) yd -= Math.PI * 2;
        while (yd < -Math.PI) yd += Math.PI * 2;
        rm.yaw += yd * blend;
        rm.mesh.position.set(rm.x, rm.y, rm.z);
        rm.mesh.rotation.y = rm.yaw;
      }

      if (state.phase === "COUNTDOWN") {
        var remMs = state.countdownEndMs - now;
        var sec = Math.ceil(remMs / 1000);
        if (sec !== state.lastCountdownSec && sec > 0) {
          state.lastCountdownSec = sec;
          playTone(440, 0.14, 0.10);
          onHudUpdate({ phase: "COUNTDOWN", countdownText: String(sec), trackName: track.name });
        }
        if (remMs <= 0) {
          state.phase = "RUNNING";
          state.raceStartMs = now;
          state.lapStartMs = now;
          vehicleAdapter.setMovementLocked(false);
          playTone(880, 0.28, 0.14);
          onStateChange("RUNNING", track);
          onHudUpdate({ phase: "RUNNING", countdownText: "GO!", trackName: track.name });
        }
        return;
      }

      if (state.phase === "RUNNING") {
        state.elapsedMs = now - state.raceStartMs;
        updateAiRacers(dt, now);

        // Ordered checkpoint crossing detection & wrong-way indicator
        var curWp = track.waypoints[state.playerCpIndex % track.waypoints.length];
        var distToCp = Math.hypot(curWp.x - pState.x, curWp.z - pState.z);

        // Wrong-way check when moving forward away from target checkpoint
        if (Math.abs(pState.speed) > 4.5) {
          var toCpX = (curWp.x - pState.x) / (distToCp || 1);
          var toCpZ = (curWp.z - pState.z) / (distToCp || 1);
          var fwdX = Math.sin(pState.yaw);
          var fwdZ = Math.cos(pState.yaw);
          var dot = toCpX * fwdX + toCpZ * fwdZ;
          state.wrongWay = dot < -0.45 && pState.speed > 5;
        } else {
          state.wrongWay = false;
        }

        if (distToCp <= track.checkpointRadius) {
          playTone(660, 0.09, 0.06);
          state.playerCpIndex += 1;
          if (state.playerCpIndex >= track.waypoints.length) {
            var lapTime = Math.round(now - state.lapStartMs);
            if (!state.bestLapMs || lapTime < state.bestLapMs) state.bestLapMs = lapTime;
            state.lapStartMs = now;

            if (track.isLoop && state.playerLap < track.laps) {
              state.playerLap += 1;
              state.playerCpIndex = 0;
              playTone(784, 0.16, 0.09);
              onToast("🏁 Lap " + state.playerLap + " / " + track.laps);
            } else {
              handlePlayerFinish(now, pState);
              return;
            }
          }
        }

        // Multiplayer state broadcast (~16 Hz)
        if (state.isMultiplayer && state.roomId && now - state.lastWsSendAt > 62) {
          state.lastWsSendAt = now;
          sendRaceWs({
            type: "race:state",
            roomId: state.roomId,
            x: pState.x,
            y: pState.y,
            z: pState.z,
            rotY: pState.yaw,
            speed: pState.speed,
            lap: state.playerLap,
            checkpoint: state.playerCpIndex
          });
        }

        // Throttled Racing HUD update (~12 Hz)
        if (now - state.lastHudEmitAt > 80) {
          state.lastHudEmitAt = now;
          var standings = getStandings(pState);
          var pos = 1;
          for (var si = 0; si < standings.length; si++) {
            if (standings[si].isPlayer) { pos = si + 1; break; }
          }
          onHudUpdate({
            phase: "RUNNING",
            countdownText: now - state.raceStartMs < 900 ? "GO!" : "",
            trackName: track.name,
            position: pos,
            totalRacers: standings.length,
            lap: state.playerLap,
            totalLaps: track.laps,
            elapsedMs: state.elapsedMs,
            nextCpDist: Math.round(distToCp),
            wrongWay: state.wrongWay
          });
        }
      }
    }

    // -------------------------------------------------------------------------
    // PUBLIC API
    // -------------------------------------------------------------------------
    return {
      TRACKS: TRACKS,
      buildMotorsportDistrict: buildMotorsportDistrict,
      startQuickRace: startQuickRace,
      exitToCity: exitToCity,
      update: update,
      isActive: function () { return state.phase !== "IDLE"; },
      getPhase: function () { return state.phase; },
      getCurrentTrack: function () { return state.track; },
      // Multiplayer Lobby helpers
      subscribeMp: function (fn) { mpState.listeners.push(fn); fn(mpState); },
      refreshMpRooms: function () {
        ensureRaceSocket(function () { sendRaceWs({ type: "race:list" }); });
      },
      createMpRoom: function (trackId, vehicleType) {
        var p = getPlayerInfo();
        ensureRaceSocket(function () {
          sendRaceWs({
            type: "race:create",
            trackId: trackId,
            vehicleType: vehicleType,
            uid: p.uid,
            displayName: p.displayName
          });
        });
      },
      joinMpRoom: function (roomId) {
        var p = getPlayerInfo();
        ensureRaceSocket(function () {
          sendRaceWs({
            type: "race:join",
            roomId: roomId,
            uid: p.uid,
            displayName: p.displayName
          });
        });
      },
      leaveMpRoom: function () {
        sendRaceWs({ type: "race:leave" });
      },
      startMpRoom: function () {
        if (mpState.room && mpState.room.roomId) {
          sendRaceWs({ type: "race:start", roomId: mpState.room.roomId });
        }
      }
    };
  }

  global.createSheruRacingLeague = createSheruRacingLeague;
})(window);
