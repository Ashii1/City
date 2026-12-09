(function (global) {
  "use strict";

  // =========================================================================
  // SHERU CITY INTERACTIVE OPEN-WORLD ACTIVITIES & ENGAGEMENT SYSTEM
  // - 14 Collectible Treasure Chests & Rooftop Parkour Crates
  // - 6 Parkour Trampoline Bounce Pads (launch onto walls & rooftops!)
  // - 6 Solid Physical Stunt Jump Ramps + Mid-Air Golden Stunt Rings
  // - 4 Interactive Tamil Nadu Chai & Highway Food Boost Stalls
  // =========================================================================

  function createSheruWorldActivities(THREE, scene, opts) {
    var cfg = opts || {};
    var onToast = typeof cfg.onToast === "function" ? cfg.onToast : function () {};
    var onCoins = typeof cfg.onCoins === "function" ? cfg.onCoins : function () {};
    var onBurst = typeof cfg.onBurst === "function" ? cfg.onBurst : function () {};
    var onEmote = typeof cfg.onEmote === "function" ? cfg.onEmote : function () {};

    var rootGroup = new THREE.Group();
    rootGroup.name = "SheruWorldActivitiesGroup";
    scene.add(rootGroup);

    var chests = [];
    var bouncePads = [];
    var stuntRamps = [];
    var foodStalls = [];
    var collectedChests = 0;
    var activePromptItem = null;
    var lastBounceAt = 0;
    var lastRampAt = 0;

    var speedBuffUntil = 0;
    var jumpBuffUntil = 0;

    function playChime(freqA, freqB) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!createSheruWorldActivities._ctx) createSheruWorldActivities._ctx = new AC();
        var ctx = createSheruWorldActivities._ctx;
        if (ctx.state === "suspended") ctx.resume();
        var now = ctx.currentTime;
        var o1 = ctx.createOscillator();
        var g1 = ctx.createGain();
        o1.type = "triangle";
        o1.frequency.setValueAtTime(freqA || 523, now);
        o1.frequency.exponentialRampToValueAtTime(freqB || 880, now + 0.18);
        g1.gain.setValueAtTime(0.08, now);
        g1.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        o1.connect(g1);
        g1.connect(ctx.destination);
        o1.start(now);
        o1.stop(now + 0.30);
      } catch (e) {}
    }

    function makeFloatingIcon(text, bg, border, fg) {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = bg || "rgba(15,23,42,0.88)";
      ctx.strokeStyle = border || "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, 8);
      ctx.lineTo(234, 8);
      ctx.quadraticCurveTo(248, 8, 248, 22);
      ctx.lineTo(248, 42);
      ctx.quadraticCurveTo(248, 56, 234, 56);
      ctx.lineTo(22, 56);
      ctx.quadraticCurveTo(8, 56, 8, 42);
      ctx.lineTo(8, 22);
      ctx.quadraticCurveTo(8, 8, 22, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg || "#fef08a";
      ctx.fillText(text, 128, 33);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }));
      sp.scale.set(2.4, 0.6, 1);
      return sp;
    }

    function makeRampDeckTexture() {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 512);
      // Yellow/orange edge safety stripes
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, 0, 22, 512);
      ctx.fillRect(234, 0, 22, 512);
      // Bold glowing launch chevrons pointing toward +Z (bottom -> top of ramp)
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (var cy = 90; cy <= 450; cy += 110) {
        ctx.beginPath();
        ctx.moveTo(56, cy + 44);
        ctx.lineTo(128, cy - 18);
        ctx.lineTo(200, cy + 44);
        ctx.stroke();
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // Shared materials
    var chestWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65, metalness: 0.12 });
    var chestGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.85 });
    var chestGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    var padRimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 });
    var padCoreMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.85, roughness: 0.25 });
    var rampDeckMat = new THREE.MeshStandardMaterial({ map: makeRampDeckTexture(), roughness: 0.48, metalness: 0.22 });
    var rampDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.68, metalness: 0.25 });
    var rampRailMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.35 });
    var ringGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.82, roughness: 0.18, metalness: 0.85 });
    var ringSuccessMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.95, roughness: 0.2, metalness: 0.6 });

    // Clean wedge geometry: local Z from -4.8 (entry, y=0) to +4.8 (launch lip, y=2.65), width = 4.8m
    function buildWedgeGeo(width, height, length) {
      var hw = width * 0.5;
      var hl = length * 0.5;
      var shape = new THREE.Shape();
      shape.moveTo(-hl, 0);
      shape.lineTo(hl, 0);
      shape.lineTo(hl, height);
      shape.closePath();
      var extrude = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
      // Extrude builds in XY along +Z; rotate so width is along X and length is along +Z
      extrude.translate(0, 0, -hw);
      extrude.rotateY(-Math.PI / 2);
      extrude.computeVertexNormals();
      return extrude;
    }

    var sharedWedgeGeo = buildWedgeGeo(4.8, 2.65, 9.6);

    function buildAll(biomeEdge, nhZOverride) {
      while (rootGroup.children.length > 0) {
        rootGroup.remove(rootGroup.children[0]);
      }
      chests = [];
      bouncePads = [];
      stuntRamps = [];
      foodStalls = [];
      collectedChests = 0;

      var nhZ = (typeof nhZOverride === "number") ? nhZOverride : -324;

      // -----------------------------------------------------------------------
      // 1. 14 COLLECTIBLE TREASURE CHESTS & ROOFTOP PARKOUR CRATES
      // -----------------------------------------------------------------------
      var chestDefs = [
        { x: 16, y: 0.2, z: 74, coins: 60, label: "Royal Gate Chest" },
        { x: -16, y: 0.2, z: 74, coins: 60, label: "Palace Forecourt Chest" },
        { x: -34, y: 6.25, z: 66, coins: 120, label: "Palace Wall Parkour Chest" },
        { x: 34, y: 6.25, z: 66, coins: 120, label: "Palace East Wall Chest" },
        { x: 66, y: 6.25, z: 0, coins: 150, label: "Fortress Battlement Chest" },
        { x: -66, y: 6.25, z: 0, coins: 150, label: "West Wall Parkour Chest" },
        { x: 44, y: 0.2, z: 124, coins: 75, label: "Hospital Garden Chest" },
        { x: -45, y: 0.2, z: 138, coins: 75, label: "School Yard Chest" },
        { x: 126, y: 0.2, z: 44, coins: 90, label: "Tech Park Plaza Chest" },
        { x: -138, y: 6.6, z: -34, coins: 140, label: "Railway Roof Parkour Chest" },
        { x: 142, y: 6.6, z: -66, coins: 130, label: "Tea Shop Rooftop Chest" },
        { x: 196, y: 0.2, z: 216, coins: 100, label: "Cricket Stadium Chest" },
        { x: -206, y: 0.2, z: nhZ + 28, coins: 110, label: "NH-44 Petrol Bunk Chest" },
        { x: 78, y: 6.6, z: nhZ + 38, coins: 150, label: "NH-44 Bakery Roof Chest" }
      ];

      for (var ci = 0; ci < chestDefs.length; ci++) {
        var cd = chestDefs[ci];
        var g = new THREE.Group();
        g.position.set(cd.x, cd.y, cd.z);
        var box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.78), chestWoodMat);
        box.position.y = 0.36;
        var lid = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.26, 0.84), chestGoldMat);
        lid.position.y = 0.80;
        var lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.12), chestGoldMat);
        lock.position.set(0, 0.64, 0.42);
        var halo = new THREE.Mesh(new THREE.RingGeometry(0.72, 1.05, 18), chestGlowMat);
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = 0.04;
        var tag = makeFloatingIcon("+" + cd.coins + " COINS", "rgba(120,53,15,0.88)", "#facc15", "#fef08a");
        tag.position.y = 1.65;
        tag.scale.set(1.65, 0.42, 1);
        g.add(box, lid, lock, halo, tag);
        rootGroup.add(g);
        chests.push({
          id: "chest_" + ci,
          x: cd.x,
          y: cd.y,
          z: cd.z,
          coins: cd.coins,
          label: cd.label,
          group: g,
          lid: lid,
          halo: halo,
          tag: tag,
          collected: false
        });
      }

      // -----------------------------------------------------------------------
      // 2. 6 PARKOUR TRAMPOLINE BOUNCE PADS (Launch onto walls & roofs!)
      // -----------------------------------------------------------------------
      var padDefs = [
        { x: -24, y: 0.18, z: 73, power: 19.5, label: "Palace West Wall Launcher" },
        { x: 24, y: 0.18, z: 73, power: 19.5, label: "Palace East Wall Launcher" },
        { x: 73, y: 0.18, z: 4, power: 19.5, label: "East Battlement Launcher" },
        { x: -125, y: 0.18, z: -34, power: 19.5, label: "Station Roof Launcher" },
        { x: 130, y: 0.18, z: -66, power: 19.5, label: "Tea Shop Roof Launcher" },
        { x: 82, y: 0.18, z: nhZ + 26, power: 19.5, label: "NH-44 Roof Launcher" }
      ];

      for (var pi = 0; pi < padDefs.length; pi++) {
        var pd = padDefs[pi];
        var pg = new THREE.Group();
        pg.position.set(pd.x, pd.y, pd.z);
        var rim = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.24, 18), padRimMat);
        rim.position.y = 0.12;
        var core = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.28, 18), padCoreMat);
        core.position.y = 0.15;
        var ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 8, 22), ringGoldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.34;
        var pTag = makeFloatingIcon("JUMP PAD", "rgba(8,51,68,0.88)", "#22d3ee", "#cffafe");
        pTag.position.y = 1.6;
        pTag.scale.set(1.55, 0.38, 1);
        pg.add(rim, core, ring, pTag);
        rootGroup.add(pg);
        bouncePads.push({
          x: pd.x,
          y: pd.y,
          z: pd.z,
          power: pd.power,
          label: pd.label,
          ring: ring,
          core: core
        });
      }

      // -----------------------------------------------------------------------
      // 3. 6 SOLID DRIVE-ON STUNT JUMP RAMPS & MID-AIR GOLDEN STUNT RINGS
      //    (Placed cleanly on wide open avenues & NH-44 service lanes!)
      // -----------------------------------------------------------------------
      var rampDefs = [
        { x: 6.0, z: 148, rotY: 0, label: "Grand Avenue South Stunt Ramp" },
        { x: -6.0, z: 232, rotY: Math.PI, label: "Grand Avenue North Mega Ramp" },
        { x: 96, z: 96, rotY: Math.PI / 2, label: "East Avenue Stunt Ramp" },
        { x: -96, z: 96, rotY: -Math.PI / 2, label: "West Avenue Stunt Ramp" },
        { x: -330, z: nhZ + 25, rotY: Math.PI / 2, label: "NH-44 Tamil Nadu Highway Ramp" },
        { x: 320, z: nhZ + 25, rotY: -Math.PI / 2, label: "NH-44 Express Stunt Ramp" }
      ];

      for (var ri = 0; ri < rampDefs.length; ri++) {
        var rd = rampDefs[ri];
        var rg = new THREE.Group();
        rg.position.set(rd.x, 0.16, rd.z);
        rg.rotation.y = rd.rotY;

        // Solid triangular steel wedge base (impossible to see gaps underneath!)
        var wedgeBody = new THREE.Mesh(sharedWedgeGeo, rampDarkMat);
        // Sloped top chevron deck flush on top of the wedge
        var slopeLen = Math.hypot(9.6, 2.65);
        var slopeAngle = Math.atan2(2.65, 9.6);
        var topDeck = new THREE.Mesh(new THREE.PlaneGeometry(4.72, slopeLen), rampDeckMat);
        topDeck.position.set(0, 1.35, 0);
        topDeck.rotation.x = -Math.PI / 2 - slopeAngle;

        // Raised yellow safety side curbs along the ramp edges
        var curbGeo = new THREE.BoxGeometry(0.24, 0.34, slopeLen);
        var curbL = new THREE.Mesh(curbGeo, rampRailMat);
        curbL.position.set(-2.36, 1.44, 0);
        curbL.rotation.x = -slopeAngle;
        var curbR = curbL.clone();
        curbR.position.x = 2.36;

        // Glowing Spinning Golden Stunt Ring positioned cleanly in the launch trajectory!
        var ringGroup = new THREE.Group();
        ringGroup.position.set(0, 5.2, 11.2);
        var ring = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.24, 10, 28), ringGoldMat);
        var rTag = makeFloatingIcon("STUNT RING +100", "rgba(120,53,15,0.90)", "#facc15", "#fef08a");
        rTag.position.y = 3.55;
        rTag.scale.set(2.2, 0.52, 1);
        ringGroup.add(ring, rTag);

        rg.add(wedgeBody, topDeck, curbL, curbR, ringGroup);
        rootGroup.add(rg);

        var sinR = Math.sin(rd.rotY);
        var cosR = Math.cos(rd.rotY);
        var ringWorldX = rd.x + sinR * 11.2;
        var ringWorldZ = rd.z + cosR * 11.2;

        stuntRamps.push({
          x: rd.x,
          z: rd.z,
          rotY: rd.rotY,
          sinR: sinR,
          cosR: cosR,
          halfW: 2.52,
          halfL: 4.85,
          maxH: 2.65,
          ringX: ringWorldX,
          ringY: 5.36,
          ringZ: ringWorldZ,
          label: rd.label,
          ring: ring,
          launchCooldownUntil: 0,
          ringCooldownUntil: 0
        });
      }

      // -----------------------------------------------------------------------
      // 4. 4 INTERACTIVE TAMIL NADU CHAI & HIGHWAY FOOD BOOST STALLS
      // -----------------------------------------------------------------------
      var stallDefs = [
        { x: 132, z: -66, icon: "TEA", title: "Sheru Anna TN Tea Shop", action: "Drink Masala Chai (+Speed Boost 30s)", buff: "speed", coins: 25 },
        { x: 64, z: nhZ + 28, icon: "CHAI", title: "NH-44 Saravana Tea & Bakery", action: "Drink Filter Coffee (+Speed Boost 30s)", buff: "speed", coins: 30 },
        { x: -88, z: nhZ + 28, icon: "FOOD", title: "Madurai Amman Highway Mess", action: "Eat Parotta & Biriyani (+Super Jump 30s)", buff: "jump", coins: 35 },
        { x: -16, z: 96, icon: "CAFE", title: "Royal Plaza Street Cafe", action: "Grab Kumbakonam Degree Coffee (+Speed & Jump)", buff: "both", coins: 30 }
      ];

      for (var si = 0; si < stallDefs.length; si++) {
        var sd = stallDefs[si];
        var sg = new THREE.Group();
        sg.position.set(sd.x, 0.18, sd.z);
        var marker = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.45, 22), new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
        marker.rotation.x = -Math.PI / 2;
        marker.position.y = 0.06;
        var sTag = makeFloatingIcon(sd.icon + " BOOST", "rgba(6,78,59,0.90)", "#34d399", "#d1fae5");
        sTag.position.y = 2.4;
        sTag.scale.set(1.85, 0.45, 1);
        sg.add(marker, sTag);
        rootGroup.add(sg);
        foodStalls.push({
          id: "stall_" + si,
          x: sd.x,
          z: sd.z,
          title: sd.title,
          action: sd.action,
          buff: sd.buff,
          coins: sd.coins,
          marker: marker,
          tag: sTag,
          cooldownUntil: 0
        });
      }
    }

    // Transform world (wx, wz) into a stunt ramp's local frame (+Z = up the ramp)
    function toRampLocal(sr, wx, wz) {
      var dx = wx - sr.x;
      var dz = wz - sr.z;
      return {
        lx: dx * sr.cosR - dz * sr.sinR,
        lz: dx * sr.sinR + dz * sr.cosR
      };
    }

    // Returns exact sloped ramp surface height (or 0 if not on any ramp deck)
    function getRampSurfaceY(px, pz) {
      var bestY = 0;
      for (var ri = 0; ri < stuntRamps.length; ri++) {
        var sr = stuntRamps[ri];
        var dx = px - sr.x;
        var dz = pz - sr.z;
        if (dx * dx + dz * dz > 64) continue;
        var loc = toRampLocal(sr, px, pz);
        if (Math.abs(loc.lx) <= sr.halfW + 0.15 && loc.lz >= -sr.halfL - 0.25 && loc.lz <= sr.halfL + 0.25) {
          var t = Math.max(0, Math.min(1, (loc.lz + sr.halfL) / (sr.halfL * 2)));
          var surfY = 0.18 + t * sr.maxH;
          if (surfY > bestY) bestY = surfY;
        }
      }
      return bestY;
    }

    // Solid collision against the side walls & rear vertical face of ramps so you NEVER clip inside!
    function resolveRampCollision(prevX, prevZ, nextX, nextZ, radius, actorY) {
      var x = nextX;
      var z = nextZ;
      var hit = false;
      var r = radius || 0.65;
      var curY = typeof actorY === "number" ? actorY : 0;

      for (var ri = 0; ri < stuntRamps.length; ri++) {
        var sr = stuntRamps[ri];
        var dx = x - sr.x;
        var dz = z - sr.z;
        if (dx * dx + dz * dz > 90) continue;

        var loc = toRampLocal(sr, x, z);
        var prevLoc = toRampLocal(sr, prevX, prevZ);

        // Ramp solid footprint in local coords: lx in [-halfW, halfW], lz in [-halfL, halfL]
        if (Math.abs(loc.lx) < sr.halfW + r && loc.lz > -sr.halfL - r && loc.lz < sr.halfL + r) {
          var t = Math.max(0, Math.min(1, (loc.lz + sr.halfL) / (sr.halfL * 2)));
          var rampHeightHere = 0.18 + t * sr.maxH;

          // If the player is on/above the ramp slope (or entering cleanly from the low -Z mouth), let them ride UP smoothly!
          var enteringFromFront = (prevLoc.lz <= -sr.halfL + 0.65 && Math.abs(prevLoc.lx) <= sr.halfW + 0.25);
          if (curY >= rampHeightHere - 0.72 || enteringFromFront) {
            continue;
          }

          // Otherwise, they approached from the tall side or vertical rear wall — push them cleanly OUTSIDE!
          if (prevLoc.lz >= sr.halfL + r - 0.15) {
            loc.lz = sr.halfL + r;
          } else if (prevLoc.lx >= sr.halfW + r - 0.15) {
            loc.lx = sr.halfW + r;
          } else if (prevLoc.lx <= -(sr.halfW + r) + 0.15) {
            loc.lx = -(sr.halfW + r);
          } else {
            // Minimum penetration exit (sides or rear)
            var dR = (sr.halfW + r) - loc.lx;
            var dL = loc.lx - (-(sr.halfW + r));
            var dB = (sr.halfL + r) - loc.lz;
            if (dB <= dR && dB <= dL) loc.lz = sr.halfL + r;
            else if (dR <= dL) loc.lx = sr.halfW + r;
            else loc.lx = -(sr.halfW + r);
          }

          x = sr.x + loc.lx * sr.cosR + loc.lz * sr.sinR;
          z = sr.z - loc.lx * sr.sinR + loc.lz * sr.cosR;
          hit = true;
        }
      }
      return { x: x, z: z, hit: hit };
    }

    function triggerActivePrompt(now) {
      if (!activePromptItem) return false;
      var item = activePromptItem;
      if (item.kind === "chest" && !item.ref.collected) {
        item.ref.collected = true;
        collectedChests++;
        if (item.ref.lid) item.ref.lid.rotation.x = -1.15;
        if (item.ref.halo) item.ref.halo.visible = false;
        if (item.ref.tag) item.ref.tag.visible = false;
        playChime(587, 1046);
        onBurst(item.ref.x, item.ref.y + 1.0, item.ref.z, 0xfacc15, 14);
        onEmote("cheer");
        onCoins(item.ref.coins);
        onToast("Opened " + item.ref.label + "! +" + item.ref.coins + " Coins (" + collectedChests + "/" + chests.length + " chests)");
        return true;
      }
      if (item.kind === "stall") {
        if (now < item.ref.cooldownUntil) {
          onToast("Fresh batch brewing! Try again in a few seconds.");
          return true;
        }
        item.ref.cooldownUntil = now + 15000;
        if (item.ref.buff === "speed" || item.ref.buff === "both") {
          speedBuffUntil = now + 30000;
        }
        if (item.ref.buff === "jump" || item.ref.buff === "both") {
          jumpBuffUntil = now + 30000;
        }
        playChime(440, 880);
        onBurst(item.ref.x, 1.5, item.ref.z, 0x34d399, 12);
        onEmote("cheer");
        onCoins(item.ref.coins);
        onToast(item.ref.title + ": " + item.ref.action + " (+" + item.ref.coins + " Coins!)");
        return true;
      }
      return false;
    }

    function update(dt, now, player) {
      if (!player || !player.active) return { promptText: "", speedMult: 1.0, jumpMult: 1.0 };

      var px = player.x;
      var py = player.y;
      var pz = player.z;
      var isVeh = (player.mode === "car" || player.mode === "bike" || player.mode === "cycle" || player.mode === "bus");

      var nearestPrompt = null;
      var nearestDistSq = 999;

      // 1. Animate & check Treasure Chests
      for (var ci = 0; ci < chests.length; ci++) {
        var ch = chests[ci];
        if (ch.collected) continue;
        if (ch.tag) ch.tag.position.y = 1.65 + Math.sin(now * 0.004 + ci) * 0.14;
        if (ch.halo) ch.halo.rotation.z = now * 0.0018;
        var cdx = px - ch.x;
        var cdy = py - ch.y;
        var cdz = pz - ch.z;
        var dSq = cdx * cdx + cdz * cdz;
        if (dSq < 2.2 * 2.2 && Math.abs(cdy) < 2.2) {
          activePromptItem = { kind: "chest", ref: ch };
          triggerActivePrompt(now);
          continue;
        }
        if (dSq < 4.5 * 4.5 && Math.abs(cdy) < 2.6 && dSq < nearestDistSq) {
          nearestDistSq = dSq;
          nearestPrompt = { kind: "chest", ref: ch, text: "Open " + ch.label + " (+" + ch.coins + " Coins)" };
        }
      }

      // 2. Animate & trigger Parkour Trampoline Bounce Pads
      for (var pi = 0; pi < bouncePads.length; pi++) {
        var bp = bouncePads[pi];
        if (bp.ring) bp.ring.position.y = 0.34 + Math.sin(now * 0.006 + pi) * 0.12;
        if (!isVeh && (now - lastBounceAt) > 650) {
          var bdx = px - bp.x;
          var bdz = pz - bp.z;
          if (bdx * bdx + bdz * bdz < 2.0 * 2.0 && Math.abs(py - bp.y) < 1.8) {
            lastBounceAt = now;
            player.vy = bp.power;
            player.y = Math.max(player.y, bp.y + 0.35);
            playChime(330, 990);
            onBurst(bp.x, bp.y + 0.6, bp.z, 0x22d3ee, 10);
            onToast("BOUNCE! Launched from " + bp.label + "!");
          }
        }
      }

      // 3. Animate Stunt Ramps, Trigger Smooth Top-Lip Launch & Detect Mid-Air Golden Ring Pass!
      for (var ri = 0; ri < stuntRamps.length; ri++) {
        var sr = stuntRamps[ri];
        if (sr.ring) {
          sr.ring.rotation.y = now * 0.0022 + ri;
          sr.ring.material = (now < sr.ringCooldownUntil) ? ringSuccessMat : ringGoldMat;
        }

        // Launch cleanly when reaching the upper lip of the ramp (works for BOTH vehicles & sprinting runners!)
        if ((now - lastRampAt) > 1200 && now > sr.launchCooldownUntil && player.speed > (isVeh ? 10 : 6.5)) {
          var loc = toRampLocal(sr, px, pz);
          if (Math.abs(loc.lx) <= sr.halfW && loc.lz >= sr.halfL - 1.55 && loc.lz <= sr.halfL + 0.45 && py >= 1.6) {
            lastRampAt = now;
            sr.launchCooldownUntil = now + 3500;
            player.vy = isVeh ? Math.min(16.0, 9.8 + player.speed * 0.14) : 11.8;
            player.y = Math.max(player.y, sr.maxH + 0.25);
            playChime(440, 987);
            onBurst(px, py + 1.2, pz, 0xfacc15, 10);
            onToast("AIR LAUNCH! Aim through the Golden Stunt Ring!");
          }
        }

        // Mid-air Golden Stunt Ring pass-through bonus!
        if (now > sr.ringCooldownUntil) {
          var rdx = px - sr.ringX;
          var rdy = (py + 1.1) - sr.ringY;
          var rdz = pz - sr.ringZ;
          if (rdx * rdx + rdy * rdy + rdz * rdz < 3.6 * 3.6) {
            sr.ringCooldownUntil = now + 5000;
            playChime(587, 1318);
            onBurst(sr.ringX, sr.ringY, sr.ringZ, 0x34d399, 18);
            onCoins(100);
            onToast("PERFECT STUNT RING! " + sr.label + " (+100 Coins!)");
          }
        }
      }

      // 4. Interactive Tamil Nadu Chai & Street Food Stalls
      for (var si = 0; si < foodStalls.length; si++) {
        var st = foodStalls[si];
        if (st.tag) st.tag.position.y = 2.35 + Math.sin(now * 0.0035 + si) * 0.12;
        var sdx = px - st.x;
        var sdz = pz - st.z;
        var sdSq = sdx * sdx + sdz * sdz;
        if (!isVeh && sdSq < 4.2 * 4.2 && sdSq < nearestDistSq) {
          nearestDistSq = sdSq;
          nearestPrompt = { kind: "stall", ref: st, text: st.action };
        }
      }

      activePromptItem = nearestPrompt;

      return {
        promptText: nearestPrompt ? nearestPrompt.text : "",
        speedMult: now < speedBuffUntil ? 1.38 : 1.0,
        jumpMult: now < jumpBuffUntil ? 1.38 : 1.0
      };
    }

    return {
      buildAll: buildAll,
      update: update,
      triggerActivePrompt: triggerActivePrompt,
      getRampSurfaceY: getRampSurfaceY,
      resolveRampCollision: resolveRampCollision,
      getCollectedCount: function () { return collectedChests; },
      getTotalChests: function () { return chests.length; }
    };
  }

  global.createSheruWorldActivities = createSheruWorldActivities;
})(typeof window !== "undefined" ? window : globalThis);
