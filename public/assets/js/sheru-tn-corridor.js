(function (global) {
  "use strict";

  // ============================================================================
  // SHERU CITY — REAL-WORLD TAMIL NADU CHENNAI → KANYAKUMARI CORRIDOR BUILDER
  // Constructs authentic roadside architecture, Chennai Koyambedu CMBT Terminus,
  // CMRL Elevated Metro Viaduct, dense tropical forests, Palar & Tamiraparani
  // River Bridges, Dravidian Gopuram Temples, Tamil town streets, EB power poles,
  // Aralvaimozhi windmill valley, Kanyakumari Vivekananda Rock & Thiruvalluvar
  // Statue, plus named Follower Township Streets along the real-world route!
  // ============================================================================

  function createSheruTamilNaduCorridor(THREE) {
    var texCache = new Map();

    function makeFacadeTexture(baseHex, accentHex, winCols, winRows, weathered) {
      var key = "fac_" + baseHex + "_" + accentHex + "_" + winCols + "x" + winRows;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);

      // Authentic weathered Tamil Nadu plaster streaks & floor slab bands
      if (weathered) {
        ctx.fillStyle = "rgba(38, 30, 22, 0.08)";
        for (var s = 0; s < 14; s++) {
          ctx.fillRect((s * 23) % 240, 0, 10 + (s % 12), 256);
        }
      }
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 256, 14);
      var rowH = 220 / Math.max(1, winRows);
      var colW = 224 / Math.max(1, winCols);
      for (var r = 0; r < winRows; r++) {
        var ry = 22 + r * rowH;
        // Concrete balcony sunshade ledge (chajja)
        ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
        ctx.fillRect(8, ry + rowH - 8, 240, 5);
        for (var col = 0; col < winCols; col++) {
          var rx = 18 + col * colW;
          var ww = Math.max(18, colW - 18);
          var wh = Math.max(20, rowH - 22);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(rx, ry, ww, wh);
          ctx.fillStyle = (r + col) % 3 === 0 ? "#fde68a" : "#38bdf8";
          ctx.globalAlpha = (r + col) % 3 === 0 ? 0.52 : 0.24;
          ctx.fillRect(rx + 3, ry + 3, ww - 6, wh - 6);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 2;
          ctx.strokeRect(rx, ry, ww, wh);
        }
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeTempleWallTex() {
      var key = "tn_temple_wall_stripe";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 128;
      var ctx = c.getContext("2d");
      for (var x = 0; x < 256; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? "#f8fafc" : "#b91c1c";
        ctx.fillRect(x, 0, 32, 128);
      }
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, 0, 256, 12);
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, 114, 256, 14);
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(6, 1);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeSignTexture(bg, border, title, subtitle, fg, wideMode) {
      var key = "v2_sign_" + bg + "_" + title + "_" + (subtitle || "") + "_" + (wideMode ? "w" : "n");
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = wideMode ? 1536 : 1024;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = bg || "#065f46";
      ctx.fillRect(0, 0, c.width, c.height);
      // Crisp double white/gold reflectorized NHAI highway border
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
      if (border && border !== "#ffffff") {
        ctx.strokeStyle = border;
        ctx.lineWidth = 4;
        ctx.strokeRect(22, 22, c.width - 44, c.height - 44);
      }
      var cx = c.width * 0.5;
      var maxTxtW = c.width - 88;
      if (wideMode) {
        // NH-44 Tamil Nadu Shield Badge on left for highway overhead boards
        ctx.fillStyle = "#facc15";
        ctx.fillRect(36, 36, 152, 184);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 5;
        ctx.strokeRect(42, 42, 140, 172);
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "900 36px system-ui, sans-serif";
        ctx.fillText("NH-44", 112, 96);
        ctx.font = "800 22px system-ui, sans-serif";
        ctx.fillText("TN NHAI", 112, 162, 132);
        cx = 852;
        maxTxtW = 1230;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg || "#ffffff";
      ctx.font = "900 " + (wideMode ? 52 : 48) + "px 'Noto Sans Tamil', system-ui, sans-serif";
      ctx.fillText(title, cx, subtitle ? 90 : 128, maxTxtW);
      if (subtitle) {
        ctx.fillStyle = "#fef08a";
        ctx.font = "800 " + (wideMode ? 32 : 30) + "px 'Noto Sans Tamil', system-ui, sans-serif";
        ctx.fillText(subtitle, cx, 168, maxTxtW);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 8;
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeCurbStripeTex() {
      var key = "tn_curb_yellow_black";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 32;
      var ctx = c.getContext("2d");
      for (var i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#facc15" : "#111827";
        ctx.fillRect(i * 32, 0, 32, 32);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(42, 1);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeGopuramTierTex(stoneTint) {
      var key = "gop_tier_" + stoneTint;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.fillStyle = stoneTint;
      ctx.fillRect(0, 0, 256, 128);
      // Carved Dravidian niche arches & ornate cornice bands
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(0, 0, 256, 14);
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.fillRect(0, 108, 256, 20);
      for (var nx = 10; nx < 248; nx += 28) {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(nx + 4, 28, 16, 66);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(nx, 22, 24, 10);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(nx + 7, 38, 10, 46);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function buildCorridor(opts) {
      var highwayGroup = opts.highwayGroup;
      var highwayColliders = opts.highwayColliders;
      var nhZ = opts.nhZ;
      var followerHandles = Array.isArray(opts.followerHandles) ? opts.followerHandles : [];
      var windmillRotors = opts.windmillRotors || [];
      if (!highwayGroup) return null;

      var corridorGroup = new THREE.Group();
      corridorGroup.name = "SheruChennaiToKanyakumariCorridor";

      // Shared Photorealistic PBR materials (using SheruRealismKit when loaded)
      var rKit = (typeof global !== "undefined" && global.__sheruRealismKit)
        ? global.__sheruRealismKit
        : (typeof global.createSheruRealismKit === "function" ? (global.__sheruRealismKit = global.createSheruRealismKit(THREE, 4)) : null);
      var concTex = rKit ? rKit.getConcreteTextures(3, 2) : null;
      var stoneTex = rKit ? rKit.getStoneTextures(2, 2) : null;
      var aspLocalTex = rKit ? rKit.getAsphaltTextures(12, 2, false) : null;
      var natMats = rKit ? rKit.getNatureMaterials() : null;
      var natGeos = rKit ? rKit.getNatureGeometries() : null;

      var concreteMat = new THREE.MeshStandardMaterial({
        map: concTex ? concTex.map : null,
        bumpMap: concTex ? concTex.bumpMap : null,
        bumpScale: 0.035,
        color: 0xc2c8cf,
        roughness: 0.84,
        metalness: 0.04
      });
      var darkConcreteMat = new THREE.MeshStandardMaterial({
        map: concTex ? concTex.map : null,
        bumpMap: concTex ? concTex.bumpMap : null,
        bumpScale: 0.04,
        color: 0x76808c,
        roughness: 0.86,
        metalness: 0.06
      });
      var terracottaMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.62, metalness: 0.14 });
      var creamWallMat = new THREE.MeshStandardMaterial({
        map: stoneTex ? stoneTex.map : null,
        bumpMap: stoneTex ? stoneTex.bumpMap : null,
        bumpScale: 0.04,
        color: 0xf4ead6,
        roughness: 0.80
      });
      var asphaltLocalMat = new THREE.MeshStandardMaterial({
        map: aspLocalTex ? aspLocalTex.map : null,
        bumpMap: aspLocalTex ? aspLocalTex.bumpMap : null,
        bumpScale: 0.04,
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.04
      });
      var sandBankMat = new THREE.MeshStandardMaterial({ color: 0xd6c096, roughness: 0.94 });
      var riverWaterMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, emissive: 0x082f49, emissiveIntensity: 0.25, roughness: 0.16, metalness: 0.32 });
      var metroGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
      var metroYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 });
      var templeWallMat = new THREE.MeshStandardMaterial({ map: makeTempleWallTex(), roughness: 0.75 });
      var curbStripeMat = new THREE.MeshStandardMaterial({ map: makeCurbStripeTex(), roughness: 0.72 });
      var poleConcreteMat = new THREE.MeshStandardMaterial({
        map: concTex ? concTex.map : null,
        color: 0x9aa3ae,
        roughness: 0.80
      });
      var wireMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      var canopyGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xcbe9f6, roughness: 0.15, metalness: 0.08, transparent: true, opacity: 0.48 });
      var barkMat = natMats ? natMats.bark : new THREE.MeshStandardMaterial({ color: 0x4b392b, roughness: 0.94 });
      var palmBarkMat = natMats ? natMats.palmBark : new THREE.MeshStandardMaterial({ color: 0x6e5a47, roughness: 0.92 });
      var canopyDeepMat = natMats ? natMats.foliageTintable : new THREE.MeshStandardMaterial({ color: 0x264822, roughness: 0.84 });
      var canopyBrightMat = natMats ? natMats.foliageDeep : new THREE.MeshStandardMaterial({ color: 0x355c29, roughness: 0.80 });
      var palmLeafMat = natMats ? natMats.palmFrond : new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.74, side: THREE.DoubleSide });
      var forestFloorMat = new THREE.MeshStandardMaterial({ color: 0x283f22, roughness: 0.96 });
      var goldKalasamMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.82 });

      var facadeMats = [
        new THREE.MeshStandardMaterial({ map: makeFacadeTexture("#e7dcc3", "#b45309", 4, 2, true), roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ map: makeFacadeTexture("#d9e4ea", "#1d4ed8", 4, 3, true), roughness: 0.78 }),
        new THREE.MeshStandardMaterial({ map: makeFacadeTexture("#f2d5c4", "#9a3412", 3, 2, true), roughness: 0.80 }),
        new THREE.MeshStandardMaterial({ map: makeFacadeTexture("#e2e8f0", "#047857", 5, 3, true), roughness: 0.76 }),
        new THREE.MeshStandardMaterial({ map: makeFacadeTexture("#f6e7b8", "#c2410c", 4, 2, true), roughness: 0.82 })
      ];

      function addCollider(minX, maxX, minZ, maxZ, topY) {
        if (highwayColliders) {
          highwayColliders.push({ minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ, topY: topY || 8 });
        }
      }

      // =========================================================================
      // 1. BLACK-AND-YELLOW STRIPED INDIAN MUNICIPAL CURBS ALONG ENTIRE NH-44
      // =========================================================================
      var curbSegs = [
        { minX: -1340, maxX: -178 },
        { minX: -144, maxX: -26 },
        { minX: 26, maxX: 1340 }
      ];
      for (var ci = 0; ci < curbSegs.length; ci++) {
        var cs = curbSegs[ci];
        var cLen = cs.maxX - cs.minX;
        var cMid = (cs.minX + cs.maxX) * 0.5;
        var cNorth = new THREE.Mesh(new THREE.BoxGeometry(cLen, 0.34, 0.55), curbStripeMat);
        cNorth.position.set(cMid, 0.28, nhZ - 18.2);
        var cSouth = new THREE.Mesh(new THREE.BoxGeometry(cLen, 0.34, 0.55), curbStripeMat);
        cSouth.position.set(cMid, 0.28, nhZ + 18.2);
        corridorGroup.add(cNorth, cSouth);
      }

      // =========================================================================
      // 2. STAGE 1 — CHENNAI KOYAMBEDU CMBT BUS TERMINUS (x = +1220, NORTH SIDE)
      //    Modeled directly after the arched terracotta CMBT terminus in the video!
      // =========================================================================
      var cmbt = new THREE.Group();
      cmbt.position.set(1210, 0.12, nhZ - 54);
      // Concrete Bus Terminus Forecourt Apron
      var cmbtApron = new THREE.Mesh(new THREE.BoxGeometry(118, 0.16, 48), concreteMat);
      cmbtApron.position.set(0, 0.08, 12);
      cmbt.add(cmbtApron);
      // Main Terminal Building + Signature Arched Copper-Terracotta Barrel Vault Roof
      var cmbtBody = new THREE.Mesh(new THREE.BoxGeometry(84, 13.5, 22), creamWallMat);
      cmbtBody.position.set(0, 6.8, -4);
      var cmbtVault = new THREE.Mesh(
        new THREE.CylinderGeometry(13.5, 13.5, 86, 16, 1, false, 0, Math.PI),
        terracottaMat
      );
      cmbtVault.rotation.z = Math.PI / 2;
      cmbtVault.scale.set(0.68, 1.0, 1.0);
      cmbtVault.position.set(0, 13.4, -4);
      // Iconic Central Arched Entry Atrium
      var cmbtArchFrame = new THREE.Mesh(new THREE.BoxGeometry(19, 17.5, 5.5), creamWallMat);
      cmbtArchFrame.position.set(0, 8.8, 7.2);
      var cmbtArchGlass = new THREE.Mesh(new THREE.BoxGeometry(13.5, 13.5, 0.6), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.45 }));
      cmbtArchGlass.position.set(0, 7.6, 10.0);
      // Colonnade Windows across main CMBT facade
      var cmbtColMat = new THREE.MeshStandardMaterial({ map: makeFacadeTexture("#f1e6cf", "#78350f", 8, 2, false), roughness: 0.72 });
      var cmbtWingL = new THREE.Mesh(new THREE.BoxGeometry(31, 11.2, 0.5), cmbtColMat);
      cmbtWingL.position.set(-25.5, 6.2, 7.2);
      var cmbtWingR = cmbtWingL.clone();
      cmbtWingR.position.x = 25.5;
      // CMBT Name Fascia & Digital Marquee Board
      var cmbtTitleBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(78, 2.4),
        new THREE.MeshBasicMaterial({ map: makeSignTexture("#14532d", "#facc15", "PURATCHI THALAIVAR DR. M.G.R. BUS TERMINUS • KOYAMBEDU", "CHENNAI CMBT — SETC / TNSTC EXPRESS TERMINUS", "#ffffff") })
      );
      cmbtTitleBoard.position.set(0, 12.6, 10.2);
      var cmbtLed = new THREE.Mesh(
        new THREE.BoxGeometry(14, 4.6, 0.5),
        new THREE.MeshBasicMaterial({ map: makeSignTexture("#090d16", "#facc15", "CHENNAI → KANYAKUMARI", "PLATFORM 1–6 • SETC ULTRA DELUXE / VOLVO", "#fef08a") })
      );
      cmbtLed.position.set(0, 5.6, 17.5);
      // Covered Arched Bus Boarding Platform Canopies (Bays 1–6)
      var bayCanopy = new THREE.Mesh(
        new THREE.CylinderGeometry(5.2, 5.2, 76, 12, 1, false, 0, Math.PI),
        canopyGlassMat
      );
      bayCanopy.rotation.z = Math.PI / 2;
      bayCanopy.scale.set(0.42, 1, 1);
      bayCanopy.position.set(0, 4.8, 25.5);
      for (var bp = -34; bp <= 34; bp += 13.6) {
        var bCol = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.8, 8), poleConcreteMat);
        bCol.position.set(bp, 2.4, 25.5);
        cmbt.add(bCol);
      }
      cmbt.add(cmbtBody, cmbtVault, cmbtArchFrame, cmbtArchGlass, cmbtWingL, cmbtWingR, cmbtTitleBoard, cmbtLed, bayCanopy);
      corridorGroup.add(cmbt);
      addCollider(1168, 1252, nhZ - 66, nhZ - 42, 18);

      // =========================================================================
      // 3. CHENNAI CMRL ELEVATED METRO VIADUCT (x = +820 → +1220, HIGH CLEARANCE!)
      //    Concrete T-Piers + Green & Yellow Parapet Elevated Rail Deck (like video!)
      // =========================================================================
      var metroLen = 400;
      var metroCenterX = 1020;
      var metroZ = nhZ - 23.5; // cleanly straddling north edge of Chennai 100ft highway!
      var metroDeckY = 11.4;
      var metroDeck = new THREE.Mesh(new THREE.BoxGeometry(metroLen, 1.35, 9.6), concreteMat);
      metroDeck.position.set(metroCenterX, metroDeckY, metroZ);
      var metroParapetS = new THREE.Mesh(new THREE.BoxGeometry(metroLen, 1.45, 0.48), concreteMat);
      metroParapetS.position.set(metroCenterX, metroDeckY + 1.15, metroZ + 4.65);
      var metroParapetN = metroParapetS.clone();
      metroParapetN.position.z = metroZ - 4.65;
      // Signature Chennai Metro Green & Yellow Parapet Stripes
      var metroStripeG = new THREE.Mesh(new THREE.BoxGeometry(metroLen, 0.42, 0.56), metroGreenMat);
      metroStripeG.position.set(metroCenterX, metroDeckY + 1.42, metroZ + 4.65);
      var metroStripeY = new THREE.Mesh(new THREE.BoxGeometry(metroLen, 0.34, 0.56), metroYellowMat);
      metroStripeY.position.set(metroCenterX, metroDeckY + 0.96, metroZ + 4.65);
      corridorGroup.add(metroDeck, metroParapetS, metroParapetN, metroStripeG, metroStripeY);

      // Sculpted Concrete Metro T-Piers every 34m
      var pierColGeo = new THREE.BoxGeometry(2.4, metroDeckY - 1.2, 2.6);
      var pierCapGeo = new THREE.BoxGeometry(3.2, 1.3, 9.2);
      for (var mx = 835; mx <= 1205; mx += 34) {
        var pier = new THREE.Mesh(pierColGeo, darkConcreteMat);
        pier.position.set(mx, (metroDeckY - 1.2) * 0.5, metroZ);
        var cap = new THREE.Mesh(pierCapGeo, concreteMat);
        cap.position.set(mx, metroDeckY - 1.0, metroZ);
        corridorGroup.add(pier, cap);
        addCollider(mx - 1.2, mx + 1.2, metroZ - 1.3, metroZ + 1.3, metroDeckY);
      }
      // Elevated Chennai Metro Station Canopy ("CMRL KOYAMBEDU / TAMBARAM METRO")
      var mStation = new THREE.Mesh(new THREE.BoxGeometry(58, 4.6, 12.6), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.45 }));
      mStation.position.set(995, metroDeckY + 3.6, metroZ);
      var mStationSign = new THREE.Mesh(
        new THREE.PlaneGeometry(46, 2.2),
        new THREE.MeshBasicMaterial({ map: makeSignTexture("#065f46", "#facc15", "சென்னை மெட்ரோ • CHENNAI CMRL METRO", "KOYAMBEDU — POONAMALLEE — TAMBARAM CORRIDOR", "#ffffff") })
      );
      mStationSign.position.set(995, metroDeckY + 3.6, metroZ + 6.38);
      corridorGroup.add(mStation, mStationSign);

      // =========================================================================
      // 4. AUTHENTIC RIVER BRIDGES WITH CONCRETE PARAPETS & SANDY RIVERBEDS
      //    Bridge 1: Palar River Bridge (x = +605)
      //    Bridge 2: Tamiraparani River Bridge (x = -675)
      // =========================================================================
      function addTamilNaduRiverBridge(bx, spanX, riverTitle) {
        var bGrp = new THREE.Group();
        // Shimmering river channel & sandy riverbanks running north-south beneath the highway deck
        var sandBed = new THREE.Mesh(new THREE.BoxGeometry(spanX + 26, 0.06, 240), sandBankMat);
        sandBed.position.set(bx, 0.02, nhZ);
        var waterStrip = new THREE.Mesh(new THREE.BoxGeometry(spanX - 18, 0.08, 236), riverWaterMat);
        waterStrip.position.set(bx, 0.05, nhZ);
        bGrp.add(sandBed, waterStrip);

        // Elevated Grey Concrete Bridge Parapet Walls + Side Railings flush along North & South shoulders
        for (var bs = -1; bs <= 1; bs += 2) {
          var parapet = new THREE.Mesh(new THREE.BoxGeometry(spanX, 1.32, 0.72), concreteMat);
          parapet.position.set(bx, 0.82, nhZ + bs * 18.4);
          var railTop = new THREE.Mesh(new THREE.BoxGeometry(spanX, 0.22, 0.84), darkConcreteMat);
          railTop.position.set(bx, 1.56, nhZ + bs * 18.4);
          bGrp.add(parapet, railTop);
          // Bridge pier posts along parapet
          for (var px = bx - spanX * 0.48; px <= bx + spanX * 0.48; px += 12) {
            var post = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.65, 0.92), concreteMat);
            post.position.set(px, 0.96, nhZ + bs * 18.4);
            bGrp.add(post);
          }
          addCollider(bx - spanX * 0.5, bx + spanX * 0.5, nhZ + bs * 18.4 - 0.38, nhZ + bs * 18.4 + 0.38, 1.8);
        }
        // Bridge name signboard at East approach
        var bSign = new THREE.Mesh(
          new THREE.PlaneGeometry(11.5, 2.6),
          new THREE.MeshBasicMaterial({ map: makeSignTexture("#1e3a8a", "#ffffff", riverTitle, "NH-44 RIVER BRIDGE • DRIVE SLOW", "#fef08a"), side: THREE.DoubleSide })
        );
        bSign.position.set(bx + spanX * 0.5 + 3, 4.2, nhZ - 21);
        var bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 6), poleConcreteMat);
        bPost.position.set(bx + spanX * 0.5 + 3, 2.1, nhZ - 21);
        bGrp.add(bSign, bPost);
        corridorGroup.add(bGrp);
      }
      addTamilNaduRiverBridge(605, 96, "பாலாறு பாலம் • PALAR RIVER BRIDGE");
      addTamilNaduRiverBridge(-675, 92, "தாமிரபரணி பாலம் • TAMIRAPARANI BRIDGE");

      // =========================================================================
      // 5. DRAVIDIAN STEPPED STONE & GOLD TEMPLE GOPURAMS + STRIPED COMPOUND WALLS
      //    Temple 1: Srirangam / Trichy Rajagopuram (x = +125, z = nhZ - 58)
      //    Temple 2: Madurai Meenakshi Amman Precinct (x = -125, z = nhZ - 58)
      // =========================================================================
      function addDravidianTemple(tx, tz, templeTitle, tierTints) {
        var tGrp = new THREE.Group();
        tGrp.position.set(tx, 0.08, tz);
        // Sacred Red-and-White Striped Tamil Temple Compound Wall
        var wallFrontL = new THREE.Mesh(new THREE.BoxGeometry(16, 3.8, 0.9), templeWallMat);
        wallFrontL.position.set(-16, 1.9, 14);
        var wallFrontR = wallFrontL.clone();
        wallFrontR.position.x = 16;
        var wallBack = new THREE.Mesh(new THREE.BoxGeometry(48, 3.8, 0.9), templeWallMat);
        wallBack.position.set(0, 1.9, -14);
        var wallSideL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.8, 28), templeWallMat);
        wallSideL.position.set(-24, 1.9, 0);
        var wallSideR = wallSideL.clone();
        wallSideR.position.x = 24;
        // Sacred Temple Lotus Tank (Teppakulam) beside temple
        var tank = new THREE.Mesh(new THREE.BoxGeometry(26, 0.25, 16), riverWaterMat);
        tank.position.set(0, 0.14, -4);
        tGrp.add(wallFrontL, wallFrontR, wallBack, wallSideL, wallSideR, tank);

        // Tall Sculpted 8-Tier Stepped Dravidian Gopuram (authentic granite base + gold/carved tiers)
        var gBase = new THREE.Mesh(new THREE.BoxGeometry(16.5, 6.2, 10.2), darkConcreteMat);
        gBase.position.set(0, 3.1, 11.5);
        var gDoor = new THREE.Mesh(new THREE.BoxGeometry(4.8, 5.2, 10.6), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 }));
        gDoor.position.set(0, 2.6, 11.5);
        tGrp.add(gBase, gDoor);
        for (var ti = 0; ti < 7; ti++) {
          var tw = 15.2 - ti * 1.65;
          var td = 9.0 - ti * 0.85;
          var tMat = new THREE.MeshStandardMaterial({ map: makeGopuramTierTex(tierTints[ti % tierTints.length]), roughness: 0.58 });
          var tier = new THREE.Mesh(new THREE.BoxGeometry(tw, 3.1, td), tMat);
          tier.position.set(0, 7.6 + ti * 3.0, 11.5);
          tGrp.add(tier);
        }
        // Barrel-vault Sala Shikhara crown + 5 Golden Kalasams
        var crown = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.1, 5.2, 10), goldKalasamMat);
        crown.rotation.z = Math.PI / 2;
        crown.position.set(0, 29.2, 11.5);
        tGrp.add(crown);
        for (var k = -2; k <= 2; k++) {
          var kal = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.85, 6), goldKalasamMat);
          kal.position.set(k * 1.05, 31.4, 11.5);
          tGrp.add(kal);
        }
        // Temple signboard at compound gate
        var tSign = new THREE.Mesh(
          new THREE.PlaneGeometry(16, 2.4),
          new THREE.MeshBasicMaterial({ map: makeSignTexture("#7c2d12", "#facc15", templeTitle, "TAMIL NADU HERITAGE TEMPLE", "#ffffff") })
        );
        tSign.position.set(0, 6.2, 16.8);
        tGrp.add(tSign);
        corridorGroup.add(tGrp);
        addCollider(tx - 24, tx + 24, tz - 15, tz + 15, 28);
      }
      addDravidianTemple(115, nhZ - 58, "திருச்சி ஸ்ரீரங்கம் • SRIRANGAM RAJAGOPURAM", ["#d97706", "#ca8a04", "#b45309", "#eab308"]);
      addDravidianTemple(-105, nhZ - 58, "மதுரை மீனாட்சி அம்மன் கோவில் • MADURAI", ["#0284c7", "#dc2626", "#16a34a", "#d97706", "#9333ea"]);

      // =========================================================================
      // 6. DENSE TROPICAL TAMIL NADU FORESTS IN BETWEEN TOWNS (INSTANCED 60 FPS!)
      //    Forest Belt 1: Vandalur – Chengalpattu Reserve Forest (x = +665..+875)
      //    Forest Belt 2: Pachamalai Foothill Forest (x = +340..+545)
      //    Forest Belt 3: Sirumalai / Western Ghats Forest (x = -460..-625)
      //    Forest Belt 4: Nagercoil Coconut & Banana Groves (x = -840..-955)
      // =========================================================================
      var forestZones = [
        { minX: 665, maxX: 875, northOnly: false, label: "வண்டலூர் வனப்பகுதி • VANDALUR FOREST ZONE" },
        { minX: 345, maxX: 540, northOnly: false, label: "பச்சைமலை காடு • PACHAMALAI FOREST BELT" },
        { minX: -620, maxX: -465, northOnly: false, label: "மேற்கு தொடர்ச்சி மலை • WESTERN GHATS FOREST" },
        { minX: -955, maxX: -845, northOnly: false, label: "ஆரல்வாய்மொழி தென்னந்தோப்பு • COCONUT GROVE" }
      ];

      // Add lush mossy forest floor pads + wildlife crossing boards
      var treePositions = [];
      var palmPositions = [];
      var seed = 1337;
      function rand() {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      }

      for (var fz = 0; fz < forestZones.length; fz++) {
        var zone = forestZones[fz];
        var zW = zone.maxX - zone.minX;
        var zCx = (zone.minX + zone.maxX) * 0.5;
        // Forest floor strips on South & North (keeping north south of racing circuit for x in [195..552])
        var floorS = new THREE.Mesh(new THREE.PlaneGeometry(zW, 44), forestFloorMat);
        floorS.rotation.x = -Math.PI / 2;
        floorS.position.set(zCx, 0.04, nhZ + 41);
        corridorGroup.add(floorS);

        var northDepth = (zone.minX >= 190 && zone.maxX <= 565) ? 16 : 44;
        var northCenterZ = (zone.minX >= 190 && zone.maxX <= 565) ? (nhZ - 27) : (nhZ - 41);
        var floorN = new THREE.Mesh(new THREE.PlaneGeometry(zW, northDepth), forestFloorMat);
        floorN.rotation.x = -Math.PI / 2;
        floorN.position.set(zCx, 0.04, northCenterZ);
        corridorGroup.add(floorN);

        // Forest Zone Green Caution Sign
        var fSign = new THREE.Mesh(
          new THREE.PlaneGeometry(11.5, 2.4),
          new THREE.MeshBasicMaterial({ map: makeSignTexture("#14532d", "#fde047", zone.label, "WILDLIFE & FOREST CORRIDOR • DRIVE SLOW", "#ffffff"), side: THREE.DoubleSide })
        );
        fSign.position.set(zone.maxX - 10, 4.0, nhZ - 20.8);
        var fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.0, 6), poleConcreteMat);
        fPost.position.set(zone.maxX - 10, 2.0, nhZ - 20.8);
        corridorGroup.add(fSign, fPost);

        // Populate dense layered forest canopy + palms along BOTH sides of the forest highway
        var stepX = 11.5;
        for (var tx = zone.minX + 6; tx <= zone.maxX - 6; tx += stepX) {
          // South forest depth (nhZ + 22 .. nhZ + 60)
          for (var rowS = 0; rowS < 3; rowS++) {
            var px = tx + (rand() - 0.5) * 6.5;
            var pz = nhZ + 23 + rowS * 12.5 + (rand() - 0.5) * 4.5;
            var sc = 0.85 + rand() * 0.65;
            if (rand() < 0.36) palmPositions.push({ x: px, z: pz, s: sc, r: rand() * Math.PI * 2 });
            else treePositions.push({ x: px, z: pz, s: sc, r: rand() * Math.PI * 2 });
          }
          // North forest depth (respecting racing track north of -362 for x in [190..565])
          var northRows = (tx >= 190 && tx <= 565) ? 1 : 3;
          for (var rowN = 0; rowN < northRows; rowN++) {
            var nx = tx + (rand() - 0.5) * 6.5;
            var nz = nhZ - 23 - rowN * 12.5 - (rand() - 0.5) * 3.5;
            var nsc = 0.85 + rand() * 0.68;
            if (rand() < 0.36) palmPositions.push({ x: nx, z: nz, s: nsc, r: rand() * Math.PI * 2 });
            else treePositions.push({ x: nx, z: nz, s: nsc, r: rand() * Math.PI * 2 });
          }
        }
      }

      // Also scatter roadside coconut palms & neem shade trees across the full 2.6 km corridor (like the video!)
      for (var ax = -1280; ax <= 1280; ax += 26) {
        if (Math.abs(ax) < 28 || Math.abs(ax + 161) < 22 || Math.abs(ax + 295) < 24) continue;
        if (Math.abs(ax - 605) < 55 || Math.abs(ax + 675) < 55) continue; // bridges
        if (ax >= 1150 && ax <= 1270) continue; // CMBT forecourt
        palmPositions.push({ x: ax + 4, z: nhZ - 21.8, s: 0.92 + rand() * 0.35, r: rand() * Math.PI * 2 });
        if (ax < -250 || ax > 300) {
          treePositions.push({ x: ax - 4, z: nhZ + 22.0, s: 0.78 + rand() * 0.32, r: rand() * Math.PI * 2 });
        }
      }

      // Build GPU Instanced Photorealistic Forest Shade Trees (Forked Bark Trunk + Ruffled Leafy Canopy!)
      var dummy = new THREE.Object3D();
      var tmpColor = new THREE.Color();
      var foliageShades = [0xe4edd4, 0xd4e4c2, 0xc7dab4, 0xebf0d2, 0xcfdcc0];
      if (treePositions.length > 0) {
        var tCount = treePositions.length;
        if (natGeos) {
          var trunkInst = new THREE.InstancedMesh(natGeos.broadleafTrunk, barkMat, tCount);
          var crown1Inst = new THREE.InstancedMesh(natGeos.broadleafCrown, canopyDeepMat, tCount);
          for (var ti = 0; ti < tCount; ti++) {
            var tp = treePositions[ti];
            var sy = tp.s * (0.92 + (ti % 4) * 0.06);
            dummy.position.set(tp.x, 0, tp.z);
            dummy.rotation.set(0, tp.r, 0);
            dummy.scale.set(tp.s, sy, tp.s);
            dummy.updateMatrix();
            trunkInst.setMatrixAt(ti, dummy.matrix);
            crown1Inst.setMatrixAt(ti, dummy.matrix);
            tmpColor.setHex(foliageShades[ti % foliageShades.length]);
            crown1Inst.setColorAt(ti, tmpColor);
          }
          trunkInst.instanceMatrix.needsUpdate = true;
          crown1Inst.instanceMatrix.needsUpdate = true;
          if (crown1Inst.instanceColor) crown1Inst.instanceColor.needsUpdate = true;
          corridorGroup.add(trunkInst, crown1Inst);
        } else {
          var fbTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.52, 5.2, 6), barkMat, tCount);
          var fbCrown1 = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(3.2, 1), canopyDeepMat, tCount);
          var fbCrown2 = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.4, 1), canopyBrightMat, tCount);
          for (var ti2 = 0; ti2 < tCount; ti2++) {
            var tp2 = treePositions[ti2];
            dummy.position.set(tp2.x, 2.6 * tp2.s, tp2.z);
            dummy.rotation.set(0, tp2.r, 0);
            dummy.scale.set(tp2.s, tp2.s, tp2.s);
            dummy.updateMatrix();
            fbTrunk.setMatrixAt(ti2, dummy.matrix);
            dummy.position.set(tp2.x, 6.2 * tp2.s, tp2.z);
            dummy.scale.set(tp2.s * 1.15, tp2.s * 0.85, tp2.s * 1.15);
            dummy.updateMatrix();
            fbCrown1.setMatrixAt(ti2, dummy.matrix);
            tmpColor.setHex(foliageShades[ti2 % foliageShades.length]);
            fbCrown1.setColorAt(ti2, tmpColor);
            dummy.position.set(tp2.x + 0.9 * tp2.s, 7.6 * tp2.s, tp2.z - 0.6 * tp2.s);
            dummy.scale.set(tp2.s * 0.92, tp2.s * 0.78, tp2.s * 0.92);
            dummy.updateMatrix();
            fbCrown2.setMatrixAt(ti2, dummy.matrix);
          }
          fbTrunk.instanceMatrix.needsUpdate = true;
          fbCrown1.instanceMatrix.needsUpdate = true;
          if (fbCrown1.instanceColor) fbCrown1.instanceColor.needsUpdate = true;
          fbCrown2.instanceMatrix.needsUpdate = true;
          corridorGroup.add(fbTrunk, fbCrown1, fbCrown2);
        }
      }

      // Build GPU Instanced Realistic Curved-Trunk Coconut Palms with 12 Arching Feathered Fronds!
      if (palmPositions.length > 0) {
        var pCount = palmPositions.length;
        if (natGeos) {
          var pTrunkInst = new THREE.InstancedMesh(natGeos.palmTrunk, palmBarkMat, pCount);
          var pHeadInst = new THREE.InstancedMesh(natGeos.palmCrown, palmLeafMat, pCount);
          for (var pi = 0; pi < pCount; pi++) {
            var pp = palmPositions[pi];
            var psy = pp.s * (0.94 + (pi % 4) * 0.05);
            dummy.position.set(pp.x, 0, pp.z);
            dummy.rotation.set(0, pp.r, 0);
            dummy.scale.set(pp.s, psy, pp.s);
            dummy.updateMatrix();
            pTrunkInst.setMatrixAt(pi, dummy.matrix);
            pHeadInst.setMatrixAt(pi, dummy.matrix);
          }
          pTrunkInst.instanceMatrix.needsUpdate = true;
          pHeadInst.instanceMatrix.needsUpdate = true;
          corridorGroup.add(pTrunkInst, pHeadInst);
        } else {
          var fpTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.20, 0.34, 10.8, 6), palmBarkMat, pCount);
          var fpHead = new THREE.InstancedMesh(new THREE.ConeGeometry(3.6, 2.4, 7), palmLeafMat, pCount);
          for (var pi2 = 0; pi2 < pCount; pi2++) {
            var pp2 = palmPositions[pi2];
            dummy.position.set(pp2.x, 5.4 * pp2.s, pp2.z);
            dummy.rotation.set(0.06, pp2.r, 0.04);
            dummy.scale.set(pp2.s, pp2.s, pp2.s);
            dummy.updateMatrix();
            fpTrunk.setMatrixAt(pi2, dummy.matrix);
            dummy.position.set(pp2.x + 0.35 * pp2.s, 10.6 * pp2.s, pp2.z + 0.25 * pp2.s);
            dummy.rotation.set(Math.PI, pp2.r, 0);
            dummy.updateMatrix();
            fpHead.setMatrixAt(pi2, dummy.matrix);
          }
          fpTrunk.instanceMatrix.needsUpdate = true;
          fpHead.instanceMatrix.needsUpdate = true;
          corridorGroup.add(fpTrunk, fpHead);
        }
      }

      // =========================================================================
      // 7. AUTHENTIC TAMIL NADU ROADSIDE TOWN STREETS, SHOPS, WELCOME ARCHES
      //    & DEDICATED NAMED FOLLOWER HOUSES ALONG CHENNAI → KANYAKUMARI!
      // =========================================================================
      var townSpecs = [
        {
          name: "CHENNAI • ANNA NAGAR / TAMBARAM",
          archX: 1125,
          streetName: "ANNA NAGAR MAIN ST",
          shops: [
            { x: 1100, w: 18, h: 10.5, d: 12, t: "HOTEL SARAVANA BHAVAN", s: "VEG TIFFIN • FILTER COFFEE • AC", bg: "#065f46" },
            { x: 1068, w: 20, h: 12.0, d: 13, t: "POTHYS & CHENNAI SILKS", s: "KANCHIPURAM PATTU • SHOWROOM", bg: "#991b1b" },
            { x: 1034, w: 16, h: 9.5, d: 11, t: "A2B ADYAR ANANDA BHAVAN", s: "SWEETS • SNACKS • HIGHWAY REST", bg: "#c2410c" },
            { x: 998, w: 18, h: 11.0, d: 12, t: "TAMBARAM SUPER MART & ATM", s: "24x7 MEDICALS • GROCERIES", bg: "#1d4ed8" }
          ],
          followerHousesX: [956, 932, 908]
        },
        {
          name: "VILLUPURAM • CHENGALPATTU TOWN",
          archX: 540,
          streetName: "VILLUPURAM FOLLOWER ST",
          shops: [
            { x: 518, w: 16, h: 8.8, d: 11, t: "CHENGALPATTU BAKE HOUSE", s: "TEA • PUFFS • FRESH BUN", bg: "#b45309" },
            { x: 488, w: 18, h: 9.5, d: 11, t: "VILLUPURAM TNSTC BAY", s: "EXPRESS BUS STOP • TICKETS", bg: "#047857" },
            { x: 456, w: 16, h: 8.2, d: 10, t: "SRI MURUGAN MESS", s: "MEALS • PAROTTA • 24 HOURS", bg: "#991b1b" }
          ],
          followerHousesX: [420, 396, 372]
        },
        {
          name: "MADURAI • MATTUTHAVANI & KK NAGAR",
          archX: -348,
          streetName: "MADURAI KK NAGAR ST",
          shops: [
            { x: -368, w: 18, h: 10.2, d: 12, t: "FAMOUS MADURAI JIGARTHANDA", s: "ORIGINAL COLD DRINK • ICE CREAM", bg: "#9a3412" },
            { x: -398, w: 18, h: 9.4, d: 11, t: "KONAR KADAI • KARI DOSAI", s: "MADURAI SPECIAL NON-VEG MESS", bg: "#7f1d1d" },
            { x: -428, w: 18, h: 10.8, d: 12, t: "MEENAKSHI TEXTILES & SILKS", s: "MADURAI SUNGUDI • FAMILY SHOP", bg: "#4c1d95" }
          ],
          followerHousesX: [-366, -394, -422],
          followerNorth: true
        },
        {
          name: "TIRUNELVELI • PALAYAMKOTTAI",
          archX: -740,
          streetName: "NELLAI PALAYAMKOTTAI RD",
          shops: [
            { x: -758, w: 17, h: 9.2, d: 11, t: "IRUTTUKADAI HALWA • NELLAI", s: "FAMOUS TIRUNELVELI WHEAT HALWA", bg: "#b45309" },
            { x: -788, w: 18, h: 10.0, d: 11, t: "NELLAI ROYAL HOTEL & LODGE", s: "AC ROOMS • HIGHWAY DINING", bg: "#065f46" },
            { x: -818, w: 16, h: 8.6, d: 10, t: "TAMIRAPARANI MEDICALS", s: "24x7 PHARMACY • CLINIC", bg: "#0369a1" }
          ],
          followerHousesX: [-760, -788, -816],
          followerNorth: true
        },
        {
          name: "NAGERCOIL • VADASERY TOWN",
          archX: -975,
          streetName: "NAGERCOIL VADASERY ST",
          shops: [
            { x: -992, w: 17, h: 9.2, d: 11, t: "NAGERCOIL CHIPS & BAKERY", s: "NENDRAN CHIPS • KUMARI SWEETS", bg: "#c2410c" },
            { x: -1022, w: 18, h: 9.8, d: 12, t: "KUMARI COASTAL MART", s: "TRAVEL ESSENTIALS • COLD DRINKS", bg: "#1d4ed8" },
            { x: -1052, w: 16, h: 8.8, d: 11, t: "VADASERY SETC EXPRESS BAY", s: "NAGERCOIL — KANYAKUMARI — CHENNAI", bg: "#047857" }
          ],
          followerHousesX: [-995, -1024, -1052],
          followerNorth: true
        }
      ];

      var followerIdx = 0;
      var houseRoofCols = [0x9a3412, 0x1e3a8a, 0x065f46, 0xb45309, 0x475569];
      var houseWallCols = [0xfef3c7, 0xf1f5f9, 0xffedd5, 0xe0f2fe, 0xfce7f3];

      for (var tsi = 0; tsi < townSpecs.length; tsi++) {
        var town = townSpecs[tsi];
        // Authentic Tamil Nadu NH-44 Galvanized Steel Truss Overhead City Welcome Gantry (1:1 aspect ratio, ZERO stretch!)
        var archGrp = new THREE.Group();
        archGrp.position.set(town.archX, 0, nhZ);
        var trussSteelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.68 });
        [-19.2, 19.2].forEach(function (az) {
          var plinth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1.8), creamWallMat);
          plinth.position.set(0, 0.6, az);
          var pFront = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 10.6, 8), trussSteelMat);
          pFront.position.set(0.45, 5.8, az);
          var pBack = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 10.6, 8), trussSteelMat);
          pBack.position.set(-0.45, 5.8, az);
          archGrp.add(plinth, pFront, pBack);
        });
        var chordTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 39.6), trussSteelMat);
        chordTop.position.set(0, 10.9, 0);
        var chordBot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 39.6), trussSteelMat);
        chordBot.position.set(0, 7.7, 0);
        // True 6:1 centered NHAI emerald-green city nameplate board (19.2m x 3.2m = exact 1536x256 ratio!)
        var aBeam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.35, 19.6), new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.42 }));
        aBeam.position.set(0, 9.3, 0);
        var aSignMat = new THREE.MeshBasicMaterial({ map: makeSignTexture("#065f46", "#facc15", town.name + " WELCOMES YOU", "NH-44 TAMIL NADU • SAFE JOURNEY", "#ffffff", true) });
        var aFaceE = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 3.2), aSignMat);
        aFaceE.position.set(0.32, 9.3, 0); aFaceE.rotation.y = Math.PI / 2;
        var aFaceW = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 3.2), aSignMat);
        aFaceW.position.set(-0.32, 9.3, 0); aFaceW.rotation.y = -Math.PI / 2;
        archGrp.add(chordTop, chordBot, aBeam, aFaceE, aFaceW);
        corridorGroup.add(archGrp);
        addCollider(town.archX - 0.85, town.archX + 0.85, nhZ - 20.1, nhZ - 18.3, 10.5);
        addCollider(town.archX - 0.85, town.archX + 0.85, nhZ + 18.3, nhZ + 20.1, 10.5);

        // Local Paved Service Street & Sidewalk Fronting Town Shops
        var minSX = town.shops[0].x;
        var maxSX = town.shops[0].x;
        for (var si = 0; si < town.shops.length; si++) {
          var sh = town.shops[si];
          if (sh.x < minSX) minSX = sh.x;
          if (sh.x > maxSX) maxSX = sh.x;
          var sGrp = new THREE.Group();
          var shZ = nhZ + 40;
          sGrp.position.set(sh.x, 0.14, shZ);
          var fMat = facadeMats[(tsi + si) % facadeMats.length];
          var bMesh = new THREE.Mesh(new THREE.BoxGeometry(sh.w, sh.h, sh.d), fMat);
          bMesh.position.y = sh.h * 0.5;
          // Parapet roof terrace & rooftop water tank (authentic Indian town skyline!)
          var parapet = new THREE.Mesh(new THREE.BoxGeometry(sh.w + 0.5, 0.9, sh.d + 0.5), creamWallMat);
          parapet.position.y = sh.h + 0.45;
          var tank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }));
          tank.position.set(sh.w * 0.25, sh.h + 1.6, 0);
          // Ground floor shop awning & glowing colorful Tamil/English shopfront board
          var awning = new THREE.Mesh(new THREE.BoxGeometry(sh.w * 0.96, 0.35, 2.2), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }));
          awning.position.set(0, 3.6, -sh.d * 0.5 - 0.95);
          var board = new THREE.Mesh(
            new THREE.BoxGeometry(sh.w * 0.94, 1.7, 0.26),
            new THREE.MeshBasicMaterial({ map: makeSignTexture(sh.bg, "#facc15", sh.t, sh.s, "#ffffff") })
          );
          board.rotation.y = Math.PI;
          board.position.set(0, 4.55, -sh.d * 0.5 - 0.3);
          sGrp.add(bMesh, parapet, tank, awning, board);
          corridorGroup.add(sGrp);
          addCollider(sh.x - sh.w * 0.50, sh.x + sh.w * 0.50, shZ - sh.d * 0.50, shZ + sh.d * 0.50, sh.h + 1.0);
        }
        var svcW = Math.abs(maxSX - minSX) + 46;
        var svcCx = (minSX + maxSX) * 0.5;
        var svcRoad = new THREE.Mesh(new THREE.BoxGeometry(svcW, 0.14, 18), asphaltLocalMat);
        svcRoad.position.set(svcCx, 0.08, nhZ + 27);
        corridorGroup.add(svcRoad);

        // Dedicated Named Follower Houses along Real-World Tamil Nadu Town Streets!
        var fhZ = town.followerNorth ? (nhZ - 42) : (nhZ + 44);
        var fhFacing = town.followerNorth ? 0 : Math.PI;
        if (town.followerNorth) {
          var nLane = new THREE.Mesh(new THREE.BoxGeometry(102, 0.14, 14), asphaltLocalMat);
          nLane.position.set(town.followerHousesX[1], 0.08, nhZ - 28);
          corridorGroup.add(nLane);
        }
        // Street Name Signpost for the Follower Street
        var stSignX = town.followerHousesX[0] + 13;
        var stSignZ = town.followerNorth ? (nhZ - 21) : (nhZ + 21);
        var stPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.6, 6), poleConcreteMat);
        stPost.position.set(stSignX, 1.8, stSignZ);
        var stBoard = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 1.15, 0.16),
          new THREE.MeshBasicMaterial({ map: makeSignTexture("#1d4ed8", "#ffffff", town.streetName, "FOLLOWER RESIDENTIAL STREET", "#fde047") })
        );
        stBoard.position.set(stSignX, 3.4, stSignZ);
        corridorGroup.add(stPost, stBoard);

        for (var fi = 0; fi < town.followerHousesX.length; fi++) {
          var fx = town.followerHousesX[fi];
          var handle = followerHandles.length > 0
            ? followerHandles[(followerIdx * 17 + 5) % followerHandles.length]
            : ("@sheru_follower_" + (followerIdx + 1));
          followerIdx++;
          var hGrp = new THREE.Group();
          hGrp.position.set(fx, 0.14, fhZ);
          hGrp.rotation.y = fhFacing;
          var hWallMat = new THREE.MeshStandardMaterial({ color: houseWallCols[followerIdx % houseWallCols.length], roughness: 0.72 });
          var hRoofMat = new THREE.MeshStandardMaterial({ color: houseRoofCols[followerIdx % houseRoofCols.length], roughness: 0.56 });
          // Compound gate pillars & courtyard wall
          var compFloor = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.22, 16.5), concreteMat);
          compFloor.position.set(0, 0.11, 0);
          var gL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.2, 0.85), hWallMat); gL.position.set(-4.2, 1.1, 7.8);
          var gR = gL.clone(); gR.position.x = 4.2;
          // Modern 2-Story Tamil Nadu Concrete Villa with Front Balcony & Carport Canopy
          var villa1 = new THREE.Mesh(new THREE.BoxGeometry(13.2, 4.2, 10.6), hWallMat);
          villa1.position.set(0, 2.2, -1.2);
          var villa2 = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.8, 8.8), hWallMat);
          villa2.position.set(0.8, 6.2, -1.6);
          var roofSlab = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.45, 9.8), hRoofMat);
          roofSlab.position.set(0.8, 8.3, -1.6);
          var balconyGlass = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.15, 0.18), canopyGlassMat);
          balconyGlass.position.set(0.6, 5.0, 3.4);
          var portico = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 3.8), hRoofMat);
          portico.position.set(-2.6, 3.8, 5.4);
          var pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.8, 6), creamWallMat);
          pCol.position.set(-5.4, 1.9, 6.8);
          // Warm glowing windows + Crisp Follower Nameplate Board on Villa Gate
          var winMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
          var w1 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), winMat); w1.position.set(2.4, 2.5, 4.16);
          var w2 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.8), winMat); w2.position.set(1.2, 6.2, 2.86);
          var namePlate = new THREE.Mesh(
            new THREE.PlaneGeometry(6.6, 1.35),
            new THREE.MeshBasicMaterial({ map: makeSignTexture("#0f172a", "#f59e0b", handle, town.streetName, "#fef08a"), side: THREE.DoubleSide })
          );
          namePlate.position.set(0, 4.45, 4.28);
          hGrp.add(compFloor, gL, gR, villa1, villa2, roofSlab, balconyGlass, portico, pCol, w1, w2, namePlate);
          corridorGroup.add(hGrp);
          addCollider(fx - 6.8, fx + 6.8, fhZ - 6.8, fhZ + 6.8, 8.8);
        }
      }

      // =========================================================================
      // 8. OVERHEAD TAMIL NADU EB ELECTRICITY POLES & POWER LINES ALONG HIGHWAY
      // =========================================================================
      var ebPoleXs = [];
      for (var ex = -1260; ex <= 1260; ex += 56) {
        if (Math.abs(ex) < 30 || Math.abs(ex + 161) < 22 || Math.abs(ex + 295) < 24) continue;
        if (Math.abs(ex - 605) < 55 || Math.abs(ex + 675) < 55) continue;
        ebPoleXs.push(ex);
      }
      if (ebPoleXs.length > 0) {
        var ebPostInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 9.2, 0.28), poleConcreteMat, ebPoleXs.length);
        var ebCrossInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.16, 2.6), poleConcreteMat, ebPoleXs.length);
        for (var ei = 0; ei < ebPoleXs.length; ei++) {
          var epx = ebPoleXs[ei];
          dummy.position.set(epx, 4.6, nhZ + 19.8);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          ebPostInst.setMatrixAt(ei, dummy.matrix);

          dummy.position.set(epx, 8.6, nhZ + 19.8);
          dummy.updateMatrix();
          ebCrossInst.setMatrixAt(ei, dummy.matrix);
        }
        ebPostInst.instanceMatrix.needsUpdate = true;
        ebCrossInst.instanceMatrix.needsUpdate = true;
        corridorGroup.add(ebPostInst, ebCrossInst);
        // Continuous overhead EB power lines linking poles
        for (var wl = -1; wl <= 1; wl += 2) {
          var cable = new THREE.Mesh(new THREE.BoxGeometry(2500, 0.04, 0.04), wireMat);
          cable.position.set(0, 8.65, nhZ + 19.8 + wl * 1.05);
          corridorGroup.add(cable);
        }
      }

      // =========================================================================
      // 9. EXPANDED ARALVAIMOZHI WINDMILL RIDGE + KANYAKUMARI LAND'S END TERMINUS
      //    Vivekananda Rock Memorial + Thiruvalluvar Statue + Lighthouse + Bus Stand
      // =========================================================================
      var wmMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.30, metalness: 0.22 });
      [-860, -910, -960, -1010, -1060].forEach(function (wx) {
        var tower = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 1.3, 36, 8), wmMat);
        tower.position.set(wx, 18, nhZ - 54);
        var hub = new THREE.Group();
        hub.position.set(wx, 35.8, nhZ - 52.6);
        for (var b = 0; b < 3; b++) {
          var bl = new THREE.Mesh(new THREE.BoxGeometry(0.72, 13.0, 0.22), wmMat);
          bl.position.y = 6.5;
          var piv = new THREE.Group();
          piv.rotation.z = (b * Math.PI * 2) / 3;
          piv.add(bl);
          hub.add(piv);
        }
        corridorGroup.add(tower, hub);
        windmillRotors.push(hub);
      });

      // Kanyakumari Coastal Terminus, Vivekananda Rock Memorial & Lighthouse (x = -1140..-1320)
      var kkCoast = new THREE.Group();
      kkCoast.position.set(-1210, 0.1, nhZ);
      // Shimmering Indian Ocean Bay & Rocky Cape Comorin Sea Wall
      var kkSea = new THREE.Mesh(new THREE.PlaneGeometry(280, 150), riverWaterMat);
      kkSea.rotation.x = -Math.PI / 2;
      kkSea.position.set(-20, 0.06, -98);
      var seaWall = new THREE.Mesh(new THREE.BoxGeometry(260, 1.6, 2.2), concreteMat);
      seaWall.position.set(-10, 0.8, -22.5);
      // Vivekananda Rock Memorial (Granite Island + Iconic Terracotta Dome Mandapam)
      var vRock = new THREE.Mesh(new THREE.DodecahedronGeometry(18, 1), darkConcreteMat);
      vRock.scale.set(1.5, 0.34, 1.15);
      vRock.position.set(-48, 2.2, -74);
      var vHall = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 13), terracottaMat);
      vHall.position.set(-48, 8.2, -74);
      var vDome = new THREE.Mesh(new THREE.SphereGeometry(5.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), terracottaMat);
      vDome.position.set(-48, 11.2, -74);
      var vSpire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.2, 6), goldKalasamMat);
      vSpire.position.set(-48, 16.5, -74);
      // Kanyakumari Red-and-White Striped Lighthouse Tower
      var lhTower = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 3.2, 24, 10), templeWallMat);
      lhTower.position.set(52, 12, -32);
      var lhLantern = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 3.2, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      lhLantern.position.set(52, 25.4, -32);
      var lhCap = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.4, 10), terracottaMat);
      lhCap.position.set(52, 28.2, -32);
      // Kanyakumari SETC Coastal Bus Terminus on South side
      var kkTerm = new THREE.Mesh(new THREE.BoxGeometry(46, 8.2, 16), creamWallMat);
      kkTerm.position.set(10, 4.1, 42);
      var kkTermRoof = new THREE.Mesh(new THREE.BoxGeometry(49, 1.2, 19), terracottaMat);
      kkTermRoof.position.set(10, 8.6, 42);
      var kkTermSign = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 2.4),
        new THREE.MeshBasicMaterial({ map: makeSignTexture("#b45309", "#fef08a", "கன்னியாகுமரி பேருந்து நிலையம் • KANYAKUMARI SETC", "CAPE COMORIN • SUNRISE POINT • 705 KM FROM CHENNAI", "#ffffff") })
      );
      kkTermSign.rotation.y = Math.PI;
      kkTermSign.position.set(10, 6.6, 33.8);
      kkCoast.add(kkSea, seaWall, vRock, vHall, vDome, vSpire, lhTower, lhLantern, lhCap, kkTerm, kkTermRoof, kkTermSign);
      corridorGroup.add(kkCoast);
      addCollider(-1224, -1176, nhZ + 33, nhZ + 51, 9.5);
      addCollider(-1162, -1154, nhZ - 36, nhZ - 28, 28);

      // =========================================================================
      // 10. PROPERLY ENGINEERED NH-44 ↔ SHERU ARANMANAI GRAND INTERCHANGE &
      //     4-LANE DIVIDED ROYAL CONNECTOR BOULEVARD (x = 0, z = nhZ → -96)
      // =========================================================================
      var aranGrp = new THREE.Group();
      aranGrp.name = "SheruAranmanaiHighwayInterchange";
      var whiteRoadMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      var yellowRoadMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      var lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
      var blvdAspTex = rKit ? rKit.getAsphaltTextures(3, 24, false) : null;
      var roadDarkMat = new THREE.MeshStandardMaterial({
        map: blvdAspTex ? blvdAspTex.map : null,
        bumpMap: blvdAspTex ? blvdAspTex.bumpMap : null,
        bumpScale: 0.04,
        color: 0xffffff,
        roughness: 0.86,
        metalness: 0.04
      });

      // Wide 4-lane divided Sheru Aranmanai Boulevard (24m asphalt + dual raised sidewalks) from NH-44 straight to Royal Aranmanai!
      var blvdStartZ = nhZ + 18;
      var blvdEndZ = -96;
      var blvdLen = blvdEndZ - blvdStartZ; // ~210m
      var blvdMidZ = (blvdStartZ + blvdEndZ) * 0.5;

      // Flared Highway Interchange Junction Apron smoothly merging NH-44 lanes into Sheru Aranmanai Road
      var flareDeck = new THREE.Mesh(new THREE.BoxGeometry(58, 0.21, 30), roadDarkMat);
      flareDeck.position.set(0, 0.105, nhZ + 22);
      var blvdDeck = new THREE.Mesh(new THREE.BoxGeometry(24, 0.20, blvdLen + 14), roadDarkMat);
      blvdDeck.position.set(0, 0.10, blvdMidZ);
      aranGrp.add(flareDeck, blvdDeck);

      // Raised Concrete Sidewalks & Black-Yellow Striped Curbs flanking BOTH sides of Sheru Aranmanai Boulevard
      for (var sws = -1; sws <= 1; sws += 2) {
        var swPad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.26, blvdLen - 18), concreteMat);
        swPad.position.set(sws * 14.0, 0.13, blvdMidZ + 8);
        var swCurb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, blvdLen - 18), curbStripeMat);
        swCurb.position.set(sws * 12.1, 0.17, blvdMidZ + 8);
        var yEdge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, blvdLen - 6), yellowRoadMat);
        yEdge.position.set(sws * 11.4, 0.21, blvdMidZ + 4);
        aranGrp.add(swPad, swCurb, yEdge);
      }

      // Central Landscaped Royal Median (starts cleanly at z = nhZ + 46 so buses make wide sweeping turns off NH-44!)
      var medStart = nhZ + 48;
      var medEnd = -114;
      var medLen = medEnd - medStart;
      var medMid = (medStart + medEnd) * 0.5;
      var medCurb = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, medLen), curbStripeMat);
      medCurb.position.set(0, 0.22, medMid);
      var medGrass = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.48, medLen - 1.2), canopyBrightMat);
      medGrass.position.set(0, 0.24, medMid);
      aranGrp.add(medCurb, medGrass);

      // Crisp Dashed White Lane Markings (2 lanes Southbound to Sheru Aranmanai + 2 lanes Northbound to NH-44)
      for (var lz = nhZ + 36; lz <= -108; lz += 14) {
        for (var ls = -1; ls <= 1; ls += 2) {
          var dash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 5.8), whiteRoadMat);
          dash.position.set(ls * 6.2, 0.215, lz);
          aranGrp.add(dash);
        }
      }
      // Painted Roadway Surface Arrow Markings on NH-44 & Connector ("SHERU ARANMANAI ▼")
      function makeRoadArrowTex(labelText) {
        var c = document.createElement("canvas");
        c.width = 512;
        c.height = 512;
        var ctx = c.getContext("2d");
        ctx.clearRect(0, 0, 512, 512);
        ctx.fillStyle = "rgba(248, 250, 252, 0.92)";
        // Bold directional highway arrow
        ctx.fillRect(220, 150, 72, 230);
        ctx.beginPath();
        ctx.moveTo(256, 36);
        ctx.lineTo(136, 178);
        ctx.lineTo(376, 178);
        ctx.closePath();
        ctx.fill();
        ctx.font = "900 44px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.fillText(labelText, 256, 444);
        var t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      }
      var aranRoadArrowMat = new THREE.MeshBasicMaterial({ map: makeRoadArrowTex("SHERU ARANMANAI"), transparent: true, depthWrite: false });
      [nhZ + 44, nhZ + 110, nhZ + 175].forEach(function (az) {
        var aPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 11.5), aranRoadArrowMat);
        aPlane.rotation.x = -Math.PI / 2;
        aPlane.rotation.z = Math.PI; // points South (+Z) straight toward Sheru Aranmanai!
        aPlane.position.set(6.2, 0.225, az);
        aranGrp.add(aPlane);
      });
      // Painted Left/Right Turn Arrow directly on NH-44 Expressway approaching x = 0!
      var nhExitMarkMat = new THREE.MeshBasicMaterial({ map: makeRoadArrowTex("ARANMANAI EXIT"), transparent: true, depthWrite: false });
      var markEast = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 11.0), nhExitMarkMat);
      markEast.rotation.x = -Math.PI / 2;
      markEast.rotation.z = Math.PI / 2; // facing westbound bus
      markEast.position.set(54, 0.235, nhZ - 9.2);
      var markWest = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 11.0), nhExitMarkMat);
      markWest.rotation.x = -Math.PI / 2;
      markWest.rotation.z = -Math.PI / 2; // facing eastbound bus
      markWest.position.set(-54, 0.235, nhZ + 9.2);
      aranGrp.add(markEast, markWest);

      // Dual Cobra-Head LED Streetlights along Sheru Aranmanai Boulevard median
      for (var blz = medStart + 14; blz <= medEnd - 12; blz += 30) {
        var bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 10.2, 6), poleConcreteMat);
        bPole.position.set(0, 5.1, blz);
        var bArm = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 0.18), poleConcreteMat);
        bArm.position.set(0, 10.2, blz);
        var bLed1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.45), lampGlowMat);
        bLed1.position.set(-2.3, 10.08, blz);
        var bLed2 = bLed1.clone();
        bLed2.position.x = 2.3;
        aranGrp.add(bPole, bArm, bLed1, bLed2);
      }

      // GRAND OVERHEAD NH-44 INTERCHANGE SIGN GANTRIES (Crisp 6:1 Aspect-Matched NHAI Truss Gantries!)
      function addSheruExitGantry(gx, topTxt, botTxt) {
        var gg = new THREE.Group();
        var trussMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.68 });
        [-19.8, 19.8].forEach(function (gz) {
          var gp = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.50, 10.8, 8), trussMat);
          gp.position.set(gx, 5.4, nhZ + gz);
          gg.add(gp);
        });
        var gTrussTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 40.4), trussMat);
        gTrussTop.position.set(gx, 10.8, nhZ);
        var gTrussBot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 40.4), trussMat);
        gTrussBot.position.set(gx, 7.6, nhZ);
        var gBoard = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.35, 19.6), new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.42 }));
        gBoard.position.set(gx, 9.2, nhZ);
        var gTex = makeSignTexture("#065f46", "#facc15", topTxt, botTxt, "#ffffff", true);
        var gMat = new THREE.MeshBasicMaterial({ map: gTex });
        var fE = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 3.2), gMat);
        fE.position.set(gx + 0.32, 9.2, nhZ); fE.rotation.y = Math.PI / 2;
        var fW = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 3.2), gMat);
        fW.position.set(gx - 0.32, 9.2, nhZ); fW.rotation.y = -Math.PI / 2;
        gg.add(gTrussTop, gTrussBot, gBoard, fE, fW);
        aranGrp.add(gg);
        addCollider(gx - 0.55, gx + 0.55, nhZ - 20.35, nhZ - 19.25, 10.6);
        addCollider(gx - 0.55, gx + 0.55, nhZ + 19.25, nhZ + 20.35, 10.6);
      }
      addSheruExitGantry(72, "◀ SHERU ARANMANAI ROAD (70M)", "NH-44 ▲ MADURAI • TIRUNELVELI • KANYAKUMARI");
      addSheruExitGantry(-72, "SHERU ARANMANAI ROAD (70M) ▶", "NH-44 ▲ TRICHY • VILLUPURAM • CHENNAI");

      // MONUMENTAL ROYAL SHERU ARANMANAI ENTRANCE PORTAL ARCH spanning the Connector Boulevard (z = nhZ + 40)
      var royalArch = new THREE.Group();
      royalArch.position.set(0, 0, nhZ + 40);
      for (var rs = -1; rs <= 1; rs += 2) {
        var rPillar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 10.8, 2.2), creamWallMat);
        rPillar.position.set(rs * 13.8, 5.4, 0);
        var rCap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 2.8), goldKalasamMat);
        rCap.position.set(rs * 13.8, 11.1, 0);
        var rKal = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 8), goldKalasamMat);
        rKal.position.set(rs * 13.8, 12.7, 0);
        royalArch.add(rPillar, rCap, rKal);
        addCollider(rs * 13.8 - 1.12, rs * 13.8 + 1.12, nhZ + 38.88, nhZ + 41.12, 12);
      }
      var rBeam = new THREE.Mesh(new THREE.BoxGeometry(29.8, 3.2, 1.8), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.45 }));
      rBeam.position.set(0, 10.2, 0);
      var rSignTexN = makeSignTexture("#7c2d12", "#facc15", "SHERU ARANMANAI ROAD • செரு அரண்மனை", "ROYAL PALACE • FOLLOWER CITY • 210M ▼", "#ffffff", true);
      var rSignTexS = makeSignTexture("#065f46", "#facc15", "NH-44 TAMIL NADU NATIONAL HIGHWAY ▲", "◀ KANYAKUMARI • MADURAI   |   TRICHY • CHENNAI ▶", "#ffffff", true);
      var rFaceN = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 3.0), new THREE.MeshBasicMaterial({ map: rSignTexN }));
      rFaceN.position.set(0, 10.2, -0.94); rFaceN.rotation.y = Math.PI;
      var rFaceS = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 3.0), new THREE.MeshBasicMaterial({ map: rSignTexS }));
      rFaceS.position.set(0, 10.2, 0.94);
      royalArch.add(rBeam, rFaceN, rFaceS);
      aranGrp.add(royalArch);

      // Roadside Directional Signboard midway along Sheru Aranmanai Boulevard
      var midSignPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.6, 6), poleConcreteMat);
      midSignPost.position.set(14.5, 2.3, nhZ + 122);
      var midSignBoard = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 1.8, 0.22),
        new THREE.MeshBasicMaterial({ map: makeSignTexture("#7c2d12", "#facc15", "SHERU ARANMANAI PALACE 120M ▼", "WELCOME TO SHERU CITY • 6,753+ FOLLOWER HOMES", "#ffffff") })
      );
      midSignBoard.position.set(14.5, 4.4, nhZ + 122);
      midSignBoard.rotation.y = Math.PI;
      aranGrp.add(midSignPost, midSignBoard);

      corridorGroup.add(aranGrp);

      // =========================================================================
      // 11. REAL-WORLD TAMIL NADU STREET NAME SIGNBOARDS INSIDE SHERU CITY
      // =========================================================================
      var cityStreetSigns = [
        { x: 96, z: 96, name: "ANNA SALAI • MOUNT RD", sub: "SHERU CITY CENTRAL" },
        { x: -96, z: 96, name: "T. NAGAR MAIN AVENUE", sub: "FOLLOWER HOMES WEST" },
        { x: 96, z: -96, name: "KOYAMBEDU 100 FT RD", sub: "TO NH-44 EXPRESSWAY ▲" },
        { x: -96, z: -96, name: "MADURAI TEMPLE RD", sub: "TRANSIT HUB & STATION" },
        { x: 180, z: 180, name: "VELACHERY FOLLOWER ST", sub: "RESIDENTIAL BLOCK E" },
        { x: -180, z: 180, name: "TRICHY CANTONMENT RD", sub: "RESIDENTIAL BLOCK W" },
        { x: 180, z: -180, name: "CHENGALPATTU BYPASS", sub: "TO CHENNAI GATEWAY" },
        { x: -180, z: -180, name: "KANYAKUMARI COAST AVE", sub: "TO NH-44 WEST" }
      ];
      for (var csi = 0; csi < cityStreetSigns.length; csi++) {
        var csig = cityStreetSigns[csi];
        var sp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.0, 6), poleConcreteMat);
        sp.position.set(csig.x + 10.2, 2.0, csig.z + 10.2);
        var sb = new THREE.Mesh(
          new THREE.BoxGeometry(5.8, 1.3, 0.18),
          new THREE.MeshBasicMaterial({ map: makeSignTexture("#065f46", "#ffffff", csig.name, csig.sub, "#fde047") })
        );
        sb.position.set(csig.x + 10.2, 3.8, csig.z + 10.2);
        corridorGroup.add(sp, sb);
      }

      highwayGroup.add(corridorGroup);
      return corridorGroup;
    }

    function detectCorridorPlaceName(x, z, nhZ) {
      if (Math.abs(x) < 22 && z > nhZ + 22 && z < -92) {
        return "Sheru Aranmanai Expressway Road";
      }
      if (Math.abs(z - nhZ) > 76 || Math.abs(x) > 1380) return null;
      if (x >= 1135) return "Chennai CMBT Bus Terminus";
      if (x >= 875) return "Chennai Metro · Anna Nagar";
      if (x >= 660) return "Vandalur Forest Reserve";
      if (x >= 550) return "Palar River Bridge";
      if (x >= 340) return "Villupuram · Pachamalai Forest";
      if (x >= 55) return "Trichy Srirangam · NH-44";
      if (x >= -60) return "Sheru City NH-44 Interchange";
      if (x >= -265) return "Madurai Meenakshi Precinct";
      if (x >= -335) return "NHAI Sheru FASTag Toll";
      if (x >= -465) return "Madurai KK Nagar Street";
      if (x >= -625) return "Western Ghats Forest";
      if (x >= -730) return "Tamiraparani River Bridge";
      if (x >= -845) return "Tirunelveli · Nellai Town";
      if (x >= -965) return "Aralvaimozhi Windmill Valley";
      if (x >= -1095) return "Nagercoil Vadasery Street";
      return "Kanyakumari · Land's End";
    }

    return {
      buildCorridor: buildCorridor,
      detectCorridorPlaceName: detectCorridorPlaceName
    };
  }

  global.createSheruTamilNaduCorridor = createSheruTamilNaduCorridor;
})(typeof window !== "undefined" ? window : globalThis);
