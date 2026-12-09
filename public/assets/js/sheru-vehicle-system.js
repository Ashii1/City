(function (global) {
  "use strict";

  // =========================================================================
  // SHERU CITY — CURRENT TAMIL NADU 3D VEHICLE FLEET (2024–2026 EDITION)
  // Ultra-Optimized Shared-Geometry PBR Fleet (0 MB heavy downloads, 60 FPS!)
  //   - Current Tamil Nadu SETC Ultra Deluxe / AC Sleeper Bus (White/Blue/Gold)
  //   - Current Tamil Nadu TNSTC Town / Express Bus (Pink-White & Blue-Yellow)
  //   - Modern Indian Cars (Sports Sedan, SUV, White TN Taxi) with TN HSRP Plates
  //   - Modern Tamil Nadu Sports Motorcycle (Yamaha R15 / Pulsar NS style)
  //   - Modern Geared Bicycle (Firefox / Hero MTB)
  //   - Iconic Tamil Nadu Yellow-Black Bajaj RE Auto-Rickshaw
  //   - Indian NH-44 10-Wheeler Highway Lorry (Ashok Leyland / HORN OK PLEASE)
  // =========================================================================

  function createSheruVehicleSystem(THREE) {
    var texCache = new Map();
    var geoCache = {};
    var matCache = {};

    function getGeo(key, factory) {
      if (!geoCache[key]) geoCache[key] = factory();
      return geoCache[key];
    }

    function getMat(key, factory) {
      if (!matCache[key]) matCache[key] = factory();
      return matCache[key];
    }

    function getSharedMaterials() {
      return {
        tire: getMat("tire", function () { return new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.90, metalness: 0.05 }); }),
        rim: getMat("rim", function () { return new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.24, metalness: 0.85 }); }),
        rimDark: getMat("rimDark", function () { return new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 }); }),
        chrome: getMat("chrome", function () { return new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.92 }); }),
        darkTrim: getMat("darkTrim", function () { return new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65, metalness: 0.18 }); }),
        glass: getMat("glass", function () { return new THREE.MeshPhysicalMaterial({ color: 0xb9e7f7, roughness: 0.08, metalness: 0.025, clearcoat: 1, clearcoatRoughness: 0.045, transmission: 0.24, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.15 }); }),
        glassBlue: getMat("glassBlue", function () { return new THREE.MeshPhysicalMaterial({ color: 0x9fd8ef, roughness: 0.10, metalness: 0.025, clearcoat: 1, transmission: 0.20, transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide }); }),
        headlight: getMat("headlight", function () { return new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef9c3, emissiveIntensity: 1.65, roughness: 0.1 }); }),
        drl: getMat("drl", function () { return new THREE.MeshBasicMaterial({ color: 0xf0f9ff }); }),
        taillight: getMat("taillight", function () { return new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5, roughness: 0.18 }); }),
        amberLight: getMat("amberLight", function () { return new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.35, roughness: 0.2 }); }),
        whiteBody: getMat("whiteBody", function () { return new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.18 }); }),
        setcBlue: getMat("setcBlue", function () { return new THREE.MeshStandardMaterial({ color: 0x0b3d91, roughness: 0.28, metalness: 0.25 }); }),
        setcCyan: getMat("setcCyan", function () { return new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.30, metalness: 0.22 }); }),
        setcGold: getMat("setcGold", function () { return new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.35 }); }),
        tnPink: getMat("tnPink", function () { return new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.34, metalness: 0.16 }); }),
        autoYellow: getMat("autoYellow", function () { return new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.16 }); }),
        autoRoof: getMat("autoRoof", function () { return new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.84, metalness: 0.04 }); }),
        seatMat: getMat("seatMat", function () { return new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.82, metalness: 0.05 }); }),
        redCaliper: getMat("redCaliper", function () { return new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.45 }); })
      };
    }

    function paintMat(hexColor, metal) {
      var key = "paint_" + String(hexColor) + "_" + (metal ? "1" : "0");
      return getMat(key, function () {
        return new THREE.MeshStandardMaterial({
          color: hexColor,
          roughness: metal ? 0.22 : 0.32,
          metalness: metal ? 0.58 : 0.28
        });
      });
    }

    // -------------------------------------------------------------------------
    // CRISP CANVAS LIVERY & NUMBER PLATE TEXTURES (CACHED ONCE PER TYPE!)
    // -------------------------------------------------------------------------
    function makePlateTex(plateText, isCommercialYellow) {
      var key = "plate|" + plateText + "|" + (isCommercialYellow ? "Y" : "W");
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      var ctx = c.getContext("2d");
      ctx.fillStyle = isCommercialYellow ? "#facc15" : "#f8fafc";
      ctx.fillRect(0, 0, 256, 64);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 5;
      ctx.strokeRect(4, 4, 248, 56);
      // Blue IND HSRP band on left
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(7, 7, 26, 50);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("IND", 20, 48);
      ctx.fillStyle = "#090d16";
      ctx.font = "900 28px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(plateText, 144, 34);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeLedBoardTex(routeText, accentColor) {
      var key = "led|" + routeText + "|" + (accentColor || "");
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 84;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#070b14";
      ctx.fillRect(0, 0, 512, 84);
      ctx.strokeStyle = accentColor || "#f59e0b";
      ctx.lineWidth = 4;
      ctx.strokeRect(3, 3, 506, 78);
      ctx.fillStyle = accentColor || "#fbbf24";
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(routeText, 256, 44);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeSetcSideLiveryTex() {
      var key = "setc_side_2026_hd";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 384;
      var ctx = c.getContext("2d");

      // Gloss pearl-white coach upper shell with subtle metallic sheen gradient
      var bodyGrad = ctx.createLinearGradient(0, 0, 0, 384);
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(0.45, "#f1f5f9");
      bodyGrad.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(0, 0, 1024, 384);

      // Flush-mounted dark panoramic tinted glass band
      ctx.fillStyle = "#07111f";
      ctx.fillRect(22, 24, 980, 134);

      // Subtle passenger headrest & blue curtain silhouettes inside cabin windows for depth!
      for (var sx = 46; sx < 970; sx += 56) {
        ctx.fillStyle = "rgba(30, 58, 138, 0.42)";
        ctx.fillRect(sx, 86, 26, 56);
        ctx.fillStyle = "rgba(226, 232, 240, 0.20)";
        ctx.fillRect(sx + 4, 88, 18, 14);
      }

      // Glossy sky-reflection streak across tinted panoramic glass
      var wg = ctx.createLinearGradient(0, 24, 0, 158);
      wg.addColorStop(0, "rgba(186, 230, 253, 0.34)");
      wg.addColorStop(0.32, "rgba(56, 189, 248, 0.10)");
      wg.addColorStop(0.52, "rgba(2, 6, 23, 0.08)");
      wg.addColorStop(1, "rgba(2, 6, 23, 0.52)");
      ctx.fillStyle = wg;
      ctx.fillRect(22, 24, 980, 134);

      // Sleek dark glass mullions + rubber gasket border
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 24, 980, 134);
      ctx.fillStyle = "#020617";
      for (var wx = 134; wx < 980; wx += 108) {
        ctx.fillRect(wx, 24, 7, 134);
      }
      // Subtle horizontal upper sleeper ventilation rail
      ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
      ctx.fillRect(22, 64, 980, 3);

      // Crisp metallic gold beltline trim
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, 161, 1024, 7);

      // Authentic 2024-2026 Tamil Nadu SETC Sweeping Royal Blue + Cyan + Saffron Wave
      ctx.fillStyle = "#0b3d91";
      ctx.beginPath();
      ctx.moveTo(0, 224);
      ctx.bezierCurveTo(280, 174, 620, 258, 1024, 198);
      ctx.lineTo(1024, 384);
      ctx.lineTo(0, 384);
      ctx.closePath();
      ctx.fill();

      // Dynamic Sky-Cyan secondary wave ribbon
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.moveTo(0, 246);
      ctx.bezierCurveTo(320, 194, 650, 276, 1024, 218);
      ctx.lineTo(1024, 248);
      ctx.bezierCurveTo(650, 304, 320, 226, 0, 274);
      ctx.closePath();
      ctx.fill();

      // Golden-Saffron accent swoosh
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(0, 276);
      ctx.bezierCurveTo(320, 228, 660, 306, 1024, 252);
      ctx.lineTo(1024, 266);
      ctx.bezierCurveTo(660, 320, 320, 244, 0, 290);
      ctx.closePath();
      ctx.fill();

      // Official Tamil Nadu Gopuram Crest Emblem
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(92, 286, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#0b3d91";
      ctx.beginPath();
      ctx.moveTo(92, 254);
      ctx.lineTo(114, 308);
      ctx.lineTo(70, 308);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(74, 308, 36, 7);

      // Authentic Official Tamil Nadu SETC Branding
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0b3d91";
      ctx.font = "900 22px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு விரைவுப் போக்குவரத்துக் கழகம்", 540, 194);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 44px Inter, system-ui, sans-serif";
      ctx.fillText("S.E.T.C. TAMIL NADU", 540, 282);

      ctx.fillStyle = "#fde047";
      ctx.font = "800 21px Inter, system-ui, sans-serif";
      ctx.fillText("ULTRA DELUXE  •  AC SLEEPER / SEATER  •  BS6", 540, 326);

      // Under-floor luggage locker doors + chrome latches + amber side marker strip
      ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
      ctx.lineWidth = 3;
      for (var lx = 264; lx <= 750; lx += 162) {
        ctx.strokeRect(lx, 314, 150, 58);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(lx + 62, 342, 26, 7);
      }
      // Red/white reflective safety tape along lower skirt
      for (var rx = 18; rx < 1006; rx += 36) {
        ctx.fillStyle = (Math.floor(rx / 36) % 2 === 0) ? "#ef4444" : "#f8fafc";
        ctx.fillRect(rx, 374, 28, 7);
      }

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeTnstcSideLiveryTex(isPinkTown) {
      var key = isPinkTown ? "tnstc_pink_2026_hd" : "tnstc_blue_2026_hd";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 384;
      var ctx = c.getContext("2d");

      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 1024, 384);

      // Authentic TNSTC Sliding Bus Windows with interior seats & vertical chrome safety bars
      ctx.fillStyle = "#0b1526";
      ctx.fillRect(30, 30, 964, 134);
      for (var sx = 54; sx < 970; sx += 52) {
        ctx.fillStyle = isPinkTown ? "rgba(157, 23, 77, 0.32)" : "rgba(30, 64, 175, 0.35)";
        ctx.fillRect(sx, 96, 24, 58);
      }
      var twg = ctx.createLinearGradient(0, 30, 0, 164);
      twg.addColorStop(0, "rgba(186, 230, 253, 0.28)");
      twg.addColorStop(1, "rgba(2, 6, 23, 0.45)");
      ctx.fillStyle = twg;
      ctx.fillRect(30, 30, 964, 134);

      ctx.fillStyle = "#cbd5e1";
      for (var wx = 124; wx < 984; wx += 96) {
        ctx.fillRect(wx, 30, 6, 134);
      }
      // Horizontal twin aluminum window guard rails (iconic TNSTC town bus feature!)
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.fillRect(30, 114, 964, 4);
      ctx.fillRect(30, 136, 964, 4);

      // Lower body authentic livery
      ctx.fillStyle = isPinkTown ? "#db2777" : "#1d4ed8";
      ctx.fillRect(0, 176, 1024, 208);
      ctx.fillStyle = isPinkTown ? "#fbcfe8" : "#facc15";
      ctx.fillRect(0, 176, 1024, 16);
      ctx.fillStyle = isPinkTown ? "#9d174d" : "#1e3a8a";
      ctx.fillRect(0, 334, 1024, 50);

      // Gopuram Emblem on left
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(88, 266, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isPinkTown ? "#db2777" : "#1d4ed8";
      ctx.beginPath();
      ctx.moveTo(88, 240);
      ctx.lineTo(108, 286);
      ctx.lineTo(68, 286);
      ctx.closePath();
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 42px Inter, system-ui, sans-serif";
      ctx.fillText(isPinkTown ? "TNSTC • விடியல் பயணம்" : "TNSTC • TAMIL NADU", 535, 244);
      ctx.fillStyle = isPinkTown ? "#fef08a" : "#fde047";
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText(isPinkTown ? "தமிழ்நாடு அரசு போக்குவரத்துக் கழகம் • மகளிர் கட்டணமில்லா பயணம்" : "தமிழ்நாடு அரசு போக்குவரத்துக் கழகம் • BS6 EXPRESS", 535, 298);

      // Reflective safety tape along skirt
      for (var rx = 18; rx < 1006; rx += 36) {
        ctx.fillStyle = (Math.floor(rx / 36) % 2 === 0) ? "#ef4444" : "#f8fafc";
        ctx.fillRect(rx, 372, 26, 7);
      }

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeBusRearTex(variant) {
      var key = "bus_rear_" + variant;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");

      var isSetc = variant === "setc";
      var isPink = variant === "pink";
      var mainBg = isSetc ? "#0b3d91" : (isPink ? "#db2777" : "#1d4ed8");
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 512, 220);
      ctx.fillStyle = mainBg;
      ctx.fillRect(0, 215, 512, 297);

      // Accent wave / band
      ctx.fillStyle = isSetc ? "#f59e0b" : (isPink ? "#fbcfe8" : "#facc15");
      ctx.fillRect(0, 206, 512, 16);

      // Rear emergency glass
      ctx.fillStyle = "#081426";
      ctx.fillRect(42, 42, 428, 138);
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 6;
      ctx.strokeRect(42, 42, 428, 138);

      // Official Tamil Nadu text on rear
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 38px Inter, system-ui, sans-serif";
      ctx.fillText(isSetc ? "S.E.T.C. TAMIL NADU" : (isPink ? "TNSTC • விடியல் பயணம்" : "TNSTC TAMIL NADU"), 256, 272);
      ctx.fillStyle = "#fde047";
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText(isSetc ? "ULTRA DELUXE • BS6 • AIR SUSPENSION" : "தமிழ்நாடு அரசு போக்குவரத்துக் கழகம்", 256, 316);

      // Speed limit 80 circle + engine bay vent louvres
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(92, 392, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 28px Inter, sans-serif";
      ctx.fillText("80", 92, 394);

      ctx.fillStyle = "rgba(2, 6, 23, 0.55)";
      for (var ly = 362; ly <= 416; ly += 13) {
        ctx.fillRect(156, ly, 200, 6);
      }

      // Red & white chevron highway safety strip at bottom bumper
      for (var cx = 16; cx < 496; cx += 40) {
        ctx.fillStyle = (Math.floor(cx / 40) % 2 === 0) ? "#ef4444" : "#ffffff";
        ctx.fillRect(cx, 466, 30, 16);
      }

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeLorryRearTex() {
      var key = "lorry_rear_tn";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#b45309";
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 14;
      ctx.strokeRect(14, 14, 484, 484);

      ctx.fillStyle = "#166534";
      ctx.fillRect(30, 36, 452, 86);
      ctx.fillStyle = "#fef08a";
      ctx.font = "900 36px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ALL INDIA PERMIT", 256, 80);

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(30, 144, 452, 118);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 54px Inter, sans-serif";
      ctx.fillText("HORN OK PLEASE", 256, 204);

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(30, 286, 452, 74);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "800 28px Inter, sans-serif";
      ctx.fillText("USE DIPPER AT NIGHT • KEEP DISTANCE", 256, 324);

      ctx.fillStyle = "#facc15";
      ctx.fillRect(116, 392, 280, 74);
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 6;
      ctx.strokeRect(116, 392, 280, 74);
      ctx.fillStyle = "#090d16";
      ctx.font = "900 36px Inter, sans-serif";
      ctx.fillText("TN 28 AL 4590", 256, 430);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeLorrySideTex(bodyHex) {
      var key = "lorry_side_" + String(bodyHex);
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = bodyHex || "#9a3412";
      ctx.fillRect(0, 0, 512, 256);
      // Corrugated cargo ribs
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      for (var x = 16; x < 512; x += 32) {
        ctx.fillRect(x, 12, 8, 232);
      }
      // Colorful Indian highway chevron stripe
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 178, 512, 24);
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(0, 202, 512, 16);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 34px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ALL INDIA GOODS CARRIER", 256, 108);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    // Shared realistic alloy wheel builder (cylinder tire + recessed rim + hubcap)
    function makeWheel(radius, width, isHeavy) {
      var M = getSharedMaterials();
      var g = new THREE.Group();
      var tGeo = getGeo("tire_" + radius + "_" + width, function () {
        var geo = new THREE.CylinderGeometry(radius, radius, width, 16);
        geo.rotateZ(Math.PI / 2);
        return geo;
      });
      var rGeo = getGeo("rim_" + radius + "_" + width, function () {
        var geo = new THREE.CylinderGeometry(radius * 0.60, radius * 0.60, width + 0.03, 12);
        geo.rotateZ(Math.PI / 2);
        return geo;
      });
      var hubGeo = getGeo("hub_" + radius + "_" + width, function () {
        var geo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width + 0.06, 8);
        geo.rotateZ(Math.PI / 2);
        return geo;
      });
      g.add(
        new THREE.Mesh(tGeo, M.tire),
        new THREE.Mesh(rGeo, isHeavy ? M.rimDark : M.rim),
        new THREE.Mesh(hubGeo, M.chrome)
      );
      return g;
    }

    // =========================================================================
    // 1. CURRENT 2024–2026 TAMIL NADU SETC ULTRA DELUXE / VOLVO-STYLE AC COACH
    // =========================================================================
    function buildRealSetcBus(routeText, plateText) {
      var M = getSharedMaterials();
      var root = new THREE.Group();
      var wheels = [];

      var busW = 2.66;
      var busH = 3.16;
      var busL = 11.6;
      var baseY = 0.62;

      var sideTex = makeSetcSideLiveryTex();
      var sideMat = getMat("setc_side_mat_hd", function () {
        return new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.24, metalness: 0.20 });
      });
      var rearMat = getMat("setc_rear_mat_hd", function () {
        return new THREE.MeshStandardMaterial({ map: makeBusRearTex("setc"), roughness: 0.28, metalness: 0.16 });
      });

      // Main Sculpted Coach Shell (slightly inset at top via rounded roof cove rails)
      var coachBody = new THREE.Mesh(
        getGeo("setc_body_v2", function () { return new THREE.BoxGeometry(busW, busH, busL); }),
        [sideMat, sideMat, M.whiteBody, M.darkTrim, M.whiteBody, rearMat]
      );
      coachBody.position.set(0, baseY + busH * 0.5, 0);
      root.add(coachBody);

      // Rounded Aerodynamic Roof Edge Coves (eliminates boxy sharp corners!)
      var roofRailGeo = getGeo("setc_roof_rail", function () {
        var g = new THREE.CylinderGeometry(0.18, 0.18, busL - 0.3, 8);
        g.rotateX(Math.PI / 2);
        return g;
      });
      var roofTopCap = new THREE.Mesh(
        getGeo("setc_roof_cap", function () { return new THREE.BoxGeometry(busW - 0.34, 0.18, busL - 0.45); }),
        M.whiteBody
      );
      roofTopCap.position.set(0, baseY + busH + 0.08, -0.05);
      root.add(roofTopCap);
      for (var rs = -1; rs <= 1; rs += 2) {
        var rail = new THREE.Mesh(roofRailGeo, M.whiteBody);
        rail.position.set(rs * (busW * 0.5 - 0.17), baseY + busH - 0.01, -0.05);
        root.add(rail);
      }

      // Sculpted Aerodynamic Rounded Front Fiberglass Nose & Lower Bumper
      var frontNoseLower = new THREE.Mesh(
        getGeo("setc_fnose_low", function () { return new THREE.BoxGeometry(busW - 0.06, 0.96, 0.36); }),
        M.setcBlue
      );
      frontNoseLower.position.set(0, baseY + 0.48, busL * 0.5 + 0.12);
      var frontBumperLip = new THREE.Mesh(
        getGeo("setc_fbumper_lip", function () { return new THREE.BoxGeometry(busW + 0.08, 0.36, 0.28); }),
        M.darkTrim
      );
      frontBumperLip.position.set(0, baseY + 0.16, busL * 0.5 + 0.24);
      var frontGoldV = new THREE.Mesh(
        getGeo("setc_fgold_v", function () { return new THREE.BoxGeometry(busW - 0.24, 0.11, 0.08); }),
        M.setcGold
      );
      frontGoldV.position.set(0, baseY + 0.98, busL * 0.5 + 0.28);
      root.add(frontNoseLower, frontBumperLip, frontGoldV);

      // Recessed Dark Radiator Grille with 3 Chrome Horizontal Louvres + Ashok Leyland / TN Crest
      var grilleBg = new THREE.Mesh(
        getGeo("setc_grille_bg", function () { return new THREE.BoxGeometry(1.56, 0.48, 0.06); }),
        M.darkTrim
      );
      grilleBg.position.set(0, baseY + 0.62, busL * 0.5 + 0.29);
      root.add(grilleBg);
      var slatGeo = getGeo("setc_grille_slat", function () { return new THREE.BoxGeometry(1.48, 0.045, 0.05); });
      for (var gi = -1; gi <= 1; gi++) {
        var slat = new THREE.Mesh(slatGeo, M.chrome);
        slat.position.set(0, baseY + 0.62 + gi * 0.13, busL * 0.5 + 0.32);
        root.add(slat);
      }
      var frontCrest = new THREE.Mesh(
        getGeo("setc_crest", function () {
          var g = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12);
          g.rotateX(Math.PI / 2);
          return g;
        }),
        M.setcGold
      );
      frontCrest.position.set(0, baseY + 0.98, busL * 0.5 + 0.31);
      root.add(frontCrest);

      // Raked/Slanted Panoramic Wrap-Around Front Windshield + Black A-Pillars + Twin Wipers
      var fGlass = new THREE.Mesh(
        getGeo("setc_fglass_v2", function () { return new THREE.BoxGeometry(busW - 0.16, 1.54, 0.09); }),
        M.glass
      );
      fGlass.position.set(0, baseY + 1.82, busL * 0.5 + 0.14);
      fGlass.rotation.x = -0.11;

      // Twin Black Rubber Wiper Blades across Lower Windshield
      var wiperGeo = getGeo("setc_wiper", function () { return new THREE.BoxGeometry(0.74, 0.045, 0.04); });
      var wL = new THREE.Mesh(wiperGeo, M.darkTrim);
      wL.position.set(-0.54, baseY + 1.24, busL * 0.5 + 0.26);
      wL.rotation.z = 0.12;
      var wR = new THREE.Mesh(wiperGeo, M.darkTrim);
      wR.position.set(0.54, baseY + 1.24, busL * 0.5 + 0.26);
      wR.rotation.z = -0.12;
      root.add(fGlass, wL, wR);

      // Swept Front Roof Brow Fairing + Glowing Amber Digital LED Destination Display
      var crown = new THREE.Mesh(
        getGeo("setc_crown_v2", function () { return new THREE.BoxGeometry(busW - 0.06, 0.56, 0.32); }),
        M.setcBlue
      );
      crown.position.set(0, baseY + 2.86, busL * 0.5 + 0.02);
      crown.rotation.x = -0.18;
      var ledMat = new THREE.MeshBasicMaterial({ map: makeLedBoardTex(routeText || "CHENNAI ↔ NAGERCOIL", "#fbbf24") });
      var fLed = new THREE.Mesh(
        getGeo("setc_led_v2", function () { return new THREE.PlaneGeometry(2.14, 0.36); }),
        ledMat
      );
      fLed.position.set(0, baseY + 2.84, busL * 0.5 + 0.19);
      fLed.rotation.x = -0.18;
      root.add(crown, fLed);

      // Streamlined Konvekta / Sutrak Rooftop AC Chiller Pod + Condenser Fans + Roof Hatches
      var acPod = new THREE.Mesh(
        getGeo("setc_acpod_v2", function () { return new THREE.BoxGeometry(1.86, 0.34, 4.1); }),
        M.whiteBody
      );
      acPod.position.set(0, baseY + busH + 0.32, 0.3);
      var acNose = new THREE.Mesh(
        getGeo("setc_acnose", function () { return new THREE.BoxGeometry(1.74, 0.24, 0.72); }),
        M.setcCyan
      );
      acNose.position.set(0, baseY + busH + 0.26, 2.52);
      acNose.rotation.x = 0.28;
      var acSideStripe = new THREE.Mesh(
        getGeo("setc_acstripe", function () { return new THREE.BoxGeometry(1.90, 0.10, 3.6); }),
        M.setcBlue
      );
      acSideStripe.position.set(0, baseY + busH + 0.30, 0.3);
      root.add(acPod, acNose, acSideStripe);

      // Pneumatic Passenger Entry Door on Left Front (-X) with Tinted Glass Panels
      var pDoorFrame = new THREE.Mesh(
        getGeo("setc_door_frame", function () { return new THREE.BoxGeometry(0.06, 2.25, 1.15); }),
        M.darkTrim
      );
      pDoorFrame.position.set(-busW * 0.5 - 0.01, baseY + 1.24, 4.65);
      var pDoorGlass = new THREE.Mesh(
        getGeo("setc_door_glass", function () { return new THREE.BoxGeometry(0.08, 1.72, 0.92); }),
        M.glassBlue
      );
      pDoorGlass.position.set(-busW * 0.5 - 0.02, baseY + 1.38, 4.65);
      root.add(pDoorFrame, pDoorGlass);

      // Twin Projector Headlamps + Sharp White LED DRL Eyebrows + Lower Fog Lamps + Long-Stalk Wing Mirrors + Vertical Rear LED Tail Columns
      var hlGeo = getGeo("setc_hl_pod", function () { return new THREE.BoxGeometry(0.46, 0.22, 0.12); });
      var drlGeo = getGeo("setc_drl_bar", function () { return new THREE.BoxGeometry(0.50, 0.055, 0.13); });
      var fogGeo = getGeo("setc_fog", function () { return new THREE.BoxGeometry(0.24, 0.14, 0.10); });
      var tlGeo = getGeo("setc_tl_col", function () { return new THREE.BoxGeometry(0.18, 0.88, 0.10); });
      var mirArmGeo = getGeo("setc_mir_arm", function () { return new THREE.BoxGeometry(0.42, 0.055, 0.06); });
      var mirHeadGeo = getGeo("setc_mir_head", function () { return new THREE.BoxGeometry(0.16, 0.48, 0.20); });
      var markerGeo = getGeo("setc_marker", function () { return new THREE.BoxGeometry(0.16, 0.09, 0.09); });

      for (var s = -1; s <= 1; s += 2) {
        var hl = new THREE.Mesh(hlGeo, M.headlight);
        hl.position.set(s * 0.96, baseY + 0.62, busL * 0.5 + 0.29);
        var drl = new THREE.Mesh(drlGeo, M.drl);
        drl.position.set(s * 0.96, baseY + 0.77, busL * 0.5 + 0.30);
        var fog = new THREE.Mesh(fogGeo, M.amberLight);
        fog.position.set(s * 0.98, baseY + 0.28, busL * 0.5 + 0.35);

        // Long-Stalk Aerodynamic Coach Mirrors jutting ahead of windshield
        var mArm = new THREE.Mesh(mirArmGeo, M.darkTrim);
        mArm.position.set(s * (busW * 0.5 + 0.18), baseY + 2.48, busL * 0.5 + 0.14);
        var mHead = new THREE.Mesh(mirHeadGeo, M.darkTrim);
        mHead.position.set(s * (busW * 0.5 + 0.34), baseY + 2.28, busL * 0.5 + 0.22);

        // Roof Amber Clearance Lamps
        var roofLamp = new THREE.Mesh(markerGeo, M.amberLight);
        roofLamp.position.set(s * 1.06, baseY + busH + 0.06, busL * 0.5 + 0.06);

        // Rear Multi-Chamber Vertical LED Tail Columns + Exhaust Tip
        var tl = new THREE.Mesh(tlGeo, M.taillight);
        tl.position.set(s * 1.12, baseY + 1.05, -busL * 0.5 - 0.04);
        var tlAmb = new THREE.Mesh(fogGeo, M.amberLight);
        tlAmb.position.set(s * 1.12, baseY + 0.52, -busL * 0.5 - 0.05);

        root.add(hl, drl, fog, mArm, mHead, roofLamp, tl, tlAmb);
      }

      // Rear Bumper + Commercial Yellow HSRP TN 01 AN Plates
      var rearBumper = new THREE.Mesh(
        getGeo("setc_rbumper", function () { return new THREE.BoxGeometry(busW + 0.06, 0.38, 0.20); }),
        M.darkTrim
      );
      rearBumper.position.set(0, baseY + 0.18, -busL * 0.5 - 0.08);
      var plateMat = new THREE.MeshBasicMaterial({ map: makePlateTex(plateText || "TN 01 AN 7420", true) });
      var fPlate = new THREE.Mesh(getGeo("bus_plate", function () { return new THREE.PlaneGeometry(0.96, 0.24); }), plateMat);
      fPlate.position.set(0, baseY + 0.22, busL * 0.5 + 0.40);
      var rPlate = fPlate.clone();
      rPlate.position.set(0, baseY + 0.30, -busL * 0.5 - 0.20);
      rPlate.rotation.y = Math.PI;
      root.add(rearBumper, fPlate, rPlate);

      // Sculpted Dark Wheel Arches + Mudflaps + Heavy Coach Wheels (Front Single + Rear Dual-Width Axles!)
      var archGeo = getGeo("setc_wheel_arch", function () { return new THREE.BoxGeometry(0.16, 0.78, 1.48); });
      var flapGeo = getGeo("setc_mudflap", function () { return new THREE.BoxGeometry(0.42, 0.48, 0.06); });
      var zPos = [3.55, -3.45];
      for (var wi = 0; wi < zPos.length; wi++) {
        var isRear = wi === 1;
        for (var ws = -1; ws <= 1; ws += 2) {
          var arch = new THREE.Mesh(archGeo, M.darkTrim);
          arch.position.set(ws * (busW * 0.5 - 0.02), 0.76, zPos[wi]);
          var flap = new THREE.Mesh(flapGeo, M.darkTrim);
          flap.position.set(ws * (busW * 0.5 - 0.20), 0.38, zPos[wi] - 0.68);
          var wh = makeWheel(0.58, isRear ? 0.48 : 0.36, true);
          wh.position.set(ws * (busW * 0.5 - 0.12), 0.58, zPos[wi]);
          root.add(arch, flap, wh);
          wheels.push(wh);
        }
      }

      // Full coach cabin detail: aisle, passenger seats, headrests, grab rails and driver station.
      var cabinFloorMat = getMat("setc_cabin_floor", function () {
        return new THREE.MeshStandardMaterial({ color: 0x263241, roughness: 0.88, metalness: 0.02 });
      });
      var cabinSeatMat = getMat("setc_cabin_seat", function () {
        return new THREE.MeshStandardMaterial({ color: 0x183b62, roughness: 0.78, metalness: 0.02 });
      });
      var aisle = new THREE.Mesh(getGeo("setc_cabin_aisle", function () {
        return new THREE.BoxGeometry(0.52, 0.06, 8.60);
      }), cabinFloorMat);
      aisle.position.set(0, baseY + 0.56, -0.05);
      root.add(aisle);
      var seatBaseGeo = getGeo("setc_passenger_seat_base", function () { return new THREE.BoxGeometry(0.72, 0.12, 0.72); });
      var seatBackGeo = getGeo("setc_passenger_seat_back", function () { return new THREE.BoxGeometry(0.72, 0.72, 0.14); });
      var headRestGeo = getGeo("setc_passenger_headrest", function () { return new THREE.BoxGeometry(0.38, 0.20, 0.12); });
      for (var row = 0; row < 9; row++) {
        var seatZ = 3.50 - row * 0.88;
        for (var sideSeat = -1; sideSeat <= 1; sideSeat += 2) {
          var seatX = sideSeat * 0.72;
          var seatBase = new THREE.Mesh(seatBaseGeo, cabinSeatMat);
          seatBase.position.set(seatX, baseY + 0.72, seatZ);
          var seatBack = new THREE.Mesh(seatBackGeo, cabinSeatMat);
          seatBack.position.set(seatX, baseY + 1.12, seatZ - 0.24);
          var headRest = new THREE.Mesh(headRestGeo, cabinSeatMat);
          headRest.position.set(seatX, baseY + 1.54, seatZ - 0.27);
          root.add(seatBase, seatBack, headRest);
        }
      }
      var driverSeat = new THREE.Mesh(seatBaseGeo, cabinSeatMat);
      driverSeat.position.set(-0.72, baseY + 0.72, 4.45);
      var driverBack = new THREE.Mesh(seatBackGeo, cabinSeatMat);
      driverBack.position.set(-0.72, baseY + 1.12, 4.20);
      var driverDash = new THREE.Mesh(getGeo("setc_driver_dash", function () { return new THREE.BoxGeometry(1.10, 0.30, 0.38); }), cabinFloorMat);
      driverDash.position.set(0, baseY + 1.22, 5.35);
      var driverWheel = new THREE.Mesh(getGeo("setc_driver_steering", function () { return new THREE.TorusGeometry(0.22, 0.025, 8, 20); }), M.darkTrim);
      driverWheel.position.set(-0.72, baseY + 1.42, 5.06);
      driverWheel.rotation.x = Math.PI / 2;
      root.add(driverSeat, driverBack, driverDash, driverWheel);

      // Stainless overhead grab rails and vertical stanchions along the passenger aisle.
      var railMat = M.chrome;
      var railGeo = getGeo("setc_grab_rail", function () { return new THREE.CylinderGeometry(0.025, 0.025, 8.40, 7); });
      var railL = new THREE.Mesh(railGeo, railMat);
      railL.position.set(-0.45, baseY + 2.30, -0.10);
      railL.rotation.x = Math.PI / 2;
      var railR = railL.clone();
      railR.position.x = 0.45;
      root.add(railL, railR);
      var stanchionGeo = getGeo("setc_stanchion", function () { return new THREE.CylinderGeometry(0.022, 0.022, 1.30, 7); });
      for (var st = -3; st <= 3; st++) {
        var pole = new THREE.Mesh(stanchionGeo, railMat);
        pole.position.set(0, baseY + 1.65, st * 1.10);
        root.add(pole);
      }

      root.userData.wheels = wheels;
      root.userData.wheelRadius = 0.58;
      root.userData.vehicleClass = "setc-coach";
      root.userData.dimensions = { width: busW, height: busH + 0.5, length: busL };
      return root;
    }

    // =========================================================================
    // 2. CURRENT TAMIL NADU TNSTC CITY / TOWN BUS (PINK VIDIYAL & BLUE BS6)
    // =========================================================================
    function buildRealTnstcBus(isPinkTown, routeText, plateText) {
      var M = getSharedMaterials();
      var root = new THREE.Group();
      var wheels = [];
      var busW = 2.54;
      var busH = 2.94;
      var busL = 10.4;
      var baseY = 0.56;

      var sideTex = makeTnstcSideLiveryTex(!!isPinkTown);
      var sideMat = getMat(isPinkTown ? "tnstc_pink_mat_hd" : "tnstc_blue_mat_hd", function () {
        return new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.30, metalness: 0.15 });
      });
      var rearMat = getMat(isPinkTown ? "tnstc_rear_pink" : "tnstc_rear_blue", function () {
        return new THREE.MeshStandardMaterial({ map: makeBusRearTex(isPinkTown ? "pink" : "blue"), roughness: 0.32, metalness: 0.12 });
      });
      var lowerMat = isPinkTown ? M.tnPink : M.setcBlue;

      var body = new THREE.Mesh(
        getGeo("tnstc_body_v2", function () { return new THREE.BoxGeometry(busW, busH, busL); }),
        [sideMat, sideMat, M.whiteBody, M.darkTrim, lowerMat, rearMat]
      );
      body.position.set(0, baseY + busH * 0.5, 0);
      root.add(body);

      // Rounded Roof Side Rails
      var tRailGeo = getGeo("tnstc_roof_rail", function () {
        var g = new THREE.CylinderGeometry(0.16, 0.16, busL - 0.2, 8);
        g.rotateX(Math.PI / 2);
        return g;
      });
      for (var trs = -1; trs <= 1; trs += 2) {
        var tr = new THREE.Mesh(tRailGeo, M.whiteBody);
        tr.position.set(trs * (busW * 0.5 - 0.15), baseY + busH - 0.02, 0);
        root.add(tr);
      }

      // Sculpted Front Lower Mask + Bumper + Chrome Radiator Grille + Split Windshield + Twin Wipers
      var fBumper = new THREE.Mesh(
        getGeo("tnstc_fbumper", function () { return new THREE.BoxGeometry(busW + 0.06, 0.36, 0.24); }),
        M.darkTrim
      );
      fBumper.position.set(0, baseY + 0.16, busL * 0.5 + 0.14);
      var fGrille = new THREE.Mesh(
        getGeo("tnstc_fgrille", function () { return new THREE.BoxGeometry(1.42, 0.42, 0.06); }),
        M.darkTrim
      );
      fGrille.position.set(0, baseY + 0.62, busL * 0.5 + 0.05);
      var fGlass = new THREE.Mesh(
        getGeo("tnstc_fglass_v2", function () { return new THREE.BoxGeometry(busW - 0.18, 1.32, 0.08); }),
        M.glass
      );
      fGlass.position.set(0, baseY + 1.72, busL * 0.5 + 0.06);
      fGlass.rotation.x = -0.08;
      var fCenterBar = new THREE.Mesh(
        getGeo("tnstc_fcenter", function () { return new THREE.BoxGeometry(0.07, 1.32, 0.10); }),
        M.darkTrim
      );
      fCenterBar.position.set(0, baseY + 1.72, busL * 0.5 + 0.07);
      fCenterBar.rotation.x = -0.08;

      // Upper LED Route Display Box
      var fCrown = new THREE.Mesh(
        getGeo("tnstc_crown", function () { return new THREE.BoxGeometry(busW - 0.06, 0.48, 0.22); }),
        lowerMat
      );
      fCrown.position.set(0, baseY + 2.66, busL * 0.5 + 0.03);
      var fLed = new THREE.Mesh(
        getGeo("tnstc_led_v2", function () { return new THREE.PlaneGeometry(1.98, 0.32); }),
        new THREE.MeshBasicMaterial({ map: makeLedBoardTex(routeText || "12B • CENTRAL – BEACH", "#fde047") })
      );
      fLed.position.set(0, baseY + 2.66, busL * 0.5 + 0.15);

      // Front & Rear Left-Side Passenger Entry Doors (-X)
      var tDoorGeo = getGeo("tnstc_door", function () { return new THREE.BoxGeometry(0.07, 2.08, 1.05); });
      var dFront = new THREE.Mesh(tDoorGeo, M.darkTrim);
      dFront.position.set(-busW * 0.5 - 0.01, baseY + 1.12, 3.85);
      var dRear = new THREE.Mesh(tDoorGeo, M.darkTrim);
      dRear.position.set(-busW * 0.5 - 0.01, baseY + 1.12, -3.75);

      var plateMat = new THREE.MeshBasicMaterial({ map: makePlateTex(plateText || "TN 01 N 8842", true) });
      var fPlate = new THREE.Mesh(getGeo("bus_plate", function () { return new THREE.PlaneGeometry(0.96, 0.24); }), plateMat);
      fPlate.position.set(0, baseY + 0.24, busL * 0.5 + 0.28);
      var rPlate = fPlate.clone();
      rPlate.position.set(0, baseY + 0.30, -busL * 0.5 - 0.12);
      rPlate.rotation.y = Math.PI;
      root.add(fBumper, fGrille, fGlass, fCenterBar, fCrown, fLed, dFront, dRear, fPlate, rPlate);

      // Headlamps, Long Wing Mirrors & Rear Tail Lamps
      var hlGeo = getGeo("bus_hl", function () { return new THREE.BoxGeometry(0.42, 0.20, 0.08); });
      var tlGeo = getGeo("tnstc_tl_v2", function () { return new THREE.BoxGeometry(0.20, 0.62, 0.08); });
      var mArmGeo = getGeo("setc_mir_arm", function () { return new THREE.BoxGeometry(0.42, 0.055, 0.06); });
      var mHeadGeo = getGeo("setc_mir_head", function () { return new THREE.BoxGeometry(0.16, 0.48, 0.20); });
      for (var s = -1; s <= 1; s += 2) {
        var hl = new THREE.Mesh(hlGeo, M.headlight);
        hl.position.set(s * 0.88, baseY + 0.56, busL * 0.5 + 0.08);
        var tl = new THREE.Mesh(tlGeo, M.taillight);
        tl.position.set(s * 1.02, baseY + 0.92, -busL * 0.5 - 0.04);
        var ma = new THREE.Mesh(mArmGeo, M.darkTrim);
        ma.position.set(s * (busW * 0.5 + 0.16), baseY + 2.24, busL * 0.5 + 0.06);
        var mh = new THREE.Mesh(mHeadGeo, M.darkTrim);
        mh.position.set(s * (busW * 0.5 + 0.30), baseY + 2.04, busL * 0.5 + 0.14);
        root.add(hl, tl, ma, mh);
      }

      var archGeo = getGeo("tnstc_arch", function () { return new THREE.BoxGeometry(0.15, 0.72, 1.38); });
      var zPos = [3.15, -3.05];
      for (var wi = 0; wi < zPos.length; wi++) {
        for (var ws = -1; ws <= 1; ws += 2) {
          var arch = new THREE.Mesh(archGeo, M.darkTrim);
          arch.position.set(ws * (busW * 0.5 - 0.02), 0.70, zPos[wi]);
          var wh = makeWheel(0.54, wi === 1 ? 0.44 : 0.34, true);
          wh.position.set(ws * (busW * 0.5 - 0.10), 0.54, zPos[wi]);
          root.add(arch, wh);
          wheels.push(wh);
        }
      }

      root.userData.wheels = wheels;
      root.userData.wheelRadius = 0.54;
      return root;
    }

    // =========================================================================
    // 3. CURRENT MODERN 2026 INDIAN CAR (SCULPTED EXTRUDED COUPE / SUV / GT / TAXI)
    // =========================================================================
    function buildSculptedCarBodyGeo(style, carW) {
      var key = "car_sculpt_body_v3_" + style;
      return getGeo(key, function () {
        var s = new THREE.Shape();
        if (style === "suv") {
          // Modern 2026 Indian Flagship SUV silhouette (X = +Z front .. -Z rear, Y = height)
          s.moveTo(-2.28, 0.42);
          s.lineTo(2.26, 0.42);
          s.quadraticCurveTo(2.38, 0.46, 2.38, 0.66);
          s.quadraticCurveTo(2.36, 0.98, 2.18, 1.12); // Bold upright SUV front nose
          s.lineTo(1.20, 1.20);                        // Sculpted muscular hood
          s.lineTo(0.68, 1.76);                        // Raked A-pillar
          s.lineTo(-1.58, 1.74);                       // Long panoramic SUV roofline
          s.quadraticCurveTo(-1.98, 1.72, -2.14, 1.24);// Sculpted D-pillar & tailgate
          s.lineTo(-2.30, 0.96);
          s.quadraticCurveTo(-2.36, 0.56, -2.28, 0.42);
        } else {
          // Sleek 2026 Modern Fastback Sports Sedan / GT Coupe silhouette
          s.moveTo(-2.26, 0.32);
          s.lineTo(2.24, 0.32);
          s.quadraticCurveTo(2.38, 0.36, 2.36, 0.56);  // Aero front splitter chin
          s.quadraticCurveTo(2.30, 0.80, 2.02, 0.92);  // Low sculpted sports nose
          s.quadraticCurveTo(1.52, 0.98, 1.08, 1.00);  // Sweeping contoured hood
          s.lineTo(0.46, 1.46);                        // Steep raked sports windshield
          s.quadraticCurveTo(-0.22, 1.54, -0.86, 1.44);// Curved coupe roof arch
          s.quadraticCurveTo(-1.52, 1.24, -1.96, 1.06);// Fastback sloping C-pillar
          s.lineTo(-2.24, 1.00);                       // Integrated ducktail deck
          s.quadraticCurveTo(-2.34, 0.72, -2.26, 0.32);
        }
        var extrudeDepth = carW - 0.16;
        var g = new THREE.ExtrudeGeometry(s, {
          depth: extrudeDepth,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.055,
          bevelSegments: 2,
          curveSegments: 8
        });
        // Rotate so Shape X -> +Z (forward), Shape Y -> +Y (up), Extrude Z -> centered X
        g.translate(0, 0, -extrudeDepth * 0.5);
        g.rotateY(-Math.PI / 2);
        g.computeVertexNormals();
        return g;
      });
    }

    function buildSculptedGreenhouseGeo(style, carW) {
      var key = "car_sculpt_glass_v3_" + style;
      return getGeo(key, function () {
        var s = new THREE.Shape();
        if (style === "suv") {
          s.moveTo(-1.92, 1.18);
          s.lineTo(1.16, 1.18);
          s.lineTo(0.68, 1.72);
          s.lineTo(-1.54, 1.70);
          s.lineTo(-1.92, 1.18);
        } else {
          s.moveTo(-1.82, 1.02);
          s.lineTo(1.04, 0.99);
          s.lineTo(0.46, 1.43);
          s.quadraticCurveTo(-0.22, 1.50, -0.84, 1.41);
          s.lineTo(-1.82, 1.02);
        }
        var glassDepth = carW - 0.14;
        var g = new THREE.ExtrudeGeometry(s, {
          depth: glassDepth,
          bevelEnabled: true,
          bevelThickness: 0.03,
          bevelSize: 0.025,
          bevelSegments: 1,
          curveSegments: 6
        });
        g.translate(0, 0, -glassDepth * 0.5);
        g.rotateY(-Math.PI / 2);
        g.computeVertexNormals();
        return g;
      });
    }

    function buildRealIndianCar(opts) {
      var o = opts || {};
      var M = getSharedMaterials();
      var style = o.style || "sedan"; // "sedan" | "suv" | "taxi" | "race"
      var isSuv = style === "suv" || style === "bmw_suv" || style === "benz_suv" || style === "guard_suv" || style === "luxury_suv";
      var isRace = style === "race" || style === "sport_sedan";
      var isBmw = style === "bmw_suv";
      var isBenz = style === "benz_suv";
      var isGuard = style === "guard_suv";
      var isLuxury = style === "luxury_suv";
      var profileStyle = isSuv ? "suv" : "sedan";
      var bodyColor = o.color || (style === "taxi" ? 0xf8fafc : (isSuv ? 0x1e293b : (isRace ? 0xef4444 : 0xdc2626)));
      var bodyMat = paintMat(bodyColor, style !== "taxi");
      var root = new THREE.Group();
      var wheels = [];

      var carW = isSuv ? 2.04 : 1.94;
      var carL = isSuv ? 4.68 : 4.62;
      var baseY = isSuv ? 0.42 : 0.32;

      // 1. Sculpted One-Piece Aerodynamic Beveled Body Shell
      var mainShell = new THREE.Mesh(buildSculptedCarBodyGeo(profileStyle, carW), bodyMat);
      root.add(mainShell);

      // 2. Seamless Tinted Panoramic Greenhouse (Flush Windshield, Side Windows & Fastback Glass)
      var glassHouse = new THREE.Mesh(buildSculptedGreenhouseGeo(profileStyle, carW), M.glass);
      root.add(glassHouse);

      // 3. Gloss-Carbon Front Splitter, Sculpted Side Skirts & Rear Venturi Diffuser
      var skirt = new THREE.Mesh(
        getGeo("car_skirt_v3_" + profileStyle, function () { return new THREE.BoxGeometry(carW + 0.04, 0.12, carL * 0.94); }),
        M.darkTrim
      );
      skirt.position.set(0, baseY + 0.02, 0);

      var frontLip = new THREE.Mesh(
        getGeo("car_flip_v3_" + profileStyle, function () { return new THREE.BoxGeometry(carW + 0.02, 0.08, 0.30); }),
        M.darkTrim
      );
      frontLip.position.set(0, baseY + 0.02, carL * 0.5 - 0.02);

      var rearDiffuser = new THREE.Mesh(
        getGeo("car_diff_v3_" + profileStyle, function () { return new THREE.BoxGeometry(carW - 0.08, 0.24, 0.28); }),
        M.darkTrim
      );
      rearDiffuser.position.set(0, baseY + 0.12, -carL * 0.5 + 0.06);

      // Gloss Black Panoramic Roof Cap + Shark-Fin Antenna
      var roofCap = new THREE.Mesh(
        getGeo("car_roof_v3_" + profileStyle, function () {
          return new THREE.BoxGeometry(carW - 0.34, 0.04, isSuv ? 2.05 : 1.32);
        }),
        M.darkTrim
      );
      roofCap.position.set(0, isSuv ? 1.77 : 1.50, isSuv ? -0.45 : -0.22);

      var sharkFin = new THREE.Mesh(
        getGeo("car_sharkfin", function () { return new THREE.ConeGeometry(0.055, 0.16, 4); }),
        M.darkTrim
      );
      sharkFin.position.set(0, isSuv ? 1.84 : 1.56, isSuv ? -1.26 : -0.78);
      sharkFin.rotation.x = -0.35;
      root.add(skirt, frontLip, rearDiffuser, roofCap, sharkFin);

      // 4. Aggressive Honeycomb Grille + Full-Width Signature LED DRL Bar + Connected Rear LED Tail Bar
      var grille = new THREE.Mesh(
        getGeo("car_grille_v3_" + profileStyle, function () { return new THREE.BoxGeometry(1.24, isSuv ? 0.34 : 0.24, 0.10); }),
        M.darkTrim
      );
      grille.position.set(0, isSuv ? 0.74 : 0.58, carL * 0.5 + 0.04);

      var grilleBar = new THREE.Mesh(
        getGeo("car_gbar_v3", function () { return new THREE.BoxGeometry(1.18, 0.04, 0.12); }),
        M.chrome
      );
      grilleBar.position.set(0, isSuv ? 0.88 : 0.68, carL * 0.5 + 0.05);

      var drlBar = new THREE.Mesh(
        getGeo("car_drlbar_v3_" + profileStyle, function () { return new THREE.BoxGeometry(carW - 0.18, 0.055, 0.08); }),
        M.headlight
      );
      drlBar.position.set(0, isSuv ? 0.98 : 0.78, carL * 0.5 + 0.02);

      var tailBar = new THREE.Mesh(
        getGeo("car_tailbar_v3_" + profileStyle, function () { return new THREE.BoxGeometry(carW - 0.14, 0.11, 0.08); }),
        M.taillight
      );
      tailBar.position.set(0, isSuv ? 1.06 : 0.88, -carL * 0.5 - 0.02);
      root.add(grille, grilleBar, drlBar, tailBar);

      // Distinct premium front-end identities: twin-kidney inspired BMW-style,
      // three-point-star inspired Benz-style, and discreet black/gold guard fleet.
      if (isBmw) {
        for (var kg = -1; kg <= 1; kg += 2) {
          var kidneyFrame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.12), M.chrome);
          kidneyFrame.position.set(kg * 0.29, 0.73, carL * 0.5 + 0.10);
          var kidneyCore = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.26, 0.10), M.darkTrim);
          kidneyCore.position.set(kg * 0.29, 0.73, carL * 0.5 + 0.17);
          root.add(kidneyFrame, kidneyCore);
        }
      } else if (isBenz) {
        var starHub = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 8), M.chrome);
        starHub.position.set(0, 0.76, carL * 0.5 + 0.20);
        root.add(starHub);
        for (var ray = 0; ray < 3; ray++) {
          var starRay = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.29, 0.035), M.chrome);
          starRay.position.set(0, 0.76, carL * 0.5 + 0.20);
          starRay.rotation.z = ray * (Math.PI * 2 / 3);
          root.add(starRay);
        }
      } else if (isGuard) {
        var guardGoldLine = new THREE.Mesh(new THREE.BoxGeometry(carW + 0.02, 0.035, carL * 0.86), M.setcGold);
        guardGoldLine.position.set(0, 0.88, 0);
        root.add(guardGoldLine);
        var guardLightBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.075, 0.20), M.darkTrim);
        guardLightBar.position.set(0, 1.91, -0.45);
        root.add(guardLightBar);
      } else if (isLuxury) {
        var luxuryGoldBar = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.045, 0.10), M.setcGold);
        luxuryGoldBar.position.set(0, 0.75, carL * 0.5 + 0.14);
        root.add(luxuryGoldBar);
      }

      // 5. Twin Matrix LED Headlamps, Sculpted Wing Mirrors & Quad Chrome Sport Exhausts
      var hlGeo = getGeo("car_hl_v3", function () { return new THREE.BoxGeometry(0.42, 0.12, 0.10); });
      var mirGeo = getGeo("car_mir_v3", function () { return new THREE.BoxGeometry(0.22, 0.09, 0.15); });
      var exhGeo = getGeo("car_exh_v3", function () {
        var g = new THREE.CylinderGeometry(0.046, 0.046, 0.16, 8);
        g.rotateX(Math.PI / 2);
        return g;
      });
      for (var s = -1; s <= 1; s += 2) {
        var hl = new THREE.Mesh(hlGeo, M.headlight);
        hl.position.set(s * (carW * 0.34), isSuv ? 0.92 : 0.73, carL * 0.5 + 0.04);
        var mir = new THREE.Mesh(mirGeo, M.darkTrim);
        mir.position.set(s * (carW * 0.5 + 0.05), isSuv ? 1.24 : 1.06, 0.52);
        var exh1 = new THREE.Mesh(exhGeo, M.chrome);
        exh1.position.set(s * 0.52, baseY + 0.10, -carL * 0.5 - 0.05);
        var exh2 = new THREE.Mesh(exhGeo, M.chrome);
        exh2.position.set(s * 0.66, baseY + 0.10, -carL * 0.5 - 0.05);
        root.add(hl, mir, exh1, exh2);
      }

      // 6. Style-Specific Aero (GT Wing & Racing Stripes OR SUV Roof Rails OR Taxi Sign OR Ducktail Spoiler)
      if (isRace || o.racingStripe) {
        var stripeMat = M.whiteBody;
        var stripeGeo = getGeo("car_race_stripe", function () { return new THREE.BoxGeometry(0.14, 0.03, 1.15); });
        for (var st = -1; st <= 1; st += 2) {
          var stMesh = new THREE.Mesh(stripeGeo, stripeMat);
          stMesh.position.set(st * 0.16, 0.99, 1.52);
          stMesh.rotation.x = 0.09;
          root.add(stMesh);
        }
        var gtWing = new THREE.Mesh(
          getGeo("car_gt_wing", function () { return new THREE.BoxGeometry(carW + 0.06, 0.06, 0.32); }),
          M.darkTrim
        );
        gtWing.position.set(0, 1.32, -carL * 0.5 + 0.16);
        var gtStrutGeo = getGeo("car_gt_strut", function () { return new THREE.BoxGeometry(0.06, 0.30, 0.16); });
        for (var gs = -1; gs <= 1; gs += 2) {
          var strut = new THREE.Mesh(gtStrutGeo, M.darkTrim);
          strut.position.set(gs * 0.52, 1.16, -carL * 0.5 + 0.16);
          root.add(strut);
        }
        root.add(gtWing);
      } else if (isSuv) {
        var railGeo = getGeo("suv_rail_v3", function () { return new THREE.BoxGeometry(0.06, 0.07, 2.02); });
        for (var rs = -1; rs <= 1; rs += 2) {
          var rail = new THREE.Mesh(railGeo, M.chrome);
          rail.position.set(rs * (carW * 0.34), 1.82, -0.45);
          root.add(rail);
        }
      } else if (style === "taxi") {
        var taxiTop = new THREE.Mesh(
          getGeo("taxi_sign", function () { return new THREE.BoxGeometry(0.56, 0.18, 0.22); }),
          M.amberLight
        );
        taxiTop.position.set(0, 1.58, 0.02);
        root.add(taxiTop);
      } else {
        var lipSpoil = new THREE.Mesh(
          getGeo("sedan_spoil_v3", function () { return new THREE.BoxGeometry(carW - 0.20, 0.055, 0.20); }),
          M.darkTrim
        );
        lipSpoil.position.set(0, 1.07, -carL * 0.5 + 0.16);
        root.add(lipSpoil);
      }

      // 7. Crisp Tamil Nadu HSRP Number Plates (Front & Rear)
      var plateStr = o.plate || (style === "taxi" ? "TN 01 T 5519" : (isSuv ? "TN 07 DL 9021" : (isRace ? "TN 01 GT 0001" : "TN 09 CX 4488")));
      var pMat = new THREE.MeshBasicMaterial({ map: makePlateTex(plateStr, style === "taxi") });
      var fPlate = new THREE.Mesh(getGeo("car_plate", function () { return new THREE.PlaneGeometry(0.58, 0.15); }), pMat);
      fPlate.position.set(0, baseY + 0.15, carL * 0.5 + 0.10);
      var rPlate = fPlate.clone();
      rPlate.position.set(0, baseY + 0.24, -carL * 0.5 - 0.08);
      rPlate.rotation.y = Math.PI;
      root.add(fPlate, rPlate);

      // 8. Recessed Dark Wheel Wells + 4 Machined 5-Spoke Alloy Wheels with Crimson Brake Calipers
      var wRad = isSuv ? 0.42 : 0.36;
      var wZ = [1.42, -1.38];
      var wellGeo = getGeo("car_well_v3_" + profileStyle, function () {
        var g = new THREE.CylinderGeometry(wRad + 0.07, wRad + 0.07, 0.22, 12);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var calGeo = getGeo("car_caliper_v3", function () { return new THREE.BoxGeometry(0.08, 0.16, 0.12); });
      for (var wi = 0; wi < wZ.length; wi++) {
        for (var ws = -1; ws <= 1; ws += 2) {
          var well = new THREE.Mesh(wellGeo, M.darkTrim);
          well.position.set(ws * (carW * 0.5 - 0.06), wRad + 0.04, wZ[wi]);
          var wh = makeWheel(wRad, 0.26, false);
          var wheelX = ws * (carW * 0.5 - 0.02);
          var wheelY = wRad;
          var wheelZ = wZ[wi];
          var caliper = new THREE.Mesh(calGeo, M.redCaliper);
          caliper.position.set(wheelX, wheelY + 0.04, wheelZ - 0.11);
          if (wi === 0) {
            // Front wheels sit inside steering pivots; the existing driving loop rotates these pivots.
            var steerPivot = new THREE.Group();
            steerPivot.position.set(wheelX, wheelY, wheelZ);
            wh.position.set(0, 0, 0);
            steerPivot.add(wh);
            root.add(well, steerPivot, caliper);
            root.userData.frontSteers = root.userData.frontSteers || [];
            root.userData.frontSteers.push(steerPivot);
          } else {
            wh.position.set(wheelX, wheelY, wheelZ);
            root.add(well, wh, caliper);
          }
          wheels.push(wh);
        }
      }

      // 9. Visible premium cabin: four sculpted seats, dashboard, centre console and steering wheel.
      // These are kept inside the glazing so the car reads as a complete vehicle from close camera views.
      var cabinMat = getMat("car_cabin_charcoal", function () {
        return new THREE.MeshStandardMaterial({ color: 0x171c26, roughness: 0.78, metalness: 0.04 });
      });
      var seatMat = getMat("car_cabin_leather", function () {
        return new THREE.MeshStandardMaterial({ color: 0x292f3b, roughness: 0.72, metalness: 0.02 });
      });
      var seatBaseGeo = getGeo("car_seat_base_v2", function () { return new THREE.BoxGeometry(0.52, 0.14, 0.62); });
      var seatBackGeo = getGeo("car_seat_back_v2", function () { return new THREE.BoxGeometry(0.52, 0.72, 0.16); });
      for (var row = 0; row < 2; row++) {
        for (var side = -1; side <= 1; side += 2) {
          var seatZ = row === 0 ? 0.58 : -0.78;
          var seatX = side * 0.48;
          var cushion = new THREE.Mesh(seatBaseGeo, seatMat);
          cushion.position.set(seatX, 0.68, seatZ);
          var backrest = new THREE.Mesh(seatBackGeo, seatMat);
          backrest.position.set(seatX, 1.04, seatZ - 0.20);
          root.add(cushion, backrest);
        }
      }
      var dash = new THREE.Mesh(getGeo("car_dashboard_v2", function () {
        return new THREE.BoxGeometry(carW - 0.28, 0.18, 0.34);
      }), cabinMat);
      dash.position.set(0, 0.92, 1.38);
      var centreConsole = new THREE.Mesh(getGeo("car_console_v2", function () {
        return new THREE.BoxGeometry(0.28, 0.16, 0.74);
      }), cabinMat);
      centreConsole.position.set(0, 0.73, 0.12);
      var steeringColumn = new THREE.Mesh(getGeo("car_steering_column", function () {
        var g = new THREE.CylinderGeometry(0.035, 0.035, 0.34, 10);
        g.rotateX(Math.PI / 2);
        return g;
      }), M.darkTrim);
      steeringColumn.position.set(-0.48, 0.98, 1.16);
      steeringColumn.rotation.x = -0.34;
      var steeringWheel = new THREE.Mesh(getGeo("car_steering_ring", function () {
        var g = new THREE.TorusGeometry(0.19, 0.025, 8, 24);
        return g;
      }), M.darkTrim);
      steeringWheel.position.set(-0.48, 1.04, 1.04);
      steeringWheel.rotation.x = Math.PI / 2;
      var screen = new THREE.Mesh(getGeo("car_dash_screen", function () {
        return new THREE.BoxGeometry(0.34, 0.16, 0.025);
      }), M.drl);
      screen.position.set(0.12, 1.02, 1.18);
      root.add(dash, centreConsole, steeringColumn, steeringWheel, screen);

      // Door mirrors, side indicators and front/rear glass wiper blades.
      var mirrorStemGeo = getGeo("car_mirror_stem_v2", function () { return new THREE.BoxGeometry(0.20, 0.035, 0.045); });
      var mirrorCapGeo = getGeo("car_mirror_cap_v2", function () { return new THREE.BoxGeometry(0.22, 0.12, 0.18); });
      var indicatorGeo = getGeo("car_side_indicator_v2", function () { return new THREE.BoxGeometry(0.08, 0.045, 0.20); });
      for (var mirrorSide = -1; mirrorSide <= 1; mirrorSide += 2) {
        var stem = new THREE.Mesh(mirrorStemGeo, M.darkTrim);
        stem.position.set(mirrorSide * (carW * 0.5 + 0.06), 1.08, 0.70);
        var cap = new THREE.Mesh(mirrorCapGeo, M.darkTrim);
        cap.position.set(mirrorSide * (carW * 0.5 + 0.15), 1.12, 0.72);
        var sideIndicator = new THREE.Mesh(indicatorGeo, M.amberLight);
        sideIndicator.position.set(mirrorSide * (carW * 0.5 + 0.01), 0.84, 0.98);
        root.add(stem, cap, sideIndicator);
      }
      var wiperGeo = getGeo("car_wiper_v2", function () { return new THREE.BoxGeometry(0.82, 0.025, 0.035); });
      for (var wi2 = -1; wi2 <= 1; wi2 += 2) {
        var wiper = new THREE.Mesh(wiperGeo, M.darkTrim);
        wiper.position.set(wi2 * 0.34, 1.02, carL * 0.5 - 0.08);
        wiper.rotation.y = wi2 * 0.16;
        root.add(wiper);
      }

      root.userData.wheels = wheels;
      root.userData.wheelRadius = wRad;
      root.userData.vehicleClass = isSuv ? "suv" : "car";
      return root;
    }

    // =========================================================================
    // 4. CURRENT MODERN TAMIL NADU SPORTS MOTORCYCLE (YAMAHA R15 / PULSAR NS)
    // =========================================================================
    function buildRealIndianBike(bodyColor, variant) {
      var M = getSharedMaterials();
      var bikeStyle = variant || "sport";
      var isAdventure = bikeStyle === "adventure";
      var isNaked = bikeStyle === "naked";
      var bikePaint = paintMat(bodyColor || 0x1d4ed8, true);
      var root = new THREE.Group();
      var wheels = [];

      // Front & Rear Realistic Alloy Motorcycle Wheels with Silver Disc Brakes
      var wZ = [0.74, -0.72];
      for (var i = 0; i < 2; i++) {
        var wh = makeWheel(0.33, 0.13, false);
        wh.position.set(0, 0.33, wZ[i]);
        root.add(wh);
        wheels.push(wh);
      }

      // Sculpted Engine Block & Exposed Perimeter Frame
      var engine = new THREE.Mesh(
        getGeo("bike_eng", function () { return new THREE.BoxGeometry(0.32, 0.42, 0.62); }),
        M.darkTrim
      );
      engine.position.set(0, 0.52, 0.02);
      // Chrome Upswept Sport Exhaust Muffler (Right side)
      var exhaust = new THREE.Mesh(
        getGeo("bike_exh", function () { return new THREE.CylinderGeometry(0.055, 0.072, 0.82, 10); }),
        M.chrome
      );
      exhaust.rotation.x = Math.PI * 0.42;
      exhaust.position.set(0.22, 0.48, -0.34);

      // Muscular Sculpted Fuel Tank & Aerodynamic Side Fairings
      var tank = new THREE.Mesh(
        getGeo("bike_tank_" + bikeStyle, function () { return new THREE.SphereGeometry(1, 24, 16); }),
        bikePaint
      );
      tank.scale.set(isAdventure ? 0.27 : 0.235, isAdventure ? 0.205 : 0.18, isAdventure ? 0.39 : 0.34);
      tank.position.set(0, 0.88, 0.16);
      tank.rotation.x = -0.10;

      // Twin sculpted side fairings replace the old rectangular body block.
      var fairing = new THREE.Group();
      var fairingGeo = getGeo("bike_fair_" + bikeStyle, function () { return new THREE.SphereGeometry(1, 20, 14); });
      for (var fairSide = -1; fairSide <= 1; fairSide += 2) {
        var fairPanel = new THREE.Mesh(fairingGeo, bikePaint);
        fairPanel.scale.set(isNaked ? 0.105 : (isAdventure ? 0.17 : 0.145), isNaked ? 0.15 : (isAdventure ? 0.24 : 0.205), isAdventure ? 0.28 : 0.235);
        fairPanel.position.set(fairSide * (isAdventure ? 0.19 : 0.16), 0.80, 0.54);
        fairing.add(fairPanel);
      }

      // Tinted Aerodynamic Visor Windscreen + Twin LED Projector Eyes
      var visor = new THREE.Mesh(
        getGeo("bike_visor", function () { return new THREE.BoxGeometry(0.34, 0.28, 0.06); }),
        M.glass
      );
      visor.position.set(0, 1.12, 0.72);
      visor.rotation.x = -0.58;

      var hl = new THREE.Mesh(
        getGeo("bike_hl", function () { return new THREE.BoxGeometry(0.32, 0.11, 0.08); }),
        M.headlight
      );
      hl.position.set(0, 0.88, 0.83);

      // USD Gold Front Forks + Clip-On Handlebars
      var forkGeo = getGeo("bike_fork", function () { return new THREE.CylinderGeometry(0.026, 0.022, 0.72, 8); });
      for (var fs = -1; fs <= 1; fs += 2) {
        var fk = new THREE.Mesh(forkGeo, M.setcGold);
        fk.position.set(fs * 0.12, 0.64, 0.64);
        fk.rotation.x = 0.34;
        root.add(fk);
      }
      var hbar = new THREE.Mesh(
        getGeo("bike_hbar", function () { return new THREE.CylinderGeometry(0.018, 0.018, 0.74, 8); }),
        M.darkTrim
      );
      hbar.rotation.z = Math.PI / 2;
      hbar.position.set(0, 1.02, 0.52);

      // Stepped Split Sport Seat + Sharp Tail Section + Rear TN 09 Plate
      var seat = new THREE.Mesh(
        getGeo("bike_seat", function () { return new THREE.BoxGeometry(0.32, 0.12, 0.74); }),
        M.seatMat
      );
      seat.position.set(0, 0.80, -0.34);
      var tail = new THREE.Mesh(
        getGeo("bike_tail", function () { return new THREE.BoxGeometry(0.28, 0.14, 0.54); }),
        bikePaint
      );
      tail.position.set(0, 0.84, -0.68);
      tail.rotation.x = 0.24;
      var tl = new THREE.Mesh(
        getGeo("bike_tl", function () { return new THREE.BoxGeometry(0.18, 0.07, 0.06); }),
        M.taillight
      );
      tl.position.set(0, 0.90, -0.94);

      var bPlate = new THREE.Mesh(
        getGeo("bike_plate", function () { return new THREE.PlaneGeometry(0.28, 0.11); }),
        new THREE.MeshBasicMaterial({ map: makePlateTex("TN 09 BK 2026", false) })
      );
      bPlate.position.set(0, 0.66, -0.96);
      bPlate.rotation.y = Math.PI;

      if (isNaked) visor.visible = false;
      if (isAdventure) {
        var adventureScreen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.40, 0.07), M.glassBlue);
        adventureScreen.position.set(0, 1.30, 0.70);
        adventureScreen.rotation.x = -0.42;
        var rearBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.46), M.darkTrim);
        rearBox.position.set(0, 1.12, -0.68);
        root.add(adventureScreen, rearBox);
      }
      root.add(engine, exhaust, tank, fairing, visor, hl, hbar, seat, tail, tl, bPlate);

      // Motorcycle realism pass: dual ventilated brake rotors, chain drive, rear sprocket,
      // mirrors, turn indicators, foot pegs and front suspension guards.
      var rotorMat = getMat("bike_brake_rotor", function () {
        return new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.30, metalness: 0.88 });
      });
      var rotorGeo = getGeo("bike_brake_rotor_geo", function () {
        var g = new THREE.CylinderGeometry(0.22, 0.22, 0.025, 24);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var sprocketGeo = getGeo("bike_sprocket_geo", function () {
        var g = new THREE.CylinderGeometry(0.14, 0.14, 0.035, 18);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var chainGeo = getGeo("bike_chain_geo", function () { return new THREE.BoxGeometry(0.035, 0.035, 0.86); });
      var chainMat = M.darkTrim;
      var pegGeo = getGeo("bike_footpeg_geo", function () { return new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8); });
      var mirrorStemGeo = getGeo("bike_mirror_stem_geo", function () { return new THREE.CylinderGeometry(0.012, 0.016, 0.30, 6); });
      var mirrorGlassGeo = getGeo("bike_mirror_glass_geo", function () { return new THREE.SphereGeometry(0.085, 12, 8); });
      for (var bSide = -1; bSide <= 1; bSide += 2) {
        var frontRotor = new THREE.Mesh(rotorGeo, rotorMat);
        frontRotor.position.set(bSide * 0.085, 0.33, 0.74);
        var rearRotor = new THREE.Mesh(rotorGeo, rotorMat);
        rearRotor.position.set(bSide * 0.085, 0.33, -0.72);
        var peg = new THREE.Mesh(pegGeo, M.chrome);
        peg.rotation.z = Math.PI / 2;
        peg.position.set(bSide * 0.22, 0.48, -0.02);
        var mirrorStem = new THREE.Mesh(mirrorStemGeo, M.darkTrim);
        mirrorStem.position.set(bSide * 0.27, 1.17, 0.46);
        mirrorStem.rotation.z = bSide * -0.46;
        var mirrorGlass = new THREE.Mesh(mirrorGlassGeo, M.glassBlue);
        mirrorGlass.position.set(bSide * 0.34, 1.30, 0.44);
        var frontIndicator = new THREE.Mesh(getGeo("bike_indicator_geo", function () { return new THREE.SphereGeometry(0.055, 10, 8); }), M.amberLight);
        frontIndicator.position.set(bSide * 0.24, 0.86, 0.82);
        root.add(frontRotor, rearRotor, peg, mirrorStem, mirrorGlass, frontIndicator);
      }
      var sprocket = new THREE.Mesh(sprocketGeo, M.rimDark);
      sprocket.position.set(0.16, 0.34, -0.72);
      var chain = new THREE.Mesh(chainGeo, chainMat);
      chain.position.set(0.17, 0.48, -0.30);
      chain.rotation.x = -0.08;
      var rearShock = new THREE.Mesh(getGeo("bike_rear_shock_geo", function () { return new THREE.CylinderGeometry(0.035, 0.035, 0.48, 8); }), M.setcGold);
      rearShock.position.set(0.13, 0.64, -0.44);
      rearShock.rotation.x = -0.50;
      root.add(sprocket, chain, rearShock);

      root.userData.wheels = wheels;
      root.userData.wheelRadius = 0.33;
      root.userData.vehicleClass = "motorcycle";
      return root;
    }

    // =========================================================================
    // 5. MODERN INDIAN GEARED MTB BICYCLE
    // =========================================================================
    function buildRealBicycle(frameColor) {
      var M = getSharedMaterials();
      var fMat = paintMat(frameColor || 0x10b981, true);
      var root = new THREE.Group();
      var wheels = [];

      var wGeo = getGeo("cyc_wheel", function () {
        var g = new THREE.TorusGeometry(0.35, 0.036, 8, 20);
        g.rotateY(Math.PI / 2);
        return g;
      });
      var hubGeo = getGeo("cyc_hub", function () {
        var g = new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var zPos = [0.60, -0.58];
      for (var i = 0; i < 2; i++) {
        var wg = new THREE.Group();
        wg.add(new THREE.Mesh(wGeo, M.tire), new THREE.Mesh(hubGeo, M.chrome));
        wg.position.set(0, 0.36, zPos[i]);
        root.add(wg);
        wheels.push(wg);
      }

      var tubeGeo = getGeo("cyc_tube", function () { return new THREE.CylinderGeometry(0.022, 0.022, 0.72, 7); });
      var topBar = new THREE.Mesh(tubeGeo, fMat);
      topBar.rotation.x = Math.PI / 2;
      topBar.position.set(0, 0.80, 0.06);
      var downBar = new THREE.Mesh(tubeGeo, fMat);
      downBar.rotation.x = 0.86;
      downBar.position.set(0, 0.56, 0.16);
      var seatTube = new THREE.Mesh(tubeGeo, fMat);
      seatTube.rotation.x = -0.22;
      seatTube.position.set(0, 0.64, -0.20);
      var fork = new THREE.Mesh(tubeGeo, M.darkTrim);
      fork.rotation.x = 0.30;
      fork.position.set(0, 0.64, 0.48);
      var hbar = new THREE.Mesh(
        getGeo("cyc_hbar", function () { return new THREE.CylinderGeometry(0.016, 0.016, 0.64, 7); }),
        M.darkTrim
      );
      hbar.rotation.z = Math.PI / 2;
      hbar.position.set(0, 0.96, 0.40);
      var saddle = new THREE.Mesh(
        getGeo("cyc_sad", function () { return new THREE.BoxGeometry(0.16, 0.06, 0.28); }),
        M.seatMat
      );
      saddle.position.set(0, 0.96, -0.26);

      root.add(topBar, downBar, seatTube, fork, hbar, saddle);
      root.userData.wheels = wheels;
      root.userData.wheelRadius = 0.35;
      return root;
    }

    // =========================================================================
    // 6. ICONIC TAMIL NADU YELLOW-BLACK BAJAJ RE AUTO-RICKSHAW
    // =========================================================================
    function buildRealTamilNaduAuto() {
      var M = getSharedMaterials();
      var root = new THREE.Group();
      var wheels = [];

      // Lower Yellow Sculpted Body
      var body = new THREE.Mesh(
        getGeo("auto_body", function () { return new THREE.BoxGeometry(1.36, 0.76, 2.38); }),
        M.autoYellow
      );
      body.position.set(0, 0.68, -0.10);
      // Curved Front Nose Cowl
      var nose = new THREE.Mesh(
        getGeo("auto_nose", function () { return new THREE.BoxGeometry(1.18, 0.92, 0.58); }),
        M.autoYellow
      );
      nose.position.set(0, 0.80, 1.12);
      // Glossy Black Canvas Roof Canopy
      var roof = new THREE.Mesh(
        getGeo("auto_roof", function () { return new THREE.BoxGeometry(1.38, 0.78, 2.24); }),
        M.autoRoof
      );
      roof.position.set(0, 1.44, -0.16);
      // Wrap-Around Front Windshield
      var ws = new THREE.Mesh(
        getGeo("auto_ws", function () { return new THREE.BoxGeometry(1.16, 0.56, 0.08); }),
        M.glassBlue
      );
      ws.position.set(0, 1.48, 1.04);
      ws.rotation.x = -0.16;
      // Round Front Headlamp + Yellow Commercial TN 09 Plate
      var hl = new THREE.Mesh(
        getGeo("auto_hl", function () { return new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10); }),
        M.headlight
      );
      hl.rotation.x = Math.PI / 2;
      hl.position.set(0, 0.72, 1.43);
      var plate = new THREE.Mesh(
        getGeo("auto_plate", function () { return new THREE.PlaneGeometry(0.46, 0.13); }),
        new THREE.MeshBasicMaterial({ map: makePlateTex("TN 09 AR 5142", true) })
      );
      plate.position.set(0, 0.44, 1.43);
      var rPlate = plate.clone();
      rPlate.position.set(0, 0.56, -1.32);
      rPlate.rotation.y = Math.PI;

      // 3 Wheels (1 front center, 2 rear)
      var fw = makeWheel(0.24, 0.14, false);
      fw.position.set(0, 0.24, 1.06);
      var rl = makeWheel(0.24, 0.14, false);
      rl.position.set(-0.62, 0.24, -0.82);
      var rr = makeWheel(0.24, 0.14, false);
      rr.position.set(0.62, 0.24, -0.82);
      wheels.push(fw, rl, rr);

      root.add(body, nose, roof, ws, hl, plate, rPlate, fw, rl, rr);
      root.userData.wheels = wheels;
      root.userData.wheelRadius = 0.24;
      return root;
    }

    // =========================================================================
    // 7. CURRENT INDIAN NATIONAL HIGHWAY 10-WHEELER LORRY (ASHOK LEYLAND STYLE)
    // =========================================================================
    function buildRealIndianLorry(cabColorHex, cargoHex) {
      var M = getSharedMaterials();
      var cabMat = paintMat(cabColorHex || 0xea580c, false);
      var root = new THREE.Group();
      var wheels = [];

      // Truck Cab (Front)
      var cab = new THREE.Mesh(
        getGeo("lor_cab", function () { return new THREE.BoxGeometry(2.48, 2.25, 2.55); }),
        cabMat
      );
      cab.position.set(0, 1.80, 3.95);
      var cabGlass = new THREE.Mesh(
        getGeo("lor_glass", function () { return new THREE.BoxGeometry(2.26, 0.88, 0.08); }),
        M.glass
      );
      cabGlass.position.set(0, 2.25, 5.24);
      var visor = new THREE.Mesh(
        getGeo("lor_vis", function () { return new THREE.BoxGeometry(2.44, 0.34, 0.24); }),
        M.setcGold
      );
      visor.position.set(0, 2.86, 5.26);
      var bullbar = new THREE.Mesh(
        getGeo("lor_bull", function () { return new THREE.BoxGeometry(2.54, 0.56, 0.26); }),
        M.chrome
      );
      bullbar.position.set(0, 0.96, 5.30);

      // Tall Cargo Container Body with Indian Highway Folk Stripes & HORN OK PLEASE Rear Board
      var sideMat = new THREE.MeshStandardMaterial({ map: makeLorrySideTex(cargoHex || "#9a3412"), roughness: 0.55, metalness: 0.12 });
      var rearMat = new THREE.MeshStandardMaterial({ map: makeLorryRearTex(), roughness: 0.45, metalness: 0.10 });
      var cargo = new THREE.Mesh(
        getGeo("lor_cargo", function () { return new THREE.BoxGeometry(2.60, 2.75, 7.65); }),
        [sideMat, sideMat, M.autoRoof, M.darkTrim, cabMat, rearMat]
      );
      cargo.position.set(0, 2.30, -1.35);

      var chassis = new THREE.Mesh(
        getGeo("lor_chas", function () { return new THREE.BoxGeometry(2.25, 0.44, 9.8); }),
        M.darkTrim
      );
      chassis.position.set(0, 0.82, 0.0);

      // Headlamps
      var hlGeo = getGeo("bus_hl", function () { return new THREE.BoxGeometry(0.46, 0.20, 0.08); });
      for (var s = -1; s <= 1; s += 2) {
        var hl = new THREE.Mesh(hlGeo, M.headlight);
        hl.position.set(s * 0.88, 1.04, 5.38);
        root.add(hl);
      }

      // 6 Heavy Lorry Wheels (Front Axle + Twin Rear Axles)
      var zPos = [4.0, -1.75, -3.25];
      for (var wi = 0; wi < zPos.length; wi++) {
        for (var ws = -1; ws <= 1; ws += 2) {
          var wh = makeWheel(0.56, 0.38, true);
          wh.position.set(ws * 1.24, 0.56, zPos[wi]);
          root.add(wh);
          wheels.push(wh);
        }
      }

      root.add(cab, cabGlass, visor, bullbar, cargo, chassis);
      root.userData.wheels = wheels;
      root.userData.wheelRadius = 0.56;
      return root;
    }

    // -------------------------------------------------------------------------
    // SWAP PLACEHOLDER GROUP WITH REAL CURRENT TAMIL NADU 3D VEHICLE (INSTANT!)
    // -------------------------------------------------------------------------
    function swapVehicleModel(targetGroup, builtMesh, keepWheelsRef, keepFrontSteersRef) {
      if (!targetGroup || !builtMesh) return;
      if (targetGroup.userData && targetGroup.userData.tnFleetApplied) return;
      targetGroup.userData = targetGroup.userData || {};
      targetGroup.userData.tnFleetApplied = true;

      for (var i = targetGroup.children.length - 1; i >= 0; i--) {
        targetGroup.remove(targetGroup.children[i]);
      }
      targetGroup.add(builtMesh);
      if (builtMesh.userData && builtMesh.userData.wheels) {
        targetGroup.userData.wheels = builtMesh.userData.wheels;
        targetGroup.userData.wheelRadius = builtMesh.userData.wheelRadius || 0.4;
        if (Array.isArray(keepWheelsRef)) {
          keepWheelsRef.length = 0;
          for (var w = 0; w < builtMesh.userData.wheels.length; w++) {
            keepWheelsRef.push(builtMesh.userData.wheels[w]);
          }
        }
      }
      targetGroup.userData.frontSteers = builtMesh.userData && builtMesh.userData.frontSteers
        ? builtMesh.userData.frontSteers
        : [];
      if (Array.isArray(keepFrontSteersRef)) {
        keepFrontSteersRef.length = 0;
        for (var fs = 0; fs < targetGroup.userData.frontSteers.length; fs++) {
          keepFrontSteersRef.push(targetGroup.userData.frontSteers[fs]);
        }
      }
    }

    var SETC_ROUTES = [
      { route: "CHENNAI ↔ NAGERCOIL", plate: "TN 01 AN 7420" },
      { route: "MADURAI ↔ CHENNAI", plate: "TN 01 AN 6184" },
      { route: "COIMBATORE ↔ CHENNAI", plate: "TN 01 AN 8932" },
      { route: "TRICHY ↔ NAGERCOIL", plate: "TN 01 AN 5509" },
      { route: "SALEM ↔ CHENNAI", plate: "TN 01 AN 4118" }
    ];
    var TNSTC_ROUTES = [
      { route: "12B • CENTRAL – MARINA", plate: "TN 01 N 8842" },
      { route: "21G • TAMBARAM – BROADWAY", plate: "TN 01 N 6320" },
      { route: "70A • KOYAMBEDU – AVADI", plate: "TN 01 N 7715" }
    ];
    var CAR_COLORS = [0xdc2626, 0x2563eb, 0xf8fafc, 0x111827, 0x059669, 0xf97316, 0x64748b, 0x7c3aed, 0x06b6d4, 0xeab308, 0xbe123c, 0x0f766e];
    var CAR_PLATES = ["TN 09 CX 4488", "TN 07 DL 9021", "TN 01 BH 3310", "TN 11 AK 7782", "TN 22 EF 1904", "TN 58 CD 6012"];
    var LORRY_CABS = [0xea580c, 0x0284c7, 0xb91c1c, 0x15803d];
    var LORRY_CARGO = ["#9a3412", "#1e3a8a", "#7f1d1d", "#14532d"];

    // Local production GLTF fleet. These are real authored vehicle meshes stored
    // with the app, not toy-like box-car substitutes or a single remote generic car.
    // The existing sculpted models remain as a fallback if a GLTF cannot be loaded.
    var REAL_VEHICLE_MODELS = {
      // Restore the detailed modern vehicle models that were used before the
      // local low-poly fallback regression. These are loaded asynchronously;
      // the authored PBR models remain visible if the network model is unavailable.
      car: "https://cdn.mint.gg/owned-artifacts/5a6547c9c1a21ec549545c3a577fa782acc6e908a39859fa0bea84382361804f",
      sports_sedan: "https://cdn.mint.gg/owned-artifacts/5a6547c9c1a21ec549545c3a577fa782acc6e908a39859fa0bea84382361804f",
      suv_bmw: "https://cdn.mint.gg/owned-artifacts/5a6547c9c1a21ec549545c3a577fa782acc6e908a39859fa0bea84382361804f",
      suv_luxury: "https://cdn.mint.gg/owned-artifacts/38b3b149411ead610c080575f6fa452e3200ccd548353f73524442b7cd57876b",
      city_taxi: "/assets/models/vehicles/city_taxi.gltf",
      city_van: "/assets/models/vehicles/city_van.gltf",
      police_car: "/assets/models/vehicles/police_car.gltf",
      delivery_truck: "/assets/models/vehicles/delivery_truck.gltf",
      bike: "https://cdn.mint.gg/owned-artifacts/1a489ccf8bd4dc23a1dadc56c7fd313bb452816738e3024137ea7582ff85206e",
      cycle: "/assets/models/vehicles/real_cycle.gltf",
      bus: "https://cdn.mint.gg/owned-artifacts/55d1ba0ef93fd0d248ca94af47f2950872775bb932b08aa0ba7915b820257b8c",
      setc_coach: "https://cdn.mint.gg/owned-artifacts/55d1ba0ef93fd0d248ca94af47f2950872775bb932b08aa0ba7915b820257b8c"
    };
    var gltfLoader = null;
    var dracoLoader = null;
    var gltfPromises = {};
    function getGltfLoader() {
      if (gltfLoader) return gltfLoader;
      if (!THREE.GLTFLoader) return null;
      gltfLoader = new THREE.GLTFLoader();
      // The locally bundled city fleet GLTFs use Draco mesh compression.
      // Attach the matching local decoder before loading any model.
      if (THREE.DRACOLoader && gltfLoader.setDRACOLoader) {
        dracoLoader = new THREE.DRACOLoader();
        dracoLoader.setDecoderPath("/assets/vendor/three-r128/draco/");
        dracoLoader.preload();
        gltfLoader.setDRACOLoader(dracoLoader);
      }
      return gltfLoader;
    }
    function loadRealVehicle(kind) {
      if (gltfPromises[kind]) return gltfPromises[kind];
      var loader = getGltfLoader();
      if (!loader || !REAL_VEHICLE_MODELS[kind]) return Promise.reject(new Error("GLTFLoader or model URL unavailable"));
      gltfPromises[kind] = new Promise(function (resolve, reject) {
        loader.load(REAL_VEHICLE_MODELS[kind], function (gltf) {
          if (!gltf || !gltf.scene) { reject(new Error("Empty GLB model: " + kind)); return; }
          resolve(gltf.scene);
        }, undefined, reject);
      }).catch(function (error) {
        // Do not cache a failed CDN request forever: a later vehicle spawn can retry.
        delete gltfPromises[kind];
        throw error;
      });
      return gltfPromises[kind];
    }
    function prepareRealVehicle(source, kind, paintColor) {
      var model = source.clone(true);
      model.traverse(function (node) {
        if (!node.isMesh) return;
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.material) {
          var sourceMats = Array.isArray(node.material) ? node.material : [node.material];
          var clonedMats = sourceMats.map(function (sourceMat) {
            if (!sourceMat) return sourceMat;
            var mat = sourceMat.clone();
            // Preserve authored single-sided surfaces; only glazing is made
            // double-sided by the finish pass. This avoids unnecessary overdraw.
            // Clone per vehicle so paint changes never leak into other traffic cars.
            if (paintColor != null && /paint|body/i.test(mat.name || "")) {
              if (mat.color && mat.color.setHex) mat.color.setHex(paintColor);
            }
            mat.needsUpdate = true;
            return mat;
          });
          node.material = Array.isArray(node.material) ? clonedMats : clonedMats[0];
        }
      });
      model.updateMatrixWorld(true);
      // Imported GLBs do not always name their exterior paint materials.
      // Recolour large lower body panels by their measured bounds as a fallback,
      // while explicitly excluding glazing, wheels, roof and trim.
      if (paintColor != null) {
        model.traverse(function (node) {
          if (!node.isMesh || !node.material) return;
          if (node.geometry && !node.geometry.boundingBox && node.geometry.computeBoundingBox) node.geometry.computeBoundingBox();
          var box = node.geometry && node.geometry.boundingBox ? node.geometry.boundingBox.clone() : null;
          if (!box) return;
          box.applyMatrix4(node.matrixWorld);
          var dims = new THREE.Vector3();
          var center = new THREE.Vector3();
          box.getSize(dims);
          box.getCenter(center);
          var label = String(node.name || "").toLowerCase();
          var looksLikeBody = dims.x > 0.90 && dims.z > 1.15 &&
            center.y > 0.20 && center.y < 1.28 &&
            !/glass|window|windshield|wheel|tire|tyre|roof|grille|bumper|trim|shadow/.test(label);
          if (!looksLikeBody && !/paint|body|exterior|car.?shell/.test(label)) return;
          var mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach(function (mat) {
            if (mat && mat.color && mat.color.setHex) {
              mat.color.setHex(paintColor);
              mat.needsUpdate = true;
            }
          });
        });
      }
      var bounds = new THREE.Box3().setFromObject(model);
      var size = new THREE.Vector3();
      var center = new THREE.Vector3();
      bounds.getSize(size);
      bounds.getCenter(center);
      if (!isFinite(size.x) || !isFinite(size.y) || !isFinite(size.z) || Math.max(size.x, size.y, size.z) <= 0) {
        throw new Error("Invalid vehicle model dimensions: " + kind);
      }
      var isCarModel = /^(car|sports_sedan|suv_bmw|suv_luxury|city_taxi|city_van|police_car)$/.test(kind);
      var isTruckModel = kind === "delivery_truck";
      var target = isCarModel ? new THREE.Vector3(1.92, 1.72, 4.55)
        : (kind === "bike" ? new THREE.Vector3(0.88, 1.35, 2.18)
          : (kind === "cycle" ? new THREE.Vector3(0.72, 1.30, 2.10)
            : (isTruckModel ? new THREE.Vector3(2.45, 3.1, 7.2) : new THREE.Vector3(2.55, 3.35, 11.4))));
      var scale = Math.min(target.x / size.x, target.y / size.y, target.z / size.z);
      model.scale.multiplyScalar(scale);
      model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      var root = new THREE.Group();
      root.add(model);
      root.userData.realGltfVehicle = true;
      root.userData.vehicleKind = kind;
      root.userData.wheels = [];
      root.userData.frontSteers = [];
      // Preserve animation hooks when the source GLB exposes separately named wheel meshes.
      model.traverse(function (node) {
        if (node.isMesh && /wheel|tire|tyre/i.test(node.name || "")) {
          root.userData.wheels.push(node);
          if (/front|steer/i.test(node.name || "")) root.userData.frontSteers.push(node);
        }
      });
      root.userData.wheelRadius = kind === "bike" ? 0.34 : (kind === "cycle" ? 0.35 : (isCarModel ? 0.42 : 0.48));
      return root;
    }
    function addPremiumMarqueSignature(targetGroup, ready, styleName) {
      if (styleName !== "bmw_suv" && styleName !== "benz_suv") return;
      ready.updateMatrixWorld(true);
      var frontZ = 1;
      var frontWheels = ready.userData.frontSteers || [];
      if (frontWheels.length) {
        var wheelPoint = new THREE.Vector3();
        frontWheels[0].getWorldPosition(wheelPoint);
        frontZ = wheelPoint.z >= 0 ? 1 : -1;
      }
      var z = frontZ * 2.27;
      var y = 0.76;
      var chrome = new THREE.MeshStandardMaterial({ color: 0xd7dde5, metalness: 0.9, roughness: 0.2 });
      var dark = new THREE.MeshStandardMaterial({ color: 0x10151d, metalness: 0.35, roughness: 0.5 });
      var signature = new THREE.Group();
      if (styleName === "bmw_suv") {
        for (var side = -1; side <= 1; side += 2) {
          var frame = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 0.045), chrome);
          frame.position.set(side * 0.19, y, z);
          var core = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.29, 0.05), dark);
          core.position.set(side * 0.19, y, z + frontZ * 0.026);
          signature.add(frame, core);
        }
      } else {
        var ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 24), chrome);
        ring.position.set(0, y, z);
        var hub = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), chrome);
        hub.position.set(0, y, z + frontZ * 0.025);
        signature.add(ring, hub);
        for (var ray = 0; ray < 3; ray++) {
          var spoke = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.20, 0.025), chrome);
          spoke.position.set(0, y, z + frontZ * 0.03);
          spoke.rotation.z = ray * (Math.PI * 2 / 3);
          signature.add(spoke);
        }
      }
      targetGroup.add(signature);
      targetGroup.userData.marqueSignature = signature;
    }

    function addPremiumBikeFinish(targetGroup, ready, styleName) {
      if (!targetGroup || !ready) return;
      var counts = { paint: 0, glass: 0, metal: 0, rubber: 0, lights: 0 };
      ready.updateMatrixWorld(true);
      ready.traverse(function (node) {
        if (!node.isMesh || !node.material) return;
        var nodeName = String(node.name || "").toLowerCase();
        var mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach(function (mat) {
          if (!mat) return;
          var matName = String(mat.name || "").toLowerCase();
          var texName = mat.map && mat.map.name ? String(mat.map.name).toLowerCase() : "";
          var label = nodeName + " " + matName + " " + texName;
          var glass = /wind.?screen|windscreen|visor|glass|screen/.test(label);
          var rubber = /tire|tyre|rubber|grip/.test(label);
          var lamp = /head.?light|headlamp|tail.?light|brake.?light|indicator|turn.?signal/.test(label);
          var metal = /chrome|metal|alloy|fork|frame|exhaust|disc|brake|chain|sprocket|rim|handlebar/.test(label);
          var paint = /paint|tank|fairing|cowl|fender|body|fuel/.test(label);
          if (glass) {
            mat.side = THREE.DoubleSide;
            mat.transparent = true;
            mat.opacity = Math.min(typeof mat.opacity === "number" ? mat.opacity : 0.48, 0.52);
            mat.depthWrite = false;
            if (!mat.map && mat.color) mat.color.set(0xb9e7f7);
            if ("metalness" in mat) mat.metalness = 0.025;
            if ("roughness" in mat) mat.roughness = 0.09;
            if ("envMapIntensity" in mat) mat.envMapIntensity = 1.2;
            if ("clearcoat" in mat) { mat.clearcoat = 1; mat.clearcoatRoughness = 0.045; }
            counts.glass++;
          } else if (rubber) {
            if ("roughness" in mat) mat.roughness = 0.9;
            if ("metalness" in mat) mat.metalness = 0.02;
            counts.rubber++;
          } else if (lamp) {
            if (mat.emissive && mat.emissive.set) {
              mat.emissive.set(/tail|brake/.test(label) ? 0xff263f : (/indicator|turn/.test(label) ? 0xffa51f : 0xe8f7ff));
              mat.emissiveIntensity = /tail|brake/.test(label) ? 0.55 : 0.38;
            }
            if ("roughness" in mat) mat.roughness = Math.min(typeof mat.roughness === "number" ? mat.roughness : 0.4, 0.2);
            counts.lights++;
          } else if (metal) {
            if ("metalness" in mat) mat.metalness = Math.max(typeof mat.metalness === "number" ? mat.metalness : 0, 0.78);
            if ("roughness" in mat) mat.roughness = Math.min(typeof mat.roughness === "number" ? mat.roughness : 0.5, 0.24);
            counts.metal++;
          } else if (paint) {
            if ("metalness" in mat) mat.metalness = Math.max(typeof mat.metalness === "number" ? mat.metalness : 0, 0.32);
            if ("roughness" in mat) mat.roughness = Math.min(typeof mat.roughness === "number" ? mat.roughness : 0.5, 0.29);
            if ("clearcoat" in mat) { mat.clearcoat = 0.92; mat.clearcoatRoughness = 0.07; }
            counts.paint++;
          }
          mat.needsUpdate = true;
        });
      });
      targetGroup.userData = targetGroup.userData || {};
      targetGroup.userData.vehicleDisplayName = styleName === "adventure" ? "Premium Adventure Motorcycle" : "Premium Sport Motorcycle";
      targetGroup.userData.finishPackage = "motorcycle-pbr-detail-v1";
      targetGroup.userData.finishMaterialCounts = counts;
      ready.userData.finishMaterialCounts = counts;
    }

    function addPremiumVehicleFinish(targetGroup, ready, kind, styleName) {
      if (!targetGroup || !ready) return;
      if (kind === "bike") {
        addPremiumBikeFinish(targetGroup, ready, styleName);
        return;
      }
      var isCar = /^(car|sports_sedan|suv_bmw|suv_luxury|city_taxi|city_van|police_car)$/.test(kind);
      if (!isCar) return;
      // Imported GLBs often ship with generic material names such as
      // "Material.004". Inspect both names and mesh placement so glass is
      // still finished correctly when the artist did not name the material.
      var glassCount = 0, paintCount = 0, trimCount = 0, wheelCount = 0;
      var plateCount = 0, handleCount = 0, mirrorCount = 0;
      ready.updateMatrixWorld(true);
      ready.traverse(function (node) {
        if (!node.isMesh || !node.material) return;
        if (node.geometry && !node.geometry.boundingBox && node.geometry.computeBoundingBox) node.geometry.computeBoundingBox();
        var box = node.geometry && node.geometry.boundingBox ? node.geometry.boundingBox.clone() : null;
        if (box) box.applyMatrix4(node.matrixWorld);
        var dims = box ? new THREE.Vector3() : null;
        var center = box ? new THREE.Vector3() : null;
        if (box) { box.getSize(dims); box.getCenter(center); }
        var nodeName = String(node.name || "").toLowerCase();
        if (/plate|registration|license/.test(nodeName)) plateCount++;
        if (/door.?handle|handle/.test(nodeName)) handleCount++;
        if (/mirror/.test(nodeName)) mirrorCount++;
        var wheelLike = /wheel|tire|tyre|rim/.test(nodeName) || (!!center && center.y < 0.52 && dims.x < 0.85 && dims.z < 0.85);
        if (wheelLike) wheelCount++;
        var mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach(function (mat) {
          if (!mat) return;
          var matName = String(mat.name || "").toLowerCase();
          var textureName = mat.map && mat.map.name ? String(mat.map.name).toLowerCase() : "";
          var label = nodeName + " " + matName + " " + textureName;
          var namedGlass = /glass|window|windshield|windscreen|visor|glazing/.test(label);
          var isHeadlamp = /head.?lamp|headlight|front.?light|drl/.test(label);
          var isTailLamp = /tail.?lamp|taillight|rear.?light|brake.?light/.test(label);
          var isIndicator = /indicator|turn.?signal|blinker/.test(label);
          var darkUpperPanel = !!center && center.y > 0.78 && center.y < 1.62 &&
            dims.x > 0.28 && dims.z > 0.12 && dims.y > 0.025 &&
            mat.color && ((mat.color.r + mat.color.g + mat.color.b) / 3) < 0.48 &&
            !wheelLike && !/roof|tyre|tire|rubber|grille|shadow/.test(label);
          if (wheelLike && !/rim|alloy|hub/.test(label)) {
            if ("roughness" in mat) mat.roughness = 0.88;
            if ("metalness" in mat) mat.metalness = 0.035;
          } else if (/rim|alloy|hub/.test(label)) {
            if ("roughness" in mat) mat.roughness = Math.min(typeof mat.roughness === "number" ? mat.roughness : 0.45, 0.24);
            if ("metalness" in mat) mat.metalness = Math.max(typeof mat.metalness === "number" ? mat.metalness : 0, 0.82);
          }
          if (namedGlass || darkUpperPanel) {
            mat.side = THREE.DoubleSide;
            mat.transparent = true;
            // Clear, light-blue automotive glazing; retain texture while
            // reducing tint so the cabin and driver are visible through it.
            mat.opacity = Math.min(typeof mat.opacity === "number" ? mat.opacity : 0.24, 0.24);
            mat.depthWrite = false;
            if (mat.color) mat.color.set(0xb9e7f7);
            if ("metalness" in mat) mat.metalness = 0.025;
            if ("roughness" in mat) mat.roughness = 0.085;
            if ("envMapIntensity" in mat) mat.envMapIntensity = 1.35;
            if ("clearcoat" in mat) { mat.clearcoat = 1; mat.clearcoatRoughness = 0.045; }
            glassCount++;
          } else if (/paint|body|exterior|car.?shell/.test(label) ||
            (!!center && dims.x > 0.9 && dims.z > 1.2 && center.y > 0.22 && center.y < 1.15 && !wheelLike)) {
            if ("metalness" in mat) mat.metalness = Math.max(mat.metalness || 0, 0.42);
            if ("roughness" in mat) mat.roughness = Math.min(mat.roughness || 0.5, 0.26);
            if ("clearcoat" in mat) { mat.clearcoat = 0.96; mat.clearcoatRoughness = 0.075; }
            paintCount++;
          } else if (isHeadlamp || isTailLamp || isIndicator) {
            // Make the factory light clusters read clearly in daylight and at night.
            if (mat.emissive && mat.emissive.set) {
              mat.emissive.set(isTailLamp ? 0xff263f : (isIndicator ? 0xffa51f : 0xdff5ff));
              mat.emissiveIntensity = isTailLamp ? 0.48 : (isIndicator ? 0.30 : 0.38);
            }
            if ("roughness" in mat) mat.roughness = Math.min(mat.roughness || 0.4, 0.22);
          } else if (/chrome|alloy|metal|trim|grille|rim|badge|emblem|handle/.test(label)) {
            if ("metalness" in mat) mat.metalness = Math.max(mat.metalness || 0, 0.82);
            if ("roughness" in mat) mat.roughness = Math.min(mat.roughness || 0.5, 0.22);
            trimCount++;
          }
          mat.needsUpdate = true;
        });
      });

      // Fill common exterior details only when the imported asset has no named
      // equivalent. This keeps the GLB's authored body intact while ensuring the
      // player car always has readable TN plates, handles and wing mirrors.
      var frontZ = 1;
      var frontWheels = ready.userData && ready.userData.frontSteers ? ready.userData.frontSteers : [];
      if (frontWheels.length) {
        var frontWheelPoint = new THREE.Vector3();
        frontWheels[0].getWorldPosition(frontWheelPoint);
        frontZ = frontWheelPoint.z >= 0 ? 1 : -1;
      }
      var detailOverlay = new THREE.Group();
      detailOverlay.name = "SheruPremiumExteriorDetails";
      if (plateCount === 0) {
        var plateMap = makePlateTex("TN 09 CX 4488", false);
        var plateMat = new THREE.MeshBasicMaterial({ map: plateMap, side: THREE.DoubleSide });
        var plateGeo = new THREE.PlaneGeometry(0.58, 0.145);
        var frontPlate = new THREE.Mesh(plateGeo, plateMat);
        frontPlate.position.set(0, 0.47, frontZ * 2.285);
        frontPlate.rotation.y = frontZ < 0 ? Math.PI : 0;
        var rearPlate = new THREE.Mesh(plateGeo, plateMat);
        rearPlate.position.set(0, 0.50, -frontZ * 2.285);
        rearPlate.rotation.y = frontZ > 0 ? Math.PI : 0;
        detailOverlay.add(frontPlate, rearPlate);
      }
      if (handleCount === 0) {
        var doorHandleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.18 });
        var doorHandleGeo = new THREE.BoxGeometry(0.045, 0.035, 0.18);
        [-1, 1].forEach(function (side) {
          [0.30, -0.72].forEach(function (z) {
            var doorHandle = new THREE.Mesh(doorHandleGeo, doorHandleMat);
            doorHandle.position.set(side * 0.975, 0.91, z);
            detailOverlay.add(doorHandle);
          });
        });
      }
      if (mirrorCount === 0) {
        var mirrorMat = new THREE.MeshStandardMaterial({ color: 0x18212d, metalness: 0.58, roughness: 0.22 });
        var mirrorGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xb9e7f7, metalness: 0.02, roughness: 0.12, transparent: true, opacity: 0.42, clearcoat: 1 });
        [-1, 1].forEach(function (side) {
          var stem = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.06), mirrorMat);
          stem.position.set(side * 0.94, 1.10, 0.63);
          var cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.18), mirrorMat);
          cap.position.set(side * 1.06, 1.14, 0.67);
          var glass = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.075, 0.12), mirrorGlassMat);
          glass.position.set(side * 1.174, 1.14, 0.67);
          detailOverlay.add(stem, cap, glass);
        });
      }
      if (detailOverlay.children.length) targetGroup.add(detailOverlay);

      targetGroup.userData = targetGroup.userData || {};
      var isBmw = styleName === "bmw_suv";
      targetGroup.userData.vehicleDisplayName = isBmw ? "BMW X5 M Sport" :
        (styleName === "benz_suv" ? "Mercedes-Benz GLE AMG Line" : "Premium SUV");
      targetGroup.userData.manufacturer = isBmw ? "BMW" : (styleName === "benz_suv" ? "Mercedes-Benz" : "Sheru City");
      targetGroup.userData.trim = isBmw ? "M Sport" : (styleName === "benz_suv" ? "AMG Line" : "Premium");
      targetGroup.userData.finishPackage = "adaptive-glass-clearcoat-chrome-trim-v2";
      targetGroup.userData.finishMaterialCounts = { glass: glassCount, paint: paintCount, trim: trimCount, wheels: wheelCount };
      ready.userData.finishMaterialCounts = targetGroup.userData.finishMaterialCounts;
    }
    function replaceWithRealGltf(targetGroup, kind, keepWheelsRef, keepFrontSteersRef, paintColor, styleName) {
      if (!targetGroup) return;
      loadRealVehicle(kind).then(function (source) {
        // Clone per vehicle; never share a mutable scene graph or paint material.
        var ready = prepareRealVehicle(source, kind, paintColor);
        for (var i = targetGroup.children.length - 1; i >= 0; i--) targetGroup.remove(targetGroup.children[i]);
        targetGroup.add(ready);
        addPremiumVehicleFinish(targetGroup, ready, kind, styleName);
        // Preserve the imported GLB's own grille, headlamps and brand details.
        // Do not overlay fixed-position square marque blocks on the front fascia.
        targetGroup.userData = targetGroup.userData || {};
        targetGroup.userData.tnFleetApplied = true;
        targetGroup.userData.realGltfVehicle = true;
        targetGroup.userData.wheels = ready.userData.wheels;
        targetGroup.userData.frontSteers = ready.userData.frontSteers;
        targetGroup.userData.wheelRadius = ready.userData.wheelRadius;
        // Preserve the imported model's own grille and badges; no floating
        // synthetic BMW/Mercedes blocks are added over the real front fascia.
        if (Array.isArray(keepWheelsRef)) {
          keepWheelsRef.length = 0;
          ready.userData.wheels.forEach(function (wheel) { keepWheelsRef.push(wheel); });
        }
        if (Array.isArray(keepFrontSteersRef)) {
          keepFrontSteersRef.length = 0;
          ready.userData.frontSteers.forEach(function (wheel) { keepFrontSteersRef.push(wheel); });
        }
      }).catch(function (error) {
        if (global.console && console.warn) console.warn("[Sheru City] Real " + kind + " GLB unavailable; keeping marque-specific PBR fallback.", error);
      });
    }

    function upgradePlayerCar(carGroup, carWheelsRef, colorHex, carFrontSteersRef, styleName) {
      // Keep the individually sculpted PBR model; do not overwrite it with one
      // generic downloaded sedan. Each selected premium marque has its own front.
      var style = styleName || "luxury_suv";
      var color = colorHex || (style === "benz_suv" ? 0x101820 : 0x064e3b);
      var mesh = buildRealIndianCar({ style: style, color: color, plate: "TN 09 CX 4488" });
      if (carGroup && carGroup.userData) carGroup.userData.tnFleetApplied = false;
      swapVehicleModel(carGroup, mesh, carWheelsRef, carFrontSteersRef);
      // Replace the toy-like local mesh with a textured realistic GLB.
      // BMW-style uses the black coupe crossover; Mercedes-style uses the
      // larger silver luxury SUV. Keep the selected model distinct.
      if (carGroup) carGroup.userData.vehicleKind = style;
      var selectedModel = style === "benz_suv" ? "suv_luxury" : "suv_bmw";
      replaceWithRealGltf(carGroup, selectedModel, carWheelsRef, carFrontSteersRef, color, style);
    }

    function setPlayerCarStyle(carGroup, carWheelsRef, styleName, carFrontSteersRef) {
      var palette = styleName === "benz_suv" ? 0x263342 : 0x0b5d43;
      upgradePlayerCar(carGroup, carWheelsRef, palette, carFrontSteersRef, styleName);
    }

    function upgradeAuthoredVehicle(targetGroup, styleName, colorHex) {
      if (!targetGroup) return;
      var style = styleName || "sedan";
      // These authored fleet meshes already contain their own marque-specific
      // body/front design. Do not replace every BMW, Mercedes and guard SUV with
      // the same generic GLB after creation.
      targetGroup.userData = targetGroup.userData || {};
      targetGroup.userData.vehicleKind = style;
      targetGroup.userData.paintColor = colorHex;
      targetGroup.userData.realisticAuthoredVehicle = true;
    }

    function upgradePlayerBike(bikeGroup, bikeWheelsRef) {
      // Use the full textured CC0 motorcycle GLB for the player, not the
      // simplified procedural blockout. Preserve the procedural bike if GLB
      // loading fails so the vehicle never disappears.
      var playerBikeColor = 0x0759d6; // vivid metallic blue with contrasting gold hardware
      var mesh = buildRealIndianBike(playerBikeColor, "sport");
      swapVehicleModel(bikeGroup, mesh, bikeWheelsRef);
      replaceWithRealGltf(bikeGroup, "bike", bikeWheelsRef, null, playerBikeColor, "sport");
    }

    function upgradePlayerCycle(cycleGroup, cycleWheelsRef) {
      var mesh = buildRealBicycle(0x10b981);
      swapVehicleModel(cycleGroup, mesh, cycleWheelsRef);
      replaceWithRealGltf(cycleGroup, "cycle", cycleWheelsRef, null);
    }

    function upgradePlayerSetcBus(busGroup) {
      // Replace the boxy procedural bus with the detailed intercity coach GLB.
      // Its blue coach body is retained as the SETC fleet base; keep the
      // detailed Tamil Nadu livery fallback available if the model cannot load.
      var mesh = buildRealSetcBus("CHENNAI ↔ NAGERCOIL", "TN 01 AN 7420");
      swapVehicleModel(busGroup, mesh, null);
      replaceWithRealGltf(busGroup, "setc_coach", null, null);
    }

    function upgradeTrafficVehicles(vehiclesArr) {
      if (!Array.isArray(vehiclesArr) || vehiclesArr.length === 0) return;
      for (var i = 0; i < vehiclesArr.length; i++) {
        var v = vehiclesArr[i];
        if (!v || !v.mesh) continue;
        var built = null;
        if (v.kind === "setc") {
          var sr = SETC_ROUTES[i % SETC_ROUTES.length];
          built = buildRealSetcBus(sr.route, sr.plate);
        } else if (v.kind === "bus") {
          var tr = TNSTC_ROUTES[i % TNSTC_ROUTES.length];
          built = buildRealTnstcBus(i % 2 === 0, tr.route, tr.plate);
        } else if (v.kind === "lorry") {
          built = buildRealIndianLorry(LORRY_CABS[i % LORRY_CABS.length], LORRY_CARGO[i % LORRY_CARGO.length]);
        } else if (v.kind === "auto") {
          built = buildRealTamilNaduAuto();
        } else if (v.kind === "bike" || v.kind === "motorcycle") {
          var bikeVariants = ["sport", "naked", "adventure"];
          var bikeColors = [0x111827, 0xdc2626, 0x2563eb, 0x047857, 0xf8fafc, 0xf97316, 0x7c3aed, 0x06b6d4, 0xeab308];
          built = buildRealIndianBike(bikeColors[i % bikeColors.length], bikeVariants[i % bikeVariants.length]);
        } else if (v.kind === "sedan") {
          var sedanStyle = (i % 2 === 0) ? "sport_sedan" : "sedan";
          built = buildRealIndianCar({ style: sedanStyle, color: CAR_COLORS[i % CAR_COLORS.length], plate: CAR_PLATES[i % CAR_PLATES.length] });
        } else if (v.kind === "suv") {
          var suvStyle = (i % 2 === 0) ? "bmw_suv" : "benz_suv";
          built = buildRealIndianCar({ style: suvStyle, color: CAR_COLORS[i % CAR_COLORS.length], plate: CAR_PLATES[i % CAR_PLATES.length] });
        } else {
          var trafficStyles = ["bmw_suv", "benz_suv", "sport_sedan", "guard_suv", "suv", "sedan"];
          var st = trafficStyles[i % trafficStyles.length];
          built = buildRealIndianCar({ style: st, color: CAR_COLORS[i % CAR_COLORS.length], plate: CAR_PLATES[i % CAR_PLATES.length] });
        }
        swapVehicleModel(v.mesh, built, null);
        // Use the authored local models for everyday traffic, with varied body
        // silhouettes and paint. The hand-built model remains the safe fallback.
        var trafficPaint = v.color != null ? v.color : CAR_COLORS[i % CAR_COLORS.length];
        if (v.kind === "setc" || v.kind === "bus") {
          replaceWithRealGltf(v.mesh, v.kind === "setc" ? "setc_coach" : "bus", null, null);
        } else if (v.kind === "suv") {
          replaceWithRealGltf(v.mesh, "suv_luxury", null, null, trafficPaint);
        } else if (v.kind === "sedan" || v.kind === "car") {
          replaceWithRealGltf(v.mesh, i % 3 === 0 ? "sports_sedan" : (i % 3 === 1 ? "city_taxi" : "city_van"), null, null, trafficPaint);
        } else if (v.kind === "taxi") {
          replaceWithRealGltf(v.mesh, "city_taxi", null, null, trafficPaint);
        } else if (v.kind === "van") {
          replaceWithRealGltf(v.mesh, "city_van", null, null, trafficPaint);
        } else if (v.kind === "police") {
          replaceWithRealGltf(v.mesh, "police_car", null, null, trafficPaint);
        }
      }
    }

    return {
      buildRealSetcBus: buildRealSetcBus,
      buildRealTnstcBus: buildRealTnstcBus,
      buildRealIndianCar: buildRealIndianCar,
      buildRealIndianBike: buildRealIndianBike,
      buildRealBicycle: buildRealBicycle,
      buildRealTamilNaduAuto: buildRealTamilNaduAuto,
      buildRealIndianLorry: buildRealIndianLorry,
      upgradePlayerCar: upgradePlayerCar,
      setPlayerCarStyle: setPlayerCarStyle,
      upgradeAuthoredVehicle: upgradeAuthoredVehicle,
      upgradePlayerBike: upgradePlayerBike,
      upgradePlayerCycle: upgradePlayerCycle,
      upgradePlayerSetcBus: upgradePlayerSetcBus,
      upgradeTrafficVehicles: upgradeTrafficVehicles
    };
  }

  global.createSheruVehicleSystem = createSheruVehicleSystem;
})(typeof window !== "undefined" ? window : globalThis);
