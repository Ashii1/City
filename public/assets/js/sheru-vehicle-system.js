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
          var absNxn = Math.abs(nx) / nLen;
          // Front overhang left & right coach entry door apertures (Z=[3.22..4.10], Y=[0.34..2.58])
          isDoor = !isFront && absNxn > 0.58 && absNyn < 0.35 &&
            Math.abs(cx) > midBodyMaxX * 0.84 && Math.abs(cx) <= midBodyMaxX * 1.035 &&
            ny > 0.102 && ny < 0.772 && nzNorm > 0.847 && nzNorm < 0.942;
          inZone = isFront || isDoor || (ny > 0.43 && ny < 0.89 && absNyn < 0.65 && Math.abs(cx) <= midBodyMaxX * 1.035);
        } else if (isLuxurySuv) {
          inZone = ny > 0.48 && ny < 0.91 && absNyn < 0.78 && Math.abs(cx) <= midBodyMaxX * 1.04;
          isFront = (nz / nLen) > 0.38;
        } else if (isDarkSuv) {
          inZone = ny > 0.54 && ny < 0.90 && absNyn < 0.74 && Math.abs(cx) <= midBodyMaxX * 1.04;
          isFront = (nz / nLen) > 0.38;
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
    function buildVehiclePixelGlassAndPaintAtlas(origGeo, mat, kind) {
      var origTex = mat.map;
      if (!origTex || !origTex.image) return null;
      var cacheKey = kind + ":" + (origTex.uuid || "tex") + ":" + (origGeo ? origGeo.uuid : "geo");
      if (vehiclePixelAtlasCache.has(cacheKey)) return vehiclePixelAtlasCache.get(cacheKey);
      var img = origTex.image;
      var srcW = img.naturalWidth || img.videoWidth || img.width || 0;
      var srcH = img.naturalHeight || img.videoHeight || img.height || 0;
      if (!srcW || !srcH) return null;

      var isBusKind = kind === "bus" || kind === "setc_coach";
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
                isGlassPx = lum < 114 && spread < 24;
              } else if (isDarkSuv) {
                isGlassPx = lum < 64 && spread < 18 && rough < 145;
              }
            }

            if (isGlassPx) {
              rawGlass[idx] = isFrontZone ? 2 : 1;
              glassPxCount++;
              continue;
            }

            // Recolor bus body paint to authentic Tamil Nadu Government TNSTC / SETC Royal Cobalt Blue
            // while keeping trim, wheels, bumpers & lights untouched!
            if (isBusKind && b > r && spread >= 10 && !(max < 42 && spread < 18)) {
              var sat = max > 0 ? spread / max : 0;
              if (sat > 0.12) {
                var hue = (max === b) ? (60 * ((r - g) / spread + 4)) : (60 * ((b - r) / spread + 2));
                if (hue < 0) hue += 360;
                var hueW = 0;
                if (hue >= 185 && hue <= 255) hueW = 1;
                else if (hue > 168 && hue < 185) hueW = (hue - 168) / 17;
                else if (hue > 255 && hue < 274) hueW = (274 - hue) / 19;
                if (hueW > 0) {
                  var satW = Math.min(1, (sat - 0.12) / 0.16);
                  var deltaW = Math.min(1, (spread - 10) / 14);
                  var wgt = hueW * satW * deltaW;
                  if (wgt > 0.001) {
                    // Rich glossy Tamil Nadu TNSTC / SETC Royal Cobalt Blue (#0e4fa8)
                    var lumScale = Math.max(0.45, Math.min(1.22, max / 178));
                    var tr = Math.min(255, Math.round(16 * lumScale));
                    var tg = Math.min(255, Math.round(86 * lumScale));
                    var tb = Math.min(255, Math.round(182 * lumScale));
                    data[p] = Math.round(r + (tr - r) * wgt);
                    data[p + 1] = Math.round(g + (tg - g) * wgt);
                    data[p + 2] = Math.round(b + (tb - b) * wgt);
                  }
                }
              }
            }
          }
        }

        // Build razor-sharp per-pixel glass & door cutouts + dark rubber perimeter gaskets + glossy smoked alphaMap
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
              var isEdge = !rawGlass[yUp + gx] || !rawGlass[yDn + gx] ||
                !rawGlass[gRow + xLt] || !rawGlass[gRow + xRt] ||
                !rawGlass[yUp + xLt] || !rawGlass[yUp + xRt] ||
                !rawGlass[yDn + xLt] || !rawGlass[yDn + xRt];
              if (isEdge) {
                // Smooth crisp dark rubber window seal right around the glass perimeter
                data[gp] = 16;
                data[gp + 1] = 20;
                data[gp + 2] = 26;
                data[gp + 3] = 255;
                gData[gp] = 0; gData[gp + 1] = 0; gData[gp + 2] = 0; gData[gp + 3] = 255;
              } else {
                // Clean per-pixel cutout in opaque pass + glossy transparent tint in glass pass
                data[gp + 3] = 0;
                var alphaVal = gType === 2 ? 74 : (isBusKind ? 118 : 94);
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
    function applyPerPixelGlassAndBusRecolor(model, kind) {
      var overlayTasks = [];
      var isBusKind = kind === "bus" || kind === "setc_coach";
      model.traverse(function (node) {
        if (!node.isMesh || !node.geometry || !node.material || Array.isArray(node.material)) return;
        var mat = node.material;
        if (!mat.map || !mat.map.image) return;
        var atlas = buildVehiclePixelGlassAndPaintAtlas(node.geometry, mat, kind);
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
        var glassMatKey = "pixel_glass_mat_" + (isBusKind ? "bus" : "car") + "_" + task.glassAlphaTex.uuid;
        var glassMat = getMat(glassMatKey, function () {
          var gm = new THREE.MeshPhysicalMaterial({
            color: isBusKind ? 0x16324a : 0x264866,
            roughness: 0.05,
            metalness: 0.14,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            envMapIntensity: 1.85,
            transparent: true,
            opacity: 1.0,
            alphaMap: task.glassAlphaTex,
            alphaTest: 0.02,
            depthWrite: false,
            side: THREE.DoubleSide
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
      var key = "tnstc_windshield_header_v4";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 128);
      // Iconic Tamil Nadu TNSTC / SETC upper pearl-white & royal-blue forehead banner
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
      ctx.font = "900 30px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு போக்குவரத்துக் கழகம்", 256, 36);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 26px Georgia, serif";
      ctx.fillText("TNSTC • S.E.T.C. ULTRA DELUXE", 256, 78);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    function drawTamilNaduGopuramCrest(ctx, cx, cy, r) {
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
      ctx.fillStyle = "#0b3b8c";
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
      ctx.fillStyle = "#0b3b8c";
      ctx.fillRect(cx - r * 0.10, cy + r * 0.18, r * 0.20, r * 0.32);
      // White horizontal temple tier lines
      ctx.fillStyle = "#92400e";
      for (var t = -2; t <= 1; t++) {
        var ty = cy + t * r * 0.16;
        var tw = r * (0.28 + (t + 2) * 0.09);
        ctx.fillRect(cx - tw * 0.5, ty, tw, Math.max(1.5, r * 0.04));
      }
      ctx.restore();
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
    function addGltfBusInterior(root, isPlayerBus) {
      var M = getSharedMaterials();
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
      var curtainMat = getMat("glb_bus_curtain_v2", function () {
        return new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.88, metalness: 0.02 });
      });
      // Per-bus controllable LED materials so the driver's cabin light switch genuinely toggles cabin illumination!
      var cabinLedMat = isPlayerBus
        ? new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
        : getMat("glb_bus_led_v3", function () { return new THREE.MeshBasicMaterial({ color: 0xe0f2fe }); });
      var cabinWarmMat = getMat("glb_bus_warm_led_v1", function () {
        return new THREE.MeshBasicMaterial({ color: 0xfef08a });
      });
      var glossBlackMat = getMat("glb_bus_gloss_black", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0x0a0d12, roughness: 0.14, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.08 });
      });
      // Authentic Tamil Nadu TNSTC / SETC Royal Cobalt Blue + Pearl-White Exterior Paint Materials!
      var busRedPaintMat = getMat("glb_bus_tnstc_blue_v2", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0x0e4ea6, roughness: 0.22, metalness: 0.24, clearcoat: 0.94, clearcoatRoughness: 0.08 });
      });
      var tnPearlWhiteMat = getMat("glb_bus_tnstc_white_v2", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0xf4f7fb, roughness: 0.24, metalness: 0.12, clearcoat: 0.90, clearcoatRoughness: 0.10 });
      });
      var tnEmeraldMat = getMat("glb_bus_tnstc_green_v2", function () {
        return new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.34, metalness: 0.18 });
      });
      var doorGlassMat = getMat("glb_bus_door_glass_v1", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0x16324a,
          roughness: 0.05,
          metalness: 0.14,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          transparent: true,
          opacity: 0.44,
          depthWrite: false,
          side: THREE.DoubleSide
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
      var rearWall = new THREE.Mesh(
        getGeo("glb_bus_rearwall_v2", function () { return new THREE.BoxGeometry(1.92, 1.72, 0.08); }),
        innerWallMat
      );
      rearWall.position.set(0, 2.02, -3.95);
      // Rear emergency glass window + backlit green EXIT sign above rear window
      var rearExitSign = new THREE.Mesh(
        getGeo("glb_bus_rear_exit", function () { return new THREE.BoxGeometry(0.42, 0.10, 0.03); }),
        greenExitMat
      );
      rearExitSign.position.set(0, 2.74, -3.89);
      // Overhead 32" Volvo Coach Entertainment TV & Route Display facing back toward passengers!
      var tvHousing = new THREE.Mesh(
        getGeo("glb_bus_tv_box", function () { return new THREE.BoxGeometry(0.76, 0.42, 0.05); }),
        glossBlackMat
      );
      tvHousing.position.set(0, 2.58, 2.96);
      tvHousing.rotation.x = 0.10;
      var tvScreen = new THREE.Mesh(
        getGeo("glb_bus_tv_scr", function () { return new THREE.PlaneGeometry(0.70, 0.36); }),
        getMat("glb_bus_tv_mat", function () { return new THREE.MeshBasicMaterial({ map: makeCoachTvTex() }); })
      );
      tvScreen.position.set(0, 0, -0.028);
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
      interior.add(floor, frontDeck, ceiling, ceilingDuct, centerDomeLed, roofHatch, rearWall, rearExitSign, tvHousing, frontClockBar, sunVisor);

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
        // Metallic chrome beltline trim rail + Iconic Tamil Nadu horizontal protective aluminum window safety guard bars!
        var belt = new THREE.Mesh(beltChromeGeo, M.chrome);
        belt.position.set(sideW * 1.084, 1.66, -0.40);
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
        interior.add(lw, rack, rackLip, strip, belt, tnUpperWhiteBand, guardBar1, guardBar2, guardBar3, tnRoofRail);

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
        root.userData.realBusPassengers = spawnedHandles;
      }
      if (isPlayerBus && typeof global !== "undefined" && global.sheruAvatarSystem) {
        spawnRealBusPassengers(global.sheruAvatarSystem);
      }

      // =========================================================================
      // PROPER & FUNCTIONABLE TAMIL NADU BUS DRIVER CABIN (INDIAN RHD ON -X)
      // Enclosed stainless/glass cabin partition, front-engine quilted bonnet/doghouse,
      // live animated speedometer & RPM gauges, rotating steering wheel, moving gear
      // shift lever, live depressing pedals, parking handbrake, spinning cabin fan,
      // glowing tactile switch bank, working interior dome light & marigold pooja garland!
      // =========================================================================
      var dash = new THREE.Mesh(
        getGeo("glb_bus_dash_v6", function () { return new THREE.BoxGeometry(1.88, 0.34, 0.62); }),
        M.darkTrim
      );
      dash.position.set(0, 1.32, 3.96);
      var dashTopTrim = new THREE.Mesh(
        getGeo("glb_bus_dash_top", function () { return new THREE.BoxGeometry(1.86, 0.045, 0.56); }),
        glossBlackMat
      );
      dashTopTrim.position.set(0, 1.505, 3.96);

      // Authentic Ashok Leyland / Tamil Nadu Bus Quilted Front-Engine Bonnet (Doghouse) beside driver!
      var engineBonnet = new THREE.Mesh(
        getGeo("glb_bus_eng_bonnet", function () { return new THREE.BoxGeometry(0.46, 0.44, 0.86); }),
        quiltedLeatherMat
      );
      engineBonnet.position.set(0.02, 1.38, 3.52);
      var bonnetTopTrim = new THREE.Mesh(
        getGeo("glb_bus_eng_top", function () { return new THREE.BoxGeometry(0.44, 0.03, 0.82); }),
        M.darkTrim
      );
      bonnetTopTrim.position.set(0.02, 1.61, 3.52);
      // Conductor / driver ticket & brass coin tray resting on bonnet top
      var ticketTray = new THREE.Mesh(
        getGeo("glb_bus_tkt_tray", function () { return new THREE.BoxGeometry(0.24, 0.04, 0.16); }),
        M.chrome
      );
      ticketTray.position.set(0.04, 1.64, 3.54);

      var binnacleHood = new THREE.Mesh(
        getGeo("glb_bus_binnacle", function () { return new THREE.BoxGeometry(0.66, 0.18, 0.28); }),
        M.darkTrim
      );
      binnacleHood.position.set(-0.46, 1.57, 3.74);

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
        getGeo("glb_bus_gauges_geo_v2", function () { return new THREE.PlaneGeometry(0.58, 0.16); }),
        gaugeClusterMat
      );
      gaugeCluster.position.set(-0.46, 1.56, 3.596);
      gaugeCluster.rotation.set(-0.40, Math.PI, 0);

      // Angled Center GPS Navigation & Live Cabin CCTV Touchscreen Monitor!
      var gpsFrame = new THREE.Mesh(
        getGeo("glb_bus_gps_f", function () { return new THREE.BoxGeometry(0.32, 0.20, 0.03); }),
        glossBlackMat
      );
      gpsFrame.position.set(-0.02, 1.66, 3.72);
      gpsFrame.rotation.set(-0.22, Math.PI + 0.28, 0);
      var gpsScreen = new THREE.Mesh(
        getGeo("glb_bus_gps_s", function () { return new THREE.PlaneGeometry(0.285, 0.168); }),
        getMat("glb_bus_gps_mat", function () { return new THREE.MeshBasicMaterial({ map: makeCockpitGpsTex() }); })
      );
      gpsScreen.position.set(0, 0, 0.017);
      gpsFrame.add(gpsScreen);

      // Interactive 3D Tactile Rocker Switch Console (5 real glowing 3D rocker switches: DOOR, LIGHT, WIPER, BEAM, FAN!)
      var swConsoleBase = new THREE.Mesh(
        getGeo("glb_bus_sw_base", function () { return new THREE.BoxGeometry(0.38, 0.04, 0.16); }),
        glossBlackMat
      );
      swConsoleBase.position.set(-0.04, 1.48, 3.63);
      swConsoleBase.rotation.set(-0.44, Math.PI + 0.16, 0);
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

      // LIVE Animated Floor Gear Shift Lever Pivot (tilts forward in D, upright in N, back in R!)
      var gearPivot = new THREE.Group();
      gearPivot.position.set(-0.20, 1.24, 3.44);
      var gearBoot = new THREE.Mesh(
        getGeo("glb_bus_gear_boot", function () { return new THREE.ConeGeometry(0.055, 0.10, 8); }),
        M.darkTrim
      );
      gearBoot.position.set(0, 0.05, 0);
      var gearStick = new THREE.Mesh(
        getGeo("glb_bus_gear_stick", function () { return new THREE.CylinderGeometry(0.012, 0.016, 0.42, 7); }),
        M.chrome
      );
      gearStick.position.set(0, 0.24, 0);
      var gearKnob = new THREE.Mesh(
        getGeo("glb_bus_gear_knob", function () { return new THREE.SphereGeometry(0.036, 10, 8); }),
        glossBlackMat
      );
      gearKnob.position.set(0, 0.46, 0);
      gearPivot.add(gearBoot, gearStick, gearKnob);

      // LIVE Animated Pneumatic Parking Handbrake Lever beside driver's right hip!
      var handBrakePivot = new THREE.Group();
      handBrakePivot.position.set(-0.76, 1.36, 3.42);
      var handBrake = new THREE.Mesh(
        getGeo("glb_bus_hbrake", function () { return new THREE.BoxGeometry(0.030, 0.22, 0.045); }),
        redSafetyMat
      );
      handBrake.position.set(0, 0.10, 0);
      handBrakePivot.add(handBrake);

      // LIVE Animated 3D Foot Pedals (Accelerator + Wide Brake) in driver footwell
      var pedalAccPivot = new THREE.Group();
      pedalAccPivot.position.set(-0.56, 1.21, 3.74);
      var pedalAcc = new THREE.Mesh(
        getGeo("glb_bus_ped_acc", function () { return new THREE.BoxGeometry(0.062, 0.19, 0.022); }),
        M.chrome
      );
      pedalAcc.position.set(0, 0.07, 0);
      pedalAcc.rotation.x = -0.42;
      pedalAccPivot.add(pedalAcc);

      var pedalBrkPivot = new THREE.Group();
      pedalBrkPivot.position.set(-0.43, 1.22, 3.72);
      var pedalBrk = new THREE.Mesh(
        getGeo("glb_bus_ped_brk", function () { return new THREE.BoxGeometry(0.115, 0.125, 0.026); }),
        M.darkTrim
      );
      pedalBrk.position.set(0, 0.06, 0);
      pedalBrk.rotation.x = -0.34;
      pedalBrkPivot.add(pedalBrk);

      // Authentic Tamil Nadu Driver Dashboard Brass Vinayagar/Temple Idol + Marigold & Jasmine Pooja Garland!
      var charmPad = new THREE.Mesh(
        getGeo("glb_bus_charm_pad", function () { return new THREE.CylinderGeometry(0.065, 0.072, 0.016, 10); }),
        redSafetyMat
      );
      charmPad.position.set(0.26, 1.532, 3.92);
      var charmBase = new THREE.Mesh(
        getGeo("glb_bus_charm_b", function () { return new THREE.CylinderGeometry(0.042, 0.048, 0.028, 10); }),
        safetyYellowMat
      );
      charmBase.position.set(0.26, 1.552, 3.92);
      var charmTop = new THREE.Mesh(
        getGeo("glb_bus_charm_t", function () { return new THREE.ConeGeometry(0.032, 0.088, 8); }),
        safetyYellowMat
      );
      charmTop.position.set(0.26, 1.608, 3.92);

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

      // Authentic Spinning Stainless Steel Tamil Nadu Driver Cabin Fan mounted at top-right pillar!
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

      // Red Fire Extinguisher Cylinder mounted neatly beside the front modesty partition!
      var fireExt = new THREE.Mesh(
        getGeo("glb_bus_fire_ext", function () { return new THREE.CylinderGeometry(0.052, 0.052, 0.34, 9); }),
        redSafetyMat
      );
      fireExt.position.set(0.32, 1.40, 3.22);

      var steerCol = new THREE.Mesh(
        getGeo("glb_bus_steer_col", function () { return new THREE.CylinderGeometry(0.034, 0.044, 0.38, 8); }),
        M.darkTrim
      );
      steerCol.position.set(-0.46, 1.58, 3.74);
      steerCol.rotation.x = Math.PI * 0.28;
      // Live rotating 3D Bus Steering Wheel Assembly
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.46, 1.74, 3.64);
      wheelPivot.rotation.x = Math.PI * 0.36;
      var wheelRim = new THREE.Mesh(
        getGeo("glb_bus_steer_v2", function () { return new THREE.TorusGeometry(0.21, 0.026, 8, 18); }),
        M.darkTrim
      );
      var wheelHub = new THREE.Mesh(
        getGeo("glb_bus_steer_hub", function () { return new THREE.CylinderGeometry(0.062, 0.062, 0.04, 12); }),
        glossBlackMat
      );
      wheelHub.rotation.x = Math.PI / 2;
      var wheelSpokeH = new THREE.Mesh(
        getGeo("glb_bus_steer_spkh", function () { return new THREE.BoxGeometry(0.38, 0.032, 0.022); }),
        M.chrome
      );
      var wheelSpokeV = new THREE.Mesh(
        getGeo("glb_bus_steer_spkv", function () { return new THREE.BoxGeometry(0.036, 0.18, 0.022); }),
        M.chrome
      );
      wheelSpokeV.position.set(0, -0.09, 0);
      var wheelTopMark = new THREE.Mesh(
        getGeo("glb_bus_steer_tmk", function () { return new THREE.BoxGeometry(0.036, 0.035, 0.036); }),
        safetyYellowMat
      );
      wheelTopMark.position.set(0, 0.21, 0);
      wheelPivot.add(wheelRim, wheelHub, wheelSpokeH, wheelSpokeV, wheelTopMark);

      // Ergonomic Air-Suspension Driver Captain Seat with padded armrests
      var drvSeatCush = new THREE.Mesh(
        getGeo("glb_bus_drv_cush", function () { return new THREE.BoxGeometry(0.48, 0.14, 0.46); }),
        quiltedLeatherMat
      );
      drvSeatCush.position.set(-0.46, 1.46, 3.24);
      var drvSeatPed = new THREE.Mesh(
        getGeo("glb_bus_drv_ped", function () { return new THREE.BoxGeometry(0.24, 0.28, 0.28); }),
        M.darkTrim
      );
      drvSeatPed.position.set(-0.46, 1.28, 3.24);
      var drvSeatBack = new THREE.Mesh(
        getGeo("glb_bus_drv_seat", function () { return new THREE.BoxGeometry(0.48, 0.72, 0.12); }),
        quiltedLeatherMat
      );
      drvSeatBack.position.set(-0.46, 1.84, 3.04);
      drvSeatBack.rotation.x = -0.10;
      var drvHeadrest = new THREE.Mesh(
        getGeo("glb_bus_drv_hr", function () { return new THREE.BoxGeometry(0.30, 0.18, 0.10); }),
        headrestEmbroiderMat
      );
      drvHeadrest.position.set(-0.46, 2.26, 3.00);

      // Overhead Panoramic Interior Cabin Rear-View Mirror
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

      // Enclosed Tamil Nadu Driver Cabin Partition (Half-height solid leather panel + tinted safety glass + stainless grab rails!)
      var modRail = new THREE.Mesh(
        getGeo("glb_bus_mod_rail", function () { return new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8); }),
        M.chrome
      );
      modRail.rotation.z = Math.PI / 2;
      modRail.position.set(0.56, 2.02, 3.16);
      var modGlass = new THREE.Mesh(
        getGeo("glb_bus_mod_glass", function () { return new THREE.BoxGeometry(0.60, 0.76, 0.025); }),
        doorGlassMat
      );
      modGlass.position.set(0.56, 1.62, 3.16);
      var drvPartBase = new THREE.Mesh(
        getGeo("glb_bus_drv_pbase", function () { return new THREE.BoxGeometry(0.66, 0.76, 0.045); }),
        innerWallMat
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
        cabinMirrorFrame, modRail, modGlass, drvPartBase, drvPartRailH, drvPartGlass, drvPartPole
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
      var frontGlassMat = getMat("glb_bus_volvo_pano_glass", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0x1e405c,
          roughness: 0.04,
          metalness: 0.12,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 1.9,
          transparent: true,
          opacity: 0.27,
          depthWrite: false,
          side: THREE.DoubleSide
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

      // Slim sculpted Volvo 9600 glossy piano-black smiling lower grille mask CLEANLY BELOW the big glass (Y=1.04..1.28)
      var frontMaskC = new THREE.Mesh(
        getGeo("glb_bus_volvo_mask_c_v2", function () { return new THREE.BoxGeometry(1.42, 0.27, 0.09); }),
        glossBlackMat
      );
      frontMaskC.position.set(0, 1.15, 4.535);
      frontMaskC.rotation.x = -0.10;
      var frontMaskWingGeo = getGeo("glb_bus_volvo_mask_w_v2", function () { return new THREE.BoxGeometry(0.32, 0.26, 0.08); });
      for (var mw = -1; mw <= 1; mw += 2) {
        var wing = new THREE.Mesh(frontMaskWingGeo, glossBlackMat);
        wing.position.set(mw * 0.81, 1.15, 4.502);
        wing.rotation.set(-0.10, mw * 0.20, 0);
        interior.add(wing);
      }
      var chromeTopBar = new THREE.Mesh(
        getGeo("glb_bus_chrome_bar_v3", function () { return new THREE.BoxGeometry(1.66, 0.030, 0.036); }),
        M.chrome
      );
      chromeTopBar.position.set(0, 1.24, 4.580);
      chromeTopBar.rotation.x = -0.10;
      var chromeBotBar = new THREE.Mesh(
        getGeo("glb_bus_chrome_bbar_v2", function () { return new THREE.BoxGeometry(1.46, 0.022, 0.032); }),
        M.chrome
      );
      chromeBotBar.position.set(0, 1.03, 4.588);
      var chromeSash = new THREE.Mesh(
        getGeo("glb_bus_chrome_sash_v2", function () { return new THREE.BoxGeometry(0.76, 0.024, 0.034); }),
        M.chrome
      );
      chromeSash.position.set(0, 1.14, 4.586);
      chromeSash.rotation.set(-0.10, 0, 0.25);
      var badgeRing = new THREE.Mesh(
        getGeo("glb_bus_badge_ring", function () { return new THREE.TorusGeometry(0.068, 0.016, 7, 16); }),
        M.chrome
      );
      badgeRing.position.set(0, 1.14, 4.596);
      badgeRing.rotation.x = -0.10;

      // Signature Volvo 9600 white horizontal bumper bar + wide recessed black lower intake
      var bumperAccent = new THREE.Mesh(
        getGeo("glb_bus_bmp_accent_v2", function () { return new THREE.BoxGeometry(1.32, 0.032, 0.03); }),
        safetyDashMat
      );
      bumperAccent.position.set(0, 0.88, 4.586);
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

      // Front windshield top S.E.T.C header lettering + framed glowing amber LED destination board cleanly at top of big glass
      var headerMat = getMat("glb_bus_ws_header_v2", function () {
        return new THREE.MeshBasicMaterial({ map: makeSetcWindshieldHeaderTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
      });
      var wsHeader = new THREE.Mesh(getGeo("glb_bus_ws_header_v3", function () { return new THREE.PlaneGeometry(1.64, 0.30); }), headerMat);
      wsHeader.position.set(0, 2.70, 4.25);
      wsHeader.rotation.x = -0.205;
      wsHeader.renderOrder = 5;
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
      interior.add(wsHeader, frontLedFrame, frontLed);

      // Sculpted Volvo 9600 Vertical Bi-LED Headlamps + V-Shaped White DRLs + Round Fog Lamps + Roof Markers + Rear Taillights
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
      var roofMarkerGeo = getGeo("glb_bus_roof_mk", function () { return new THREE.BoxGeometry(0.10, 0.048, 0.045); });
      var mirrorGlassGeo = getGeo("glb_bus_mglass", function () { return new THREE.BoxGeometry(0.11, 0.30, 0.018); });
      var mirrorBlinkGeo = getGeo("glb_bus_mblink", function () { return new THREE.BoxGeometry(0.022, 0.14, 0.045); });
      var rearTailGeo = getGeo("glb_bus_rear_tl_v2", function () { return new THREE.BoxGeometry(0.16, 0.82, 0.055); });
      var rearAmbGeo = getGeo("glb_bus_rear_amb_v2", function () { return new THREE.BoxGeometry(0.15, 0.14, 0.06); });
      var rearRevGeo = getGeo("glb_bus_rear_rev", function () { return new THREE.BoxGeometry(0.15, 0.11, 0.06); });

      // 3-LED center roof clearance cluster
      [-0.18, 0, 0.18].forEach(function (rx) {
        var cMk = new THREE.Mesh(getGeo("glb_bus_cmk", function () { return new THREE.BoxGeometry(0.075, 0.038, 0.04); }), M.amberLight);
        cMk.position.set(rx, 2.97, 4.14);
        interior.add(cMk);
      });

      for (var ls = -1; ls <= 1; ls += 2) {
        // Vertical sculpted Volvo headlamp assembly tucked cleanly in lower corners below the big windshield
        var hlGrp = new THREE.Group();
        hlGrp.position.set(ls * 0.78, 0.78, 4.515);
        hlGrp.rotation.y = ls * 0.19;
        var hlH = new THREE.Mesh(hlHousingGeo, glossBlackMat);
        var projTop = new THREE.Mesh(hlProjGeo, M.headlight); projTop.position.set(-ls * 0.02, 0.06, 0.032);
        var projBot = new THREE.Mesh(hlProjGeo, M.headlight); projBot.position.set(-ls * 0.02, -0.06, 0.032);
        var drlV = new THREE.Mesh(drlVertGeo, M.drl); drlV.position.set(ls * 0.11, 0.0, 0.038);
        var drlH = new THREE.Mesh(drlHorzGeo, M.drl); drlH.position.set(0, -0.145, 0.038);
        var hlInd = new THREE.Mesh(hlIndGeo, M.amberLight); hlInd.position.set(ls * 0.08, 0.11, 0.034);
        hlGrp.add(hlH, projTop, projBot, drlV, drlH, hlInd);
        interior.add(hlGrp);

        // Lower bumper round LED fog lamp in chrome ring
        var fogBez = new THREE.Mesh(fogBezelGeo, M.chrome);
        fogBez.position.set(ls * 0.82, 0.44, 4.525);
        fogBez.rotation.y = ls * 0.16;
        var fogLen = new THREE.Mesh(fogLensGeo, M.headlight);
        fogLen.position.set(ls * 0.82, 0.44, 4.515);
        fogLen.rotation.y = ls * 0.16;
        interior.add(fogBez, fogLen);

        // Outer front & rear roof clearance lights
        var rMk = new THREE.Mesh(roofMarkerGeo, M.amberLight);
        rMk.position.set(ls * 0.76, 2.94, 4.15);
        var rearMk = new THREE.Mesh(roofMarkerGeo, M.taillight);
        rearMk.position.set(ls * 0.78, 2.95, -4.56);
        interior.add(rMk, rearMk);

        // Wing mirror reflective glass face + outer amber LED turn strip
        var mGlass = new THREE.Mesh(mirrorGlassGeo, M.chrome);
        mGlass.position.set(ls * 1.18, 2.34, 4.30);
        var mBlink = new THREE.Mesh(mirrorBlinkGeo, M.amberLight);
        mBlink.position.set(ls * 1.245, 2.38, 4.40);
        interior.add(mGlass, mBlink);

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

      // Commercial yellow Tamil Nadu HSRP plates in crisp black frames (front & rear) + crisp Tamil Nadu rear fascia board
      var plateMat = getMat("glb_bus_tn_plate_6753", function () {
        return new THREE.MeshBasicMaterial({ map: makePlateTex("TN 01 AN 6753", true) });
      });
      var plateFrameGeo = getGeo("glb_bus_pframe", function () { return new THREE.BoxGeometry(0.73, 0.21, 0.024); });
      var plateGeo = getGeo("glb_bus_plate_geo", function () { return new THREE.PlaneGeometry(0.68, 0.17); });
      var fPlateFrame = new THREE.Mesh(plateFrameGeo, glossBlackMat);
      fPlateFrame.position.set(0, 0.54, 4.572);
      var fPlate = new THREE.Mesh(plateGeo, plateMat);
      fPlate.position.set(0, 0.54, 4.588);
      var rPlateFrame = new THREE.Mesh(plateFrameGeo, glossBlackMat);
      rPlateFrame.position.set(0, 0.58, -4.646);
      var rPlate = new THREE.Mesh(plateGeo, plateMat);
      rPlate.position.set(0, 0.58, -4.662);
      rPlate.rotation.y = Math.PI;
      var rearBadgeMat = getMat("glb_bus_rear_badge_v3", function () {
        return new THREE.MeshBasicMaterial({ map: makeSetcRearBadgeTex() });
      });
      var rearBadge = new THREE.Mesh(getGeo("glb_bus_rear_badge_geo_v2", function () { return new THREE.PlaneGeometry(1.48, 0.56); }), rearBadgeMat);
      rearBadge.position.set(0, 1.56, -4.654);
      rearBadge.rotation.y = Math.PI;
      // Front Tamil Nadu white & golden-green nose stripe + Temple Gopuram front crest badge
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
      interior.add(fPlateFrame, fPlate, rPlateFrame, rPlate, rearBadge, frontTnWhiteStripe, frontTnGreenStripe);

      // Full-length authentic Tamil Nadu TNSTC / SETC Two-Tone White & Royal-Blue Side Livery Panels flush on BOTH sides!
      var sideDecalTex = makeSetcSideDecalTex();
      var sideDecalMat = getMat("glb_bus_side_decal_v5", function () {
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
      });
      var sideDecalGeo = getGeo("glb_bus_side_decal_geo_v6", function () { return new THREE.PlaneGeometry(3.86, 1.24); });
      var decalR = new THREE.Mesh(sideDecalGeo, sideDecalMat);
      decalR.position.set(1.092, 1.07, 0.08);
      decalR.rotation.y = Math.PI / 2;
      var decalL = new THREE.Mesh(sideDecalGeo, sideDecalMat);
      decalL.position.set(-1.088, 1.07, 0.08);
      decalL.rotation.y = -Math.PI / 2;
      interior.add(decalR, decalL);

      // 4 Spinning 3D Polished Coach Alloy Wheel Hubs (aligned precisely to GLB wheel centers)
      var alloyRimMat = getMat("glb_bus_alloy_rim_mat", function () {
        return new THREE.MeshStandardMaterial({
          map: makeBusAlloyRimTex(),
          transparent: true,
          alphaTest: 0.2,
          roughness: 0.24,
          metalness: 0.78,
          side: THREE.DoubleSide
        });
      });
      var alloyDiscGeo = getGeo("glb_bus_alloy_disc", function () {
        var g = new THREE.CylinderGeometry(0.32, 0.32, 0.036, 20);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var alloyFaceGeo = getGeo("glb_bus_alloy_face", function () {
        return new THREE.CircleGeometry(0.325, 20);
      });
      var spinningWheels = [];
      [
        { z: 2.455, xAbs: 1.086 },
        { z: -2.265, xAbs: 1.064 }
      ].forEach(function (axle) {
        [-1, 1].forEach(function (wSide) {
          var wHub = new THREE.Group();
          wHub.position.set(wSide * axle.xAbs, 0.48, axle.z);
          var disc = new THREE.Mesh(alloyDiscGeo, M.chrome);
          var face = new THREE.Mesh(alloyFaceGeo, alloyRimMat);
          face.position.x = wSide * 0.022;
          face.rotation.y = wSide > 0 ? Math.PI / 2 : -Math.PI / 2;
          wHub.add(disc, face);
          interior.add(wHub);
          spinningWheels.push(wHub);
        });
      });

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
          ctx.strokeStyle = "#0ea5e9";
          ctx.lineWidth = 2;
          ctx.strokeRect(174, 18, 164, 124);
          ctx.fillStyle = gearCode === "D" ? "#34d399" : (gearCode === "R" ? "#fb7185" : "#fbbf24");
          ctx.font = "900 44px Inter, sans-serif";
          ctx.fillText(gearCode, 256, 62);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 12px Inter, sans-serif";
          ctx.fillText("AIR 8.6 BAR  •  TNSTC", 256, 86);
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

          // Update illuminated rocker switches + cabin lights
          this.syncSwitchesVisual(doorOpen);

          // Redraw live speedometer & RPM cluster at ~12 Hz for smooth needles & zero lag
          if (isPlayerBus && liveClusterCtx && (!this._lastDashDraw || (nowMs - this._lastDashDraw) > 80)) {
            this._lastDashDraw = nowMs || Date.now();
            var rpmNorm = Math.min(1, 0.16 + (kmh / 135) * 0.62 + (wantAcc ? 0.24 : 0));
            this.redrawCluster(kmh, rpmNorm, gearCode, !!doorOpen);
          }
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
      root.userData.spawnRealBusPassengers = spawnRealBusPassengers;
      root.userData.busAlloyWheels = spinningWheels;
      root.userData.steeringWheel = wheelPivot;
      root.add(interior);
    }
    function addGltfCarInterior(root) {
      var M = getSharedMaterials();
      var interior = new THREE.Group();
      interior.name = "SheruCarGlassInterior";
      var seatMat = getMat("glb_car_seat", function () {
        return new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.78, metalness: 0.06 });
      });
      var dash = new THREE.Mesh(
        getGeo("glb_car_dash", function () { return new THREE.BoxGeometry(1.32, 0.24, 0.36); }),
        M.darkTrim
      );
      dash.position.set(0, 0.84, 0.62);
      var steer = new THREE.Mesh(
        getGeo("glb_car_steer", function () { return new THREE.TorusGeometry(0.15, 0.022, 6, 14); }),
        M.darkTrim
      );
      steer.position.set(-0.36, 0.96, 0.42);
      steer.rotation.x = Math.PI * 0.38;
      var seatBackGeo = getGeo("glb_car_seat_back", function () { return new THREE.BoxGeometry(0.42, 0.56, 0.11); });
      interior.add(dash, steer);
      [0.06, -0.68].forEach(function (sz) {
        [-0.36, 0.36].forEach(function (sx) {
          var sb = new THREE.Mesh(seatBackGeo, seatMat);
          sb.position.set(sx, 0.92, sz);
          sb.rotation.x = -0.16;
          interior.add(sb);
        });
      });
      root.add(interior);
    }
    function prepareRealVehicle(source, kind, paintColor, isPlayerBus) {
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
      var hasPixelGlass = applyPerPixelGlassAndBusRecolor(model, kind);
      model.updateMatrixWorld(true);
      // Imported GLBs do not always name their exterior paint materials.
      // Recolour large lower body panels by their measured bounds as a fallback,
      // while explicitly excluding glazing, wheels, roof and trim.
      if (paintColor != null) {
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
      if (hasPixelGlass) {
        if (kind === "bus" || kind === "setc_coach") {
          addGltfBusInterior(root, !!isPlayerBus);
        } else if (isCarModel) {
          addGltfCarInterior(root);
        }
      }
      root.userData.realGltfVehicle = true;
      root.userData.vehicleKind = kind;
      root.userData.wheels = Array.isArray(root.userData.busAlloyWheels) ? root.userData.busAlloyWheels.slice() : [];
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
      var isCar = /^(car|sports_sedan|suv_bmw|suv_luxury|city_taxi|city_van|police_car|delivery_truck)$/.test(kind);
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
      // Do not attach floating synthetic mirror boxes onto tapered GLB shells;
      // showroom player cars now include flush door-mounted aerodynamic ORVMs.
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
    function replaceWithRealGltf(targetGroup, kind, keepWheelsRef, keepFrontSteersRef, paintColor, styleName, isPlayerBus) {
      if (!targetGroup) return;
      loadRealVehicle(kind).then(function (source) {
        // Clone per vehicle; never share a mutable scene graph or paint material.
        var ready = prepareRealVehicle(source, kind, paintColor, isPlayerBus);
        for (var i = targetGroup.children.length - 1; i >= 0; i--) targetGroup.remove(targetGroup.children[i]);
        targetGroup.add(ready);
        addPremiumVehicleFinish(targetGroup, ready, kind, styleName);
        targetGroup.userData = targetGroup.userData || {};
        targetGroup.userData.tnFleetApplied = true;
        targetGroup.userData.realGltfVehicle = true;
        targetGroup.userData.wheels = ready.userData.wheels;
        targetGroup.userData.frontSteers = ready.userData.frontSteers;
        targetGroup.userData.wheelRadius = ready.userData.wheelRadius;
        if (ready.userData.busDoors) {
          targetGroup.userData.busDoors = ready.userData.busDoors;
          if (typeof targetGroup.userData.desiredBusDoorOpen === "boolean") {
            ready.userData.busDoors.setOpen(targetGroup.userData.desiredBusDoorOpen);
          }
        }
        if (ready.userData.busCockpit) {
          targetGroup.userData.busCockpit = ready.userData.busCockpit;
        }
        if (ready.userData.spawnRealBusPassengers) {
          targetGroup.userData.spawnRealBusPassengers = ready.userData.spawnRealBusPassengers;
          if (typeof global !== "undefined" && global.sheruAvatarSystem) {
            ready.userData.spawnRealBusPassengers(global.sheruAvatarSystem);
          }
        }
        if (ready.userData.steeringWheel) {
          targetGroup.userData.steeringWheel = ready.userData.steeringWheel;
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

    function buildFleetWheel(radius, width, rimColorHex, hubColorHex, isDual) {
      var wg = new THREE.Group();
      var tireM = new THREE.MeshStandardMaterial({ color: 0x171a20, roughness: 0.88, metalness: 0.06 });
      var rimM = new THREE.MeshStandardMaterial({ color: rimColorHex || 0xd4dae2, roughness: 0.28, metalness: 0.72 });
      var hubM = new THREE.MeshStandardMaterial({ color: hubColorHex || 0x334155, roughness: 0.36, metalness: 0.55 });
      var offsets = isDual ? [-width * 0.54, width * 0.54] : [0];
      for (var oi = 0; oi < offsets.length; oi++) {
        var ox = offsets[oi];
        var tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 20), tireM);
        tire.rotation.z = Math.PI / 2;
        tire.position.x = ox;
        wg.add(tire);
        var rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width + 0.016, 16), rimM);
        rim.rotation.z = Math.PI / 2;
        rim.position.x = ox;
        wg.add(rim);
      }
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.26, (isDual ? width * 2.15 : width) + 0.045, 12), hubM);
      hub.rotation.z = Math.PI / 2;
      wg.add(hub);
      // 6 lug bolts around hub for real commercial depth
      for (var li = 0; li < 6; li++) {
        var ang = (li / 6) * Math.PI * 2;
        var lug = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.04, radius * 0.04, (isDual ? width * 2.16 : width) + 0.04, 6), rimM);
        lug.rotation.z = Math.PI / 2;
        lug.position.set(0, Math.sin(ang) * radius * 0.37, Math.cos(ang) * radius * 0.37);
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
          hornFreqs: [380, 475]
        }
      });
      mpv.name = "SheruKolliMPV";
      return mpv;
    }

    // 2. TRAVELLER — Ivory-White Force Tempo Traveller Indian Tourist Minibus (Kolli Hills Video 0:03-0:04)
    function buildKolliTraveller() {
      var root = new THREE.Group();
      root.name = "SheruForceTraveller";

      var bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f2ea, roughness: 0.24, metalness: 0.14, clearcoat: 0.78, clearcoatRoughness: 0.14 });
      var roofMat = new THREE.MeshStandardMaterial({ color: 0xf9f8f4, roughness: 0.34, metalness: 0.08 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.62, metalness: 0.18 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.92 });
      var stripeGreenMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35, metalness: 0.22 });
      var stripeGoldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.34, metalness: 0.35 });
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0x162635, transparent: true, opacity: 0.52, roughness: 0.06, metalness: 0.14, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var frontGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xa7cde0, transparent: true, opacity: 0.30, roughness: 0.05, metalness: 0.10, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var dashMat = new THREE.MeshStandardMaterial({ color: 0x1e232b, roughness: 0.72 });
      var seatMat = new THREE.MeshStandardMaterial({ color: 0x2a3b52, roughness: 0.76 });
      var headMat = new THREE.MeshBasicMaterial({ color: 0xfffce8 });
      var amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var tailMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

      // Lower chassis sill & step floor
      var floor = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.22, 5.45), trimMat);
      floor.position.set(0, 0.42, -0.04);
      root.add(floor);

      // Main lower boxy van body (z: -2.72 to +1.85)
      var lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.92, 4.62), bodyMat);
      lowerBody.position.set(0, 0.96, -0.40);
      root.add(lowerBody);

      // Iconic protruding Force Traveller van hood/nose (z: +1.85 to +2.80)
      var noseLower = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.72, 0.96), bodyMat);
      noseLower.position.set(0, 0.86, 2.34);
      root.add(noseLower);
      var hoodTop = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.20, 0.92), bodyMat);
      hoodTop.position.set(0, 1.24, 2.26);
      hoodTop.rotation.x = 0.20;
      root.add(hoodTop);

      // Front matte-black radiator grille + circular chrome Force emblem + headlights
      var grille = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.36, 0.08), trimMat);
      grille.position.set(0, 0.92, 2.81);
      root.add(grille);
      for (var gi = -2; gi <= 2; gi++) {
        var slat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.025, 0.09), chromeMat);
        slat.position.set(0, 0.92 + gi * 0.065, 2.82);
        root.add(slat);
      }
      var badgeRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 16), chromeMat);
      badgeRing.position.set(0, 0.92, 2.86);
      root.add(badgeRing);

      [-0.74, 0.74].forEach(function (hx) {
        var hBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), headMat);
        hBox.position.set(hx, 0.92, 2.81);
        var ind = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.09), amberMat);
        ind.position.set(hx + (hx < 0 ? -0.20 : 0.20), 0.92, 2.79);
        root.add(hBox, ind);
      });

      // Front & rear rugged black bumpers + yellow commercial HSRP plates
      var fBump = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.26, 0.26), trimMat);
      fBump.position.set(0, 0.48, 2.84);
      var rBump = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.26, 0.24), trimMat);
      rBump.position.set(0, 0.48, -2.76);
      root.add(fBump, rBump);

      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 38 T 4512", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), plateMat);
      fPlate.position.set(0, 0.48, 2.98);
      var rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), plateMat);
      rPlate.position.set(0, 0.72, -2.73);
      rPlate.rotation.y = Math.PI;
      root.add(fPlate, rPlate);

      // Iconic Emerald-Green & Gold-Amber Traveller Waist Stripes along both sides
      [-1, 1].forEach(function (side) {
        var stG = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.09, 4.54), stripeGreenMat);
        stG.position.set(side * 1.022, 1.18, -0.40);
        var stA = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.045, 4.54), stripeGoldMat);
        stA.position.set(side * 1.022, 1.09, -0.40);
        var bodySideRub = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.10, 4.46), trimMat);
        bodySideRub.position.set(side * 1.025, 0.68, -0.40);
        root.add(stG, stA, bodySideRub);

        // Tall panoramic side passenger windows + black rubber mullions
        var sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 4.30), glassMat);
        sideWin.position.set(side * 1.00, 1.76, -0.44);
        root.add(sideWin);
        [-2.58, -1.62, -0.58, 0.48, 1.18, 1.82].forEach(function (pz) {
          var pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.13), bodyMat);
          pillar.position.set(side * 1.00, 1.76, pz);
          root.add(pillar);
        });
        // Wheel arch cutouts
        [1.56, -1.58].forEach(function (wz) {
          var arch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 8, 16, Math.PI), trimMat);
          arch.rotation.y = Math.PI / 2;
          arch.position.set(side * 1.02, 0.42, wz);
          root.add(arch);
        });
        // Dual-arm black commercial wing mirrors
        var mArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.04), trimMat);
        mArm.position.set(side * 1.12, 1.62, 1.78);
        var mHead = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.14), trimMat);
        mHead.position.set(side * 1.24, 1.64, 1.78);
        root.add(mArm, mHead);
      });

      // Signature Stepped High-Roof Aero Shell + Rear AC Pod
      var roofBase = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 4.62), roofMat);
      roofBase.position.set(0, 2.24, -0.40);
      var highRoof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.28, 4.18), roofMat);
      highRoof.position.set(0, 2.48, -0.52);
      var roofNoseSlope = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.28, 0.72), roofMat);
      roofNoseSlope.position.set(0, 2.38, 1.68);
      roofNoseSlope.rotation.x = 0.42;
      var acPod = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.16, 1.38), roofMat);
      acPod.position.set(0, 2.66, -1.05);
      root.add(roofBase, highRoof, roofNoseSlope, acPod);

      // Rear twin doors + rear windows + vertical taillights
      var rearBack = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.62, 0.12), bodyMat);
      rearBack.position.set(0, 1.48, -2.68);
      var rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.66, 0.14), glassMat);
      rearGlass.position.set(0, 1.78, -2.69);
      var rearSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.60, 0.15), trimMat);
      rearSeam.position.set(0, 1.48, -2.70);
      root.add(rearBack, rearGlass, rearSeam);
      [-0.84, 0.84].forEach(function (tx) {
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.08), tailMat);
        tl.position.set(tx, 0.98, -2.72);
        var tAmb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.09), amberMat);
        tAmb.position.set(tx, 1.18, -2.72);
        root.add(tl, tAmb);
      });

      // Raked Front Windshield + Working Wipers
      var ws = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.84, 0.05), frontGlassMat);
      ws.position.set(0, 1.74, 1.88);
      ws.rotation.x = -0.28;
      root.add(ws);
      var wiperPivots = [];
      [-0.42, 0.36].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 1.36, 1.98);
        wp.rotation.x = -0.28;
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.025), trimMat);
        blade.position.set(0, 0.28, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // Interior Cabin: Dashboard, Rotating Steering Wheel, Driver Seat & 3 Rows of Tourist Benches
      var dash = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.42, 0.52), dashMat);
      dash.position.set(0, 1.24, 1.60);
      root.add(dash);
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.52, 1.44, 1.36);
      wheelPivot.rotation.x = 0.55;
      var swRim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.028, 8, 20), trimMat);
      var swBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.035, 0.03), trimMat);
      wheelPivot.add(swRim, swBar);
      root.add(wheelPivot);
      [1.04, 0.12, -0.78, -1.68].forEach(function (rz, rIdx) {
        var xs = rIdx === 0 ? [-0.52, 0.52] : [-0.56, 0.52];
        xs.forEach(function (sx) {
          var sCush = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.50), seatMat);
          sCush.position.set(sx, 0.88, rz);
          var sBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.12), seatMat);
          sBack.position.set(sx, 1.24, rz - 0.22);
          root.add(sCush, sBack);
        });
      });

      // 4 Commercial Wheels (Front Steerable + Rear Drive)
      var wheels = [];
      var frontSteers = [];
      [
        { x: -0.96, z: 1.56, front: true },
        { x: 0.96, z: 1.56, front: true },
        { x: -0.96, z: -1.58, front: false },
        { x: 0.96, z: -1.58, front: false }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.40, wp.z);
        var wMesh = buildFleetWheel(0.40, 0.24, 0xdbe2ea, 0x1e293b, false);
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
        vehicleDisplayName: "Force Traveller",
        vehicleSpecs: {
          key: "traveller",
          name: "Traveller",
          maxFwd: 48,
          maxRev: -15,
          accel: 27,
          brake: 58,
          turnRate: 1.72,
          camRadius: 10.2,
          camHeight: 1.95,
          eyeX: -0.52,
          eyeY: 1.78,
          eyeZ: 1.12,
          halfW: 1.06,
          halfL: 2.86,
          hornFreqs: [310, 390]
        }
      };
      return root;
    }

    // 3. MINI TRUCK — Cream-White Tata Ace / Chota Hathi Mini Pickup (Kolli Hills Video 0:05-0:06)
    function buildKolliMiniTruck() {
      var root = new THREE.Group();
      root.name = "SheruTataAceMiniTruck";

      var creamMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.28, metalness: 0.12, clearcoat: 0.65 });
      var chassisMat = new THREE.MeshStandardMaterial({ color: 0x1c2129, roughness: 0.72, metalness: 0.28 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x181c23, roughness: 0.65, metalness: 0.20 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.15, metalness: 0.90 });
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9fc6da, transparent: true, opacity: 0.34, roughness: 0.06, metalness: 0.12, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var seatMat = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.80 });
      var headMat = new THREE.MeshBasicMaterial({ color: 0xfffce6 });
      var amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var tailMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

      // Steel ladder frame rails
      [-0.44, 0.44].forEach(function (cx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 3.65), chassisMat);
        rail.position.set(cx, 0.42, -0.05);
        root.add(rail);
      });
      var fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.52), chassisMat);
      fuelTank.position.set(0.58, 0.42, -0.18);
      root.add(fuelTank);

      // Compact Cab-Over Forward Cabin (z: +0.52 to +1.88)
      var cabLower = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.76, 1.32), creamMat);
      cabLower.position.set(0, 0.88, 1.20);
      var cabBack = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.74, 0.12), creamMat);
      cabBack.position.set(0, 1.54, 0.58);
      var cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.12, 1.18), creamMat);
      cabRoof.position.set(0, 1.90, 1.10);
      root.add(cabLower, cabBack, cabRoof);

      // Side A/B pillars + side windows + wing mirrors
      [-1, 1].forEach(function (side) {
        var aPil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.10), creamMat);
        aPil.position.set(side * 0.73, 1.54, 1.66);
        aPil.rotation.x = -0.30;
        var bPil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.12), creamMat);
        bPil.position.set(side * 0.73, 1.54, 0.62);
        var sWin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.92), glassMat);
        sWin.position.set(side * 0.75, 1.54, 1.16);
        var mir = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.12), trimMat);
        mir.position.set(side * 0.88, 1.44, 1.66);
        var mirArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), trimMat);
        mirArm.position.set(side * 0.81, 1.42, 1.66);
        root.add(aPil, bPil, sWin, mir, mirArm);
      });

      // Sloped Front Windshield + Wipers
      var ws = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.68, 0.05), glassMat);
      ws.position.set(0, 1.55, 1.74);
      ws.rotation.x = -0.32;
      root.add(ws);
      var wiperPivots = [];
      [-0.32, 0.28].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 1.24, 1.84);
        wp.rotation.x = -0.32;
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.44, 0.02), trimMat);
        blade.position.set(0, 0.22, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // Signature Wide Black Tata Ace Front Fascia, Round Headlights & Bumper
      var fascia = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.34, 0.07), trimMat);
      fascia.position.set(0, 0.84, 1.86);
      var emblem = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 16), chromeMat);
      emblem.position.set(0, 0.86, 1.90);
      root.add(fascia, emblem);
      [-0.54, 0.54].forEach(function (hx) {
        var hl = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 14), headMat);
        hl.rotation.x = Math.PI / 2;
        hl.position.set(hx, 0.84, 1.88);
        var amb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.06), amberMat);
        amb.position.set(hx + (hx < 0 ? -0.15 : 0.15), 0.84, 1.87);
        root.add(hl, amb);
      });
      var fBump = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 0.18), trimMat);
      fBump.position.set(0, 0.46, 1.88);
      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 28 C 2048", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.12), plateMat);
      fPlate.position.set(0, 0.46, 1.98);
      root.add(fBump, fPlate);

      // Flatbed Open Cargo Deck with Iconic Slatted Tubular Metal Side Rails (z: -1.88 to +0.44)
      var bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 2.34), creamMat);
      bedFloor.position.set(0, 0.72, -0.72);
      root.add(bedFloor);
      // Lower solid drop-side skirts
      [-1, 1].forEach(function (side) {
        var lowerWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 2.32), creamMat);
        lowerWall.position.set(side * 0.75, 0.88, -0.72);
        root.add(lowerWall);
        // Horizontal tubular upper rails + vertical picket posts (matches Tata Ace slatted body in video!)
        [1.14, 1.32].forEach(function (ry) {
          var hRail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 2.32), creamMat);
          hRail.position.set(side * 0.75, ry, -0.72);
          root.add(hRail);
        });
        for (var pz = -1.84; pz <= 0.42; pz += 0.37) {
          var vPost = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.52, 0.045), creamMat);
          vPost.position.set(side * 0.75, 1.10, pz);
          root.add(vPost);
        }
      });
      // Rear tailgate + front cab-guard headboard
      var tailGate = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.34, 0.06), creamMat);
      tailGate.position.set(0, 0.90, -1.88);
      var headBoard = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 0.06), creamMat);
      headBoard.position.set(0, 1.06, 0.44);
      var rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.12), plateMat);
      rPlate.position.set(0, 0.56, -1.91);
      rPlate.rotation.y = Math.PI;
      root.add(tailGate, headBoard, rPlate);
      [-0.56, 0.56].forEach(function (tx) {
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.06), tailMat);
        tl.position.set(tx, 0.56, -1.90);
        root.add(tl);
      });

      // Cab interior + Rotating Steering Wheel
      var dash = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.36), trimMat);
      dash.position.set(0, 1.12, 1.54);
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.38, 1.28, 1.32);
      wheelPivot.rotation.x = 0.60;
      wheelPivot.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 18), trimMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.025), trimMat)
      );
      [-0.38, 0.38].forEach(function (sx) {
        var sc = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.44), seatMat);
        sc.position.set(sx, 0.84, 1.00);
        var sb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.10), seatMat);
        sb.position.set(sx, 1.14, 0.78);
        root.add(sc, sb);
      });
      root.add(dash, wheelPivot);

      // 4 Compact 12-inch Commercial Wheels
      var wheels = [];
      var frontSteers = [];
      [
        { x: -0.74, z: 1.18, front: true },
        { x: 0.74, z: 1.18, front: true },
        { x: -0.74, z: -1.16, front: false },
        { x: 0.74, z: -1.16, front: false }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.32, wp.z);
        var wMesh = buildFleetWheel(0.32, 0.18, 0xd8dee6, 0x334155, false);
        pivot.add(wMesh);
        root.add(pivot);
        wheels.push(wMesh);
        if (wp.front) frontSteers.push(pivot);
      });

      root.userData = {
        wheels: wheels,
        frontSteers: frontSteers,
        wheelRadius: 0.32,
        carDoors: createSimpleDoorAndWiperCtrl(wiperPivots, []),
        steeringWheel: wheelPivot,
        realGltfVehicle: true,
        tnFleetApplied: true,
        vehicleDisplayName: "Mini Truck (Ace)",
        vehicleSpecs: {
          key: "minitruck",
          name: "Mini Truck",
          maxFwd: 42,
          maxRev: -14,
          accel: 25,
          brake: 60,
          turnRate: 2.08,
          camRadius: 8.2,
          camHeight: 1.52,
          eyeX: -0.38,
          eyeY: 1.54,
          eyeZ: 1.10,
          halfW: 0.82,
          halfL: 1.98,
          hornFreqs: [410, 515]
        }
      };
      return root;
    }

    // 4. EICHER — Terracotta-Orange Medium Commercial Truck with Strapped Cargo (Kolli Hills Video 0:07 & 0:13)
    function buildKolliEicher() {
      var root = new THREE.Group();
      root.name = "SheruEicherTruck";

      var orangeMat = new THREE.MeshPhysicalMaterial({ color: 0xc95223, roughness: 0.30, metalness: 0.18, clearcoat: 0.62 });
      var whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.34, metalness: 0.10 });
      var chassisMat = new THREE.MeshStandardMaterial({ color: 0x191e26, roughness: 0.72, metalness: 0.32 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x151921, roughness: 0.62, metalness: 0.22 });
      var chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.92 });
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0x99c0d6, transparent: true, opacity: 0.32, roughness: 0.06, metalness: 0.12, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var cargoBoxMat = new THREE.MeshStandardMaterial({ color: 0xdfd8c4, roughness: 0.82 });
      var strapMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.74 });
      var headMat = new THREE.MeshBasicMaterial({ color: 0xfffce6 });
      var amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var tailMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

      // Heavy steel chassis frame + diesel tank + under-run bars
      [-0.56, 0.56].forEach(function (cx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 5.92), chassisMat);
        rail.position.set(cx, 0.56, -0.06);
        root.add(rail);
      });
      var tank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.08, 12), chassisMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(0.84, 0.56, -0.08);
      root.add(tank);

      // Boxy Tilt-Forward Eicher Cabin (z: +1.18 to +2.98)
      var cabLower = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.96, 1.78), orangeMat);
      cabLower.position.set(0, 1.24, 2.08);
      var cabBack = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.92, 0.14), orangeMat);
      cabBack.position.set(0, 2.12, 1.24);
      var cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 1.66), orangeMat);
      cabRoof.position.set(0, 2.58, 2.02);
      root.add(cabLower, cabBack, cabRoof);

      // Iconic White & Black Horizontal Cab Waist Stripe
      var wStripeF = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.13, 1.80), whiteMat);
      wStripeF.position.set(0, 1.44, 2.08);
      var bStripeF = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.06, 1.81), trimMat);
      bStripeF.position.set(0, 1.36, 2.08);
      root.add(wStripeF, bStripeF);

      // Tubular Steel Roof Safety Carrier Rack (exact match to Eicher in video 0:07!)
      var rackTop = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 1.42), orangeMat);
      rackTop.position.set(0, 2.86, 1.98);
      [-0.94, 0.94].forEach(function (rx) {
        [1.30, 2.66].forEach(function (rz) {
          var post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 8), orangeMat);
          post.position.set(rx, 2.72, rz);
          root.add(post);
        });
        var sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.42), orangeMat);
        sideBar.position.set(rx, 2.86, 1.98);
        root.add(sideBar);
      });
      root.add(rackTop);

      // Front Grille, Emblem, White Steel Bumper & Inset Headlights
      var grille = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.44, 0.08), trimMat);
      grille.position.set(0, 1.18, 2.97);
      var badge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.09), chromeMat);
      badge.position.set(0, 1.20, 2.99);
      badge.rotation.z = Math.PI / 4;
      root.add(grille, badge);

      var fBump = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.34, 0.24), whiteMat);
      fBump.position.set(0, 0.72, 2.98);
      root.add(fBump);
      [-0.78, 0.78].forEach(function (hx) {
        var hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headMat);
        hl.position.set(hx, 0.74, 3.09);
        var amb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), amberMat);
        amb.position.set(hx + (hx < 0 ? -0.22 : 0.22), 0.74, 3.09);
        root.add(hl, amb);
      });
      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 30 E 8821", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.15), plateMat);
      fPlate.position.set(0, 0.70, 3.12);
      root.add(fPlate);

      // Windshield, Pillars, Side Windows & Wipers
      var ws = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.82, 0.05), glassMat);
      ws.position.set(0, 2.10, 2.90);
      ws.rotation.x = -0.14;
      root.add(ws);
      [-1, 1].forEach(function (side) {
        var aP = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.90, 0.12), orangeMat);
        aP.position.set(side * 1.01, 2.10, 2.86);
        var sW = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.74, 1.38), glassMat);
        sW.position.set(side * 1.04, 2.10, 2.04);
        var mirArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.04), trimMat);
        mirArm.position.set(side * 1.16, 2.08, 2.82);
        var mir = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.16), trimMat);
        mir.position.set(side * 1.28, 2.08, 2.82);
        root.add(aP, sW, mirArm, mir);
      });
      var wiperPivots = [];
      [-0.44, 0.44].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 1.72, 2.96);
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.54, 0.025), trimMat);
        blade.position.set(0, 0.27, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // Corrugated Terracotta-Orange Steel Cargo Deck + Strapped Cargo Crates (Video 0:13!)
      var bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.14, 4.18), orangeMat);
      bedFloor.position.set(0, 0.96, -1.04);
      root.add(bedFloor);
      [-1, 1].forEach(function (side) {
        var wall = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.86, 4.16), orangeMat);
        wall.position.set(side * 1.05, 1.44, -1.04);
        root.add(wall);
        // Structural vertical steel ribs along cargo wall
        for (var rz = -3.02; rz <= 0.98; rz += 0.66) {
          var rib = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.90, 0.07), orangeMat);
          rib.position.set(side * 1.06, 1.44, rz);
          root.add(rib);
        }
      });
      var frontBulk = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.18, 0.10), orangeMat);
      frontBulk.position.set(0, 1.60, 1.02);
      var rearGate = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.86, 0.10), orangeMat);
      rearGate.position.set(0, 1.44, -3.10);
      var rearBoardTex = makeCommercialSignTex("#c95223", "#facc15", "TN CARGO EXPRESS", "SOUND HORN • KEEP DISTANCE", "#ffffff", "#fef08a");
      var rearBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 0.62), new THREE.MeshBasicMaterial({ map: rearBoardTex }));
      rearBoard.position.set(0, 1.44, -3.16);
      rearBoard.rotation.y = Math.PI;
      root.add(frontBulk, rearGate, rearBoard);

      // Neatly stacked & green-strapped cargo bundles inside the Eicher bed
      for (var cr = 0; cr < 3; cr++) {
        var cz = 0.25 - cr * 1.24;
        var crate = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.82, 1.08), cargoBoxMat);
        crate.position.set(0, 1.44, cz);
        var strap1 = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.85, 0.08), strapMat);
        strap1.position.set(0, 1.45, cz - 0.26);
        var strap2 = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.85, 0.08), strapMat);
        strap2.position.set(0, 1.45, cz + 0.26);
        root.add(crate, strap1, strap2);
      }

      // Rear taillights & steel bumper
      var rBump = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.20, 0.18), trimMat);
      rBump.position.set(0, 0.62, -3.14);
      root.add(rBump);
      [-0.78, 0.78].forEach(function (tx) {
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), tailMat);
        tl.position.set(tx, 0.64, -3.22);
        root.add(tl);
      });

      // Interior Cab + Big Steering Wheel
      var dash = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.42, 0.44), trimMat);
      dash.position.set(0, 1.56, 2.66);
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.56, 1.78, 2.38);
      wheelPivot.rotation.x = 0.68;
      wheelPivot.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 20), trimMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.03), trimMat)
      );
      root.add(dash, wheelPivot);

      // Heavy Commercial Wheels (Single Front Steer + Dual Rear Drive Wheels)
      var wheels = [];
      var frontSteers = [];
      [
        { x: -1.02, z: 2.08, front: true, dual: false },
        { x: 1.02, z: 2.08, front: true, dual: false },
        { x: -0.94, z: -1.62, front: false, dual: true },
        { x: 0.94, z: -1.62, front: false, dual: true }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.46, wp.z);
        var wMesh = buildFleetWheel(0.46, 0.22, 0xcbd5e1, 0x1e293b, wp.dual);
        pivot.add(wMesh);
        root.add(pivot);
        wheels.push(wMesh);
        if (wp.front) frontSteers.push(pivot);
      });

      root.userData = {
        wheels: wheels,
        frontSteers: frontSteers,
        wheelRadius: 0.46,
        carDoors: createSimpleDoorAndWiperCtrl(wiperPivots, []),
        steeringWheel: wheelPivot,
        realGltfVehicle: true,
        tnFleetApplied: true,
        vehicleDisplayName: "Eicher Cargo Truck",
        vehicleSpecs: {
          key: "eicher",
          name: "Eicher",
          maxFwd: 44,
          maxRev: -14,
          accel: 23,
          brake: 54,
          turnRate: 1.62,
          camRadius: 11.4,
          camHeight: 2.20,
          eyeX: -0.56,
          eyeY: 2.14,
          eyeZ: 2.08,
          halfW: 1.12,
          halfL: 3.16,
          hornFreqs: [260, 330, 415]
        }
      };
      return root;
    }

    // 5. LORRY — Classic Indian 10-Wheeler Heavy Goods Carrier (Kolli Hills Video 0:08 & 0:25)
    function buildKolliLorry() {
      var root = new THREE.Group();
      root.name = "SheruIndian10WheelerLorry";

      var orangeMat = new THREE.MeshPhysicalMaterial({ color: 0xc9521b, roughness: 0.30, metalness: 0.16, clearcoat: 0.62 });
      var greenMat = new THREE.MeshPhysicalMaterial({ color: 0x166534, roughness: 0.30, metalness: 0.18, clearcoat: 0.60 });
      var creamMat = new THREE.MeshStandardMaterial({ color: 0xf4efe1, roughness: 0.34, metalness: 0.10 });
      var goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.30, metalness: 0.48 });
      var purpleTrimMat = new THREE.MeshStandardMaterial({ color: 0x6b21a8, roughness: 0.36, metalness: 0.24 });
      var chassisMat = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.72, metalness: 0.30 });
      var trimMat = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.65 });
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9cc2d6, transparent: true, opacity: 0.32, roughness: 0.06, metalness: 0.12, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide });
      var headMat = new THREE.MeshBasicMaterial({ color: 0xfffce6 });
      var amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      var tailMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

      // Heavy 10-wheeler steel ladder chassis + side fuel tank + air tanks
      [-0.60, 0.60].forEach(function (cx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 7.55), chassisMat);
        rail.position.set(cx, 0.62, -0.05);
        root.add(rail);
      });
      var fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 1.38), chassisMat);
      fuelTank.position.set(0.88, 0.64, 0.44);
      root.add(fuelTank);

      // Iconic Hand-Built Indian Lorry Cabin (Orange Upper + Emerald-Green Doors + Cream-White Nose, z: +1.75 to +3.72)
      var cabBase = new THREE.Mesh(new THREE.BoxGeometry(2.32, 1.12, 1.96), greenMat);
      cabBase.position.set(0, 1.46, 2.74);
      var cabUpperBack = new THREE.Mesh(new THREE.BoxGeometry(2.32, 1.12, 0.84), orangeMat);
      cabUpperBack.position.set(0, 2.48, 2.18);
      var cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.16, 1.92), orangeMat);
      cabRoof.position.set(0, 3.04, 2.72);
      root.add(cabBase, cabUpperBack, cabRoof);

      // Cream-White Front Lower Nose Fascia + Purple/Gold Decorative Trim + Twin Grille Vents + 4 Headlights!
      var frontMask = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.94, 0.12), creamMat);
      frontMask.position.set(0, 1.38, 3.70);
      var purpleBand = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.14), purpleTrimMat);
      purpleBand.position.set(0, 0.96, 3.71);
      var goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 0.14), goldTrimMat);
      goldBand.position.set(0, 1.88, 3.71);
      root.add(frontMask, purpleBand, goldBand);

      // Twin Black Slatted Grille Intakes
      [1.26, 1.56].forEach(function (gy) {
        var vent = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.18, 0.15), trimMat);
        vent.position.set(0, gy, 3.72);
        root.add(vent);
      });
      // Quad Rectangular Headlamps + Amber Turn Indicators
      [-0.86, -0.62, 0.62, 0.86].forEach(function (hx) {
        var hl = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.10), headMat);
        hl.position.set(hx, 1.24, 3.76);
        root.add(hl);
      });
      [-1.04, 1.04].forEach(function (ax) {
        var ind = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.10), amberMat);
        ind.position.set(ax, 1.54, 3.75);
        root.add(ind);
      });

      // Heavy Painted Steel Bumper + Yellow Commercial Plate
      var fBump = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.30, 0.26), creamMat);
      fBump.position.set(0, 0.78, 3.78);
      var plateMat = new THREE.MeshBasicMaterial({ map: makeCommercialSignTex("#facc15", "#0f172a", "TN 34 L 9077", "", "#0f172a"), side: THREE.DoubleSide });
      var fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.16), plateMat);
      fPlate.position.set(0, 0.78, 3.92);
      root.add(fBump, fPlate);

      // Iconic Elevated "GOODS CARRIER • ALL INDIA PERMIT" Crown Board + Orange Sun-Visor!
      var crownBox = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.44, 0.56), orangeMat);
      crownBox.position.set(0, 3.30, 3.22);
      var crownTex = makeCommercialSignTex("#f8f5ec", "#c9521b", "GOODS CARRIER", "ALL INDIA PERMIT • TAMIL NADU", "#9a3412", "#166534");
      var crownFace = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 0.36), new THREE.MeshBasicMaterial({ map: crownTex }));
      crownFace.position.set(0, 3.30, 3.51);
      var visor = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.18, 0.34), orangeMat);
      visor.position.set(0, 2.94, 3.74);
      visor.rotation.x = 0.28;
      root.add(crownBox, crownFace, visor);

      // Split Front Windshield + Wipers + Side Windows + Tall Commercial Mirrors
      var ws = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.88, 0.05), glassMat);
      ws.position.set(0, 2.42, 3.66);
      var wsBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.90, 0.07), orangeMat);
      wsBar.position.set(0, 2.42, 3.68);
      root.add(ws, wsBar);
      [-1, 1].forEach(function (side) {
        var aP = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.02, 0.14), orangeMat);
        aP.position.set(side * 1.10, 2.44, 3.64);
        var sWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 1.04), glassMat);
        sWin.position.set(side * 1.14, 2.42, 3.12);
        var mirArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.04), trimMat);
        mirArm.position.set(side * 1.28, 2.48, 3.58);
        var mir = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.18), trimMat);
        mir.position.set(side * 1.42, 2.42, 3.58);
        root.add(aP, sWin, mirArm, mir);
      });
      var wiperPivots = [];
      [-0.50, 0.50].forEach(function (wx) {
        var wp = new THREE.Group();
        wp.position.set(wx, 2.00, 3.72);
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 0.03), trimMat);
        blade.position.set(0, 0.29, 0);
        wp.add(blade);
        root.add(wp);
        wiperPivots.push(wp);
      });

      // High-Walled Multi-Axle Indian Timber/Steel Cargo Body (z: -3.82 to +1.64)
      var cargoFloor = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.16, 5.46), orangeMat);
      cargoFloor.position.set(0, 1.12, -1.09);
      root.add(cargoFloor);
      [-1, 1].forEach(function (side) {
        // Lower solid painted orange skirt + Upper cream-white & green slatted boards (exact match to 0:08 & 0:25!)
        var lowWall = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.78, 5.44), orangeMat);
        lowWall.position.set(side * 1.14, 1.56, -1.09);
        var midBand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 5.44), creamMat);
        midBand.position.set(side * 1.14, 2.16, -1.09);
        var topRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 5.44), greenMat);
        topRail.position.set(side * 1.14, 2.50, -1.09);
        root.add(lowWall, midBand, topRail);
        // Heavy vertical side structural stake ribs
        for (var rz = -3.76; rz <= 1.58; rz += 0.66) {
          var rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.46, 0.08), orangeMat);
          rib.position.set(side * 1.15, 1.90, rz);
          root.add(rib);
        }
        // Mudguards & black hanging mudflaps behind tandem axles
        var mud = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.05), trimMat);
        mud.position.set(side * 0.94, 0.48, -3.48);
        root.add(mud);
      });
      var frontBulk = new THREE.Mesh(new THREE.BoxGeometry(2.34, 1.58, 0.12), orangeMat);
      frontBulk.position.set(0, 1.92, 1.62);
      var rearGate = new THREE.Mesh(new THREE.BoxGeometry(2.34, 1.44, 0.12), orangeMat);
      rearGate.position.set(0, 1.88, -3.80);
      var rearArtTex = makeCommercialSignTex("#166534", "#facc15", "SOUND HORN • OK TATA", "KEEP DISTANCE • TN 34 L 9077", "#fef08a", "#ffffff");
      var rearArt = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 0.92), new THREE.MeshBasicMaterial({ map: rearArtTex }));
      rearArt.position.set(0, 1.88, -3.87);
      rearArt.rotation.y = Math.PI;
      root.add(frontBulk, rearGate, rearArt);

      // Rear steel bumper & tail lamp clusters
      var rBump = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.24, 0.20), trimMat);
      rBump.position.set(0, 0.72, -3.82);
      root.add(rBump);
      [-0.86, 0.86].forEach(function (tx) {
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), tailMat);
        tl.position.set(tx, 0.74, -3.92);
        root.add(tl);
      });

      // Cab Interior: Dashboard, Big Commercial Steering Wheel & Rear Sleeper Bunk (Video 0:26!)
      var dash = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.46, 0.48), trimMat);
      dash.position.set(0, 1.84, 3.38);
      var sleeperBunk = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.18, 0.72), new THREE.MeshStandardMaterial({ color: 0x9f3f53, roughness: 0.84 }));
      sleeperBunk.position.set(0, 1.52, 2.18);
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.62, 2.08, 3.06);
      wheelPivot.rotation.x = 0.72;
      wheelPivot.add(
        new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.034, 8, 20), trimMat),
        new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.03), trimMat)
      );
      root.add(dash, sleeperBunk, wheelPivot);

      // Authentic 3-Axle 10-Wheeler Wheel Assemblies with Iconic Orange Painted Hubs!
      var wheels = [];
      var frontSteers = [];
      [
        { x: -1.10, z: 2.66, front: true, dual: false },
        { x: 1.10, z: 2.66, front: true, dual: false },
        { x: -0.96, z: -1.56, front: false, dual: true },
        { x: 0.96, z: -1.56, front: false, dual: true },
        { x: -0.96, z: -2.74, front: false, dual: true },
        { x: 0.96, z: -2.74, front: false, dual: true }
      ].forEach(function (wp) {
        var pivot = new THREE.Group();
        pivot.position.set(wp.x, 0.50, wp.z);
        var wMesh = buildFleetWheel(0.50, 0.23, 0xd96226, 0x9a3412, wp.dual);
        pivot.add(wMesh);
        root.add(pivot);
        wheels.push(wMesh);
        if (wp.front) frontSteers.push(pivot);
      });

      root.userData = {
        wheels: wheels,
        frontSteers: frontSteers,
        wheelRadius: 0.50,
        carDoors: createSimpleDoorAndWiperCtrl(wiperPivots, []),
        steeringWheel: wheelPivot,
        realGltfVehicle: true,
        tnFleetApplied: true,
        vehicleDisplayName: "10-Wheeler Lorry",
        vehicleSpecs: {
          key: "lorry",
          name: "Lorry",
          maxFwd: 40,
          maxRev: -12,
          accel: 20,
          brake: 50,
          turnRate: 1.48,
          camRadius: 13.4,
          camHeight: 2.55,
          eyeX: -0.62,
          eyeY: 2.48,
          eyeZ: 2.86,
          halfW: 1.22,
          halfL: 3.96,
          hornFreqs: [185, 232, 294]
        }
      };
      return root;
    }

    function upgradePlayerCar(carGroup, carWheelsRef, colorHex, carFrontSteersRef, styleName) {
      var style = styleName || "mpv";
      var mesh = null;
      if (style === "traveller") {
        mesh = buildKolliTraveller();
      } else if (style === "minitruck") {
        mesh = buildKolliMiniTruck();
      } else if (style === "eicher") {
        mesh = buildKolliEicher();
      } else if (style === "lorry") {
        mesh = buildKolliLorry();
      } else if (style === "mpv") {
        mesh = buildKolliMPV();
      } else {
        // Mahindra XUV 7XO Champagne Silver SUV fallback/option
        var paintColor = style === "benz_suv" ? 0xd2c9bc : (colorHex || 0xc8beb1);
        mesh = buildShowroomPlayerCar({ style: style, color: paintColor, plate: "TN 09 CX 4488", displayName: "Mahindra XUV 7XO" });
      }
      if (carGroup && carGroup.userData) carGroup.userData.tnFleetApplied = false;
      swapVehicleModel(carGroup, mesh, carWheelsRef, carFrontSteersRef);
      if (carGroup) {
        carGroup.userData = carGroup.userData || {};
        carGroup.userData.vehicleKind = style;
        carGroup.userData.vehicleDisplayName = mesh.userData.vehicleDisplayName || style;
        carGroup.userData.vehicleSpecs = mesh.userData.vehicleSpecs || null;
        carGroup.userData.realGltfVehicle = true;
        carGroup.userData.tnFleetApplied = true;
        carGroup.userData.carDoors = mesh.userData.carDoors;
        carGroup.userData.steeringWheel = mesh.userData.steeringWheel;
        if (typeof carGroup.userData.desiredCarDoorOpen === "boolean" && mesh.userData.carDoors) {
          mesh.userData.carDoors.setOpen(carGroup.userData.desiredCarDoorOpen);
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

    function upgradePlayerSetcBus(busGroup) {
      // Replace the boxy procedural bus with the authentic Tamil Nadu TNSTC / SETC bus
      // featuring functional driver cabin, live gauges/controls, and real 3D human passengers!
      var mesh = buildRealSetcBus("CHENNAI ↔ KANYAKUMARI", "TN 01 AN 6753");
      swapVehicleModel(busGroup, mesh, null);
      replaceWithRealGltf(busGroup, "setc_coach", null, null, null, "tnstc_player", true);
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
