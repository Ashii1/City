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
        glass: getMat("glass", function () { return new THREE.MeshPhysicalMaterial({ color: 0xb9e7f7, roughness: 0.06, metalness: 0.02, clearcoat: 1, clearcoatRoughness: 0.04, transmission: 0.28, transparent: true, opacity: 0.20, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.25 }); }),
        glassBlue: getMat("glassBlue", function () { return new THREE.MeshPhysicalMaterial({ color: 0x9fd8ef, roughness: 0.08, metalness: 0.02, clearcoat: 1, transmission: 0.24, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }); }),
        headlight: getMat("headlight", function () { return new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef9c3, emissiveIntensity: 1.65, roughness: 0.1 }); }),
        drl: getMat("drl", function () { return new THREE.MeshBasicMaterial({ color: 0xf0f9ff }); }),
        taillight: getMat("taillight", function () { return new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5, roughness: 0.18 }); }),
        amberLight: getMat("amberLight", function () { return new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.35, roughness: 0.2 }); }),
        whiteBody: getMat("whiteBody", function () { return new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.18 }); }),
        setcBlue: getMat("setcBlue", function () { return new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.28, metalness: 0.25 }); }),
        setcCyan: getMat("setcCyan", function () { return new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.30, metalness: 0.22 }); }),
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

      // Transparent panoramic glass window band (reveals real 3D cabin seats & aisle inside)
      ctx.clearRect(24, 26, 976, 130);
      var wg = ctx.createLinearGradient(0, 24, 0, 158);
      wg.addColorStop(0, "rgba(186, 230, 253, 0.30)");
      wg.addColorStop(0.35, "rgba(147, 210, 245, 0.16)");
      wg.addColorStop(0.70, "rgba(125, 195, 230, 0.14)");
      wg.addColorStop(1, "rgba(15, 23, 42, 0.24)");
      ctx.fillStyle = wg;
      ctx.fillRect(24, 26, 976, 130);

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

      // Red Tamil Nadu SETC Sweeping Crimson + Bright Red + Saffron Wave
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(0, 224);
      ctx.bezierCurveTo(280, 174, 620, 258, 1024, 198);
      ctx.lineTo(1024, 384);
      ctx.lineTo(0, 384);
      ctx.closePath();
      ctx.fill();

      // Dynamic Bright-Red secondary wave ribbon
      ctx.fillStyle = "#dc2626";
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
      ctx.fillStyle = "#b91c1c";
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
      ctx.fillStyle = "#b91c1c";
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

      // Transparent TNSTC sliding bus windows with aluminum guard rails & mullions
      ctx.clearRect(32, 32, 960, 130);
      var twg = ctx.createLinearGradient(0, 30, 0, 164);
      twg.addColorStop(0, "rgba(186, 230, 253, 0.28)");
      twg.addColorStop(0.5, "rgba(147, 210, 245, 0.15)");
      twg.addColorStop(1, "rgba(15, 23, 42, 0.22)");
      ctx.fillStyle = twg;
      ctx.fillRect(32, 32, 960, 130);

      ctx.fillStyle = "#cbd5e1";
      for (var wx = 124; wx < 984; wx += 96) {
        ctx.fillRect(wx, 30, 6, 134);
      }
      // Horizontal twin aluminum window guard rails (iconic TNSTC town bus feature!)
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.fillRect(30, 114, 964, 4);
      ctx.fillRect(30, 136, 964, 4);

      // Lower body authentic livery (red for express buses)
      ctx.fillStyle = isPinkTown ? "#db2777" : "#dc2626";
      ctx.fillRect(0, 176, 1024, 208);
      ctx.fillStyle = isPinkTown ? "#fbcfe8" : "#facc15";
      ctx.fillRect(0, 176, 1024, 16);
      ctx.fillStyle = isPinkTown ? "#9d174d" : "#991b1b";
      ctx.fillRect(0, 334, 1024, 50);

      // Gopuram Emblem on left
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(88, 266, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isPinkTown ? "#db2777" : "#b91c1c";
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
      var mainBg = isSetc ? "#b91c1c" : (isPink ? "#db2777" : "#dc2626");
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 512, 220);
      ctx.fillStyle = mainBg;
      ctx.fillRect(0, 215, 512, 297);

      // Accent wave / band
      ctx.fillStyle = isSetc ? "#f59e0b" : (isPink ? "#fbcfe8" : "#facc15");
      ctx.fillRect(0, 206, 512, 16);

      // Transparent rear emergency glass
      ctx.clearRect(44, 44, 424, 134);
      ctx.fillStyle = "rgba(155, 218, 245, 0.22)";
      ctx.fillRect(44, 44, 424, 134);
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
        return new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.24, metalness: 0.20, transparent: true, side: THREE.DoubleSide });
      });
      var rearMat = getMat("setc_rear_mat_hd", function () {
        return new THREE.MeshStandardMaterial({ map: makeBusRearTex("setc"), roughness: 0.28, metalness: 0.16, transparent: true, side: THREE.DoubleSide });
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
        return new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.30, metalness: 0.15, transparent: true, side: THREE.DoubleSide });
      });
      var rearMat = getMat(isPinkTown ? "tnstc_rear_pink" : "tnstc_rear_blue", function () {
        return new THREE.MeshStandardMaterial({ map: makeBusRearTex(isPinkTown ? "pink" : "blue"), roughness: 0.32, metalness: 0.12, transparent: true, side: THREE.DoubleSide });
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
      ferrari_car: "/assets/models/vehicles/ferrari_car.glb",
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
    var LOCAL_FALLBACK_MODELS = {
      car: "/assets/models/vehicles/sports_sedan.gltf",
      sports_sedan: "/assets/models/vehicles/sports_sedan.gltf",
      ferrari_car: "/assets/models/vehicles/ferrari_car.glb",
      suv_bmw: "/assets/models/vehicles/suv_luxury.gltf",
      suv_luxury: "/assets/models/vehicles/suv_luxury.gltf",
      city_van: "/assets/models/vehicles/city_van.gltf",
      delivery_truck: "/assets/models/vehicles/delivery_truck.gltf"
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
    function loadGltfUrl(loader, url, kind) {
      return new Promise(function (resolve, reject) {
        loader.load(url, function (gltf) {
          if (!gltf || !gltf.scene) { reject(new Error("Empty GLB model: " + kind)); return; }
          resolve(gltf.scene);
        }, undefined, reject);
      });
    }
    function loadRealVehicle(kind) {
      if (gltfPromises[kind]) return gltfPromises[kind];
      var loader = getGltfLoader();
      if (!loader || !REAL_VEHICLE_MODELS[kind]) return Promise.reject(new Error("GLTFLoader or model URL unavailable"));
      gltfPromises[kind] = loadGltfUrl(loader, REAL_VEHICLE_MODELS[kind], kind).catch(function (err) {
        var fallbackUrl = LOCAL_FALLBACK_MODELS[kind];
        if (fallbackUrl && fallbackUrl !== REAL_VEHICLE_MODELS[kind]) {
          return loadGltfUrl(loader, fallbackUrl, kind);
        }
        throw err;
      }).catch(function (error) {
        // Do not cache a failed CDN request forever: a later vehicle spawn can retry.
        delete gltfPromises[kind];
        throw error;
      });
      return gltfPromises[kind];
    }
    var vehiclePixelAtlasCache = new Map();
    function copyTextureSettings(dst, src, defaultEncoding) {
      dst.flipY = src.flipY;
      dst.encoding = src.encoding || defaultEncoding || THREE.sRGBEncoding;
      dst.wrapS = src.wrapS;
      dst.wrapT = src.wrapT;
      if (src.repeat) dst.repeat.copy(src.repeat);
      if (src.offset) dst.offset.copy(src.offset);
      if (src.center) dst.center.copy(src.center);
      dst.rotation = src.rotation || 0;
      dst.minFilter = src.minFilter;
      dst.magFilter = src.magFilter;
      dst.anisotropy = src.anisotropy || 1;
      dst.needsUpdate = true;
    }
    function buildUvWindowZoneMask(origGeo, kind, flipY, maskSize) {
      var pos = origGeo.attributes && origGeo.attributes.position;
      var uv = origGeo.attributes && origGeo.attributes.uv;
      var nrm = origGeo.attributes && origGeo.attributes.normal;
      var idxAttr = origGeo.index;
      if (!pos || !uv || !nrm || !idxAttr) return null;
      if (!origGeo.boundingBox) origGeo.computeBoundingBox();
      var bb = origGeo.boundingBox;
      var yMin = bb.min.y;
      var ySpan = bb.max.y - yMin;
      var zMin = bb.min.z;
      var zSpan = bb.max.z - zMin;
      var zMid = (bb.min.z + bb.max.z) * 0.5;
      var xMid = (bb.min.x + bb.max.x) * 0.5;
      if (!isFinite(ySpan) || ySpan <= 0.0001 || !isFinite(zSpan) || zSpan <= 0.0001) return null;

      // Measure mid-body max |X| so protruding side mirrors are excluded from glass cutout
      var midBodyMaxX = 0;
      for (var vi = 0; vi < pos.count; vi++) {
        var vz = pos.getZ(vi);
        if (Math.abs(vz - zMid) < zSpan * 0.30) {
          var ax = Math.abs(pos.getX(vi) - xMid);
          if (ax > midBodyMaxX) midBodyMaxX = ax;
        }
      }
      if (midBodyMaxX <= 0.0001) midBodyMaxX = (bb.max.x - bb.min.x) * 0.5;

      var isBusKind = kind === "bus" || kind === "setc_coach";
      var isLuxurySuv = kind === "suv_luxury";
      var isDarkSuv = kind === "suv_bmw" || kind === "car" || kind === "sports_sedan";
      if (!isBusKind && !isLuxurySuv && !isDarkSuv) return null;

      var canvas = document.createElement("canvas");
      canvas.width = maskSize;
      canvas.height = maskSize;
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, maskSize, maskSize);
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";

      var idxArr = idxAttr.array;
      var triCount = Math.floor(idxArr.length / 3);
      var zoneTris = 0;
      for (var t = 0; t < triCount; t++) {
        var i0 = idxArr[t * 3];
        var i1 = idxArr[t * 3 + 1];
        var i2 = idxArr[t * 3 + 2];
        var cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3 - xMid;
        var cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
        var cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
        var ny = (cy - yMin) / ySpan;
        var nzNorm = (cz - zMin) / zSpan;
        var nx = (nrm.getX(i0) + nrm.getX(i1) + nrm.getX(i2)) / 3;
        var nyn = (nrm.getY(i0) + nrm.getY(i1) + nrm.getY(i2)) / 3;
        var nz = (nrm.getZ(i0) + nrm.getZ(i1) + nrm.getZ(i2)) / 3;
        var nLen = Math.sqrt(nx * nx + nyn * nyn + nz * nz) || 1;
        var absNyn = Math.abs(nyn) / nLen;
        var inZone = false;
        var isFront = false;
        var isDoor = false;
        if (isBusKind) {
          // Huge panoramic Volvo 9600 front windshield aperture (Y=[1.26..2.87], X=[-0.95..+0.95])
          isFront = (nz / nLen) > 0.36 && nzNorm > 0.78 &&
            ny > 0.376 && ny < 0.858 && Math.abs(cx) < midBodyMaxX * 0.90;
          // Panoramic rear back-glass aperture on EVERY bus (Y=[1.88..2.84], X=[-0.92..+0.92])
          var isRearWin = !isFront && (nz / nLen) < -0.36 && nzNorm < 0.14 &&
            ny > 0.558 && ny < 0.855 && Math.abs(cx) < midBodyMaxX * 0.89;
          if (isRearWin) isFront = true;
          var absNxn = Math.abs(nx) / nLen;
          // Front overhang left & right coach entry door apertures (Z=[3.22..4.10], Y=[0.34..2.58])
          isDoor = !isFront && absNxn > 0.58 && absNyn < 0.35 &&
            Math.abs(cx) > midBodyMaxX * 0.84 && Math.abs(cx) <= midBodyMaxX * 1.035 &&
            ny > 0.102 && ny < 0.772 && nzNorm > 0.847 && nzNorm < 0.942;
          inZone = isFront || isDoor || (ny > 0.43 && ny < 0.89 && absNyn < 0.65 && Math.abs(cx) <= midBodyMaxX * 1.035);
        } else if (isLuxurySuv) {
          var absNxnS = Math.abs(nx) / nLen;
          isFront = (nz / nLen) > 0.34 && ny > 0.562 && ny < 0.865 && Math.abs(cx) < midBodyMaxX * 0.77 && nzNorm > 0.45 && nzNorm < 0.78;
          var isRearS = !isFront && (nz / nLen) < -0.34 && ny > 0.58 && ny < 0.86 && Math.abs(cx) < midBodyMaxX * 0.73 && nzNorm < 0.18;
          if (isRearS) isFront = true;
          var isSideS = !isFront && absNxnS > 0.46 && ny > 0.575 && ny < 0.848 && nzNorm > 0.12 && nzNorm < 0.67;
          inZone = (isFront || isSideS) && absNyn < 0.78 && Math.abs(cx) <= midBodyMaxX * 1.04;
        } else if (isDarkSuv) {
          var absNxnD = Math.abs(nx) / nLen;
          isFront = (nz / nLen) > 0.34 && ny > 0.565 && ny < 0.865 && Math.abs(cx) < midBodyMaxX * 0.77 && nzNorm > 0.45 && nzNorm < 0.78;
          var isRearD = !isFront && (nz / nLen) < -0.34 && ny > 0.58 && ny < 0.86 && Math.abs(cx) < midBodyMaxX * 0.73 && nzNorm < 0.18;
          if (isRearD) isFront = true;
          var isSideD = !isFront && absNxnD > 0.46 && ny > 0.575 && ny < 0.848 && nzNorm > 0.12 && nzNorm < 0.67;
          inZone = (isFront || isSideD) && absNyn < 0.76 && Math.abs(cx) <= midBodyMaxX * 1.04;
        }
        if (!inZone) continue;
        zoneTris++;
        var u0 = (((uv.getX(i0) % 1) + 1) % 1) * maskSize;
        var v0 = (flipY ? (1 - (((uv.getY(i0) % 1) + 1) % 1)) : (((uv.getY(i0) % 1) + 1) % 1)) * maskSize;
        var u1 = (((uv.getX(i1) % 1) + 1) % 1) * maskSize;
        var v1 = (flipY ? (1 - (((uv.getY(i1) % 1) + 1) % 1)) : (((uv.getY(i1) % 1) + 1) % 1)) * maskSize;
        var u2 = (((uv.getX(i2) % 1) + 1) % 1) * maskSize;
        var v2 = (flipY ? (1 - (((uv.getY(i2) % 1) + 1) % 1)) : (((uv.getY(i2) % 1) + 1) % 1)) * maskSize;
        // Skip UV-seam wrap-around triangles
        if (Math.abs(u0 - u1) > maskSize * 0.4 || Math.abs(u1 - u2) > maskSize * 0.4 ||
            Math.abs(v0 - v1) > maskSize * 0.4 || Math.abs(v1 - v2) > maskSize * 0.4) continue;
        var col = isDoor ? "#0000ff" : (isFront ? "#ff0000" : "#00ff00");
        ctx.fillStyle = col;
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(u0, v0);
        ctx.lineTo(u1, v1);
        ctx.lineTo(u2, v2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (zoneTris < 30) return null;
      return { data: ctx.getImageData(0, 0, maskSize, maskSize).data, size: maskSize };
    }
    function sampleOrmRoughness(roughTex, size) {
      if (!roughTex || !roughTex.image) return null;
      var img = roughTex.image;
      var sw = img.naturalWidth || img.videoWidth || img.width || 0;
      var sh = img.naturalHeight || img.videoHeight || img.height || 0;
      if (!sw || !sh) return null;
      try {
        var canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, size, size);
        return { data: ctx.getImageData(0, 0, size, size).data, size: size };
      } catch (e) {
        return null;
      }
    }
    var BUS_COLOR_PRESETS = [
      { id: "scarlet", name: "Racing Red", hex: 0xdc1420, css: "#dc2626", rgb: [224, 22, 34], curtain: 0x7f1d1d, isLight: false, isDark: false },
      { id: "violet", name: "Royal Violet", hex: 0x6d28d9, css: "#7c3aed", rgb: [118, 42, 224], curtain: 0x5b21b6, isLight: false, isDark: false },
      { id: "emerald", name: "Peacock Emerald", hex: 0x059669, css: "#10b981", rgb: [12, 154, 108], curtain: 0x065f46, isLight: false, isDark: false },
      { id: "sunset", name: "Sunset Orange", hex: 0xea580c, css: "#f97316", rgb: [232, 92, 16], curtain: 0x9a3412, isLight: false, isDark: false },
      { id: "cobalt", name: "Electric Blue", hex: 0x1d4ed8, css: "#2563eb", rgb: [28, 92, 226], curtain: 0x1e3a8a, isLight: false, isDark: false },
      { id: "magenta", name: "Neon Magenta", hex: 0xdb2777, css: "#ec4899", rgb: [216, 36, 122], curtain: 0x831843, isLight: false, isDark: false },
      { id: "obsidian", name: "Midnight Black", hex: 0x181c24, css: "#1e293b", rgb: [28, 34, 46], curtain: 0x0f172a, isLight: false, isDark: true },
      { id: "pearl", name: "Pearl White", hex: 0xe8edf4, css: "#f1f5f9", rgb: [232, 238, 246], curtain: 0x1e293b, isLight: true, isDark: false },
      { id: "crimson", name: "Ruby Crimson", hex: 0x921424, css: "#b91c1c", rgb: [146, 20, 36], curtain: 0x881337, isLight: false, isDark: false },
      { id: "tnstc_yellow", name: "TNSTC Yellow", hex: 0xf5c410, css: "#facc15", rgb: [246, 198, 16], curtain: 0x334155, isLight: false, isDark: false },
      { id: "tnstc_covai_blue", name: "Kovai Sky Blue", hex: 0x5b8be6, css: "#5b8be6", rgb: [91, 139, 230], curtain: 0x1e3a8a, isLight: false, isDark: false }
    ];
    // 10 distinct colorful & multi-light South Indian Private Luxury Tourist Volvo coaches for AI highway & city road traffic!
    var PRIVATE_ROAD_FLEET = [
      { id: "kallada", brand: "KALLADA", script: "Kallada", initial: "K", noseName: "G4 LUXURY", routeL: "ERNAKULAM", routeR: "CHENNAI", paintHex: 0x1d4ed8, lightPalette: [0x38bdf8, 0xf43f5e, 0xfacc15, 0x22d3ee], devilA: 0x38bdf8, devilB: 0xf43f5e, fogHex: 0xfacc15, rimHex: 0xfacc15, stripeCss: "#ffffff" },
      { id: "parveen", brand: "PARVEEN", script: "Parveen", initial: "P", noseName: "ROYAL CLASS", routeL: "CHENNAI", routeR: "MADURAI", paintHex: 0x059669, lightPalette: [0x84cc16, 0xfacc15, 0x22d3ee, 0x34d399], devilA: 0x84cc16, devilB: 0xfacc15, fogHex: 0x38bdf8, rimHex: 0xfde047, stripeCss: "#fef08a" },
      { id: "srm", brand: "SRM TRAVELS", script: "SRM", initial: "S", noseName: "SUPREME", routeL: "CHENNAI", routeR: "TRICHY", paintHex: 0xea580c, lightPalette: [0xec4899, 0x38bdf8, 0xfacc15, 0xfb7185], devilA: 0xf97316, devilB: 0xec4899, fogHex: 0xfef08a, rimHex: 0xf8fafc, stripeCss: "#ffffff" },
      { id: "ybm", brand: "YBM TRAVELS", script: "YBM", initial: "Y", noseName: "EMPEROR", routeL: "COIMBATORE", routeR: "CHENNAI", paintHex: 0x6d28d9, lightPalette: [0xf472b6, 0x22d3ee, 0xa855f7, 0xfacc15], devilA: 0xc084fc, devilB: 0x22d3ee, fogHex: 0xfacc15, rimHex: 0xfacc15, stripeCss: "#fde047" },
      { id: "kpn", brand: "KPN TRAVELS", script: "K.P.N.", initial: "K", noseName: "KING LINER", routeL: "SALEM", routeR: "CHENNAI", paintHex: 0xdb2777, lightPalette: [0x3b82f6, 0xfacc15, 0x22d3ee, 0xf472b6], devilA: 0x38bdf8, devilB: 0xf472b6, fogHex: 0xfacc15, rimHex: 0xfde047, stripeCss: "#ffffff" },
      { id: "rathimeena", brand: "RATHIMEENA", script: "Rathimeena", initial: "R", noseName: "MAJESTIC", routeL: "THANJAVUR", routeR: "CHENNAI", paintHex: 0x0d9488, lightPalette: [0xfb7185, 0xfacc15, 0x22d3ee, 0xd946ef], devilA: 0x22d3ee, devilB: 0xfacc15, fogHex: 0xfacc15, rimHex: 0xfacc15, stripeCss: "#ffffff" },
      { id: "hebron", brand: "HEBRON", script: "Hebron", initial: "H", noseName: "BLACK PEARL", routeL: "BENGALURU", routeR: "CHENNAI", paintHex: 0x181c24, lightPalette: [0x22d3ee, 0xa855f7, 0xec4899, 0xfacc15], devilA: 0x22d3ee, devilB: 0xa855f7, fogHex: 0xfacc15, rimHex: 0xfacc15, stripeCss: "#38bdf8" },
      { id: "tat", brand: "TAT TRAVELS", script: "T.A.T.", initial: "T", noseName: "WHITE TIGER", routeL: "TIRUNELVELI", routeR: "CHENNAI", paintHex: 0xe8edf4, lightPalette: [0x2563eb, 0xec4899, 0x06b6d4, 0xf59e0b], devilA: 0x2563eb, devilB: 0xef4444, fogHex: 0x38bdf8, rimHex: 0xef4444, stripeCss: "#dc2626" },
      { id: "krithika_ai", brand: "KRITHIKA", script: "Krithika", initial: "K", noseName: "MAXXIMILIAN", routeL: "KOZHIKODE", routeR: "KOTTAYAM", paintHex: 0xdc1420, lightPalette: [0x2563eb, 0x9333ea, 0x38bdf8, 0xfacc15], devilA: 0x3b82f6, devilB: 0xa855f7, fogHex: 0xfacc15, rimHex: 0xfacc15, stripeCss: "#ffffff" },
      { id: "vetri", brand: "VETRI TRAVELS", script: "Vetri", initial: "V", noseName: "GOLD CROWN", routeL: "NAGERCOIL", routeR: "CHENNAI", paintHex: 0xd97706, lightPalette: [0x22d3ee, 0x7c3aed, 0xec4899, 0x60a5fa], devilA: 0x22d3ee, devilB: 0x7c3aed, fogHex: 0xe0f2fe, rimHex: 0xf8fafc, stripeCss: "#ffffff" }
    ];
    function resolveBusColorPreset(busVariant, customPaintHex) {
      var targetHex = customPaintHex != null
        ? customPaintHex
        : (busVariant === "volvo_private"
          ? 0xdc1420
          : (busVariant === "tnstc_yellow_local"
            ? 0xf5c410
            : (busVariant === "tnstc_blue_covai"
              ? 0x5b8be6
              : (busVariant === "volvo_tn" ? 0x921424 : 0x1056b6))));
      for (var i = 0; i < BUS_COLOR_PRESETS.length; i++) {
        if (BUS_COLOR_PRESETS[i].hex === targetHex) return BUS_COLOR_PRESETS[i];
      }
      var cr = (targetHex >> 16) & 255;
      var cg = (targetHex >> 8) & 255;
      var cb = targetHex & 255;
      var sum = cr + cg + cb;
      return {
        id: "hex_" + targetHex.toString(16),
        name: "Custom",
        hex: targetHex,
        css: "#" + ("000000" + targetHex.toString(16)).slice(-6),
        rgb: [cr, cg, cb],
        curtain: busVariant === "volvo_tn" ? 0x881337 : (busVariant === "volvo_private" ? 0x7f1d1d : 0x1d4ed8),
        isLight: sum > 610,
        isDark: sum < 140
      };
    }
    function buildVehiclePixelGlassAndPaintAtlas(origGeo, mat, kind, busVariant, customPaintHex) {
      var origTex = mat.map;
      if (!origTex || !origTex.image) return null;
      var isBusKind = kind === "bus" || kind === "setc_coach";
      var variantKey = isBusKind ? (busVariant || "tnstc_traffic") : "std";
      var busColorInfo = isBusKind ? resolveBusColorPreset(variantKey, customPaintHex) : null;
      var colorKey = busColorInfo ? ("c_" + busColorInfo.hex.toString(16)) : "std";
      var cacheKey = kind + ":" + variantKey + ":" + colorKey + ":" + (origTex.uuid || "tex") + ":" + (origGeo ? origGeo.uuid : "geo");
      if (vehiclePixelAtlasCache.has(cacheKey)) return vehiclePixelAtlasCache.get(cacheKey);
      var img = origTex.image;
      var srcW = img.naturalWidth || img.videoWidth || img.width || 0;
      var srcH = img.naturalHeight || img.videoHeight || img.height || 0;
      if (!srcW || !srcH) return null;

      var isLuxurySuv = kind === "suv_luxury";
      var isDarkSuv = kind === "suv_bmw" || kind === "car" || kind === "sports_sedan";
      if (!isBusKind && !isLuxurySuv && !isDarkSuv) return null;

      try {
        var isMobile = typeof navigator !== "undefined" && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || "");
        var maxDim = isMobile ? 1024 : 2048;
        var scale = Math.min(1, maxDim / Math.max(srcW, srcH));
        var w = Math.max(1, Math.round(srcW * scale));
        var h = Math.max(1, Math.round(srcH * scale));

        var opaqueCanvas = document.createElement("canvas");
        opaqueCanvas.width = w;
        opaqueCanvas.height = h;
        var oCtx = opaqueCanvas.getContext("2d");
        oCtx.drawImage(img, 0, 0, w, h);
        var oImgData = oCtx.getImageData(0, 0, w, h);
        var data = oImgData.data;

        var zoneSize = 512;
        var zone = buildUvWindowZoneMask(origGeo, kind, !!origTex.flipY, zoneSize);
        var ormSample = mat.roughnessMap ? sampleOrmRoughness(mat.roughnessMap, zoneSize) : null;
        var rawGlass = new Uint8Array(w * h);
        var rawDoor = new Uint8Array(w * h);
        var glassPxCount = 0;
        var doorPxCount = 0;
        var targetRgb = busColorInfo ? busColorInfo.rgb : [16, 86, 182];
        var targetIsLight = busColorInfo ? !!busColorInfo.isLight : false;
        var targetIsDark = busColorInfo ? !!busColorInfo.isDark : false;

        for (var y = 0; y < h; y++) {
          var zy = Math.min(zoneSize - 1, Math.floor((y * zoneSize) / h));
          var rowBase = y * w;
          var zRowBase = zy * zoneSize;
          for (var x = 0; x < w; x++) {
            var idx = rowBase + x;
            var p = idx * 4;
            var r = data[p];
            var g = data[p + 1];
            var b = data[p + 2];
            var lum = (r + g + b) / 3;
            var max = r > g ? (r > b ? r : b) : (g > b ? g : b);
            var min = r < g ? (r < b ? r : b) : (g < b ? g : b);
            var spread = max - min;

            var zx = Math.min(zoneSize - 1, Math.floor((x * zoneSize) / w));
            var zOff = (zRowBase + zx) * 4;
            var isFrontZone = zone ? zone.data[zOff] > 96 : false;
            var isSideZone = zone ? zone.data[zOff + 1] > 96 : false;
            var isDoorZone = isBusKind && zone ? zone.data[zOff + 2] > 96 : false;
            var isGlassPx = false;

            if (isDoorZone || (isBusKind && isFrontZone)) {
              // Full clean geometric cutout for both the HUGE Volvo panoramic front windshield & coach door openings
              rawDoor[idx] = 1;
              doorPxCount++;
              continue;
            }

            if (isFrontZone || isSideZone) {
              var rough = ormSample ? ormSample.data[zOff + 1] : 80;
              if (isBusKind) {
                isGlassPx = lum < 80 && spread < 26 && rough < 138;
              } else if (isLuxurySuv) {
                // Clean geometric cutout on front windshield & rear glass (eliminates baked white sky reflection blobs!),
                // plus expanded neutral-tone window capture on inset side glazing!
                if (isFrontZone) {
                  isGlassPx = true;
                } else {
                  isGlassPx = (lum < 218 && spread < 36) || (lum < 138 && spread < 32);
                }
              } else if (isDarkSuv) {
                if (isFrontZone) {
                  isGlassPx = true;
                } else {
                  isGlassPx = (lum < 140 && spread < 32) || (lum < 105 && rough < 165);
                }
              }
            }

            if (isGlassPx) {
              rawGlass[idx] = isFrontZone ? 2 : 1;
              glassPxCount++;
              continue;
            }

            // Recolor ALL blue & cyan/teal GLB body paint cleanly without leaving cyan door patches!
            // Supports SETC Volvo ("volvo_tn"), Private Luxury Volvo ("volvo_private") with ANY custom paint color,
            // and Road Traffic TNSTC ("tnstc_traffic").
            if (isBusKind && (b > r || g > r + 14) && max !== r && spread >= 10 && !(max < 40 && spread < 18)) {
              var sat = max > 0 ? spread / max : 0;
              if (sat > 0.11) {
                var hue = (max === b) ? (60 * ((r - g) / spread + 4)) : (60 * ((b - r) / spread + 2));
                if (hue < 0) hue += 360;
                var hueW = 0;
                if (hue >= 152 && hue <= 262) hueW = 1;
                else if (hue > 136 && hue < 152) hueW = (hue - 136) / 16;
                else if (hue > 262 && hue < 280) hueW = (280 - hue) / 18;
                if (hueW > 0) {
                  var satW = Math.min(1, (sat - 0.11) / 0.15);
                  var deltaW = Math.min(1, (spread - 10) / 14);
                  var wgt = hueW * satW * deltaW;
                  if (wgt > 0.001) {
                    var vLum;
                    if (targetIsLight) {
                      vLum = Math.max(0.76, Math.min(1.06, 0.72 + (max / 255) * 0.34));
                    } else if (targetIsDark) {
                      vLum = Math.max(0.46, Math.min(1.50, max / 142));
                    } else {
                      vLum = Math.max(0.42, Math.min(1.22, max / 176));
                    }
                    var tr = Math.min(255, Math.round(targetRgb[0] * vLum));
                    var tg = Math.min(255, Math.round(targetRgb[1] * vLum));
                    var tb = Math.min(255, Math.round(targetRgb[2] * vLum));
                    data[p] = Math.round(r + (tr - r) * wgt);
                    data[p + 1] = Math.round(g + (tg - g) * wgt);
                    data[p + 2] = Math.round(b + (tb - b) * wgt);
                  }
                }
              }
            }
          }
        }

        // For cars/SUVs, run fast morphological closing + majority smoothing on rawGlass so sky reflections
        // NEVER leave jagged sawtooth borders or holes inside the windshield or side windows!
        if (!isBusKind && glassPxCount > 400) {
          var radClose = Math.max(2, Math.round(w / 256));
          var tmpA = new Uint8Array(w * h);
          var tmpB = new Uint8Array(w * h);
          // 1. Dilate (fills reflection gaps inside glass panes)
          for (var dy = 0; dy < h; dy++) {
            var dRow = dy * w;
            for (var dx = 0; dx < w; dx++) {
              var best = rawGlass[dRow + dx];
              if (!best) {
                var x0 = Math.max(0, dx - radClose), x1 = Math.min(w - 1, dx + radClose);
                for (var xx = x0; xx <= x1; xx++) {
                  if (rawGlass[dRow + xx]) { best = rawGlass[dRow + xx]; break; }
                }
              }
              tmpA[dRow + dx] = best;
            }
          }
          for (var dy2 = 0; dy2 < h; dy2++) {
            var y0 = Math.max(0, dy2 - radClose), y1 = Math.min(h - 1, dy2 + radClose);
            var dRow2 = dy2 * w;
            for (var dx2 = 0; dx2 < w; dx2++) {
              var best2 = tmpA[dRow2 + dx2];
              if (!best2) {
                for (var yy = y0; yy <= y1; yy++) {
                  if (tmpA[yy * w + dx2]) { best2 = tmpA[yy * w + dx2]; break; }
                }
              }
              tmpB[dRow2 + dx2] = best2;
            }
          }
          // 2. Erode back to exact original window frame bounds (smooths jagged silhouette!)
          for (var ey = 0; ey < h; ey++) {
            var eRow = ey * w;
            for (var ex = 0; ex < w; ex++) {
              var cur = tmpB[eRow + ex];
              if (cur) {
                var ex0 = Math.max(0, ex - radClose), ex1 = Math.min(w - 1, ex + radClose);
                for (var exx = ex0; exx <= ex1; exx++) {
                  if (!tmpB[eRow + exx]) { cur = 0; break; }
                }
              }
              tmpA[eRow + ex] = cur;
            }
          }
          for (var ey2 = 0; ey2 < h; ey2++) {
            var ey0 = Math.max(0, ey2 - radClose), ey1 = Math.min(h - 1, ey2 + radClose);
            var eRow2 = ey2 * w;
            for (var ex2 = 0; ex2 < w; ex2++) {
              var cur2 = tmpA[eRow2 + ex2];
              if (cur2) {
                for (var eyy = ey0; eyy <= ey1; eyy++) {
                  if (!tmpA[eyy * w + ex2]) { cur2 = 0; break; }
                }
              }
              rawGlass[eRow2 + ex2] = cur2;
            }
          }
          // 3. Majority smooth pass (removes single-pixel staircase teeth along curved A-pillars)
          for (var sy = 1; sy < h - 1; sy++) {
            var sRow = sy * w;
            for (var sx = 1; sx < w - 1; sx++) {
              var cnt = 0;
              var dominant = 0;
              for (var oy = -1; oy <= 1; oy++) {
                var orow = (sy + oy) * w;
                for (var ox = -1; ox <= 1; ox++) {
                  var v = rawGlass[orow + sx + ox];
                  if (v) { cnt++; if (v > dominant) dominant = v; }
                }
              }
              tmpB[sRow + sx] = cnt >= 5 ? dominant : 0;
            }
          }
          rawGlass.set(tmpB);
        }

        // Build clean per-pixel glass & door cutouts + dark rubber perimeter gaskets + glossy smoked alphaMap
        var glassAlphaTex = null;
        if (glassPxCount > 400 || doorPxCount > 120) {
          var glassCanvas = document.createElement("canvas");
          glassCanvas.width = w;
          glassCanvas.height = h;
          var gCtx = glassCanvas.getContext("2d");
          var gImgData = gCtx.createImageData(w, h);
          var gData = gImgData.data;
          var pad = Math.max(2, Math.round(w / 512));

          for (var gy = 0; gy < h; gy++) {
            var gRow = gy * w;
            var yUp = Math.max(0, gy - pad) * w;
            var yDn = Math.min(h - 1, gy + pad) * w;
            for (var gx = 0; gx < w; gx++) {
              var gIdx = gRow + gx;
              var gp = gIdx * 4;
              var xLt = Math.max(0, gx - pad);
              var xRt = Math.min(w - 1, gx + pad);

              // Door opening cutout: clear both body & fixed glass, leaving a crisp rubber door jamb seal
              if (rawDoor[gIdx]) {
                var isDoorEdge = !rawDoor[yUp + gx] || !rawDoor[yDn + gx] ||
                  !rawDoor[gRow + xLt] || !rawDoor[gRow + xRt];
                if (isDoorEdge) {
                  data[gp] = 18;
                  data[gp + 1] = 22;
                  data[gp + 2] = 28;
                  data[gp + 3] = 255;
                } else {
                  data[gp + 3] = 0;
                }
                gData[gp] = 0; gData[gp + 1] = 0; gData[gp + 2] = 0; gData[gp + 3] = 255;
                continue;
              }

              var gType = rawGlass[gIdx];
              if (!gType) {
                gData[gp] = 0; gData[gp + 1] = 0; gData[gp + 2] = 0; gData[gp + 3] = 255;
                continue;
              }
              var isEdge = isBusKind && (
                !rawGlass[yUp + gx] || !rawGlass[yDn + gx] ||
                !rawGlass[gRow + xLt] || !rawGlass[gRow + xRt] ||
                !rawGlass[yUp + xLt] || !rawGlass[yUp + xRt] ||
                !rawGlass[yDn + xLt] || !rawGlass[yDn + xRt]
              );
              if (isEdge) {
                // Smooth crisp dark rubber window seal right around bus glass perimeter
                data[gp] = 16;
                data[gp + 1] = 20;
                data[gp + 2] = 26;
                data[gp + 3] = 255;
                gData[gp] = 0; gData[gp + 1] = 0; gData[gp + 2] = 0; gData[gp + 3] = 255;
              } else {
                // Clean per-pixel cutout in opaque pass + glossy automotive smoked glass (NO ugly black sawtooth lines on SUVs!)
                data[gp + 3] = 0;
                var isClearLocalBus = isBusKind && (variantKey === "tnstc_yellow_local" || variantKey === "tnstc_blue_covai");
                var alphaVal = gType === 2 ? (isBusKind ? 74 : 84) : (isClearLocalBus ? 96 : (isBusKind ? 228 : 114));
                gData[gp] = alphaVal;
                gData[gp + 1] = alphaVal;
                gData[gp + 2] = alphaVal;
                gData[gp + 3] = 255;
              }
            }
          }
          gCtx.putImageData(gImgData, 0, 0);
          glassAlphaTex = new THREE.CanvasTexture(glassCanvas);
          copyTextureSettings(glassAlphaTex, origTex, THREE.LinearEncoding);
        }

        oCtx.putImageData(oImgData, 0, 0);
        var opaqueTex = new THREE.CanvasTexture(opaqueCanvas);
        copyTextureSettings(opaqueTex, origTex, THREE.sRGBEncoding);

        var result = { opaqueTex: opaqueTex, glassAlphaTex: glassAlphaTex };
        vehiclePixelAtlasCache.set(cacheKey, result);
        return result;
      } catch (e) {
        return null;
      }
    }
    function applyPerPixelGlassAndBusRecolor(model, kind, busVariant, customPaintHex) {
      var overlayTasks = [];
      var isBusKind = kind === "bus" || kind === "setc_coach";
      var isBlackGlassBus = isBusKind && busVariant !== "tnstc_yellow_local" && busVariant !== "tnstc_blue_covai";
      model.traverse(function (node) {
        if (!node.isMesh || !node.geometry || !node.material || Array.isArray(node.material)) return;
        var mat = node.material;
        if (!mat.map || !mat.map.image) return;
        var atlas = buildVehiclePixelGlassAndPaintAtlas(node.geometry, mat, kind, busVariant, customPaintHex);
        if (!atlas) return;
        mat.map = atlas.opaqueTex;
        mat.userData = mat.userData || {};
        mat.userData.sheruGlassSplitBody = true;
        if (atlas.glassAlphaTex) {
          mat.transparent = false;
          mat.alphaTest = 0.5;
          mat.side = THREE.FrontSide;
          overlayTasks.push({ node: node, glassAlphaTex: atlas.glassAlphaTex });
        }
        mat.needsUpdate = true;
      });
      overlayTasks.forEach(function (task) {
        if (!task.node.parent) return;
        var glassMatKey = "pixel_glass_mat_v3_" + (isBlackGlassBus ? "blackbus" : (isBusKind ? "clearlocal" : "car")) + "_" + task.glassAlphaTex.uuid;
        var glassMat = getMat(glassMatKey, function () {
          var gm = new THREE.MeshPhysicalMaterial({
            color: isBlackGlassBus ? 0x040609 : (isBusKind ? 0x1c2b3a : 0x0f1f30),
            roughness: isBlackGlassBus ? 0.03 : 0.04,
            metalness: isBlackGlassBus ? 0.28 : 0.18,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            envMapIntensity: isBlackGlassBus ? 2.35 : 2.05,
            transparent: true,
            opacity: 1.0,
            alphaMap: task.glassAlphaTex,
            alphaTest: 0.02,
            depthWrite: false,
            side: isBusKind ? THREE.FrontSide : THREE.DoubleSide
          });
          gm.name = "SheruPixelGlassMat";
          return gm;
        });
        var overlay = new THREE.Mesh(task.node.geometry, glassMat);
        overlay.name = "SheruPixelGlassOverlay";
        overlay.position.copy(task.node.position);
        overlay.rotation.copy(task.node.rotation);
        overlay.scale.copy(task.node.scale);
        overlay.castShadow = false;
        overlay.receiveShadow = false;
        overlay.renderOrder = 3;
        task.node.parent.add(overlay);
      });
      return overlayTasks.length > 0;
    }
    function makeSetcWindshieldHeaderTex() {
      var key = "tnstc_windshield_header_v5";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 128);
      // Road Traffic TNSTC upper royal-blue & gold forehead banner (fits cleanly with zero clipping!)
      var g = ctx.createLinearGradient(0, 0, 0, 124);
      g.addColorStop(0, "rgba(11, 56, 130, 0.96)");
      g.addColorStop(0.72, "rgba(11, 56, 130, 0.88)");
      g.addColorStop(0.84, "rgba(250, 204, 21, 0.95)");
      g.addColorStop(0.92, "rgba(22, 163, 74, 0.90)");
      g.addColorStop(1, "rgba(6, 12, 22, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 124);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = "#fde047";
      ctx.font = "900 24px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு போக்குவரத்துக் கழகம்", 256, 36, 464);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 25px Georgia, serif";
      ctx.fillText("TNSTC • S.E.T.C. ULTRA DELUXE", 256, 78, 464);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeVolvoTnWindshieldHeaderTex() {
      var key = "volvo_tn_windshield_header_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 128);
      // Sleek smoked-maroon Volvo 9600 panoramic top tint strip (seamless, zero clunky opaque box!)
      var g = ctx.createLinearGradient(0, 0, 0, 124);
      g.addColorStop(0, "rgba(56, 10, 18, 0.92)");
      g.addColorStop(0.68, "rgba(42, 8, 16, 0.72)");
      g.addColorStop(1, "rgba(10, 12, 18, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 124);
      ctx.fillStyle = "rgba(250, 204, 21, 0.92)";
      ctx.fillRect(28, 98, 456, 4);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 5;
      ctx.fillStyle = "#fde047";
      ctx.font = "900 22px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு விரைவுப் போக்குவரத்துக் கழகம்", 256, 34, 452);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 26px Georgia, serif";
      ctx.fillText("S.E.T.C. TAMIL NADU  •  VOLVO", 256, 72, 452);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function drawTamilNaduGopuramCrest(ctx, cx, cy, r, coreBg) {
      var bg = coreBg || "#0b3b8c";
      ctx.save();
      // Outer golden-bordered circular emblem
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = Math.max(3, r * 0.11);
      ctx.strokeStyle = "#facc15";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      // Iconic Srivilliputhur Temple Gopuram silhouette in gold
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.42, cy + r * 0.50);
      ctx.lineTo(cx - r * 0.30, cy - r * 0.08);
      ctx.lineTo(cx - r * 0.22, cy - r * 0.12);
      ctx.lineTo(cx - r * 0.16, cy - r * 0.48);
      ctx.lineTo(cx, cy - r * 0.62);
      ctx.lineTo(cx + r * 0.16, cy - r * 0.48);
      ctx.lineTo(cx + r * 0.22, cy - r * 0.12);
      ctx.lineTo(cx + r * 0.30, cy - r * 0.08);
      ctx.lineTo(cx + r * 0.42, cy + r * 0.50);
      ctx.closePath();
      ctx.fill();
      // Gopuram gateway arch
      ctx.fillStyle = bg;
      ctx.fillRect(cx - r * 0.10, cy + r * 0.18, r * 0.20, r * 0.32);
      // Subtle temple tier lines
      ctx.fillStyle = "#92400e";
      for (var t = -2; t <= 1; t++) {
        var ty = cy + t * r * 0.16;
        var tw = r * (0.28 + (t + 2) * 0.09);
        ctx.fillRect(cx - tw * 0.5, ty, tw, Math.max(1.5, r * 0.04));
      }
      ctx.restore();
    }
    function makeVolvoTnSideDecalTex() {
      var key = "volvo_tn_side_livery_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 320;
      var ctx = c.getContext("2d");
      // 100% transparent background so the glossy curved maroon Volvo body shows through seamlessly!
      ctx.clearRect(0, 0, 1024, 320);

      // Sleek Volvo 9600 sweeping Pearl-White & Metallic-Gold Tamil Nadu Express wave ribbons
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(22, 246);
      ctx.bezierCurveTo(210, 178, 430, 266, 680, 198);
      ctx.bezierCurveTo(835, 154, 926, 176, 1004, 108);
      ctx.stroke();

      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(30, 266);
      ctx.bezierCurveTo(218, 200, 438, 286, 690, 218);
      ctx.bezierCurveTo(845, 174, 932, 194, 1006, 128);
      ctx.stroke();

      // Subtle emerald-gold speed accent hairline beneath the golden wave
      ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(46, 280);
      ctx.bezierCurveTo(234, 218, 452, 298, 704, 234);
      ctx.bezierCurveTo(852, 194, 938, 208, 1006, 146);
      ctx.stroke();
      ctx.restore();

      // Official Tamil Nadu Government Temple Gopuram Crest (ruby-maroon & gold)
      drawTamilNaduGopuramCrest(ctx, 98, 148, 54, "#7f1422");

      // Crisp Tamil & English Tamil Nadu SETC Volvo Luxury Coach Typography directly over maroon paint!
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
      ctx.shadowBlur = 7;

      ctx.fillStyle = "#fde047";
      ctx.font = "900 28px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு விரைவுப் போக்குவரத்துக் கழகம்", 174, 62, 810);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 72px Georgia, serif";
      ctx.fillText("S.E.T.C. TAMIL NADU", 172, 134, 816);

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 24px Inter, system-ui, sans-serif";
      ctx.fillText("VOLVO 9600  •  AC SLEEPER / SEATER  •  ULTRA DELUXE", 176, 186, 800);

      // Slim modern highway reflective conspicuity dashes along bottom edge only
      ctx.shadowBlur = 0;
      for (var rx = 28; rx < 996; rx += 76) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.fillRect(rx, 298, 30, 10);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(rx + 34, 298, 26, 10);
      }

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeVolvoTnRearBadgeTex() {
      var key = "volvo_tn_rear_badge_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");
      // Fully transparent background so crisp gold/white Tamil Nadu SETC lettering sits directly on the maroon Volvo rear!
      ctx.clearRect(0, 0, 512, 192);
      drawTamilNaduGopuramCrest(ctx, 64, 86, 36, "#7f1422");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
      ctx.shadowBlur = 5;
      ctx.fillStyle = "#fde047";
      ctx.font = "900 20px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு விரைவுப் போக்குவரத்துக் கழகம்", 278, 34, 368);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 44px Georgia, serif";
      ctx.fillText("S.E.T.C.", 278, 82, 340);
      ctx.fillStyle = "#fef08a";
      ctx.font = "800 20px Inter, system-ui, sans-serif";
      ctx.fillText("TAMIL NADU  •  VOLVO 9600 AC COACH", 278, 126, 372);
      ctx.shadowBlur = 0;
      // Slim highway rear reflective strip along lower border
      for (var i = 16; i < 496; i += 32) {
        ctx.fillStyle = (i / 32) % 2 === 0 ? "#ef4444" : "#ffffff";
        ctx.fillRect(i, 168, 24, 12);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makePrivateVolvoWindshieldHeaderTex(prof) {
      var pId = prof && prof.id ? prof.id : "default";
      var brand = (prof && prof.brand) || "KRITHIKA";
      var key = "volvo_private_windshield_header_v3_" + pId;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 160;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 160);
      // Giant bold edge-to-edge white brand name across top of glossy black windshield (matches reference photo!)
      var topFade = ctx.createLinearGradient(0, 0, 0, 152);
      topFade.addColorStop(0, "rgba(4, 6, 10, 0.88)");
      topFade.addColorStop(0.75, "rgba(4, 6, 10, 0.45)");
      topFade.addColorStop(1, "rgba(4, 6, 10, 0.0)");
      ctx.fillStyle = topFade;
      ctx.fillRect(0, 0, 768, 152);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
      ctx.shadowBlur = 10;
      ctx.font = "italic 900 106px Impact, 'Arial Black', system-ui, sans-serif";
      ctx.strokeStyle = "rgba(8, 10, 16, 0.95)";
      ctx.lineWidth = 10;
      ctx.strokeText(brand, 384, 72, 728);
      var txtG = ctx.createLinearGradient(0, 18, 0, 118);
      txtG.addColorStop(0, "#ffffff");
      txtG.addColorStop(0.78, "#f8fafc");
      txtG.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = txtG;
      ctx.fillText(brand, 384, 72, 728);
      ctx.shadowBlur = 4;
      ctx.font = "800 20px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText("★  LUXURY TOURIST  •  EXECUTIVE CLASS  ★", 384, 134, 680);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makePrivateVolvoWindshieldLowerTex(prof) {
      var pId = prof && prof.id ? prof.id : "default";
      var rL = (prof && prof.routeL) || "KOZHIKODE";
      var rR = (prof && prof.routeR) || "KOTTAYAM";
      var key = "volvo_private_windshield_lower_v2_" + pId;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 320;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 320);

      // Left & right glowing route boards (red-white upper strips + iconic hot-pink lower corner boards like photo!)
      function drawRouteSticker(rx, ry, rw, rh, bg, fg, line1, line2) {
        ctx.save();
        ctx.fillStyle = bg;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 3;
        ctx.strokeRect(rx + 1.5, ry + 1.5, rw - 3, rh - 3);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = fg;
        if (line2) {
          ctx.font = "900 24px Inter, system-ui, sans-serif";
          ctx.fillText(line1, rx + rw * 0.5, ry + rh * 0.34, rw - 16);
          ctx.font = "800 20px Inter, system-ui, sans-serif";
          ctx.fillText(line2, rx + rw * 0.5, ry + rh * 0.72, rw - 16);
        } else {
          ctx.font = "900 22px Inter, system-ui, sans-serif";
          ctx.fillText(line1, rx + rw * 0.5, ry + rh * 0.52, rw - 14);
        }
        ctx.restore();
      }
      drawRouteSticker(22, 68, 178, 42, "#dc2626", "#ffffff", rL);
      drawRouteSticker(568, 68, 178, 42, "#dc2626", "#ffffff", rR);
      drawRouteSticker(18, 148, 198, 86, "#ec4899", "#ffffff", "CHENNAI", "KANYAKUMARI");
      drawRouteSticker(552, 148, 198, 86, "#ec4899", "#ffffff", "MADURAI", "COIMBATORE");

      // Center golden "JOURNEY IS OUR PASSION" + bold "KING OF ROAD" + bottom "EXECUTIVE CLASS" emblem
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(0,0,0,0.95)";
      ctx.shadowBlur = 8;

      ctx.font = "900 22px Georgia, serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText("JOURNEY IS", 384, 72);
      ctx.fillText("OUR PASSION", 384, 98);

      ctx.font = "italic 900 44px Impact, Georgia, serif";
      ctx.strokeStyle = "#7f1d1d";
      ctx.lineWidth = 7;
      ctx.strokeText("KING OF ROAD", 384, 150, 310);
      var kGrad = ctx.createLinearGradient(0, 126, 0, 172);
      kGrad.addColorStop(0, "#fef08a");
      kGrad.addColorStop(0.55, "#f97316");
      kGrad.addColorStop(1, "#ef4444");
      ctx.fillStyle = kGrad;
      ctx.fillText("KING OF ROAD", 384, 150, 310);

      // Decorative white calligraphic flourish below KING OF ROAD
      ctx.strokeStyle = "rgba(255,255,255,0.88)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(278, 196);
      ctx.bezierCurveTo(330, 180, 438, 212, 490, 194);
      ctx.stroke();

      // Sleek silver-bordered "EXECUTIVE CLASS" plate along bottom windshield lip
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(6, 10, 16, 0.92)";
      ctx.fillRect(244, 258, 280, 44);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3;
      ctx.strokeRect(246, 260, 276, 40);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 24px Inter, system-ui, sans-serif";
      ctx.fillText("EXECUTIVE CLASS", 384, 281, 258);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makePrivateVolvoNoseBadgeTex(prof) {
      var pId = prof && prof.id ? prof.id : "default";
      var noseName = (prof && prof.noseName) || "MAXXIMILIAN";
      var key = "volvo_private_nose_badge_v2_" + pId;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 640;
      c.height = 144;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 640, 144);
      // Golden 5-point royal crown directly above bold gold coach name (matches reference photo!)
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(266, 56);
      ctx.lineTo(256, 22);
      ctx.lineTo(290, 40);
      ctx.lineTo(320, 10);
      ctx.lineTo(350, 40);
      ctx.lineTo(384, 22);
      ctx.lineTo(374, 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      [256, 320, 384].forEach(function (px, idx) {
        ctx.beginPath();
        ctx.arc(px, idx === 1 ? 10 : 22, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(0,0,0,0.90)";
      ctx.shadowBlur = 7;
      ctx.font = "900 66px Georgia, 'Times New Roman', serif";
      ctx.strokeStyle = "#450a0a";
      ctx.lineWidth = 8;
      ctx.strokeText(noseName, 320, 102, 600);
      var g = ctx.createLinearGradient(0, 68, 0, 134);
      g.addColorStop(0, "#fef9c3");
      g.addColorStop(0.5, "#facc15");
      g.addColorStop(1, "#ca8a04");
      ctx.fillStyle = g;
      ctx.fillText(noseName, 320, 102, 600);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makePrivateVolvoCantrailTex(prof) {
      var pId = prof && prof.id ? prof.id : "default";
      var brand = (prof && prof.brand) || "KRITHIKA";
      var noseName = (prof && prof.noseName) || "MAXXIMILIAN";
      var key = "volvo_private_cantrail_v2_" + pId;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 64;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 64);
      ctx.fillStyle = "rgba(8, 10, 16, 0.72)";
      ctx.fillRect(0, 8, 1024, 48);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "italic 900 32px Impact, system-ui, sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText(brand + "   •   LUXURY TOURIST   •   " + noseName + "   •   EXECUTIVE CLASS", 512, 33, 980);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makePrivateVolvoSideDecalTex(prof) {
      var pId = prof && prof.id ? prof.id : "default";
      var scriptName = (prof && prof.script) || "Krithika";
      var initial = (prof && prof.initial) || "K";
      var noseName = (prof && prof.noseName) || "MAXXIMILIAN";
      var stripeCss = (prof && prof.stripeCss) || "#ffffff";
      var key = "volvo_private_side_livery_v3_" + pId;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 320;
      var ctx = c.getContext("2d");
      // 100% transparent background so ANY chosen bus paint color shines cleanly!
      ctx.clearRect(0, 0, 1024, 320);

      // Iconic 3 CRISP PARALLEL DIAGONAL SPEED STRIPES sweeping along the lower side flank (exact match to photo!)
      ctx.save();
      ctx.fillStyle = stripeCss;
      ctx.globalAlpha = 0.96;
      ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
      ctx.shadowBlur = 4;
      [0, 26, 52].forEach(function (offY) {
        ctx.beginPath();
        ctx.moveTo(14, 212 + offY);
        ctx.lineTo(1010, 242 + offY);
        ctx.lineTo(1010, 258 + offY);
        ctx.lineTo(14, 228 + offY);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // Ornate Golden Emblem Crest right next to the white script brand name (matches photo's golden side crest!)
      ctx.save();
      ctx.translate(820, 128);
      ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
      ctx.shadowBlur = 6;
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "italic 900 56px Georgia, serif";
      ctx.fillText(initial, 0, 4);
      ctx.restore();

      // Bold flowing calligraphic script brand name + "EXECUTIVE LUXURY TOURIST"
      ctx.save();
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
      ctx.shadowBlur = 8;

      ctx.font = "italic 900 112px Georgia, 'Brush Script MT', serif";
      ctx.strokeStyle = "rgba(18, 12, 24, 0.88)";
      ctx.lineWidth = 8;
      ctx.strokeText(scriptName, 76, 118, 640);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(scriptName, 76, 118, 640);

      ctx.font = "900 26px Inter, system-ui, sans-serif";
      ctx.strokeStyle = "rgba(15, 10, 20, 0.90)";
      ctx.lineWidth = 5;
      ctx.strokeText(noseName + "  •  EXECUTIVE LUXURY TOURIST", 84, 184, 650);
      ctx.fillStyle = "#fde047";
      ctx.fillText(noseName + "  •  EXECUTIVE LUXURY TOURIST", 84, 184, 650);
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makePrivateVolvoRearBadgeTex(prof) {
      var pId = prof && prof.id ? prof.id : "default";
      var brand = (prof && prof.brand) || "KRITHIKA";
      var noseName = (prof && prof.noseName) || "MAXXIMILIAN";
      var key = "volvo_private_rear_badge_v3_" + pId;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 192);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";

      ctx.font = "900 20px Inter, system-ui, sans-serif";
      ctx.strokeStyle = "rgba(5, 8, 18, 0.94)";
      ctx.lineWidth = 5;
      ctx.strokeText("KING OF ROAD  •  EXECUTIVE CLASS", 256, 30, 460);
      ctx.fillStyle = "#fde047";
      ctx.fillText("KING OF ROAD  •  EXECUTIVE CLASS", 256, 30, 460);

      ctx.font = "italic 900 58px Impact, Georgia, serif";
      ctx.lineWidth = 8;
      ctx.strokeText(brand, 256, 84, 468);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(brand, 256, 84, 468);

      ctx.font = "800 20px Inter, system-ui, sans-serif";
      ctx.lineWidth = 5;
      ctx.strokeText(noseName + "  •  ALL INDIA TOURIST", 256, 130, 460);
      ctx.fillStyle = "#facc15";
      ctx.fillText(noseName + "  •  ALL INDIA TOURIST", 256, 130, 460);

      for (var i = 16; i < 496; i += 32) {
        ctx.fillStyle = (i / 32) % 2 === 0 ? "#ffffff" : "#facc15";
        ctx.fillRect(i, 168, 24, 12);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    // =========================================================================
    // AUTHENTIC TAMIL NADU GOVERNMENT LOCAL BUS (TNSTC VILLUPURAM 188 ECR)
    // Yellow lower body + dark metallic charcoal upper belt + orange LED matrix
    // + blue/white ECR badge + yellow Tamil lower text + Ashok Leyland nose
    // =========================================================================
    function makeYellowLocalWindshieldHeaderTex() {
      var key = "tnstc_yellow_local_ws_header_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 192;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 192);
      // Dark metallic smoked upper destination housing (matches photo!)
      var g = ctx.createLinearGradient(0, 0, 0, 148);
      g.addColorStop(0, "rgba(18, 22, 28, 0.94)");
      g.addColorStop(0.84, "rgba(24, 29, 38, 0.86)");
      g.addColorStop(1, "rgba(24, 29, 38, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 768, 148);

      // Amber-orange glowing LED destination matrix border box (188 • கடலூர் • CUDDALORE)
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 18, 684, 108);
      ctx.fillStyle = "rgba(8, 10, 14, 0.84)";
      ctx.fillRect(46, 22, 676, 100);

      // Route number box "188" on left + Tamil "கடலூர்" & English "CUDDALORE" in warm LED amber
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 3;
      ctx.strokeRect(58, 34, 110, 76);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(249, 115, 22, 0.85)";
      ctx.shadowBlur = 8;
      ctx.fillStyle = "#fdba74";
      ctx.font = "900 44px monospace, Inter, sans-serif";
      ctx.fillText("188", 113, 74);

      ctx.fillStyle = "#fb923c";
      ctx.font = "900 42px Inter, system-ui, sans-serif";
      ctx.fillText("கடலூர்  •  சென்னை", 438, 56, 520);
      ctx.fillStyle = "#fed7aa";
      ctx.font = "800 24px monospace, Inter, sans-serif";
      ctx.fillText("CUDDALORE   •   PUDUCHERRY   •   CHENNAI", 438, 98, 520);

      // Iconic crisp Blue & White "ECR" badge centered right below the orange LED box (exact match to photo!)
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(306, 134, 156, 48);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      ctx.strokeRect(308, 136, 152, 44);
      ctx.fillStyle = "#0284c7";
      ctx.font = "900 36px Impact, Inter, sans-serif";
      ctx.fillText("ECR", 384, 160);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeYellowLocalWindshieldLowerTex() {
      var key = "tnstc_yellow_local_ws_lower_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 176;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 176);

      // White Tamil Nadu Government Permit sticker card right above the Tamil lettering (matches photo!)
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(424, 18, 168, 42);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.strokeRect(425, 19, 166, 40);
      ctx.fillStyle = "#dc2626";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 13px Inter, sans-serif";
      ctx.fillText("TNSTC • VILLUPURAM", 508, 33, 156);
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.fillText("CUDDALORE DEPOT • C02", 508, 49, 156);

      // Bold iconic Golden-Yellow Tamil lettering along the bottom of the front glass!
      ctx.fillStyle = "rgba(8, 12, 18, 0.56)";
      ctx.fillRect(10, 84, 748, 74);
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(0,0,0,0.92)";
      ctx.shadowBlur = 6;
      ctx.font = "900 36px Inter, system-ui, sans-serif";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 7;
      ctx.strokeText("அரசு போக்குவரத்துக் கழகம் - விழுப்புரம்", 384, 122, 728);
      ctx.fillStyle = "#facc15";
      ctx.fillText("அரசு போக்குவரத்துக் கழகம் - விழுப்புரம்", 384, 122, 728);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeYellowLocalNoseBadgeTex() {
      var key = "tnstc_yellow_local_nose_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 640;
      c.height = 144;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 640, 144);

      // Chrome circular Ashok Leyland "L" emblem at top center
      ctx.save();
      ctx.translate(320, 44);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 32px Inter, sans-serif";
      ctx.fillText("L", 0, 2);
      ctx.restore();

      // Bold black "ASHOK LEYLAND" nameplate centered below emblem
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 34px Inter, 'Arial Black', sans-serif";
      ctx.fillText("ASHOK LEYLAND", 320, 108, 460);

      // White CDL / C02 depot sticker box on passenger side (right side of photo!)
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(496, 36, 94, 58);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;
      ctx.strokeRect(498, 38, 90, 54);
      ctx.fillStyle = "#1e3a8a";
      ctx.font = "900 22px Inter, sans-serif";
      ctx.fillText("CDL", 543, 56);
      ctx.fillStyle = "#dc2626";
      ctx.font = "900 20px Inter, sans-serif";
      ctx.fillText("C02", 543, 80);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeYellowLocalSideDecalTex() {
      var key = "tnstc_yellow_local_side_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 320;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 320);

      // Clean bold royal-navy horizontal speed stripe across the golden-yellow side panel (exact match to photo!)
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 186, 1024, 18);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 204, 1024, 6);

      // Subtle vertical body seam grooves & wheel skirt reflector tape
      ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
      ctx.lineWidth = 3;
      for (var bx = 180; bx <= 860; bx += 170) {
        ctx.beginPath();
        ctx.moveTo(bx, 18);
        ctx.lineTo(bx, 286);
        ctx.stroke();
      }

      // Red-white reflective safety tape along bottom yellow skirt
      for (var rx = 18; rx < 1004; rx += 92) {
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(rx, 286, 36, 16);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rx + 42, 286, 36, 16);
      }

      // Bold dark-navy Tamil Government lettering right on the yellow side flank!
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 42px Inter, system-ui, sans-serif";
      ctx.fillText("அரசு போக்குவரத்துக் கழகம் (விழுப்புரம்)", 512, 82, 920);
      ctx.fillStyle = "#1e3a8a";
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.fillText("TNSTC  •  188 ECR  •  CUDDALORE ↔ CHENNAI", 512, 144, 920);
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText("கடலூர்  •  புதுச்சேரி  •  மாமல்லபுரம்  •  சென்னை  |  மகளிருக்கு கட்டணமில்லா பயணம்", 512, 246, 940);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeYellowLocalRearBadgeTex() {
      var key = "tnstc_yellow_local_rear_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#f5c410";
      ctx.fillRect(0, 0, 512, 192);
      ctx.fillStyle = "#3f4754";
      ctx.fillRect(0, 0, 512, 52);
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 52, 512, 10);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#facc15";
      ctx.font = "900 24px Inter, system-ui, sans-serif";
      ctx.fillText("அரசு போக்குவரத்துக் கழகம்", 256, 26, 480);
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 38px Inter, sans-serif";
      ctx.fillText("TNSTC • VILLUPURAM", 256, 98, 470);
      ctx.fillStyle = "#1e3a8a";
      ctx.font = "900 22px Inter, sans-serif";
      ctx.fillText("188 ECR  •  SOUND HORN", 256, 142, 460);
      for (var i = 0; i < 512; i += 32) {
        ctx.fillStyle = (i / 32) % 2 === 0 ? "#dc2626" : "#ffffff";
        ctx.fillRect(i, 174, 32, 18);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    // =========================================================================
    // AUTHENTIC TAMIL NADU GOVERNMENT TOWN BUS (TNSTC COIMBATORE ROUTE 32)
    // Sky-Blue + Crisp White + Bright Yellow Pinstripes + Scalloped Marigold
    // Windshield Arch + "அரசு போக்குவரத்துக்கழகம் - கோவை" + Red "32" Badges +
    // Diagonal 3-Lamp Headlight Pods + Curved Tubular Commercial Side Mirrors!
    // =========================================================================
    function makeCovaiBlueWindshieldHeaderTex() {
      var key = "tnstc_covai_blue_ws_header_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 224;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 224);

      // Dark metallic destination board enclosure at very top of windshield
      ctx.fillStyle = "rgba(12, 16, 24, 0.94)";
      ctx.fillRect(18, 6, 732, 118);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 10, 724, 110);

      // Inner dark LED glass frame with glowing RED "32" route digits on left & green/white Tamil/English destination text!
      ctx.fillStyle = "#080d14";
      ctx.fillRect(36, 20, 696, 90);
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(40, 24, 688, 82);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(239, 68, 68, 0.95)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ff2b2b";
      ctx.font = "900 58px monospace, Inter, sans-serif";
      ctx.fillText("32", 112, 66);

      ctx.shadowColor = "rgba(74, 222, 128, 0.75)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#dcfce7";
      ctx.font = "900 34px Inter, system-ui, sans-serif";
      ctx.fillText("காந்திபுரம்   ↔   உக்கடம்   ↔   கோவை", 440, 48, 535);
      ctx.fillStyle = "#86efac";
      ctx.font = "800 22px monospace, Inter, sans-serif";
      ctx.fillText("GANDHIPURAM  •  TOWN HALL  •  UKKADAM  •  COIMBATORE", 440, 86, 535);
      ctx.shadowBlur = 0;

      // Iconic Bright Canary-Yellow Scalloped Festoon Border hanging right across the upper glass (exact match to photo!)
      ctx.fillStyle = "#facc15";
      ctx.fillRect(14, 124, 740, 26);
      for (var sx = 32; sx <= 736; sx += 44) {
        ctx.beginPath();
        ctx.arc(sx, 150, 22, 0, Math.PI, false);
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, 149, 8, 0, Math.PI * 2);
        ctx.fillStyle = (Math.floor(sx / 44) % 2 === 0) ? "#ef4444" : "#2563eb";
        ctx.fill();
      }
      // Side vertical yellow festive border trim edges framing the upper windshield
      ctx.fillStyle = "#facc15";
      ctx.fillRect(12, 124, 24, 96);
      ctx.fillRect(732, 124, 24, 96);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeCovaiBlueWindshieldLowerTex() {
      var key = "tnstc_covai_blue_ws_lower_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 240;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 240);

      // Iconic White Circular Badge with Bold Red "32" on Co-Pilot Side of Windshield (exact match to photo!)
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(542, 62, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#dc2626";
      ctx.font = "900 44px Impact, Inter, sans-serif";
      ctx.fillText("32", 542, 64);

      // White TNSTC Coimbatore permit & town route card just below the "32" badge
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(482, 108, 124, 34);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.strokeRect(483, 109, 122, 32);
      ctx.fillStyle = "#dc2626";
      ctx.font = "900 13px Inter, sans-serif";
      ctx.fillText("TNSTC • COIMBATORE", 544, 121, 114);
      ctx.fillStyle = "#1e3a8a";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.fillText("TOWN SERVICE • 32", 544, 134, 114);

      // Glossy black lower windshield banner with yellow scalloped corners + bold yellow Tamil text!
      ctx.fillStyle = "rgba(8, 11, 16, 0.92)";
      ctx.fillRect(10, 146, 748, 84);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(10, 146, 748, 5);
      ctx.fillRect(10, 224, 748, 5);
      // Yellow/black checkered corner festoons matching the photo
      for (var cx = 0; cx < 3; cx++) {
        for (var cy = 0; cy < 3; cy++) {
          ctx.fillStyle = (cx + cy) % 2 === 0 ? "#facc15" : "#0f172a";
          ctx.fillRect(16 + cx * 14, 156 + cy * 18, 13, 17);
          ctx.fillRect(712 + cx * 14, 156 + cy * 18, 13, 17);
        }
      }

      ctx.shadowColor = "rgba(0,0,0,0.95)";
      ctx.shadowBlur = 5;
      ctx.font = "900 38px Inter, system-ui, sans-serif";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 6;
      ctx.strokeText("அரசு போக்குவரத்துக்கழகம் - கோவை", 384, 189, 636);
      ctx.fillStyle = "#fde047";
      ctx.fillText("அரசு போக்குவரத்துக்கழகம் - கோவை", 384, 189, 636);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeCovaiBlueNoseFasciaTex() {
      var key = "tnstc_covai_blue_nose_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 640;
      c.height = 320;
      var ctx = c.getContext("2d");

      // Crisp Pure White outer surround & lower bumper base (matches exact photo front silhouette!)
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 640, 320);

      // Iconic Sky-Blue sculpted front shield curving smoothly above the lower bumper
      ctx.fillStyle = "#5b8be6";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(640, 0);
      ctx.lineTo(640, 148);
      ctx.quadraticCurveTo(540, 176, 482, 232);
      ctx.lineTo(158, 232);
      ctx.quadraticCurveTo(100, 176, 0, 148);
      ctx.closePath();
      ctx.fill();

      // Bright Canary-Yellow curved accent ribbon hugging the bottom of the sky-blue shield!
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 14;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(0, 152);
      ctx.quadraticCurveTo(100, 180, 158, 236);
      ctx.lineTo(482, 236);
      ctx.quadraticCurveTo(540, 180, 640, 152);
      ctx.stroke();

      // Twin crisp dark horizontal radiator vent slots centered on the sky-blue shield
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(156, 36, 328, 30, 8);
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.fillRect(166, 46, 308, 6);

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(140, 194, 360, 26, 7);
      ctx.fill();

      // Subtle center crest emboss between the upper & lower vent slots
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(294, 114);
      ctx.lineTo(346, 114);
      ctx.lineTo(334, 170);
      ctx.lineTo(306, 170);
      ctx.closePath();
      ctx.stroke();

      // Lower bumper recessed dark air intake vents flanking the center license plate
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(54, 272, 160, 24);
      ctx.fillRect(426, 272, 160, 24);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(62, 281, 144, 5);
      ctx.fillRect(434, 281, 144, 5);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeCovaiBlueSideLiveryTex() {
      var key = "tnstc_covai_blue_side_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 320;
      var ctx = c.getContext("2d");

      // Exact Photo Horizontal Stripe Layout:
      // 1. Bright canary-yellow upper belt stripe directly under side windows (y=0..16)
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, 1024, 16);
      // 2. Crisp pure white upper branding panel (y=16..118)
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 16, 1024, 102);
      // 3. Vibrant Sky-Blue mid-body band (y=118..228)
      var blueG = ctx.createLinearGradient(0, 118, 0, 228);
      blueG.addColorStop(0, "#6695eb");
      blueG.addColorStop(1, "#4e80df");
      ctx.fillStyle = blueG;
      ctx.fillRect(0, 118, 1024, 110);
      // 4. Second Bright Canary-Yellow horizontal speed stripe (y=228..246)
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 228, 1024, 18);
      // 5. Crisp Pure White lower body skirt (y=246..320)
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 246, 1024, 74);

      // Subtle authentic bus body panel seams
      ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
      ctx.lineWidth = 2.5;
      for (var px = 140; px <= 900; px += 148) {
        ctx.beginPath();
        ctx.moveTo(px, 16);
        ctx.lineTo(px, 314);
        ctx.stroke();
      }

      // Red-white reflective safety tape along bottom edge of white skirt
      for (var rx = 18; rx < 1004; rx += 92) {
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(rx, 296, 36, 14);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(rx + 42, 296, 36, 14);
      }

      // Iconic White Oval Badges with Bold Red "32" on front & rear flanks (exact match to photo!)
      [130, 894].forEach(function (bx) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(bx, 112, 34, 46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#dc2626";
        ctx.font = "900 38px Impact, Inter, sans-serif";
        ctx.fillText("32", bx, 114);
      });

      // Authentic Royal-Blue Tamil Branding centered on the White upper side band (exact match to photo!)
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#1d4ed8";
      ctx.font = "900 40px Inter, system-ui, sans-serif";
      ctx.fillText("அரசு போக்குவரத்துக்கழகம்", 512, 54, 650);
      ctx.fillStyle = "#1e3a8a";
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.fillText("கோவை   •   TNSTC COIMBATORE", 512, 98, 620);

      // Subtle crisp white English route strip on sky-blue band
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 26px Inter, system-ui, sans-serif";
      ctx.fillText("ROUTE 32  •  GANDHIPURAM  ↔  TOWN HALL  ↔  UKKADAM", 512, 174, 720);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeCovaiBlueRearBadgeTex() {
      var key = "tnstc_covai_blue_rear_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#5b8be6";
      ctx.fillRect(0, 0, 512, 192);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 512, 62);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 62, 512, 10);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 152, 512, 10);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 162, 512, 30);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#1d4ed8";
      ctx.font = "900 24px Inter, system-ui, sans-serif";
      ctx.fillText("அரசு போக்குவரத்துக்கழகம் - கோவை", 256, 31, 480);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 36px Inter, sans-serif";
      ctx.fillText("TNSTC • COIMBATORE", 256, 104, 460);
      ctx.fillStyle = "#fde047";
      ctx.font = "900 21px Inter, sans-serif";
      ctx.fillText("TOWN BUS 32  •  SOUND HORN", 256, 138, 460);
      for (var i = 0; i < 512; i += 32) {
        ctx.fillStyle = (i / 32) % 2 === 0 ? "#dc2626" : "#ffffff";
        ctx.fillRect(i, 174, 32, 18);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeCovaiOchreSteelRimTex() {
      var key = "tnstc_covai_ochre_rim_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);
      // Heavy-duty painted golden-ochre Indian town-bus steel wheel rim (exact match to photo!)
      var g = ctx.createRadialGradient(128, 128, 22, 128, 128, 122);
      g.addColorStop(0, "#85621e");
      g.addColorStop(0.55, "#c49a35");
      g.addColorStop(0.86, "#a67c22");
      g.addColorStop(1, "#5c4212");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(128, 128, 122, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 8;
      ctx.stroke();
      // 8 ventilation hand-holes & lug studs
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2;
        ctx.fillStyle = "#111827";
        ctx.beginPath();
        ctx.ellipse(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84, 15, 10, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e5e7eb";
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a + 0.39) * 44, 128 + Math.sin(a + 0.39) * 44, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#4b3610";
      ctx.beginPath();
      ctx.arc(128, 128, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d4ad48";
      ctx.lineWidth = 4;
      ctx.stroke();
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeSetcSideDecalTex() {
      var key = "tnstc_side_livery_v5";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 320;
      var ctx = c.getContext("2d");
      // Authentic Tamil Nadu TNSTC / SETC Two-Tone Pearl-White + Royal Blue + Saffron-Gold & Emerald Livery!
      ctx.fillStyle = "#f4f7fb";
      ctx.fillRect(0, 0, 1024, 104);
      var blueGrad = ctx.createLinearGradient(0, 104, 0, 320);
      blueGrad.addColorStop(0, "#0e4ea6");
      blueGrad.addColorStop(0.65, "#0a3b82");
      blueGrad.addColorStop(1, "#08295c");
      ctx.fillStyle = blueGrad;
      ctx.fillRect(0, 104, 1024, 216);

      // Iconic Tamil Nadu tricolor-inspired gold, crimson & emerald horizontal express bands
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 96, 1024, 14);
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(0, 110, 1024, 10);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 120, 1024, 6);

      // Dynamic sweeping Tamil Nadu Express speed ribbon across the royal-blue lower body
      ctx.save();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(16, 266);
      ctx.bezierCurveTo(220, 186, 440, 272, 690, 202);
      ctx.bezierCurveTo(840, 160, 930, 198, 1012, 134);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(28, 280);
      ctx.bezierCurveTo(232, 202, 452, 284, 700, 216);
      ctx.bezierCurveTo(848, 174, 936, 212, 1014, 150);
      ctx.stroke();
      ctx.restore();

      // Subtle under-floor luggage bay seam lines & flush chrome latches
      ctx.strokeStyle = "rgba(4, 12, 28, 0.45)";
      ctx.lineWidth = 3;
      for (var bx = 200; bx <= 840; bx += 210) {
        ctx.beginPath();
        ctx.moveTo(bx, 130);
        ctx.lineTo(bx, 286);
        ctx.stroke();
        ctx.fillStyle = "rgba(226, 232, 240, 0.90)";
        ctx.fillRect(bx - 116, 238, 26, 8);
      }

      // Red-White-Yellow Tamil Nadu Highway Radium Reflective Conspicuity Tape at bottom skirt
      ctx.fillStyle = "#fde047";
      ctx.fillRect(0, 290, 1024, 22);
      for (var rx = 18; rx < 1004; rx += 92) {
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(rx, 293, 36, 16);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rx + 42, 293, 36, 16);
      }

      // Tamil Nadu Government Temple Gopuram Crest on left flank
      drawTamilNaduGopuramCrest(ctx, 102, 194, 52);

      // Bold authentic Tamil & English Government Transport Branding
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0b3b8c";
      ctx.font = "900 34px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு போக்குவரத்துக் கழகம்  •  TNSTC", 34, 48);
      ctx.fillStyle = "#b91c1c";
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText("சென்னை  ↔  திருச்சி  ↔  மதுரை  ↔  கன்னியாகுமரி", 34, 82);

      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 66px Georgia, serif";
      ctx.fillText("S.E.T.C. TAMIL NADU", 176, 174);
      ctx.fillStyle = "#fde047";
      ctx.font = "800 24px Inter, system-ui, sans-serif";
      ctx.fillText("STATE EXPRESS TRANSPORT CORPORATION  •  ULTRA DELUXE", 178, 224);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeSetcRearBadgeTex() {
      var key = "tnstc_rear_badge_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#0b3b8c";
      ctx.fillRect(0, 0, 512, 192);
      ctx.fillStyle = "#f4f7fb";
      ctx.fillRect(0, 0, 512, 54);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 54, 512, 8);
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(0, 62, 512, 6);
      drawTamilNaduGopuramCrest(ctx, 56, 122, 34);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0b3b8c";
      ctx.font = "900 24px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு • TNSTC", 256, 28);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 40px Georgia, serif";
      ctx.fillText("S.E.T.C", 274, 102);
      ctx.fillStyle = "#fde047";
      ctx.font = "900 20px Inter, system-ui, sans-serif";
      ctx.fillText("SOUND HORN  •  KEEP DISTANCE", 274, 144);
      // Red-white reflective chevron tape at bottom
      for (var i = 0; i < 512; i += 32) {
        ctx.fillStyle = (i / 32) % 2 === 0 ? "#dc2626" : "#ffffff";
        ctx.fillRect(i, 174, 32, 18);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeBusAlloyRimTex() {
      var key = "glb_bus_alloy_rim_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);
      // Outer metallic brushed alloy lip
      var g = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
      g.addColorStop(0.0, "#e2e8f0");
      g.addColorStop(0.28, "#94a3b8");
      g.addColorStop(0.32, "#cbd5e1");
      g.addColorStop(0.76, "#e2e8f0");
      g.addColorStop(0.88, "#64748b");
      g.addColorStop(0.96, "#f8fafc");
      g.addColorStop(1.0, "#1e293b");
      ctx.beginPath();
      ctx.arc(128, 128, 122, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      // 10 Volvo coach ventilation cooling holes
      for (var i = 0; i < 10; i++) {
        var a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78, 14, 0, Math.PI * 2);
        ctx.fillStyle = "#0f172a";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#f1f5f9";
        ctx.stroke();
      }
      // 10 chrome lug nuts around hub ring
      for (var j = 0; j < 10; j++) {
        var b = (j / 10) * Math.PI * 2 + Math.PI / 10;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(b) * 44, 128 + Math.sin(b) * 44, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = "#334155";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(128 + Math.cos(b) * 44, 128 + Math.sin(b) * 44, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#f8fafc";
        ctx.fill();
      }
      // Center hub cap with subtle red/chrome ring
      ctx.beginPath();
      ctx.arc(128, 128, 28, 0, Math.PI * 2);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#e2e8f0";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 128, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#94a3b8";
      ctx.fill();
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makePrivateYellowRimTex(rimHex) {
      var hexVal = rimHex != null ? rimHex : 0xfacc15;
      var key = "glb_bus_private_rim_v2_" + hexVal.toString(16);
      if (texCache.has(key)) return texCache.get(key);
      var baseCol = "#" + ("000000" + hexVal.toString(16)).slice(-6);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);
      // Glossy custom-painted tourist coach alloy wheel rim (racing yellow default, or profile rim color!)
      var g = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
      g.addColorStop(0.0, "#ffffff");
      g.addColorStop(0.28, baseCol);
      g.addColorStop(0.82, baseCol);
      g.addColorStop(0.94, "#1e293b");
      g.addColorStop(1.0, "#111827");
      ctx.beginPath();
      ctx.arc(128, 128, 122, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      for (var i = 0; i < 10; i++) {
        var a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78, 14, 0, Math.PI * 2);
        ctx.fillStyle = "#090d14";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = baseCol;
        ctx.stroke();
      }
      for (var j = 0; j < 10; j++) {
        var b = (j / 10) * Math.PI * 2 + Math.PI / 10;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(b) * 44, 128 + Math.sin(b) * 44, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = "#1e293b";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(128 + Math.cos(b) * 44, 128 + Math.sin(b) * 44, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#f8fafc";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(128, 128, 28, 0, Math.PI * 2);
      ctx.fillStyle = "#111827";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = baseCol;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 128, 11, 0, Math.PI * 2);
      ctx.fillStyle = baseCol;
      ctx.fill();
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeLocalSteelRimTex() {
      var key = "glb_bus_local_steel_rim_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);
      // Heavy-duty painted metallic grey TNSTC Ashok Leyland commercial steel rim
      var g = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
      g.addColorStop(0.0, "#64748b");
      g.addColorStop(0.42, "#94a3b8");
      g.addColorStop(0.78, "#7c8899");
      g.addColorStop(0.92, "#475569");
      g.addColorStop(1.0, "#1e293b");
      ctx.beginPath();
      ctx.arc(128, 128, 122, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80, 15, 0, Math.PI * 2);
        ctx.fillStyle = "#111827";
        ctx.fill();
      }
      for (var j = 0; j < 10; j++) {
        var b = (j / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(b) * 44, 128 + Math.sin(b) * 44, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#334155";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(128, 128, 28, 0, Math.PI * 2);
      ctx.fillStyle = "#334155";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#cbd5e1";
      ctx.stroke();
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function makeDashGaugeTex() {
      var key = "glb_bus_dash_gauges_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#060b14";
      ctx.fillRect(0, 0, 256, 64);
      // Speedo & Tachometer glowing dials
      [52, 118].forEach(function (cx) {
        ctx.beginPath();
        ctx.arc(cx, 34, 22, Math.PI * 0.75, Math.PI * 2.25);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, 34);
        ctx.lineTo(cx + 12, 22);
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 3;
        ctx.stroke();
      });
      // Digital route / CCTV screen
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(160, 12, 82, 40);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(164, 16, 74, 32);
      ctx.fillStyle = "#34d399";
      ctx.fillRect(170, 22, 48, 6);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(170, 34, 34, 5);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function addGltfBusInterior(root, isPlayerBus, busVariant, customPaintHex, privateProfile) {
      var M = getSharedMaterials();
      var isPrivateVolvo = (busVariant === "volvo_private");
      var isYellowLocal = (busVariant === "tnstc_yellow_local");
      var isCovaiBlue = (busVariant === "tnstc_blue_covai");
      var isLocalGovBus = isYellowLocal || isCovaiBlue;
      var isVolvoTn = !isLocalGovBus && ((busVariant === "volvo_tn") || isPrivateVolvo || (isPlayerBus && busVariant !== "tnstc_traffic"));
      var privProf = isPrivateVolvo ? (privateProfile || null) : null;
      var privKey = privProf && privProf.id ? privProf.id : "default";
      var busColorInfo = resolveBusColorPreset(busVariant || (isVolvoTn ? "volvo_tn" : "tnstc_traffic"), customPaintHex);
      var interior = new THREE.Group();
      interior.name = "SheruBusGlassInterior";
      var floorMat = getMat("glb_bus_floor_v4", function () {
        return new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.85, metalness: 0.08, emissive: 0x0f172a, emissiveIntensity: 0.22 });
      });
      var innerWallMat = getMat("glb_bus_wall_v4", function () {
        return new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.06, emissive: 0x1e293b, emissiveIntensity: 0.34 });
      });
      var ceilingMat = getMat("glb_bus_ceil_v4", function () {
        return new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.68, metalness: 0.04, emissive: 0x94a3b8, emissiveIntensity: 0.34 });
      });
      var seatMat = getMat("glb_bus_seat_v3", function () {
        return new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.80, metalness: 0.04 });
      });
      var bolsterMat = getMat("glb_bus_bolster_v3", function () {
        return new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.76, metalness: 0.04 });
      });
      var curtainMat = getMat("glb_bus_curtain_hex_" + busColorInfo.curtain.toString(16), function () {
        return new THREE.MeshStandardMaterial({ color: busColorInfo.curtain, roughness: 0.88, metalness: 0.02 });
      });
      // Per-bus controllable LED materials so the driver's cabin light switch genuinely toggles cabin illumination!
      var cabinLedMat = isPlayerBus
        ? new THREE.MeshBasicMaterial({ color: isPrivateVolvo ? 0x67e8f9 : 0xe0f2fe })
        : getMat("glb_bus_led_v3", function () { return new THREE.MeshBasicMaterial({ color: 0xe0f2fe }); });
      var cabinWarmMat = getMat("glb_bus_warm_led_v1", function () {
        return new THREE.MeshBasicMaterial({ color: 0xfef08a });
      });
      var glossBlackMat = getMat("glb_bus_gloss_black", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0x0a0d12, roughness: 0.14, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.08 });
      });
      // Dynamic glossy metallic coach paint matching the selected bus color (doors, jambs, rear spoiler)
      var busRedPaintMat = getMat("glb_bus_paint_hex_" + busColorInfo.hex.toString(16), function () {
        return new THREE.MeshPhysicalMaterial({
          color: busColorInfo.hex,
          roughness: busColorInfo.isLight ? 0.18 : 0.22,
          metalness: busColorInfo.isLight ? 0.14 : 0.28,
          clearcoat: 0.96,
          clearcoatRoughness: 0.07
        });
      });
      var tnPearlWhiteMat = getMat("glb_bus_tnstc_white_v2", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0xf4f7fb, roughness: 0.24, metalness: 0.12, clearcoat: 0.90, clearcoatRoughness: 0.10 });
      });
      var tnEmeraldMat = getMat("glb_bus_tnstc_green_v2", function () {
        return new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.34, metalness: 0.18 });
      });
      var doorGlassMat = isLocalGovBus
        ? getMat("glb_bus_door_glass_local_clear_v1", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x1e3448,
              roughness: 0.05,
              metalness: 0.12,
              clearcoat: 1.0,
              clearcoatRoughness: 0.03,
              envMapIntensity: 1.65,
              transparent: true,
              opacity: 0.34,
              depthWrite: false,
              side: THREE.FrontSide
            });
          })
        : getMat("glb_bus_door_glass_black_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x040609,
              roughness: 0.03,
              metalness: 0.26,
              clearcoat: 1.0,
              clearcoatRoughness: 0.02,
              envMapIntensity: 2.3,
              transparent: true,
              opacity: 0.84,
              depthWrite: false,
              side: THREE.FrontSide
            });
          });
      var safetyYellowMat = getMat("glb_bus_safety_yellow", function () {
        return new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.12 });
      });
      var stepTreadMat = getMat("glb_bus_step_tread", function () {
        return new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.35 });
      });
      var safetyDashMat = getMat("glb_bus_safety_dash", function () {
        return new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      });
      var reverseLightMat = getMat("glb_bus_rev_light", function () {
        return new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
      });

      // =========================================================================
      // ULTRA-REALISTIC VOLVO 9600 S.E.T.C. COACH INTERIOR & DRIVER COCKPIT
      // Procedural quilted leather, wood-grain anti-slip floor, digital LCD cluster,
      // GPS/CCTV monitor, tactile switches, overhead 32" TV, handrails, curtains,
      // luggage bags, AC vents, fire extinguisher, emergency exit & lifelike passengers!
      // =========================================================================
      function makeBusFloorTex() {
        var c = document.createElement("canvas");
        c.width = 256;
        c.height = 512;
        var ctx = c.getContext("2d");
        // Speckled dark graphite anti-slip transit vinyl on seat platforms
        ctx.fillStyle = "#3b4656";
        ctx.fillRect(0, 0, 256, 512);
        for (var i = 0; i < 1400; i++) {
          var sx = (i * 53) % 256;
          var sy = (i * 113) % 512;
          ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.18)";
          ctx.fillRect(sx, sy, 2, 2);
        }
        // Rich warm teak/oak wood-grain luxury coach center aisle runner!
        ctx.fillStyle = "#6b4c33";
        ctx.fillRect(92, 0, 72, 512);
        ctx.fillStyle = "#563b26";
        for (var p = 94; p < 162; p += 12) {
          ctx.fillRect(p, 0, 2, 512);
        }
        for (var g = 0; g < 512; g += 36) {
          ctx.fillStyle = "rgba(38,24,14,0.22)";
          ctx.fillRect(92, g, 72, 2);
        }
        // Bright aluminum aisle trim strips with subtle blue LED glow edge
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(88, 0, 4, 512);
        ctx.fillRect(164, 0, 4, 512);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(86, 0, 2, 512);
        ctx.fillRect(168, 0, 2, 512);
        var tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 3.5);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function makeQuiltedSeatTex() {
        var c = document.createElement("canvas");
        c.width = 128;
        c.height = 128;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#1c2434";
        ctx.fillRect(0, 0, 128, 128);
        // Luxury Volvo diamond-stitched leatherette pattern
        ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
        ctx.lineWidth = 1.5;
        for (var d = -128; d < 256; d += 22) {
          ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + 128, 128); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(d + 128, 0); ctx.lineTo(d, 128); ctx.stroke();
        }
        // Subtle crimson stitching dots at intersections
        ctx.fillStyle = "rgba(225, 29, 72, 0.35)";
        for (var y = 11; y < 128; y += 22) {
          for (var x = 11; x < 128; x += 22) {
            ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function makeHeadrestEmbroiderTex() {
        var c = document.createElement("canvas");
        c.width = 192;
        c.height = 128;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, 192, 128);
        ctx.strokeStyle = "#b91c1c";
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, 176, 112);
        ctx.fillStyle = "#991b1b";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "900 32px Inter, system-ui, sans-serif";
        ctx.fillText("S.E.T.C", 96, 52);
        ctx.fillStyle = "#1e293b";
        ctx.font = "700 18px Inter, system-ui, sans-serif";
        ctx.fillText("VOLVO 9600", 96, 88);
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function makeCockpitGpsTex() {
        var c = document.createElement("canvas");
        c.width = 256;
        c.height = 160;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#09111f";
        ctx.fillRect(0, 0, 256, 160);
        // Left half: Live GPS Navigation Map (Chennai -> Kanyakumari!)
        ctx.fillStyle = "#0f2438";
        ctx.fillRect(6, 6, 136, 148);
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(28, 140);
        ctx.bezierCurveTo(46, 102, 108, 82, 116, 24);
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.arc(68, 92, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.font = "800 13px Inter, sans-serif";
        ctx.fillText("NH-44 • 500 KM", 14, 24);
        ctx.fillStyle = "#86efac";
        ctx.font = "700 11px Inter, sans-serif";
        ctx.fillText("CHENNAI → KUMARI", 14, 146);
        // Right half: Live Cabin CCTV + Door/AC Telemetry
        ctx.fillStyle = "#162032";
        ctx.fillRect(148, 6, 102, 82);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "800 11px Inter, sans-serif";
        ctx.fillText("CABIN CAM", 160, 22);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(160, 32, 78, 46);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(148, 94, 102, 26);
        ctx.fillStyle = "#052e16";
        ctx.font = "900 12px Inter, sans-serif";
        ctx.fillText("AC 21°C • OK", 158, 111);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(148, 126, 102, 28);
        ctx.fillStyle = "#fde047";
        ctx.font = "800 12px Inter, sans-serif";
        ctx.fillText("AIR 8.6 BAR", 160, 144);
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function makeCoachTvTex() {
        var c = document.createElement("canvas");
        c.width = 512;
        c.height = 256;
        var ctx = c.getContext("2d");
        var grad = ctx.createLinearGradient(0, 0, 512, 256);
        grad.addColorStop(0, "#0b1936");
        grad.addColorStop(1, "#7c1d2e");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, 492, 236);
        ctx.fillStyle = "#facc15";
        ctx.textAlign = "center";
        ctx.font = "900 32px Inter, system-ui, sans-serif";
        ctx.fillText("TAMIL NADU S.E.T.C. VOLVO 9600", 256, 68);
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 28px Inter, system-ui, sans-serif";
        ctx.fillText("சென்னை ↔ கன்னியாகுமரி • 500 KM", 256, 128);
        ctx.fillStyle = "#bae6fd";
        ctx.font = "700 22px Inter, system-ui, sans-serif";
        ctx.fillText("AC SLEEPER / SEMI-SLEEPER • WIFI • CCTV", 256, 186);
        ctx.fillStyle = "#86efac";
        ctx.font = "700 18px Inter, system-ui, sans-serif";
        ctx.fillText("PLEASE WEAR SEATBELT • HAVE A PLEASANT JOURNEY", 256, 224);
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function makeSwitchPanelTex() {
        var c = document.createElement("canvas");
        c.width = 256;
        c.height = 96;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#111827";
        ctx.fillRect(0, 0, 256, 96);
        var btns = [
          { x: 14, col: "#22c55e", t: "DOOR" },
          { x: 64, col: "#ef4444", t: "HZD" },
          { x: 114, col: "#38bdf8", t: "AC" },
          { x: 164, col: "#facc15", t: "LAMP" },
          { x: 214, col: "#f97316", t: "FOG" }
        ];
        btns.forEach(function (b) {
          ctx.fillStyle = "#1f2937";
          ctx.fillRect(b.x, 14, 36, 68);
          ctx.fillStyle = b.col;
          ctx.fillRect(b.x + 6, 22, 24, 16);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 10px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(b.t, b.x + 18, 66);
        });
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      var detailedFloorMat = getMat("glb_bus_floor_tex_v4", function () {
        return new THREE.MeshStandardMaterial({ map: makeBusFloorTex(), roughness: 0.68, metalness: 0.08, emissive: 0x1e293b, emissiveIntensity: 0.22 });
      });
      var quiltedLeatherMat = getMat("glb_bus_exec_leather_v4", function () {
        return new THREE.MeshStandardMaterial({ map: makeQuiltedSeatTex(), roughness: 0.44, metalness: 0.12 });
      });
      var headrestEmbroiderMat = getMat("glb_bus_exec_hrcover_v4", function () {
        return new THREE.MeshStandardMaterial({ map: makeHeadrestEmbroiderTex(), roughness: 0.66, metalness: 0.02 });
      });
      var warmReadingLedMat = getMat("glb_bus_warm_led", function () {
        return new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
      });
      var redSafetyMat = getMat("glb_bus_fire_red", function () {
        return new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.35 });
      });
      var greenExitMat = getMat("glb_bus_exit_green", function () {
        return new THREE.MeshBasicMaterial({ color: 0x22c55e });
      });
      var bagMats = [
        getMat("glb_bus_bag_1", function () { return new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.78 }); }),
        getMat("glb_bus_bag_2", function () { return new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.76 }); }),
        getMat("glb_bus_bag_3", function () { return new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.80 }); }),
        getMat("glb_bus_bag_4", function () { return new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.74 }); })
      ];

      // Full textured coach floor (stopped before front entry stairwells Z=3.20), front cockpit deck, rear bulkhead & sculpted ceiling liner
      var floor = new THREE.Mesh(
        getGeo("glb_bus_floor_v3", function () { return new THREE.BoxGeometry(1.94, 0.08, 7.15); }),
        detailedFloorMat
      );
      floor.position.set(0, 1.16, -0.38);
      var frontDeck = new THREE.Mesh(
        getGeo("glb_bus_fdeck_v1", function () { return new THREE.BoxGeometry(1.10, 0.08, 1.15); }),
        floorMat
      );
      frontDeck.position.set(0, 1.16, 3.64);
      var ceiling = new THREE.Mesh(
        getGeo("glb_bus_ceiling_v2", function () { return new THREE.BoxGeometry(1.88, 0.06, 7.6); }),
        ceilingMat
      );
      ceiling.position.set(0, 2.94, -0.15);
      // Recessed central AC air-conditioning spine duct + continuous warm-white dome LED diffuser strip
      var ceilingDuct = new THREE.Mesh(
        getGeo("glb_bus_ceil_duct", function () { return new THREE.BoxGeometry(0.56, 0.05, 6.8); }),
        innerWallMat
      );
      ceilingDuct.position.set(0, 2.90, -0.30);
      var centerDomeLed = new THREE.Mesh(
        getGeo("glb_bus_dome_led", function () { return new THREE.BoxGeometry(0.24, 0.025, 6.6); }),
        cabinLedMat
      );
      centerDomeLed.position.set(0, 2.872, -0.30);
      // Emergency Roof Escape Hatch in center ceiling
      var roofHatch = new THREE.Mesh(
        getGeo("glb_bus_roof_hatch", function () { return new THREE.BoxGeometry(0.58, 0.04, 0.62); }),
        glossBlackMat
      );
      roofHatch.position.set(0, 2.89, 0.25);
      // Lower rear cabin bulkhead ONLY below the rear window sill (so the back glass is 100% transparent!)
      var rearWall = new THREE.Mesh(
        getGeo("glb_bus_rearwall_low_v3", function () { return new THREE.BoxGeometry(1.94, 0.74, 0.08); }),
        innerWallMat
      );
      rearWall.position.set(0, 1.52, -4.46);
      var rearSill = new THREE.Mesh(
        getGeo("glb_bus_rearsill_v1", function () { return new THREE.BoxGeometry(1.94, 0.05, 0.24); }),
        M.darkTrim
      );
      rearSill.position.set(0, 1.88, -4.48);
      // Crystal-clear glossy transparent rear emergency windshield pane + rubber perimeter frame
      var rearGlassMat = getMat("glb_bus_rear_trans_glass_v1", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0xaad9f0,
          roughness: 0.04,
          metalness: 0.14,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 1.9,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
          side: THREE.DoubleSide
        });
      });
      var rearGlassPane = new THREE.Mesh(
        getGeo("glb_bus_rear_glass_pane_v1", function () { return new THREE.PlaneGeometry(1.86, 0.96); }),
        rearGlassMat
      );
      rearGlassPane.position.set(0, 2.36, -4.612);
      rearGlassPane.renderOrder = 4;
      var rearFrameTop = new THREE.Mesh(
        getGeo("glb_bus_rframe_h", function () { return new THREE.BoxGeometry(1.92, 0.055, 0.04); }),
        glossBlackMat
      );
      rearFrameTop.position.set(0, 2.84, -4.62);
      var rearFrameBot = new THREE.Mesh(
        getGeo("glb_bus_rframe_h", function () { return new THREE.BoxGeometry(1.92, 0.055, 0.04); }),
        glossBlackMat
      );
      rearFrameBot.position.set(0, 1.88, -4.62);
      var rearFrameSideGeo = getGeo("glb_bus_rframe_v", function () { return new THREE.BoxGeometry(0.055, 1.00, 0.04); });
      var rearFrameL = new THREE.Mesh(rearFrameSideGeo, glossBlackMat);
      rearFrameL.position.set(-0.93, 2.36, -4.62);
      var rearFrameR = new THREE.Mesh(rearFrameSideGeo, glossBlackMat);
      rearFrameR.position.set(0.93, 2.36, -4.62);
      // Backlit green EXIT sign mounted cleanly above the transparent rear window
      var rearExitSign = new THREE.Mesh(
        getGeo("glb_bus_rear_exit", function () { return new THREE.BoxGeometry(0.42, 0.09, 0.03); }),
        greenExitMat
      );
      rearExitSign.position.set(0, 2.86, -4.44);
      // Sleek ceiling-mounted 24" Volvo Coach Entertainment TV & Route Display (high at ceiling so Walk Inside aisle view is 100% unobstructed!)
      var tvHousing = new THREE.Mesh(
        getGeo("glb_bus_tv_box_v2", function () { return new THREE.BoxGeometry(0.68, 0.25, 0.045); }),
        glossBlackMat
      );
      tvHousing.position.set(0, 2.74, 2.94);
      tvHousing.rotation.x = 0.14;
      var tvScreen = new THREE.Mesh(
        getGeo("glb_bus_tv_scr_v2", function () { return new THREE.PlaneGeometry(0.62, 0.20); }),
        getMat("glb_bus_tv_mat", function () { return new THREE.MeshBasicMaterial({ map: makeCoachTvTex() }); })
      );
      tvScreen.position.set(0, 0, -0.025);
      tvScreen.rotation.y = Math.PI;
      tvHousing.add(tvScreen);
      // Front overhead clock & temperature display strip above windshield (visible in Inside View!)
      var frontClockBar = new THREE.Mesh(
        getGeo("glb_bus_fclock", function () { return new THREE.BoxGeometry(1.86, 0.14, 0.16); }),
        M.darkTrim
      );
      frontClockBar.position.set(0, 2.83, 3.86);
      // Driver tinted overhead fold-down sun visor at top edge of huge panoramic glass
      var sunVisor = new THREE.Mesh(
        getGeo("glb_bus_sunvisor", function () { return new THREE.BoxGeometry(0.76, 0.14, 0.02); }),
        getMat("glb_bus_sunvisor_mat", function () { return new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, transparent: true, opacity: 0.72 }); })
      );
      sunVisor.position.set(-0.46, 2.74, 3.92);
      sunVisor.rotation.x = 0.12;
      interior.add(floor, frontDeck, ceiling, ceilingDuct, centerDomeLed, roofHatch, rearWall, rearSill, rearGlassPane, rearFrameTop, rearFrameBot, rearFrameL, rearFrameR, rearExitSign, tvHousing, frontClockBar, sunVisor);

      // Stainless steel overhead passenger grab rails + hanging grip straps along BOTH sides of the aisle!
      var grabRailGeo = getGeo("glb_bus_aisle_rail", function () { return new THREE.CylinderGeometry(0.015, 0.015, 6.45, 7); });
      var strapGeo = getGeo("glb_bus_hand_strap", function () { return new THREE.BoxGeometry(0.022, 0.16, 0.018); });
      var strapRingGeo = getGeo("glb_bus_strap_ring", function () { return new THREE.TorusGeometry(0.036, 0.008, 6, 10); });
      for (var grSide = -1; grSide <= 1; grSide += 2) {
        var gRail = new THREE.Mesh(grabRailGeo, M.chrome);
        gRail.rotation.x = Math.PI / 2;
        gRail.position.set(grSide * 0.34, 2.58, -0.25);
        interior.add(gRail);
        for (var stZ = 2.2; stZ >= -3.0; stZ -= 1.05) {
          var stBand = new THREE.Mesh(strapGeo, M.darkTrim);
          stBand.position.set(grSide * 0.34, 2.49, stZ);
          var stRing = new THREE.Mesh(strapRingGeo, safetyYellowMat);
          stRing.position.set(grSide * 0.34, 2.38, stZ);
          interior.add(stBand, stRing);
        }
      }

      // Side inner liners, overhead parcel racks with stored passenger luggage bags, Volvo blue-white mood LEDs, curtains, window pillars & safety dashes
      var lowerSideGeo = getGeo("glb_bus_innerside_v3", function () { return new THREE.BoxGeometry(0.05, 0.56, 7.05); });
      var rackGeo = getGeo("glb_bus_rack_v2", function () { return new THREE.BoxGeometry(0.42, 0.07, 7.0); });
      var rackLipGeo = getGeo("glb_bus_rack_lip", function () { return new THREE.BoxGeometry(0.025, 0.075, 6.95); });
      var ledStripGeo = getGeo("glb_bus_ledstrip_v2", function () { return new THREE.BoxGeometry(0.05, 0.03, 6.8); });
      var outerMullionGeo = getGeo("glb_bus_outer_mullion", function () { return new THREE.BoxGeometry(0.024, 1.16, 0.055); });
      var curtainGeo = getGeo("glb_bus_curtain_geo", function () { return new THREE.BoxGeometry(0.038, 0.98, 0.16); });
      var curtainTieGeo = getGeo("glb_bus_curtain_tie", function () { return new THREE.BoxGeometry(0.044, 0.04, 0.17); });
      var safetyDashGeo = getGeo("glb_bus_sdash_geo", function () { return new THREE.BoxGeometry(0.014, 0.042, 0.18); });
      var beltChromeGeo = getGeo("glb_bus_belt_chrome", function () { return new THREE.BoxGeometry(0.018, 0.026, 7.12); });
      var sideMarkerGeo = getGeo("glb_bus_side_mk", function () { return new THREE.BoxGeometry(0.022, 0.036, 0.12); });
      var bagGeo = getGeo("glb_bus_lug_bag", function () { return new THREE.BoxGeometry(0.28, 0.17, 0.44); });
      var pillarZs = [-3.65, -2.52, -1.38, -0.24, 0.90, 2.04, 3.16];
      for (var sideW = -1; sideW <= 1; sideW += 2) {
        var lw = new THREE.Mesh(lowerSideGeo, innerWallMat);
        lw.position.set(sideW * 0.96, 1.44, -0.40);
        var rack = new THREE.Mesh(rackGeo, innerWallMat);
        rack.position.set(sideW * 0.74, 2.66, -0.20);
        var rackLip = new THREE.Mesh(rackLipGeo, M.chrome);
        rackLip.position.set(sideW * 0.535, 2.695, -0.20);
        var strip = new THREE.Mesh(ledStripGeo, cabinLedMat);
        strip.position.set(sideW * 0.53, 2.64, -0.20);
        // Metallic chrome beltline trim rail (Volvo keeps sleek flush panoramic glass & smooth maroon roof;
        // Road Traffic TNSTC buses keep the white upper band, 3 aluminum window guard bars & roof rail!)
        var belt = new THREE.Mesh(beltChromeGeo, M.chrome);
        belt.position.set(sideW * 1.084, 1.66, -0.40);
        interior.add(lw, rack, rackLip, strip, belt);
        if (!isVolvoTn) {
          var tnUpperWhiteBand = new THREE.Mesh(
            getGeo("glb_bus_tn_roof_band", function () { return new THREE.BoxGeometry(0.024, 0.24, 7.65); }),
            tnPearlWhiteMat
          );
          tnUpperWhiteBand.position.set(sideW * 1.080, 2.86, -0.35);
          var tnWindowGuardGeo = getGeo("glb_bus_tn_wguard", function () { return new THREE.CylinderGeometry(0.011, 0.011, 6.72, 6); });
          var guardBar1 = new THREE.Mesh(tnWindowGuardGeo, M.chrome);
          guardBar1.rotation.x = Math.PI / 2;
          guardBar1.position.set(sideW * 1.086, 1.84, -0.25);
          var guardBar2 = new THREE.Mesh(tnWindowGuardGeo, M.chrome);
          guardBar2.rotation.x = Math.PI / 2;
          guardBar2.position.set(sideW * 1.086, 1.98, -0.25);
          var guardBar3 = new THREE.Mesh(tnWindowGuardGeo, M.chrome);
          guardBar3.rotation.x = Math.PI / 2;
          guardBar3.position.set(sideW * 1.086, 2.12, -0.25);
          var tnRoofRail = new THREE.Mesh(
            getGeo("glb_bus_tn_roof_rail", function () { return new THREE.CylinderGeometry(0.018, 0.018, 7.2, 6); }),
            M.chrome
          );
          tnRoofRail.rotation.x = Math.PI / 2;
          tnRoofRail.position.set(sideW * 0.96, 3.04, -0.35);
          interior.add(tnUpperWhiteBand, guardBar1, guardBar2, guardBar3, tnRoofRail);
        }

        // Realistic passenger backpacks & duffle bags resting neatly in the overhead parcel racks!
        [-2.8, -0.9, 1.25, 2.35].forEach(function (bz, bIdx) {
          if ((bIdx + (sideW > 0 ? 1 : 0)) % 2 === 0) {
            var bag = new THREE.Mesh(bagGeo, bagMats[(bIdx + (sideW > 0 ? 2 : 0)) % bagMats.length]);
            bag.position.set(sideW * 0.75, 2.775, bz);
            bag.rotation.y = (bIdx % 2 === 0 ? 0.08 : -0.06);
            interior.add(bag);
          }
        });

        // Bonded black exterior window pillars + pleated SETC interior curtains with gold tie-backs + white upper safety dashes
        for (var pi = 0; pi < pillarZs.length; pi++) {
          var pz = pillarZs[pi];
          var om = new THREE.Mesh(outerMullionGeo, glossBlackMat);
          om.position.set(sideW * 1.072, 2.26, pz);
          interior.add(om);
          if (pi > 0 && pi < pillarZs.length - 1) {
            var cur = new THREE.Mesh(curtainGeo, curtainMat);
            cur.position.set(sideW * 0.985, 2.20, pz);
            var tie = new THREE.Mesh(curtainTieGeo, safetyYellowMat);
            tie.position.set(sideW * 0.982, 2.02, pz);
            interior.add(cur, tie);
          }
          if (pi < pillarZs.length - 1) {
            var midZ = (pz + pillarZs[pi + 1]) * 0.5;
            var sDash = new THREE.Mesh(safetyDashGeo, safetyDashMat);
            sDash.position.set(sideW * 1.066, 2.74, midZ);
            interior.add(sDash);
          }
        }
        // Glowing amber LED highway side marker lights along lower yellow skirt
        [-3.45, -1.15, 0.95, 2.98].forEach(function (smz) {
          var sm = new THREE.Mesh(sideMarkerGeo, M.amberLight);
          sm.position.set(sideW * 1.088, 0.54, smz);
          interior.add(sm);
        });
      }

      // Modern Volvo 9600 Executive Reclining Captain Seats (2+2 layout: quilted diamond leather, crimson bolsters, embroidered SETC headrests, chrome grab handles, armrests, tray tables & glowing seatback screens)
      var seatBolsterRedMat = getMat("glb_bus_exec_bolster", function () {
        return new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.48, metalness: 0.10 });
      });
      var seatScreenMat = getMat("glb_bus_exec_screen", function () {
        return new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      });
      var floorBlueLedMat = getMat("glb_bus_aisle_blue_led", function () {
        return new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      });
      var execBaseGeo = getGeo("glb_bus_exec_base", function () { return new THREE.BoxGeometry(0.31, 0.12, 0.44); });
      var execBackGeo = getGeo("glb_bus_exec_back", function () { return new THREE.BoxGeometry(0.29, 0.56, 0.09); });
      var execSideWingGeo = getGeo("glb_bus_exec_wing", function () { return new THREE.BoxGeometry(0.055, 0.52, 0.12); });
      var execHeadGeo = getGeo("glb_bus_exec_head", function () { return new THREE.BoxGeometry(0.25, 0.17, 0.105); });
      var execGrabGeo = getGeo("glb_bus_exec_grab", function () { return new THREE.BoxGeometry(0.22, 0.024, 0.024); });
      var execArmGeo = getGeo("glb_bus_exec_arm", function () { return new THREE.BoxGeometry(0.042, 0.048, 0.32); });
      var execScreenGeo = getGeo("glb_bus_exec_scr", function () { return new THREE.BoxGeometry(0.17, 0.10, 0.014); });
      var execTrayGeo = getGeo("glb_bus_exec_tray", function () { return new THREE.BoxGeometry(0.24, 0.14, 0.012); });
      var execPedGeo = getGeo("glb_bus_exec_ped", function () { return new THREE.BoxGeometry(0.12, 0.20, 0.24); });
      var acPodGeo = getGeo("glb_bus_ac_pod", function () { return new THREE.BoxGeometry(0.24, 0.036, 0.18); });
      var readLightGeo = getGeo("glb_bus_read_led", function () { return new THREE.CylinderGeometry(0.018, 0.018, 0.014, 7); });

      // Sleek under-seat cyan-blue aisle mood LED strips along both sides of the center aisle
      var aisleLedGeo = getGeo("glb_bus_aisle_ledstrip", function () { return new THREE.BoxGeometry(0.022, 0.018, 6.4); });
      for (var alS = -1; alS <= 1; alS += 2) {
        var alStrip = new THREE.Mesh(aisleLedGeo, floorBlueLedMat);
        alStrip.position.set(alS * 0.22, 1.215, -0.35);
        interior.add(alStrip);
      }

      for (var row = 0; row < 8; row++) {
        var sz = 2.62 - row * 0.84;
        for (var side = -1; side <= 1; side += 2) {
          // Overhead personal AC diffuser & glowing warm LED reading spotlight above every row
          var acPod = new THREE.Mesh(acPodGeo, M.chrome);
          acPod.position.set(side * 0.68, 2.615, sz - 0.10);
          var readLed = new THREE.Mesh(readLightGeo, warmReadingLedMat);
          readLed.position.set(side * 0.62, 2.596, sz - 0.08);
          interior.add(acPod, readLed);

          // Twin contoured executive captain seats per side (window seat + aisle seat)
          for (var pair = 0; pair < 2; pair++) {
            var sx = side * (pair === 0 ? 0.76 : 0.42);
            var seatGrp = new THREE.Group();
            seatGrp.position.set(sx, 1.20, sz);

            var ped = new THREE.Mesh(execPedGeo, M.darkTrim);
            ped.position.set(0, 0.10, -0.02);
            var cushion = new THREE.Mesh(execBaseGeo, quiltedLeatherMat);
            cushion.position.set(0, 0.22, 0.02);
            var backGrp = new THREE.Group();
            backGrp.position.set(0, 0.26, -0.18);
            backGrp.rotation.x = -0.18; // ergonomic luxury recline

            var backCore = new THREE.Mesh(execBackGeo, quiltedLeatherMat);
            backCore.position.set(0, 0.28, 0);
            var wingL = new THREE.Mesh(execSideWingGeo, seatBolsterRedMat);
            wingL.position.set(-0.14, 0.28, 0.015);
            var wingR = new THREE.Mesh(execSideWingGeo, seatBolsterRedMat);
            wingR.position.set(0.14, 0.28, 0.015);
            // Crisp embroidered "S.E.T.C. VOLVO" white antimacassar headrest cover
            var hrCover = new THREE.Mesh(execHeadGeo, headrestEmbroiderMat);
            hrCover.position.set(0, 0.56, 0.012);
            // Brushed chrome top grab handle
            var grabBar = new THREE.Mesh(execGrabGeo, M.chrome);
            grabBar.position.set(0, 0.665, 0.0);
            // Glowing personal seatback infotainment touchscreen + fold-up meal tray on back face
            var scr = new THREE.Mesh(execScreenGeo, seatScreenMat);
            scr.position.set(0, 0.39, -0.052);
            var tray = new THREE.Mesh(execTrayGeo, M.darkTrim);
            tray.position.set(0, 0.20, -0.052);
            backGrp.add(backCore, wingL, wingR, hrCover, grabBar, scr, tray);

            // Fold-down padded aisle armrest
            if (pair === 1) {
              var armRest = new THREE.Mesh(execArmGeo, seatBolsterRedMat);
              armRest.position.set(-side * 0.165, 0.38, -0.02);
              seatGrp.add(armRest);
            }
            seatGrp.add(ped, cushion, backGrp);
            interior.add(seatGrp);
          }
        }
      }

      // =========================================================================
      // REAL 3D HUMAN PASSENGERS (RIGGED GLB HUMANS ON PLAYER BUS — ZERO BOX DOLLS!)
      // =========================================================================
      var realPassengerGroup = new THREE.Group();
      realPassengerGroup.name = "SheruRealBusPassengers";
      interior.add(realPassengerGroup);

      var realPaxSlots = [
        { row: 0, side: 1, pair: 0, look: 0.24, modelId: "human_006_rpm_female", seed: "tn_pax_1", shirt: 0xe11d48, pants: 0x881337 },
        { row: 0, side: -1, pair: 1, look: -0.18, modelId: "human_001_rpm_male", seed: "tn_pax_2", shirt: 0xf8fafc, pants: 0x1e293b },
        { row: 1, side: -1, pair: 0, look: -0.28, modelId: "human_007_mixamo_female", seed: "tn_pax_3", shirt: 0x059669, pants: 0x064e3b },
        { row: 2, side: 1, pair: 0, look: 0.22, modelId: "human_001_rpm_male", seed: "tn_pax_4", shirt: 0x2563eb, pants: 0x1e293b },
        { row: 3, side: -1, pair: 0, look: -0.20, modelId: "human_006_rpm_female", seed: "tn_pax_5", shirt: 0xd97706, pants: 0x78350f },
        { row: 4, side: 1, pair: 1, look: 0.14, modelId: "human_001_rpm_male", seed: "tn_pax_6", shirt: 0x0f766e, pants: 0x1f2937 },
        { row: 5, side: -1, pair: 0, look: -0.24, modelId: "human_007_mixamo_female", seed: "tn_pax_7", shirt: 0x7c3aed, pants: 0x3b0764 },
        // Khaki-uniformed Tamil Nadu TNSTC / SETC Bus Conductor sitting cleanly at rear aisle seat!
        { row: 6, side: 1, pair: 1, look: -0.12, modelId: "human_021_mixamo_guard", seed: "tn_conductor_8", shirt: 0xc2a36b, pants: 0x8c7344 }
      ];

      function spawnRealBusPassengers(avatarSys) {
        if (!isPlayerBus || root.userData._realPaxSpawned) return;
        var sys = avatarSys || (typeof global !== "undefined" ? global.sheruAvatarSystem : null);
        if (!sys || !sys.avatarFactory || typeof sys.avatarFactory.createHuman !== "function") return;
        root.userData._realPaxSpawned = true;
        var spawnedHandles = [];
        for (var pxi = 0; pxi < realPaxSlots.length; pxi++) {
          var slot = realPaxSlots[pxi];
          var pSz = 2.62 - slot.row * 0.84;
          var pSx = slot.side * (slot.pair === 0 ? 0.76 : 0.42);
          try {
            var paxHandle = sys.avatarFactory.createHuman({
              modelId: slot.modelId,
              seed: slot.seed,
              shirtColor: slot.shirt,
              pantsColor: slot.pants,
              scale: 0.77,
              isSeated: true,
              isBusPassenger: true,
              hideNameTag: true,
              mode: "sit",
              headLookYaw: slot.look,
              passengerIndex: pxi
            });
            if (paxHandle && paxHandle.root) {
              // Plant pelvis squarely on executive seat cushion top (Y=1.48) with feet on 1.20m floor!
              paxHandle.root.position.set(pSx, 0.69, pSz - 0.04);
              paxHandle.root.rotation.set(0, 0, 0);
              realPassengerGroup.add(paxHandle.root);
              spawnedHandles.push(paxHandle);
            }
          } catch (paxErr) {}
        }
        // Spawn a REAL 3D Human Co-Pilot / Conductor seated properly in the Co-Pilot Captain Seat!
        try {
          var coPilotHandle = sys.avatarFactory.createHuman({
            modelId: "male_a",
            seed: 3209,
            shirtColor: 0xc2a475, // Authentic Tamil Nadu TNSTC Khaki Uniform Shirt
            pantsColor: 0x433425,
            scale: 0.78,
            isSeated: true,
            isBusPassenger: true,
            hideNameTag: true,
            mode: "sit",
            headLookYaw: -0.22,
            passengerIndex: 99
          });
          if (coPilotHandle && coPilotHandle.root) {
            coPilotHandle.root.position.set(0.58, 0.70, 3.16);
            coPilotHandle.root.rotation.set(0, -0.08, 0);
            realPassengerGroup.add(coPilotHandle.root);
            spawnedHandles.push(coPilotHandle);
          }
        } catch (cpErr) {}
        root.userData.realBusPassengers = spawnedHandles;
      }
      if (isPlayerBus && typeof global !== "undefined" && global.sheruAvatarSystem) {
        spawnRealBusPassengers(global.sheruAvatarSystem);
      }

      // =========================================================================
      // REAL 3D PILOT (DRIVER) & CO-PILOT (CONDUCTOR) CABIN BAY (INDIAN RHD -X / +X)
      // Sculpted multi-tier wrap-around Volvo/Leyland cockpit dashboard, circular
      // louvered AC vents, Pilot switch wing + twin air-brake gauges, realistic
      // deep-dish 4-spoke leather coach steering wheel with textured emblem horn,
      // corrugated column boot + ignition key + multi-function stalks, quilted
      // engine bonnet + route clipboard + GPS/CCTV + climate dials + 6-speed shifter,
      // bolstered air-suspension Pilot & Co-Pilot captain seats with 3-point belts!
      // =========================================================================
      var satinAlloyMat = getMat("glb_bus_satin_alloy", function () {
        return new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.72 });
      });
      var softDashMat = getMat("glb_bus_soft_dash", function () {
        return new THREE.MeshStandardMaterial({ color: 0x1b212b, roughness: 0.62, metalness: 0.12 });
      });
      var steerLeatherMat = getMat("glb_bus_steer_leather", function () {
        return new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.46, metalness: 0.08 });
      });
      var seatBeltMat = getMat("glb_bus_seatbelt_red", function () {
        return new THREE.MeshStandardMaterial({ color: 0xd9381e, roughness: 0.58, metalness: 0.06 });
      });
      var paperSheetMat = getMat("glb_bus_paper_sheet", function () {
        var c = document.createElement("canvas");
        c.width = 128; c.height = 192;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, 128, 192);
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(8, 10, 112, 22);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText("TNSTC ROUTE SHEET", 12, 25);
        ctx.fillStyle = "#334155";
        for (var r = 0; r < 9; r++) {
          ctx.fillRect(10, 44 + r * 15, 76, 3);
          ctx.fillRect(94, 44 + r * 15, 22, 3);
        }
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82 });
      });
      var hornEmblemTex = getMat("glb_bus_horn_emblem_tex", function () {
        var c = document.createElement("canvas");
        c.width = 256; c.height = 256;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#151922";
        ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
        var grad = ctx.createRadialGradient(128, 112, 14, 128, 128, 116);
        grad.addColorStop(0, "#334155");
        grad.addColorStop(0.65, "#111827");
        grad.addColorStop(1, "#090d14");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(128, 128, 112, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.stroke();
        // Classic diagonal coach sash + chrome wordmark bar
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(62, 188); ctx.lineTo(194, 68); ctx.stroke();
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(38, 106, 180, 44);
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 4;
        ctx.strokeRect(38, 106, 180, 44);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 24px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("COACH PRO", 128, 129);
        // Subtle horn icon cue at bottom
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText("HORN", 128, 186);
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.45 });
      });
      var airGaugeMat = getMat("glb_bus_air_gauge", function () {
        var c = document.createElement("canvas");
        c.width = 128; c.height = 128;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#0b1120";
        ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(64, 64, 46, Math.PI * 0.85, Math.PI * 1.95); ctx.stroke();
        ctx.strokeStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(64, 64, 46, Math.PI * 1.95, Math.PI * 2.20); ctx.stroke();
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(92, 40); ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 16px monospace";
        ctx.textAlign = "center";
        ctx.fillText("8.2 BAR", 64, 98);
        var tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return new THREE.MeshBasicMaterial({ map: tex });
      });

      // Multi-Tier Sculpted Wrap-Around Cockpit Dashboard
      var dash = new THREE.Mesh(
        getGeo("glb_bus_dash_v8", function () { return new THREE.BoxGeometry(1.94, 0.34, 0.62); }),
        softDashMat
      );
      dash.position.set(0, 1.32, 3.96);
      // Sloped soft-touch upper dash pad + sculpted front lip + full-width brushed aluminum trim inlay
      var dashUpperPad = new THREE.Mesh(
        getGeo("glb_bus_dash_upad", function () { return new THREE.BoxGeometry(1.94, 0.065, 0.64); }),
        steerLeatherMat
      );
      dashUpperPad.position.set(0, 1.515, 3.95);
      dashUpperPad.rotation.x = 0.05;
      var dashTopTrim = new THREE.Mesh(
        getGeo("glb_bus_dash_top_v3", function () { return new THREE.BoxGeometry(1.90, 0.024, 0.036); }),
        satinAlloyMat
      );
      dashTopTrim.position.set(0, 1.46, 3.645);
      // Lower curved knee bolster panel + under-dash dark recess
      var dashKneeBolster = new THREE.Mesh(
        getGeo("glb_bus_dash_knee", function () { return new THREE.BoxGeometry(1.92, 0.14, 0.14); }),
        M.darkTrim
      );
      dashKneeBolster.position.set(0, 1.24, 3.68);
      dashKneeBolster.rotation.x = 0.24;
      interior.add(dashUpperPad, dashKneeBolster);

      // 4 Realistic Circular Louvered AC Air Vents with Chrome Outer Rings!
      var acRingGeo = getGeo("glb_bus_ac_ring", function () { return new THREE.TorusGeometry(0.044, 0.008, 8, 18); });
      var acCoreGeo = getGeo("glb_bus_ac_core", function () { return new THREE.CylinderGeometry(0.040, 0.040, 0.026, 14); });
      var acSlatGeo = getGeo("glb_bus_ac_slat", function () { return new THREE.BoxGeometry(0.068, 0.007, 0.018); });
      [-0.80, -0.18, 0.30, 0.82].forEach(function (vx) {
        var ventGrp = new THREE.Group();
        ventGrp.position.set(vx, 1.48, 3.655);
        var vRing = new THREE.Mesh(acRingGeo, M.chrome);
        var vCore = new THREE.Mesh(acCoreGeo, glossBlackMat);
        vCore.rotation.x = Math.PI / 2;
        var s1 = new THREE.Mesh(acSlatGeo, satinAlloyMat); s1.position.set(0, 0.014, -0.012);
        var s2 = new THREE.Mesh(acSlatGeo, satinAlloyMat); s2.position.set(0, 0, -0.012);
        var s3 = new THREE.Mesh(acSlatGeo, satinAlloyMat); s3.position.set(0, -0.014, -0.012);
        ventGrp.add(vRing, vCore, s1, s2, s3);
        interior.add(ventGrp);
      });

      // Pilot Side Wrap-Around Switch Wing Console (left of Pilot -X = -0.88) + Twin Glowing Air-Brake Pressure Gauges!
      var pilotSideWing = new THREE.Mesh(
        getGeo("glb_bus_pilot_wing_v2", function () { return new THREE.BoxGeometry(0.20, 0.30, 0.76); }),
        softDashMat
      );
      pilotSideWing.position.set(-0.88, 1.44, 3.55);
      var pilotWingTop = new THREE.Mesh(
        getGeo("glb_bus_pilot_wing_top_v2", function () { return new THREE.BoxGeometry(0.21, 0.032, 0.74); }),
        glossBlackMat
      );
      pilotWingTop.position.set(-0.88, 1.60, 3.55);
      var wingHazardBtn = new THREE.Mesh(
        getGeo("glb_bus_wing_haz", function () { return new THREE.BoxGeometry(0.044, 0.024, 0.044); }),
        redSafetyMat
      );
      wingHazardBtn.position.set(-0.86, 1.622, 3.74);
      var wingRotaryKnob = new THREE.Mesh(
        getGeo("glb_bus_wing_rot", function () { return new THREE.CylinderGeometry(0.024, 0.028, 0.030, 12); }),
        M.chrome
      );
      wingRotaryKnob.position.set(-0.86, 1.624, 3.64);
      // Mirror-adjust joystick + twin backlit air-brake pressure dials on Pilot Wing
      var mirrorJoy = new THREE.Mesh(
        getGeo("glb_bus_mir_joy", function () { return new THREE.CylinderGeometry(0.010, 0.014, 0.038, 8); }),
        satinAlloyMat
      );
      mirrorJoy.position.set(-0.86, 1.628, 3.55);
      var airDialGeo = getGeo("glb_bus_air_dial", function () { return new THREE.CircleGeometry(0.034, 14); });
      var airBezelGeo = getGeo("glb_bus_air_bezel", function () { return new THREE.TorusGeometry(0.036, 0.005, 6, 14); });
      [3.82, 3.73].forEach(function (az) {
        var aDial = new THREE.Mesh(airDialGeo, airGaugeMat);
        aDial.position.set(-0.85, 1.618, az);
        aDial.rotation.x = -Math.PI / 2;
        var aBez = new THREE.Mesh(airBezelGeo, M.chrome);
        aBez.position.set(-0.85, 1.620, az);
        aBez.rotation.x = Math.PI / 2;
        interior.add(aDial, aBez);
      });

      // Ribbed Driver Rubber Floor Mat + Dead-Pedal Footrest + 3rd Clutch Pedal in Pilot footwell!
      var driverFloorMat = new THREE.Mesh(
        getGeo("glb_bus_drv_mat_v2", function () { return new THREE.BoxGeometry(0.58, 0.018, 0.56); }),
        stepTreadMat
      );
      driverFloorMat.position.set(-0.46, 1.19, 3.56);
      var pedalDead = new THREE.Mesh(
        getGeo("glb_bus_ped_dead", function () { return new THREE.BoxGeometry(0.09, 0.16, 0.03); }),
        stepTreadMat
      );
      pedalDead.position.set(-0.68, 1.27, 3.74);
      pedalDead.rotation.x = -0.36;
      var pedalClutch = new THREE.Mesh(
        getGeo("glb_bus_ped_clt", function () { return new THREE.BoxGeometry(0.082, 0.125, 0.024); }),
        M.darkTrim
      );
      pedalClutch.position.set(-0.30, 1.28, 3.72);
      pedalClutch.rotation.x = -0.34;
      interior.add(pilotSideWing, pilotWingTop, wingHazardBtn, wingRotaryKnob, mirrorJoy, driverFloorMat, pedalDead, pedalClutch);

      // Authentic Ashok Leyland / Tamil Nadu Bus Quilted Front-Engine Bonnet (Doghouse) between Pilot & Co-Pilot!
      var engineBonnet = new THREE.Mesh(
        getGeo("glb_bus_eng_bonnet", function () { return new THREE.BoxGeometry(0.46, 0.44, 0.86); }),
        quiltedLeatherMat
      );
      engineBonnet.position.set(0.02, 1.38, 3.52);
      var bonnetTopTrim = new THREE.Mesh(
        getGeo("glb_bus_eng_top", function () { return new THREE.BoxGeometry(0.45, 0.032, 0.83); }),
        softDashMat
      );
      bonnetTopTrim.position.set(0.02, 1.61, 3.52);
      var ticketTray = new THREE.Mesh(
        getGeo("glb_bus_tkt_tray", function () { return new THREE.BoxGeometry(0.24, 0.04, 0.16); }),
        M.chrome
      );
      ticketTray.position.set(0.04, 1.64, 3.54);
      // Clip-on Route Manifest Clipboard resting beside coin tray on engine bonnet!
      var clipBoard = new THREE.Mesh(
        getGeo("glb_bus_clip_b", function () { return new THREE.BoxGeometry(0.16, 0.014, 0.22); }),
        M.darkTrim
      );
      clipBoard.position.set(0.04, 1.634, 3.28);
      clipBoard.rotation.y = 0.14;
      var clipPaper = new THREE.Mesh(
        getGeo("glb_bus_clip_p", function () { return new THREE.PlaneGeometry(0.14, 0.19); }),
        paperSheetMat
      );
      clipPaper.position.set(0, 0.009, 0);
      clipPaper.rotation.x = -Math.PI / 2;
      var clipMetal = new THREE.Mesh(
        getGeo("glb_bus_clip_m", function () { return new THREE.BoxGeometry(0.06, 0.018, 0.024); }),
        M.chrome
      );
      clipMetal.position.set(0, 0.014, 0.095);
      clipBoard.add(clipPaper, clipMetal);
      interior.add(clipBoard);

      // Sculpted Anti-Glare Instrument Binnacle Hood with Contoured Side Cheeks & Satin Trim Arch
      var binnacleHood = new THREE.Mesh(
        getGeo("glb_bus_binnacle_v3", function () { return new THREE.BoxGeometry(0.68, 0.22, 0.30); }),
        steerLeatherMat
      );
      binnacleHood.position.set(-0.46, 1.66, 3.80);
      var binnacleVisor = new THREE.Mesh(
        getGeo("glb_bus_bin_visor", function () { return new THREE.BoxGeometry(0.70, 0.032, 0.34); }),
        softDashMat
      );
      binnacleVisor.position.set(-0.46, 1.78, 3.78);
      binnacleVisor.rotation.x = 0.08;
      var binnacleFrame = new THREE.Mesh(
        getGeo("glb_bus_bin_frame", function () { return new THREE.BoxGeometry(0.64, 0.20, 0.018); }),
        satinAlloyMat
      );
      binnacleFrame.position.set(-0.46, 1.67, 3.655);
      binnacleFrame.rotation.x = -0.28;
      interior.add(binnacleVisor, binnacleFrame);

      // LIVE Dynamic Functional Instrument Cluster Canvas (Real moving Speedo & RPM needles, Gear, Air Bar & Switch Lamps!)
      var liveClusterCanvas = null;
      var liveClusterCtx = null;
      var liveClusterTex = null;
      var gaugeClusterMat = null;
      if (isPlayerBus && typeof document !== "undefined") {
        liveClusterCanvas = document.createElement("canvas");
        liveClusterCanvas.width = 512;
        liveClusterCanvas.height = 160;
        liveClusterCtx = liveClusterCanvas.getContext("2d");
        liveClusterTex = new THREE.CanvasTexture(liveClusterCanvas);
        liveClusterTex.encoding = THREE.sRGBEncoding;
        gaugeClusterMat = new THREE.MeshBasicMaterial({ map: liveClusterTex });
      } else {
        gaugeClusterMat = getMat("glb_bus_gauges_mat", function () { return new THREE.MeshBasicMaterial({ map: makeDashGaugeTex() }); });
      }
      var gaugeCluster = new THREE.Mesh(
        getGeo("glb_bus_gauges_geo_v3", function () { return new THREE.PlaneGeometry(0.60, 0.18); }),
        gaugeClusterMat
      );
      gaugeCluster.position.set(-0.46, 1.67, 3.642);
      gaugeCluster.rotation.set(-0.28, Math.PI, 0);

      // Angled Center GPS Navigation & Live Cabin CCTV Touchscreen Monitor + Brushed Climate Control Panel!
      var gpsFrame = new THREE.Mesh(
        getGeo("glb_bus_gps_f_v2", function () { return new THREE.BoxGeometry(0.34, 0.21, 0.034); }),
        glossBlackMat
      );
      gpsFrame.position.set(-0.02, 1.75, 3.78);
      gpsFrame.rotation.set(-0.18, Math.PI + 0.26, 0);
      var gpsScreen = new THREE.Mesh(
        getGeo("glb_bus_gps_s", function () { return new THREE.PlaneGeometry(0.295, 0.172); }),
        getMat("glb_bus_gps_mat", function () { return new THREE.MeshBasicMaterial({ map: makeCockpitGpsTex() }); })
      );
      gpsScreen.position.set(0, 0, 0.019);
      gpsFrame.add(gpsScreen);

      // Rotary Climate Control & USB Fascia directly below GPS Monitor
      var hvacFascia = new THREE.Mesh(
        getGeo("glb_bus_hvac_panel", function () { return new THREE.BoxGeometry(0.34, 0.09, 0.03); }),
        satinAlloyMat
      );
      hvacFascia.position.set(-0.02, 1.615, 3.74);
      hvacFascia.rotation.set(-0.26, Math.PI + 0.26, 0);
      var dialGeo = getGeo("glb_bus_hvac_dial", function () { return new THREE.CylinderGeometry(0.024, 0.026, 0.022, 14); });
      var dialRingGeo = getGeo("glb_bus_hvac_ring", function () { return new THREE.TorusGeometry(0.026, 0.004, 6, 14); });
      [-0.10, 0, 0.10].forEach(function (dx) {
        var hDial = new THREE.Mesh(dialGeo, glossBlackMat);
        hDial.rotation.x = Math.PI / 2;
        hDial.position.set(dx, 0, 0.020);
        var hRing = new THREE.Mesh(dialRingGeo, cabinLedMat);
        hRing.position.set(dx, 0, 0.016);
        hvacFascia.add(hDial, hRing);
      });
      interior.add(hvacFascia);

      // Interactive 3D Tactile Rocker Switch Console (5 real glowing 3D rocker switches: DOOR, LIGHT, WIPER, BEAM, FAN!)
      var swConsoleBase = new THREE.Mesh(
        getGeo("glb_bus_sw_base", function () { return new THREE.BoxGeometry(0.38, 0.04, 0.16); }),
        glossBlackMat
      );
      swConsoleBase.position.set(-0.04, 1.545, 3.68);
      swConsoleBase.rotation.set(-0.36, Math.PI + 0.18, 0);
      var rockerGeo = getGeo("glb_bus_rocker_cap", function () { return new THREE.BoxGeometry(0.046, 0.028, 0.068); });
      var rockerSwitches = {};
      var rockerDefs = [
        { id: "door", x: -0.13, onCol: 0x22c55e, offCol: 0x1e293b },
        { id: "lights", x: -0.065, onCol: 0xfacc15, offCol: 0x1e293b },
        { id: "wipers", x: 0.0, onCol: 0x38bdf8, offCol: 0x1e293b },
        { id: "headlights", x: 0.065, onCol: 0xf8fafc, offCol: 0x1e293b },
        { id: "fan", x: 0.13, onCol: 0xf97316, offCol: 0x1e293b }
      ];
      rockerDefs.forEach(function (rd) {
        var rm = isPlayerBus ? new THREE.MeshBasicMaterial({ color: rd.offCol }) : M.darkTrim;
        var cap = new THREE.Mesh(rockerGeo, rm);
        cap.position.set(rd.x, 0.028, 0);
        swConsoleBase.add(cap);
        rockerSwitches[rd.id] = { mesh: cap, mat: rm, onCol: rd.onCol, offCol: rd.offCol };
      });

      // LIVE Animated Floor Gear Shift Lever Pivot (Tall Indian coach chrome stalk + pleated rubber gaiter!)
      var gearPivot = new THREE.Group();
      gearPivot.position.set(-0.18, 1.30, 3.54);
      var gearBoot = new THREE.Mesh(
        getGeo("glb_bus_gear_boot_v2", function () { return new THREE.ConeGeometry(0.062, 0.12, 12); }),
        steerLeatherMat
      );
      gearBoot.position.set(0, 0.06, 0);
      var gearTrimRing = new THREE.Mesh(
        getGeo("glb_bus_gear_ring", function () { return new THREE.TorusGeometry(0.064, 0.008, 6, 16); }),
        M.chrome
      );
      gearTrimRing.rotation.x = Math.PI / 2;
      gearTrimRing.position.set(0, 0.008, 0);
      var gearStick = new THREE.Mesh(
        getGeo("glb_bus_gear_stick_v2", function () { return new THREE.CylinderGeometry(0.013, 0.017, 0.48, 10); }),
        M.chrome
      );
      gearStick.position.set(0, 0.27, 0);
      var gearKnob = new THREE.Mesh(
        getGeo("glb_bus_gear_knob_v2", function () { return new THREE.SphereGeometry(0.044, 14, 12); }),
        glossBlackMat
      );
      gearKnob.position.set(0, 0.52, 0);
      var gearKnobCap = new THREE.Mesh(
        getGeo("glb_bus_gear_cap", function () { return new THREE.CylinderGeometry(0.024, 0.024, 0.008, 12); }),
        safetyYellowMat
      );
      gearKnobCap.position.set(0, 0.558, 0);
      gearPivot.add(gearBoot, gearTrimRing, gearStick, gearKnob, gearKnobCap);

      // LIVE Animated Pneumatic Parking Handbrake Valve Lever mounted on Pilot Side Wing!
      var handBrakePivot = new THREE.Group();
      handBrakePivot.position.set(-0.82, 1.56, 3.48);
      var handBrake = new THREE.Mesh(
        getGeo("glb_bus_hbrake", function () { return new THREE.BoxGeometry(0.032, 0.22, 0.046); }),
        redSafetyMat
      );
      handBrake.position.set(0, 0.10, 0);
      var handBrakeGrip = new THREE.Mesh(
        getGeo("glb_bus_hbrake_g", function () { return new THREE.CylinderGeometry(0.022, 0.022, 0.08, 10); }),
        glossBlackMat
      );
      handBrakeGrip.rotation.z = Math.PI / 2;
      handBrakeGrip.position.set(0, 0.205, 0);
      handBrakePivot.add(handBrake, handBrakeGrip);

      // LIVE Animated 3D Foot Pedals (Steel Arm + Ribbed Accelerator & Wide Brake Pad) in driver footwell
      var pedalAccPivot = new THREE.Group();
      pedalAccPivot.position.set(-0.56, 1.21, 3.74);
      var pedalAcc = new THREE.Mesh(
        getGeo("glb_bus_ped_acc", function () { return new THREE.BoxGeometry(0.064, 0.19, 0.022); }),
        satinAlloyMat
      );
      pedalAcc.position.set(0, 0.07, 0);
      pedalAcc.rotation.x = -0.42;
      pedalAccPivot.add(pedalAcc);

      var pedalBrkPivot = new THREE.Group();
      pedalBrkPivot.position.set(-0.43, 1.22, 3.72);
      var pedalBrk = new THREE.Mesh(
        getGeo("glb_bus_ped_brk", function () { return new THREE.BoxGeometry(0.118, 0.125, 0.026); }),
        stepTreadMat
      );
      pedalBrk.position.set(0, 0.06, 0);
      pedalBrk.rotation.x = -0.34;
      pedalBrkPivot.add(pedalBrk);

      // Authentic Tamil Nadu Driver Dashboard Brass Vinayagar/Temple Idol + Marigold & Jasmine Pooja Garland!
      var charmPad = new THREE.Mesh(
        getGeo("glb_bus_charm_pad", function () { return new THREE.CylinderGeometry(0.065, 0.072, 0.016, 10); }),
        redSafetyMat
      );
      charmPad.position.set(0.24, 1.545, 3.92);
      var charmBase = new THREE.Mesh(
        getGeo("glb_bus_charm_b", function () { return new THREE.CylinderGeometry(0.042, 0.048, 0.028, 10); }),
        safetyYellowMat
      );
      charmBase.position.set(0.24, 1.565, 3.92);
      var charmTop = new THREE.Mesh(
        getGeo("glb_bus_charm_t", function () { return new THREE.ConeGeometry(0.032, 0.088, 8); }),
        safetyYellowMat
      );
      charmTop.position.set(0.24, 1.622, 3.92);

      // Hanging Tamil Nadu Orange Marigold & White Jasmine Garland along upper windshield brow!
      var marigoldMat = getMat("glb_bus_marigold", function () { return new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72 }); });
      var jasmineMat = getMat("glb_bus_jasmine", function () { return new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }); });
      var flowerBeadGeo = getGeo("glb_bus_flw_bead", function () { return new THREE.SphereGeometry(0.026, 6, 5); });
      for (var fi = -5; fi <= 5; fi++) {
        var fx = fi * 0.11;
        var sag = (1 - (fi * fi) / 28) * 0.11;
        var bead = new THREE.Mesh(flowerBeadGeo, (Math.abs(fi) % 2 === 0) ? marigoldMat : jasmineMat);
        bead.position.set(fx, 2.75 - sag, 3.96);
        interior.add(bead);
      }

      // Authentic Spinning Stainless Steel Tamil Nadu Driver Cabin Fan mounted at top-left pillar!
      var fanMount = new THREE.Group();
      fanMount.position.set(-0.78, 2.62, 3.82);
      fanMount.rotation.set(0.26, 0.42, 0);
      var fanCage = new THREE.Mesh(
        getGeo("glb_bus_fan_cage", function () { return new THREE.TorusGeometry(0.11, 0.008, 6, 14); }),
        M.chrome
      );
      var fanMotor = new THREE.Mesh(
        getGeo("glb_bus_fan_mot", function () { return new THREE.CylinderGeometry(0.032, 0.032, 0.06, 8); }),
        M.darkTrim
      );
      fanMotor.rotation.x = Math.PI / 2;
      fanMotor.position.z = 0.025;
      var fanBladesPivot = new THREE.Group();
      var fanBladeGeo = getGeo("glb_bus_fan_bld", function () { return new THREE.BoxGeometry(0.17, 0.032, 0.006); });
      var fb1 = new THREE.Mesh(fanBladeGeo, M.chrome);
      var fb2 = new THREE.Mesh(fanBladeGeo, M.chrome);
      fb2.rotation.z = Math.PI / 2;
      fanBladesPivot.add(fb1, fb2);
      fanMount.add(fanCage, fanMotor, fanBladesPivot);

      // Overhead Twin Tinted Pilot & Co-Pilot Sun Visors + Overhead Storage Lockers + Bus Radio Console + Reading Lamps!
      var sunVisorGeo = getGeo("glb_bus_sunvisor", function () { return new THREE.BoxGeometry(0.62, 0.14, 0.018); });
      var visorMat = getMat("glb_bus_visor_mat", function () {
        return new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.25, transparent: true, opacity: 0.78 });
      });
      var pilotVisor = new THREE.Mesh(sunVisorGeo, visorMat);
      pilotVisor.position.set(-0.48, 2.74, 3.96);
      pilotVisor.rotation.x = 0.28;
      var coPilotVisor = new THREE.Mesh(sunVisorGeo, visorMat);
      coPilotVisor.position.set(0.54, 2.74, 3.96);
      coPilotVisor.rotation.x = 0.28;
      var overheadRadio = new THREE.Mesh(
        getGeo("glb_bus_radio_box", function () { return new THREE.BoxGeometry(0.38, 0.11, 0.18); }),
        glossBlackMat
      );
      overheadRadio.position.set(-0.04, 2.78, 3.84);
      var radioLed = new THREE.Mesh(
        getGeo("glb_bus_radio_led", function () { return new THREE.BoxGeometry(0.20, 0.034, 0.01); }),
        cabinLedMat
      );
      radioLed.position.set(-0.04, 2.78, 3.748);
      // Overhead Driver & Co-Pilot Lockable Cubby Compartments + Reading Map Spotlights
      [-0.56, 0.56].forEach(function (cx) {
        var cubby = new THREE.Mesh(
          getGeo("glb_bus_ov_cubby", function () { return new THREE.BoxGeometry(0.56, 0.16, 0.24); }),
          softDashMat
        );
        cubby.position.set(cx, 2.86, 3.78);
        var cubbyLatch = new THREE.Mesh(
          getGeo("glb_bus_ov_latch", function () { return new THREE.BoxGeometry(0.08, 0.02, 0.02); }),
          M.chrome
        );
        cubbyLatch.position.set(cx, 2.82, 3.655);
        var readSpot = new THREE.Mesh(
          getGeo("glb_bus_read_spot", function () { return new THREE.CylinderGeometry(0.022, 0.026, 0.016, 10); }),
          cabinLedMat
        );
        readSpot.position.set(cx, 2.775, 3.74);
        interior.add(cubby, cubbyLatch, readSpot);
      });
      interior.add(pilotVisor, coPilotVisor, overheadRadio, radioLed);

      // Red Fire Extinguisher Cylinder mounted neatly beside the center engine bonnet!
      var fireExt = new THREE.Mesh(
        getGeo("glb_bus_fire_ext", function () { return new THREE.CylinderGeometry(0.052, 0.052, 0.34, 9); }),
        redSafetyMat
      );
      fireExt.position.set(0.28, 1.40, 3.24);

      // =========================================================================
      // REALISTIC SCULPTED COMMERCIAL BUS STEERING COLUMN & 4-SPOKE DEEP-DISH WHEEL
      // Tapered shroud, rubber bellows boot, chrome ignition lock + brass key,
      // multi-function indicator & retarder stalks, stitched leather rim with
      // sculpted 10-&-2 thumb grips, 4 deep-dish angled alloy/matte spokes,
      // backlit cruise/media switch pods & textured coach-emblem pressable HORN pad!
      // =========================================================================
      var steerCol = new THREE.Group();
      steerCol.position.set(-0.46, 1.62, 3.74);
      steerCol.rotation.x = Math.PI * 0.24;
      var colShaft = new THREE.Mesh(
        getGeo("glb_bus_steer_col_v3", function () { return new THREE.CylinderGeometry(0.044, 0.056, 0.44, 14); }),
        softDashMat
      );
      steerCol.add(colShaft);
      // Corrugated rubber steering column bellows at dash entry
      var bellowsGeo = getGeo("glb_bus_col_bellow", function () { return new THREE.TorusGeometry(0.058, 0.012, 8, 16); });
      [-0.17, -0.13, -0.09].forEach(function (by) {
        var bRing = new THREE.Mesh(bellowsGeo, steerLeatherMat);
        bRing.rotation.x = Math.PI / 2;
        bRing.position.y = by;
        steerCol.add(bRing);
      });
      // Upper sculpted steering housing shroud + ignition cylinder & inserted key
      var colShroud = new THREE.Mesh(
        getGeo("glb_bus_col_shroud", function () { return new THREE.CylinderGeometry(0.068, 0.054, 0.13, 14); }),
        glossBlackMat
      );
      colShroud.position.y = 0.17;
      var ignLock = new THREE.Mesh(
        getGeo("glb_bus_ign_lock", function () { return new THREE.CylinderGeometry(0.016, 0.016, 0.036, 10); }),
        M.chrome
      );
      ignLock.rotation.z = Math.PI / 2;
      ignLock.position.set(0.072, 0.14, 0.01);
      var ignKeyHead = new THREE.Mesh(
        getGeo("glb_bus_ign_key", function () { return new THREE.BoxGeometry(0.042, 0.026, 0.010); }),
        redSafetyMat
      );
      ignKeyHead.position.set(0.104, 0.14, 0.01);
      steerCol.add(colShroud, ignLock, ignKeyHead);

      // Dual Multi-Function Commercial Stalks (Left Turn/Wiper + Right Exhaust Retarder Paddle)
      var stalkGeo = getGeo("glb_bus_col_stalk_v2", function () { return new THREE.CylinderGeometry(0.008, 0.011, 0.18, 8); });
      var stalkTipGeo = getGeo("glb_bus_stalk_tip", function () { return new THREE.CylinderGeometry(0.015, 0.013, 0.055, 10); });
      var colStalkL = new THREE.Group();
      colStalkL.position.set(-0.56, 1.77, 3.74);
      colStalkL.rotation.z = Math.PI * 0.44;
      var slBar = new THREE.Mesh(stalkGeo, glossBlackMat);
      var slTip = new THREE.Mesh(stalkTipGeo, satinAlloyMat);
      slTip.position.y = 0.085;
      colStalkL.add(slBar, slTip);
      var colStalkR = new THREE.Group();
      colStalkR.position.set(-0.36, 1.77, 3.74);
      colStalkR.rotation.z = -Math.PI * 0.44;
      var srBar = new THREE.Mesh(stalkGeo, glossBlackMat);
      var srTip = new THREE.Mesh(stalkTipGeo, satinAlloyMat);
      srTip.position.y = 0.085;
      colStalkR.add(srBar, srTip);
      interior.add(colStalkL, colStalkR);

      // Live Multi-Turn 3D Deep-Dish 4-Spoke Commercial Bus Steering Wheel Assembly!
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.46, 1.83, 3.69);
      wheelPivot.rotation.x = Math.PI * 0.28;
      // Contoured high-resolution stitched leather rim
      var wheelRim = new THREE.Mesh(
        getGeo("glb_bus_steer_v5", function () { return new THREE.TorusGeometry(0.244, 0.026, 16, 40); }),
        steerLeatherMat
      );
      // Sculpted ergonomic 10-and-2 thumb bolster grip sleeves
      var thumbGripGeo = getGeo("glb_bus_thumb_grip", function () { return new THREE.TorusGeometry(0.244, 0.030, 12, 12, 0.56); });
      var gripL = new THREE.Mesh(thumbGripGeo, softDashMat);
      gripL.rotation.z = Math.PI * 0.62;
      var gripR = new THREE.Mesh(thumbGripGeo, softDashMat);
      gripR.rotation.z = Math.PI * 0.20;
      // Subtle top-center alignment marker ring flush on rim
      var wheelTopMark = new THREE.Mesh(
        getGeo("glb_bus_steer_tmk_v3", function () { return new THREE.TorusGeometry(0.244, 0.0285, 10, 8, 0.11); }),
        safetyYellowMat
      );
      wheelTopMark.rotation.z = Math.PI * 0.482;

      // Deep-dish stepped central steering boss + satin-chrome surround bezel
      var wheelHub = new THREE.Mesh(
        getGeo("glb_bus_steer_hub_v3", function () { return new THREE.CylinderGeometry(0.086, 0.096, 0.068, 22); }),
        steerLeatherMat
      );
      wheelHub.rotation.x = Math.PI / 2;
      wheelHub.position.set(0, 0, 0.016);
      var wheelHubCollar = new THREE.Mesh(
        getGeo("glb_bus_steer_collar", function () { return new THREE.CylinderGeometry(0.064, 0.078, 0.055, 18); }),
        softDashMat
      );
      wheelHubCollar.rotation.x = Math.PI / 2;
      wheelHubCollar.position.set(0, 0, 0.065);

      // 4 Sculpted Angled Deep-Dish Spokes (Upper Horizontal Pair + Lower Twin V-Spokes)
      var upperSpokeGeo = getGeo("glb_bus_uspoke", function () { return new THREE.BoxGeometry(0.165, 0.044, 0.024); });
      var upperInlayGeo = getGeo("glb_bus_uinlay", function () { return new THREE.BoxGeometry(0.145, 0.022, 0.010); });
      var lowerSpokeGeo = getGeo("glb_bus_lspoke", function () { return new THREE.BoxGeometry(0.036, 0.165, 0.022); });
      var thumbPodGeo = getGeo("glb_bus_thumb_pod", function () { return new THREE.BoxGeometry(0.048, 0.038, 0.016); });
      var microBtnGeo = getGeo("glb_bus_micro_btn", function () { return new THREE.BoxGeometry(0.014, 0.014, 0.008); });

      [-1, 1].forEach(function (side) {
        // Upper dish spoke angled slightly downward & recessed into hub
        var uSpoke = new THREE.Mesh(upperSpokeGeo, softDashMat);
        uSpoke.position.set(side * 0.145, -0.018, 0.016);
        uSpoke.rotation.z = side * -0.14;
        uSpoke.rotation.y = side * 0.22;
        var uInlay = new THREE.Mesh(upperInlayGeo, satinAlloyMat);
        uInlay.position.set(side * 0.145, -0.018, 0.002);
        uInlay.rotation.z = side * -0.14;
        uInlay.rotation.y = side * 0.22;
        // Backlit thumb control button pod (Cruise / Audio / Menu)
        var tPod = new THREE.Mesh(thumbPodGeo, glossBlackMat);
        tPod.position.set(side * 0.135, -0.014, -0.005);
        tPod.rotation.z = side * -0.14;
        var tBtn1 = new THREE.Mesh(microBtnGeo, cabinLedMat);
        tBtn1.position.set(-0.011, 0.006, -0.008);
        var tBtn2 = new THREE.Mesh(microBtnGeo, cabinLedMat);
        tBtn2.position.set(0.011, -0.006, -0.008);
        tPod.add(tBtn1, tBtn2);
        // Lower twin V-spoke angled cleanly to 5- and 7-o'clock positions
        var lSpoke = new THREE.Mesh(lowerSpokeGeo, softDashMat);
        lSpoke.position.set(side * 0.088, -0.138, 0.018);
        lSpoke.rotation.z = side * 0.56;
        lSpoke.rotation.x = -0.22;
        var lTrim = new THREE.Mesh(
          getGeo("glb_bus_ltrim", function () { return new THREE.BoxGeometry(0.016, 0.145, 0.008); }),
          satinAlloyMat
        );
        lTrim.position.set(side * 0.088, -0.138, 0.004);
        lTrim.rotation.z = side * 0.56;
        lTrim.rotation.x = -0.22;
        wheelPivot.add(uSpoke, uInlay, tPod, lSpoke, lTrim);
      });

      // Interactive Pressable Center HORN Pad with Crisp Coach Emblem & Chrome Bezel Ring!
      var hornCapMat = isPlayerBus
        ? new THREE.MeshStandardMaterial({ color: 0x1e2430, emissive: 0x0f172a, emissiveIntensity: 0.25, roughness: 0.36, metalness: 0.35 })
        : softDashMat;
      var hornCapMesh = new THREE.Mesh(
        getGeo("glb_bus_horn_cap_v2", function () { return new THREE.CylinderGeometry(0.068, 0.074, 0.026, 20); }),
        hornCapMat
      );
      hornCapMesh.rotation.x = Math.PI / 2;
      hornCapMesh.position.set(0, 0, -0.024);
      // Textured Coach Emblem face mounted flush on driver-facing side of horn pad
      var hornFace = new THREE.Mesh(
        getGeo("glb_bus_horn_face", function () { return new THREE.CircleGeometry(0.062, 22); }),
        hornEmblemTex
      );
      hornFace.rotation.set(Math.PI / 2, 0, Math.PI);
      hornFace.position.set(0, -0.0145, 0);
      hornCapMesh.add(hornFace);
      var hornRingMesh = new THREE.Mesh(
        getGeo("glb_bus_horn_ring_v2", function () { return new THREE.TorusGeometry(0.074, 0.0065, 8, 24); }),
        M.chrome
      );
      hornRingMesh.position.set(0, 0, -0.032);
      wheelPivot.add(wheelRim, gripL, gripR, wheelTopMark, wheelHub, wheelHubCollar, hornCapMesh, hornRingMesh);

      // Helper to add Realistic Bolstered Air-Suspension Captain Seat details (bellows, bolsters, headrest posts, 3-point belt)
      function addCaptainSeatDetails(sx, sz, beltSide) {
        // Pneumatic air-suspension corrugated rubber bellows + chrome height lever
        var sBellGeo = getGeo("glb_bus_seat_bellow", function () { return new THREE.TorusGeometry(0.14, 0.022, 8, 16); });
        [1.20, 1.26, 1.32].forEach(function (by) {
          var sb = new THREE.Mesh(sBellGeo, steerLeatherMat);
          sb.rotation.x = Math.PI / 2;
          sb.position.set(sx, by, sz);
          interior.add(sb);
        });
        var airLever = new THREE.Mesh(
          getGeo("glb_bus_air_lever", function () { return new THREE.BoxGeometry(0.022, 0.024, 0.14); }),
          satinAlloyMat
        );
        airLever.position.set(sx + beltSide * 0.27, 1.40, sz + 0.08);
        // Sculpted Side Thigh & Lumbar Bolsters flanking seat cushion & backrest
        var thighBolGeo = getGeo("glb_bus_thigh_bol", function () { return new THREE.BoxGeometry(0.085, 0.16, 0.48); });
        var backBolGeo = getGeo("glb_bus_back_bol", function () { return new THREE.BoxGeometry(0.085, 0.68, 0.16); });
        [-1, 1].forEach(function (bs) {
          var tb = new THREE.Mesh(thighBolGeo, steerLeatherMat);
          tb.position.set(sx + bs * 0.24, 1.48, sz);
          var bb = new THREE.Mesh(backBolGeo, steerLeatherMat);
          bb.position.set(sx + bs * 0.24, 1.84, sz - 0.18);
          bb.rotation.x = -0.10;
          interior.add(tb, bb);
        });
        // Twin Chrome Headrest Support Rods
        var hrPostGeo = getGeo("glb_bus_hr_post", function () { return new THREE.CylinderGeometry(0.009, 0.009, 0.12, 8); });
        [-0.08, 0.08].forEach(function (hx) {
          var hp = new THREE.Mesh(hrPostGeo, M.chrome);
          hp.position.set(sx + hx, 2.18, sz - 0.22);
          interior.add(hp);
        });
        // High-Visibility Red 3-Point Safety Seat Belt Strap + Chrome Latch Buckle!
        var beltStrap = new THREE.Mesh(
          getGeo("glb_bus_belt_strap", function () { return new THREE.BoxGeometry(0.044, 0.68, 0.012); }),
          seatBeltMat
        );
        beltStrap.position.set(sx + beltSide * 0.04, 1.82, sz - 0.13);
        beltStrap.rotation.z = beltSide * -0.44;
        beltStrap.rotation.x = -0.10;
        var beltBuckle = new THREE.Mesh(
          getGeo("glb_bus_belt_bkl", function () { return new THREE.BoxGeometry(0.048, 0.068, 0.024); }),
          redSafetyMat
        );
        beltBuckle.position.set(sx - beltSide * 0.22, 1.56, sz + 0.04);
        interior.add(airLever, beltStrap, beltBuckle);
      }

      // Ergonomic Air-Suspension Pilot (Driver) Captain Seat with bolsters, armrests & 3-point belt
      var drvSeatCush = new THREE.Mesh(
        getGeo("glb_bus_drv_cush", function () { return new THREE.BoxGeometry(0.46, 0.14, 0.46); }),
        quiltedLeatherMat
      );
      drvSeatCush.position.set(-0.46, 1.46, 3.24);
      var drvSeatPed = new THREE.Mesh(
        getGeo("glb_bus_drv_ped", function () { return new THREE.BoxGeometry(0.24, 0.28, 0.28); }),
        M.darkTrim
      );
      drvSeatPed.position.set(-0.46, 1.28, 3.24);
      var drvSeatBack = new THREE.Mesh(
        getGeo("glb_bus_drv_seat", function () { return new THREE.BoxGeometry(0.46, 0.72, 0.12); }),
        quiltedLeatherMat
      );
      drvSeatBack.position.set(-0.46, 1.84, 3.04);
      drvSeatBack.rotation.x = -0.10;
      var drvHeadrest = new THREE.Mesh(
        getGeo("glb_bus_drv_hr", function () { return new THREE.BoxGeometry(0.30, 0.18, 0.10); }),
        headrestEmbroiderMat
      );
      drvHeadrest.position.set(-0.46, 2.26, 3.00);
      var armRestGeo = getGeo("glb_bus_armrest", function () { return new THREE.BoxGeometry(0.065, 0.065, 0.36); });
      var drvArmL = new THREE.Mesh(armRestGeo, steerLeatherMat);
      drvArmL.position.set(-0.71, 1.66, 3.24);
      var drvArmR = new THREE.Mesh(armRestGeo, steerLeatherMat);
      drvArmR.position.set(-0.21, 1.66, 3.24);
      interior.add(drvArmL, drvArmR);
      addCaptainSeatDetails(-0.46, 3.24, -1);

      // =========================================================================
      // DEDICATED REAL 3D CO-PILOT / CONDUCTOR STATION (x = +0.58)
      // Bolstered Air-Suspension Co-Pilot Captain Seat, Armrests, 3-Point Belt,
      // Front Glovebox + Map Cubby, Chrome Grab Bar with Rubber Grip, ETM Ticket
      // Printer with Thermal Roll, Recessed Cup Holder + Water Bottle & Guardrail!
      // =========================================================================
      var coPilotSeatPed = new THREE.Mesh(
        getGeo("glb_bus_drv_ped", function () { return new THREE.BoxGeometry(0.24, 0.28, 0.28); }),
        M.darkTrim
      );
      coPilotSeatPed.position.set(0.58, 1.28, 3.16);
      var coPilotSeatCush = new THREE.Mesh(
        getGeo("glb_bus_drv_cush", function () { return new THREE.BoxGeometry(0.46, 0.14, 0.46); }),
        quiltedLeatherMat
      );
      coPilotSeatCush.position.set(0.58, 1.46, 3.16);
      var coPilotSeatBack = new THREE.Mesh(
        getGeo("glb_bus_drv_seat", function () { return new THREE.BoxGeometry(0.46, 0.72, 0.12); }),
        quiltedLeatherMat
      );
      coPilotSeatBack.position.set(0.58, 1.84, 2.96);
      coPilotSeatBack.rotation.x = -0.10;
      var coPilotHeadrest = new THREE.Mesh(
        getGeo("glb_bus_drv_hr", function () { return new THREE.BoxGeometry(0.30, 0.18, 0.10); }),
        headrestEmbroiderMat
      );
      coPilotHeadrest.position.set(0.58, 2.26, 2.92);
      var coPilotArmL = new THREE.Mesh(armRestGeo, steerLeatherMat);
      coPilotArmL.position.set(0.33, 1.66, 3.16);
      var coPilotArmR = new THREE.Mesh(armRestGeo, steerLeatherMat);
      coPilotArmR.position.set(0.83, 1.66, 3.16);
      addCaptainSeatDetails(0.58, 3.16, 1);

      // Co-Pilot Front Dash Module: Chrome Safety Grab Bar with Molded Grip, Glovebox, ETM & Cup Holder!
      var coGrabBar = new THREE.Mesh(
        getGeo("glb_bus_co_grab", function () { return new THREE.CylinderGeometry(0.018, 0.018, 0.56, 10); }),
        M.chrome
      );
      coGrabBar.rotation.z = Math.PI / 2;
      coGrabBar.position.set(0.58, 1.56, 3.63);
      var coGrabSleeve = new THREE.Mesh(
        getGeo("glb_bus_co_gsleeve", function () { return new THREE.CylinderGeometry(0.023, 0.023, 0.30, 10); }),
        steerLeatherMat
      );
      coGrabSleeve.rotation.z = Math.PI / 2;
      coGrabSleeve.position.set(0.58, 1.56, 3.63);
      var coGrabPostGeo = getGeo("glb_bus_co_gpost", function () { return new THREE.CylinderGeometry(0.015, 0.015, 0.10, 8); });
      var coGrabPostL = new THREE.Mesh(coGrabPostGeo, M.chrome);
      coGrabPostL.rotation.x = Math.PI / 2;
      coGrabPostL.position.set(0.34, 1.56, 3.68);
      var coGrabPostR = new THREE.Mesh(coGrabPostGeo, M.chrome);
      coGrabPostR.rotation.x = Math.PI / 2;
      coGrabPostR.position.set(0.82, 1.56, 3.68);

      var coGlovebox = new THREE.Mesh(
        getGeo("glb_bus_co_glove", function () { return new THREE.BoxGeometry(0.46, 0.18, 0.04); }),
        softDashMat
      );
      coGlovebox.position.set(0.58, 1.38, 3.64);
      var coGloveLatch = new THREE.Mesh(
        getGeo("glb_bus_co_glatch", function () { return new THREE.BoxGeometry(0.11, 0.026, 0.032); }),
        M.chrome
      );
      coGloveLatch.position.set(0.58, 1.44, 3.618);

      // Conductor Electronic Ticket Machine (ETM) with Glowing Green LCD, Keypad & Paper Roll!
      var etmBody = new THREE.Mesh(
        getGeo("glb_bus_etm_body", function () { return new THREE.BoxGeometry(0.11, 0.048, 0.18); }),
        glossBlackMat
      );
      etmBody.position.set(0.48, 1.565, 3.84);
      etmBody.rotation.y = -0.18;
      var etmScreen = new THREE.Mesh(
        getGeo("glb_bus_etm_scr", function () { return new THREE.BoxGeometry(0.078, 0.012, 0.056); }),
        cabinLedMat
      );
      etmScreen.position.set(0, 0.025, 0.030);
      var etmPaper = new THREE.Mesh(
        getGeo("glb_bus_etm_paper", function () { return new THREE.BoxGeometry(0.064, 0.022, 0.036); }),
        paperSheetMat
      );
      etmPaper.position.set(0, 0.028, 0.078);
      etmPaper.rotation.x = 0.35;
      etmBody.add(etmScreen, etmPaper);

      // Blue Mineral Water Bottle nested in a Chrome-Rimmed Recessed Cup Holder!
      var cupHolderRing = new THREE.Mesh(
        getGeo("glb_bus_cup_ring", function () { return new THREE.TorusGeometry(0.042, 0.007, 8, 18); }),
        M.chrome
      );
      cupHolderRing.rotation.x = Math.PI / 2;
      cupHolderRing.position.set(0.76, 1.548, 3.86);
      var bottleMat = getMat("glb_bus_water_bottle", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.78, clearcoat: 1.0 });
      });
      var waterBottle = new THREE.Mesh(
        getGeo("glb_bus_wbottle", function () { return new THREE.CylinderGeometry(0.034, 0.034, 0.19, 10); }),
        bottleMat
      );
      waterBottle.position.set(0.76, 1.635, 3.86);
      var bottleCap = new THREE.Mesh(
        getGeo("glb_bus_wcap", function () { return new THREE.CylinderGeometry(0.018, 0.018, 0.024, 8); }),
        M.chrome
      );
      bottleCap.position.set(0.76, 1.74, 3.86);

      // Co-Pilot Angled Rubber Footrest & Stairwell Chrome Guard Rail
      var coFootrest = new THREE.Mesh(
        getGeo("glb_bus_co_foot", function () { return new THREE.BoxGeometry(0.42, 0.04, 0.24); }),
        stepTreadMat
      );
      coFootrest.position.set(0.58, 1.23, 3.60);
      coFootrest.rotation.x = 0.32;
      var coStairRail = new THREE.Mesh(
        getGeo("glb_bus_co_srail", function () { return new THREE.CylinderGeometry(0.016, 0.016, 0.68, 8); }),
        M.chrome
      );
      coStairRail.rotation.x = Math.PI / 2;
      coStairRail.position.set(0.84, 1.72, 3.44);
      interior.add(
        coPilotSeatPed, coPilotSeatCush, coPilotSeatBack, coPilotHeadrest, coPilotArmL, coPilotArmR,
        coGrabBar, coGrabSleeve, coGrabPostL, coGrabPostR, coGlovebox, coGloveLatch,
        etmBody, cupHolderRing, waterBottle, bottleCap, coFootrest, coStairRail
      );

      // Overhead Panoramic Interior Cabin Rear-View Mirror + Convex Passenger-Check Dome Mirror
      var cabinMirrorFrame = new THREE.Mesh(
        getGeo("glb_bus_cmirror_f", function () { return new THREE.BoxGeometry(0.46, 0.11, 0.035); }),
        glossBlackMat
      );
      cabinMirrorFrame.position.set(0.06, 2.54, 3.92);
      cabinMirrorFrame.rotation.set(0.18, -0.22, 0);
      var cabinMirrorGlass = new THREE.Mesh(
        getGeo("glb_bus_cmirror_g", function () { return new THREE.PlaneGeometry(0.42, 0.082); }),
        getMat("glb_bus_cmirror_mat", function () { return new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.08 }); })
      );
      cabinMirrorGlass.position.set(0, 0, -0.02);
      cabinMirrorGlass.rotation.y = Math.PI;
      cabinMirrorFrame.add(cabinMirrorGlass);

      // Enclosed Tamil Nadu Driver & Co-Pilot Cabin Partition (Quilted leather modesty panels + tinted safety glass + stainless grab rails!)
      var modRail = new THREE.Mesh(
        getGeo("glb_bus_mod_rail", function () { return new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8); }),
        M.chrome
      );
      modRail.rotation.z = Math.PI / 2;
      modRail.position.set(0.58, 2.02, 2.86);
      var modBase = new THREE.Mesh(
        getGeo("glb_bus_mod_base", function () { return new THREE.BoxGeometry(0.62, 0.52, 0.045); }),
        quiltedLeatherMat
      );
      modBase.position.set(0.58, 1.44, 2.86);
      var modGlass = new THREE.Mesh(
        getGeo("glb_bus_mod_glass", function () { return new THREE.BoxGeometry(0.60, 0.72, 0.025); }),
        doorGlassMat
      );
      modGlass.position.set(0.58, 2.06, 2.86);
      var drvPartBase = new THREE.Mesh(
        getGeo("glb_bus_drv_pbase", function () { return new THREE.BoxGeometry(0.66, 0.76, 0.045); }),
        quiltedLeatherMat
      );
      drvPartBase.position.set(-0.62, 1.56, 2.86);
      var drvPartRailH = new THREE.Mesh(
        getGeo("glb_bus_drv_prailh", function () { return new THREE.CylinderGeometry(0.016, 0.016, 0.66, 7); }),
        M.chrome
      );
      drvPartRailH.rotation.z = Math.PI / 2;
      drvPartRailH.position.set(-0.62, 1.95, 2.86);
      var drvPartGlass = new THREE.Mesh(
        getGeo("glb_bus_drv_part", function () { return new THREE.BoxGeometry(0.64, 0.72, 0.025); }),
        doorGlassMat
      );
      drvPartGlass.position.set(-0.62, 2.32, 2.86);
      var drvPartPole = new THREE.Mesh(
        getGeo("glb_bus_drv_pole", function () { return new THREE.CylinderGeometry(0.018, 0.018, 1.76, 7); }),
        M.chrome
      );
      drvPartPole.position.set(-0.29, 2.06, 2.86);

      // Working Real 3D Cabin Interior Dome Light (only on player bus for zero mobile overhead!)
      var cabinPointLight = null;
      if (isPlayerBus) {
        cabinPointLight = new THREE.PointLight(0xfff4d6, 1.25, 9.5, 1.6);
        cabinPointLight.position.set(0, 2.74, 1.20);
        interior.add(cabinPointLight);
      }

      interior.add(
        dash, dashTopTrim, engineBonnet, bonnetTopTrim, ticketTray,
        binnacleHood, gaugeCluster, gpsFrame, swConsoleBase,
        gearPivot, handBrakePivot, pedalAccPivot, pedalBrkPivot,
        charmPad, charmBase, charmTop, fanMount, fireExt,
        steerCol, wheelPivot, drvSeatPed, drvSeatCush, drvSeatBack, drvHeadrest,
        cabinMirrorFrame, modRail, modBase, modGlass, drvPartBase, drvPartRailH, drvPartGlass, drvPartPole
      );

      // =========================================================================
      // WORKING ANIMATED PNEUMATIC OUT-SWING COACH DOORS (BOTH FRONT OVERHANGS)
      // + RECESSED 3-STEP ILLUMINATED STAIRWELLS & STAINLESS GRAB HANDRAILS
      // =========================================================================
      var doorStepLights = [];
      var doorAssemblies = [];
      var doorFrameVGeo = getGeo("glb_door_fv", function () { return new THREE.BoxGeometry(0.048, 2.24, 0.052); });
      var doorFrameHGeo = getGeo("glb_door_fh", function () { return new THREE.BoxGeometry(0.048, 0.058, 0.90); });
      var doorMidPanelGeo = getGeo("glb_door_mid", function () { return new THREE.BoxGeometry(0.044, 0.62, 0.84); });
      var doorSkirtGeo = getGeo("glb_door_skirt", function () { return new THREE.BoxGeometry(0.048, 0.055, 0.84); });
      var doorUpperGlassGeo = getGeo("glb_door_uglass", function () { return new THREE.BoxGeometry(0.022, 1.06, 0.78); });
      var doorLowerGlassGeo = getGeo("glb_door_lglass", function () { return new THREE.BoxGeometry(0.022, 0.44, 0.74); });
      var doorHandleGeo = getGeo("glb_door_handle", function () { return new THREE.BoxGeometry(0.032, 0.16, 0.05); });
      var doorGrabGeo = getGeo("glb_door_grab", function () { return new THREE.CylinderGeometry(0.015, 0.015, 0.72, 7); });
      var pantoArmGeo = getGeo("glb_door_panto", function () { return new THREE.BoxGeometry(0.32, 0.036, 0.038); });
      var stepGeo = getGeo("glb_door_step", function () { return new THREE.BoxGeometry(0.46, 0.05, 0.84); });
      var stepNoseGeo = getGeo("glb_door_snose", function () { return new THREE.BoxGeometry(0.04, 0.054, 0.84); });
      var stepLedGeo = getGeo("glb_door_sled", function () { return new THREE.BoxGeometry(0.018, 0.024, 0.80); });
      var wellWallGeo = getGeo("glb_door_wwall", function () { return new THREE.BoxGeometry(0.48, 0.92, 0.04); });
      var wellRailGeo = getGeo("glb_door_wrail", function () { return new THREE.CylinderGeometry(0.017, 0.017, 1.48, 8); });
      var wellBackGeo = getGeo("glb_door_wback", function () { return new THREE.BoxGeometry(0.04, 0.92, 0.86); });

      [-1, 1].forEach(function (dSide) {
        // Recessed illuminated 3-step boarding stairwell inside each door aperture (Z=3.22..4.10)
        var wellGrp = new THREE.Group();
        wellGrp.position.set(dSide * 0.84, 0, 3.66);
        var wBack = new THREE.Mesh(wellBackGeo, innerWallMat);
        wBack.position.set(-dSide * 0.24, 0.78, 0);
        var wFore = new THREE.Mesh(wellWallGeo, innerWallMat);
        wFore.position.set(0, 0.78, 0.43);
        var wAft = new THREE.Mesh(wellWallGeo, innerWallMat);
        wAft.position.set(0, 0.78, -0.43);
        wellGrp.add(wBack, wFore, wAft);

        // 3 illuminated anti-slip aluminum steps climbing cleanly to cabin floor (Y=1.16)
        for (var st = 0; st < 3; st++) {
          var stepY = 0.42 + st * 0.25;
          var stepInX = dSide * (0.14 - st * 0.14);
          var tread = new THREE.Mesh(stepGeo, stepTreadMat);
          tread.scale.x = 1 - st * 0.20;
          tread.position.set(stepInX, stepY, 0);
          var nose = new THREE.Mesh(stepNoseGeo, safetyYellowMat);
          nose.position.set(stepInX + dSide * (0.22 * (1 - st * 0.20)), stepY + 0.004, 0);
          var sLed = new THREE.Mesh(stepLedGeo, cabinWarmMat);
          sLed.position.set(stepInX + dSide * (0.23 * (1 - st * 0.20)), stepY - 0.022, 0);
          sLed.visible = false;
          doorStepLights.push(sLed);
          wellGrp.add(tread, nose, sLed);
        }
        // Stainless vertical boarding grab rails + overhead door courtesy LED lamp
        [-0.36, 0.36].forEach(function (rz) {
          var rail = new THREE.Mesh(wellRailGeo, M.chrome);
          rail.position.set(dSide * 0.16, 1.38, rz);
          wellGrp.add(rail);
        });
        var courtesyLamp = new THREE.Mesh(
          getGeo("glb_door_clmp", function () { return new THREE.BoxGeometry(0.10, 0.032, 0.48); }),
          cabinWarmMat
        );
        courtesyLamp.position.set(dSide * 0.14, 2.54, 0);
        courtesyLamp.visible = false;
        doorStepLights.push(courtesyLamp);
        wellGrp.add(courtesyLamp);
        interior.add(wellGrp);

        // Clean rigid outer door-jamb bezel flush on bus body (completely covers coarse GLB cutout edges!)
        var jambVGeo = getGeo("glb_door_jamb_v", function () { return new THREE.BoxGeometry(0.058, 2.38, 0.095); });
        var jambHGeo = getGeo("glb_door_jamb_h", function () { return new THREE.BoxGeometry(0.058, 0.105, 1.04); });
        var jambGrp = new THREE.Group();
        jambGrp.position.set(dSide * 1.068, 1.46, 3.66);
        var jFore = new THREE.Mesh(jambVGeo, glossBlackMat); jFore.position.set(0, 0, 0.475);
        var jAft = new THREE.Mesh(jambVGeo, glossBlackMat); jAft.position.set(0, 0, -0.475);
        var jTop = new THREE.Mesh(jambHGeo, glossBlackMat); jTop.position.set(0, 1.15, 0);
        var jBot = new THREE.Mesh(jambHGeo, busRedPaintMat); jBot.position.set(0, -1.14, 0);
        jambGrp.add(jFore, jAft, jTop, jBot);
        interior.add(jambGrp);

        // Twin articulating pantograph swing arms anchored to front jamb
        var armTopPivot = new THREE.Group();
        armTopPivot.position.set(dSide * 1.02, 2.40, 4.06);
        var armTopMesh = new THREE.Mesh(pantoArmGeo, M.darkTrim);
        armTopMesh.position.set(dSide * 0.14, 0, -0.02);
        armTopPivot.add(armTopMesh);
        var armBotPivot = new THREE.Group();
        armBotPivot.position.set(dSide * 1.02, 0.56, 4.06);
        var armBotMesh = new THREE.Mesh(pantoArmGeo, M.darkTrim);
        armBotMesh.position.set(dSide * 0.14, 0, -0.02);
        armBotPivot.add(armBotMesh);
        interior.add(armTopPivot, armBotPivot);

        // Articulated Volvo 9600 Out-Swing Plug Door Leaf (closed flush at X=±1.084, Y=1.46, Z=3.66)
        var doorLeaf = new THREE.Group();
        var closedX = dSide * 1.084;
        var closedY = 1.46;
        var closedZ = 3.66;
        doorLeaf.position.set(closedX, closedY, closedZ);

        // Glossy dark outer gasket perimeter frame
        var fFront = new THREE.Mesh(doorFrameVGeo, glossBlackMat); fFront.position.set(0, 0, 0.425);
        var fRear = new THREE.Mesh(doorFrameVGeo, glossBlackMat); fRear.position.set(0, 0, -0.425);
        var fTop = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fTop.position.set(0, 1.09, 0);
        var fBot = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fBot.position.set(0, -1.09, 0);
        var fMidTop = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fMidTop.position.set(0, -0.02, 0);
        var fMidBot = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fMidBot.position.set(0, -0.62, 0);
        // Ruby-red painted mid body waist panel + matching chrome beltline + lower yellow safety stripe
        var dMid = new THREE.Mesh(doorMidPanelGeo, busRedPaintMat); dMid.position.set(0, -0.32, 0);
        var dBelt = new THREE.Mesh(getGeo("glb_door_belt", function () { return new THREE.BoxGeometry(0.052, 0.026, 0.84); }), M.chrome);
        dBelt.position.set(dSide * 0.004, 0.20, 0);
        var dYellow = new THREE.Mesh(doorSkirtGeo, safetyYellowMat); dYellow.position.set(dSide * 0.004, -0.96, 0);
        // Upper panoramic tinted glass + white top safety dash + lower kerb-view kick window
        var dUGlass = new THREE.Mesh(doorUpperGlassGeo, doorGlassMat); dUGlass.position.set(0, 0.54, 0); dUGlass.renderOrder = 4;
        var dLGlass = new THREE.Mesh(doorLowerGlassGeo, doorGlassMat); dLGlass.position.set(0, -0.84, 0); dLGlass.renderOrder = 4;
        var dDash = new THREE.Mesh(safetyDashGeo, safetyDashMat); dDash.position.set(dSide * 0.022, 1.00, 0);
        // Flush chrome exterior push handle + interior safety yellow grab bar
        var dHandle = new THREE.Mesh(doorHandleGeo, M.chrome); dHandle.position.set(dSide * 0.028, -0.22, -0.32);
        var dGrab = new THREE.Mesh(doorGrabGeo, safetyYellowMat);
        dGrab.rotation.x = Math.PI / 2;
        dGrab.position.set(-dSide * 0.045, 0.18, 0);
        doorLeaf.add(fFront, fRear, fTop, fBot, fMidTop, fMidBot, dMid, dBelt, dYellow, dUGlass, dLGlass, dDash, dHandle, dGrab);
        interior.add(doorLeaf);

        doorAssemblies.push({
          side: dSide,
          leaf: doorLeaf,
          armTop: armTopPivot,
          armBot: armBotPivot,
          closedX: closedX,
          closedY: closedY,
          closedZ: closedZ
        });
      });

      // =========================================================================
      // HUGE PANORAMIC CURVED VOLVO 9600 FRONT WINDSHIELD + SCULPTED LOWER FASCIA
      // Matches authentic Volvo 9600 SETC coach: massive curved crystal-clear front
      // glass (Y=1.28..2.86, width=1.92m) with sleek smiling Volvo grille cleanly below!
      // =========================================================================
      var frontGlassMat = isYellowLocal
        ? getMat("glb_bus_local_pano_glass_clear_v1", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x1c3144,
              roughness: 0.04,
              metalness: 0.14,
              clearcoat: 1.0,
              clearcoatRoughness: 0.02,
              envMapIntensity: 1.65,
              transparent: true,
              opacity: 0.26,
              depthWrite: false,
              side: THREE.FrontSide
            });
          })
        : getMat("glb_bus_volvo_pano_glass_black_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x040609,
              roughness: 0.03,
              metalness: 0.26,
              clearcoat: 1.0,
              clearcoatRoughness: 0.02,
              envMapIntensity: 2.35,
              transparent: true,
              opacity: 0.76,
              depthWrite: false,
              side: THREE.FrontSide
            });
          });
      var panoGlassGeo = getGeo("glb_bus_volvo_pano_geo", function () {
        var g = new THREE.PlaneGeometry(1.94, 1.62, 12, 2);
        var pAttr = g.attributes.position;
        for (var vi = 0; vi < pAttr.count; vi++) {
          var vx = pAttr.getX(vi);
          var nx = vx / 0.97;
          // Gentle aerodynamic Volvo 9600 wrap-around horizontal curve
          var bow = (1 - nx * nx) * 0.075;
          pAttr.setZ(vi, bow);
        }
        g.computeVertexNormals();
        return g;
      });
      var panoWindshield = new THREE.Mesh(panoGlassGeo, frontGlassMat);
      panoWindshield.position.set(0, 2.07, 4.30);
      panoWindshield.rotation.x = -0.205;
      panoWindshield.renderOrder = 4;
      interior.add(panoWindshield);

      // Sleek sculpted glossy-black windshield surround frame (top brow + tall A-pillars + curved bottom glass lip)
      var wsTopTrim = new THREE.Mesh(
        getGeo("glb_bus_ws_toptrim_v2", function () { return new THREE.BoxGeometry(1.96, 0.065, 0.075); }),
        glossBlackMat
      );
      wsTopTrim.position.set(0, 2.87, 4.18);
      var wsPillarGeo = getGeo("glb_bus_ws_pillar_v2", function () { return new THREE.BoxGeometry(0.068, 1.66, 0.075); });
      for (var wp = -1; wp <= 1; wp += 2) {
        var pil = new THREE.Mesh(wsPillarGeo, glossBlackMat);
        pil.position.set(wp * 0.965, 2.06, 4.31);
        pil.rotation.set(-0.205, wp * 0.16, 0);
        interior.add(pil);
      }

      // Slim sculpted Volvo 9600 glossy piano-black smiling lower grille mask CLEANLY BELOW the big glass
      var frontMaskC = new THREE.Mesh(
        getGeo("glb_bus_volvo_mask_c_v2", function () { return new THREE.BoxGeometry(1.42, 0.27, 0.09); }),
        glossBlackMat
      );
      frontMaskC.position.set(0, isPrivateVolvo ? 1.02 : 1.15, 4.535);
      frontMaskC.rotation.x = -0.10;
      var frontMaskWingGeo = getGeo("glb_bus_volvo_mask_w_v2", function () { return new THREE.BoxGeometry(0.32, 0.26, 0.08); });
      if (!isPrivateVolvo) {
        for (var mw = -1; mw <= 1; mw += 2) {
          var wing = new THREE.Mesh(frontMaskWingGeo, glossBlackMat);
          wing.position.set(mw * 0.81, 1.15, 4.502);
          wing.rotation.set(-0.10, mw * 0.20, 0);
          interior.add(wing);
        }
      }
      var chromeTopBar = new THREE.Mesh(
        getGeo("glb_bus_chrome_bar_v3", function () { return new THREE.BoxGeometry(1.66, 0.030, 0.036); }),
        M.chrome
      );
      chromeTopBar.position.set(0, 1.24, 4.580);
      chromeTopBar.rotation.x = -0.10;
      chromeTopBar.visible = !isPrivateVolvo;
      var chromeBotBar = new THREE.Mesh(
        getGeo("glb_bus_chrome_bbar_v2", function () { return new THREE.BoxGeometry(1.46, 0.022, 0.032); }),
        M.chrome
      );
      chromeBotBar.position.set(0, isPrivateVolvo ? 0.92 : 1.03, 4.588);
      var chromeSash = new THREE.Mesh(
        getGeo("glb_bus_chrome_sash_v2", function () { return new THREE.BoxGeometry(0.76, 0.024, 0.034); }),
        M.chrome
      );
      chromeSash.position.set(0, 1.14, 4.586);
      chromeSash.rotation.set(-0.10, 0, 0.25);
      chromeSash.visible = !isPrivateVolvo;
      var badgeRing = new THREE.Mesh(
        getGeo("glb_bus_badge_ring", function () { return new THREE.TorusGeometry(0.068, 0.016, 7, 16); }),
        M.chrome
      );
      badgeRing.position.set(0, 1.14, 4.596);
      badgeRing.rotation.x = -0.10;
      badgeRing.visible = !isPrivateVolvo;

      // Signature Volvo 9600 white horizontal bumper bar + wide recessed black lower intake
      var bumperAccent = new THREE.Mesh(
        getGeo("glb_bus_bmp_accent_v2", function () { return new THREE.BoxGeometry(1.32, 0.032, 0.03); }),
        safetyDashMat
      );
      bumperAccent.position.set(0, 0.88, 4.586);
      bumperAccent.visible = !isPrivateVolvo;
      var lowerAirDam = new THREE.Mesh(
        getGeo("glb_bus_airdam_v2", function () { return new THREE.BoxGeometry(1.12, 0.22, 0.05); }),
        glossBlackMat
      );
      lowerAirDam.position.set(0, 0.68, 4.576);

      // Twin opposing Volvo butterfly wipers resting cleanly at the very bottom edge of the huge panoramic glass (Y=1.31)
      var wiperBladeGeo = getGeo("glb_bus_wiper_v4", function () { return new THREE.BoxGeometry(0.72, 0.028, 0.024); });
      var wiperHubGeo = getGeo("glb_bus_whub", function () { return new THREE.CylinderGeometry(0.028, 0.032, 0.04, 8); });
      var wiperPivots = [];
      [-1, 1].forEach(function (ws) {
        var wpiv = new THREE.Group();
        wpiv.position.set(ws * 0.14, 1.31, 4.545);
        wpiv.rotation.x = -0.205;
        var hub = new THREE.Mesh(wiperHubGeo, M.darkTrim);
        hub.rotation.x = Math.PI / 2;
        var blade = new THREE.Mesh(wiperBladeGeo, M.darkTrim);
        blade.position.set(ws * 0.34, 0.04, 0.01);
        blade.rotation.z = -ws * 0.08;
        wpiv.add(hub, blade);
        interior.add(wpiv);
        wiperPivots.push({ pivot: wpiv, side: ws });
      });
      interior.add(frontMaskC, chromeTopBar, chromeBotBar, chromeSash, badgeRing, bumperAccent, lowerAirDam, wsTopTrim);

      // Front windshield top header lettering + Private Volvo / Yellow Local / Kovai Blue 32 Local Bus fascia & nose detailing!
      var headerMat = isPrivateVolvo
        ? getMat("glb_bus_ws_header_private_v3_" + privKey, function () {
            return new THREE.MeshBasicMaterial({ map: makePrivateVolvoWindshieldHeaderTex(privProf), transparent: true, depthWrite: false, side: THREE.FrontSide });
          })
        : (isCovaiBlue
          ? getMat("glb_bus_ws_header_covai_blue_v1", function () {
              return new THREE.MeshBasicMaterial({ map: makeCovaiBlueWindshieldHeaderTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
            })
          : (isYellowLocal
            ? getMat("glb_bus_ws_header_yellow_local_v1", function () {
                return new THREE.MeshBasicMaterial({ map: makeYellowLocalWindshieldHeaderTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
              })
            : (isVolvoTn
              ? getMat("glb_bus_ws_header_volvo_v1", function () {
                  return new THREE.MeshBasicMaterial({ map: makeVolvoTnWindshieldHeaderTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
                })
              : getMat("glb_bus_ws_header_v2", function () {
                  return new THREE.MeshBasicMaterial({ map: makeSetcWindshieldHeaderTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
                }))));
      var wsHeader = new THREE.Mesh(
        isCovaiBlue
          ? getGeo("glb_bus_ws_header_covai_geo", function () { return new THREE.PlaneGeometry(1.90, 0.56); })
          : (isYellowLocal
            ? getGeo("glb_bus_ws_header_yloc_geo", function () { return new THREE.PlaneGeometry(1.88, 0.48); })
            : (isPrivateVolvo
              ? getGeo("glb_bus_ws_header_priv_geo", function () { return new THREE.PlaneGeometry(1.88, 0.38); })
              : getGeo("glb_bus_ws_header_v3", function () { return new THREE.PlaneGeometry(1.64, 0.30); }))),
        headerMat
      );
      wsHeader.position.set(0, isCovaiBlue ? 2.57 : (isYellowLocal ? 2.60 : (isPrivateVolvo ? 2.66 : 2.70)), isCovaiBlue ? 4.282 : (isYellowLocal ? 4.275 : (isPrivateVolvo ? 4.265 : 4.25)));
      wsHeader.rotation.x = -0.205;
      wsHeader.renderOrder = 5;
      interior.add(wsHeader);

      if (isPrivateVolvo) {
        // Photo-faithful lower windshield stickers ("KING OF ROAD", "EXECUTIVE CLASS", pink corner route boards)
        var wsLowerMat = getMat("glb_bus_ws_lower_private_v2_" + privKey, function () {
          return new THREE.MeshBasicMaterial({ map: makePrivateVolvoWindshieldLowerTex(privProf), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var wsLower = new THREE.Mesh(
          getGeo("glb_bus_ws_lower_priv_geo", function () { return new THREE.PlaneGeometry(1.86, 0.76); }),
          wsLowerMat
        );
        wsLower.position.set(0, 1.72, 4.455);
        wsLower.rotation.x = -0.205;
        wsLower.renderOrder = 5;

        // Golden Crown + Coach Name sculpted across the painted front nose panel cleanly above the black grille!
        var nosePanel = new THREE.Mesh(
          getGeo("glb_bus_priv_nose_panel", function () { return new THREE.BoxGeometry(1.56, 0.30, 0.055); }),
          busRedPaintMat
        );
        nosePanel.position.set(0, 1.24, 4.560);
        nosePanel.rotation.x = -0.10;
        var noseBadgeMat = getMat("glb_bus_priv_nose_badge_v2_" + privKey, function () {
          return new THREE.MeshBasicMaterial({ map: makePrivateVolvoNoseBadgeTex(privProf), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var noseBadge = new THREE.Mesh(
          getGeo("glb_bus_priv_nose_badge_geo", function () { return new THREE.PlaneGeometry(1.48, 0.32); }),
          noseBadgeMat
        );
        noseBadge.position.set(0, 1.25, 4.596);
        noseBadge.rotation.x = -0.10;
        noseBadge.renderOrder = 5;

        // Upper roof-cantrail brand strips above the black side windows
        var cantrailMat = getMat("glb_bus_priv_cantrail_v2_" + privKey, function () {
          return new THREE.MeshBasicMaterial({ map: makePrivateVolvoCantrailTex(privProf), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var cantrailGeo = getGeo("glb_bus_priv_cantrail_geo", function () { return new THREE.PlaneGeometry(7.20, 0.20); });
        [-1, 1].forEach(function (cs) {
          var ct = new THREE.Mesh(cantrailGeo, cantrailMat);
          ct.position.set(cs * 1.092, 2.81, -0.35);
          ct.rotation.y = cs > 0 ? Math.PI / 2 : -Math.PI / 2;
          interior.add(ct);
        });
        interior.add(wsLower, nosePanel, noseBadge);
      } else if (isYellowLocal) {
        // =====================================================================
        // AUTHENTIC TNSTC VILLUPURAM 188 ECR GOVERNMENT LOCAL BUS EXTERIOR KIT
        // Matches reference photo: metallic charcoal upper belt & roof, 3 chrome
        // window safety bars, yellow Tamil windshield lettering, Ashok Leyland
        // nose + CDL/C02 badge, and yellow-orange marigold Poo Maalai garland!
        // =====================================================================
        chromeTopBar.visible = false;
        chromeSash.visible = false;
        badgeRing.visible = false;
        bumperAccent.visible = false;
        frontMaskC.position.set(0, 0.96, 4.542);
        chromeBotBar.position.set(0, 0.84, 4.588);

        var localCharcoalMat = getMat("glb_bus_local_charcoal_v1", function () {
          return new THREE.MeshPhysicalMaterial({ color: 0x3b4452, roughness: 0.30, metalness: 0.38, clearcoat: 0.72, clearcoatRoughness: 0.14 });
        });
        var localNavyMat = getMat("glb_bus_local_navy_v1", function () {
          return new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35, metalness: 0.18 });
        });
        // Lower yellow Tamil windshield lettering + permit sticker
        var ylLowerMat = getMat("glb_bus_ws_lower_yloc_v1", function () {
          return new THREE.MeshBasicMaterial({ map: makeYellowLocalWindshieldLowerTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var ylLower = new THREE.Mesh(
          getGeo("glb_bus_ws_lower_yloc_geo", function () { return new THREE.PlaneGeometry(1.88, 0.44); }),
          ylLowerMat
        );
        ylLower.position.set(0, 1.54, 4.492);
        ylLower.rotation.x = -0.205;
        ylLower.renderOrder = 5;

        // Yellow painted front nose panel + Ashok Leyland "L" emblem & CDL/C02 badge
        var ylNosePanel = new THREE.Mesh(
          getGeo("glb_bus_yloc_nose_panel", function () { return new THREE.BoxGeometry(1.86, 0.34, 0.056); }),
          busRedPaintMat
        );
        ylNosePanel.position.set(0, 1.18, 4.558);
        ylNosePanel.rotation.x = -0.10;
        var ylNoseMat = getMat("glb_bus_yloc_nose_badge_v1", function () {
          return new THREE.MeshBasicMaterial({ map: makeYellowLocalNoseBadgeTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var ylNoseBadge = new THREE.Mesh(
          getGeo("glb_bus_yloc_nose_badge_geo", function () { return new THREE.PlaneGeometry(1.56, 0.34); }),
          ylNoseMat
        );
        ylNoseBadge.position.set(0, 1.18, 4.594);
        ylNoseBadge.rotation.x = -0.10;
        ylNoseBadge.renderOrder = 5;

        // Charcoal-slate upper roof shell & side cantrail header bands (two-tone yellow + charcoal photo silhouette!)
        var ylRoofCap = new THREE.Mesh(
          getGeo("glb_bus_yloc_roof_cap", function () { return new THREE.BoxGeometry(2.14, 0.14, 8.65); }),
          localCharcoalMat
        );
        ylRoofCap.position.set(0, 3.01, -0.18);
        var ylCantrailGeo = getGeo("glb_bus_yloc_cantrail", function () { return new THREE.BoxGeometry(0.036, 0.34, 8.55); });
        var ylBarGeo = getGeo("glb_bus_yloc_guardbar", function () {
          var g = new THREE.CylinderGeometry(0.012, 0.012, 7.15, 7);
          g.rotateX(Math.PI / 2);
          return g;
        });
        var ylMullionGeo = getGeo("glb_bus_yloc_mullion", function () { return new THREE.BoxGeometry(0.034, 1.16, 0.068); });
        var ylFrontUpperGeo = getGeo("glb_bus_yloc_fupper", function () { return new THREE.BoxGeometry(0.038, 0.42, 0.96); });

        [-1, 1].forEach(function (lsSide) {
          // Metallic charcoal upper cantrail band above side windows
          var cBand = new THREE.Mesh(ylCantrailGeo, localCharcoalMat);
          cBand.position.set(lsSide * 1.084, 2.83, -0.22);
          interior.add(cBand);

          // Charcoal side window front drop-panel right behind the front A-pillar (matches photo!)
          var fDrop = new THREE.Mesh(ylFrontUpperGeo, localCharcoalMat);
          fDrop.position.set(lsSide * 1.086, 1.58, 2.94);
          interior.add(fDrop);

          // 3 Iconic Horizontal Stainless-Steel Passenger Window Safety Guard Bars!
          [1.66, 1.79, 1.92].forEach(function (barY) {
            var gBar = new THREE.Mesh(ylBarGeo, M.chrome);
            gBar.position.set(lsSide * 1.096, barY, -0.52);
            interior.add(gBar);
          });

          // Crisp black sliding-window vertical mullions dividing the passenger windows
          [-3.85, -2.75, -1.65, -0.55, 0.55, 1.65, 2.75].forEach(function (mz) {
            var mul = new THREE.Mesh(ylMullionGeo, glossBlackMat);
            mul.position.set(lsSide * 1.088, 2.12, mz);
            interior.add(mul);
          });
        });

        // Yellow-accented navy roof pinstripe right above the front windshield brow
        var ylBrowTrim = new THREE.Mesh(
          getGeo("glb_bus_yloc_brow_trim", function () { return new THREE.BoxGeometry(2.04, 0.075, 0.065); }),
          busRedPaintMat
        );
        ylBrowTrim.position.set(0, 2.94, 4.18);

        // Authentic 3D Yellow & Orange Marigold Flower Garland (Poo Maalai) draped over the front bumper plate!
        var garlandGrp = new THREE.Group();
        var marigoldYMat = getMat("glb_bus_marigold_y", function () { return new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.72, metalness: 0.02 }); });
        var marigoldOMat = getMat("glb_bus_marigold_o", function () { return new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72, metalness: 0.02 }); });
        var marigoldGMat = getMat("glb_bus_marigold_g", function () { return new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78, metalness: 0.02 }); });
        var flowerGeo = getGeo("glb_bus_marigold_puff", function () { return new THREE.SphereGeometry(0.036, 7, 6); });
        for (var fi = 0; fi <= 16; fi++) {
          var ft = (fi / 16) * 2 - 1; // -1 .. +1
          var fx = ft * 0.34;
          var fy = 0.85 - (1 - ft * ft) * 0.44;
          var fz = 4.612 + (1 - Math.abs(ft)) * 0.015;
          var fMat = fi % 5 === 0 ? marigoldGMat : (fi % 2 === 0 ? marigoldYMat : marigoldOMat);
          var fl = new THREE.Mesh(flowerGeo, fMat);
          fl.position.set(fx, fy, fz);
          fl.scale.set(1.0, 0.92, 0.78);
          garlandGrp.add(fl);
        }
        // Center hanging floral tassel at bottom of U-garland
        var tassel = new THREE.Mesh(flowerGeo, marigoldOMat);
        tassel.position.set(0, 0.36, 4.622);
        tassel.scale.set(1.15, 1.35, 0.85);
        garlandGrp.add(tassel);

        interior.add(ylLower, ylNosePanel, ylNoseBadge, ylRoofCap, ylBrowTrim, garlandGrp);
      } else if (isCovaiBlue) {
        // =====================================================================
        // AUTHENTIC TNSTC COIMBATORE ROUTE 32 LOCAL TOWN BUS EXTERIOR KIT
        // Exact match to reference photo: Sky-Blue + Crisp White + Bright Yellow
        // pinstripes, diagonal 3-lamp headlight pods, scalloped yellow windshield
        // festoon, "அரசு போக்குவரத்துக்கழகம் - கோவை" banner, dark sliding windows,
        // ribbed folding front & rear doors, and ochre steel wheels!
        // =====================================================================
        chromeTopBar.visible = false;
        chromeBotBar.visible = false;
        chromeSash.visible = false;
        badgeRing.visible = false;
        bumperAccent.visible = false;
        frontMaskC.visible = false;
        lowerAirDam.visible = false;

        var covaiDarkBeltMat = getMat("glb_bus_covai_darkbelt_v1", function () {
          return new THREE.MeshPhysicalMaterial({ color: 0x262f3d, roughness: 0.28, metalness: 0.35, clearcoat: 0.72, clearcoatRoughness: 0.14 });
        });
        var covaiDoorPanelMat = getMat("glb_bus_covai_door_v1", function () {
          return new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.46, metalness: 0.42 });
        });
        var covaiWhiteBodyMat = getMat("glb_bus_covai_white_v1", function () {
          return new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.20, metalness: 0.10, clearcoat: 0.92, clearcoatRoughness: 0.08 });
        });

        // Lower windshield: red "32" badge + "அரசு போக்குவரத்துக்கழகம் - கோவை" black/yellow banner
        var cvLowerMat = getMat("glb_bus_ws_lower_covai_v1", function () {
          return new THREE.MeshBasicMaterial({ map: makeCovaiBlueWindshieldLowerTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var cvLower = new THREE.Mesh(
          getGeo("glb_bus_ws_lower_covai_geo", function () { return new THREE.PlaneGeometry(1.90, 0.58); }),
          cvLowerMat
        );
        cvLower.position.set(0, 1.59, 4.488);
        cvLower.rotation.x = -0.205;
        cvLower.renderOrder = 5;

        // Exact Photo Sculpted Sky-Blue / Canary-Yellow Swoop / Crisp White Front Nose & Bumper Shell!
        var cvNoseMat = getMat("glb_bus_covai_nose_mat_v1", function () {
          return new THREE.MeshStandardMaterial({ map: makeCovaiBlueNoseFasciaTex(), roughness: 0.24, metalness: 0.12 });
        });
        var cvNoseFascia = new THREE.Mesh(
          getGeo("glb_bus_covai_nose_geo", function () { return new THREE.BoxGeometry(1.98, 0.96, 0.068); }),
          cvNoseMat
        );
        cvNoseFascia.position.set(0, 0.85, 4.544);
        cvNoseFascia.rotation.x = -0.05;

        // Clean White Roof Shell + Blue/White Front Brow Trim matching the Coimbatore town bus crown
        var cvRoofCap = new THREE.Mesh(
          getGeo("glb_bus_covai_roof_cap", function () { return new THREE.BoxGeometry(2.14, 0.13, 8.66); }),
          covaiWhiteBodyMat
        );
        cvRoofCap.position.set(0, 3.01, -0.18);
        var cvBrowTrim = new THREE.Mesh(
          getGeo("glb_bus_covai_brow", function () { return new THREE.BoxGeometry(2.06, 0.085, 0.072); }),
          covaiWhiteBodyMat
        );
        cvBrowTrim.position.set(0, 2.94, 4.185);
        var cvBrowBlue = new THREE.Mesh(
          getGeo("glb_bus_covai_brow_b", function () { return new THREE.BoxGeometry(2.02, 0.042, 0.078); }),
          busRedPaintMat
        );
        cvBrowBlue.position.set(0, 2.89, 4.198);

        // Dark charcoal upper window-belt frame + sliding window vertical mullions + upper transom bar + ribbed folding town doors!
        var cvCantrailGeo = getGeo("glb_bus_covai_cantrail", function () { return new THREE.BoxGeometry(0.036, 0.34, 8.56); });
        var cvTransomGeo = getGeo("glb_bus_covai_transom", function () { return new THREE.BoxGeometry(0.040, 0.048, 8.38); });
        var cvMullionGeo = getGeo("glb_bus_covai_mullion", function () { return new THREE.BoxGeometry(0.036, 1.18, 0.064); });
        var cvRearDoorFrameGeo = getGeo("glb_bus_covai_rdoor_f", function () { return new THREE.BoxGeometry(0.048, 2.18, 0.96); });
        var cvDoorSlatGeo = getGeo("glb_bus_covai_dslat", function () { return new THREE.BoxGeometry(0.056, 2.04, 0.036); });
        var cvWhiteSkirtGeo = getGeo("glb_bus_covai_wskirt", function () { return new THREE.BoxGeometry(0.032, 0.32, 8.40); });

        [-1, 1].forEach(function (csSide) {
          var cBelt = new THREE.Mesh(cvCantrailGeo, covaiDarkBeltMat);
          cBelt.position.set(csSide * 1.084, 2.82, -0.22);
          var cTransom = new THREE.Mesh(cvTransomGeo, glossBlackMat);
          cTransom.position.set(csSide * 1.092, 2.38, -0.22);
          var cWhiteSkirt = new THREE.Mesh(cvWhiteSkirtGeo, covaiWhiteBodyMat);
          cWhiteSkirt.position.set(csSide * 1.086, 0.56, -0.18);
          interior.add(cBelt, cTransom, cWhiteSkirt);

          [-3.85, -2.75, -1.65, -0.55, 0.55, 1.65, 2.75].forEach(function (mz) {
            var mul = new THREE.Mesh(cvMullionGeo, glossBlackMat);
            mul.position.set(csSide * 1.088, 2.12, mz);
            interior.add(mul);
          });
        });

        // Authentic Ribbed Metallic Folding Town-Bus Rear Door Panel on curb side (+X, Z = -3.05) + Front Folding Slat Trim (+X, Z = 1.62) matching photo!
        [1.56, -3.12].forEach(function (dz) {
          var fDoorPanel = new THREE.Mesh(cvRearDoorFrameGeo, covaiDoorPanelMat);
          fDoorPanel.position.set(1.092, 1.56, dz);
          interior.add(fDoorPanel);
          for (var sl = -2; sl <= 2; sl++) {
            var slat = new THREE.Mesh(cvDoorSlatGeo, glossBlackMat);
            slat.position.set(1.098, 1.56, dz + sl * 0.19);
            interior.add(slat);
          }
        });

        interior.add(cvLower, cvNoseFascia, cvRoofCap, cvBrowTrim, cvBrowBlue);
      } else {
        var frontLedFrame = new THREE.Mesh(
          getGeo("glb_bus_led_frame", function () { return new THREE.BoxGeometry(1.18, 0.23, 0.04); }),
          glossBlackMat
        );
        frontLedFrame.position.set(0, 2.44, 4.11);
        var frontLedMat = getMat("glb_bus_front_led", function () {
          return new THREE.MeshBasicMaterial({ map: makeLedBoardTex("CHENNAI ↔ KANYAKUMARI", "#fb923c") });
        });
        var frontLed = new THREE.Mesh(getGeo("glb_bus_front_led_v2", function () { return new THREE.PlaneGeometry(1.12, 0.19); }), frontLedMat);
        frontLed.position.set(0, 2.44, 4.135);
        interior.add(frontLedFrame, frontLed);
      }

      // Sculpted Volvo 9600 Vertical Bi-LED Headlamps + V-Shaped White DRLs + Fog Lamps + Roof Markers + Rear Taillights
      var hlHousingGeo = getGeo("glb_bus_hl_house_v3", function () { return new THREE.BoxGeometry(0.27, 0.36, 0.08); });
      var hlProjGeo = getGeo("glb_bus_hl_proj", function () {
        var g = new THREE.CylinderGeometry(0.058, 0.058, 0.04, 12);
        g.rotateX(Math.PI / 2);
        return g;
      });
      var drlVertGeo = getGeo("glb_bus_drl_v2", function () { return new THREE.BoxGeometry(0.030, 0.32, 0.04); });
      var drlHorzGeo = getGeo("glb_bus_drl_h", function () { return new THREE.BoxGeometry(0.24, 0.034, 0.04); });
      var hlIndGeo = getGeo("glb_bus_hl_ind", function () { return new THREE.BoxGeometry(0.055, 0.10, 0.042); });
      var fogBezelGeo = getGeo("glb_bus_fog_bez", function () {
        var g = new THREE.TorusGeometry(0.062, 0.014, 7, 14);
        return g;
      });
      var fogLensGeo = getGeo("glb_bus_fog_lens", function () {
        var g = new THREE.CylinderGeometry(0.052, 0.052, 0.035, 10);
        g.rotateX(Math.PI / 2);
        return g;
      });
      var devilAHex = (privProf && privProf.devilA != null) ? privProf.devilA : 0x3b82f6;
      var devilBHex = (privProf && privProf.devilB != null) ? privProf.devilB : 0xa855f7;
      var fogPodHex = (privProf && privProf.fogHex != null) ? privProf.fogHex : 0xfacc15;
      var privDevilBlueMat = getMat("priv_bus_devil_a_" + devilAHex.toString(16), function () { return new THREE.MeshBasicMaterial({ color: devilAHex }); });
      var privDevilVioletMat = getMat("priv_bus_devil_b_" + devilBHex.toString(16), function () { return new THREE.MeshBasicMaterial({ color: devilBHex }); });
      var privYellowFogMat = getMat("priv_bus_fog_" + fogPodHex.toString(16), function () { return new THREE.MeshBasicMaterial({ color: fogPodHex }); });
      var privAmberMirrorMat = getMat("priv_bus_amber_mir", function () { return new THREE.MeshBasicMaterial({ color: 0xfbbf24 }); });
      var privIceWhiteMat = getMat("priv_bus_ice_white", function () { return new THREE.MeshBasicMaterial({ color: 0xe0f2fe }); });
      var roofMarkerGeo = getGeo("glb_bus_roof_mk", function () { return new THREE.BoxGeometry(0.10, 0.048, 0.045); });
      var mirrorGlassGeo = getGeo("glb_bus_mglass", function () { return new THREE.BoxGeometry(0.11, 0.30, 0.018); });
      var mirrorBlinkGeo = getGeo("glb_bus_mblink", function () { return new THREE.BoxGeometry(0.022, 0.14, 0.045); });
      var rearTailGeo = getGeo("glb_bus_rear_tl_v2", function () { return new THREE.BoxGeometry(0.16, 0.82, 0.055); });
      var rearAmbGeo = getGeo("glb_bus_rear_amb_v2", function () { return new THREE.BoxGeometry(0.15, 0.14, 0.06); });
      var rearRevGeo = getGeo("glb_bus_rear_rev", function () { return new THREE.BoxGeometry(0.15, 0.11, 0.06); });

      // 3-LED center roof clearance cluster
      if (!isPrivateVolvo && !isLocalGovBus) {
        [-0.18, 0, 0.18].forEach(function (rx) {
          var cMk = new THREE.Mesh(getGeo("glb_bus_cmk", function () { return new THREE.BoxGeometry(0.075, 0.038, 0.04); }), M.amberLight);
          cMk.position.set(rx, 2.97, 4.14);
          interior.add(cMk);
        });
      }

      // Curved Tubular Commercial Side Mirror Geometries (Exact Match to TNSTC Local Town Bus Photo — visible outside AND from inside Pilot Cabin!)
      var tubArmTopGeo = getGeo("glb_bus_tmir_top", function () { return new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8); });
      var tubArmVertGeo = getGeo("glb_bus_tmir_vert", function () { return new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8); });
      var tubArmBotGeo = getGeo("glb_bus_tmir_bot", function () { return new THREE.CylinderGeometry(0.013, 0.013, 0.28, 8); });
      var commMirBodyGeo = getGeo("glb_bus_cmir_body", function () { return new THREE.BoxGeometry(0.16, 0.36, 0.075); });
      var commMirGlassGeo = getGeo("glb_bus_cmir_glass", function () { return new THREE.PlaneGeometry(0.135, 0.32); });
      var commSpotMirGeo = getGeo("glb_bus_cmir_spot", function () { return new THREE.BoxGeometry(0.15, 0.12, 0.068); });
      var commMirGlassMat = getMat("glb_bus_cmir_gmat", function () {
        return new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.06 });
      });

      for (var ls = -1; ls <= 1; ls += 2) {
        // Headlamp assembly:
        // - Kovai Blue 32 Local Bus: Diagonal black-bezel 3-lamp stacked pods (amber top turn signal + twin round projectors — exact match to photo!)
        // - Yellow TNSTC Local Bus: Horizontal sweeping twin-pod black projector clusters + orange eyebrow indicators
        // - Private Volvo / SETC Volvo: Vertical bi-LED projector headlamps
        var hlGrp = new THREE.Group();
        if (isCovaiBlue) {
          hlGrp.position.set(ls * 0.78, 0.80, 4.582);
          hlGrp.rotation.set(0, ls * 0.12, ls * -0.46);
          var cvPod = new THREE.Mesh(
            getGeo("glb_bus_covai_hlpod", function () { return new THREE.BoxGeometry(0.19, 0.46, 0.064); }),
            glossBlackMat
          );
          var cvTopAmb = new THREE.Mesh(hlProjGeo, M.amberLight);
          cvTopAmb.scale.set(0.84, 0.84, 1);
          cvTopAmb.position.set(0, 0.15, 0.028);
          var cvMidLamp = new THREE.Mesh(hlProjGeo, M.headlight);
          cvMidLamp.scale.set(0.95, 0.95, 1);
          cvMidLamp.position.set(0, 0.0, 0.028);
          var cvBotLamp = new THREE.Mesh(hlProjGeo, M.headlight);
          cvBotLamp.scale.set(0.95, 0.95, 1);
          cvBotLamp.position.set(0, -0.145, 0.028);
          var cvRingGeo = getGeo("glb_bus_covai_hlring", function () { return new THREE.TorusGeometry(0.058, 0.008, 6, 14); });
          var cvR1 = new THREE.Mesh(cvRingGeo, M.chrome); cvR1.position.set(0, 0.0, 0.044);
          var cvR2 = new THREE.Mesh(cvRingGeo, M.chrome); cvR2.position.set(0, -0.145, 0.044);
          hlGrp.add(cvPod, cvTopAmb, cvMidLamp, cvBotLamp, cvR1, cvR2);
        } else if (isYellowLocal) {
          hlGrp.position.set(ls * 0.72, 0.72, 4.530);
          hlGrp.rotation.set(0, ls * 0.16, ls * 0.08);
          var ylPod = new THREE.Mesh(
            getGeo("glb_bus_yloc_hlpod", function () { return new THREE.BoxGeometry(0.42, 0.21, 0.08); }),
            glossBlackMat
          );
          var ylEyeIn = new THREE.Mesh(hlProjGeo, M.headlight);
          ylEyeIn.position.set(-ls * 0.10, -0.01, 0.036);
          var ylEyeOut = new THREE.Mesh(hlProjGeo, M.headlight);
          ylEyeOut.position.set(ls * 0.09, 0.01, 0.036);
          var ylEyebrow = new THREE.Mesh(
            getGeo("glb_bus_yloc_eyebrow", function () { return new THREE.BoxGeometry(0.38, 0.038, 0.042); }),
            M.amberLight
          );
          ylEyebrow.position.set(0, 0.135, 0.034);
          hlGrp.add(ylPod, ylEyeIn, ylEyeOut, ylEyebrow);
        } else {
          hlGrp.position.set(ls * 0.78, 0.78, 4.515);
          hlGrp.rotation.y = ls * 0.19;
          var hlH = new THREE.Mesh(hlHousingGeo, glossBlackMat);
          var projTop = new THREE.Mesh(hlProjGeo, isPrivateVolvo ? privDevilBlueMat : M.headlight);
          projTop.position.set(-ls * 0.02, 0.06, 0.034);
          var projBot = new THREE.Mesh(hlProjGeo, isPrivateVolvo ? privDevilVioletMat : M.headlight);
          projBot.position.set(-ls * 0.02, -0.06, 0.034);
          var drlV = new THREE.Mesh(drlVertGeo, isPrivateVolvo ? privIceWhiteMat : M.drl);
          drlV.position.set(ls * 0.11, 0.0, 0.038);
          var drlH = new THREE.Mesh(drlHorzGeo, isPrivateVolvo ? privDevilBlueMat : M.drl);
          drlH.position.set(0, -0.145, 0.038);
          var hlInd = new THREE.Mesh(hlIndGeo, M.amberLight);
          hlInd.position.set(ls * 0.08, 0.11, 0.034);
          hlGrp.add(hlH, projTop, projBot, drlV, drlH, hlInd);
        }
        interior.add(hlGrp);

        // Lower bumper fog lamps: Vivid glowing angled pods on Private Volvo, recessed round lamps on SETC/Yellow Local
        if (isPrivateVolvo) {
          var yFogBox = new THREE.Mesh(
            getGeo("priv_bus_yfog_box", function () { return new THREE.BoxGeometry(0.30, 0.105, 0.055); }),
            privYellowFogMat
          );
          yFogBox.position.set(ls * 0.74, 0.44, 4.542);
          yFogBox.rotation.set(0, ls * 0.18, -ls * 0.09);
          var yFogTrim = new THREE.Mesh(
            getGeo("priv_bus_yfog_trim", function () { return new THREE.BoxGeometry(0.33, 0.13, 0.036); }),
            glossBlackMat
          );
          yFogTrim.position.set(ls * 0.74, 0.44, 4.525);
          yFogTrim.rotation.set(0, ls * 0.18, -ls * 0.09);
          interior.add(yFogTrim, yFogBox);
        } else if (!isCovaiBlue) {
          var fogBez = new THREE.Mesh(fogBezelGeo, M.chrome);
          fogBez.position.set(ls * 0.82, 0.44, 4.525);
          fogBez.rotation.y = ls * 0.16;
          var fogLen = new THREE.Mesh(fogLensGeo, M.headlight);
          fogLen.position.set(ls * 0.82, 0.44, 4.515);
          fogLen.rotation.y = ls * 0.16;
          interior.add(fogBez, fogLen);
        }

        // Outer front & rear roof clearance lights
        var rMk = new THREE.Mesh(
          isPrivateVolvo
            ? getGeo("priv_bus_roof_pod", function () { return new THREE.BoxGeometry(0.18, 0.068, 0.06); })
            : roofMarkerGeo,
          isPrivateVolvo ? privIceWhiteMat : M.amberLight
        );
        rMk.position.set(ls * 0.78, 2.94, 4.17);
        var rearMk = new THREE.Mesh(roofMarkerGeo, M.taillight);
        rearMk.position.set(ls * 0.78, 2.95, -4.56);
        interior.add(rMk, rearMk);

        // Authentic Wing Mirrors:
        // - TNSTC Local Gov Buses (Kovai 32 & 188 ECR): Tall curved tubular steel brackets + large matte-black commercial mirrors + lower wide-angle spotter mirror (exact match to photo!)
        // - Private Volvo / SETC Volvo: Aerodynamic rabbit-ear mirrors with reflective glass angled toward driver!
        if (isLocalGovBus) {
          var mirGrp = new THREE.Group();
          var mirOutX = ls * 1.27;
          var mirZ = (ls > 0 && isCovaiBlue) ? 4.46 : 4.30;
          var topArm = new THREE.Mesh(tubArmTopGeo, glossBlackMat);
          topArm.position.set(ls * 1.14, 2.66, mirZ - 0.08);
          topArm.rotation.set(0.22, 0, ls * -1.28);
          var vertArm = new THREE.Mesh(tubArmVertGeo, glossBlackMat);
          vertArm.position.set(mirOutX, 2.46, mirZ);
          var botArm = new THREE.Mesh(tubArmBotGeo, glossBlackMat);
          botArm.position.set(ls * 1.15, 2.18, mirZ - 0.06);
          botArm.rotation.set(0.18, 0, ls * 1.44);
          var mirShell = new THREE.Mesh(commMirBodyGeo, glossBlackMat);
          mirShell.position.set(mirOutX, 2.38, mirZ);
          mirShell.rotation.y = ls * -0.18;
          var mirRefl = new THREE.Mesh(commMirGlassGeo, commMirGlassMat);
          mirRefl.position.set(0, 0, -0.040);
          mirRefl.rotation.y = Math.PI;
          mirShell.add(mirRefl);
          var spotShell = new THREE.Mesh(commSpotMirGeo, glossBlackMat);
          spotShell.position.set(mirOutX, 2.11, mirZ + 0.01);
          spotShell.rotation.set(0.14, ls * -0.22, 0);
          mirGrp.add(topArm, vertArm, botArm, mirShell, spotShell);
          interior.add(mirGrp);
        } else {
          var mGlass = new THREE.Mesh(mirrorGlassGeo, commMirGlassMat);
          mGlass.position.set(ls * 1.18, 2.34, 4.30);
          mGlass.rotation.y = ls * -0.14;
          if (isPrivateVolvo) {
            var mCap = new THREE.Mesh(
              getGeo("priv_bus_mcap", function () { return new THREE.BoxGeometry(0.14, 0.38, 0.10); }),
              busRedPaintMat
            );
            mCap.position.set(ls * 1.21, 2.35, 4.355);
            var mArm = new THREE.Mesh(
              getGeo("priv_bus_marm", function () { return new THREE.BoxGeometry(0.28, 0.095, 0.11); }),
              busRedPaintMat
            );
            mArm.position.set(ls * 1.07, 2.57, 4.33);
            mArm.rotation.z = -ls * 0.22;
            var mAmberBar = new THREE.Mesh(
              getGeo("priv_bus_mamber", function () { return new THREE.BoxGeometry(0.055, 0.34, 0.036); }),
              privAmberMirrorMat
            );
            mAmberBar.position.set(ls * 1.22, 2.35, 4.415);
            interior.add(mCap, mArm, mAmberBar);
          } else {
            var mBlink = new THREE.Mesh(mirrorBlinkGeo, M.amberLight);
            mBlink.position.set(ls * 1.245, 2.38, 4.40);
            interior.add(mBlink);
          }
          interior.add(mGlass);
        }

        // Tall vertical multi-element rear LED taillight cluster
        var rTl = new THREE.Mesh(rearTailGeo, M.taillight);
        rTl.position.set(ls * 0.88, 1.16, -4.648);
        var rAm = new THREE.Mesh(rearAmbGeo, M.amberLight);
        rAm.position.set(ls * 0.88, 0.68, -4.654);
        var rRev = new THREE.Mesh(rearRevGeo, reverseLightMat);
        rRev.position.set(ls * 0.88, 0.84, -4.654);
        interior.add(rTl, rAm, rRev);
      }

      // Rear aerodynamic roof spoiler + glowing high-mount 3rd brake light + glossy engine grille vents + chrome trim
      var rearSpoiler = new THREE.Mesh(
        getGeo("glb_bus_rspoiler", function () { return new THREE.BoxGeometry(1.94, 0.10, 0.24); }),
        busRedPaintMat
      );
      rearSpoiler.position.set(0, 3.06, -4.52);
      rearSpoiler.rotation.x = 0.16;
      var thirdBrake = new THREE.Mesh(
        getGeo("glb_bus_3rdbrake", function () { return new THREE.BoxGeometry(0.56, 0.045, 0.04); }),
        M.taillight
      );
      thirdBrake.position.set(0, 3.04, -4.635);
      var rearChromeBar = new THREE.Mesh(
        getGeo("glb_bus_rchrome", function () { return new THREE.BoxGeometry(1.42, 0.032, 0.03); }),
        M.chrome
      );
      rearChromeBar.position.set(0, 1.28, -4.652);
      var rearVentGeo = getGeo("glb_bus_rvent", function () { return new THREE.BoxGeometry(1.18, 0.032, 0.025); });
      for (var rv = 0; rv < 4; rv++) {
        var vent = new THREE.Mesh(rearVentGeo, glossBlackMat);
        vent.position.set(0, 0.86 + rv * 0.075, -4.65);
        interior.add(vent);
      }
      // Roof AC pod brushed aluminum side vent louvers
      var acLouvGeo = getGeo("glb_bus_aclouv", function () { return new THREE.BoxGeometry(0.025, 0.12, 2.30); });
      for (var acS = -1; acS <= 1; acS += 2) {
        var acL = new THREE.Mesh(acLouvGeo, M.chrome);
        acL.position.set(acS * 0.68, 3.16, -0.35);
        interior.add(acL);
      }
      interior.add(rearSpoiler, thirdBrake, rearChromeBar);

      // Commercial yellow Tamil Nadu HSRP plates in crisp black frames (front & rear) + crisp rear fascia board
      var plateText = isCovaiBlue ? "TN 38 N 3195" : (isYellowLocal ? "TN 32 N 5027" : "TN 01 AN 6753");
      var plateMat = getMat("glb_bus_tn_plate_" + (isCovaiBlue ? "3195" : (isYellowLocal ? "5027" : "6753")), function () {
        return new THREE.MeshBasicMaterial({ map: makePlateTex(plateText, true) });
      });
      var plateFrameGeo = getGeo("glb_bus_pframe", function () { return new THREE.BoxGeometry(0.73, 0.21, 0.024); });
      var plateGeo = getGeo("glb_bus_plate_geo", function () { return new THREE.PlaneGeometry(0.68, 0.17); });
      var fPlateFrame = new THREE.Mesh(plateFrameGeo, glossBlackMat);
      fPlateFrame.position.set(0, isCovaiBlue ? 0.50 : 0.54, isCovaiBlue ? 4.588 : 4.572);
      var fPlate = new THREE.Mesh(plateGeo, plateMat);
      fPlate.position.set(0, isCovaiBlue ? 0.50 : 0.54, isCovaiBlue ? 4.604 : 4.588);
      var rPlateFrame = new THREE.Mesh(plateFrameGeo, glossBlackMat);
      rPlateFrame.position.set(0, 0.58, -4.646);
      var rPlate = new THREE.Mesh(plateGeo, plateMat);
      rPlate.position.set(0, 0.58, -4.662);
      rPlate.rotation.y = Math.PI;
      var rearBadgeMat = isPrivateVolvo
        ? getMat("glb_bus_rear_badge_private_v3_" + privKey, function () {
            return new THREE.MeshBasicMaterial({ map: makePrivateVolvoRearBadgeTex(privProf), transparent: true, depthWrite: false, alphaTest: 0.02 });
          })
        : (isCovaiBlue
          ? getMat("glb_bus_rear_badge_covai_v1", function () {
              return new THREE.MeshBasicMaterial({ map: makeCovaiBlueRearBadgeTex() });
            })
          : (isYellowLocal
            ? getMat("glb_bus_rear_badge_yloc_v1", function () {
                return new THREE.MeshBasicMaterial({ map: makeYellowLocalRearBadgeTex() });
              })
            : (isVolvoTn
              ? getMat("glb_bus_rear_badge_volvo_v1", function () {
                  return new THREE.MeshBasicMaterial({ map: makeVolvoTnRearBadgeTex(), transparent: true, depthWrite: false, alphaTest: 0.02 });
                })
              : getMat("glb_bus_rear_badge_v3", function () {
                  return new THREE.MeshBasicMaterial({ map: makeSetcRearBadgeTex() });
                }))));
      var rearBadge = new THREE.Mesh(getGeo("glb_bus_rear_badge_geo_v2", function () { return new THREE.PlaneGeometry(1.48, 0.56); }), rearBadgeMat);
      rearBadge.position.set(0, 1.56, -4.654);
      rearBadge.rotation.y = Math.PI;
      interior.add(fPlateFrame, fPlate, rPlateFrame, rPlate, rearBadge);
      if (!isVolvoTn && !isLocalGovBus) {
        // Road Traffic TNSTC white & emerald front nose accent stripes
        var frontTnWhiteStripe = new THREE.Mesh(
          getGeo("glb_bus_ftn_wstripe", function () { return new THREE.BoxGeometry(1.74, 0.06, 0.032); }),
          tnPearlWhiteMat
        );
        frontTnWhiteStripe.position.set(0, 1.32, 4.565);
        var frontTnGreenStripe = new THREE.Mesh(
          getGeo("glb_bus_ftn_gstripe", function () { return new THREE.BoxGeometry(1.66, 0.036, 0.034); }),
          tnEmeraldMat
        );
        frontTnGreenStripe.position.set(0, 1.28, 4.572);
        interior.add(frontTnWhiteStripe, frontTnGreenStripe);
      }

      // Side Livery:
      var sideDecalTex = isPrivateVolvo
        ? makePrivateVolvoSideDecalTex(privProf)
        : (isCovaiBlue
          ? makeCovaiBlueSideLiveryTex()
          : (isYellowLocal
            ? makeYellowLocalSideDecalTex()
            : (isVolvoTn ? makeVolvoTnSideDecalTex() : makeSetcSideDecalTex())));
      var sideDecalMat = isPrivateVolvo
        ? getMat("glb_bus_side_decal_private_v3_" + privKey, function () {
            return new THREE.MeshStandardMaterial({
              map: sideDecalTex,
              emissive: 0xffffff,
              emissiveMap: sideDecalTex,
              emissiveIntensity: 0.22,
              roughness: 0.20,
              metalness: 0.18,
              transparent: true,
              alphaTest: 0.02,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -2,
              polygonOffsetUnits: -2
            });
          })
        : (isCovaiBlue
          ? getMat("glb_bus_side_decal_covai_v1", function () {
              return new THREE.MeshStandardMaterial({
                map: sideDecalTex,
                roughness: 0.24,
                metalness: 0.10,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                polygonOffsetUnits: -2
              });
            })
          : (isYellowLocal
            ? getMat("glb_bus_side_decal_yloc_v1", function () {
                return new THREE.MeshStandardMaterial({
                  map: sideDecalTex,
                  roughness: 0.28,
                  metalness: 0.12,
                  transparent: true,
                  alphaTest: 0.02,
                  depthWrite: false,
                  polygonOffset: true,
                  polygonOffsetFactor: -2,
                  polygonOffsetUnits: -2
                });
              })
            : (isVolvoTn
              ? getMat("glb_bus_side_decal_volvo_v1", function () {
                  return new THREE.MeshStandardMaterial({
                    map: sideDecalTex,
                    emissive: 0xffffff,
                    emissiveMap: sideDecalTex,
                    emissiveIntensity: 0.14,
                    roughness: 0.22,
                    metalness: 0.18,
                    transparent: true,
                    alphaTest: 0.02,
                    depthWrite: false,
                    polygonOffset: true,
                    polygonOffsetFactor: -2,
                    polygonOffsetUnits: -2
                  });
                })
              : getMat("glb_bus_side_decal_v5", function () {
                  return new THREE.MeshStandardMaterial({
                    map: sideDecalTex,
                    emissive: 0xffffff,
                    emissiveMap: sideDecalTex,
                    emissiveIntensity: 0.16,
                    roughness: 0.24,
                    metalness: 0.12,
                    polygonOffset: true,
                    polygonOffsetFactor: -2,
                    polygonOffsetUnits: -2
                  });
                }))));
      var sideDecalGeo = isCovaiBlue
        ? getGeo("glb_bus_side_decal_covai_geo_v1", function () { return new THREE.PlaneGeometry(7.60, 1.18); })
        : ((isVolvoTn || isYellowLocal)
          ? getGeo("glb_bus_side_decal_volvo_geo_v1", function () { return new THREE.PlaneGeometry(4.22, 1.14); })
          : getGeo("glb_bus_side_decal_geo_v6", function () { return new THREE.PlaneGeometry(3.86, 1.24); }));
      var sideDecalY = (isVolvoTn || isLocalGovBus) ? 1.04 : 1.07;
      var sideDecalZ = isCovaiBlue ? -0.18 : 0.08;
      var decalR = new THREE.Mesh(sideDecalGeo, sideDecalMat);
      decalR.position.set(1.092, sideDecalY, sideDecalZ);
      decalR.rotation.y = Math.PI / 2;
      var decalL = new THREE.Mesh(sideDecalGeo, sideDecalMat);
      decalL.position.set(-1.088, sideDecalY, sideDecalZ);
      decalL.rotation.y = -Math.PI / 2;
      interior.add(decalR, decalL);

      // 4 Spinning & Steerable 3D Coach Wheel Hubs (ochre steel rims on Kovai 32, grey steel on Yellow Local, painted rims on Private Volvo, brushed alloy on SETC!)
      var privRimHex = (privProf && privProf.rimHex != null) ? privProf.rimHex : 0xfacc15;
      var alloyRimMat = isPrivateVolvo
        ? getMat("glb_bus_private_rim_mat_v2_" + privRimHex.toString(16), function () {
            return new THREE.MeshStandardMaterial({
              map: makePrivateYellowRimTex(privRimHex),
              transparent: true,
              alphaTest: 0.2,
              roughness: 0.26,
              metalness: 0.42,
              side: THREE.DoubleSide
            });
          })
        : (isCovaiBlue
          ? getMat("glb_bus_covai_ochre_rim_mat_v1", function () {
              return new THREE.MeshStandardMaterial({
                map: makeCovaiOchreSteelRimTex(),
                transparent: true,
                alphaTest: 0.2,
                roughness: 0.44,
                metalness: 0.42,
                side: THREE.DoubleSide
              });
            })
          : (isYellowLocal
            ? getMat("glb_bus_local_steel_rim_mat_v1", function () {
                return new THREE.MeshStandardMaterial({
                  map: makeLocalSteelRimTex(),
                  transparent: true,
                  alphaTest: 0.2,
                  roughness: 0.48,
                  metalness: 0.56,
                  side: THREE.DoubleSide
                });
              })
            : getMat("glb_bus_alloy_rim_mat", function () {
                return new THREE.MeshStandardMaterial({
                  map: makeBusAlloyRimTex(),
                  transparent: true,
                  alphaTest: 0.2,
                  roughness: 0.24,
                  metalness: 0.78,
                  side: THREE.DoubleSide
                });
              })));
      var rimDiscMat = isPrivateVolvo
        ? getMat("glb_bus_priv_rimdisc_" + privRimHex.toString(16), function () {
            return new THREE.MeshStandardMaterial({ color: privRimHex, roughness: 0.32, metalness: 0.35 });
          })
        : (isCovaiBlue
          ? getMat("glb_bus_covai_rimdisc", function () {
              return new THREE.MeshStandardMaterial({ color: 0xb5892a, roughness: 0.46, metalness: 0.40 });
            })
          : (isYellowLocal
            ? getMat("glb_bus_local_rimdisc", function () {
                return new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.50, metalness: 0.52 });
              })
            : M.chrome));
      var alloyDiscGeo = getGeo("glb_bus_alloy_disc", function () {
        var g = new THREE.CylinderGeometry(0.32, 0.32, 0.036, 20);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var alloyFaceGeo = getGeo("glb_bus_alloy_face", function () {
        return new THREE.CircleGeometry(0.325, 20);
      });
      var spinningWheels = [];
      var busFrontSteerPivots = [];
      [
        { z: 2.455, xAbs: 1.086, isFront: true },
        { z: -2.265, xAbs: 1.064, isFront: false }
      ].forEach(function (axle) {
        [-1, 1].forEach(function (wSide) {
          var steerPiv = new THREE.Group();
          steerPiv.position.set(wSide * axle.xAbs, 0.48, axle.z);
          var wHub = new THREE.Group();
          var disc = new THREE.Mesh(alloyDiscGeo, rimDiscMat);
          var face = new THREE.Mesh(alloyFaceGeo, alloyRimMat);
          face.position.x = wSide * 0.022;
          face.rotation.y = wSide > 0 ? Math.PI / 2 : -Math.PI / 2;
          wHub.add(disc, face);
          steerPiv.add(wHub);
          interior.add(steerPiv);
          spinningWheels.push(wHub);
          if (axle.isFront) busFrontSteerPivots.push(steerPiv);
        });
      });

      // =========================================================================
      // PRIVATE LUXURY TOURIST VOLVO 9600 EXTERIOR LED LIGHT SHOW RIG (PHOTO EDITION)
      // Sleek curved roofline (no bulky box!), colored devil-eye accents, warm
      // amber mirror LEDs, intense multi-color chassis underglow, window-line &
      // pillar neon strips, wheel-arch halos & rear chase! Supports per-bus palettes!
      // =========================================================================
      var privateLightRig = null;
      if (isPrivateVolvo) {
        var privGrp = new THREE.Group();
        privGrp.name = "SheruPrivateVolvoExteriorLights";
        var rawPal = (privProf && Array.isArray(privProf.lightPalette) && privProf.lightPalette.length >= 4)
          ? privProf.lightPalette
          : [0x2563eb, 0x9333ea, 0x38bdf8, 0xd946ef, 0xfacc15, 0x60a5fa];
        var neonPalette = rawPal.map(function (hex) { return new THREE.Color(hex); });
        var neonMats = [
          new THREE.MeshBasicMaterial({ color: rawPal[0] }),
          new THREE.MeshBasicMaterial({ color: rawPal[1 % rawPal.length] }),
          new THREE.MeshBasicMaterial({ color: rawPal[2 % rawPal.length] }),
          new THREE.MeshBasicMaterial({ color: rawPal[3 % rawPal.length] })
        ];
        var jewelBulbGeo = getGeo("priv_bus_jewel_bulb", function () { return new THREE.SphereGeometry(0.038, 8, 6); });
        var smallMarkerGeo = getGeo("priv_bus_sm_mk", function () { return new THREE.BoxGeometry(0.034, 0.032, 0.095); });
        var archHaloGeo = getGeo("priv_bus_arch_halo", function () {
          var g = new THREE.TorusGeometry(0.555, 0.024, 6, 18, Math.PI);
          g.rotateY(Math.PI / 2);
          return g;
        });

        // 1. Sleek Curved Roof Brow Subtle Neon Strip (no bulky roof signbox — matches photo's clean curved red forehead!)
        var frontBrowBar = new THREE.Mesh(
          getGeo("priv_bus_fbrow_v2", function () { return new THREE.BoxGeometry(1.76, 0.028, 0.036); }),
          neonMats[3]
        );
        frontBrowBar.position.set(0, 2.91, 4.19);
        privGrp.add(frontBrowBar);

        // 2. Full-Length Roofline, Window-Line, Pillar, Side-Skirt & Underglow LEDs
        var roofSideStripGeo = getGeo("priv_bus_roof_side", function () { return new THREE.BoxGeometry(0.036, 0.036, 8.40); });
        var acSideStripGeo = getGeo("priv_bus_ac_side", function () { return new THREE.BoxGeometry(0.034, 0.034, 2.46); });
        var winLongStripGeo = getGeo("priv_bus_win_strip", function () { return new THREE.BoxGeometry(0.028, 0.030, 7.20); });
        var pillarLedGeo = getGeo("priv_bus_pil_led", function () { return new THREE.BoxGeometry(0.026, 1.04, 0.028); });
        var underSideGeo = getGeo("priv_bus_under_s_v2", function () { return new THREE.BoxGeometry(0.068, 0.044, 8.35); });
        var frontCornerGeo = getGeo("priv_bus_fcorn_led", function () { return new THREE.BoxGeometry(0.030, 1.56, 0.032); });
        var rearPillarGeo = getGeo("priv_bus_rpil_led", function () { return new THREE.BoxGeometry(0.034, 1.82, 0.036); });

        var acFrontLed = new THREE.Mesh(
          getGeo("priv_bus_ac_front", function () { return new THREE.BoxGeometry(1.44, 0.034, 0.036); }),
          neonMats[1]
        );
        acFrontLed.position.set(0, 3.08, 0.88);
        privGrp.add(acFrontLed);

        [-1, 1].forEach(function (side) {
          // Roof-edge full length neon bar + 12 roof-edge marker jewels
          var rStrip = new THREE.Mesh(roofSideStripGeo, neonMats[0]);
          rStrip.position.set(side * 1.055, 2.92, -0.15);
          privGrp.add(rStrip);

          for (var rm = 0; rm < 12; rm++) {
            var rmZ = -4.10 + rm * 0.70;
            var rmPod = new THREE.Mesh(jewelBulbGeo, neonMats[(rm + (side > 0 ? 0 : 2)) % 4]);
            rmPod.scale.setScalar(0.84);
            rmPod.position.set(side * 1.08, 2.95, rmZ);
            privGrp.add(rmPod);
          }

          // AC Pod side neon under-halo
          var acLed = new THREE.Mesh(acSideStripGeo, neonMats[1]);
          acLed.position.set(side * 0.72, 3.07, -0.35);
          privGrp.add(acLed);

          // Upper & lower black-glass window-frame LED strips + 6 vertical pillar accent LEDs
          var wTop = new THREE.Mesh(winLongStripGeo, neonMats[3]);
          wTop.position.set(side * 1.096, 2.69, -0.45);
          var wBot = new THREE.Mesh(winLongStripGeo, neonMats[2]);
          wBot.position.set(side * 1.096, 1.56, -0.45);
          privGrp.add(wTop, wBot);

          [-3.7, -2.5, -1.3, -0.1, 1.1, 2.3].forEach(function (pz, pi) {
            var pLed = new THREE.Mesh(pillarLedGeo, neonMats[pi % 4]);
            pLed.position.set(side * 1.098, 2.12, pz);
            privGrp.add(pLed);
          });

          // Side-skirt lower marker LEDs (skipping wheel wells)
          [-4.25, -3.70, -3.20, -1.25, -0.60, 0.05, 0.70, 1.35, 3.45, 4.05].forEach(function (sz, si) {
            var skLed = new THREE.Mesh(smallMarkerGeo, neonMats[(si + 1) % 4]);
            skLed.position.set(side * 1.094, 0.42, sz);
            privGrp.add(skLed);
          });

          // Thick intense Electric-Blue / Neon-Purple underbody underglow bars (signature look from photo!)
          var uSide = new THREE.Mesh(underSideGeo, neonMats[1]);
          uSide.position.set(side * 0.96, 0.23, -0.05);
          privGrp.add(uSide);

          // Front & Rear Wheel-Arch Neon Halos
          [2.455, -2.265].forEach(function (wz, wi) {
            var arch = new THREE.Mesh(archHaloGeo, neonMats[wi % 2]);
            arch.position.set(side * 1.095, 0.50, wz);
            privGrp.add(arch);
          });

          // Crisp Front A-Pillar Corner LED Strip + Rear Vertical Corner Pillar Neon Tube
          var fCorn = new THREE.Mesh(frontCornerGeo, neonMats[3]);
          fCorn.position.set(side * 1.002, 2.06, 4.30);
          fCorn.rotation.set(-0.205, side * 0.16, 0);
          var rPil = new THREE.Mesh(rearPillarGeo, neonMats[1]);
          rPil.position.set(side * 0.995, 2.02, -4.648);
          privGrp.add(fCorn, rPil);
        });

        // 3. Intense Front Bumper Electric-Blue Chin Underglow + Subtle Lower Grille Accent Bar
        var grBot = new THREE.Mesh(
          getGeo("priv_bus_gr_bot_v2", function () { return new THREE.BoxGeometry(1.36, 0.024, 0.028); }),
          neonMats[0]
        );
        grBot.position.set(0, 0.90, 4.594);
        var fChinBar = new THREE.Mesh(
          getGeo("priv_bus_fchin_v2", function () { return new THREE.BoxGeometry(1.88, 0.044, 0.056); }),
          neonMats[0]
        );
        fChinBar.position.set(0, 0.30, 4.555);
        var uFront = new THREE.Mesh(
          getGeo("priv_bus_ufront_v2", function () { return new THREE.BoxGeometry(1.94, 0.048, 0.090); }),
          neonMats[0]
        );
        uFront.position.set(0, 0.22, 4.44);
        privGrp.add(grBot, fChinBar, uFront);

        // 4. Rear Roof Spoiler Chase Bar + 7 Rear Crown Bulbs + Rear Bumper Chase Strip & Underglow
        var rearSpoilerLed = new THREE.Mesh(
          getGeo("priv_bus_rspoil_led", function () { return new THREE.BoxGeometry(1.94, 0.040, 0.042); }),
          neonMats[2]
        );
        rearSpoilerLed.position.set(0, 3.12, -4.64);
        var rearBumperLed = new THREE.Mesh(
          getGeo("priv_bus_rbmp_led", function () { return new THREE.BoxGeometry(1.84, 0.034, 0.038); }),
          neonMats[0]
        );
        rearBumperLed.position.set(0, 0.38, -4.658);
        var uRear = new THREE.Mesh(
          getGeo("priv_bus_urear", function () { return new THREE.BoxGeometry(1.84, 0.038, 0.068); }),
          neonMats[1]
        );
        uRear.position.set(0, 0.23, -4.54);
        privGrp.add(rearSpoilerLed, rearBumperLed, uRear);

        for (var rb = 0; rb < 7; rb++) {
          var rbX = -0.78 + rb * 0.26;
          var rBulb = new THREE.Mesh(jewelBulbGeo, neonMats[(rb + 1) % 4]);
          rBulb.position.set(rbX, 2.98, -4.645);
          privGrp.add(rBulb);
        }

        // 5. Real Ground-Bounce Electric-Blue & Neon-Purple Underglow PointLights beneath front bumper & chassis!
        var underglowLight = null;
        var frontUnderglowLight = null;
        if (isPlayerBus) {
          underglowLight = new THREE.PointLight(0x9333ea, 2.3, 12.5, 1.5);
          underglowLight.position.set(0, 0.34, -0.20);
          frontUnderglowLight = new THREE.PointLight(0x2563eb, 2.6, 11.5, 1.45);
          frontUnderglowLight.position.set(0, 0.34, 4.15);
          privGrp.add(underglowLight, frontUnderglowLight);
        }

        interior.add(privGrp);
        privateLightRig = {
          group: privGrp,
          neonMats: neonMats,
          palette: neonPalette,
          underglowLight: underglowLight,
          frontUnderglowLight: frontUnderglowLight,
          tmpCol: new THREE.Color(),
          update: function (nowMs, lightsOn) {
            var active = !!lightsOn;
            this.group.visible = active;
            if (!active) {
              if (this.underglowLight) this.underglowLight.intensity = 0;
              if (this.frontUnderglowLight) this.frontUnderglowLight.intensity = 0;
              return;
            }
            var t = (nowMs || Date.now()) * 0.0012;
            var pLen = this.palette.length;
            for (var ci = 0; ci < this.neonMats.length; ci++) {
              var phase = (t + ci * 1.35) % pLen;
              var i0 = Math.floor(phase) % pLen;
              var i1 = (i0 + 1) % pLen;
              var frac = phase - Math.floor(phase);
              this.tmpCol.copy(this.palette[i0]).lerp(this.palette[i1], frac);
              this.neonMats[ci].color.copy(this.tmpCol);
            }
            if (this.underglowLight) {
              this.underglowLight.intensity = 2.3;
              this.underglowLight.color.copy(this.neonMats[1].color);
            }
            if (this.frontUnderglowLight) {
              this.frontUnderglowLight.intensity = 2.6;
              this.frontUnderglowLight.color.copy(this.neonMats[0].color);
            }
          }
        };
      }

      // Live Functional Driver Cabin State & Dynamic Instrument Renderer!
      var cockpitState = {
        cabinLightsOn: true,
        wipersOn: false,
        headlightsOn: true,
        fanOn: true,
        hornActive: false,
        _lastDashDraw: 0,
        _smoothGearX: 0,
        _smoothAcc: 0,
        _smoothBrk: 0,
        _smoothHBrake: 0.35,
        redrawCluster: function (kmh, rpmNorm, gearCode, doorOpen) {
          if (!liveClusterCtx || !liveClusterTex) return;
          var ctx = liveClusterCtx;
          ctx.fillStyle = "#050b16";
          ctx.fillRect(0, 0, 512, 160);
          ctx.strokeStyle = "#1e3a5f";
          ctx.lineWidth = 4;
          ctx.strokeRect(4, 4, 504, 152);

          // Left Analog Speedometer Dial (0..140 km/h)
          var sCx = 92, sCy = 86, sR = 56;
          ctx.beginPath();
          ctx.arc(sCx, sCy, sR, Math.PI * 0.78, Math.PI * 2.22);
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 10;
          ctx.stroke();
          var spdFrac = Math.max(0, Math.min(1, kmh / 140));
          ctx.beginPath();
          ctx.arc(sCx, sCy, sR, Math.PI * 0.78, Math.PI * (0.78 + 1.44 * spdFrac));
          ctx.strokeStyle = kmh > 95 ? "#f43f5e" : "#38bdf8";
          ctx.lineWidth = 10;
          ctx.stroke();
          var spdAng = Math.PI * (0.78 + 1.44 * spdFrac);
          ctx.beginPath();
          ctx.moveTo(sCx, sCy);
          ctx.lineTo(sCx + Math.cos(spdAng) * (sR - 10), sCy + Math.sin(spdAng) * (sR - 10));
          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.font = "900 28px Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(String(Math.round(kmh)), sCx, sCy + 10);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 11px Inter, sans-serif";
          ctx.fillText("KM/H", sCx, sCy + 28);

          // Center Digital Gear, Air Brake Pressure & Active Driver Cabin Indicators
          ctx.fillStyle = "#0b172a";
          ctx.fillRect(172, 16, 168, 128);
          ctx.strokeStyle = isPrivateVolvo ? "#a855f7" : "#0ea5e9";
          ctx.lineWidth = 2;
          ctx.strokeRect(174, 18, 164, 124);
          ctx.fillStyle = gearCode === "D" ? "#34d399" : (gearCode === "R" ? "#fb7185" : "#fbbf24");
          ctx.font = "900 44px Inter, sans-serif";
          ctx.fillText(gearCode, 256, 62);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 12px Inter, sans-serif";
          ctx.fillText(isPrivateVolvo ? "AIR 8.6 BAR  •  PRIVATE VOLVO" : (isYellowLocal ? "AIR 8.6 BAR  •  TNSTC 188 ECR" : (isVolvoTn ? "AIR 8.6 BAR  •  S.E.T.C. VOLVO" : "AIR 8.6 BAR  •  TNSTC")), 256, 86, 158);
          // 5 Glowing Status Indicator Pills
          var inds = [
            { t: "DR", on: doorOpen, col: "#22c55e" },
            { t: "LT", on: this.cabinLightsOn, col: "#facc15" },
            { t: "WP", on: this.wipersOn, col: "#38bdf8" },
            { t: "HL", on: this.headlightsOn, col: "#f8fafc" },
            { t: "FN", on: this.fanOn, col: "#fb923c" }
          ];
          for (var ii = 0; ii < inds.length; ii++) {
            var ix = 182 + ii * 30;
            ctx.fillStyle = inds[ii].on ? inds[ii].col : "#1e293b";
            ctx.fillRect(ix, 102, 26, 28);
            ctx.fillStyle = inds[ii].on ? "#020617" : "#64748b";
            ctx.font = "900 10px Inter, sans-serif";
            ctx.fillText(inds[ii].t, ix + 13, 120);
          }

          // Right Analog RPM Tachometer Dial
          var rCx = 420, rCy = 86, rR = 56;
          ctx.beginPath();
          ctx.arc(rCx, rCy, rR, Math.PI * 0.78, Math.PI * 2.22);
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 10;
          ctx.stroke();
          var rFrac = Math.max(0.14, Math.min(1, rpmNorm));
          ctx.beginPath();
          ctx.arc(rCx, rCy, rR, Math.PI * 0.78, Math.PI * (0.78 + 1.44 * rFrac));
          ctx.strokeStyle = rFrac > 0.82 ? "#ef4444" : "#f59e0b";
          ctx.lineWidth = 10;
          ctx.stroke();
          var rAng = Math.PI * (0.78 + 1.44 * rFrac);
          ctx.beginPath();
          ctx.moveTo(rCx, rCy);
          ctx.lineTo(rCx + Math.cos(rAng) * (rR - 10), rCy + Math.sin(rAng) * (rR - 10));
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.font = "900 22px Inter, sans-serif";
          ctx.fillText((rFrac * 3.5).toFixed(1), rCx, rCy + 10);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 10px Inter, sans-serif";
          ctx.fillText("x1000 RPM", rCx, rCy + 28);

          liveClusterTex.needsUpdate = true;
        },
        syncSwitchesVisual: function (doorOpen) {
          var states = {
            door: !!doorOpen,
            lights: !!this.cabinLightsOn,
            wipers: !!this.wipersOn,
            headlights: !!this.headlightsOn,
            fan: !!this.fanOn
          };
          Object.keys(states).forEach(function (k) {
            var sw = rockerSwitches[k];
            if (!sw) return;
            var isOn = states[k];
            if (sw.mat && sw.mat.color) sw.mat.color.setHex(isOn ? sw.onCol : sw.offCol);
            sw.mesh.rotation.x = isOn ? -0.26 : 0.22;
          });
          if (isPlayerBus && cabinLedMat && cabinLedMat.color) {
            cabinLedMat.color.setHex(this.cabinLightsOn ? 0xe0f2fe : 0x334155);
          }
          if (cabinPointLight) {
            cabinPointLight.intensity = this.cabinLightsOn ? 1.35 : 0.0;
          }
        },
        update: function (dt, signedSpeed, steer, wantAcc, wantBrk, nowMs, isRaining, doorOpen) {
          var sDt = Math.min(0.05, Math.max(0.004, dt || 0.016));
          var absSpd = Math.abs(signedSpeed || 0);
          var kmh = absSpd * 2.2;
          var gearCode = signedSpeed < -0.4 ? "R" : (signedSpeed > 0.4 ? "D" : "N");

          // Smoothly animate 3D Floor Gear Shift Lever (Forward = D, Upright = N, Back = R)
          var tgtGearX = gearCode === "D" ? 0.28 : (gearCode === "R" ? -0.26 : 0.02);
          this._smoothGearX += (tgtGearX - this._smoothGearX) * Math.min(1, sDt * 10);
          gearPivot.rotation.x = this._smoothGearX;

          // Smoothly animate 3D Accelerator & Brake Foot Pedals
          var tgtAcc = wantAcc ? 0.34 : 0;
          var tgtBrk = wantBrk ? 0.34 : 0;
          this._smoothAcc += (tgtAcc - this._smoothAcc) * Math.min(1, sDt * 14);
          this._smoothBrk += (tgtBrk - this._smoothBrk) * Math.min(1, sDt * 14);
          pedalAccPivot.rotation.x = this._smoothAcc;
          pedalBrkPivot.rotation.x = this._smoothBrk;

          // Smoothly animate Pneumatic Parking Handbrake Lever (engaged when parked/stopped, released when driving!)
          var tgtHBrk = absSpd < 0.35 ? 0.42 : -0.18;
          this._smoothHBrake += (tgtHBrk - this._smoothHBrake) * Math.min(1, sDt * 8);
          handBrakePivot.rotation.x = this._smoothHBrake;

          // Spin Stainless Tamil Nadu Driver Cabin Fan smoothly!
          if (this.fanOn) {
            fanBladesPivot.rotation.z += sDt * 16.5;
          }

          // Animate 3D Steering Wheel Center HORN Pad press-in + amber flash!
          var hornActive = Boolean(this._hornUntil && nowMs && nowMs < this._hornUntil);
          if (hornCapMesh) {
            var tgtHornZ = hornActive ? -0.012 : -0.024;
            hornCapMesh.position.z += (tgtHornZ - hornCapMesh.position.z) * Math.min(1, sDt * 22);
            if (isPlayerBus && hornCapMat && hornCapMat.emissive) {
              hornCapMat.emissive.setHex(hornActive ? 0xfacc15 : 0x7f1d1d);
              hornCapMat.emissiveIntensity = hornActive ? 1.35 : 0.45;
            }
          }

          // Update illuminated rocker switches + cabin lights + Private Volvo exterior light show!
          this.syncSwitchesVisual(doorOpen);
          if (privateLightRig) {
            privateLightRig.update(nowMs, this.cabinLightsOn);
          }

          // Redraw live speedometer & RPM cluster at ~12 Hz for smooth needles & zero lag
          if (isPlayerBus && liveClusterCtx && (!this._lastDashDraw || (nowMs - this._lastDashDraw) > 80)) {
            this._lastDashDraw = nowMs || Date.now();
            var rpmNorm = Math.min(1, 0.16 + (kmh / 135) * 0.62 + (wantAcc ? 0.24 : 0));
            this.redrawCluster(kmh, rpmNorm, gearCode, !!doorOpen);
          }
        },
        triggerHornVisual: function (nowMs) {
          this._hornUntil = (nowMs || performance.now()) + 380;
        }
      };
      if (isPlayerBus) {
        cockpitState.syncSwitchesVisual(false);
        cockpitState.redrawCluster(0, 0.18, "N", false);
      }

      // Live Door + Wiper Controller exposed on root.userData.busDoors
      var doorState = {
        open: false,
        progress: 0,
        target: 0,
        setOpen: function (isOpen) {
          this.open = Boolean(isOpen);
          this.target = this.open ? 1 : 0;
        },
        toggle: function () {
          this.setOpen(!this.open);
          return this.open;
        },
        update: function (dt, speed, nowMs, isRaining) {
          var step = Math.min(1, Math.max(0.001, dt || 0.016)) * 1.35;
          if (Math.abs(this.target - this.progress) > 0.0005) {
            if (this.progress < this.target) this.progress = Math.min(this.target, this.progress + step);
            else this.progress = Math.max(this.target, this.progress - step);
            var t = this.progress;
            var e = t < 0.5 ? (4 * t * t * t) : (1 - Math.pow(-2 * t + 2, 3) / 2);
            var outEase = Math.min(1, e / 0.36);
            outEase = outEase * (2 - outEase);
            var slideEase = Math.max(0, (e - 0.16) / 0.84);
            slideEase = slideEase * slideEase * (3 - 2 * slideEase);
            for (var i = 0; i < doorAssemblies.length; i++) {
              var da = doorAssemblies[i];
              da.leaf.position.set(
                da.closedX + da.side * (0.25 * outEase),
                da.closedY,
                da.closedZ + 0.72 * slideEase
              );
              da.leaf.rotation.y = da.side * (0.09 * slideEase);
              var armYaw = da.side * (-1.18 * slideEase - 0.32 * outEase);
              da.armTop.rotation.y = armYaw;
              da.armBot.rotation.y = armYaw;
            }
            var lightsOn = t > 0.08;
            for (var li = 0; li < doorStepLights.length; li++) {
              doorStepLights[li].visible = lightsOn;
            }
          }
          // Windshield wipers run either when driver toggles Wipers ON or automatically in rain!
          var runWipers = Boolean(isRaining || cockpitState.wipersOn);
          if (wiperPivots.length) {
            var targetAng = runWipers && nowMs ? ((Math.sin(nowMs * 0.0042) * 0.5 + 0.5) * 0.54) : 0;
            for (var wi = 0; wi < wiperPivots.length; wi++) {
              var wpObj = wiperPivots[wi];
              var wantZ = wpObj.side * targetAng;
              wpObj.pivot.rotation.z += (wantZ - wpObj.pivot.rotation.z) * Math.min(1, (dt || 0.016) * 8);
            }
          }
        }
      };

      root.userData = root.userData || {};
      root.userData.busDoors = doorState;
      root.userData.busCockpit = cockpitState;
      root.userData.privateLightRig = privateLightRig;
      root.userData.spawnRealBusPassengers = spawnRealBusPassengers;
      root.userData.busAlloyWheels = spinningWheels;
      root.userData.busFrontSteers = busFrontSteerPivots;
      root.userData.steeringWheel = wheelPivot;
      root.add(interior);
    }
    function addGltfCarInterior(root) {
      var M = getSharedMaterials();
      var interior = new THREE.Group();
      interior.name = "SheruCarGlassInterior";
      var seatMat = getMat("glb_car_seat", function () {
        return new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.72, metalness: 0.08 });
      });
      var leatherTanMat = getMat("glb_car_leather_tan", function () {
        return new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.66, metalness: 0.08 });
      });
      var screenMat = getMat("glb_car_screen", function () {
        return new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.12 });
      });
      var clusterMat = getMat("glb_car_cluster", function () {
        return new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.75, roughness: 0.14 });
      });
      // Sculpted SUV Dashboard + Center Console + Illuminated Dual-Screen Cockpit
      var dash = new THREE.Mesh(
        getGeo("glb_car_dash", function () { return new THREE.BoxGeometry(1.38, 0.24, 0.42); }),
        M.darkTrim
      );
      dash.position.set(0, 0.84, 0.68);
      var clusterHood = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.22), M.darkTrim);
      clusterHood.position.set(-0.38, 0.99, 0.66);
      var clusterScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.09), clusterMat);
      clusterScreen.position.set(-0.38, 0.985, 0.545);
      clusterScreen.rotation.y = Math.PI;
      var infoScreen = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.03), M.darkTrim);
      infoScreen.position.set(0.02, 1.00, 0.64);
      var infoDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.12), screenMat);
      infoDisplay.position.set(0.02, 1.00, 0.623);
      infoDisplay.rotation.y = Math.PI;
      var centerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 1.05), M.darkTrim);
      centerConsole.position.set(0, 0.64, 0.16);
      var gearStick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.16, 8), M.chrome);
      gearStick.position.set(0, 0.84, 0.36);
      gearStick.rotation.x = 0.14;

      // Live-Turning 3D SUV Steering Wheel Pivot (synced with HUD wheel!)
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.38, 0.96, 0.46);
      wheelPivot.rotation.x = 0.36;
      var steerRim = new THREE.Mesh(
        getGeo("glb_car_steer", function () { return new THREE.TorusGeometry(0.165, 0.022, 8, 22); }),
        M.darkTrim
      );
      var steerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.04, 14), M.darkTrim);
      steerHub.rotation.x = Math.PI / 2;
      var steerHornCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.044, 12), M.chrome);
      steerHornCap.rotation.x = Math.PI / 2;
      var spL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.024, 0.02), M.chrome);
      spL.position.set(-0.085, 0, 0);
      var spR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.024, 0.02), M.chrome);
      spR.position.set(0.085, 0, 0);
      var spB = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.13, 0.02), M.chrome);
      spB.position.set(0, -0.085, 0);
      wheelPivot.add(steerRim, steerHub, steerHornCap, spL, spR, spB);

      var floorMat = getMat("glb_car_floor", function () {
        return new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.92, metalness: 0.04 });
      });
      var cabinFloor = new THREE.Mesh(
        getGeo("glb_car_floor_geo", function () { return new THREE.BoxGeometry(1.42, 0.06, 2.05); }),
        floorMat
      );
      cabinFloor.position.set(0, 0.48, -0.20);
      var steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.28, 10), M.darkTrim);
      steerCol.position.set(-0.38, 0.91, 0.56);
      steerCol.rotation.x = Math.PI * 0.38;
      var intMirror = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.055, 0.025), M.darkTrim);
      intMirror.position.set(0, 1.38, 0.52);

      var seatCushGeo = getGeo("glb_car_seat_cush_v2", function () { return new THREE.BoxGeometry(0.46, 0.12, 0.48); });
      var seatBackGeo = getGeo("glb_car_seat_back_v2", function () { return new THREE.BoxGeometry(0.44, 0.48, 0.11); });
      var seatBolsterGeo = getGeo("glb_car_seat_bols", function () { return new THREE.BoxGeometry(0.075, 0.44, 0.13); });
      var headRestGeo = getGeo("glb_car_headrest_v2", function () { return new THREE.BoxGeometry(0.22, 0.14, 0.085); });
      interior.add(cabinFloor, dash, clusterHood, clusterScreen, infoScreen, infoDisplay, centerConsole, gearStick, steerCol, intMirror, wheelPivot);
      [0.08, -0.72].forEach(function (sz) {
        [-0.38, 0.38].forEach(function (sx) {
          var sc = new THREE.Mesh(seatCushGeo, leatherTanMat);
          sc.position.set(sx, 0.58, sz + 0.14);
          var sb = new THREE.Mesh(seatBackGeo, leatherTanMat);
          sb.position.set(sx, 0.84, sz - 0.06);
          sb.rotation.x = -0.15;
          var bL = new THREE.Mesh(seatBolsterGeo, seatMat);
          bL.position.set(sx - 0.20, 0.84, sz - 0.03);
          bL.rotation.x = -0.15;
          var bR = new THREE.Mesh(seatBolsterGeo, seatMat);
          bR.position.set(sx + 0.20, 0.84, sz - 0.03);
          bR.rotation.x = -0.15;
          var hr = new THREE.Mesh(headRestGeo, seatMat);
          hr.position.set(sx, 1.13, sz - 0.12);
          interior.add(sc, sb, bL, bR, hr);
        });
      });
      root.userData = root.userData || {};
      root.userData.steeringWheel = wheelPivot;
      root.add(interior);
    }
    // Splits a single-mesh GLB motorcycle into Rear Chassis + Articulated Front Steering Assembly
    // (handlebars, mirrors, headlight, USD forks, front fender & front wheel) pivoting around the real steering-head axis!
    function attachBikeFrontSteerAssembly(root, model) {
      root.updateMatrixWorld(true);
      var invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
      var steerHeadY = 0.86;
      var steerHeadZ = 0.42;
      var steerRake = -0.34; // Authentic sportbike 20° steering-head rake angle

      var steerHeadMount = new THREE.Group();
      steerHeadMount.name = "SheruBikeSteerHeadMount";
      steerHeadMount.position.set(0, steerHeadY, steerHeadZ);
      steerHeadMount.rotation.x = steerRake;

      var bikeSteerPivot = new THREE.Group();
      bikeSteerPivot.name = "SheruBikeHandleSteerPivot";
      var counterRake = new THREE.Group();
      counterRake.rotation.x = -steerRake;
      counterRake.position.set(0, -steerHeadY, -steerHeadZ);
      bikeSteerPivot.add(counterRake);
      steerHeadMount.add(bikeSteerPivot);

      var meshesToSplit = [];
      model.traverse(function (node) {
        if (node.isMesh && node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
          meshesToSplit.push(node);
        }
      });

      var splitCount = 0;
      var v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
      var toRoot = new THREE.Matrix4();
      meshesToSplit.forEach(function (mesh) {
        var geo = mesh.geometry;
        var pos = geo.attributes.position;
        var idxAttr = geo.index;
        var triCount = idxAttr ? Math.floor(idxAttr.count / 3) : Math.floor(pos.count / 3);
        if (triCount < 10) return;

        toRoot.multiplyMatrices(invRoot, mesh.matrixWorld);
        var frontIdx = [];
        var rearIdx = [];
        for (var t = 0; t < triCount; t++) {
          var i0 = idxAttr ? idxAttr.getX(t * 3) : (t * 3);
          var i1 = idxAttr ? idxAttr.getX(t * 3 + 1) : (t * 3 + 1);
          var i2 = idxAttr ? idxAttr.getX(t * 3 + 2) : (t * 3 + 2);
          v0.fromBufferAttribute(pos, i0).applyMatrix4(toRoot);
          v1.fromBufferAttribute(pos, i1).applyMatrix4(toRoot);
          v2.fromBufferAttribute(pos, i2).applyMatrix4(toRoot);
          var cx = (v0.x + v1.x + v2.x) / 3;
          var cy = (v0.y + v1.y + v2.y) / 3;
          var cz = (v0.z + v1.z + v2.z) / 3;
          // Front fork, front wheel, headlight, triple clamp, clip-on handlebars, grips & wing mirrors
          var isFrontSteer = (cz > 0.42) ||
            (cz > 0.30 && cy > 0.72) ||
            (cz > 0.18 && Math.abs(cx) > 0.17 && cy > 0.74);
          if (isFrontSteer) {
            frontIdx.push(i0, i1, i2);
          } else {
            rearIdx.push(i0, i1, i2);
          }
        }
        if (frontIdx.length >= 12 && rearIdx.length === 0) {
          // Entire sub-mesh belongs to front steering fork/wheel/handlebar — move directly into counterRake!
          var wholeFront = new THREE.Mesh(geo.clone(), mesh.material);
          wholeFront.castShadow = mesh.castShadow;
          wholeFront.receiveShadow = mesh.receiveShadow;
          wholeFront.applyMatrix4(toRoot);
          counterRake.add(wholeFront);
          mesh.visible = false;
          splitCount++;
        } else if (frontIdx.length >= 24 && rearIdx.length >= 24) {
          var rearGeo = geo.clone();
          var frontGeo = geo.clone();
          var use32 = pos.count > 65535;
          rearGeo.setIndex(use32 ? new Uint32Array(rearIdx) : new Uint16Array(rearIdx));
          frontGeo.setIndex(use32 ? new Uint32Array(frontIdx) : new Uint16Array(frontIdx));
          mesh.geometry = rearGeo;

          var frontMesh = new THREE.Mesh(frontGeo, mesh.material);
          frontMesh.castShadow = mesh.castShadow;
          frontMesh.receiveShadow = mesh.receiveShadow;
          frontMesh.applyMatrix4(toRoot);
          counterRake.add(frontMesh);
          splitCount++;
        }
      });

      if (splitCount > 0) {
        // Add crisp glowing TFT speedometer dash right on the turning triple clamp!
        var tftMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.065, 0.018),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        tftMesh.position.set(0, 0.96, 0.50);
        tftMesh.rotation.x = -0.58;
        counterRake.add(tftMesh);

        root.add(steerHeadMount);
        root.userData.bikeSteerPivot = bikeSteerPivot;
        root.userData.steeringWheel = bikeSteerPivot;
      }
    }
    function prepareRealVehicle(source, kind, paintColor, isPlayerBus, styleName, privateProfile) {
      var model = source.clone(true);
      var isBusKind = kind === "bus" || kind === "setc_coach";
      var busVariant = styleName === "volvo_private"
        ? "volvo_private"
        : (styleName === "tnstc_yellow_local"
          ? "tnstc_yellow_local"
          : (styleName === "tnstc_blue_covai"
            ? "tnstc_blue_covai"
            : ((styleName === "volvo_tn" || (isPlayerBus && styleName !== "tnstc_traffic")) ? "volvo_tn" : "tnstc_traffic")));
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
            // (Skip raw color tinting on buses because pixel recolor selectively paints ONLY body metal!)
            if (!isBusKind && paintColor != null && /paint|body/i.test(mat.name || "")) {
              if (mat.color && mat.color.setHex) mat.color.setHex(paintColor);
            }
            mat.needsUpdate = true;
            return mat;
          });
          node.material = Array.isArray(node.material) ? clonedMats : clonedMats[0];
        }
      });
      var isFerrariModel = kind === "ferrari_car";
      if (isFerrariModel) {
        // Ferrari 458 GLB front axle sits at -Z; rotate 180° around Y so nose faces +Z (driving forward!)
        model.rotation.y = Math.PI;
      }
      var hasPixelGlass = isFerrariModel ? false : applyPerPixelGlassAndBusRecolor(model, kind, busVariant, isBusKind ? paintColor : null);
      model.updateMatrixWorld(true);
      // Imported GLBs do not always name their exterior paint materials.
      // Recolour large lower body panels by their measured bounds as a fallback,
      // while explicitly excluding glazing, wheels, roof and trim.
      if (!isBusKind && !isFerrariModel && paintColor != null) {
        model.traverse(function (node) {
          if (!node.isMesh || !node.material || node.name === "SheruPixelGlassOverlay") return;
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
            if (mat && mat.name !== "SheruPixelGlassMat" && mat.color && mat.color.setHex) {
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
      var isCarModel = /^(car|sports_sedan|ferrari_car|suv_bmw|suv_luxury|city_taxi|city_van|police_car)$/.test(kind);
      var isTruckModel = kind === "delivery_truck";
      var target = isFerrariModel ? new THREE.Vector3(2.02, 1.26, 4.62)
        : (isCarModel ? new THREE.Vector3(1.92, 1.72, 4.55)
          : (kind === "bike" ? new THREE.Vector3(0.88, 1.35, 2.18)
            : (kind === "cycle" ? new THREE.Vector3(0.72, 1.30, 2.10)
              : (isTruckModel ? new THREE.Vector3(2.45, 3.1, 7.2) : new THREE.Vector3(2.55, 3.35, 11.4)))));
      var scale = Math.min(target.x / size.x, target.y / size.y, target.z / size.z);
      model.scale.multiplyScalar(scale);
      model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      var root = new THREE.Group();
      root.add(model);
      if (hasPixelGlass) {
        if (isBusKind) {
          addGltfBusInterior(root, !!isPlayerBus, busVariant, paintColor, privateProfile);
        } else if (isCarModel && !isFerrariModel) {
          addGltfCarInterior(root);
        }
      }
      if (kind === "bike") {
        attachBikeFrontSteerAssembly(root, model);
      }
      root.userData.realGltfVehicle = true;
      root.userData.vehicleKind = kind;
      root.userData.wheels = Array.isArray(root.userData.busAlloyWheels) ? root.userData.busAlloyWheels.slice() : [];
      root.userData.frontSteers = [];
      if (isFerrariModel) {
        // Hook real Ferrari 458 wheel assemblies + live turning carbon/leather steering wheel!
        var fSteerNode = model.getObjectByName("steering_wheel");
        if (fSteerNode && fSteerNode.parent) {
          var sParent = fSteerNode.parent;
          var sMount = new THREE.Group();
          sMount.position.copy(fSteerNode.position);
          sMount.quaternion.copy(fSteerNode.quaternion);
          sMount.rotateX(Math.PI / 2);
          var sSpin = new THREE.Group();
          var sFix = new THREE.Group();
          sFix.rotation.x = -Math.PI / 2;
          fSteerNode.position.set(0, 0, 0);
          fSteerNode.quaternion.identity();
          sFix.add(fSteerNode);
          sSpin.add(sFix);
          sMount.add(sSpin);
          sParent.add(sMount);
          root.userData.steeringWheel = sSpin;
        }
        ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].forEach(function (wName) {
          var wObj = model.getObjectByName(wName);
          if (wObj) root.userData.wheels.push(wObj);
        });
      } else {
        // Preserve animation hooks when the source GLB exposes separately named wheel meshes.
        model.traverse(function (node) {
          if (node.isMesh && /wheel|tire|tyre/i.test(node.name || "")) {
            root.userData.wheels.push(node);
            if (/front|steer/i.test(node.name || "")) root.userData.frontSteers.push(node);
          }
        });
      }
      root.userData.wheelRadius = isFerrariModel ? 0.36 : (kind === "bike" ? 0.34 : (kind === "cycle" ? 0.35 : (isCarModel ? 0.42 : 0.48)));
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
            mat.opacity = Math.min(typeof mat.opacity === "number" ? mat.opacity : 0.28, 0.28);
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
      var isCar = /^(car|sports_sedan|ferrari_car|suv_bmw|suv_luxury|city_taxi|city_van|police_car|delivery_truck)$/.test(kind);
      if (!isCar) return;
      if (kind === "ferrari_car") {
        // Polish Ferrari 458's 51 authored PBR materials (Rosso Corsa clearcoat, smoked glass, glowing LEDs, carbon fiber)
        ready.traverse(function (node) {
          if (!node.isMesh || !node.material) return;
          var mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach(function (mat) {
            if (!mat) return;
            var mn = String(mat.name || "").toLowerCase();
            if (/body_color/.test(mn)) {
              if ("metalness" in mat) mat.metalness = 0.45;
              if ("roughness" in mat) mat.roughness = 0.16;
              if ("clearcoat" in mat) { mat.clearcoat = 1.0; mat.clearcoatRoughness = 0.05; }
            } else if (/glass_gray/.test(mn)) {
              mat.transparent = true;
              mat.opacity = 0.34;
              mat.depthWrite = false;
              if ("roughness" in mat) mat.roughness = 0.05;
              if ("metalness" in mat) mat.metalness = 0.12;
            } else if (/taillight_glass/.test(mn)) {
              if (mat.emissive && mat.emissive.set) { mat.emissive.set(0xff1e2d); mat.emissiveIntensity = 0.72; }
            } else if (/projector_glass|turn_signal_led/.test(mn)) {
              if (mat.emissive && mat.emissive.set) { mat.emissive.set(0xe0f2fe); mat.emissiveIntensity = 0.55; }
            } else if (/metal_chrome/.test(mn)) {
              if ("metalness" in mat) mat.metalness = 0.94;
              if ("roughness" in mat) mat.roughness = 0.12;
            }
            mat.needsUpdate = true;
          });
        });
        targetGroup.userData = targetGroup.userData || {};
        targetGroup.userData.vehicleDisplayName = "Ferrari 458 Supercar";
        targetGroup.userData.manufacturer = "Ferrari";
        targetGroup.userData.trim = "458 Italia";
        targetGroup.userData.finishPackage = "ferrari-pbr-showroom-v1";
        return;
      }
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
          if (!mat || mat.name === "SheruPixelGlassMat") return;
          var matName = String(mat.name || "").toLowerCase();
          var textureName = mat.map && mat.map.name ? String(mat.map.name).toLowerCase() : "";
          var label = nodeName + " " + matName + " " + textureName;
          var namedGlass = /glass|window|windshield|windscreen|visor|glazing/.test(label);
          var isHeadlamp = /head.?lamp|headlight|front.?light|drl/.test(label);
          var isTailLamp = /tail.?lamp|taillight|rear.?light|brake.?light/.test(label);
          var isIndicator = /indicator|turn.?signal|blinker/.test(label);
          var isSplitBody = !!(mat.userData && mat.userData.sheruGlassSplitBody);
          var darkUpperPanel = !isSplitBody && !!center && center.y > 0.78 && center.y < 1.62 &&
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
            mat.opacity = Math.min(typeof mat.opacity === "number" ? mat.opacity : 0.22, 0.22);
            mat.depthWrite = false;
            if (mat.color) mat.color.set(0xb9e7f7);
            if ("metalness" in mat) mat.metalness = 0.025;
            if ("roughness" in mat) mat.roughness = 0.075;
            if ("envMapIntensity" in mat) mat.envMapIntensity = 1.35;
            if ("clearcoat" in mat) { mat.clearcoat = 1; mat.clearcoatRoughness = 0.04; }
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
        var plateGeo = new THREE.PlaneGeometry(0.50, 0.125);
        var frontPlate = new THREE.Mesh(plateGeo, plateMat);
        frontPlate.position.set(0, 0.43, frontZ * 2.215);
        frontPlate.rotation.y = frontZ < 0 ? Math.PI : 0;
        var rearPlate = new THREE.Mesh(plateGeo, plateMat);
        rearPlate.position.set(0, 0.49, -frontZ * 2.225);
        rearPlate.rotation.y = frontZ > 0 ? Math.PI : 0;
        detailOverlay.add(frontPlate, rearPlate);
      }
      // Do not attach floating synthetic door-handle bricks or mirror boxes onto sculpted GLB SUV shells;
      // modern GLB car bodies already carry flush body-colored door handles and sculpted wing mirrors.
      if (detailOverlay.children.length) targetGroup.add(detailOverlay);

      targetGroup.userData = targetGroup.userData || {};
      var isBmw = styleName === "bmw_suv";
      var isXuv = styleName === "mahindra_xuv7xo";
      var isMpv = styleName === "mpv";
      targetGroup.userData.vehicleDisplayName = isXuv ? "XUV 7XO SUV" :
        (isMpv ? "MPV 7-Seater" :
          (isBmw ? "BMW X5 M Sport" :
            (styleName === "benz_suv" ? "Mercedes-Benz GLE AMG Line" : "Premium SUV")));
      targetGroup.userData.manufacturer = isXuv ? "Mahindra" : (isBmw ? "BMW" : (styleName === "benz_suv" ? "Mercedes-Benz" : "Sheru City"));
      targetGroup.userData.trim = isXuv ? "AX7L Luxury" : (isMpv ? "7-Seater" : (isBmw ? "M Sport" : (styleName === "benz_suv" ? "AMG Line" : "Premium")));
      targetGroup.userData.finishPackage = "adaptive-glass-clearcoat-chrome-trim-v2";
      targetGroup.userData.finishMaterialCounts = { glass: glassCount, paint: paintCount, trim: trimCount, wheels: wheelCount };
      ready.userData.finishMaterialCounts = targetGroup.userData.finishMaterialCounts;
    }
    function replaceWithRealGltf(targetGroup, kind, keepWheelsRef, keepFrontSteersRef, paintColor, styleName, isPlayerBus, privateProfile) {
      if (!targetGroup) return;
      targetGroup.userData = targetGroup.userData || {};
      var swapToken = (targetGroup.userData._gltfSwapToken || 0) + 1;
      targetGroup.userData._gltfSwapToken = swapToken;
      loadRealVehicle(kind).then(function (source) {
        if (!targetGroup.userData || targetGroup.userData._gltfSwapToken !== swapToken) return;
        // Clone per vehicle; never share a mutable scene graph or paint material.
        var ready = prepareRealVehicle(source, kind, paintColor, isPlayerBus, styleName, privateProfile);
        for (var i = targetGroup.children.length - 1; i >= 0; i--) targetGroup.remove(targetGroup.children[i]);
        targetGroup.add(ready);
        addPremiumVehicleFinish(targetGroup, ready, kind, styleName);
        targetGroup.userData = targetGroup.userData || {};
        targetGroup.userData.tnFleetApplied = true;
        targetGroup.userData.realGltfVehicle = true;
        targetGroup.userData.wheels = ready.userData.wheels;
        targetGroup.userData.frontSteers = ready.userData.frontSteers;
        targetGroup.userData.wheelRadius = ready.userData.wheelRadius;
        targetGroup.userData.privateLightRig = ready.userData.privateLightRig || null;
        if (ready.userData.busDoors) {
          targetGroup.userData.busDoors = ready.userData.busDoors;
          if (typeof targetGroup.userData.desiredBusDoorOpen === "boolean") {
            ready.userData.busDoors.setOpen(targetGroup.userData.desiredBusDoorOpen);
          }
        }
        if (ready.userData.busCockpit) {
          var prevCk = targetGroup.userData.busCockpit;
          if (prevCk) {
            ready.userData.busCockpit.cabinLightsOn = prevCk.cabinLightsOn;
            ready.userData.busCockpit.wipersOn = prevCk.wipersOn;
            ready.userData.busCockpit.fanOn = prevCk.fanOn;
            ready.userData.busCockpit.syncSwitchesVisual(Boolean(targetGroup.userData.desiredBusDoorOpen));
          }
          targetGroup.userData.busCockpit = ready.userData.busCockpit;
        }
        if (ready.userData.spawnRealBusPassengers) {
          targetGroup.userData._realPaxSpawned = false;
          targetGroup.userData.spawnRealBusPassengers = ready.userData.spawnRealBusPassengers;
          if (typeof global !== "undefined" && global.sheruAvatarSystem) {
            ready.userData.spawnRealBusPassengers(global.sheruAvatarSystem);
            targetGroup.userData._realPaxSpawned = true;
          }
        }
        if (ready.userData.steeringWheel) {
          targetGroup.userData.steeringWheel = ready.userData.steeringWheel;
        }
        if (ready.userData.bikeSteerPivot) {
          targetGroup.userData.bikeSteerPivot = ready.userData.bikeSteerPivot;
        }
        if (ready.userData.busFrontSteers) {
          targetGroup.userData.busFrontSteers = ready.userData.busFrontSteers;
        }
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

    // =========================================================================
    // SHOWROOM-GRADE LUXURY INDIAN SUV FOR PLAYER CAR (LIKE VOLVO BUS QUALITY!)
    //  - Gleaming Pearl-White & Gloss-Black two-tone sculpted exterior
    //  - Crystal-clear transparent panoramic windshield, side windows & sunroof
    //  - Real hinged swinging Front Driver & Co-Driver Doors with flush ORVMs
    //  - Ultra-realistic 3D interior: quilted cognac-leather seats, stitched dash,
    //    live digital gauge cluster & 12.3" Tamil Nadu GPS touchscreen, rotating
    //    3D steering wheel, center console shifter, pedals & rearview mirror
    //  - Proper SUV headroom (1.84m roof) so human driver NEVER clips the roof!
    // =========================================================================
    function makeCarClusterTex() {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 192;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#060b14";
      ctx.fillRect(0, 0, 512, 192);
      // Left Speedometer Dial Ring
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(118, 102, 62, Math.PI * 0.78, Math.PI * 2.22);
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 34px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("80", 118, 106);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 14px Inter, system-ui, sans-serif";
      ctx.fillText("KM/H", 118, 128);
      // Center Gear & Lane Assist Readout
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(198, 28, 116, 136);
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 3;
      ctx.strokeRect(202, 32, 108, 128);
      ctx.fillStyle = "#34d399";
      ctx.font = "900 38px Inter, system-ui, sans-serif";
      ctx.fillText("D", 256, 84);
      ctx.fillStyle = "#bae6fd";
      ctx.font = "800 15px Inter, system-ui, sans-serif";
      ctx.fillText("SPORT", 256, 116);
      ctx.fillStyle = "#facc15";
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      ctx.fillText("NH-44 TN", 256, 142);
      // Right Tachometer RPM Arc
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(394, 102, 62, Math.PI * 0.78, Math.PI * 2.10);
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 30px Inter, system-ui, sans-serif";
      ctx.fillText("2.4", 394, 106);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 14px Inter, system-ui, sans-serif";
      ctx.fillText("x1000 RPM", 394, 128);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function makeCarInfotainmentTex() {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#081222";
      ctx.fillRect(0, 0, 512, 256);
      // Status bar
      ctx.fillStyle = "#111f38";
      ctx.fillRect(0, 0, 512, 36);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "800 17px Inter, system-ui, sans-serif";
      ctx.fillText("SHERU DRIVE OS  •  TAMIL NADU GPS", 18, 24);
      ctx.fillStyle = "#34d399";
      ctx.fillText("22°C AC", 422, 24);
      // Navigation Map Canvas on left
      ctx.fillStyle = "#0e2238";
      ctx.fillRect(14, 48, 300, 192);
      ctx.strokeStyle = "#1e3a5f";
      ctx.lineWidth = 4;
      for (var gx = 40; gx < 310; gx += 48) {
        ctx.beginPath(); ctx.moveTo(gx, 48); ctx.lineTo(gx, 240); ctx.stroke();
      }
      for (var gy = 76; gy < 240; gy += 44) {
        ctx.beginPath(); ctx.moveTo(14, gy); ctx.lineTo(314, gy); ctx.stroke();
      }
      // Highlighted Glowing Blue/Cyan Highway Route Curve
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(164, 232);
      ctx.quadraticCurveTo(156, 150, 212, 62);
      ctx.stroke();
      // Navigation Arrow
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(164, 166);
      ctx.lineTo(150, 196);
      ctx.lineTo(164, 188);
      ctx.lineTo(178, 196);
      ctx.closePath();
      ctx.fill();
      // Right Media & Climate Card
      ctx.fillStyle = "#13223a";
      ctx.fillRect(326, 48, 172, 192);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 18px Inter, system-ui, sans-serif";
      ctx.fillText("CHENNAI →", 340, 82);
      ctx.fillText("KANYAKUMARI", 340, 108);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "700 15px Inter, system-ui, sans-serif";
      ctx.fillText("500 KM EXPRESS", 340, 138);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(340, 164, 140, 8);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      ctx.fillText("TN 09 CX 4488", 340, 206);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function makeCarLeatherSeatTex() {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#8a5330";
      ctx.fillRect(0, 0, 256, 256);
      // Diamond quilted cognac luxury stitching
      ctx.strokeStyle = "rgba(42, 22, 10, 0.55)";
      ctx.lineWidth = 2.5;
      for (var i = -256; i < 512; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 256, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i + 256, 0); ctx.lineTo(i, 256); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255, 226, 194, 0.22)";
      ctx.lineWidth = 1.2;
      for (var j = -256; j < 512; j += 32) {
        ctx.beginPath(); ctx.moveTo(j + 2, 0); ctx.lineTo(j + 258, 256); ctx.stroke();
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function makeXuvBadgePlateTex(text) {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#0b0f17";
      ctx.fillRect(0, 0, 256, 64);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.strokeRect(3, 3, 250, 58);
      ctx.fillStyle = "#f1f5f9";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 32px Inter, system-ui, sans-serif";
      ctx.fillText(text || "XUV 7XO", 128, 33);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function buildMahindraTwinPeaksEmblem(chromeMat, scale) {
      var s = scale || 1.0;
      var grp = new THREE.Group();
      // Left & right angular butterfly "M" Twin-Peaks chrome blades
      [-1, 1].forEach(function (side) {
        var outerWing = new THREE.Mesh(new THREE.BoxGeometry(0.022 * s, 0.135 * s, 0.024 * s), chromeMat);
        outerWing.position.set(side * 0.056 * s, 0.0, 0);
        outerWing.rotation.z = side * -0.22;
        var innerWing = new THREE.Mesh(new THREE.BoxGeometry(0.020 * s, 0.115 * s, 0.024 * s), chromeMat);
        innerWing.position.set(side * 0.022 * s, -0.012 * s, 0.004 * s);
        innerWing.rotation.z = side * 0.42;
        grp.add(outerWing, innerWing);
      });
      return grp;
    }

    function buildShowroomPlayerCar(opts) {
      var o = opts || {};
      var root = new THREE.Group();
      root.name = "SheruMahindraXUV7XO";

      // Champagne Silver / Satin Titanium Metallic (exact match to Mahindra XUV 7XO reference!)
      var bodyColor = o.color || 0xc8beb1;
      var paintMat = new THREE.MeshPhysicalMaterial({
        color: bodyColor,
        roughness: 0.20,
        metalness: 0.56,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06
      });
      var blackGlossMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b0f17,
        roughness: 0.14,
        metalness: 0.42,
        clearcoat: 0.96,
        clearcoatRoughness: 0.05
      });
      var claddingMat = new THREE.MeshPhysicalMaterial({
        color: 0x11161f,
        roughness: 0.30,
        metalness: 0.24,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18
      });
      var satinSilverMat = new THREE.MeshStandardMaterial({ color: 0xaab4c0, roughness: 0.24, metalness: 0.86 });
      var gunmetalSlatMat = new THREE.MeshStandardMaterial({ color: 0x5c6674, roughness: 0.26, metalness: 0.82 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.10, metalness: 0.96 });
      var clearGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0xb8d4e8,
        transparent: true,
        opacity: 0.30,
        roughness: 0.05,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var privacyGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x172434,
        transparent: true,
        opacity: 0.56,
        roughness: 0.05,
        metalness: 0.10,
        clearcoat: 1.0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var sunroofGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0f1d2e,
        transparent: true,
        opacity: 0.52,
        roughness: 0.05,
        metalness: 0.12,
        clearcoat: 1.0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var drlMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff });
      var headBeamMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      var amberLedMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var tailLedMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
      var tailCoreMat = new THREE.MeshBasicMaterial({ color: 0xff7070 });
      var brakeCaliperMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.72 });
      var brakeDiscMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.30, metalness: 0.85 });
      var tireMat = new THREE.MeshStandardMaterial({ color: 0x161a21, roughness: 0.88, metalness: 0.05 });
      var alloyMat = new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.18, metalness: 0.90 });

      // Interior Luxury AdrenoX Materials
      var dashLeatherMat = new THREE.MeshStandardMaterial({ color: 0x181d26, roughness: 0.60, metalness: 0.08 });
      var carpetMat = new THREE.MeshStandardMaterial({ color: 0x12161d, roughness: 0.94, metalness: 0.02 });
      var headlinerMat = new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.86, metalness: 0.02 });
      var seatLeatherMat = new THREE.MeshStandardMaterial({ map: makeCarLeatherSeatTex(), roughness: 0.54, metalness: 0.08 });
      var seatBolsterMat = new THREE.MeshStandardMaterial({ color: 0x5c3620, roughness: 0.60, metalness: 0.06 });
      var ambientBlueMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      var clusterMat = new THREE.MeshBasicMaterial({ map: makeCarClusterTex() });
      var infoScreenMat = new THREE.MeshBasicMaterial({ map: makeCarInfotainmentTex() });
      var xuvFrontPlateMat = new THREE.MeshBasicMaterial({ map: makeXuvBadgePlateTex("XUV 7XO"), side: THREE.DoubleSide });

      // ----------------------------------------------------------------------
      // 1. CHASSIS FLOOR PAN, GLOSS-BLACK ROCKER CLADDING & CURVED WHEEL ARCHES
      // ----------------------------------------------------------------------
      var floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.16, 4.38), claddingMat);
      floorPan.position.set(0, 0.34, 0);
      root.add(floorPan);

      var carpetFloor = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.04, 2.40), carpetMat);
      carpetFloor.position.set(0, 0.43, -0.18);
      root.add(carpetFloor);

      // Gloss-black side rocker skirts connecting front & rear arches + sculpted curved wheel arch flares!
      [-1, 1].forEach(function (side) {
        var sill = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 2.02), claddingMat);
        sill.position.set(side * 0.99, 0.37, 0.02);
        var sillLip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 1.98), blackGlossMat);
        sillLip.position.set(side * 1.045, 0.33, 0.02);
        root.add(sill, sillLip);

        // Curved Gloss-Black Mahindra Wheel Arch Flares (Front z=+1.44, Rear z=-1.40)
        [1.44, -1.40].forEach(function (wz) {
          var arch = new THREE.Mesh(new THREE.TorusGeometry(0.475, 0.052, 8, 18, Math.PI), claddingMat);
          arch.rotation.y = Math.PI / 2;
          arch.position.set(side * 1.015, 0.44, wz);
          // Body-colored muscular fender eyebrow just above the black wheel arch!
          var fenderBrow = new THREE.Mesh(new THREE.TorusGeometry(0.525, 0.042, 7, 16, Math.PI * 0.88), paintMat);
          fenderBrow.rotation.y = Math.PI / 2;
          fenderBrow.rotation.x = 0.06 * Math.PI;
          fenderBrow.position.set(side * 1.005, 0.45, wz);
          root.add(arch, fenderBrow);
        });
      });

      // ----------------------------------------------------------------------
      // 2. SCULPTED MAHINDRA XUV 7XO FRONT END, 7-SLAT GRILLE & TWIN-FANG DRLs
      // ----------------------------------------------------------------------
      // Main sculpted front engine bay & muscular front fenders (z = +0.86 .. +2.22)
      var frontCore = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.56, 1.36), paintMat);
      frontCore.position.set(0, 0.74, 1.54);
      root.add(frontCore);

      // Rounded sculpted front nose fascia bridging smoothly into hood & bumper
      var frontNoseUpper = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.34, 0.24), paintMat);
      frontNoseUpper.position.set(0, 0.88, 2.22);
      var frontChinBridge = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.14, 0.22), paintMat);
      frontChinBridge.position.set(0, 0.62, 2.27);
      root.add(frontNoseUpper, frontChinBridge);

      // Sculpted aerodynamic hood bonnet with gentle nose drop & twin outer power-dome creases
      var hoodMain = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.13, 1.38), paintMat);
      hoodMain.position.set(0, 1.075, 1.53);
      hoodMain.rotation.x = 0.085;
      var hoodNoseLip = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.09, 0.22), paintMat);
      hoodNoseLip.position.set(0, 1.01, 2.22);
      hoodNoseLip.rotation.x = 0.28;
      root.add(hoodMain, hoodNoseLip);

      // Twin sculpted Mahindra hood power-dome shoulder creases
      [-0.64, 0.64].forEach(function (rx) {
        var domeCrease = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.048, 1.24), paintMat);
        domeCrease.position.set(rx, 1.125, 1.52);
        domeCrease.rotation.x = 0.085;
        root.add(domeCrease);
      });

      // Front fender cheeks tapering inward toward the front bumper corners
      [-1, 1].forEach(function (side) {
        var cheek = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.36), paintMat);
        cheek.position.set(side * 0.86, 0.68, 2.16);
        cheek.rotation.y = side * -0.18;
        root.add(cheek);
      });

      // Iconic Wide Hexagonal Gloss-Black Mahindra Front Grille with 7 Sculpted Vertical Slats!
      var grilleBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 0.10), blackGlossMat);
      grilleBack.position.set(0, 0.84, 2.315);
      // Sleek gloss-black upper & lower grille surround bars
      var grilleTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.045, 0.10), blackGlossMat);
      grilleTopBar.position.set(0, 1.02, 2.32);
      var grilleBotBar = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.04, 0.10), blackGlossMat);
      grilleBotBar.position.set(0, 0.66, 2.33);
      root.add(grilleBack, grilleTopBar, grilleBotBar);

      // 7 Vertical Sculpted Satin-Silver/Gunmetal Mahindra Grille Bars (left 3 + right 3 + central emblem bay)
      var slatXs = [-0.50, -0.37, -0.24, -0.12, 0.12, 0.24, 0.37, 0.50];
      slatXs.forEach(function (sx) {
        var slat = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.31, 0.055), gunmetalSlatMat);
        slat.position.set(sx, 0.84, 2.352);
        slat.rotation.z = sx * -0.18; // Subtle outward fan angle matching XUV 7XO grille!
        var slatEdge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.28, 0.018), satinSilverMat);
        slatEdge.position.set(sx, 0.84, 2.378);
        slatEdge.rotation.z = sx * -0.18;
        root.add(slat, slatEdge);
      });

      // Signature 3D Chrome Mahindra Twin-Peaks Butterfly Emblem in center of grille!
      var frontTwinPeaks = buildMahindraTwinPeaksEmblem(chromeMat, 1.25);
      frontTwinPeaks.position.set(0, 0.845, 2.372);
      root.add(frontTwinPeaks);

      // Wide Gloss-Black Trapezoidal Lower Bumper Air Dam + XUV 7XO Plate + Silver Skid Plate!
      var lowerAirDam = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.24, 0.14), blackGlossMat);
      lowerAirDam.position.set(0, 0.45, 2.33);
      var lowerAirDamUpper = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.14), blackGlossMat);
      lowerAirDamUpper.position.set(0, 0.57, 2.325);
      // Lower brushed champagne-silver skid plate lip
      var frontSkid = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 0.16), paintMat);
      frontSkid.position.set(0, 0.32, 2.32);
      var frontChinLip = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.18), claddingMat);
      frontChinLip.position.set(0, 0.27, 2.26);
      // Front "XUV 7XO" Black Showroom Plate right on the lower air dam (exact match to photo!)
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.135), xuvFrontPlateMat);
      fPlate.position.set(0, 0.50, 2.405);
      root.add(lowerAirDam, lowerAirDamUpper, frontSkid, frontChinLip, fPlate);

      // Signature Mahindra Inverted-C / Twin-Fang LED DRLs + Smoked Bi-LED Projector Headlamps + Fog Pods!
      [-1, 1].forEach(function (side) {
        // Smoked gloss-black headlamp cluster wrapping around front corners
        var hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.25, 0.22), blackGlossMat);
        hlHousing.position.set(side * 0.80, 0.88, 2.25);
        hlHousing.rotation.y = side * -0.14;

        // Dual Recessed Bi-LED Projector Lenses inside headlamp
        var projInner = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.09, 0.05), headBeamMat);
        projInner.position.set(side * 0.71, 0.88, 2.355);
        var projOuter = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.09, 0.05), headBeamMat);
        projOuter.position.set(side * 0.86, 0.88, 2.335);

        // SIGNATURE MAHINDRA C-SHAPED TWIN-FANG WHITE LED DRL BLADE!
        // 1. Upper horizontal LED brow across headlamp
        var drlTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.028, 0.045), drlMat);
        drlTop.position.set(side * 0.80, 0.995, 2.355);
        drlTop.rotation.y = side * -0.14;
        // 2. Outer vertical drop along fender edge
        var drlOuterDrop = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.21, 0.045), drlMat);
        drlOuterDrop.position.set(side * 0.98, 0.895, 2.325);
        // 3. Signature lower inward-sweeping fang cutting diagonally into the bumper cheek!
        var drlFang = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.030, 0.045), drlMat);
        drlFang.position.set(side * 0.87, 0.735, 2.355);
        drlFang.rotation.z = side * 0.42;
        drlFang.rotation.y = side * -0.16;

        // Lower corner triangular fog-lamp bezel with twin bright LED fog pods
        var fogBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.10), blackGlossMat);
        fogBezel.position.set(side * 0.78, 0.43, 2.31);
        fogBezel.rotation.y = side * -0.22;
        var fogPod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10), drlMat);
        fogPod1.rotation.x = Math.PI / 2;
        fogPod1.position.set(side * 0.74, 0.42, 2.36);
        var fogPod2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 10), drlMat);
        fogPod2.rotation.x = Math.PI / 2;
        fogPod2.position.set(side * 0.82, 0.42, 2.345);

        root.add(hlHousing, projInner, projOuter, drlTop, drlOuterDrop, drlFang, fogBezel, fogPod1, fogPod2);
      });

      // ----------------------------------------------------------------------
      // 3. SCULPTED REAR QUARTER HAUNCHES, REAR DOORS & ARROW-HEAD LED TAIL LAMPS
      // ----------------------------------------------------------------------
      // Rear Cargo & Tailgate Body (z = -2.32 .. -1.10)
      var rearLower = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.76, 1.22), paintMat);
      rearLower.position.set(0, 0.80, -1.71);
      root.add(rearLower);

      // Rear Side Doors + Sculpted Rising Rear Haunch + Flush Pop-Out Door Handles!
      [-1, 1].forEach(function (side) {
        var rDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.96), paintMat);
        rDoorPanel.position.set(side * 0.975, 0.78, -0.64);
        // Sculpted rising character crease along rear door & fender haunch (signature XUV700 styling!)
        var rHaunch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.96), paintMat);
        rHaunch.position.set(side * 1.015, 0.98, -1.52);
        var rDoorCard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.90), dashLeatherMat);
        rDoorCard.position.set(side * 0.91, 0.78, -0.64);
        // Smart Body-Colored Flush Pop-Out Rear Door Handle!
        var rHandleRecess = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.048, 0.185), blackGlossMat);
        rHandleRecess.position.set(side * 1.025, 0.98, -0.84);
        var rHandle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.036, 0.165), paintMat);
        rHandle.position.set(side * 1.032, 0.98, -0.84);

        // Rear door dark-tinted side glass + rising C-pillar rear quarter glass!
        var rDoorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.56), privacyGlassMat);
        rDoorGlass.position.set(side * 0.955, 1.44, -0.64);
        rDoorGlass.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        var rQuarterGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.48), privacyGlassMat);
        rQuarterGlass.position.set(side * 0.945, 1.47, -1.56);
        rQuarterGlass.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;

        // Sleek chrome/black beltline with subtle upward kick at the C-pillar (authentic XUV700 kink!)
        var rBelt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.030, 1.04), blackGlossMat);
        rBelt.position.set(side * 0.99, 1.14, -0.68);
        var rBeltKick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.034, 0.82), blackGlossMat);
        rBeltKick.position.set(side * 0.99, 1.18, -1.58);
        rBeltKick.rotation.x = 0.09;

        root.add(rDoorPanel, rHaunch, rDoorCard, rHandleRecess, rHandle, rDoorGlass, rQuarterGlass, rBelt, rBeltKick);
      });

      // Rear Bumper, Gloss-Black Lower Cladding, Satin Silver Diffuser Skid Plate & Arrow-Head LED Tail Lamps!
      var rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.30, 0.22), claddingMat);
      rearBumper.position.set(0, 0.44, -2.26);
      var rearSkid = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.13, 0.10), satinSilverMat);
      rearSkid.position.set(0, 0.34, -2.35);
      // Gloss-black tailgate garnish + Twin-Peaks rear logo + TN HSRP / XUV 7XO plate
      var rearGarnish = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 0.05), blackGlossMat);
      rearGarnish.position.set(0, 1.05, -2.33);
      var rearTwinPeaks = buildMahindraTwinPeaksEmblem(chromeMat, 1.05);
      rearTwinPeaks.position.set(0, 1.05, -2.365);
      rearTwinPeaks.rotation.y = Math.PI;
      var rearPlateMat = new THREE.MeshBasicMaterial({ map: makePlateTex(o.plate || "TN 09 CX 4488", false), side: THREE.DoubleSide });
      var rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.135), rearPlateMat);
      rPlate.position.set(0, 0.72, -2.345);
      rPlate.rotation.y = Math.PI;
      root.add(rearBumper, rearSkid, rearGarnish, rearTwinPeaks, rPlate);

      // Signature Mahindra Arrow-Head Wrap-Around LED Tail Lamps!
      [-1, 1].forEach(function (side) {
        var tailOuter = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.09), tailLedMat);
        tailOuter.position.set(side * 0.76, 1.06, -2.34);
        var tailArrowDrop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.10), tailLedMat);
        tailArrowDrop.position.set(side * 0.96, 0.98, -2.31);
        var tailCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.10), tailCoreMat);
        tailCore.position.set(side * 0.76, 1.07, -2.35);
        var rearReflector = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.04), tailLedMat);
        rearReflector.position.set(side * 0.74, 0.48, -2.375);
        root.add(tailOuter, tailArrowDrop, tailCore, rearReflector);
      });

      // ----------------------------------------------------------------------
      // 4. BODY-COLORED SCULPTED ROOF ARCH, BLACKED-OUT PILLARS & PANORAMIC SUNROOF
      // ----------------------------------------------------------------------
      [-1, 1].forEach(function (side) {
        // Champagne-Silver outer A-Pillar sweeping cleanly into the roofline (matching XUV 7XO photo!)
        var aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.90, 0.095), paintMat);
        aPillar.position.set(side * 0.90, 1.46, 0.64);
        aPillar.rotation.x = -0.70;
        aPillar.rotation.z = side * 0.12;
        // Gloss-Black B-Pillar & C-Pillar (continuous floating greenhouse look)
        var bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.14), blackGlossMat);
        bPillar.position.set(side * 0.94, 1.46, -0.16);
        var cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.66, 0.16), blackGlossMat);
        cPillar.position.set(side * 0.94, 1.47, -1.12);
        // Sculpted Body-Colored D-Pillar cant rail framing rear quarter
        var dPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.19), blackGlossMat);
        dPillar.position.set(side * 0.90, 1.47, -2.04);
        dPillar.rotation.x = 0.34;
        // Sleek Low-Profile Gloss-Black & Satin Roof Rails (matching photo!)
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.055, 2.06), blackGlossMat);
        rail.position.set(side * 0.73, 1.875, -0.82);
        root.add(aPillar, bPillar, cPillar, dPillar, rail);
      });

      // Champagne-Silver Roof Cant Rails + Panoramic Skyroof Glass!
      var roofFront = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 0.56), paintMat);
      roofFront.position.set(0, 1.80, 0.12);
      var roofRear = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 0.72), paintMat);
      roofRear.position.set(0, 1.80, -1.78);
      var roofHeadliner = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.03, 0.50), headlinerMat);
      roofHeadliner.position.set(0, 1.755, 0.12);
      var sunroofGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.24), sunroofGlassMat);
      sunroofGlass.rotation.x = -Math.PI / 2;
      sunroofGlass.position.set(0, 1.825, -0.80);
      [-1, 1].forEach(function (side) {
        var rSide = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 2.52), paintMat);
        rSide.position.set(side * 0.77, 1.80, -0.84);
        root.add(rSide);
      });
      // Integrated Aerodynamic Rear Spoiler + High-Mount Stop Lamp + Gloss-Black Shark-Fin Antenna
      var spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.085, 0.34), paintMat);
      spoiler.position.set(0, 1.795, -2.18);
      var highBrake = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.04), tailLedMat);
      highBrake.position.set(0, 1.78, -2.355);
      var sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.145, 4), blackGlossMat);
      sharkFin.position.set(0, 1.885, -1.76);
      sharkFin.rotation.x = -0.32;
      root.add(roofFront, roofRear, roofHeadliner, sunroofGlass, spoiler, highBrake, sharkFin);

      // Crystal-Clear Raked Panoramic Front Windshield + Rear Tailgate Glass
      var frontWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.90), clearGlassMat);
      frontWindshield.position.set(0, 1.45, 0.65);
      frontWindshield.rotation.x = -0.70;
      var rearWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.68), privacyGlassMat);
      rearWindshield.position.set(0, 1.46, -2.14);
      rearWindshield.rotation.x = 0.35;
      root.add(frontWindshield, rearWindshield);

      // Twin Front Windshield Wipers (animated during rain!)
      var wiperPivots = [];
      [-0.42, 0.14].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 1.13, 0.96);
        wp.rotation.x = -0.70;
        var wArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.025), blackGlossMat);
        wArm.position.set(0.28, 0.01, 0.01);
        wp.add(wArm);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // ----------------------------------------------------------------------
      // 5. HINGED SWINGING FRONT DOORS (FLUSH POP-OUT HANDLES & GLOSS-BLACK ORVMs)
      // ----------------------------------------------------------------------
      var doorHinges = [];
      [-1, 1].forEach(function (side) {
        var hinge = new THREE.Group();
        hinge.position.set(side * 0.98, 0.0, 0.86);

        // Sculpted Exterior Champagne-Silver Door Skin
        var skin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 1.00), paintMat);
        skin.position.set(0, 0.78, -0.50);
        // Gloss-Black lower cladding strip + black beltline moulding
        var trimLow = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.11, 0.98), claddingMat);
        trimLow.position.set(0, 0.48, -0.50);
        var belt = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.030, 1.00), blackGlossMat);
        belt.position.set(side * 0.045, 1.14, -0.50);
        // Smart Body-Colored Flush Pop-Out Door Handle (signature XUV700/7XO!)
        var handleRecess = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.048, 0.185), blackGlossMat);
        handleRecess.position.set(side * 0.048, 0.98, -0.80);
        var handle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.036, 0.165), paintMat);
        handle.position.set(side * 0.056, 0.98, -0.80);

        // Interior Leather Door Card, Stitched Armrest & Satin Silver Pull Handle
        var card = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.64, 0.94), dashLeatherMat);
        card.position.set(-side * 0.055, 0.78, -0.50);
        var armrest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.48), seatLeatherMat);
        armrest.position.set(-side * 0.09, 0.84, -0.52);
        var innerPull = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.12), satinSilverMat);
        innerPull.position.set(-side * 0.09, 0.98, -0.34);

        // Upper Window Frame (slim gloss black) + Crystal-Clear Front Window Glass
        var topRail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.62), blackGlossMat);
        topRail.position.set(-side * 0.02, 1.74, -0.68);
        var rearFrame = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 0.055), blackGlossMat);
        rearFrame.position.set(-side * 0.02, 1.44, -0.97);
        var doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.58), clearGlassMat);
        doorGlass.position.set(-side * 0.015, 1.44, -0.56);
        doorGlass.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;

        // Gloss-Black Aerodynamic Side Mirror (ORVM) with Sleek LED Turn Signal (matches photo!)
        var mirBase = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.11), blackGlossMat);
        mirBase.position.set(side * 0.05, 1.15, -0.14);
        var mirCap = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.105, 0.135), blackGlossMat);
        mirCap.position.set(side * 0.15, 1.17, -0.14);
        var mirLed = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.020, 0.024), drlMat);
        mirLed.position.set(side * 0.15, 1.17, -0.072);
        var mirReflect = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.082), clearGlassMat);
        mirReflect.position.set(side * 0.15, 1.17, -0.210);
        mirReflect.rotation.y = Math.PI;

        hinge.add(skin, trimLow, belt, handleRecess, handle, card, armrest, innerPull, topRail, rearFrame, doorGlass, mirBase, mirCap, mirLed, mirReflect);
        root.add(hinge);
        doorHinges.push({ pivot: hinge, side: side });
      });

      // ----------------------------------------------------------------------
      // 6. MAHINDRA ADRENOX PANORAMIC DUAL-SCREEN COCKPIT & LUXURY CABIN
      // ----------------------------------------------------------------------
      var interior = new THREE.Group();
      interior.name = "SheruMahindraAdrenoXInterior";

      // Soft-Touch Stitched Dashboard + Satin Trim + Ambient Blue LED Strip
      var dashMain = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.36, 0.44), dashLeatherMat);
      dashMain.position.set(0, 0.94, 0.72);
      var dashTrim = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.030, 0.04), satinSilverMat);
      dashTrim.position.set(0, 0.955, 0.495);
      var dashAmbient = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.014, 0.03), ambientBlueMat);
      dashAmbient.position.set(0, 0.932, 0.498);
      interior.add(dashMain, dashTrim, dashAmbient);

      // Continuous Panoramic AdrenoX Dual-10.25" Integrated Glass Display Panel!
      var dualScreenBezel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.21, 0.035), blackGlossMat);
      dualScreenBezel.position.set(-0.22, 1.09, 0.545);
      var clusterMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.17), clusterMat);
      clusterMesh.position.set(-0.45, 1.09, 0.525);
      clusterMesh.rotation.y = Math.PI;
      var infoFace = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.17), infoScreenMat);
      infoFace.position.set(0.01, 1.09, 0.525);
      infoFace.rotation.y = Math.PI;
      interior.add(dualScreenBezel, clusterMesh, infoFace);

      // 4 Satin-Silver Rimmed AC Vents
      [-0.76, -0.14, 0.18, 0.74].forEach(function (vx) {
        var vent = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.062, 0.04), blackGlossMat);
        vent.position.set(vx, 0.935, 0.495);
        interior.add(vent);
      });

      // Center Console Tunnel, Rotary AdrenoX Dial, Gear Shifter & Stitched Armrest
      var consoleTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.18), dashLeatherMat);
      consoleTunnel.position.set(0, 0.60, 0.08);
      var consoleTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.66), blackGlossMat);
      consoleTop.position.set(0, 0.78, 0.24);
      var gearStick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.13, 8), satinSilverMat);
      gearStick.position.set(0, 0.85, 0.34);
      var gearKnob = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.075), dashLeatherMat);
      gearKnob.position.set(0, 0.92, 0.34);
      var consoleArmrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.42), seatLeatherMat);
      consoleArmrest.position.set(0, 0.83, -0.26);
      interior.add(consoleTunnel, consoleTop, gearStick, gearKnob, consoleArmrest);

      // Rotating 3D Flat-Bottom Mahindra Steering Wheel with Twin-Peaks Emblem (x = -0.44)
      var steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.28, 10), dashLeatherMat);
      steerCol.rotation.x = Math.PI * 0.42;
      steerCol.position.set(-0.44, 0.98, 0.49);
      interior.add(steerCol);

      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.44, 1.03, 0.36);
      wheelPivot.rotation.x = -0.32;
      var wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.022, 10, 26), dashLeatherMat);
      var wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.032, 16), dashLeatherMat);
      wheelHub.rotation.x = Math.PI / 2;
      var wheelLogo = buildMahindraTwinPeaksEmblem(chromeMat, 0.34);
      wheelLogo.position.z = -0.020;
      var spokeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.016), satinSilverMat);
      spokeL.position.set(-0.09, 0, 0);
      var spokeR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.016), satinSilverMat);
      spokeR.position.set(0.09, 0, 0);
      var spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.016), satinSilverMat);
      spokeB.position.set(0, -0.09, 0);
      wheelPivot.add(wheelRim, wheelHub, wheelLogo, spokeL, spokeR, spokeB);
      interior.add(wheelPivot);

      // 3D Stainless Footwell Pedals
      var accPedal = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.02), satinSilverMat);
      accPedal.position.set(-0.56, 0.56, 0.72);
      accPedal.rotation.x = -0.45;
      var brkPedal = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.02), satinSilverMat);
      brkPedal.position.set(-0.42, 0.58, 0.70);
      brkPedal.rotation.x = -0.40;
      interior.add(accPedal, brkPedal);

      // Auto-Dimming IRVM + Overhead Dome Light
      var rvStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), blackGlossMat);
      rvStem.position.set(0, 1.66, 0.42);
      var rvMirror = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.068, 0.025), blackGlossMat);
      rvMirror.position.set(0, 1.59, 0.40);
      var domeLamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.10), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
      domeLamp.position.set(0, 1.74, 0.12);
      interior.add(rvStem, rvMirror, domeLamp);

      // Quilted Luxury Front Bucket Seats (Exact calibrated driver position x=-0.44, y=0.64, z=0.06!)
      [-0.44, 0.44].forEach(function (sx) {
        var cushion = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.14, 0.50), seatLeatherMat);
        cushion.position.set(sx, 0.64, 0.06);
        var back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.12), seatLeatherMat);
        back.position.set(sx, 0.96, -0.17);
        back.rotation.x = -0.16;
        var bolL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.52, 0.15), seatBolsterMat);
        bolL.position.set(sx - 0.24, 0.95, -0.15);
        bolL.rotation.x = -0.16;
        var bolR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.52, 0.15), seatBolsterMat);
        bolR.position.set(sx + 0.24, 0.95, -0.15);
        bolR.rotation.x = -0.16;
        var headrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.10), seatLeatherMat);
        headrest.position.set(sx, 1.36, -0.23);
        interior.add(cushion, back, bolL, bolR, headrest);
      });

      // Plush Rear 3-Passenger Luxury Bench Seat with 3 Headrests & Center Armrest
      var rearCushion = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.15, 0.52), seatLeatherMat);
      rearCushion.position.set(0, 0.66, -0.84);
      var rearBack = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.56, 0.14), seatLeatherMat);
      rearBack.position.set(0, 0.98, -1.08);
      rearBack.rotation.x = -0.18;
      var rearArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.36), seatBolsterMat);
      rearArm.position.set(0, 0.84, -0.90);
      interior.add(rearCushion, rearBack, rearArm);
      [-0.50, 0, 0.50].forEach(function (hx) {
        var rHr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.09), seatLeatherMat);
        rHr.position.set(hx, 1.36, -1.14);
        interior.add(rHr);
      });

      root.add(interior);

      // ----------------------------------------------------------------------
      // 7. 4 SPINNING MAHINDRA 18" DUAL-TONE DIAMOND-CUT & GLOSS-BLACK ALLOYS
      // ----------------------------------------------------------------------
      var wheels = [];
      var frontSteers = [];
      var wheelSpecs = [
        { x: -0.95, z: 1.44, front: true },
        { x: 0.95,  z: 1.44, front: true },
        { x: -0.95, z: -1.40, front: false },
        { x: 0.95,  z: -1.40, front: false }
      ];
      wheelSpecs.forEach(function (ws) {
        var steerPivot = new THREE.Group();
        steerPivot.position.set(ws.x, 0.43, ws.z);

        // Stationary ventilated brake disc & metallic caliper inside wheel
        var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 18), brakeDiscMat);
        disc.rotation.z = Math.PI / 2;
        disc.position.x = ws.x < 0 ? 0.03 : -0.03;
        var caliper = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.14, 0.11), brakeCaliperMat);
        caliper.position.set(ws.x < 0 ? 0.03 : -0.03, 0.03, -0.12);
        steerPivot.add(disc, caliper);

        var spinGroup = new THREE.Group();
        var outerFaceX = ws.x < 0 ? -0.136 : 0.136;
        // Chunky high-profile SUV tire with realistic sidewall
        var tire = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.28, 24), tireMat);
        tire.rotation.z = Math.PI / 2;
        var rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.285, 20), blackGlossMat);
        rimBarrel.rotation.z = Math.PI / 2;
        var rimLip = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.020, 8, 24), alloyMat);
        rimLip.rotation.y = Math.PI / 2;
        rimLip.position.x = outerFaceX;
        var hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.070, 0.295, 14), blackGlossMat);
        hubCap.rotation.z = Math.PI / 2;
        var hubRing = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 14), chromeMat);
        hubRing.rotation.y = Math.PI / 2;
        hubRing.position.x = ws.x < 0 ? -0.150 : 0.150;
        spinGroup.add(tire, rimBarrel, rimLip, hubCap, hubRing);

        // 5 Mahindra Dual-Tone Split V-Spoke Diamond-Cut Blades (gloss-black core + bright machined face!)
        for (var sp = 0; sp < 5; sp++) {
          var ang = (sp / 5) * Math.PI * 2;
          // Gloss-black thick structural spoke
          var blkSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.24, 0.068), blackGlossMat);
          blkSpoke.position.set(ws.x < 0 ? -0.128 : 0.128, Math.cos(ang) * 0.145, Math.sin(ang) * 0.145);
          blkSpoke.rotation.x = ang;
          // Twin angled machined silver V-highlights (exact Mahindra XUV 7XO alloy pattern!)
          [-0.22, 0.22].forEach(function (vOff) {
            var cutAng = ang + vOff * 0.42;
            var cutBlade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.21, 0.022), alloyMat);
            cutBlade.position.set(ws.x < 0 ? -0.142 : 0.142, Math.cos(cutAng) * 0.155, Math.sin(cutAng) * 0.155);
            cutBlade.rotation.x = ang + vOff * 0.95;
            spinGroup.add(cutBlade);
          });
          spinGroup.add(blkSpoke);
        }
        steerPivot.add(spinGroup);
        root.add(steerPivot);
        wheels.push(spinGroup);
        if (ws.front) frontSteers.push(steerPivot);
      });

      // ----------------------------------------------------------------------
      // 8. LIVE CAR DOOR + WIPER CONTROLLER
      // ----------------------------------------------------------------------
      var carDoorCtrl = {
        targetOpen: false,
        progress: 0,
        setOpen: function (isOpen) {
          this.targetOpen = Boolean(isOpen);
        },
        update: function (dt, signedSpeed, now, isRaining) {
          if (Math.abs(signedSpeed || 0) > 4.2 && this.targetOpen) {
            this.targetOpen = false;
          }
          var want = this.targetOpen ? 1 : 0;
          this.progress += (want - this.progress) * Math.min(1, (dt || 0.016) * 6.5);
          var openRad = this.progress * 1.08;
          for (var di = 0; di < doorHinges.length; di++) {
            var dh = doorHinges[di];
            dh.pivot.rotation.y = dh.side < 0 ? -openRad : openRad;
          }
          if (wiperPivots.length) {
            var sweep = isRaining ? (0.38 + Math.sin((now || 0) * 0.0065) * 0.42) : 0.02;
            for (var wi = 0; wi < wiperPivots.length; wi++) {
              wiperPivots[wi].rotation.z = sweep;
            }
          }
        }
      };

      root.userData = root.userData || {};
      root.userData.wheels = wheels;
      root.userData.frontSteers = frontSteers;
      root.userData.wheelRadius = 0.43;
      root.userData.carDoors = carDoorCtrl;
      root.userData.steeringWheel = wheelPivot;
      root.userData.realGltfVehicle = true;
      root.userData.tnFleetApplied = true;
      root.userData.vehicleDisplayName = o.displayName || "MPV";
      root.userData.vehicleSpecs = o.vehicleSpecs || {
        key: "mpv",
        name: "MPV",
        maxFwd: 56,
        maxRev: -16,
        accel: 33,
        brake: 64,
        turnRate: 1.92,
        camRadius: 8.6,
        camHeight: 1.48,
        eyeX: -0.44,
        eyeY: 1.38,
        eyeZ: 0.08,
        halfW: 1.02,
        halfL: 2.38,
        hornFreqs: [370, 465]
      };
      return root;
    }

    // Shared crisp commercial wheel builder & painted board texture for Fleet Vehicles (MPV, Traveller, Mini Truck, Eicher, Lorry)
    function makeCommercialSignTex(bgHex, borderHex, line1, line2, fgHex, subHex) {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.fillStyle = bgHex || "#f8fafc";
      ctx.fillRect(0, 0, 512, 128);
      if (borderHex) {
        ctx.strokeStyle = borderHex;
        ctx.lineWidth = 8;
        ctx.strokeRect(5, 5, 502, 118);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fgHex || "#0f172a";
      ctx.font = "900 34px system-ui, sans-serif";
      ctx.fillText(line1 || "", 256, line2 ? 44 : 64, 480);
      if (line2) {
        ctx.fillStyle = subHex || "#b91c1c";
        ctx.font = "800 24px system-ui, sans-serif";
        ctx.fillText(line2, 256, 92, 480);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // =========================================================================
    // MODERN 3D COMMERCIAL VEHICLE SCULPTING ENGINE (Beveled ExtrudeGeometry,
    // LatheGeometry Radial Tires & Deep-Dish Rims, Procedural PBR Fascia & Art)
    // =========================================================================
    var fleetWheelRimTexCache = {};
    function getFleetRimDiscTex(rimHex, hubHex) {
      var key = String(rimHex) + "_" + String(hubHex);
      if (fleetWheelRimTexCache[key]) return fleetWheelRimTexCache[key];
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      var rimCol = "#" + (rimHex || 0xd4dae2).toString(16).padStart(6, "0");
      var hubCol = "#" + (hubHex || 0x334155).toString(16).padStart(6, "0");
      var g = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
      g.addColorStop(0, hubCol);
      g.addColorStop(0.36, rimCol);
      g.addColorStop(0.84, "#94a3b8");
      g.addColorStop(1, "#475569");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      // 8 sculpted commercial wheel cooling vents
      ctx.fillStyle = "#0f172a";
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2;
        ctx.save();
        ctx.translate(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      // Outer machined rim lip ring
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(128, 128, 118, 0, Math.PI * 2);
      ctx.stroke();
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      fleetWheelRimTexCache[key] = tex;
      return tex;
    }

    function extrudeSideProfile(pts, width, bevel, mat) {
      var shape = new THREE.Shape();
      shape.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        shape.lineTo(pts[i][0], pts[i][1]);
      }
      shape.closePath();
      var bev = Math.max(0.01, Math.min(bevel || 0.06, width * 0.22));
      var depth = Math.max(0.04, width - bev * 2);
      var geo = new THREE.ExtrudeGeometry(shape, {
        depth: depth,
        bevelEnabled: true,
        bevelThickness: bev,
        bevelSize: bev,
        bevelSegments: 4,
        curveSegments: 10
      });
      geo.translate(0, 0, -depth * 0.5);
      // Rotate so shapeX maps cleanly to +Z (forward), shapeY stays +Y (up), extrudeZ maps to X (width)
      geo.rotateY(-Math.PI / 2);
      geo.computeVertexNormals();
      var mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    }

    function makeModernFrontFasciaTex(cfg) {
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      var ctx = c.getContext("2d");
      // Metallic body base gradient
      var bg = ctx.createLinearGradient(0, 0, 0, 512);
      bg.addColorStop(0, cfg.topHex || "#e2e8f0");
      bg.addColorStop(0.55, cfg.midHex || "#cbd5e1");
      bg.addColorStop(1, cfg.botHex || "#1e293b");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 512);

      // Sculpted aerodynamic central radiator grille housing
      ctx.fillStyle = "#0b1018";
      ctx.beginPath();
      ctx.moveTo(190, 56);
      ctx.lineTo(834, 56);
      ctx.lineTo(790, 290);
      ctx.lineTo(234, 290);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = cfg.grilleBorder || "#cbd5e1";
      ctx.lineWidth = 10;
      ctx.stroke();

      // Honeycomb mesh texture inside grille
      ctx.strokeStyle = "rgba(148,163,184,0.22)";
      ctx.lineWidth = 3;
      for (var gx = 215; gx < 810; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 66);
        ctx.lineTo(gx - 28, 282);
        ctx.stroke();
      }
      // Modern chrome horizontal grille slats
      var slatCount = cfg.slats || 4;
      for (var si = 0; si < slatCount; si++) {
        var sy = 96 + si * (162 / Math.max(1, slatCount - 1));
        var gSlat = ctx.createLinearGradient(0, sy - 7, 0, sy + 7);
        gSlat.addColorStop(0, "#ffffff");
        gSlat.addColorStop(0.5, cfg.slatColor || "#cbd5e1");
        gSlat.addColorStop(1, "#475569");
        ctx.fillStyle = gSlat;
        ctx.fillRect(228 + si * 6, sy - 6, 568 - si * 12, 12);
      }

      // Chrome Center Emblem + Brand Nameplate
      ctx.save();
      ctx.translate(512, 164);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.fillStyle = cfg.emblemAccent || "#facc15";
      ctx.font = "900 34px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cfg.emblemChar || "S", 0, 2);
      ctx.restore();

      if (cfg.brandText) {
        ctx.fillStyle = "#f8fafc";
        ctx.font = "900 34px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(cfg.brandText, 512, 42);
      }

      // Dual Sculpted Modern LED Projector Headlamp Pods (Left & Right)
      [0, 1].forEach(function (sideIdx) {
        ctx.save();
        if (sideIdx === 1) {
          ctx.translate(1024, 0);
          ctx.scale(-1, 1);
        }
        // Smoked headlamp bezel housing
        ctx.fillStyle = "#0a0f18";
        ctx.beginPath();
        ctx.moveTo(28, 96);
        ctx.lineTo(178, 124);
        ctx.lineTo(164, 274);
        ctx.lineTo(24, 260);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 5;
        ctx.stroke();

        // Crisp Glowing White C-Shape / Brow LED DRL
        ctx.strokeStyle = "#f0f9ff";
        ctx.shadowColor = "#7dd3fc";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(36, 114);
        ctx.lineTo(162, 138);
        ctx.lineTo(154, 178);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Dual Bi-LED Projector Lenses with Blue-White Halo Ring
        [72, 130].forEach(function (px, pIdx) {
          var py = pIdx === 0 ? 196 : 206;
          var pr = pIdx === 0 ? 27 : 23;
          var lg = ctx.createRadialGradient(px, py, 4, px, py, pr);
          lg.addColorStop(0, "#ffffff");
          lg.addColorStop(0.55, "#e0f2fe");
          lg.addColorStop(0.85, "#38bdf8");
          lg.addColorStop(1, "#0f172a");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        });

        // Amber Sequential Turn Signal Strip
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(36, 240, 118, 14);

        // Lower Bumper Fog Lamp + Air Curtain
        ctx.fillStyle = "#111827";
        ctx.fillRect(40, 344, 152, 82);
        var fg = ctx.createRadialGradient(116, 385, 5, 116, 385, 28);
        fg.addColorStop(0, "#fef9c3");
        fg.addColorStop(0.7, "#fde047");
        fg.addColorStop(1, "#1e293b");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(116, 385, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Lower Bumper Center Intake + Reflective Strip
      ctx.fillStyle = "#090d14";
      ctx.fillRect(260, 336, 504, 102);
      ctx.fillStyle = "#334155";
      for (var ly = 354; ly <= 418; ly += 22) {
        ctx.fillRect(276, ly, 472, 8);
      }
      // Subtle lower metallic skid accent
      ctx.fillStyle = cfg.skidHex || "#94a3b8";
      ctx.fillRect(290, 458, 444, 24);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function makeModernRearBoardTex(cfg) {
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      var ctx = c.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, cfg.bgTop || "#0f172a");
      g.addColorStop(1, cfg.bgBot || "#1e293b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 512);

      // Metallic panel border
      ctx.strokeStyle = cfg.borderHex || "#facc15";
      ctx.lineWidth = 14;
      ctx.strokeRect(18, 18, 988, 476);

      // Bold Modern Highway Typography
      ctx.fillStyle = cfg.titleHex || "#fef08a";
      ctx.font = "900 72px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(cfg.title || "SOUND HORN", 512, 152);

      ctx.fillStyle = cfg.subHex || "#ffffff";
      ctx.font = "800 44px Inter, system-ui, sans-serif";
      ctx.fillText(cfg.subtitle || "ALL INDIA PERMIT • KEEP DISTANCE", 512, 232);

      // Authentic ECE Red & White Diagonal Reflective Highway Safety Chevron Bar
      ctx.save();
      ctx.beginPath();
      ctx.rect(54, 304, 916, 66);
      ctx.clip();
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(54, 304, 916, 66);
      ctx.fillStyle = "#dc2626";
      for (var sx = 20; sx < 1020; sx += 76) {
        ctx.beginPath();
        ctx.moveTo(sx, 370);
        ctx.lineTo(sx + 38, 370);
        ctx.lineTo(sx + 74, 304);
        ctx.lineTo(sx + 36, 304);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Yellow Commercial Number Plate Bar at bottom
      ctx.fillStyle = "#facc15";
      ctx.fillRect(312, 404, 400, 68);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 5;
      ctx.strokeRect(312, 404, 400, 68);
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 42px Inter, system-ui, sans-serif";
      ctx.fillText(cfg.plate || "TN 34 L 9077", 512, 453);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function makeModernSideLiveryTex(cfg) {
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      var ctx = c.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, cfg.topHex || "#1e293b");
      g.addColorStop(0.55, cfg.midHex || "#334155");
      g.addColorStop(1, cfg.botHex || "#0f172a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 512);

      // Corrugated horizontal steel panel ribs for real 3D metallic sheen
      for (var ry = 28; ry < 490; ry += 38) {
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(0, ry, 1024, 6);
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.fillRect(0, ry + 6, 1024, 5);
      }

      // Dynamic modern diagonal accent swooshes
      ctx.fillStyle = cfg.stripe1 || "#facc15";
      ctx.beginPath();
      ctx.moveTo(0, 290);
      ctx.lineTo(1024, 210);
      ctx.lineTo(1024, 258);
      ctx.lineTo(0, 338);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = cfg.stripe2 || "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(0, 344);
      ctx.lineTo(1024, 266);
      ctx.lineTo(1024, 290);
      ctx.lineTo(0, 368);
      ctx.closePath();
      ctx.fill();

      // Bold Fleet Branding
      ctx.fillStyle = cfg.textHex || "#ffffff";
      ctx.font = "900 76px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(cfg.title || "SHERU LOGISTICS", 512, 168);

      ctx.fillStyle = cfg.subHex || "#fef08a";
      ctx.font = "800 36px Inter, system-ui, sans-serif";
      ctx.fillText(cfg.subtitle || "ALL INDIA NATIONAL PERMIT", 512, 428);

      // Bottom high-visibility reflective safety strip
      for (var tx = 16; tx < 1008; tx += 64) {
        ctx.fillStyle = (tx / 64) % 2 === 0 ? "#facc15" : "#f8fafc";
        ctx.fillRect(tx, 474, 46, 18);
      }

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function buildFleetWheel(radius, width, rimColorHex, hubColorHex, isDual) {
      var wg = new THREE.Group();
      var tireM = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.86, metalness: 0.08 });
      var rimM = new THREE.MeshStandardMaterial({
        color: rimColorHex || 0xdbe2ea,
        roughness: 0.22,
        metalness: 0.82
      });
      var rimDiscM = new THREE.MeshStandardMaterial({
        map: getFleetRimDiscTex(rimColorHex || 0xdbe2ea, hubColorHex || 0x334155),
        roughness: 0.24,
        metalness: 0.78
      });
      var hubM = new THREE.MeshStandardMaterial({ color: hubColorHex || 0x334155, roughness: 0.30, metalness: 0.65 });
      var chromeM = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.94 });

      // Sculpted LatheGeometry rounded-shoulder radial tire profile (revolved around Y, then rotated to X axle)
      var hw = width * 0.5;
      var innerR = radius * 0.56;
      var midR = radius * 0.88;
      var tirePts = [
        new THREE.Vector2(innerR, -hw * 0.82),
        new THREE.Vector2(midR, -hw),
        new THREE.Vector2(radius * 0.985, -hw * 0.84),
        new THREE.Vector2(radius, -hw * 0.56),
        new THREE.Vector2(radius, hw * 0.56),
        new THREE.Vector2(radius * 0.985, hw * 0.84),
        new THREE.Vector2(midR, hw),
        new THREE.Vector2(innerR, hw * 0.82)
      ];
      var tireGeo = new THREE.LatheGeometry(tirePts, 28);
      tireGeo.rotateZ(Math.PI / 2);

      // Deep-dish sculpted rim barrel
      var rimGeo = new THREE.CylinderGeometry(innerR * 1.03, innerR * 1.03, width * 0.84, 22);
      rimGeo.rotateZ(Math.PI / 2);
      var discGeo = new THREE.CircleGeometry(innerR * 0.98, 24);

      var offsets = isDual ? [-width * 0.56, width * 0.56] : [0];
      for (var oi = 0; oi < offsets.length; oi++) {
        var ox = offsets[oi];
        var tire = new THREE.Mesh(tireGeo, tireM);
        tire.position.x = ox;
        tire.castShadow = true;
        tire.receiveShadow = true;
        wg.add(tire);

        var rimBarrel = new THREE.Mesh(rimGeo, rimM);
        rimBarrel.position.x = ox;
        wg.add(rimBarrel);

        // Outer & inner vented alloy/steel rim discs
        var outerDisc = new THREE.Mesh(discGeo, rimDiscM);
        outerDisc.rotation.y = Math.PI / 2;
        outerDisc.position.x = ox + width * 0.43;
        var innerDisc = new THREE.Mesh(discGeo, rimDiscM);
        innerDisc.rotation.y = -Math.PI / 2;
        innerDisc.position.x = ox - width * 0.43;
        wg.add(outerDisc, innerDisc);
      }

      // Protruding heavy-duty center axle hub + 8 chrome lug bolts
      var totalW = isDual ? width * 2.18 : width;
      var hubGeo = new THREE.CylinderGeometry(radius * 0.22, radius * 0.26, totalW + 0.055, 16);
      hubGeo.rotateZ(Math.PI / 2);
      var hub = new THREE.Mesh(hubGeo, hubM);
      wg.add(hub);

      var lugGeo = new THREE.CylinderGeometry(radius * 0.036, radius * 0.036, totalW + 0.048, 8);
      lugGeo.rotateZ(Math.PI / 2);
      for (var li = 0; li < 8; li++) {
        var ang = (li / 8) * Math.PI * 2;
        var lug = new THREE.Mesh(lugGeo, chromeM);
        lug.position.set(0, Math.sin(ang) * radius * 0.36, Math.cos(ang) * radius * 0.36);
        wg.add(lug);
      }
      return wg;
    }

    function createSimpleDoorAndWiperCtrl(wiperPivots, doorHinges) {
      return {
        targetOpen: false,
        progress: 0,
        setOpen: function (isOpen) { this.targetOpen = Boolean(isOpen); },
        update: function (dt, signedSpeed, now, isRaining) {
          if (Math.abs(signedSpeed || 0) > 4.0 && this.targetOpen) this.targetOpen = false;
          this.progress += ((this.targetOpen ? 1 : 0) - this.progress) * Math.min(1, (dt || 0.016) * 6.5);
          for (var di = 0; di < doorHinges.length; di++) {
            var dh = doorHinges[di];
            dh.pivot.rotation.y = dh.side < 0 ? -this.progress * 0.96 : this.progress * 0.96;
          }
          if (wiperPivots && wiperPivots.length) {
            var sweep = isRaining ? (0.34 + Math.sin((now || 0) * 0.0068) * 0.44) : 0.04;
            for (var wi = 0; wi < wiperPivots.length; wi++) {
              wiperPivots[wi].rotation.z = sweep;
            }
          }
        }
      };
    }

    // 1. MPV — Midnight Navy-Blue Modern Indian 7-Seater MPV (Kolli Hills Video 0:02)
    function buildKolliMPV() {
      var mpv = buildShowroomPlayerCar({
        style: "mpv",
        color: 0x1b2b48, // Rich Midnight Navy-Blue Metallic matching video MPV
        plate: "TN 28 M 6753",
        displayName: "MPV 7-Seater",
        vehicleSpecs: {
          key: "mpv",
          name: "MPV",
          maxFwd: 56,
          maxRev: -16,
          accel: 34,
          brake: 65,
          turnRate: 1.95,
          camRadius: 8.6,
          camHeight: 1.48,
          eyeX: -0.44,
          eyeY: 1.38,
          eyeZ: 0.08,
          halfW: 1.02,
          halfL: 2.38,
          hornFreqs: [380, 475],
          driverSeat: { x: -0.38, y: -0.04, z: 0.06, scale: 0.68, spineLean: -0.08, hipFlex: 1.44, hipSplay: 0.08, kneeBend: -1.30, armPitch: -0.38, armRaise: 1.36, foreBend: 0.24 }
        }
      });
      mpv.name = "SheruKolliMPV";
      return mpv;
    }

    // 2. TRAVELLER — Modern Force Urbania / Executive Pearl-White Aero Tourist Van
    function buildKolliTraveller() {
      var root = new THREE.Group();
      root.name = "SheruForceTraveller";

      var bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f6f9, roughness: 0.18, metalness: 0.22, clearcoat: 0.96, clearcoatRoughness: 0.08 });
      var roofMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.14, clearcoat: 0.85 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x141923, roughness: 0.50, metalness: 0.28 });
      var glossBlackMat = new THREE.MeshPhysicalMaterial({ color: 0x0b0f17, roughness: 0.10, metalness: 0.20, clearcoat: 1.0 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.10, metalness: 0.95 });
      var tealMat = new THREE.MeshPhysicalMaterial({ color: 0x0d9488, roughness: 0.22, metalness: 0.35, clearcoat: 0.85 });
      var goldMat = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.26, metalness: 0.55, clearcoat: 0.8 });
      var sideGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1522, transparent: true, opacity: 0.78, roughness: 0.04, metalness: 0.18, clearcoat: 1.0, side: THREE.DoubleSide });
      var frontGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x9ecae1, transparent: true, opacity: 0.26, roughness: 0.04, metalness: 0.12, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var dashMat = new THREE.MeshStandardMaterial({ color: 0x171c26, roughness: 0.65 });
      var seatMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.72 });
      var headGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      var tailGlowMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      var amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

      // Undercarriage chassis sill & sculpted side skirts
      var floor = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 5.44), trimMat);
      floor.position.set(0, 0.42, 0.0);
      root.add(floor);

      // Sculpted Beveled Aerodynamic Lower Van Body & Sloping Nose (Single Seamless ExtrudeGeometry Shell!)
      var vanLowerProfile = [
        [-2.74, 0.46],
        [2.72, 0.46],
        [2.82, 0.62],
        [2.78, 1.06],
        [2.54, 1.32],
        [2.02, 1.42],
        [-2.68, 1.42],
        [-2.76, 1.24]
      ];
      root.add(extrudeSideProfile(vanLowerProfile, 2.08, 0.09, bodyMat));

      // Sculpted Aerodynamic Curved High-Roof Crown & Rear C-Pillar Shell (ExtrudeGeometry!)
      var roofProfile = [
        [-2.70, 2.18],
        [1.56, 2.18],
        [1.82, 2.26],
        [1.46, 2.54],
        [0.75, 2.66],
        [-2.42, 2.64],
        [-2.70, 2.48]
      ];
      root.add(extrudeSideProfile(roofProfile, 1.98, 0.10, roofMat));

      // Sculpted Left & Right Rear D-Pillars (leaving the center rear window 100% open & transparent!)
      [-0.92, 0.92].forEach(function (px) {
        var rearCornerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.88, 0.34), bodyMat);
        rearCornerPillar.position.set(px, 1.80, -2.55);
        root.add(rearCornerPillar);
      });

      // Streamlined Roof AC Pod (Beveled Aerodynamic Shell)
      var acProfile = [
        [-1.80, 2.64],
        [-0.36, 2.64],
        [-0.54, 2.82],
        [-1.64, 2.82]
      ];
      root.add(extrudeSideProfile(acProfile, 1.12, 0.06, roofMat));

      // High-Res Modern Front Fascia (Chrome Grille + LED DRL Projector Headlamps + Sculpted Bumper)
      var frontFasciaTex = makeModernFrontFasciaTex({
        topHex: "#f1f5f9",
        midHex: "#e2e8f0",
        botHex: "#111827",
        brandText: "URBANIA EXECUTIVE",
        emblemChar: "F",
        emblemAccent: "#14b8a6",
        slats: 4,
        slatColor: "#e2e8f0",
        skidHex: "#94a3b8"
      });
      var fasciaPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(1.94, 0.84),
        new THREE.MeshStandardMaterial({ map: frontFasciaTex, roughness: 0.24, metalness: 0.35 })
      );
      fasciaPanel.position.set(0, 0.90, 2.835);
      root.add(fasciaPanel);

      // 3D Sculpted Front & Rear Aero Bumpers + Chrome Chin Trim + LED DRL Blades
      var fBump = extrudeSideProfile([[2.62, 0.36], [2.92, 0.38], [2.94, 0.62], [2.66, 0.68]], 2.10, 0.06, trimMat);
      var rBump = extrudeSideProfile([[-2.86, 0.36], [-2.62, 0.36], [-2.62, 0.66], [-2.84, 0.64]], 2.10, 0.06, trimMat);
      root.add(fBump, rBump);

      // Glowing 3D LED DRL Strips on Nose + Roof Amber Marker LEDs
      [-0.74, 0.74].forEach(function (lx) {
        var drl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.036, 0.05), headGlowMat);
        drl.position.set(lx, 1.16, 2.81);
        root.add(drl);
        var roofLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.05), amberGlowMat);
        roofLed.position.set(lx * 0.85, 2.52, 1.56);
        root.add(roofLed);
      });

      // HSRP Commercial Plates
      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 38 T 4512", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), plateMat);
      fPlate.position.set(0, 0.50, 2.955);
      var rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), plateMat);
      rPlate.position.set(0, 0.78, -2.76);
      rPlate.rotation.y = Math.PI;
      root.add(fPlate, rPlate);

      // Flush Black-Tinted Panoramic Side Glass Band + Chrome Beltline Trim + Modern Swish Livery
      [-1, 1].forEach(function (side) {
        // Glossy black flush glazing frame & tinted side windows
        var glassBand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.82, 4.18), sideGlassMat);
        glassBand.position.set(side * 1.015, 1.80, -0.34);
        var chromeSill = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 4.30), chromeMat);
        chromeSill.position.set(side * 1.045, 1.39, -0.34);
        var tealAccent = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.10, 4.66), tealMat);
        tealAccent.position.set(side * 1.045, 1.16, -0.24);
        var goldAccent = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 4.60), goldMat);
        goldAccent.position.set(side * 1.045, 1.07, -0.24);
        var lowerClad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 4.50), trimMat);
        lowerClad.position.set(side * 1.035, 0.56, -0.24);
        root.add(glassBand, chromeSill, tealAccent, goldAccent, lowerClad);

        // Flush blacked-out ceramic window mullions + sculpted wheel arch flares
        [-2.36, -1.42, -0.44, 0.54, 1.32].forEach(function (pz) {
          var mul = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.80, 0.08), glossBlackMat);
          mul.position.set(side * 1.015, 1.80, pz);
          root.add(mul);
        });
        [1.60, -1.56].forEach(function (wz) {
          var arch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 10, 20, Math.PI), trimMat);
          arch.rotation.y = Math.PI / 2;
          arch.position.set(side * 1.025, 0.42, wz);
          root.add(arch);
        });

        // Sleek Dual-Stalk Bus-Style Aero Wing Mirrors
        var mArmTop = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8), trimMat);
        mArmTop.rotation.z = Math.PI / 2;
        mArmTop.position.set(side * 1.13, 1.72, 1.76);
        var mArmBot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), trimMat);
        mArmBot.rotation.z = Math.PI / 2;
        mArmBot.position.set(side * 1.12, 1.54, 1.76);
        var mHead = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.30, 0.14), glossBlackMat);
        mHead.position.set(side * 1.26, 1.63, 1.76);
        root.add(mArmTop, mArmBot, mHead);
      });

      // Raked Panoramic Front Windshield + Black A-Pillars + Working Wipers
      var ws = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.92, 0.04), frontGlassMat);
      ws.position.set(0, 1.80, 1.82);
      ws.rotation.x = -0.34;
      root.add(ws);
      [-0.95, 0.95].forEach(function (ax) {
        var aPil = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.94, 0.12), glossBlackMat);
        aPil.position.set(ax, 1.80, 1.80);
        aPil.rotation.x = -0.34;
        root.add(aPil);
      });
      var wiperPivots = [];
      [-0.42, 0.36].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 1.40, 1.98);
        wp.rotation.x = -0.34;
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.022), trimMat);
        blade.position.set(0, 0.28, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // Modern Transparent Rear Split Glass + Perimeter Rubber Frame + Vertical Sculpted LED Tail-Lamp Blades + Rear Roof Spoiler
      var rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.72), frontGlassMat);
      rearGlass.position.set(0, 1.80, -2.72);
      rearGlass.renderOrder = 4;
      var rearFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.045, 0.04), glossBlackMat);
      rearFrameTop.position.set(0, 2.16, -2.72);
      var rearFrameBot = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.045, 0.04), glossBlackMat);
      rearFrameBot.position.set(0, 1.44, -2.72);
      var rearSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.76, 0.04), trimMat);
      rearSeam.position.set(0, 1.44, -2.725);
      var rearSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.10, 0.20), glossBlackMat);
      rearSpoiler.position.set(0, 2.52, -2.74);
      root.add(rearGlass, rearFrameTop, rearFrameBot, rearSeam, rearSpoiler);
      [-0.86, 0.86].forEach(function (tx) {
        var housing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.08), glossBlackMat);
        housing.position.set(tx, 1.24, -2.73);
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.54, 0.09), tailGlowMat);
        tl.position.set(tx, 1.18, -2.74);
        var tAmb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.095), amberGlowMat);
        tAmb.position.set(tx, 1.50, -2.74);
        root.add(housing, tl, tAmb);
      });

      // Executive 3D Pilot & Co-Pilot Cabin: Sculpted Dash, Gauge Hood, Infotainment, 3-Spoke Steering & Bolstered Captain Seats
      var dash = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.42, 0.54), dashMat);
      dash.position.set(0, 1.24, 1.54);
      var dashLip = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.04, 0.56), glossBlackMat);
      dashLip.position.set(0, 1.46, 1.54);
      var urbClusterHood = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.24), glossBlackMat);
      urbClusterHood.position.set(-0.52, 1.52, 1.48);
      var urbClusterScr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.12), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
      urbClusterScr.position.set(-0.52, 1.52, 1.358);
      urbClusterScr.rotation.y = Math.PI;
      var screen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.04), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      screen.position.set(0.04, 1.46, 1.44);
      var urbGearCol = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.26, 8), chromeMat);
      urbGearCol.position.set(-0.14, 1.18, 1.34);
      urbGearCol.rotation.x = 0.25;
      var urbGearKnob = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), glossBlackMat);
      urbGearKnob.position.set(-0.14, 1.32, 1.37);
      var urbSteerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.34, 10), trimMat);
      urbSteerCol.position.set(-0.52, 1.36, 1.40);
      urbSteerCol.rotation.x = 0.52;
      var urbCoGrab = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 8), chromeMat);
      urbCoGrab.rotation.z = Math.PI / 2;
      urbCoGrab.position.set(0.54, 1.44, 1.28);
      root.add(dash, dashLip, urbClusterHood, urbClusterScr, screen, urbGearCol, urbGearKnob, urbSteerCol, urbCoGrab);

      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.52, 1.46, 1.28);
      wheelPivot.rotation.x = 0.52;
      var urbHub = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.042, 16), glossBlackMat);
      urbHub.rotation.x = Math.PI / 2;
      var urbEmblem = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 8, 18), chromeMat);
      urbEmblem.position.z = -0.024;
      var urbSpL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.022), chromeMat);
      urbSpL.position.set(-0.11, -0.01, 0.006);
      urbSpL.rotation.z = 0.14;
      var urbSpR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.022), chromeMat);
      urbSpR.position.set(0.11, -0.01, 0.006);
      urbSpR.rotation.z = -0.14;
      var urbSpB = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.14, 0.022), chromeMat);
      urbSpB.position.set(0, -0.11, 0.006);
      wheelPivot.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.024, 12, 32), trimMat),
        urbHub, urbEmblem, urbSpL, urbSpR, urbSpB
      );
      root.add(wheelPivot);

      [0.98, 0.08, -0.82, -1.70].forEach(function (rz, rIdx) {
        [-0.54, 0.54].forEach(function (sx) {
          var sCush = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.50), seatMat);
          sCush.position.set(sx, 0.88, rz);
          var sBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.12), seatMat);
          sBack.position.set(sx, 1.24, rz - 0.22);
          sBack.rotation.x = -0.12;
          var sHead = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.10), glossBlackMat);
          sHead.position.set(sx, 1.62, rz - 0.26);
          root.add(sCush, sBack, sHead);
          if (rIdx === 0) {
            var sArmL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.34), glossBlackMat);
            sArmL.position.set(sx - 0.29, 1.08, rz);
            var sArmR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.34), glossBlackMat);
            sArmR.position.set(sx + 0.29, 1.08, rz);
            root.add(sArmL, sArmR);
          }
        });
      });

      // 4 Sculpted LatheGeometry Alloy Commercial Wheels
      var wheels = [];
      var frontSteers = [];
      [
        { x: -0.96, z: 1.60, front: true },
        { x: 0.96, z: 1.60, front: true },
        { x: -0.96, z: -1.56, front: false },
        { x: 0.96, z: -1.56, front: false }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.40, wp.z);
        var wMesh = buildFleetWheel(0.40, 0.25, 0xe2e8f0, 0x1e293b, false);
        pivot.add(wMesh);
        root.add(pivot);
        wheels.push(wMesh);
        if (wp.front) frontSteers.push(pivot);
      });

      root.userData = {
        wheels: wheels,
        frontSteers: frontSteers,
        wheelRadius: 0.40,
        carDoors: createSimpleDoorAndWiperCtrl(wiperPivots, []),
        steeringWheel: wheelPivot,
        realGltfVehicle: true,
        tnFleetApplied: true,
        vehicleDisplayName: "Urbania Traveller",
        vehicleSpecs: {
          key: "traveller",
          name: "Traveller",
          maxFwd: 50,
          maxRev: -15,
          accel: 29,
          brake: 60,
          turnRate: 1.85,
          camRadius: 10.0,
          camHeight: 1.92,
          eyeX: -0.52,
          eyeY: 1.78,
          eyeZ: 1.06,
          halfW: 1.06,
          halfL: 2.86,
          hornFreqs: [310, 390],
          driverSeat: { x: -0.52, y: 0.36, z: 0.86, scale: 0.76, spineLean: 0.02, hipFlex: 1.48, hipSplay: 0.08, kneeBend: -1.42, armPitch: -0.36, armRaise: 1.36, foreBend: 0.22 }
        }
      };
      return root;
    }

    // 3. MINI TRUCK — Modern Tata Intra V50 / Ace Gold Aerodynamic Pickup Truck
    function buildKolliMiniTruck() {
      var root = new THREE.Group();
      root.name = "SheruTataAceMiniTruck";

      var bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f5f7, roughness: 0.18, metalness: 0.20, clearcoat: 0.92, clearcoatRoughness: 0.10 });
      var accentBlueMat = new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.24, metalness: 0.36, clearcoat: 0.85 });
      var chassisMat = new THREE.MeshStandardMaterial({ color: 0x171c24, roughness: 0.65, metalness: 0.38 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x131720, roughness: 0.54, metalness: 0.26 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.12, metalness: 0.94 });
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0x99c6de, transparent: true, opacity: 0.30, roughness: 0.04, metalness: 0.12, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var seatMat = new THREE.MeshStandardMaterial({ color: 0x242b38, roughness: 0.76 });
      var cargoWoodMat = new THREE.MeshStandardMaterial({ color: 0xc2935b, roughness: 0.82 });
      var tarpBlueMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.68 });
      var headGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      var tailGlowMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      var amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

      // Heavy Galvanized Steel Ladder Frame + Cylindrical Fuel Tank + Rear Axle
      [-0.44, 0.44].forEach(function (cx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.15, 3.74), chassisMat);
        rail.position.set(cx, 0.42, -0.02);
        root.add(rail);
      });
      var fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 14), chromeMat);
      fuelTank.rotation.x = Math.PI / 2;
      fuelTank.position.set(0.58, 0.42, -0.14);
      var rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.44, 12), chassisMat);
      rearAxle.rotation.z = Math.PI / 2;
      rearAxle.position.set(0, 0.33, -1.18);
      root.add(fuelTank, rearAxle);

      // Sculpted Beveled Aerodynamic Forward-Control Cab (ExtrudeGeometry!)
      var cabLowerProfile = [
        [0.54, 0.48],
        [1.82, 0.48],
        [1.96, 0.64],
        [1.92, 1.06],
        [1.76, 1.24],
        [0.54, 1.24]
      ];
      root.add(extrudeSideProfile(cabLowerProfile, 1.60, 0.075, bodyMat));

      var cabBackProfile = [
        [0.54, 1.20],
        [0.74, 1.20],
        [0.74, 1.88],
        [1.46, 1.92],
        [1.64, 1.82],
        [1.56, 1.96],
        [0.64, 1.96],
        [0.54, 1.84]
      ];
      root.add(extrudeSideProfile(cabBackProfile, 1.56, 0.065, bodyMat));

      // Modern Aero Roof Wind Deflector Spoiler on Cab
      var cabSpoiler = extrudeSideProfile([[0.58, 1.94], [1.42, 1.94], [0.70, 2.22], [0.56, 2.18]], 1.44, 0.05, accentBlueMat);
      root.add(cabSpoiler);

      // High-Res Modern Tata Intra / Ace Gold Front Fascia + LED Headlamps + Sculpted Bumper
      var miniFasciaTex = makeModernFrontFasciaTex({
        topHex: "#f1f5f9",
        midHex: "#e2e8f0",
        botHex: "#0f172a",
        brandText: "INTRA V50 PRO",
        emblemChar: "T",
        emblemAccent: "#38bdf8",
        slats: 3,
        slatColor: "#cbd5e1",
        skidHex: "#64748b"
      });
      var fasciaMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 0.68),
        new THREE.MeshStandardMaterial({ map: miniFasciaTex, roughness: 0.24, metalness: 0.32 })
      );
      fasciaMesh.position.set(0, 0.86, 1.945);
      root.add(fasciaMesh);

      var fBump = extrudeSideProfile([[1.76, 0.36], [2.02, 0.38], [2.04, 0.58], [1.80, 0.62]], 1.62, 0.055, trimMat);
      root.add(fBump);
      [-0.56, 0.56].forEach(function (lx) {
        var drl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.05), headGlowMat);
        drl.position.set(lx, 1.06, 1.92);
        root.add(drl);
      });

      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 28 C 2048", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.12), plateMat);
      fPlate.position.set(0, 0.48, 2.048);
      root.add(fPlate);

      // Sloped Panoramic Windshield + A-Pillars + Side Windows + Modern Aero Mirrors
      var ws = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.72, 0.04), glassMat);
      ws.position.set(0, 1.56, 1.72);
      ws.rotation.x = -0.32;
      root.add(ws);
      [-1, 1].forEach(function (side) {
        var aPil = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.76, 0.10), trimMat);
        aPil.position.set(side * 0.74, 1.56, 1.68);
        aPil.rotation.x = -0.32;
        var sWin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.58, 0.90), glassMat);
        sWin.position.set(side * 0.77, 1.56, 1.18);
        var sideAccent = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 1.24), accentBlueMat);
        sideAccent.position.set(side * 0.805, 1.04, 1.20);
        var arch = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.048, 8, 18, Math.PI), trimMat);
        arch.rotation.y = Math.PI / 2;
        arch.position.set(side * 0.79, 0.34, 1.18);
        var mirArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8), trimMat);
        mirArm.rotation.z = Math.PI / 2;
        mirArm.position.set(side * 0.85, 1.46, 1.66);
        var mir = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.24, 0.12), trimMat);
        mir.position.set(side * 0.95, 1.48, 1.66);
        root.add(aPil, sWin, sideAccent, arch, mirArm, mir);
      });
      var wiperPivots = [];
      [-0.32, 0.28].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 1.26, 1.84);
        wp.rotation.x = -0.32;
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.44, 0.02), trimMat);
        blade.position.set(0, 0.22, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // Modern Corrugated Metallic Cargo Deck + Tubular Cab-Guard Headache Rack + Strapped Cargo Pallets
      var bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 2.38), trimMat);
      bedFloor.position.set(0, 0.72, -0.74);
      root.add(bedFloor);

      var miniSideTex = makeModernSideLiveryTex({
        topHex: "#f1f5f9",
        midHex: "#e2e8f0",
        botHex: "#cbd5e1",
        stripe1: "#1d4ed8",
        stripe2: "#f59e0b",
        textHex: "#0f172a",
        subHex: "#1e3a8a",
        title: "EXPRESS CARGO",
        subtitle: "HEAVY DUTY • TN 28"
      });
      var sideWallMat = new THREE.MeshStandardMaterial({ map: miniSideTex, roughness: 0.32, metalness: 0.24 });
      [-1, 1].forEach(function (side) {
        var dropWall = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.44, 2.36), sideWallMat);
        dropWall.position.set(side * 0.78, 0.98, -0.74);
        root.add(dropWall);
        // Sleek chrome upper tubular cargo guard rail + vertical stakes
        var topPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.36, 10), chromeMat);
        topPipe.rotation.x = Math.PI / 2;
        topPipe.position.set(side * 0.78, 1.38, -0.74);
        root.add(topPipe);
        for (var pz = -1.86; pz <= 0.38; pz += 0.44) {
          var post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8), bodyMat);
          post.position.set(side * 0.78, 1.12, pz);
          root.add(post);
        }
        // Rear mudguard & splash flap
        var mud = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.30, 0.04), trimMat);
        mud.position.set(side * 0.74, 0.36, -1.66);
        root.add(mud);
      });

      // Front Tubular Cab-Guard Rack + Rear Tailgate with Modern Reflective Chevron Artwork
      var headBoard = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.76, 0.06), bodyMat);
      headBoard.position.set(0, 1.14, 0.44);
      var guardBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 0.05), chromeMat);
      guardBar.position.set(0, 1.84, 0.44);
      [-0.72, 0.72].forEach(function (gx) {
        var gPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 8), chromeMat);
        gPost.position.set(gx, 1.50, 0.44);
        root.add(gPost);
      });
      var tailGate = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.46, 0.07), bodyMat);
      tailGate.position.set(0, 0.98, -1.91);
      var miniRearTex = makeModernRearBoardTex({
        bgTop: "#1e3a8a",
        bgBot: "#0f172a",
        title: "SOUND HORN",
        subtitle: "EXPRESS DELIVERY • TN 28",
        plate: "TN 28 C 2048"
      });
      var rearSign = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.40), new THREE.MeshStandardMaterial({ map: miniRearTex, roughness: 0.36 }));
      rearSign.position.set(0, 0.98, -1.955);
      rearSign.rotation.y = Math.PI;
      root.add(headBoard, guardBar, tailGate, rearSign);

      // Real 3D Loaded Delivery Goods in Mini Truck Bed:
      // 20L Translucent Aqua Water Cans + Red LPG Cylinders + Wooden Produce Crates + Taped Cartons + Yellow Cargo Ropes!
      var cargoGrp = new THREE.Group();
      var waterCanMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.05, transparent: true, opacity: 0.78, clearcoat: 1.0 });
      var lpgRedMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.35, clearcoat: 0.7 });
      var cartonMat = new THREE.MeshStandardMaterial({ color: 0xb58958, roughness: 0.86 });
      var tapeMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 });
      var ropeYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.75 });
      var vegCrateGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
      var vegOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72 });

      // Row 1 (front against headboard): 4 Red Commercial Gas Cylinders strapped upright
      for (var lc = 0; lc < 4; lc++) {
        var lxC = -0.51 + lc * 0.34;
        var cylBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 12), lpgRedMat);
        cylBody.position.set(lxC, 1.06, 0.16);
        var cylDome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), lpgRedMat);
        cylDome.position.set(lxC, 1.34, 0.16);
        var cylCollar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.016, 6, 12), lpgRedMat);
        cylCollar.rotation.x = Math.PI / 2;
        cylCollar.position.set(lxC, 1.48, 0.16);
        cargoGrp.add(cylBody, cylDome, cylCollar);
      }
      // Row 2 (mid-left): 6 Glossy Blue 20L Drinking Water Cans (2x3 cluster)
      for (var wx = 0; wx < 2; wx++) {
        for (var wz = 0; wz < 3; wz++) {
          var canX = -0.48 + wx * 0.32;
          var canZ = -0.32 - wz * 0.34;
          var canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.44, 12), waterCanMat);
          canBody.position.set(canX, 1.00, canZ);
          var canNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.12, 0.10, 10), waterCanMat);
          canNeck.position.set(canX, 1.27, canZ);
          var canCap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.036, 10), bodyMat);
          canCap.position.set(canX, 1.33, canZ);
          cargoGrp.add(canBody, canNeck, canCap);
        }
      }
      // Row 2 (mid-right): Stacked Taped Shipping Cartons + Wooden Slat Crate
      [
        { x: 0.34, y: 1.00, z: -0.45, w: 0.62, h: 0.44, d: 0.56, mat: cartonMat },
        { x: 0.34, y: 1.38, z: -0.45, w: 0.56, h: 0.32, d: 0.50, mat: cartonMat },
        { x: 0.32, y: 1.02, z: -1.16, w: 0.66, h: 0.48, d: 0.68, mat: cargoWoodMat }
      ].forEach(function (bx) {
        var box = new THREE.Mesh(new THREE.BoxGeometry(bx.w, bx.h, bx.d), bx.mat);
        box.position.set(bx.x, bx.y, bx.z);
        cargoGrp.add(box);
        if (bx.mat === cartonMat) {
          var tp = new THREE.Mesh(new THREE.BoxGeometry(bx.w + 0.008, 0.045, 0.08), tapeMat);
          tp.position.set(bx.x, bx.y + bx.h * 0.5 - 0.01, bx.z);
          cargoGrp.add(tp);
        }
      });
      // Rear section: Stacked Market Produce Crates brimming with oranges/tomatoes
      [-0.36, 0.30].forEach(function (vx) {
        var vc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.46), vegCrateGreenMat);
        vc.position.set(vx, 0.95, -1.58);
        var mound = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), vegOrangeMat);
        mound.scale.set(1.1, 0.45, 0.85);
        mound.position.set(vx, 1.14, -1.58);
        cargoGrp.add(vc, mound);
      });
      // Taut Criss-Cross Yellow Nylon Tie-Down Ropes securing cargo across chrome rails!
      [-0.20, -0.82, -1.44].forEach(function (rz) {
        var strap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.62, 6), ropeYellowMat);
        strap.rotation.z = Math.PI / 2;
        strap.position.set(0, 1.44, rz);
        cargoGrp.add(strap);
      });
      // Under-bed mounted Spare Tire + Chrome Exhaust Muffler Tip
      var miniSpare = buildFleetWheel(0.30, 0.18, 0xdbe2ea, 0x1e293b, false);
      miniSpare.rotation.z = Math.PI / 2;
      miniSpare.position.set(0, 0.44, -1.48);
      cargoGrp.add(miniSpare);
      root.add(cargoGrp);

      // Rear Steel Bumper + Modern LED Tail-Lamp Pods
      var rBump = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.16, 0.14), trimMat);
      rBump.position.set(0, 0.56, -1.94);
      root.add(rBump);
      [-0.58, 0.58].forEach(function (tx) {
        var pod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.07), trimMat);
        pod.position.set(tx, 0.58, -1.99);
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), tailGlowMat);
        tl.position.set(tx + (tx < 0 ? 0.04 : -0.04), 0.58, -1.995);
        var ind = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), amberGlowMat);
        ind.position.set(tx + (tx < 0 ? -0.10 : 0.10), 0.58, -1.995);
        root.add(pod, tl, ind);
      });

      // Cab Interior + Contoured Dash + Illuminated Cluster + Gear Lever + Turning 3D Steering Wheel
      var dash = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.36, 0.38), trimMat);
      dash.position.set(0, 1.14, 1.54);
      var miniGauge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.03), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      miniGauge.position.set(-0.38, 1.32, 1.40);
      var miniCol = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.32, 8), trimMat);
      miniCol.position.set(-0.38, 1.22, 1.42);
      miniCol.rotation.x = 0.58;
      var miniGear = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.32, 8), chromeMat);
      miniGear.position.set(-0.04, 1.02, 1.30);
      miniGear.rotation.x = -0.18;
      var miniKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), trimMat);
      miniKnob.position.set(-0.04, 1.18, 1.27);
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.38, 1.32, 1.32);
      wheelPivot.rotation.x = 0.58;
      wheelPivot.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 10, 22), trimMat),
        new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.036, 12), trimMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.026), chromeMat)
      );
      [-0.38, 0.38].forEach(function (sx) {
        var sc = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.44), seatMat);
        sc.position.set(sx, 0.84, 1.00);
        var sb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.10), seatMat);
        sb.position.set(sx, 1.15, 0.78);
        var hr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), trimMat);
        hr.position.set(sx, 1.48, 0.76);
        root.add(sc, sb, hr);
      });
      root.add(dash, miniGauge, miniCol, miniGear, miniKnob, wheelPivot);

      // 4 Sculpted LatheGeometry Commercial Wheels
      var wheels = [];
      var frontSteers = [];
      [
        { x: -0.74, z: 1.18, front: true },
        { x: 0.74, z: 1.18, front: true },
        { x: -0.74, z: -1.18, front: false },
        { x: 0.74, z: -1.18, front: false }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.33, wp.z);
        var wMesh = buildFleetWheel(0.33, 0.20, 0xdbe2ea, 0x1e293b, false);
        pivot.add(wMesh);
        root.add(pivot);
        wheels.push(wMesh);
        if (wp.front) frontSteers.push(pivot);
      });

      root.userData = {
        wheels: wheels,
        frontSteers: frontSteers,
        wheelRadius: 0.33,
        carDoors: createSimpleDoorAndWiperCtrl(wiperPivots, []),
        steeringWheel: wheelPivot,
        realGltfVehicle: true,
        tnFleetApplied: true,
        vehicleDisplayName: "Intra V50 Mini Truck",
        vehicleSpecs: {
          key: "minitruck",
          name: "Mini Truck",
          maxFwd: 46,
          maxRev: -14,
          accel: 28,
          brake: 62,
          turnRate: 2.15,
          camRadius: 8.0,
          camHeight: 1.52,
          eyeX: -0.38,
          eyeY: 1.54,
          eyeZ: 1.10,
          halfW: 0.84,
          halfL: 2.02,
          hornFreqs: [410, 515],
          driverSeat: { x: -0.38, y: 0.18, z: 0.94, scale: 0.72, spineLean: 0.02, hipFlex: 1.48, hipSplay: 0.08, kneeBend: -1.42, armPitch: -0.36, armRaise: 1.36, foreBend: 0.22 }
        }
      };
      return root;
    }

    // 4. EICHER — Modern Eicher Pro 2059XP Aerodynamic Commercial Cargo Truck
    function buildKolliEicher() {
      var root = new THREE.Group();
      root.name = "SheruEicherTruck";

      var copperOrangeMat = new THREE.MeshPhysicalMaterial({ color: 0xd94e1f, roughness: 0.20, metalness: 0.34, clearcoat: 0.94, clearcoatRoughness: 0.09 });
      var pearlWhiteMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.16, clearcoat: 0.85 });
      var chassisMat = new THREE.MeshStandardMaterial({ color: 0x181d26, roughness: 0.66, metalness: 0.36 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x131720, roughness: 0.50, metalness: 0.24 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.10, metalness: 0.95 });
      var aluMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.84 });
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0x8ec5de, transparent: true, opacity: 0.30, roughness: 0.04, metalness: 0.14, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var tarpMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.68 });
      var crateMat = new THREE.MeshStandardMaterial({ color: 0xd6c7a8, roughness: 0.80 });
      var headGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      var amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var tailGlowMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

      // Heavy Steel Ladder Chassis + Brushed-Aluminum Diesel Tank + Air Brake Cylinders + Side Underrun Guards
      [-0.56, 0.56].forEach(function (cx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 6.00), chassisMat);
        rail.position.set(cx, 0.56, -0.04);
        root.add(rail);
      });
      var fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.18, 16), aluMat);
      fuelTank.rotation.x = Math.PI / 2;
      fuelTank.position.set(0.84, 0.56, -0.02);
      var airTank = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.82, 12), chassisMat);
      airTank.rotation.x = Math.PI / 2;
      airTank.position.set(-0.82, 0.54, 0.06);
      [-1, 1].forEach(function (side) {
        var sideGuard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 2.15), aluMat);
        sideGuard.position.set(side * 1.02, 0.44, -0.08);
        root.add(sideGuard);
      });
      root.add(fuelTank, airTank);

      // Sculpted Beveled Modern Eicher Pro Aerodynamic Cab (ExtrudeGeometry!)
      var cabLowerProfile = [
        [1.18, 0.76],
        [2.94, 0.76],
        [3.08, 0.94],
        [3.04, 1.56],
        [2.92, 1.72],
        [1.18, 1.72]
      ];
      root.add(extrudeSideProfile(cabLowerProfile, 2.16, 0.09, copperOrangeMat));

      var cabUpperBack = extrudeSideProfile([
        [1.18, 1.66],
        [1.56, 1.66],
        [1.56, 2.52],
        [2.68, 2.56],
        [2.88, 2.48],
        [2.76, 2.66],
        [1.26, 2.66],
        [1.18, 2.52]
      ], 2.12, 0.08, copperOrangeMat);
      root.add(cabUpperBack);

      // Sleek Sculpted Aerodynamic Roof Wind Deflector Fairing (Modern Eicher Pro!)
      var aeroFairing = extrudeSideProfile([
        [1.22, 2.64],
        [2.66, 2.64],
        [2.26, 2.94],
        [1.36, 3.16],
        [1.20, 3.10]
      ], 1.98, 0.08, pearlWhiteMat);
      root.add(aeroFairing);

      // Glossy Sun Visor + 5 Amber LED Roof Clearance Marker Lights
      var visor = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 0.28), trimMat);
      visor.position.set(0, 2.54, 2.98);
      visor.rotation.x = 0.26;
      root.add(visor);
      [-0.76, -0.38, 0, 0.38, 0.76].forEach(function (mx) {
        var led = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.05), amberGlowMat);
        led.position.set(mx, 2.60, 3.06);
        root.add(led);
      });

      // High-Res Modern Eicher Pro V-Grille + Swept LED DRL Projector Headlamps
      var eicherFasciaTex = makeModernFrontFasciaTex({
        topHex: "#d94e1f",
        midHex: "#b83d14",
        botHex: "#0f172a",
        brandText: "EICHER PRO 2059XP",
        emblemChar: "E",
        emblemAccent: "#facc15",
        slats: 5,
        slatColor: "#e2e8f0",
        skidHex: "#cbd5e1"
      });
      var fasciaPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(2.02, 0.88),
        new THREE.MeshStandardMaterial({ map: eicherFasciaTex, roughness: 0.22, metalness: 0.38 })
      );
      fasciaPanel.position.set(0, 1.24, 3.075);
      root.add(fasciaPanel);

      // Sculpted Modern Two-Tone Steel Front Bumper + LED DRL Strips + Fog Lamps + HSRP Plate
      var fBump = extrudeSideProfile([[2.86, 0.56], [3.18, 0.58], [3.20, 0.88], [2.90, 0.92]], 2.20, 0.065, pearlWhiteMat);
      root.add(fBump);
      [-0.78, 0.78].forEach(function (hx) {
        var hlBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.05), headGlowMat);
        hlBar.position.set(hx, 0.80, 3.20);
        root.add(hlBar);
      });
      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 30 E 8821", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.15), plateMat);
      fPlate.position.set(0, 0.72, 3.215);
      root.add(fPlate);

      // Panoramic Raked Windshield + Gloss-Black Pillars + Dual-Arm Chrome Mirrors + Wipers
      var ws = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.88, 0.045), glassMat);
      ws.position.set(0, 2.12, 2.94);
      ws.rotation.x = -0.18;
      root.add(ws);
      [-1, 1].forEach(function (side) {
        var aP = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.13), trimMat);
        aP.position.set(side * 1.02, 2.12, 2.88);
        aP.rotation.x = -0.18;
        var sW = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 1.26), glassMat);
        sW.position.set(side * 1.06, 2.12, 2.16);
        // Sculpted modern cab side accent stripe + entry step recess
        var cabDecal = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, 1.66), pearlWhiteMat);
        cabDecal.position.set(side * 1.09, 1.48, 2.12);
        var step = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.44), aluMat);
        step.position.set(side * 1.06, 0.66, 2.18);
        // Tubular chrome commercial mirror frame + dual mirror pods
        var mArmTop = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.30, 8), chromeMat);
        mArmTop.rotation.z = Math.PI / 2;
        mArmTop.position.set(side * 1.18, 2.30, 2.82);
        var mArmBot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), chromeMat);
        mArmBot.rotation.z = Math.PI / 2;
        mArmBot.position.set(side * 1.17, 1.88, 2.82);
        var mirMain = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.40, 0.16), trimMat);
        mirMain.position.set(side * 1.32, 2.12, 2.82);
        var mirWide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.14), trimMat);
        mirWide.position.set(side * 1.32, 1.82, 2.82);
        root.add(aP, sW, cabDecal, step, mArmTop, mArmBot, mirMain, mirWide);
      });
      var wiperPivots = [];
      [-0.46, 0.46].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 1.72, 3.00);
        wp.rotation.x = -0.18;
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.022), trimMat);
        blade.position.set(0, 0.28, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // Modern Corrugated Steel High-Deck Cargo Body with Graphics, Stakes & Arched Cargo Load
      var bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.15, 4.24), trimMat);
      bedFloor.position.set(0, 0.96, -1.04);
      root.add(bedFloor);

      var eicherSideTex = makeModernSideLiveryTex({
        topHex: "#b83d14",
        midHex: "#d94e1f",
        botHex: "#7c2d12",
        stripe1: "#facc15",
        stripe2: "#f8fafc",
        textHex: "#ffffff",
        subHex: "#fef08a",
        title: "EICHER PRO CARGO",
        subtitle: "TAMIL NADU FAST LOGISTICS • TN 30"
      });
      var cargoWallMat = new THREE.MeshStandardMaterial({ map: eicherSideTex, roughness: 0.34, metalness: 0.28 });
      [-1, 1].forEach(function (side) {
        var wall = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.12, 4.20), cargoWallMat);
        wall.position.set(side * 1.07, 1.56, -1.04);
        root.add(wall);
        // Sculpted steel vertical side ribs
        for (var rz = -3.04; rz <= 0.98; rz += 0.67) {
          var rib = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.16, 0.075), copperOrangeMat);
          rib.position.set(side * 1.08, 1.56, rz);
          root.add(rib);
        }
        // Heavy rear mudguard arch + splash flap
        var mud = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.40, 0.05), trimMat);
        mud.position.set(side * 0.94, 0.44, -2.26);
        root.add(mud);
      });

      // Front Bulkhead + Rear Tailgate with Modern Reflective ECE Chevrons & Typography
      var frontBulk = new THREE.Mesh(new THREE.BoxGeometry(2.20, 1.52, 0.10), copperOrangeMat);
      frontBulk.position.set(0, 1.76, 1.02);
      var rearGate = new THREE.Mesh(new THREE.BoxGeometry(2.20, 1.12, 0.10), copperOrangeMat);
      rearGate.position.set(0, 1.56, -3.12);
      var eicherRearTex = makeModernRearBoardTex({
        bgTop: "#9a3412",
        bgBot: "#431407",
        title: "EICHER PRO • HORN OK",
        subtitle: "TAMIL NADU CARGO EXPRESS",
        plate: "TN 30 E 8821"
      });
      var rearSign = new THREE.Mesh(new THREE.PlaneGeometry(2.06, 0.96), new THREE.MeshStandardMaterial({ map: eicherRearTex, roughness: 0.34 }));
      rearSign.position.set(0, 1.56, -3.18);
      rearSign.rotation.y = Math.PI;
      root.add(frontBulk, rearGate, rearSign);

      // Open Tubular Steel Canopy Frame + Rolled-Up Side Tarp + REAL 3D LOADED COMMERCIAL GOODS!
      var eCargoGrp = new THREE.Group();
      var burlapMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa0, roughness: 0.92 });
      var cartonMatE = new THREE.MeshStandardMaterial({ color: 0xb98b58, roughness: 0.86 });
      var woodSlatMatE = new THREE.MeshStandardMaterial({ color: 0xa4713c, roughness: 0.80 });
      var drumBlueMatE = new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.32, metalness: 0.45, clearcoat: 0.65 });
      var redCrateMatE = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.62 });
      var ropeMatE = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.75 });

      // Tubular galvanized steel canopy hoops + longitudinal rails + rolled-up teal tarp bundle along front!
      [-2.96, -1.96, -0.96, 0.04, 0.92].forEach(function (hz) {
        [-1.04, 1.04].forEach(function (hx) {
          var post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.92, 8), aluMat);
          post.position.set(hx, 2.52, hz);
          eCargoGrp.add(post);
        });
        var bow = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.10, 8), aluMat);
        bow.rotation.z = Math.PI / 2;
        bow.position.set(0, 2.98, hz);
        eCargoGrp.add(bow);
      });
      [-1.04, 1.04].forEach(function (rx) {
        var topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 3.96, 8), aluMat);
        topRail.rotation.x = Math.PI / 2;
        topRail.position.set(rx, 2.98, -1.02);
        var midRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.96, 8), copperOrangeMat);
        midRail.rotation.x = Math.PI / 2;
        midRail.position.set(rx, 2.48, -1.02);
        eCargoGrp.add(topRail, midRail);
      });
      // Rolled-up teal waterproof tarp resting neatly at top-front of cage
      var rolledTarpE = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.02, 12), tarpMat);
      rolledTarpE.rotation.z = Math.PI / 2;
      rolledTarpE.position.set(0, 2.92, 0.80);
      eCargoGrp.add(rolledTarpE);

      // Front Half: Stacked Plump 50kg Burlap Grain/Rice Sacks (3 tiers high!)
      for (var tier = 0; tier < 3; tier++) {
        for (var sx = -1; sx <= 1; sx++) {
          for (var sz = 0; sz < 2; sz++) {
            var sack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.72), burlapMat);
            sack.scale.set(0.96, 0.88, 0.94);
            sack.position.set(sx * 0.62, 1.24 + tier * 0.28, 0.42 - sz * 0.78);
            sack.rotation.y = ((tier + sx + sz) % 2 === 0 ? 0.04 : -0.04);
            eCargoGrp.add(sack);
          }
        }
      }
      // Mid Bed: Ribbed Industrial Blue Chemical Drums + Banded Wooden Export Crates
      [-0.64, -0.02].forEach(function (dx) {
        [-1.05, -1.68].forEach(function (dz) {
          var drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.92, 14), drumBlueMatE);
          drum.position.set(dx, 1.52, dz);
          var ringA = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.018, 6, 14), aluMat);
          ringA.rotation.x = Math.PI / 2;
          ringA.position.set(dx, 1.66, dz);
          var ringB = ringA.clone();
          ringB.position.y = 1.38;
          eCargoGrp.add(drum, ringA, ringB);
        });
      });
      var eWoodCrate1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 1.18), woodSlatMatE);
      eWoodCrate1.position.set(0.56, 1.45, -1.36);
      var eCartonTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.96), cartonMatE);
      eCartonTop.position.set(0.56, 2.10, -1.36);
      eCargoGrp.add(eWoodCrate1, eCartonTop);

      // Rear Bed: Stacked Red Market Produce Crates & Taped Shipping Boxes
      [-0.56, 0.0, 0.56].forEach(function (cx, cIdx) {
        var crateBot = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.56, 0.74), cIdx % 2 === 0 ? cartonMatE : redCrateMatE);
        crateBot.position.set(cx, 1.34, -2.52);
        var crateTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.68), cIdx % 2 === 0 ? redCrateMatE : cartonMatE);
        crateTop.position.set(cx, 1.84, -2.52);
        eCargoGrp.add(crateBot, crateTop);
      });
      // Taut Yellow Cargo Lashing Ropes criss-crossing across the real 3D goods!
      [-2.48, -1.36, -0.18].forEach(function (rz) {
        var rBar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.12, 6), ropeMatE);
        rBar.rotation.z = Math.PI / 2;
        rBar.position.set(0, 2.38, rz);
        eCargoGrp.add(rBar);
      });
      // Under-chassis mounted Spare Wheel + Chrome Exhaust Pipe
      var eSpare = buildFleetWheel(0.44, 0.22, 0xdbe2ea, 0x1e293b, false);
      eSpare.rotation.z = Math.PI / 2;
      eSpare.position.set(0, 0.52, -2.62);
      eCargoGrp.add(eSpare);
      root.add(eCargoGrp);

      // Rear Underrun Bumper + Modern Smoked LED Tail-Lamp Clusters
      var rBump = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.20, 0.18), trimMat);
      rBump.position.set(0, 0.62, -3.18);
      root.add(rBump);
      [-0.82, 0.82].forEach(function (tx) {
        var pod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), trimMat);
        pod.position.set(tx, 0.64, -3.25);
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.09), tailGlowMat);
        tl.position.set(tx + (tx < 0 ? 0.05 : -0.05), 0.64, -3.26);
        var ind = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.09), amberGlowMat);
        ind.position.set(tx + (tx < 0 ? -0.13 : 0.13), 0.64, -3.26);
        root.add(pod, tl, ind);
      });

      // Detailed 3D High-Cab Interior + Backlit Dash + Pilot & Co-Pilot Seats + Gear Lever + Turning Steering Wheel
      var dash = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.44, 0.46), trimMat);
      dash.position.set(0, 1.58, 2.68);
      var dashGauge = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.04), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      dashGauge.position.set(-0.56, 1.76, 2.52);
      var eSteerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.42, 10), trimMat);
      eSteerCol.position.set(-0.56, 1.66, 2.52);
      eSteerCol.rotation.x = 0.66;
      var eGear = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.48, 8), chromeMat);
      eGear.position.set(-0.18, 1.46, 2.26);
      var eKnob = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), trimMat);
      eKnob.position.set(-0.18, 1.70, 2.26);
      var eSeatMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3d, roughness: 0.78 });
      [-0.56, 0.56].forEach(function (sx) {
        var ec = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.14, 0.48), eSeatMat);
        ec.position.set(sx, 1.30, 1.98);
        var eb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.11), eSeatMat);
        eb.position.set(sx, 1.64, 1.76);
        var ehr = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.09), trimMat);
        ehr.position.set(sx, 2.02, 1.74);
        root.add(ec, eb, ehr);
      });
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.56, 1.80, 2.40);
      wheelPivot.rotation.x = 0.66;
      wheelPivot.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 10, 24), trimMat),
        new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.042, 14), trimMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.036, 0.03), chromeMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.22, 0.03), chromeMat)
      );
      root.add(dash, dashGauge, eSteerCol, eGear, eKnob, wheelPivot);

      // Heavy Sculpted LatheGeometry Commercial Wheels (Single Front + Dual Rear Drive)
      var wheels = [];
      var frontSteers = [];
      [
        { x: -1.04, z: 2.08, front: true, dual: false },
        { x: 1.04, z: 2.08, front: true, dual: false },
        { x: -0.94, z: -1.62, front: false, dual: true },
        { x: 0.94, z: -1.62, front: false, dual: true }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.47, wp.z);
        var wMesh = buildFleetWheel(0.47, 0.23, 0xdbe2ea, 0x1e293b, wp.dual);
        pivot.add(wMesh);
        root.add(pivot);
        wheels.push(wMesh);
        if (wp.front) frontSteers.push(pivot);
      });

      root.userData = {
        wheels: wheels,
        frontSteers: frontSteers,
        wheelRadius: 0.47,
        carDoors: createSimpleDoorAndWiperCtrl(wiperPivots, []),
        steeringWheel: wheelPivot,
        realGltfVehicle: true,
        tnFleetApplied: true,
        vehicleDisplayName: "Eicher Pro 2059XP",
        vehicleSpecs: {
          key: "eicher",
          name: "Eicher",
          maxFwd: 48,
          maxRev: -14,
          accel: 25,
          brake: 56,
          turnRate: 1.72,
          camRadius: 11.2,
          camHeight: 2.24,
          eyeX: -0.56,
          eyeY: 2.16,
          eyeZ: 2.10,
          halfW: 1.14,
          halfL: 3.22,
          hornFreqs: [260, 330, 415],
          driverSeat: { x: -0.56, y: 0.66, z: 1.98, scale: 0.78, spineLean: 0.03, hipFlex: 1.50, hipSplay: 0.08, kneeBend: -1.44, armPitch: -0.36, armRaise: 1.36, foreBend: 0.20 }
        }
      };
      return root;
    }

    // 5. LORRY — Modern 10-Wheeler Heavy Highway Sleeper Lorry (BharatBenz / Ashok Leyland Captain 2820)
    function buildKolliLorry() {
      var root = new THREE.Group();
      root.name = "SheruIndian10WheelerLorry";

      var saffronOrangeMat = new THREE.MeshPhysicalMaterial({ color: 0xd95418, roughness: 0.18, metalness: 0.34, clearcoat: 0.95, clearcoatRoughness: 0.08 });
      var emeraldMat = new THREE.MeshPhysicalMaterial({ color: 0x0f6b3e, roughness: 0.20, metalness: 0.32, clearcoat: 0.92 });
      var pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xf8f6f0, roughness: 0.22, metalness: 0.16, clearcoat: 0.85 });
      var goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.72 });
      var chassisMat = new THREE.MeshStandardMaterial({ color: 0x151922, roughness: 0.66, metalness: 0.38 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x11151e, roughness: 0.48, metalness: 0.26 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.08, metalness: 0.96 });
      var aluMat = new THREE.MeshStandardMaterial({ color: 0xd1d8e0, roughness: 0.22, metalness: 0.86 });
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0x8cc2dc, transparent: true, opacity: 0.30, roughness: 0.04, metalness: 0.14, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var tarpBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.64 });
      var headGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      var amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var tailGlowMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

      // Massive 10-Wheeler Heavy Steel Ladder Frame + Brushed Aluminum Fuel Tank + Air Reservoirs + Tool Box
      [-0.62, 0.62].forEach(function (cx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 7.64), chassisMat);
        rail.position.set(cx, 0.62, -0.04);
        root.add(rail);
      });
      var fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.48, 18), aluMat);
      fuelTank.rotation.x = Math.PI / 2;
      fuelTank.position.set(0.92, 0.64, 0.44);
      var toolBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.92), trimMat);
      toolBox.position.set(-0.92, 0.64, 0.56);
      [-1, 1].forEach(function (side) {
        var guard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 2.36), aluMat);
        guard.position.set(side * 1.12, 0.46, 0.36);
        root.add(guard);
      });
      root.add(fuelTank, toolBox);

      // Sculpted Beveled Modern Heavy-Duty Sleeper Cabin (Two-Tone Emerald Lower + Saffron Upper!)
      var cabLower = extrudeSideProfile([
        [1.76, 0.90],
        [3.66, 0.90],
        [3.82, 1.08],
        [3.78, 1.88],
        [3.66, 2.02],
        [1.76, 2.02]
      ], 2.38, 0.10, emeraldMat);
      root.add(cabLower);

      var cabUpperBack = extrudeSideProfile([
        [1.76, 1.94],
        [2.56, 1.94],
        [2.56, 2.94],
        [3.46, 2.98],
        [3.66, 2.86],
        [3.52, 3.12],
        [1.86, 3.12],
        [1.76, 2.96]
      ], 2.34, 0.09, saffronOrangeMat);
      root.add(cabUpperBack);

      // Aerodynamic Sculpted Roof Spoiler + Illuminated "ALL INDIA PERMIT • GOODS CARRIER" Crown Lightbox
      var roofSpoiler = extrudeSideProfile([
        [1.80, 3.08],
        [3.48, 3.08],
        [3.12, 3.54],
        [1.92, 3.64],
        [1.78, 3.52]
      ], 2.24, 0.08, saffronOrangeMat);
      root.add(roofSpoiler);
      var crownTex = makeCommercialSignTex("#fffbeb", "#d95418", "ALL INDIA PERMIT", "HEAVY GOODS CARRIER • TAMIL NADU", "#9a3412", "#0f6b3e");
      var crownFace = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 0.38), new THREE.MeshBasicMaterial({ map: crownTex }));
      crownFace.position.set(0, 3.34, 3.34);
      crownFace.rotation.x = -0.22;
      root.add(crownFace);

      // Twin Vertical Polished-Chrome Heavy Exhaust Stacks Behind Cab!
      [-1.08, 1.08].forEach(function (ex) {
        var stack = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 2.82, 14), chromeMat);
        stack.position.set(ex, 2.18, 1.66);
        var tip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.24, 14), chromeMat);
        tip.position.set(ex, 3.64, 1.60);
        tip.rotation.x = -0.35;
        root.add(stack, tip);
      });

      // Glossy Sun Visor + 5 Glowing Amber LED Clearance Lights + Twin Chrome Air Horns on Roof!
      var visor = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.16, 0.32), trimMat);
      visor.position.set(0, 2.98, 3.74);
      visor.rotation.x = 0.26;
      root.add(visor);
      [-0.86, -0.43, 0, 0.43, 0.86].forEach(function (mx) {
        var led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 0.05), amberGlowMat);
        led.position.set(mx, 3.04, 3.84);
        root.add(led);
      });
      [-0.78, 0.78].forEach(function (hx) {
        var hornPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.022, 0.56, 12), chromeMat);
        hornPipe.rotation.x = Math.PI / 2;
        hornPipe.position.set(hx, 3.18, 3.42);
        root.add(hornPipe);
      });

      // High-Res Modern Heavy-Duty Front Fascia (Multi-Tier Chrome Grille + Quad LED Projector Headlamps)
      var lorryFasciaTex = makeModernFrontFasciaTex({
        topHex: "#f8f6f0",
        midHex: "#e7e2d5",
        botHex: "#0f172a",
        brandText: "BHARAT HEAVY 2820",
        emblemChar: "L",
        emblemAccent: "#f59e0b",
        slats: 5,
        slatColor: "#f8fafc",
        skidHex: "#f59e0b"
      });
      var fasciaPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(2.22, 0.98),
        new THREE.MeshStandardMaterial({ map: lorryFasciaTex, roughness: 0.20, metalness: 0.40 })
      );
      fasciaPanel.position.set(0, 1.46, 3.81);
      root.add(fasciaPanel);

      // Heavy Sculpted Steel Bumper + Polished Chrome Bullbar + Quad LED DRL Bars + HSRP Plate
      var fBump = extrudeSideProfile([[3.58, 0.64], [3.94, 0.66], [3.96, 1.00], [3.62, 1.04]], 2.42, 0.07, pearlMat);
      var bullBarH1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.26, 12), chromeMat);
      bullBarH1.rotation.z = Math.PI / 2;
      bullBarH1.position.set(0, 1.06, 4.00);
      var bullBarH2 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.26, 12), chromeMat);
      bullBarH2.rotation.z = Math.PI / 2;
      bullBarH2.position.set(0, 0.72, 4.00);
      root.add(fBump, bullBarH1, bullBarH2);
      [-0.78, 0.78].forEach(function (bx) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.44, 10), chromeMat);
        post.position.set(bx, 0.90, 4.00);
        var drl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.042, 0.05), headGlowMat);
        drl.position.set(bx, 0.88, 3.96);
        root.add(post, drl);
      });
      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 34 L 9077", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.16), plateMat);
      fPlate.position.set(0, 0.82, 3.975);
      root.add(fPlate);

      // Wide Panoramic Raked Windshield + Gloss-Black A-Pillars + Dual-Arm Chrome Mirrors + Wipers
      var ws = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.94, 0.045), glassMat);
      ws.position.set(0, 2.48, 3.68);
      ws.rotation.x = -0.14;
      root.add(ws);
      [-1, 1].forEach(function (side) {
        var aP = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.98, 0.14), trimMat);
        aP.position.set(side * 1.12, 2.48, 3.64);
        aP.rotation.x = -0.14;
        var sWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.80, 1.04), glassMat);
        sWin.position.set(side * 1.16, 2.46, 3.08);
        var goldLine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 1.88), goldTrimMat);
        goldLine.position.set(side * 1.195, 1.92, 2.74);
        // Chrome entry ladder steps
        [0.64, 0.92].forEach(function (sy) {
          var step = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.50), aluMat);
          step.position.set(side * 1.15, sy, 2.66);
          root.add(step);
        });
        // Tall Chrome Commercial Twin-Mirror Frame
        var mArmTop = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), chromeMat);
        mArmTop.rotation.z = Math.PI / 2;
        mArmTop.position.set(side * 1.30, 2.72, 3.56);
        var mArmBot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), chromeMat);
        mArmBot.rotation.z = Math.PI / 2;
        mArmBot.position.set(side * 1.29, 2.18, 3.56);
        var mirMain = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.48, 0.18), trimMat);
        mirMain.position.set(side * 1.46, 2.50, 3.56);
        var mirSpot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.18, 0.15), trimMat);
        mirSpot.position.set(side * 1.46, 2.12, 3.56);
        root.add(aP, sWin, goldLine, mArmTop, mArmBot, mirMain, mirSpot);
      });
      var wiperPivots = [];
      [-0.50, 0.50].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 2.04, 3.74);
        wp.rotation.x = -0.14;
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.58, 0.026), trimMat);
        blade.position.set(0, 0.29, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // High-Walled Modern Multi-Axle Heavy Cargo Body + Procedural Highway Graphics + Arched Blue Tarp
      var cargoFloor = new THREE.Mesh(new THREE.BoxGeometry(2.40, 0.16, 5.48), trimMat);
      cargoFloor.position.set(0, 1.12, -1.09);
      root.add(cargoFloor);

      var lorrySideTex = makeModernSideLiveryTex({
        topHex: "#0f6b3e",
        midHex: "#d95418",
        botHex: "#7c2d12",
        stripe1: "#facc15",
        stripe2: "#f8fafc",
        textHex: "#ffffff",
        subHex: "#fef08a",
        title: "ALL INDIA HEAVY CARGO",
        subtitle: "10-WHEELER EXPRESS • TAMIL NADU PERMIT"
      });
      var lorrySideMat = new THREE.MeshStandardMaterial({ map: lorrySideTex, roughness: 0.32, metalness: 0.26 });
      [-1, 1].forEach(function (side) {
        var sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.48, 5.44), lorrySideMat);
        sideWall.position.set(side * 1.16, 1.92, -1.09);
        root.add(sideWall);
        // Sculpted heavy vertical structural steel stakes
        for (var rz = -3.76; rz <= 1.58; rz += 0.66) {
          var rib = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.52, 0.085), saffronOrangeMat);
          rib.position.set(side * 1.17, 1.92, rz);
          root.add(rib);
        }
        // Tandem rear mudguards & rubber splash flaps
        var mud = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.05), trimMat);
        mud.position.set(side * 0.96, 0.46, -3.50);
        root.add(mud);
      });

      // =========================================================================
      // REAL 3D HEAVY GOODS CARGO BED: OPEN WOODEN-SLAT CARRIER CAGE + REAL 3D
      // STACKED RICE/CEMENT SACKS, TIMBER CRATES, INDUSTRIAL DRUMS, STEEL PIPES,
      // ROLLED TARPAULIN & TAUT CRISSCROSS NYLON LASHING ROPES!
      // =========================================================================
      var goodsGrp = new THREE.Group();
      var teakWoodMat = new THREE.MeshStandardMaterial({ color: 0x92592c, roughness: 0.78, metalness: 0.06 });
      var burlapSackMat = new THREE.MeshStandardMaterial({ color: 0xdcc7a4, roughness: 0.92 });
      var cementSackMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 });
      var sackStripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.80 });
      var pineCrateMat = new THREE.MeshStandardMaterial({ color: 0xc2935b, roughness: 0.82 });
      var steelPipeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 });
      var drumBlueMat = new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.30, metalness: 0.42, clearcoat: 0.7 });
      var drumRedMat = new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.42, clearcoat: 0.7 });
      var ropeYellowMatL = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.74 });

      // Upper open-slat timber & steel side carrier rails (Y = 2.68..3.32) so stacked 3D goods are boldly visible!
      [-1, 1].forEach(function (side) {
        [2.82, 3.08, 3.30].forEach(function (ry) {
          var upperSlat = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 5.44), ry === 3.30 ? saffronOrangeMat : teakWoodMat);
          upperSlat.position.set(side * 1.16, ry, -1.09);
          goodsGrp.add(upperSlat);
        });
        for (var uz = -3.76; uz <= 1.58; uz += 0.66) {
          var extStake = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.075), saffronOrangeMat);
          extStake.position.set(side * 1.17, 2.98, uz);
          goodsGrp.add(extStake);
        }
        // Heavy curved tandem rear wheel-arch mudguards + chassis air brake cylinders
        [-1.56, -2.74].forEach(function (wz) {
          var rArch = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 8, 16, Math.PI), trimMat);
          rArch.rotation.y = Math.PI / 2;
          rArch.position.set(side * 1.12, 0.54, wz);
          goodsGrp.add(rArch);
        });
      });
      // Overhead tubular steel cross-bows spanning the cargo carrier + neatly folded blue tarpaulin rolled at front!
      [-3.50, -2.20, -0.90, 0.40, 1.48].forEach(function (bz) {
        var bow = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.34, 8), aluMat);
        bow.rotation.z = Math.PI / 2;
        bow.position.set(0, 3.36, bz);
        goodsGrp.add(bow);
      });
      var rolledBlueTarp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.24, 14), tarpBlueMat);
      rolledBlueTarp.rotation.z = Math.PI / 2;
      rolledBlueTarp.position.set(0, 3.32, 1.38);
      goodsGrp.add(rolledBlueTarp);

      // 1. FRONT BAY (z = 1.15 .. -0.55): Towering Stack of 50kg Rice & Cement Gunny Sacks (4 tiers, peeking above rails!)
      for (var stY = 0; stY < 5; stY++) {
        for (var sxL = -1; sxL <= 1; sxL++) {
          for (var szL = 0; szL < 2; szL++) {
            var isCement = (stY >= 3);
            var sMesh = new THREE.Mesh(
              new THREE.BoxGeometry(0.68, 0.34, 0.84),
              isCement ? cementSackMat : burlapSackMat
            );
            sMesh.scale.set(0.95, 0.86, 0.94);
            sMesh.position.set(sxL * 0.70, 1.40 + stY * 0.36, 0.86 - szL * 0.88);
            sMesh.rotation.y = ((stY + sxL + szL) % 2 === 0 ? 0.05 : -0.05);
            goodsGrp.add(sMesh);
            if (stY === 4) {
              var sBand = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.14), sackStripeMat);
              sBand.position.set(sxL * 0.70, 1.40 + stY * 0.36 + 0.12, 0.86 - szL * 0.88);
              goodsGrp.add(sBand);
            }
          }
        }
      }

      // 2. MIDDLE BAY (z = -0.75 .. -2.35): Heavy Banded Wooden Export Crates + Bundled Galvanized Steel Pipes!
      var crateBigL = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.38, 1.46), pineCrateMat);
      crateBigL.position.set(-0.52, 1.92, -1.48);
      var crateTopL = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.74, 1.32), pineCrateMat);
      crateTopL.position.set(-0.52, 2.96, -1.48);
      // Dark corner timber strapping around crates
      [1.26, 2.58, 3.30].forEach(function (cy) {
        var strap = new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.075, 1.49), teakWoodMat);
        strap.position.set(-0.52, cy, -1.48);
        goodsGrp.add(strap);
      });
      goodsGrp.add(crateBigL, crateTopL);

      // Bundled Galvanized Steel Pipes stacked on right-middle side (4x3 pyramid of real 3D pipes!)
      for (var pr = 0; pr < 3; pr++) {
        var cols = 4 - pr;
        for (var pc = 0; pc < cols; pc++) {
          var px = 0.24 + (pc + pr * 0.5) * 0.22;
          var py = 1.42 + pr * 0.20;
          var pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 2.90, 10), steelPipeMat);
          pipe.rotation.x = Math.PI / 2;
          pipe.position.set(px, py, -2.06);
          goodsGrp.add(pipe);
        }
      }
      // Wooden timber planks stacked above pipes
      for (var tp = 0; tp < 4; tp++) {
        var plank = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 1.65), teakWoodMat);
        plank.position.set(0.56, 2.18 + tp * 0.19, -1.56);
        goodsGrp.add(plank);
      }

      // 3. REAR BAY (z = -2.45 .. -3.65): Ribbed 200L Blue & Red Industrial Cargo Drums (double-stacked!)
      [-0.64, 0.0, 0.64].forEach(function (dx, dIdx) {
        [-2.74, -3.38].forEach(function (dz, dzIdx) {
          var dMat = (dIdx + dzIdx) % 2 === 0 ? drumBlueMat : drumRedMat;
          var dBot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.96, 14), dMat);
          dBot.position.set(dx, 1.68, dz);
          var dTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.96, 14), (dIdx + dzIdx) % 2 === 0 ? drumRedMat : drumBlueMat);
          dTop.position.set(dx, 2.66, dz);
          var hoop = new THREE.Mesh(new THREE.TorusGeometry(0.286, 0.018, 6, 14), aluMat);
          hoop.rotation.x = Math.PI / 2;
          hoop.position.set(dx, 2.86, dz);
          goodsGrp.add(dBot, dTop, hoop);
        });
      });

      // 4. Taut Criss-Crossed Yellow Nylon Lashing Ropes tying down the heavy goods across BOTH sides!
      [-3.30, -2.30, -1.30, -0.30, 0.70].forEach(function (rz) {
        var topRope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.40, 6), ropeYellowMatL);
        topRope.rotation.z = Math.PI / 2;
        topRope.position.set(0, 3.44, rz);
        goodsGrp.add(topRope);
        [-1, 1].forEach(function (sd) {
          var sideRope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.08, 6), ropeYellowMatL);
          sideRope.position.set(sd * 1.22, 2.38, rz);
          sideRope.rotation.x = 0.26 * sd;
          goodsGrp.add(sideRope);
        });
      });

      // 5. Under-chassis Spare Tire Carrier + Twin Red Air Brake Tanks + Rear Differential Housing!
      var lorrySpare = buildFleetWheel(0.48, 0.24, 0xe87924, 0x9a3412, false);
      lorrySpare.rotation.z = Math.PI / 2;
      lorrySpare.position.set(0, 0.56, -0.38);
      var airTankL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.96, 12), drumRedMat);
      airTankL.rotation.x = Math.PI / 2;
      airTankL.position.set(-0.88, 0.62, -0.56);
      var diffHub1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), chassisMat);
      diffHub1.position.set(0, 0.51, -1.56);
      var diffHub2 = diffHub1.clone();
      diffHub2.position.z = -2.74;
      goodsGrp.add(lorrySpare, airTankL, diffHub1, diffHub2);
      root.add(goodsGrp);

      var frontBulk = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.18, 0.12), saffronOrangeMat);
      frontBulk.position.set(0, 2.24, 1.62);
      var rearGate = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.48, 0.12), emeraldMat);
      rearGate.position.set(0, 1.92, -3.80);
      var lorryRearTex = makeModernRearBoardTex({
        bgTop: "#0f6b3e",
        bgBot: "#052e16",
        title: "HORN OK PLEASE",
        subtitle: "ALL INDIA PERMIT • KEEP DISTANCE",
        plate: "TN 34 L 9077"
      });
      var rearArt = new THREE.Mesh(new THREE.PlaneGeometry(2.20, 1.24), new THREE.MeshStandardMaterial({ map: lorryRearTex, roughness: 0.34 }));
      rearArt.position.set(0, 1.92, -3.875);
      rearArt.rotation.y = Math.PI;
      root.add(frontBulk, rearGate, rearArt);

      // Rear Heavy Underrun Bumper + Modern LED Tail-Lamp Pods
      var rBump = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.24, 0.20), trimMat);
      rBump.position.set(0, 0.72, -3.84);
      root.add(rBump);
      [-0.90, 0.90].forEach(function (tx) {
        var pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.08), trimMat);
        pod.position.set(tx, 0.74, -3.93);
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.09), tailGlowMat);
        tl.position.set(tx + (tx < 0 ? 0.06 : -0.06), 0.74, -3.94);
        var ind = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.09), amberGlowMat);
        ind.position.set(tx + (tx < 0 ? -0.14 : 0.14), 0.74, -3.94);
        root.add(pod, tl, ind);
      });

      // Detailed 3D Sleeper Cab Interior: Wrap-Around Dash, Digital Cluster, Pilot & Co-Pilot Seats, Gear Lever & 4-Spoke Steering Wheel
      var dash = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.48, 0.50), trimMat);
      dash.position.set(0, 1.86, 3.38);
      var cluster = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.04), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      cluster.position.set(-0.62, 2.06, 3.20);
      var sleeperBunk = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.20, 0.76), new THREE.MeshStandardMaterial({ color: 0x9f3f53, roughness: 0.80 }));
      sleeperBunk.position.set(0, 1.54, 2.18);
      var lSteerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.48, 10), trimMat);
      lSteerCol.position.set(-0.62, 1.94, 3.20);
      lSteerCol.rotation.x = 0.70;
      var lGear = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.54, 8), chromeMat);
      lGear.position.set(-0.20, 1.72, 2.98);
      var lKnob = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), trimMat);
      lKnob.position.set(-0.20, 1.99, 2.98);
      var lSeatMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3d, roughness: 0.76 });
      [-0.62, 0.62].forEach(function (sx) {
        var lc = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.15, 0.50), lSeatMat);
        lc.position.set(sx, 1.56, 2.74);
        var lb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.12), lSeatMat);
        lb.position.set(sx, 1.92, 2.52);
        var lhr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.10), trimMat);
        lhr.position.set(sx, 2.34, 2.50);
        root.add(lc, lb, lhr);
      });
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.62, 2.10, 3.06);
      wheelPivot.rotation.x = 0.70;
      wheelPivot.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.034, 10, 24), trimMat),
        new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.082, 0.045, 14), trimMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.03), chromeMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.24, 0.03), chromeMat)
      );
      root.add(dash, cluster, sleeperBunk, lSteerCol, lGear, lKnob, wheelPivot);

      // Authentic 3-Axle 10-Wheeler Sculpted LatheGeometry Wheel Assemblies with Saffron-Orange Hubs!
      var wheels = [];
      var frontSteers = [];
      [
        { x: -1.12, z: 2.66, front: true, dual: false },
        { x: 1.12, z: 2.66, front: true, dual: false },
        { x: -0.96, z: -1.56, front: false, dual: true },
        { x: 0.96, z: -1.56, front: false, dual: true },
        { x: -0.96, z: -2.74, front: false, dual: true },
        { x: 0.96, z: -2.74, front: false, dual: true }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.51, wp.z);
        var wMesh = buildFleetWheel(0.51, 0.24, 0xe87924, 0x9a3412, wp.dual);
        pivot.add(wMesh);
        root.add(pivot);
        wheels.push(wMesh);
        if (wp.front) frontSteers.push(pivot);
      });

      root.userData = {
        wheels: wheels,
        frontSteers: frontSteers,
        wheelRadius: 0.51,
        carDoors: createSimpleDoorAndWiperCtrl(wiperPivots, []),
        steeringWheel: wheelPivot,
        realGltfVehicle: true,
        tnFleetApplied: true,
        vehicleDisplayName: "Bharat 10W Heavy Lorry",
        vehicleSpecs: {
          key: "lorry",
          name: "10W Lorry",
          maxFwd: 44,
          maxRev: -12,
          accel: 22,
          brake: 52,
          turnRate: 1.58,
          camRadius: 13.4,
          camHeight: 2.60,
          eyeX: -0.62,
          eyeY: 2.50,
          eyeZ: 2.86,
          halfW: 1.24,
          halfL: 3.98,
          hornFreqs: [185, 232, 294],
          driverSeat: { x: -0.62, y: 0.96, z: 2.64, scale: 0.80, spineLean: 0.03, hipFlex: 1.50, hipSplay: 0.08, kneeBend: -1.44, armPitch: -0.36, armRaise: 1.36, foreBend: 0.20 }
        }
      };
      return root;
    }

    function upgradePlayerCar(carGroup, carWheelsRef, colorHex, carFrontSteersRef, styleName) {
      var style = styleName || "mpv";
      var mesh = null;
      var realGltfKind = null;
      var realPaintHex = null;
      var customSpecs = null;
      if (style === "traveller") {
        mesh = buildKolliTraveller();
      } else if (style === "minitruck") {
        mesh = buildKolliMiniTruck();
      } else if (style === "eicher") {
        mesh = buildKolliEicher();
      } else if (style === "lorry") {
        mesh = buildKolliLorry();
      } else if (style === "ferrari_car") {
        // Real 51-mesh 3D Ferrari 458 Supercar GLB (bundled locally for instant loading!)
        mesh = buildShowroomPlayerCar({ style: "ferrari_car", color: 0xdc1420, plate: "TN 01 F 0458", displayName: "Ferrari 458" });
        realGltfKind = "ferrari_car";
        realPaintHex = 0xdc1420;
        customSpecs = {
          key: "ferrari_car",
          name: "Ferrari 458",
          maxFwd: 78,
          maxRev: -18,
          accel: 50,
          brake: 80,
          turnRate: 2.38,
          camRadius: 7.4,
          camHeight: 1.12,
          eyeX: 0.35,
          eyeY: 0.90,
          eyeZ: 0.02,
          halfW: 1.02,
          halfL: 2.34,
          hornFreqs: [440, 554],
          driverSeat: { x: 0.35, y: -0.30, z: -0.04, scale: 0.64, spineLean: -0.18, hipFlex: 1.54, hipSplay: 0.08, kneeBend: -1.04, armPitch: -0.42, armRaise: 1.32, foreBend: 0.22 }
        };
      } else if (style === "mpv") {
        mesh = buildKolliMPV();
        realGltfKind = "suv_bmw";
        realPaintHex = 0x1b2b48; // Rich Midnight Navy-Blue Metallic MPV
        customSpecs = {
          key: "mpv",
          name: "MPV",
          maxFwd: 58,
          maxRev: -16,
          accel: 35,
          brake: 65,
          turnRate: 1.98,
          camRadius: 8.4,
          camHeight: 1.44,
          eyeX: -0.38,
          eyeY: 1.24,
          eyeZ: 0.14,
          halfW: 1.00,
          halfL: 2.34,
          hornFreqs: [380, 475],
          driverSeat: { x: -0.38, y: -0.04, z: 0.06, scale: 0.68, spineLean: -0.08, hipFlex: 1.44, hipSplay: 0.08, kneeBend: -1.30, armPitch: -0.38, armRaise: 1.36, foreBend: 0.24 }
        };
      } else {
        // Real 3D GLTF Luxury SUV (Mahindra XUV 7XO / Luxury SUV — glossy metallic body, real curves & alloy wheels!)
        var paintColor = style === "benz_suv" ? 0xd2c9bc : (colorHex || 0xc8beb1);
        mesh = buildShowroomPlayerCar({ style: style, color: paintColor, plate: "TN 09 CX 4488", displayName: "XUV 7XO SUV" });
        realGltfKind = "suv_luxury";
        realPaintHex = paintColor;
        customSpecs = {
          key: style,
          name: "XUV 7XO SUV",
          maxFwd: 62,
          maxRev: -17,
          accel: 38,
          brake: 68,
          turnRate: 2.02,
          camRadius: 8.5,
          camHeight: 1.48,
          eyeX: -0.38,
          eyeY: 1.24,
          eyeZ: 0.14,
          halfW: 1.02,
          halfL: 2.36,
          hornFreqs: [345, 435],
          driverSeat: { x: -0.38, y: -0.04, z: 0.06, scale: 0.68, spineLean: -0.08, hipFlex: 1.44, hipSplay: 0.08, kneeBend: -1.30, armPitch: -0.38, armRaise: 1.36, foreBend: 0.24 }
        };
      }
      if (carGroup && carGroup.userData) carGroup.userData.tnFleetApplied = false;
      swapVehicleModel(carGroup, mesh, carWheelsRef, carFrontSteersRef);
      if (carGroup) {
        carGroup.userData = carGroup.userData || {};
        carGroup.userData._gltfSwapToken = (carGroup.userData._gltfSwapToken || 0) + 1;
        carGroup.userData.vehicleKind = style;
        carGroup.userData.vehicleDisplayName = (customSpecs && customSpecs.name) || mesh.userData.vehicleDisplayName || style;
        carGroup.userData.vehicleSpecs = customSpecs || mesh.userData.vehicleSpecs || null;
        carGroup.userData.realGltfVehicle = true;
        carGroup.userData.tnFleetApplied = true;
        carGroup.userData.carDoors = mesh.userData.carDoors;
        carGroup.userData.steeringWheel = mesh.userData.steeringWheel;
        if (typeof carGroup.userData.desiredCarDoorOpen === "boolean" && mesh.userData.carDoors) {
          mesh.userData.carDoors.setOpen(carGroup.userData.desiredCarDoorOpen);
        }
        // Swap the instant fallback blockout with the REAL sculpted 3D GLTF SUV/MPV mesh!
        if (realGltfKind) {
          replaceWithRealGltf(carGroup, realGltfKind, carWheelsRef, carFrontSteersRef, realPaintHex, style);
        }
      }
    }

    function setPlayerCarStyle(carGroup, carWheelsRef, styleName, carFrontSteersRef) {
      upgradePlayerCar(carGroup, carWheelsRef, null, carFrontSteersRef, styleName || "mpv");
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

    function upgradePlayerSetcBus(busGroup, busStyle, paintHex) {
      // Supports SETC Volvo ("volvo_tn"), Private Luxury Tourist Volvo ("volvo_private"),
      // Tamil Nadu Government Yellow Local Bus ("tnstc_yellow_local"),
      // and Tamil Nadu TNSTC Coimbatore Route 32 Blue-White Town Bus ("tnstc_blue_covai")!
      var resolvedStyle = busStyle === "volvo_private"
        ? "volvo_private"
        : (busStyle === "tnstc_yellow_local"
          ? "tnstc_yellow_local"
          : (busStyle === "tnstc_blue_covai" ? "tnstc_blue_covai" : "volvo_tn"));
      var colorPreset = resolveBusColorPreset(resolvedStyle, paintHex);
      if (!busGroup.userData || !busGroup.userData.realGltfVehicle) {
        var mesh = buildRealSetcBus(
          resolvedStyle === "volvo_private"
            ? "KRITHIKA • PRIVATE VOLVO"
            : (resolvedStyle === "tnstc_blue_covai"
              ? "32 • GANDHIPURAM ↔ COIMBATORE"
              : (resolvedStyle === "tnstc_yellow_local" ? "188 ECR • CUDDALORE ↔ CHENNAI" : "CHENNAI ↔ KANYAKUMARI")),
          resolvedStyle === "tnstc_blue_covai"
            ? "TN 38 N 3195"
            : (resolvedStyle === "tnstc_yellow_local" ? "TN 32 N 5027" : "TN 01 AN 6753")
        );
        swapVehicleModel(busGroup, mesh, null);
      }
      busGroup.userData = busGroup.userData || {};
      busGroup.userData.busStyle = resolvedStyle;
      busGroup.userData.busColorHex = colorPreset.hex;
      busGroup.userData.busColorName = colorPreset.name;
      replaceWithRealGltf(busGroup, "setc_coach", null, null, colorPreset.hex, resolvedStyle, true);
    }

    function setPlayerBusStyle(busGroup, busStyle, paintHex) {
      if (!busGroup) return null;
      var resolvedStyle = busStyle === "volvo_private"
        ? "volvo_private"
        : (busStyle === "tnstc_yellow_local"
          ? "tnstc_yellow_local"
          : (busStyle === "tnstc_blue_covai" ? "tnstc_blue_covai" : "volvo_tn"));
      var colorPreset = resolveBusColorPreset(resolvedStyle, paintHex);
      busGroup.userData = busGroup.userData || {};
      busGroup.userData.busStyle = resolvedStyle;
      busGroup.userData.busColorHex = colorPreset.hex;
      busGroup.userData.busColorName = colorPreset.name;
      replaceWithRealGltf(busGroup, "setc_coach", null, null, colorPreset.hex, resolvedStyle, true);
      return colorPreset;
    }

    // =========================================================================
    // LIVE 3D GARAGE STUDIO THUMBNAIL RENDERER (Zero extra WebGL contexts!)
    // Renders true 3D front-3/4 studio snapshots of ALL buses & fleet vehicles
    // directly into crisp cached PNG data URLs for the Bus Garage selector cards!
    // =========================================================================
    var garageThumbCache = {};
    function buildGaragePreviewModelAsync(vehKey) {
      if (vehKey === "private_bus" || vehKey === "covai_blue_bus" || vehKey === "local_bus" || vehKey === "bus") {
        var bStyle = vehKey === "private_bus"
          ? "volvo_private"
          : (vehKey === "covai_blue_bus" ? "tnstc_blue_covai" : (vehKey === "local_bus" ? "tnstc_yellow_local" : "volvo_tn"));
        var bHex = vehKey === "private_bus"
          ? 0xdc1420
          : (vehKey === "covai_blue_bus" ? 0x5b8be6 : (vehKey === "local_bus" ? 0xf5c410 : 0x921424));
        return loadRealVehicle("setc_coach").then(function (source) {
          var m = prepareRealVehicle(source, "setc_coach", bHex, false, bStyle);
          return { model: m, radius: 9.2, targetY: 1.55 };
        }).catch(function () {
          var fb = buildRealSetcBus("TAMIL NADU BUS", "TN 38 N 3195");
          return { model: fb, radius: 9.2, targetY: 1.55 };
        });
      }
      if (vehKey === "mahindra_xuv7xo" || vehKey === "mpv") {
        var gKind = vehKey === "mpv" ? "suv_bmw" : "suv_luxury";
        var gHex = vehKey === "mpv" ? 0x1b2b48 : 0xc8beb1;
        return loadRealVehicle(gKind).then(function (source) {
          var m = prepareRealVehicle(source, gKind, gHex, false, vehKey);
          addPremiumVehicleFinish(m, m, gKind, vehKey);
          return { model: m, radius: 5.3, targetY: 0.92 };
        }).catch(function () {
          var fb = vehKey === "mpv"
            ? buildKolliMPV()
            : buildShowroomPlayerCar({ style: "mahindra_xuv7xo", color: 0xc8beb1, plate: "TN 09 CX 4488", displayName: "XUV 7XO SUV" });
          return { model: fb, radius: 5.5, targetY: 0.96 };
        });
      }
      if (vehKey === "ferrari_car") {
        return loadRealVehicle("ferrari_car").then(function (source) {
          var m = prepareRealVehicle(source, "ferrari_car", 0xdc1420, false, "ferrari_car");
          addPremiumVehicleFinish(m, m, "ferrari_car", "ferrari_car");
          return { model: m, radius: 4.8, targetY: 0.68 };
        }).catch(function () {
          return { model: buildShowroomPlayerCar({ style: "ferrari_car", color: 0xdc1420, plate: "TN 01 F 0458", displayName: "Ferrari 458" }), radius: 5.2, targetY: 0.85 };
        });
      }
      if (vehKey === "bike") {
        return loadRealVehicle("bike").then(function (source) {
          var m = prepareRealVehicle(source, "bike", 0x0759d6, false, "sport");
          addPremiumVehicleFinish(m, m, "bike", "sport");
          return { model: m, radius: 3.1, targetY: 0.72 };
        }).catch(function () {
          return { model: buildRealIndianBike(0x0ea5e9, "sport"), radius: 3.2, targetY: 0.72 };
        });
      }
      var syncModel = null;
      var rad = 5.6;
      var ty = 1.0;
      if (vehKey === "traveller") { syncModel = buildKolliTraveller(); rad = 6.8; ty = 1.25; }
      else if (vehKey === "minitruck") { syncModel = buildKolliMiniTruck(); rad = 5.2; ty = 1.05; }
      else if (vehKey === "eicher") { syncModel = buildKolliEicher(); rad = 7.4; ty = 1.45; }
      else if (vehKey === "lorry") { syncModel = buildKolliLorry(); rad = 9.0; ty = 1.65; }
      else { syncModel = buildKolliMPV(); rad = 5.4; ty = 0.95; }
      return Promise.resolve({ model: syncModel, radius: rad, targetY: ty });
    }

    function renderGarage3DThumbnails(renderer, keys, onThumbReady) {
      if (!renderer || !Array.isArray(keys) || !keys.length) return;
      var W = 240;
      var H = 128;
      var thumbScene = new THREE.Scene();
      thumbScene.background = new THREE.Color(0x0b1220);
      var hemi = new THREE.HemisphereLight(0xf0f7ff, 0x1e293b, 1.35);
      var keyLight = new THREE.DirectionalLight(0xfff7e6, 1.75);
      keyLight.position.set(10, 14, 14);
      var rimLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
      rimLight.position.set(-10, 8, -10);
      thumbScene.add(hemi, keyLight, rimLight);

      var studioFloor = new THREE.Mesh(
        new THREE.CircleGeometry(14, 32),
        new THREE.MeshStandardMaterial({ color: 0x172033, roughness: 0.65, metalness: 0.25 })
      );
      studioFloor.rotation.x = -Math.PI / 2;
      studioFloor.position.y = -0.02;
      thumbScene.add(studioFloor);

      var thumbCam = new THREE.PerspectiveCamera(36, W / H, 0.2, 80);
      var rt = new THREE.WebGLRenderTarget(W, H, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      });
      var pixelBuf = new Uint8Array(W * H * 4);
      var c2d = document.createElement("canvas");
      c2d.width = W;
      c2d.height = H;
      var ctx2d = c2d.getContext("2d");
      var imgData = ctx2d.createImageData(W, H);

      var idx = 0;
      function processNext() {
        if (idx >= keys.length) {
          try { rt.dispose(); } catch (e) {}
          return;
        }
        var k = keys[idx++];
        if (garageThumbCache[k]) {
          if (typeof onThumbReady === "function") onThumbReady(k, garageThumbCache[k]);
          setTimeout(processNext, 0);
          return;
        }
        buildGaragePreviewModelAsync(k).then(function (entry) {
          try {
            var mdl = entry.model;
            thumbScene.add(mdl);
            var ang = 0.62; // Hero front-three-quarter angle displaying front face, mirrors, headlights & side livery!
            var rad = entry.radius;
            var ty = entry.targetY;
            thumbCam.position.set(Math.sin(ang) * rad, ty + rad * 0.21, Math.cos(ang) * rad);
            thumbCam.lookAt(0, ty, 0.25);

            var prevTarget = renderer.getRenderTarget();
            renderer.setRenderTarget(rt);
            renderer.clear();
            renderer.render(thumbScene, thumbCam);
            renderer.readRenderTargetPixels(rt, 0, 0, W, H, pixelBuf);
            renderer.setRenderTarget(prevTarget);
            thumbScene.remove(mdl);

            // Flip WebGL Y-axis cleanly into 2D ImageData
            var dst = imgData.data;
            for (var y = 0; y < H; y++) {
              var srcRow = (H - 1 - y) * W * 4;
              var dstRow = y * W * 4;
              for (var x = 0; x < W * 4; x++) {
                dst[dstRow + x] = pixelBuf[srcRow + x];
              }
            }
            ctx2d.putImageData(imgData, 0, 0);
            var url = c2d.toDataURL("image/png");
            garageThumbCache[k] = url;
            if (typeof onThumbReady === "function") onThumbReady(k, url);
          } catch (e) {}
          setTimeout(processNext, 16);
        });
      }
      processNext();
    }

    function upgradeTrafficVehicles(vehiclesArr) {
      if (!Array.isArray(vehiclesArr) || vehiclesArr.length === 0) return;
      var privateBusCounter = 0;
      var localBusCounter = 0;
      for (var i = 0; i < vehiclesArr.length; i++) {
        var v = vehiclesArr[i];
        if (!v || !v.mesh) continue;
        var built = null;
        if (v.kind === "private_bus") {
          var pIdx = typeof v.privateProfileIndex === "number" ? v.privateProfileIndex : privateBusCounter;
          privateBusCounter++;
          var pProf = PRIVATE_ROAD_FLEET[Math.abs(pIdx) % PRIVATE_ROAD_FLEET.length];
          built = buildRealSetcBus(pProf.brand + " • " + pProf.routeL + " ↔ " + pProf.routeR, "TN 01 PR " + (2040 + pIdx));
        } else if (v.kind === "local_bus") {
          var isCovaiTraffic = (localBusCounter % 2 === 0);
          localBusCounter++;
          built = buildRealTnstcBus(!isCovaiTraffic, isCovaiTraffic ? "32 • GANDHIPURAM ↔ COIMBATORE" : "188 ECR • CUDDALORE ↔ CHENNAI", isCovaiTraffic ? "TN 38 N 3195" : "TN 32 N 5027");
        } else if (v.kind === "setc") {
          var sr = SETC_ROUTES[i % SETC_ROUTES.length];
          built = buildRealSetcBus(sr.route, sr.plate);
        } else if (v.kind === "bus") {
          var tr = TNSTC_ROUTES[i % TNSTC_ROUTES.length];
          built = buildRealTnstcBus(i % 2 === 0, tr.route, tr.plate);
        } else if (v.kind === "lorry") {
          // Use our newly sculpted modern 3D 10W Lorry & Eicher Pro trucks on highway traffic!
          built = (i % 2 === 0) ? buildKolliLorry() : buildKolliEicher();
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
        // silhouettes, paint colors, and animated multi-light private buses.
        var trafficPaint = v.color != null ? v.color : CAR_COLORS[i % CAR_COLORS.length];
        if (v.kind === "private_bus") {
          var profIdx = typeof v.privateProfileIndex === "number" ? v.privateProfileIndex : (privateBusCounter - 1);
          var privProfile = PRIVATE_ROAD_FLEET[Math.abs(profIdx) % PRIVATE_ROAD_FLEET.length];
          replaceWithRealGltf(v.mesh, "setc_coach", null, null, privProfile.paintHex, "volvo_private", false, privProfile);
        } else if (v.kind === "local_bus") {
          var useCovai = ((localBusCounter - 1) % 2 === 0);
          replaceWithRealGltf(v.mesh, "bus", null, null, useCovai ? 0x5b8be6 : 0xf5c410, useCovai ? "tnstc_blue_covai" : "tnstc_yellow_local", false);
        } else if (v.kind === "setc" || v.kind === "bus") {
          // Road traffic buses mix TNSTC Coimbatore 32 Blue Town Bus & TNSTC Classic Coaches!
          var covaiChance = (v.kind === "bus" && i % 2 === 0);
          replaceWithRealGltf(v.mesh, v.kind === "setc" ? "setc_coach" : "bus", null, null, covaiChance ? 0x5b8be6 : null, covaiChance ? "tnstc_blue_covai" : "tnstc_traffic", false);
        } else if (v.kind === "suv") {
          replaceWithRealGltf(v.mesh, "suv_luxury", null, null, trafficPaint);
        } else if (v.kind === "sedan" || v.kind === "car") {
          var trafficCarKind = (i % 6 === 0) ? "ferrari_car" : (i % 3 === 0 ? "sports_sedan" : (i % 3 === 1 ? "city_taxi" : "city_van"));
          replaceWithRealGltf(v.mesh, trafficCarKind, null, null, trafficPaint);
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
      BUS_COLOR_PRESETS: BUS_COLOR_PRESETS,
      PRIVATE_ROAD_FLEET: PRIVATE_ROAD_FLEET,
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
      setPlayerBusStyle: setPlayerBusStyle,
      renderGarage3DThumbnails: renderGarage3DThumbnails,
      upgradeTrafficVehicles: upgradeTrafficVehicles
    };
  }

  global.createSheruVehicleSystem = createSheruVehicleSystem;
})(typeof window !== "undefined" ? window : globalThis);
