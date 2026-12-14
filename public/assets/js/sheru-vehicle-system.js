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

    function markSharedResource(res) {
      if (res) {
        res.userData = res.userData || {};
        res.userData.__sheruShared = true;
      }
      return res;
    }

    // Automatically mark every cached texture as shared so disposeVehicleHierarchy
    // can safely free 100% of unshared procedural CanvasTextures without breaking cache hits.
    var _rawTexCacheSet = texCache.set.bind(texCache);
    texCache.set = function (k, v) {
      markSharedResource(v);
      return _rawTexCacheSet(k, v);
    };

    function getEngineQuality() {
      if (global.SheruEngine && typeof global.SheruEngine.getQualityConfig === "function") {
        return global.SheruEngine.getQualityConfig();
      }
      return null;
    }

    function makeScaledCanvas(logicalW, logicalH) {
      if (global.SheruEngine && typeof global.SheruEngine.createOptimalCanvas === "function") {
        return global.SheruEngine.createOptimalCanvas(logicalW, logicalH);
      }
      var c = document.createElement("canvas");
      c.width = logicalW;
      c.height = logicalH;
      return { canvas: c, ctx: c.getContext("2d"), scale: 1 };
    }

    function getGeo(key, factory) {
      if (!geoCache[key]) geoCache[key] = markSharedResource(factory());
      return geoCache[key];
    }

    function getMat(key, factory) {
      if (!matCache[key]) matCache[key] = markSharedResource(factory());
      return matCache[key];
    }

    function getTex(key, factory) {
      if (!texCache.has(key)) texCache.set(key, markSharedResource(factory()));
      return texCache.get(key);
    }

    // Cleanly dispose detached vehicle hierarchies: frees rigged bus passenger/co-pilot
    // avatar instances and ALL unshared GPU geometries, materials, and texture maps.
    function disposeVehicleHierarchy(rootObj) {
      if (!rootObj) return;
      if (global.SheruEngine && typeof global.SheruEngine.disposeObject3D === "function") {
        global.SheruEngine.disposeObject3D(rootObj);
        return;
      }
      var mapSlots = ["map", "emissiveMap", "roughnessMap", "metalnessMap", "normalMap", "bumpMap", "alphaMap", "aoMap", "lightMap", "specularMap"];
      rootObj.traverse(function (node) {
        if (node.userData && Array.isArray(node.userData.realBusPassengers)) {
          var paxList = node.userData.realBusPassengers;
          for (var pi = 0; pi < paxList.length; pi++) {
            var h = paxList[pi];
            if (h && typeof h.dispose === "function") {
              try { h.dispose(); } catch (e) {}
            }
          }
          node.userData.realBusPassengers = null;
        }
        if (!node.isMesh && !node.isLine && !node.isPoints && !node.isSprite) return;
        if (node.geometry && (!node.geometry.userData || !node.geometry.userData.__sheruShared)) {
          try { node.geometry.dispose(); } catch (e) {}
        }
        var mats = Array.isArray(node.material) ? node.material : (node.material ? [node.material] : []);
        for (var mi = 0; mi < mats.length; mi++) {
          var m = mats[mi];
          if (!m || (m.userData && m.userData.__sheruShared)) continue;
          for (var si = 0; si < mapSlots.length; si++) {
            var t = m[mapSlots[si]];
            if (t && typeof t.dispose === "function" && (!t.userData || !t.userData.__sheruShared)) {
              try { t.dispose(); } catch (e) {}
            }
          }
          try { m.dispose(); } catch (e) {}
        }
      });
    }

    function getSharedMaterials() {
      return {
        tire: getMat("tire", function () { return new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.90, metalness: 0.05 }); }),
        rim: getMat("rim", function () { return new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.24, metalness: 0.85 }); }),
        rimDark: getMat("rimDark", function () { return new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 }); }),
        chrome: getMat("chrome", function () { return new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.92 }); }),
        darkTrim: getMat("darkTrim", function () { return new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65, metalness: 0.18 }); }),
        // Alpha-blended clearcoat glass (avoids Three.js transmission full-scene second GPU render pass every frame!)
        glass: getMat("glass", function () { return new THREE.MeshPhysicalMaterial({ color: 0xb9e7f7, roughness: 0.06, metalness: 0.02, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.20, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.25 }); }),
        glassBlue: getMat("glassBlue", function () { return new THREE.MeshPhysicalMaterial({ color: 0x9fd8ef, roughness: 0.08, metalness: 0.02, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }); }),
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

      // Dark reflective sun-control cooling glass (non-transparent smoked emerald-charcoal tint)
      var coolGrad = ctx.createLinearGradient(44, 44, 44, 178);
      coolGrad.addColorStop(0, "#050d11");
      coolGrad.addColorStop(0.32, "#0d242a");
      coolGrad.addColorStop(0.68, "#08191e");
      coolGrad.addColorStop(1, "#040a0e");
      ctx.fillStyle = coolGrad;
      ctx.fillRect(44, 44, 424, 134);
      // Glossy diagonal cooling-film sky reflection bands
      ctx.save();
      ctx.beginPath();
      ctx.rect(44, 44, 424, 134);
      ctx.clip();
      ctx.fillStyle = "rgba(148, 226, 235, 0.14)";
      ctx.beginPath();
      ctx.moveTo(95, 44); ctx.lineTo(185, 44); ctx.lineTo(115, 178); ctx.lineTo(25, 178);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(186, 230, 253, 0.08)";
      ctx.beginPath();
      ctx.moveTo(215, 44); ctx.lineTo(252, 44); ctx.lineTo(182, 178); ctx.lineTo(145, 178);
      ctx.closePath(); ctx.fill();
      ctx.restore();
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
        return new THREE.MeshStandardMaterial({ map: makeBusRearTex("setc"), roughness: 0.24, metalness: 0.22 });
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
        return new THREE.MeshStandardMaterial({ map: makeBusRearTex(isPinkTown ? "pink" : "blue"), roughness: 0.26, metalness: 0.20 });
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
        var oldChild = targetGroup.children[i];
        targetGroup.remove(oldChild);
        disposeVehicleHierarchy(oldChild);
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
          // Tag cached GLTF source geometries & materials as shared so per-vehicle disposal never frees shared buffers
          gltf.scene.traverse(function (n) {
            if (n.geometry) markSharedResource(n.geometry);
            if (n.material) {
              var ms = Array.isArray(n.material) ? n.material : [n.material];
              for (var k = 0; k < ms.length; k++) markSharedResource(ms[k]);
            }
          });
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
    var uvZoneMaskCache = new Map();
    var ormSampleCache = new Map();
    var vehicleBaseAtlasCache = new Map();
    var vehicleGlassAlphaCache = new Map();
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
      if (!origGeo) return null;
      var zKey = (origGeo.uuid || "g") + "|" + kind + "|" + (flipY ? "1" : "0") + "|" + maskSize;
      if (uvZoneMaskCache.has(zKey)) return uvZoneMaskCache.get(zKey);
      var pos = origGeo.attributes && origGeo.attributes.position;
      var uv = origGeo.attributes && origGeo.attributes.uv;
      var nrm = origGeo.attributes && origGeo.attributes.normal;
      var idxAttr = origGeo.index;
      if (!pos || !uv || !nrm || !idxAttr) { uvZoneMaskCache.set(zKey, null); return null; }
      if (!origGeo.boundingBox) origGeo.computeBoundingBox();
      var bb = origGeo.boundingBox;
      var yMin = bb.min.y;
      var ySpan = bb.max.y - yMin;
      var zMin = bb.min.z;
      var zSpan = bb.max.z - zMin;
      var zMid = (bb.min.z + bb.max.z) * 0.5;
      var xMid = (bb.min.x + bb.max.x) * 0.5;
      if (!isFinite(ySpan) || ySpan <= 0.0001 || !isFinite(zSpan) || zSpan <= 0.0001) { uvZoneMaskCache.set(zKey, null); return null; }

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
      if (!isBusKind && !isLuxurySuv && !isDarkSuv) { uvZoneMaskCache.set(zKey, null); return null; }

      var canvas = document.createElement("canvas");
      canvas.width = maskSize;
      canvas.height = maskSize;
      var ctx = canvas.getContext("2d", { willReadFrequently: true });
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
      if (zoneTris < 30) { uvZoneMaskCache.set(zKey, null); return null; }
      var zRes = { data: ctx.getImageData(0, 0, maskSize, maskSize).data, size: maskSize };
      uvZoneMaskCache.set(zKey, zRes);
      return zRes;
    }
    function sampleOrmRoughness(roughTex, size) {
      if (!roughTex || !roughTex.image) return null;
      var oKey = (roughTex.uuid || "orm") + "|" + size;
      if (ormSampleCache.has(oKey)) return ormSampleCache.get(oKey);
      var img = roughTex.image;
      var sw = img.naturalWidth || img.videoWidth || img.width || 0;
      var sh = img.naturalHeight || img.videoHeight || img.height || 0;
      if (!sw || !sh) return null;
      try {
        var canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        var res = { data: ctx.getImageData(0, 0, size, size).data, size: size };
        ormSampleCache.set(oKey, res);
        return res;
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
      { id: "sheru_black", name: "Sheru Obsidian Black", hex: 0x090c12, css: "#090c12", rgb: [10, 13, 19], curtain: 0xe7d8c3, isLight: false, isDark: true },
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
        : (busVariant === "aries_tourist"
          ? 0xdce2e8
          : (busVariant === "kerala_white_dj"
            ? 0xf8fafc
            : ((busVariant === "sheru_travels" || busVariant === "dj_mass_coach")
              ? 0x090c12
              : (busVariant === "volvo_private"
                ? 0xdc1420
                : (busVariant === "tnstc_yellow_local"
                  ? 0xf5c410
                  : (busVariant === "tnstc_blue_covai"
                    ? 0x5b8be6
                    : (busVariant === "volvo_tn" ? 0x921424 : 0x1056b6)))))));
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
        curtain: busVariant === "aries_tourist" ? 0x991b1b : (busVariant === "kerala_white_dj" ? 0x1e3a8a : (busVariant === "dj_mass_coach" ? 0x9d174d : (busVariant === "sheru_travels" ? 0xe7d8c3 : (busVariant === "volvo_tn" ? 0x881337 : (busVariant === "volvo_private" ? 0x7f1d1d : 0x1d4ed8))))),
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
        var eq = getEngineQuality();
        var maxDim = eq ? Math.min(eq.maxCanvasDim || 1024, isMobile ? 768 : 2048) : (isMobile ? 768 : 2048);
        var scale = Math.min(1, maxDim / Math.max(srcW, srcH));
        var w = Math.max(1, Math.round(srcW * scale));
        var h = Math.max(1, Math.round(srcH * scale));

        var opaqueCanvas = document.createElement("canvas");
        opaqueCanvas.width = w;
        opaqueCanvas.height = h;
        var oCtx = opaqueCanvas.getContext("2d", { willReadFrequently: true });

        var baseKey = kind + ":" + w + "x" + h + ":" + (origTex.uuid || "tex") + ":" + (origGeo ? origGeo.uuid : "geo");
        var base = vehicleBaseAtlasCache.get(baseKey);
        var oImgData;
        var data;
        var rawGlass;
        var rawDoor;
        var glassPxCount;
        var doorPxCount;

        if (!base) {
          oCtx.drawImage(img, 0, 0, w, h);
          var srcImgData = oCtx.getImageData(0, 0, w, h);
          var srcData = srcImgData.data;

          var zoneSize = 512;
          var zone = buildUvWindowZoneMask(origGeo, kind, !!origTex.flipY, zoneSize);
          var ormSample = mat.roughnessMap ? sampleOrmRoughness(mat.roughnessMap, zoneSize) : null;
          rawGlass = new Uint8Array(w * h);
          rawDoor = new Uint8Array(w * h);
          glassPxCount = 0;
          doorPxCount = 0;

          for (var y = 0; y < h; y++) {
            var zy = Math.min(zoneSize - 1, Math.floor((y * zoneSize) / h));
            var rowBase = y * w;
            var zRowBase = zy * zoneSize;
            for (var x = 0; x < w; x++) {
              var idx = rowBase + x;
              var p = idx * 4;
              var r = srcData[p];
              var g = srcData[p + 1];
              var b = srcData[p + 2];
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
                rawDoor[idx] = 1;
                doorPxCount++;
                continue;
              }

              if (isFrontZone || isSideZone) {
                var rough = ormSample ? ormSample.data[zOff + 1] : 80;
                if (isBusKind) {
                  isGlassPx = lum < 80 && spread < 26 && rough < 138;
                } else if (isLuxurySuv) {
                  // Only mark genuinely pitch-dark glossy glass pixels — NEVER punch transparent holes into silver/white roofs & pillars!
                  isGlassPx = lum < 54 && spread < 18 && rough < 115;
                } else if (isDarkSuv) {
                  isGlassPx = lum < 52 && spread < 18 && rough < 115;
                }
              }

              if (isGlassPx) {
                rawGlass[idx] = isFrontZone ? 2 : 1;
                glassPxCount++;
              }
            }
          }

          // O(1)-per-pixel separable sliding-window morphological closing + majority smoothing for cars/SUVs
          if (!isBusKind && glassPxCount > 400) {
            var radClose = Math.max(2, Math.round(w / 256));
            var tmpA = new Uint8Array(w * h);
            var tmpB = new Uint8Array(w * h);
            var colNz1 = new Int32Array(w);
            var colNz2 = new Int32Array(w);
            var colZero = new Int32Array(w);

            // 1a. Horizontal dilate (O(1) sliding window)
            for (var dy = 0; dy < h; dy++) {
              var dRow = dy * w;
              var nz1 = 0, nz2 = 0;
              var initEnd = Math.min(w - 1, radClose);
              for (var ix = 0; ix <= initEnd; ix++) {
                var iv = rawGlass[dRow + ix];
                if (iv === 2) nz2++; else if (iv === 1) nz1++;
              }
              for (var dx = 0; dx < w; dx++) {
                var curV = rawGlass[dRow + dx];
                tmpA[dRow + dx] = curV ? curV : (nz2 > 0 ? 2 : (nz1 > 0 ? 1 : 0));
                var rmX = dx - radClose;
                if (rmX >= 0) {
                  var rv = rawGlass[dRow + rmX];
                  if (rv === 2) nz2--; else if (rv === 1) nz1--;
                }
                var addX = dx + radClose + 1;
                if (addX < w) {
                  var av = rawGlass[dRow + addX];
                  if (av === 2) nz2++; else if (av === 1) nz1++;
                }
              }
            }
            // 1b. Vertical dilate (cache-coherent row-wise sliding window)
            var vInitEnd = Math.min(h - 1, radClose);
            for (var iy = 0; iy <= vInitEnd; iy++) {
              var iRow = iy * w;
              for (var cx = 0; cx < w; cx++) {
                var vv = tmpA[iRow + cx];
                if (vv === 2) colNz2[cx]++; else if (vv === 1) colNz1[cx]++;
              }
            }
            for (var dy2 = 0; dy2 < h; dy2++) {
              var dRow2 = dy2 * w;
              for (var dx2 = 0; dx2 < w; dx2++) {
                var curV2 = tmpA[dRow2 + dx2];
                tmpB[dRow2 + dx2] = curV2 ? curV2 : (colNz2[dx2] > 0 ? 2 : (colNz1[dx2] > 0 ? 1 : 0));
              }
              var rmY = dy2 - radClose;
              if (rmY >= 0) {
                var rmRow = rmY * w;
                for (var rcx = 0; rcx < w; rcx++) {
                  var rmv = tmpA[rmRow + rcx];
                  if (rmv === 2) colNz2[rcx]--; else if (rmv === 1) colNz1[rcx]--;
                }
              }
              var addY = dy2 + radClose + 1;
              if (addY < h) {
                var addRow = addY * w;
                for (var acx = 0; acx < w; acx++) {
                  var adv = tmpA[addRow + acx];
                  if (adv === 2) colNz2[acx]++; else if (adv === 1) colNz1[acx]++;
                }
              }
            }

            // 2a. Horizontal erode (O(1) sliding window)
            for (var ey = 0; ey < h; ey++) {
              var eRow = ey * w;
              var zCnt = 0;
              var eInitEnd = Math.min(w - 1, radClose);
              for (var eix = 0; eix <= eInitEnd; eix++) {
                if (!tmpB[eRow + eix]) zCnt++;
              }
              for (var ex = 0; ex < w; ex++) {
                var curE = tmpB[eRow + ex];
                tmpA[eRow + ex] = (curE && zCnt === 0) ? curE : 0;
                var ermX = ex - radClose;
                if (ermX >= 0 && !tmpB[eRow + ermX]) zCnt--;
                var eaddX = ex + radClose + 1;
                if (eaddX < w && !tmpB[eRow + eaddX]) zCnt++;
              }
            }
            // 2b. Vertical erode (cache-coherent row-wise sliding window)
            for (var eiy = 0; eiy <= vInitEnd; eiy++) {
              var eiRow = eiy * w;
              for (var ecx = 0; ecx < w; ecx++) {
                if (!tmpA[eiRow + ecx]) colZero[ecx]++;
              }
            }
            for (var ey2 = 0; ey2 < h; ey2++) {
              var eRow2 = ey2 * w;
              for (var ex2 = 0; ex2 < w; ex2++) {
                var curE2 = tmpA[eRow2 + ex2];
                rawGlass[eRow2 + ex2] = (curE2 && colZero[ex2] === 0) ? curE2 : 0;
              }
              var ermY = ey2 - radClose;
              if (ermY >= 0) {
                var ermRow = ermY * w;
                for (var ercx = 0; ercx < w; ercx++) {
                  if (!tmpA[ermRow + ercx]) colZero[ercx]--;
                }
              }
              var eaddY = ey2 + radClose + 1;
              if (eaddY < h) {
                var eaddRow = eaddY * w;
                for (var eacx = 0; eacx < w; eacx++) {
                  if (!tmpA[eaddRow + eacx]) colZero[eacx]++;
                }
              }
            }

            // 3. Unrolled 3x3 majority smooth pass
            tmpB.fill(0);
            for (var sy = 1; sy < h - 1; sy++) {
              var sRowUp = (sy - 1) * w;
              var sRow = sy * w;
              var sRowDn = (sy + 1) * w;
              for (var sx = 1; sx < w - 1; sx++) {
                var cnt = 0;
                var dom = 0;
                var v0 = rawGlass[sRowUp + sx - 1]; if (v0) { cnt++; if (v0 > dom) dom = v0; }
                var v1 = rawGlass[sRowUp + sx];     if (v1) { cnt++; if (v1 > dom) dom = v1; }
                var v2 = rawGlass[sRowUp + sx + 1]; if (v2) { cnt++; if (v2 > dom) dom = v2; }
                var v3 = rawGlass[sRow + sx - 1];   if (v3) { cnt++; if (v3 > dom) dom = v3; }
                var v4 = rawGlass[sRow + sx];       if (v4) { cnt++; if (v4 > dom) dom = v4; }
                var v5 = rawGlass[sRow + sx + 1];   if (v5) { cnt++; if (v5 > dom) dom = v5; }
                var v6 = rawGlass[sRowDn + sx - 1]; if (v6) { cnt++; if (v6 > dom) dom = v6; }
                var v7 = rawGlass[sRowDn + sx];     if (v7) { cnt++; if (v7 > dom) dom = v7; }
                var v8 = rawGlass[sRowDn + sx + 1]; if (v8) { cnt++; if (v8 > dom) dom = v8; }
                tmpB[sRow + sx] = cnt >= 5 ? dom : 0;
              }
            }
            rawGlass.set(tmpB);
          }

          base = {
            srcBytes: new Uint8ClampedArray(srcData),
            rawGlass: rawGlass,
            rawDoor: rawDoor,
            glassPxCount: glassPxCount,
            doorPxCount: doorPxCount
          };
          vehicleBaseAtlasCache.set(baseKey, base);
        } else {
          rawGlass = base.rawGlass;
          rawDoor = base.rawDoor;
          glassPxCount = base.glassPxCount;
          doorPxCount = base.doorPxCount;
        }

        oImgData = oCtx.createImageData(w, h);
        data = oImgData.data;
        data.set(base.srcBytes);

        // Recolor bus body pixels using cached base image (fast instant paint swaps!)
        if (isBusKind) {
          var isSheruObsidian = variantKey === "sheru_travels" && (!busColorInfo || busColorInfo.hex === 0x090c12 || busColorInfo.isDark);
          var targetRgb = busColorInfo ? busColorInfo.rgb : [16, 86, 182];
          var targetIsLight = busColorInfo ? !!busColorInfo.isLight : false;
          var targetIsDark = busColorInfo ? !!busColorInfo.isDark : false;
          var totalPx = w * h;
          if (isSheruObsidian) {
            // Convert ALL non-glass, non-door shell panels (roof, pillars, skirts, nose, rear) into mirror-gloss obsidian black!
            for (var sIdx = 0; sIdx < totalPx; sIdx++) {
              if (rawDoor[sIdx] || rawGlass[sIdx]) continue;
              var sp = sIdx * 4;
              var sr = data[sp];
              var sg = data[sp + 1];
              var sb = data[sp + 2];
              var sLum = (sr * 0.299 + sg * 0.587 + sb * 0.114) / 255;
              var shade = 5 + Math.round(sLum * 20);
              data[sp] = Math.min(28, shade);
              data[sp + 1] = Math.min(31, shade + 2);
              data[sp + 2] = Math.min(38, shade + 5);
            }
          } else {
            for (var pxIdx = 0; pxIdx < totalPx; pxIdx++) {
              if (rawDoor[pxIdx] || rawGlass[pxIdx]) continue;
              var pp = pxIdx * 4;
              var br = data[pp];
              var bg = data[pp + 1];
              var bb = data[pp + 2];
              var bMax = br > bg ? (br > bb ? br : bb) : (bg > bb ? bg : bb);
              if (bMax === br || !(bb > br || bg > br + 14)) continue;
              var bMin = br < bg ? (br < bb ? br : bb) : (bg < bb ? bg : bb);
              var bSpread = bMax - bMin;
              if (bSpread < 10 || (bMax < 40 && bSpread < 18)) continue;
              var bSat = bMax > 0 ? bSpread / bMax : 0;
              if (bSat <= 0.11) continue;
              var hue = (bMax === bb) ? (60 * ((br - bg) / bSpread + 4)) : (60 * ((bb - br) / bSpread + 2));
              if (hue < 0) hue += 360;
              var hueW = 0;
              if (hue >= 152 && hue <= 262) hueW = 1;
              else if (hue > 136 && hue < 152) hueW = (hue - 136) / 16;
              else if (hue > 262 && hue < 280) hueW = (280 - hue) / 18;
              if (hueW <= 0) continue;
              var satW = Math.min(1, (bSat - 0.11) / 0.15);
              var deltaW = Math.min(1, (bSpread - 10) / 14);
              var wgt = hueW * satW * deltaW;
              if (wgt > 0.001) {
                var vLum;
                if (targetIsLight) {
                  vLum = Math.max(0.76, Math.min(1.06, 0.72 + (bMax / 255) * 0.34));
                } else if (targetIsDark) {
                  vLum = Math.max(0.46, Math.min(1.50, bMax / 142));
                } else {
                  vLum = Math.max(0.42, Math.min(1.22, bMax / 176));
                }
                var tr = Math.min(255, Math.round(targetRgb[0] * vLum));
                var tg = Math.min(255, Math.round(targetRgb[1] * vLum));
                var tb = Math.min(255, Math.round(targetRgb[2] * vLum));
                data[pp] = Math.round(br + (tr - br) * wgt);
                data[pp + 1] = Math.round(bg + (tg - bg) * wgt);
                data[pp + 2] = Math.round(bb + (tb - bb) * wgt);
              }
            }
          }
        }

        // Build clean per-pixel glass & door cutouts + dark rubber perimeter gaskets + cached glossy smoked alphaMap
        var glassAlphaTex = null;
        if (glassPxCount > 400 || doorPxCount > 120) {
          var isClearLocalBus = isBusKind && (variantKey === "tnstc_yellow_local" || variantKey === "tnstc_blue_covai" || variantKey === "sheru_travels");
          var isSheruClearBus = isBusKind && variantKey === "sheru_travels";
          var alphaCacheKey = baseKey + ":" + (isSheruClearBus ? "sheru_clear" : (isClearLocalBus ? "clear" : "std"));
          var cachedGlassAlpha = vehicleGlassAlphaCache.get(alphaCacheKey);
          var needGlassCanvas = !cachedGlassAlpha;
          var glassCanvas = null, gCtx = null, gImgData = null, gData = null;
          if (needGlassCanvas) {
            glassCanvas = document.createElement("canvas");
            glassCanvas.width = w;
            glassCanvas.height = h;
            gCtx = glassCanvas.getContext("2d");
            gImgData = gCtx.createImageData(w, h);
            gData = gImgData.data;
          }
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
                if (gData) { gData[gp] = 0; gData[gp + 1] = 0; gData[gp + 2] = 0; gData[gp + 3] = 255; }
                continue;
              }

              var gType = rawGlass[gIdx];
              if (!gType) {
                if (gData) { gData[gp] = 0; gData[gp + 1] = 0; gData[gp + 2] = 0; gData[gp + 3] = 255; }
                continue;
              }
              var isEdge = isBusKind && (
                !rawGlass[yUp + gx] || !rawGlass[yDn + gx] ||
                !rawGlass[gRow + xLt] || !rawGlass[gRow + xRt] ||
                !rawGlass[yUp + xLt] || !rawGlass[yUp + xRt] ||
                !rawGlass[yDn + xLt] || !rawGlass[yDn + xRt]
              );
              if (isEdge) {
                data[gp] = 16;
                data[gp + 1] = 20;
                data[gp + 2] = 26;
                data[gp + 3] = 255;
                if (gData) { gData[gp] = 0; gData[gp + 1] = 0; gData[gp + 2] = 0; gData[gp + 3] = 255; }
              } else {
                data[gp + 3] = 0;
                if (gData) {
                  var alphaVal = gType === 2 ? (isBusKind ? (isSheruClearBus ? 58 : 74) : 84) : (isSheruClearBus ? 68 : (isClearLocalBus ? 96 : (isBusKind ? 228 : 114)));
                  gData[gp] = alphaVal;
                  gData[gp + 1] = alphaVal;
                  gData[gp + 2] = alphaVal;
                  gData[gp + 3] = 255;
                }
              }
            }
          }
          if (needGlassCanvas) {
            gCtx.putImageData(gImgData, 0, 0);
            glassAlphaTex = new THREE.CanvasTexture(glassCanvas);
            copyTextureSettings(glassAlphaTex, origTex, THREE.LinearEncoding);
            markSharedResource(glassAlphaTex);
            vehicleGlassAlphaCache.set(alphaCacheKey, glassAlphaTex);
          } else {
            glassAlphaTex = cachedGlassAlpha;
          }
        }

        oCtx.putImageData(oImgData, 0, 0);
        var opaqueTex = new THREE.CanvasTexture(opaqueCanvas);
        copyTextureSettings(opaqueTex, origTex, THREE.sRGBEncoding);
        markSharedResource(opaqueTex);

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
      var isSheruBus = isBusKind && busVariant === "sheru_travels";
      var isBlackGlassBus = isBusKind && busVariant !== "tnstc_yellow_local" && busVariant !== "tnstc_blue_covai" && !isSheruBus;
      model.traverse(function (node) {
        if (!node.isMesh || !node.geometry || !node.material || Array.isArray(node.material)) return;
        var mat = node.material;
        if (!mat.map || !mat.map.image) return;
        var atlas = buildVehiclePixelGlassAndPaintAtlas(node.geometry, mat, kind, busVariant, customPaintHex);
        if (!atlas) return;
        mat.map = atlas.opaqueTex;
        mat.userData = mat.userData || {};
        mat.userData.sheruGlassSplitBody = true;
        if (isSheruBus) {
          mat.roughness = 0.09;
          mat.metalness = 0.44;
          if (typeof mat.envMapIntensity === "number") mat.envMapIntensity = 2.2;
        }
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
    // SHERU TRAVELS PRIVATE LIMITED — SIGNATURE OBSIDIAN BLACK & METALLIC GOLD
    // LION FLAGSHIP LUXURY 3-AXLE COACH ARTWORK GENERATORS
    // =========================================================================
    function drawSheruGoldCrown(ctx, cx, cy, sc) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      var grad = ctx.createLinearGradient(0, -48, 0, 32);
      grad.addColorStop(0, "#fff8c4");
      grad.addColorStop(0.38, "#facc15");
      grad.addColorStop(0.76, "#eab308");
      grad.addColorStop(1, "#a16207");
      ctx.shadowColor = "rgba(251, 191, 36, 0.72)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-54, 16);
      ctx.lineTo(-68, -28);
      ctx.lineTo(-34, -4);
      ctx.lineTo(-22, -38);
      ctx.lineTo(-8, -10);
      ctx.lineTo(0, -48);
      ctx.lineTo(8, -10);
      ctx.lineTo(22, -38);
      ctx.lineTo(34, -4);
      ctx.lineTo(68, -28);
      ctx.lineTo(54, 16);
      ctx.closePath();
      ctx.fill();
      // Crown tip jewels
      [[-68, -32, 6.2], [-22, -42, 6.4], [0, -53, 7.6], [22, -42, 6.4], [68, -32, 6.2]].forEach(function (pt) {
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], pt[2], 0, Math.PI * 2);
        ctx.fillStyle = "#fef9c3";
        ctx.fill();
      });
      // Sculpted lower base bands
      ctx.fillStyle = grad;
      ctx.fillRect(-52, 20, 104, 8);
      ctx.fillRect(-48, 32, 96, 6);
      // Dark royal cutout diamonds inside crown band
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#090c12";
      [-26, 0, 26].forEach(function (dx) {
        ctx.beginPath();
        ctx.moveTo(dx, 2);
        ctx.lineTo(dx + 6, 9);
        ctx.lineTo(dx, 15);
        ctx.lineTo(dx - 6, 9);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }

    function drawSheruRoaringGoldLion(ctx, cx, cy, rad, facingRight) {
      ctx.save();
      ctx.translate(cx, cy);
      var sc = rad / 180;
      ctx.scale((facingRight ? 1 : -1) * sc, sc);

      var goldGrad = ctx.createLinearGradient(-140, -170, 140, 175);
      goldGrad.addColorStop(0, "#fff8c6");
      goldGrad.addColorStop(0.26, "#fde047");
      goldGrad.addColorStop(0.58, "#f59e0b");
      goldGrad.addColorStop(0.86, "#ca8a04");
      goldGrad.addColorStop(1, "#78350f");

      var brightGold = ctx.createLinearGradient(-60, -130, 120, 120);
      brightGold.addColorStop(0, "#fef9c3");
      brightGold.addColorStop(0.5, "#facc15");
      brightGold.addColorStop(1, "#d97706");

      ctx.shadowColor = "rgba(245, 158, 11, 0.55)";
      ctx.shadowBlur = 18;

      // Swept fierce flame-like outer mane locks streaming backward
      var maneSpikes = [
        [-45, -148, -142, -168, -110, -110, -34, -104],
        [-105, -124, -198, -118, -150, -68, -78, -76],
        [-138, -78, -225, -48, -162, -12, -92, -32],
        [-144, -22, -234, 24, -158, 42, -96, 16],
        [-130, 32, -214, 96, -132, 96, -84, 58],
        [-102, 76, -168, 152, -92, 134, -56, 94],
        [-64, 112, -112, 196, -42, 164, -22, 118],
        [-20, 128, -32, 206, 18, 164, 14, 118],
        [-8, -144, -64, -198, -8, -164, 24, -124],
        [18, -138, 12, -184, 48, -144, 58, -106],
        [44, -120, 68, -158, 86, -114, 78, -86]
      ];
      ctx.fillStyle = goldGrad;
      maneSpikes.forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(s[0], s[1]);
        ctx.quadraticCurveTo(s[2], s[3], s[4], s[5]);
        ctx.quadraticCurveTo(s[6] - 18, (s[5] + s[7]) * 0.5, s[6], s[7]);
        ctx.closePath();
        ctx.fill();
      });

      // Core mane mass
      ctx.beginPath();
      ctx.ellipse(-28, -8, 108, 126, -0.18, 0, Math.PI * 2);
      ctx.fill();

      // Dark obsidian mane contour slashes for razor-sharp 3D vector depth
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#080b12";
      ctx.lineCap = "round";
      var cuts = [
        [[-158, -118], [-104, -84], [-42, -74], 9],
        [[-184, -44], [-118, -26], [-56, -24], 10],
        [[-182, 22], [-112, 24], [-52, 20], 10],
        [[-154, 82], [-94, 70], [-42, 56], 9],
        [[-110, 138], [-64, 104], [-22, 82], 9],
        [[-52, -142], [-22, -108], [6, -92], 8]
      ];
      cuts.forEach(function (c) {
        ctx.lineWidth = c[3];
        ctx.beginPath();
        ctx.moveTo(c[0][0], c[0][1]);
        ctx.quadraticCurveTo(c[1][0], c[1][1], c[2][0], c[2][1]);
        ctx.stroke();
      });

      // Sculpted roaring lion skull, forehead, muzzle & chin
      ctx.fillStyle = brightGold;
      ctx.beginPath();
      ctx.moveTo(-22, -98);
      ctx.quadraticCurveTo(46, -114, 86, -68);
      ctx.lineTo(116, -34);
      ctx.quadraticCurveTo(132, -18, 124, 6);
      ctx.lineTo(106, 18);
      ctx.lineTo(84, 12);
      ctx.lineTo(78, 34);
      ctx.lineTo(104, 48);
      ctx.quadraticCurveTo(108, 86, 78, 108);
      ctx.quadraticCurveTo(38, 124, -6, 98);
      ctx.quadraticCurveTo(-50, 74, -56, 10);
      ctx.quadraticCurveTo(-58, -62, -22, -98);
      ctx.closePath();
      ctx.fill();

      // Ear tucked in golden mane
      ctx.beginPath();
      ctx.moveTo(-18, -94);
      ctx.quadraticCurveTo(-40, -130, -4, -124);
      ctx.quadraticCurveTo(12, -116, 4, -90);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#080b12";
      ctx.beginPath();
      ctx.moveTo(-14, -98);
      ctx.quadraticCurveTo(-26, -116, -6, -114);
      ctx.lineTo(-2, -96);
      ctx.closePath();
      ctx.fill();

      // Dark roaring open mouth cavity
      ctx.fillStyle = "#07090f";
      ctx.beginPath();
      ctx.moveTo(40, 12);
      ctx.quadraticCurveTo(84, 4, 114, 14);
      ctx.quadraticCurveTo(114, 52, 92, 74);
      ctx.quadraticCurveTo(56, 76, 36, 48);
      ctx.closePath();
      ctx.fill();

      // Fierce upper & lower gleaming fangs
      ctx.fillStyle = "#fffbeb";
      // Upper front fang
      ctx.beginPath();
      ctx.moveTo(96, 12); ctx.lineTo(108, 14); ctx.lineTo(100, 42); ctx.closePath(); ctx.fill();
      // Upper inner fang
      ctx.beginPath();
      ctx.moveTo(76, 12); ctx.lineTo(87, 13); ctx.lineTo(80, 34); ctx.closePath(); ctx.fill();
      // Lower front fang
      ctx.beginPath();
      ctx.moveTo(86, 68); ctx.lineTo(98, 66); ctx.lineTo(94, 42); ctx.closePath(); ctx.fill();
      // Lower inner fang
      ctx.beginPath();
      ctx.moveTo(68, 64); ctx.lineTo(78, 66); ctx.lineTo(74, 46); ctx.closePath(); ctx.fill();
      // Tongue slash in rich gold-amber
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.moveTo(46, 46);
      ctx.quadraticCurveTo(68, 38, 86, 54);
      ctx.quadraticCurveTo(68, 64, 44, 56);
      ctx.closePath();
      ctx.fill();

      // Dark sculpted lion nose & fierce furrowed brow lines
      ctx.fillStyle = "#080b12";
      ctx.beginPath();
      ctx.moveTo(104, -26);
      ctx.lineTo(126, -18);
      ctx.lineTo(118, -2);
      ctx.lineTo(98, -10);
      ctx.closePath();
      ctx.fill();

      // Fierce shadowed eye socket + blazing gold eye
      ctx.beginPath();
      ctx.moveTo(28, -54);
      ctx.lineTo(74, -46);
      ctx.lineTo(64, -26);
      ctx.lineTo(30, -34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.ellipse(52, -40, 12, 5.5, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#080b12";
      ctx.beginPath();
      ctx.arc(54, -40, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Muscular cheek & brow contour lines
      ctx.strokeStyle = "#080b12";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(16, -68); ctx.quadraticCurveTo(56, -74, 88, -50); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -10); ctx.quadraticCurveTo(22, 6, 44, -6); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, 24); ctx.quadraticCurveTo(12, 46, 36, 74); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(28, 84); ctx.quadraticCurveTo(58, 98, 90, 86); ctx.stroke();
      ctx.restore();
    }

    // Lazy shared loader for the user's exact 4-view SHERU TRAVELS blueprint (2720x1530)
    var _sheruBlueprintImg = null;
    var _sheruBlueprintReady = false;
    var _sheruBlueprintCbs = [];
    function onSheruBlueprintReady(cb) {
      if (_sheruBlueprintReady && _sheruBlueprintImg) {
        try { cb(_sheruBlueprintImg); } catch (e) {}
        return;
      }
      _sheruBlueprintCbs.push(cb);
      if (!_sheruBlueprintImg && typeof Image !== "undefined") {
        _sheruBlueprintImg = new Image();
        _sheruBlueprintImg.crossOrigin = "anonymous";
        _sheruBlueprintImg.onload = function () {
          _sheruBlueprintReady = true;
          var list = _sheruBlueprintCbs.slice();
          _sheruBlueprintCbs.length = 0;
          for (var i = 0; i < list.length; i++) {
            try { list[i](_sheruBlueprintImg); } catch (e) {}
          }
          if (typeof garageThumbCache === "object" && garageThumbCache && garageThumbCache.sheru_travels) {
            delete garageThumbCache.sheru_travels;
          }
        };
        _sheruBlueprintImg.src = "/assets/aistudio/1797066976189_e30ccfae.png";
      }
    }

    // Chroma-key metallic gold livery pixels cleanly from the obsidian-black blueprint surface
    function extractBlueprintGoldRegion(img, sx, sy, sw, sh, dstW, dstH, opts) {
      var tmp = document.createElement("canvas");
      tmp.width = dstW;
      tmp.height = dstH;
      var tctx = tmp.getContext("2d");
      tctx.save();
      if (opts && opts.flipX) {
        tctx.translate(dstW, 0);
        tctx.scale(-1, 1);
      }
      tctx.drawImage(img, sx, sy, sw, sh, 0, 0, dstW, dstH);
      tctx.restore();
      var imgData = tctx.getImageData(0, 0, dstW, dstH);
      var d = imgData.data;
      var minWarm = (opts && opts.minWarm) || 20;
      var warmSpan = (opts && opts.warmSpan) || 34;
      var minLum = (opts && opts.minLum) || 44;
      var lumSpan = (opts && opts.lumSpan) || 46;
      var filterFn = (opts && opts.filterPixel) || null;
      for (var y = 0; y < dstH; y++) {
        for (var x = 0; x < dstW; x++) {
          var idx = (y * dstW + x) * 4;
          var r = d[idx], g = d[idx + 1], b = d[idx + 2];
          if (filterFn && !filterFn(x, y, r, g, b)) {
            d[idx + 3] = 0;
            continue;
          }
          var warm = Math.min(r - b, g - b * 0.86);
          var lum = 0.299 * r + 0.587 * g + 0.114 * b;
          // Exclude pure orange/red LED marker lights & blue headlight spill
          var isRedLed = (r > 195 && g < 115 && b < 85);
          var isBrightWhiteBg = (r > 218 && g > 218 && b > 212 && (r - b) < 24);
          if (isRedLed || isBrightWhiteBg) {
            d[idx + 3] = 0;
            continue;
          }
          var aWarm = Math.max(0, Math.min(1, (warm - minWarm) / warmSpan));
          var aLum = Math.max(0, Math.min(1, (lum - minLum) / lumSpan));
          var a = aWarm * aLum;
          if (a <= 0.03) {
            d[idx + 3] = 0;
          } else {
            // Un-premultiply dark black body background out of anti-aliased edges for razor-crisp metallic gold!
            var boost = Math.min(1.32, 1.0 / Math.max(0.48, a));
            d[idx] = Math.min(255, Math.round(r * boost));
            d[idx + 1] = Math.min(255, Math.round(g * (boost * 0.97)));
            d[idx + 2] = Math.min(255, Math.round(b * 0.88));
            d[idx + 3] = Math.min(255, Math.round(Math.pow(a, 0.78) * 255));
          }
        }
      }
      tctx.putImageData(imgData, 0, 0);
      return tmp;
    }

    function makeSheruTravelsSideLiveryTex(side) {
      var key = "sheru_travels_side_livery_v4_" + side;
      if (texCache.has(key)) return texCache.get(key);
      var scaledObj = makeScaledCanvas(2048, 768);
      var c = scaledObj.canvas;
      var ctx = scaledObj.ctx;

      // Right flank (+X, rotY=+PI/2): canvas u=0 is FRONT (+Z), u=1 is REAR (-Z) -> matches blueprint directly!
      // Left flank (-X, rotY=-PI/2): canvas u=0 is REAR (-Z), u=1 is FRONT (+Z) -> flip horizontally so lion sits at REAR!
      var isLeftFlank = (side === "left");

      // Immediate crisp vector fallback (seamlessly replaced once the HD blueprint PNG loads)
      function drawFallback() {
        ctx.clearRect(0, 0, 2048, 768);
        var ribbonGrad = ctx.createLinearGradient(0, 320, 2048, 740);
        ribbonGrad.addColorStop(0, "#fef08a");
        ribbonGrad.addColorStop(0.32, "#f59e0b");
        ribbonGrad.addColorStop(0.68, "#fde047");
        ribbonGrad.addColorStop(1, "#d97706");
        ctx.save();
        if (!isLeftFlank) {
          ctx.translate(2048, 0);
          ctx.scale(-1, 1);
        }
        ctx.fillStyle = ribbonGrad;
        ctx.beginPath();
        ctx.moveTo(140, 420);
        ctx.bezierCurveTo(640, 520, 1180, 480, 1740, 680);
        ctx.lineTo(1600, 710);
        ctx.bezierCurveTo(1080, 540, 620, 560, 140, 470);
        ctx.closePath();
        ctx.fill();
        drawSheruRoaringGoldLion(ctx, 360, 330, 240, true);
        ctx.restore();

        var textCx = isLeftFlank ? 1280 : 768;
        drawSheruGoldCrown(ctx, textCx, 332, 0.92);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "italic 900 104px Impact, 'Arial Black', sans-serif";
        ctx.fillStyle = "#fde047";
        ctx.fillText("SHERU TRAVELS", textCx, 422);
        ctx.font = "800 34px Inter, system-ui, sans-serif";
        ctx.fillStyle = "#fef08a";
        ctx.fillText("——— PRIVATE LIMITED ———", textCx, 482);
        ctx.restore();
      }
      drawFallback();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 8;
      texCache.set(key, tex);

      onSheruBlueprintReady(function (img) {
        // Exact SIDE VIEW bounds inside 2720x1530 blueprint mapped cleanly onto 10.70m x 2.66m flank (Z=+5.35..-5.35, Y=0.30..2.96)!
        var SX = 768, SY = 178, SW = 1845, SH = 500;
        var W = 2048, H = 768;
        // Beltline Y=1.92 sits at (2.96 - 1.92) / 2.66 * 768 = 300px from top
        var sillCanvasY = 300;
        var lionStartU = (1840 - SX) / SW; // 0.581 from front
        // Center text box in blueprint: px = 1040..1756, py = 352..516
        var txtU0 = (1040 - SX) / SW;
        var txtU1 = (1756 - SX) / SW;
        var txtY0 = Math.round(((352 - SY) / SH) * H);
        var txtY1 = Math.round(((516 - SY) / SH) * H);

        // 1. Extract the exact side roaring gold lion, flowing flame mane, and sweeping gold ribbons!
        var baseGold = extractBlueprintGoldRegion(img, SX, SY, SW, SH, W, H, {
          flipX: isLeftFlank,
          minWarm: 22,
          warmSpan: 34,
          minLum: 48,
          lumSpan: 48,
          filterPixel: function (x, y, r, g, b) {
            var u = x / W;
            var uFromFront = isLeftFlank ? (1.0 - u) : u;
            // Keep tall panoramic passenger windows 100% crystal-clear ahead of the roaring lion mane!
            if (y < sillCanvasY && uFromFront < lionStartU) return false;
            // Keep front nose headlight & curb-side animated boarding doorway (z=+4.18..+4.94) completely clear!
            if (uFromFront < 0.088 && y < 445) return false;
            if (!isLeftFlank && uFromFront >= 0.036 && uFromFront <= 0.114 && y < 744) return false;
            // Mask out the bottom glowing amber LED border line (we build real 3D glowing gold LED piping!)
            if (y > H - 24) return false;
            // Mask out tiny rectangular orange lower side marker LEDs (we build real 3D markers!)
            if (y > H - 96 && r > 225 && g < 165 && b < 75) return false;
            // On left flank (flipped), clear the text region so we can composite un-mirrored crisp text!
            if (isLeftFlank && uFromFront >= txtU0 && uFromFront <= txtU1 && y >= txtY0 && y <= txtY1) return false;
            return true;
          }
        });

        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(baseGold, 0, 0);

        // 2. On LEFT flank, composite the UN-MIRRORED Crown + "SHERU TRAVELS / PRIVATE LIMITED" so it reads 100% left-to-right!
        if (isLeftFlank) {
          var tW = Math.round((txtU1 - txtU0) * W);
          var tH = txtY1 - txtY0;
          var txtGold = extractBlueprintGoldRegion(img, 1040, 352, 716, 164, tW, tH, {
            flipX: false,
            minWarm: 24,
            warmSpan: 32,
            minLum: 52,
            lumSpan: 44
          });
          var dstX = Math.round((1.0 - txtU1) * W);
          ctx.drawImage(txtGold, dstX, txtY0);
        }

        // 3. Punch razor-clean transparent semicircular cutouts over ALL 3 elongated-wheelbase axles (z = +3.52, -1.80, -3.12)!
        var axleUs = [
          (5.35 - 3.52) / 10.70,
          (5.35 - (-1.80)) / 10.70,
          (5.35 - (-3.12)) / 10.70
        ];
        var archCy = ((2.96 - 0.48) / 2.66) * H;
        var archRx = (0.58 / 10.70) * W;
        var archRy = (0.58 / 2.66) * H;
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        axleUs.forEach(function (uFromFront) {
          var cx = (isLeftFlank ? (1.0 - uFromFront) : uFromFront) * W;
          ctx.beginPath();
          ctx.ellipse(cx, archCy, archRx, archRy, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        tex.needsUpdate = true;
      });

      return tex;
    }

    function makeSheruTravelsFrontHeaderTex() {
      var key = "sheru_travels_front_header_v2";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 256);

      drawSheruGoldCrown(ctx, 512, 72, 1.02);

      var g = ctx.createLinearGradient(0, 126, 0, 232);
      g.addColorStop(0, "#fffbeb");
      g.addColorStop(0.36, "#fde047");
      g.addColorStop(0.75, "#f59e0b");
      g.addColorStop(1, "#b45309");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(251, 191, 36, 0.85)";
      ctx.shadowBlur = 18;
      ctx.font = "900 104px Impact, 'Arial Black', sans-serif";
      ctx.strokeStyle = "rgba(5, 7, 12, 0.94)";
      ctx.lineWidth = 10;
      ctx.strokeText("SHERU TRAVELS", 512, 184, 940);
      ctx.fillStyle = g;
      ctx.fillText("SHERU TRAVELS", 512, 184, 940);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeSheruTravelsFrontCrestTex() {
      var key = "sheru_travels_front_crest_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");

      function drawShieldBg() {
        ctx.clearRect(0, 0, 512, 512);
        var bg = ctx.createRadialGradient(256, 268, 36, 256, 268, 212);
        bg.addColorStop(0, "#151a24");
        bg.addColorStop(0.84, "#06080e");
        bg.addColorStop(1, "rgba(6, 8, 14, 0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(256, 268, 204, 0, Math.PI * 2);
        ctx.fill();
      }
      drawShieldBg();
      drawSheruGoldCrown(ctx, 256, 98, 1.06);
      drawSheruRoaringGoldLion(ctx, 264, 294, 152, true);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);

      onSheruBlueprintReady(function (img) {
        drawShieldBg();
        // Extract exact front crowned roaring lion crest from blueprint FRONT VIEW (px=316..406, py=498..602)
        // AND composite sharp crown + high-res side lion head for ultra-crisp close-up clarity!
        var crownCut = extractBlueprintGoldRegion(img, 1296, 352, 168, 92, 236, 128, { minWarm: 24, warmSpan: 30, minLum: 52, lumSpan: 44 });
        var lionCut = extractBlueprintGoldRegion(img, 1900, 192, 460, 356, 340, 264, { flipX: true, minWarm: 24, warmSpan: 32, minLum: 50, lumSpan: 46 });
        ctx.drawImage(crownCut, 138, 40);
        ctx.drawImage(lionCut, 86, 168);
        tex.needsUpdate = true;
      });

      return tex;
    }

    function makeSheruTravelsRearBadgeTex() {
      var key = "sheru_travels_rear_badge_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 256);

      drawSheruGoldCrown(ctx, 384, 52, 0.72);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var g = ctx.createLinearGradient(0, 90, 0, 180);
      g.addColorStop(0, "#fffbeb");
      g.addColorStop(0.4, "#fde047");
      g.addColorStop(1, "#d97706");
      ctx.shadowColor = "rgba(251, 191, 36, 0.72)";
      ctx.shadowBlur = 14;
      ctx.font = "italic 900 72px Impact, 'Arial Black', sans-serif";
      ctx.strokeStyle = "#06080f";
      ctx.lineWidth = 8;
      ctx.strokeText("SHERU TRAVELS", 384, 134, 700);
      ctx.fillStyle = g;
      ctx.fillText("SHERU TRAVELS", 384, 134, 700);
      ctx.font = "800 28px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.fillText("——— PRIVATE LIMITED ———", 384, 198, 660);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);

      onSheruBlueprintReady(function (img) {
        // Extract razor-sharp Crown + SHERU TRAVELS / PRIVATE LIMITED directly from blueprint SIDE/REAR typography!
        var logoCut = extractBlueprintGoldRegion(img, 1042, 352, 712, 162, 720, 178, { minWarm: 24, warmSpan: 30, minLum: 52, lumSpan: 44 });
        ctx.clearRect(0, 0, 768, 256);
        ctx.drawImage(logoCut, 24, 38);
        tex.needsUpdate = true;
      });

      return tex;
    }

    function makeSheruTravelsDriverHeadrestTex() {
      var key = "sheru_travels_drv_headrest_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");

      function drawQuiltBase() {
        ctx.fillStyle = "#0f131b";
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
        ctx.lineWidth = 2;
        for (var q = -256; q < 512; q += 32) {
          ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(q + 256, 256); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(q + 256, 0); ctx.lineTo(q, 256); ctx.stroke();
        }
        ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, 236, 236);
      }
      drawQuiltBase();
      drawSheruGoldCrown(ctx, 128, 62, 0.54);
      drawSheruRoaringGoldLion(ctx, 132, 166, 76, true);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);

      onSheruBlueprintReady(function (img) {
        drawQuiltBase();
        var crownCut = extractBlueprintGoldRegion(img, 1296, 352, 168, 92, 118, 64, { minWarm: 24, warmSpan: 30, minLum: 52, lumSpan: 44 });
        var lionCut = extractBlueprintGoldRegion(img, 1900, 192, 460, 356, 174, 136, { flipX: true, minWarm: 24, warmSpan: 32, minLum: 50, lumSpan: 46 });
        ctx.drawImage(crownCut, 69, 28);
        ctx.drawImage(lionCut, 41, 92);
        tex.needsUpdate = true;
      });

      return tex;
    }

    function makeSheruTravelsChromeHubTex() {
      var key = "sheru_travels_chrome_hub_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);

      // Electric-blue inner rim halo glow matching the photo!
      var blueHalo = ctx.createRadialGradient(128, 128, 86, 128, 128, 126);
      blueHalo.addColorStop(0, "rgba(37, 99, 235, 0.92)");
      blueHalo.addColorStop(0.55, "rgba(96, 165, 250, 0.98)");
      blueHalo.addColorStop(0.84, "rgba(191, 219, 254, 0.85)");
      blueHalo.addColorStop(1, "rgba(15, 23, 42, 0.0)");
      ctx.fillStyle = blueHalo;
      ctx.beginPath();
      ctx.arc(128, 128, 125, 0, Math.PI * 2);
      ctx.fill();

      // Mirror chrome outer lip
      var rimG = ctx.createLinearGradient(20, 20, 236, 236);
      rimG.addColorStop(0, "#ffffff");
      rimG.addColorStop(0.28, "#cbd5e1");
      rimG.addColorStop(0.55, "#f8fafc");
      rimG.addColorStop(0.82, "#64748b");
      rimG.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = rimG;
      ctx.beginPath();
      ctx.arc(128, 128, 108, 0, Math.PI * 2);
      ctx.fill();

      // Deep dark dish with 10 oval chrome ventilation windows
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(128, 128, 92, 0, Math.PI * 2);
      ctx.fill();
      for (var i = 0; i < 10; i++) {
        var a = (i / 10) * Math.PI * 2;
        ctx.save();
        ctx.translate(128 + Math.cos(a) * 72, 128 + Math.sin(a) * 72);
        ctx.rotate(a);
        ctx.fillStyle = "#3b82f6";
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#090d16";
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Gleaming chrome dome hubcap + 10 chrome lug nut spikes
      var capG = ctx.createRadialGradient(116, 114, 6, 128, 128, 56);
      capG.addColorStop(0, "#ffffff");
      capG.addColorStop(0.45, "#e2e8f0");
      capG.addColorStop(0.82, "#94a3b8");
      capG.addColorStop(1, "#475569");
      ctx.fillStyle = capG;
      ctx.beginPath();
      ctx.arc(128, 128, 54, 0, Math.PI * 2);
      ctx.fill();

      for (var l = 0; l < 10; l++) {
        var la = (l / 10) * Math.PI * 2;
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(128 + Math.cos(la) * 42, 128 + Math.sin(la) * 42, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(128, 128, 12, 0, Math.PI * 2);
      ctx.fill();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }
    // =========================================================================
    // AUTHENTIC TAMIL NADU GOVERNMENT LOCAL BUS (TNSTC 152 ECR — TN 32 N 5092)
    // 100% 4-View Blueprint Match: Mustard-Yellow body, Matte-Charcoal upper
    // window band with diagonal front drop, sweeping Royal-Navy waist stripe,
    // orange LED matrix (152 கடலூர் / சென்னை - விழுப்புரம் - கடலூர்), ECR badge,
    // Ashok Leyland nose, dual curb boarding doors, and teardrop 4-lamp taillights!
    // =========================================================================
    function makeYellowLocalWindshieldHeaderTex() {
      var key = "tnstc_yellow_local_ws_header_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 256);

      // Dark smoked LED matrix housing across top of windshield
      ctx.fillStyle = "rgba(18, 21, 27, 0.94)";
      ctx.fillRect(18, 8, 988, 174);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 10, 984, 170);

      // Subtle LED dot-matrix grid texture
      ctx.fillStyle = "rgba(255, 165, 60, 0.06)";
      for (var gx = 32; gx < 990; gx += 12) {
        ctx.fillRect(gx, 18, 2, 154);
      }

      // Glowing amber-orange LED text: "152" (left) | "கடலூர்" (right) + "சென்னை - விழுப்புரம் - கடலூர்"
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(251, 146, 60, 0.92)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#fdba74";
      ctx.textAlign = "left";
      ctx.font = "900 76px monospace, Inter, sans-serif";
      ctx.fillText("152", 52, 68);

      ctx.textAlign = "center";
      ctx.fillStyle = "#fb923c";
      ctx.font = "900 62px Inter, system-ui, sans-serif";
      ctx.fillText("கடலூர்", 590, 66, 540);

      ctx.fillStyle = "#fed7aa";
      ctx.font = "900 42px Inter, system-ui, sans-serif";
      ctx.fillText("சென்னை - விழுப்புரம் - கடலூர்", 512, 142, 920);

      // Crisp white "ECR" route plate directly centered below the LED box (exact match to FRONT & 3/4 VIEW!)
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(418, 188, 188, 58);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 4;
      ctx.strokeRect(420, 190, 184, 54);
      ctx.fillStyle = "#14532d";
      ctx.font = "900 46px Impact, 'Arial Black', sans-serif";
      ctx.fillText("ECR", 512, 219);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeYellowLocalWindshieldLowerTex() {
      var key = "tnstc_yellow_local_ws_lower_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 256;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 256);

      // Right-hand (co-pilot side) crisp white "TNSTC" + "TAMIL NADU STATE TRANSPORT CORPORATION" sticker!
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 6;
      ctx.font = "900 44px Inter, 'Arial Black', sans-serif";
      ctx.fillText("TNSTC", 760, 44);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(248, 250, 252, 0.94)";
      ctx.fillRect(632, 72, 256, 44);
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 16px Inter, sans-serif";
      ctx.fillText("TAMIL NADU STATE", 760, 86, 240);
      ctx.font = "800 13px Inter, sans-serif";
      ctx.fillText("TRANSPORT CORPORATION", 760, 104, 240);

      // Full-width dark-charcoal lower windshield frit band with crisp bright-yellow Tamil lettering!
      ctx.fillStyle = "#191e27";
      ctx.fillRect(0, 146, 1024, 110);
      ctx.fillStyle = "#facc15";
      ctx.font = "900 46px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு போக்குவரத்துக் கழகம்", 512, 202, 956);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeYellowLocalNoseBadgeTex() {
      var key = "tnstc_yellow_local_nose_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 768;
      c.height = 160;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 768, 160);

      // Sleek chrome circular Ashok Leyland "L" emblem at top center
      ctx.save();
      ctx.translate(384, 48);
      var rimG = ctx.createLinearGradient(-30, -30, 30, 30);
      rimG.addColorStop(0, "#ffffff");
      rimG.addColorStop(0.5, "#cbd5e1");
      rimG.addColorStop(1, "#475569");
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rimG;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.lineTo(-10, 12);
      ctx.lineTo(14, 12);
      ctx.stroke();
      ctx.restore();

      // Bold black "ASHOK LEYLAND" nameplate centered below emblem
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 38px Inter, 'Arial Black', sans-serif";
      ctx.fillText("ASHOK LEYLAND", 384, 118, 520);

      // Small VIKING chrome badge on right cheek (exact match to FRONT VIEW!)
      ctx.fillStyle = "#1e293b";
      ctx.font = "900 22px Impact, sans-serif";
      ctx.fillText("VIKING", 610, 62);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeYellowLocalDoorHeaderTex() {
      var key = "tnstc_yellow_local_door_hdr_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#1b2029";
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(28, 12, 200, 40);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 26px Inter, system-ui, sans-serif";
      ctx.fillText("சென்னை", 128, 34, 184);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeYellowLocalTwoLinePlateTex(line1, line2) {
      var key = "tnstc_yloc_2line_plate_" + line1 + "_" + line2;
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 144;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, 256, 144);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 248, 136);
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(10, 10, 24, 124);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("IND", 22, 86);
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 50px Impact, 'Arial Black', sans-serif";
      ctx.fillText(line1, 142, 46, 200);
      ctx.fillText(line2, 142, 102, 200);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      texCache.set(key, tex);
      return tex;
    }

    function makeYellowLocalSideDecalTex(side) {
      var isDriverSide = (side === "driver");
      var key = "tnstc_yellow_local_side_v3_" + (isDriverSide ? "driver" : "curb");
      if (texCache.has(key)) return texCache.get(key);
      var scaledObj = makeScaledCanvas(2048, 512);
      var c = scaledObj.canvas;
      var ctx = scaledObj.ctx;
      ctx.clearRect(0, 0, 2048, 512);

      // Plane spans Z = +4.65 (front) to Z = -4.65 (rear), Y = 0.30 (bottom) to Y = 1.74 (sill).
      // Curb side (+X, rotY = +PI/2): canvas u=0 is FRONT (+Z), u=1 is REAR (-Z).
      // Driver side (-X, rotY = -PI/2): canvas u=0 is REAR (-Z), u=1 is FRONT (+Z).
      function zToX(zVal) {
        var uFromFront = (4.65 - zVal) / 9.30;
        var u = isDriverSide ? (1.0 - uFromFront) : uFromFront;
        return u * 2048;
      }
      function yToPy(yVal) {
        return ((1.74 - yVal) / 1.44) * 512;
      }

      // 1. Subtle studio-render recessed commercial panel seam lines & underfloor locker latch seams
      ctx.strokeStyle = "rgba(138, 86, 8, 0.34)";
      ctx.lineWidth = 3;
      [-3.85, -2.55, -0.80, 0.15, 1.15, 2.08, 3.45].forEach(function (sz) {
        var sx = zToX(sz);
        ctx.beginPath();
        ctx.moveTo(sx, 12);
        ctx.lineTo(sx, 496);
        ctx.stroke();
      });
      // Subtle luggage/battery locker handles
      ctx.fillStyle = "#242932";
      [-0.35, 0.65].forEach(function (hz) {
        ctx.fillRect(zToX(hz) - 10, yToPy(0.84), 20, 10);
      });

      // 2. Signature Sweeping TNSTC Cobalt Royal-Blue Waist Belt Stripe (#1b56b5) matching reference 3D render!
      ctx.strokeStyle = "#1b56b5";
      ctx.lineWidth = 22;
      ctx.lineCap = "butt";
      ctx.beginPath();
      var steps = 40;
      for (var i = 0; i <= steps; i++) {
        var t = i / steps; // 0 = rear (-4.65), 1 = front (+4.65)
        var zPos = -4.65 + t * 9.30;
        // High & crisp at rear (y=1.10), smooth aerodynamic dip forward down to y=0.88 at nose!
        var yPos = 1.10 - Math.pow(Math.max(0, (t - 0.12) / 0.88), 1.45) * 0.22;
        var px = zToX(zPos);
        var py = yToPy(yPos);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // 3. Bold Authentic Black Tamil Two-Line Typography (ALWAYS reads left-to-right on BOTH sides!)
      var textCenterZ = isDriverSide ? 0.40 : -0.15;
      var textCx = zToX(textCenterZ);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#151922";
      ctx.font = "900 58px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு", textCx, yToPy(1.52), 720);
      ctx.font = "900 56px Inter, system-ui, sans-serif";
      ctx.fillText("போக்குவரத்துக் கழகம்", textCx, yToPy(1.30), 760);

      // 4. Bold Cobalt Royal-Blue "TNSTC" + mini emblem right below the sweeping blue belt stripe!
      var tnstcZ = isDriverSide ? 1.45 : -2.65;
      var tnstcX = zToX(tnstcZ);
      ctx.fillStyle = "#1b56b5";
      ctx.font = "900 44px Inter, 'Arial Black', sans-serif";
      ctx.fillText("TNSTC", tnstcX, yToPy(0.95));
      ctx.fillRect(tnstcX + 86, yToPy(0.95) - 12, 18, 24);

      // 5. Rear overhang depot serial number ("வ.எண். 1961100023") + orange-black safety reflector block!
      var serZ = -4.18;
      var serX = zToX(serZ);
      ctx.fillStyle = "#1e293b";
      ctx.font = "800 20px monospace, Inter, sans-serif";
      ctx.fillText("வ.எண். 1961100023", serX, yToPy(1.54), 220);
      ctx.fillStyle = "#7c2d12";
      ctx.fillRect(serX - 46, yToPy(1.36), 92, 42);
      ctx.fillStyle = "#f97316";
      ctx.fillRect(serX - 42, yToPy(1.34), 84, 14);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(serX - 42, yToPy(1.26), 84, 10);

      // 6. Clean transparent cutouts over BOTH wheel arches (z = +2.74, -1.84) & curb-side doors (+1.76, -3.40)!
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      var archRx = (0.56 / 9.30) * 2048;
      var archRy = (0.56 / 1.44) * 512;
      var archCy = yToPy(0.46);
      [2.74, -1.84].forEach(function (wz) {
        ctx.beginPath();
        ctx.ellipse(zToX(wz), archCy, archRx, archRy, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      if (!isDriverSide) {
        [1.76, -3.40].forEach(function (dz) {
          var dx0 = Math.min(zToX(dz + 0.37), zToX(dz - 0.37));
          var dx1 = Math.max(zToX(dz + 0.37), zToX(dz - 0.37));
          ctx.fillRect(dx0, 0, dx1 - dx0, 512);
        });
      }
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 8;
      texCache.set(key, tex);
      return tex;
    }

    function makeYellowLocalRearBadgeTex() {
      var key = "tnstc_yellow_local_rear_v4";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 768;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 768);

      // Plane spans Y = 0.55 .. 2.09 (h = 1.54m) across width 1.94m (strictly below rear window glass at Y = 2.13..2.80!)
      // 1. Bold crisp white "TNSTC" sitting cleanly on the sculpted 3D matte-charcoal lower rear window apron
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 76px Inter, 'Arial Black', sans-serif";
      ctx.fillText("TNSTC", 512, 68);

      // 2. Crisp black Tamil lettering on warm marigold-yellow rear panel directly beneath TNSTC bezel
      ctx.fillStyle = "#151922";
      ctx.font = "900 44px Inter, system-ui, sans-serif";
      ctx.fillText("தமிழ்நாடு அரசு போக்குவரத்துக் கழகம்", 512, 232, 860);

      // 3. Recessed rear engine service hatch border + "EMERGENCY EXIT" stencil
      ctx.strokeStyle = "rgba(138, 86, 8, 0.50)";
      ctx.lineWidth = 4;
      ctx.strokeRect(142, 290, 740, 446);

      ctx.textAlign = "right";
      ctx.fillStyle = "#1f2937";
      ctx.font = "800 22px Inter, sans-serif";
      ctx.fillText("EMERGENCY", 856, 332);
      ctx.fillText("EXIT", 856, 358);

      // 4. Signature TNSTC Cobalt Royal-Blue Horizontal Waist Belt Stripe across the entire rear!
      ctx.fillStyle = "#1b56b5";
      ctx.fillRect(0, 468, 1024, 48);

      // 5. Lower-right "ASHOK LEYLAND" metallic silver-black badge + lower-left depot specs
      ctx.fillStyle = "#334155";
      ctx.fillRect(584, 646, 260, 36);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.strokeRect(586, 648, 256, 32);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 22px Inter, sans-serif";
      ctx.fillText("ASHOK LEYLAND", 714, 665, 240);

      ctx.textAlign = "left";
      ctx.fillStyle = "#334155";
      ctx.font = "700 15px monospace, Inter, sans-serif";
      ctx.fillText("REAR VIEW", 174, 608);
      ctx.fillText("TNSTC VILLUPURAM", 174, 636);
      ctx.fillText("CUDDALORE DEPOT", 174, 658);
      ctx.fillText("MAX SPEED 80 KMPH", 174, 680);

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
    // =========================================================================
    // KERALA MASS DJ TOURIST COACH PROCEDURAL HD LIVERY & AIRBRUSH TEXTURES
    // Exact match to Bus Simulator Kerala DJ Coach:
    // - Giant glowing red angry monster eyes (> <) across upper panoramic glass
    // - Glowing purple/cyan DJ mask hologram in mid windshield
    // - Obsidian-black body slashed in bright canary-yellow jagged claw camo
    // - Bold MAFIA / SHERU MASS graffiti on flanks & rear + VILLAIN roof rail
    // - Glowing neon cyan/purple DJ crest on curb boarding door glass
    // =========================================================================
    function makeDjMassFrontHeaderTex() {
      var key = "dj_mass_front_hdr_v4";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 460;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 460);

      // Deep glossy black upper sun-visor brow fading cleanly into dark smoked windshield
      var bgGrad = ctx.createLinearGradient(0, 0, 0, 410);
      bgGrad.addColorStop(0, "rgba(2, 3, 6, 0.96)");
      bgGrad.addColorStop(0.45, "rgba(18, 2, 6, 0.56)");
      bgGrad.addColorStop(1, "rgba(0, 0, 0, 0.0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1024, 410);

      // MASSIVE BLAZING GLOWING RED ANGRY MONSTER EYES (\___/  \___/) spanning 94% of upper windshield (exact video 0:00, 0:16, 0:38, 0:48!)
      [-1, 1].forEach(function (side) {
        ctx.save();
        ctx.translate(512, 230);
        ctx.scale(side, 1);

        // Wide blazing crimson neon bloom aura
        ctx.shadowColor = "#ff001a";
        ctx.shadowBlur = 64;
        ctx.fillStyle = "rgba(255, 8, 28, 0.72)";
        ctx.beginPath();
        ctx.moveTo(22, 74);
        ctx.quadraticCurveTo(175, -108, 482, -74);
        ctx.quadraticCurveTo(426, 98, 174, 118);
        ctx.quadraticCurveTo(78, 118, 22, 74);
        ctx.closePath();
        ctx.fill();

        // Blazing white-hot eye core fading to intense neon crimson edge
        var eyeGrad = ctx.createRadialGradient(246, 16, 22, 246, 16, 224);
        eyeGrad.addColorStop(0, "#ffffff");
        eyeGrad.addColorStop(0.44, "#ffffff");
        eyeGrad.addColorStop(0.68, "#ff1e38");
        eyeGrad.addColorStop(0.92, "#dc2626");
        eyeGrad.addColorStop(1, "#7f1d1d");
        ctx.fillStyle = eyeGrad;
        ctx.shadowColor = "#ff0022";
        ctx.shadowBlur = 44;
        ctx.beginPath();
        ctx.moveTo(42, 62);
        ctx.quadraticCurveTo(186, -82, 464, -56);
        ctx.quadraticCurveTo(404, 84, 182, 102);
        ctx.quadraticCurveTo(92, 102, 42, 62);
        ctx.closePath();
        ctx.fill();

        // Fierce narrow dark slit pupil + blazing white glint highlight
        ctx.fillStyle = "rgba(35, 4, 10, 0.62)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(238, 22, 22, 42, -0.24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.ellipse(220, 4, 18, 22, -0.20, 0, Math.PI * 2);
        ctx.fill();

        // Heavy fierce crimson brow ridge (> < predator scowl)
        ctx.strokeStyle = "#ff0820";
        ctx.shadowColor = "#ff0020";
        ctx.shadowBlur = 34;
        ctx.lineWidth = 24;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(14, 70);
        ctx.quadraticCurveTo(182, -104, 488, -74);
        ctx.stroke();

        ctx.lineWidth = 12;
        ctx.strokeStyle = "#ff3b52";
        ctx.beginPath();
        ctx.moveTo(52, 74);
        ctx.quadraticCurveTo(222, 122, 434, 24);
        ctx.stroke();

        ctx.restore();
      });

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeDjMassNoseEyesTex() {
      var key = "dj_mass_mid_mask_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 512);

      // Luminous White-Core Neon Demon/Tiger Mask Hologram (dynamically RGB color-tinted by djMaskMat in KeralaMassDjRgbLightRig!)
      ctx.save();
      ctx.translate(256, 256);

      var aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 225);
      aura.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      aura.addColorStop(0.50, "rgba(255, 255, 255, 0.16)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 225, 0, Math.PI * 2);
      ctx.fill();

      // Fierce horned tribal demon/lion silhouette outline (matches glowing hologram behind video windshield!)
      ctx.strokeStyle = "#ffffff";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 24;
      ctx.lineWidth = 10;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(0, -152);
      ctx.lineTo(74, -124);
      ctx.lineTo(148, -172); // Right horn
      ctx.lineTo(132, -56);
      ctx.lineTo(156, 18);
      ctx.lineTo(98, 122);
      ctx.lineTo(0, 168);
      ctx.lineTo(-98, 122);
      ctx.lineTo(-156, 18);
      ctx.lineTo(-132, -56);
      ctx.lineTo(-148, -172); // Left horn
      ctx.lineTo(-74, -124);
      ctx.closePath();
      ctx.stroke();

      // Fierce glowing inner eyes + nose crest + snarling fangs
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(s * 22, -22);
        ctx.lineTo(s * 102, -52);
        ctx.lineTo(s * 82, 4);
        ctx.closePath();
        ctx.fill();

        // Cheek tribal stripes
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(s * 46, 36);
        ctx.lineTo(s * 116, 14);
        ctx.moveTo(s * 42, 64);
        ctx.lineTo(s * 102, 50);
        ctx.stroke();
      });

      // Center crown mark & fangs
      ctx.beginPath();
      ctx.moveTo(0, -112); ctx.lineTo(24, -66); ctx.lineTo(0, -48); ctx.lineTo(-24, -66);
      ctx.closePath();
      ctx.fill();

      for (var t = -3; t <= 3; t++) {
        var fh = 42 - Math.abs(t) * 6;
        ctx.fillRect(t * 22 - 7, 74, 14, fh);
      }
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeDjMassFrontBumperTex() {
      var key = "dj_mass_front_bumper_v4";
      if (texCache.has(key)) return texCache.get(key);
      var W = 1024;
      var H = 440;
      var c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      var ctx = c.getContext("2d");

      // Glossy Jet-Black base
      ctx.fillStyle = "#06070a";
      ctx.fillRect(0, 0, W, H);

      // High-density razor-sharp Canary-Yellow & Golden-Amber Tiger/Claw Tribal Camo (exact video front bumper!)
      var slashData = [
        [[0, 24], [215, 0], [280, 96], [65, 134]],
        [[110, 142], [355, 76], [412, 168], [156, 236]],
        [[16, 268], [285, 208], [335, 304], [46, 368]],
        [[185, 344], [435, 298], [468, 412], [212, 434]],
        [[345, 14], [680, 8], [620, 118], [395, 108]],
        [[378, 152], [652, 138], [596, 248], [420, 252]],
        [[358, 286], [676, 274], [634, 386], [392, 392]],
        [[738, 12], [1024, 34], [954, 134], [702, 92]],
        [[616, 98], [928, 156], [872, 248], [596, 184]],
        [[692, 224], [1008, 284], [964, 376], [662, 314]],
        [[562, 336], [848, 318], [812, 428], [536, 424]]
      ];
      slashData.forEach(function (poly, idx) {
        var g = ctx.createLinearGradient(poly[0][0], poly[0][1], poly[2][0], poly[2][1]);
        g.addColorStop(0, idx % 2 === 0 ? "#fef08a" : "#fde047");
        g.addColorStop(0.55, "#facc15");
        g.addColorStop(1, "#ca8a04");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(poly[0][0], poly[0][1]);
        for (var pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi][0], poly[pi][1]);
        ctx.closePath();
        ctx.fill();
      });

      // Sharp razor-black claw-rip slashes tearing across the camo
      ctx.strokeStyle = "#050609";
      ctx.lineWidth = 18;
      for (var k = 0; k < 10; k++) {
        ctx.beginPath();
        ctx.moveTo(42 + k * 104, 0);
        ctx.lineTo(128 + k * 96, H);
        ctx.stroke();
      }
      ctx.lineWidth = 12;
      for (var k2 = 0; k2 < 6; k2++) {
        ctx.beginPath();
        ctx.moveTo(180 + k2 * 155, 0);
        ctx.lineTo(65 + k2 * 155, H);
        ctx.stroke();
      }

      // Sculpted dark aerodynamic twin lower bumper air-intake slots (matches video bumper cutouts!)
      ctx.fillStyle = "#06080e";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 5;
      // Upper sleek black center vent
      ctx.beginPath();
      ctx.moveTo(324, 140); ctx.lineTo(700, 140); ctx.lineTo(664, 198); ctx.lineTo(360, 198);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Lower wide center intake
      ctx.beginPath();
      ctx.moveTo(298, 256); ctx.lineTo(726, 256); ctx.lineTo(692, 344); ctx.lineTo(332, 344);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Subtle chrome horizontal louvers inside lower intake
      ctx.strokeStyle = "rgba(148,163,184,0.45)";
      ctx.lineWidth = 4;
      [284, 312].forEach(function (ly) {
        ctx.beginPath(); ctx.moveTo(336, ly); ctx.lineTo(688, ly); ctx.stroke();
      });

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeDjMassDoorCrestTex() {
      var key = "dj_mass_door_crest_v3";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 512);

      // Glowing Neon Blue/Cyan vertical edge light bars framing the glass curb door (exact video 0:01, 0:21, 0:46!)
      ctx.fillStyle = "#38bdf8";
      ctx.shadowColor = "#06b6d4";
      ctx.shadowBlur = 18;
      ctx.fillRect(8, 24, 10, 464);
      ctx.fillRect(238, 24, 10, 464);

      // Glowing Neon Cyan & Electric Purple Crowned Skull/King Crest centered on the door glass!
      ctx.save();
      ctx.translate(128, 224);
      ctx.strokeStyle = "#22d3ee";
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 24;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, -118);
      ctx.lineTo(76, -68);
      ctx.lineTo(90, 20);
      ctx.lineTo(50, 104);
      ctx.lineTo(0, 130);
      ctx.lineTo(-50, 104);
      ctx.lineTo(-90, 20);
      ctx.lineTo(-76, -68);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#a855f7";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-58, -80);
      ctx.lineTo(-28, -126);
      ctx.lineTo(0, -88);
      ctx.lineTo(28, -126);
      ctx.lineTo(58, -80);
      ctx.stroke();

      ctx.fillStyle = "#67e8f9";
      ctx.beginPath();
      ctx.moveTo(-52, -16); ctx.lineTo(-14, -2); ctx.lineTo(-36, 18); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(52, -16); ctx.lineTo(14, -2); ctx.lineTo(36, 18); ctx.closePath(); ctx.fill();

      ctx.font = "italic 900 42px Impact, 'Arial Black', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e0f2fe";
      ctx.shadowColor = "#22d3ee";
      ctx.fillText("MAFIA", 0, 198);
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeDjMassSideLiveryTex(side) {
      var key = "dj_mass_side_livery_v4_" + side;
      if (texCache.has(key)) return texCache.get(key);
      var W = 2048;
      var H = 768;
      var c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, W, H);

      var isRight = (side === "right");
      // Full side decal covers Z = -5.35..+5.35 (10.70m) and Y = 0.28..3.52 (3.24m)
      function zToX(zVal) {
        var frac = (zVal + 5.35) / 10.70;
        return (isRight ? (1 - frac) : frac) * W;
      }
      function yToY(yVal) {
        return (1 - (yVal - 0.28) / 3.24) * H;
      }

      // Draw graphic in canonical Left-to-Right = Rear-to-Front space, then mirror for Right flank so claw slashes sweep dynamically!
      ctx.save();
      if (isRight) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }

      // Solid glossy obsidian base below the high sweeping Kerala window beltline (y = 0.28..2.62, sweeping higher toward rear!)
      ctx.fillStyle = "#06070c";
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(W, H);
      ctx.lineTo(W, yToY(2.14));
      ctx.lineTo(W * 0.72, yToY(2.26));
      ctx.lineTo(W * 0.36, yToY(2.44));
      ctx.lineTo(0, yToY(2.68));
      ctx.closePath();
      ctx.fill();

      // High-density razor-sharp Canary-Yellow & Golden-Amber Jagged Tiger/Claw Camo sweeping all the way up the side body!
      var yellowShards = [
        [[18, 224], [285, 162], [358, 298], [76, 368]],
        [[12, 412], [255, 354], [336, 488], [58, 562]],
        [[28, 594], [295, 542], [362, 686], [64, 744]],
        [[254, 248], [552, 174], [628, 304], [326, 382]],
        [[292, 428], [598, 342], [668, 472], [352, 558]],
        [[312, 608], [625, 534], [692, 676], [372, 748]],
        [[558, 268], [886, 198], [954, 324], [622, 396]],
        [[604, 434], [934, 348], [1004, 482], [664, 564]],
        [[636, 602], [958, 526], [1024, 672], [692, 746]],
        [[892, 278], [1224, 212], [1292, 336], [956, 404]],
        [[936, 442], [1268, 356], [1338, 492], [998, 574]],
        [[968, 606], [1298, 532], [1362, 678], [1022, 748]],
        [[1228, 286], [1564, 224], [1632, 346], [1292, 412]],
        [[1274, 448], [1606, 364], [1678, 498], [1334, 578]],
        [[1306, 610], [1638, 538], [1702, 680], [1362, 748]],
        [[1568, 294], [1904, 232], [1972, 356], [1632, 424]],
        [[1618, 456], [1956, 376], [2024, 512], [1682, 588]],
        [[1648, 614], [1984, 544], [2036, 686], [1704, 750]]
      ];
      yellowShards.forEach(function (poly, idx) {
        var g = ctx.createLinearGradient(poly[0][0], poly[0][1], poly[2][0], poly[2][1]);
        g.addColorStop(0, idx % 3 === 0 ? "#fef08a" : "#fde047");
        g.addColorStop(0.55, "#facc15");
        g.addColorStop(1, "#ca8a04");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(poly[0][0], poly[0][1]);
        for (var pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi][0], poly[pi][1]);
        ctx.closePath();
        ctx.fill();
      });

      // Aggressive sharp black claw-rip diagonal slashes tearing across the camo
      ctx.strokeStyle = "#06070b";
      ctx.lineWidth = 28;
      for (var cs = 0; cs < 15; cs++) {
        ctx.beginPath();
        ctx.moveTo(110 + cs * 138, 150);
        ctx.lineTo(10 + cs * 138, H);
        ctx.stroke();
      }
      ctx.lineWidth = 14;
      for (var cs2 = 0; cs2 < 10; cs2++) {
        ctx.beginPath();
        ctx.moveTo(60 + cs2 * 205, 220);
        ctx.lineTo(240 + cs2 * 205, H);
        ctx.stroke();
      }

      // Dynamic crimson/red accent claw slashes near rear & mid flank (exact video 0:02, 0:20!)
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(46, 650); ctx.lineTo(340, 420); ctx.lineTo(485, 510);
      ctx.moveTo(1480, 620); ctx.lineTo(1740, 455);
      ctx.stroke();

      ctx.restore(); // Un-mirror before drawing crisp readable graffiti lettering!

      // 2. OVERSIZED BOLD URBAN GRAFFITI ("MAFIA  •  SHERU MASS") across lower-mid camo body!
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "italic 900 156px Impact, 'Arial Black', sans-serif";
      ctx.strokeStyle = "#040508";
      ctx.lineWidth = 26;
      ctx.shadowColor = "rgba(0,0,0,0.95)";
      ctx.shadowBlur = 16;
      ctx.strokeText("MAFIA   •   SHERU MASS", W * 0.48, H * 0.69);
      var graffGrad = ctx.createLinearGradient(0, H * 0.56, 0, H * 0.82);
      graffGrad.addColorStop(0, "#ffffff");
      graffGrad.addColorStop(0.45, "#fef08a");
      graffGrad.addColorStop(0.75, "#facc15");
      graffGrad.addColorStop(1, "#f59e0b");
      ctx.fillStyle = graffGrad;
      ctx.fillText("MAFIA   •   SHERU MASS", W * 0.48, H * 0.69);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffffff";
      ctx.strokeText("MAFIA   •   SHERU MASS", W * 0.48, H * 0.69);
      ctx.restore();

      // 3. Punch sleek curved narrow window band cutout (y = 2.22..3.18 sloping up at rear), 2-axle wheel wells & curb door!
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      // Sleek tapered smoked-glass window opening (NOT giant boxy aquarium!)
      ctx.beginPath();
      if (!isRight) {
        ctx.moveTo(zToX(-4.88), yToY(3.16));
        ctx.lineTo(zToX(4.92), yToY(3.16));
        ctx.lineTo(zToX(4.92), yToY(1.62)); // Driver front window drops lower for clear mirror view
        ctx.lineTo(zToX(4.08), yToY(1.62));
        ctx.lineTo(zToX(3.96), yToY(2.22));
        ctx.lineTo(zToX(-1.50), yToY(2.34));
        ctx.lineTo(zToX(-4.88), yToY(2.58));
      } else {
        ctx.moveTo(zToX(-4.88), yToY(3.16));
        ctx.lineTo(zToX(4.12), yToY(3.16));
        ctx.lineTo(zToX(4.12), yToY(2.22));
        ctx.lineTo(zToX(-1.50), yToY(2.34));
        ctx.lineTo(zToX(-4.88), yToY(2.58));
      }
      ctx.closePath();
      ctx.fill();

      // Exact 2-axle Kerala tourist coach semicircular wheel-well cutouts (front z=+3.35, rear z=-2.28)
      [3.35, -2.28].forEach(function (wz) {
        var cx = zToX(wz);
        var cy = yToY(0.48);
        var rPx = (0.61 / 10.70) * W;
        ctx.beginPath();
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
        ctx.fill();
      });
      if (isRight) {
        var dx1 = zToX(5.02);
        var dx2 = zToX(4.12);
        ctx.fillRect(Math.min(dx1, dx2), yToY(3.18), Math.abs(dx2 - dx1), H - yToY(3.18));
      }
      ctx.restore();

      // 4. Solid Glossy Black Roof Cantrail Header Band (y = 3.18..3.52) with crisp white "VILLAIN • KERALA MASS" lettering!
      var topBandH = Math.ceil(yToY(3.18));
      ctx.fillStyle = "#05070c";
      ctx.fillRect(0, 0, W, topBandH);
      // Sleek thin chrome/silver pinstripe along bottom of roof rail
      ctx.fillStyle = "rgba(226,232,240,0.45)";
      ctx.fillRect(0, topBandH - 4, W, 3);

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "italic 900 38px Impact, 'Arial Black', sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.shadowColor = "rgba(255,255,255,0.45)";
      ctx.shadowBlur = 8;
      ctx.fillText("VILLAIN    •    KERALA MASS DJ    •    MAFIA", W * 0.50, topBandH * 0.50);
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeDjMassRearBadgeTex() {
      var key = "dj_mass_rear_badge_v4";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 640;
      var ctx = c.getContext("2d");

      // Glossy Obsidian-Black full-height rear deck with Canary-Yellow Jagged Claw Camo (exact match to video frame 0:25!)
      ctx.fillStyle = "#07080c";
      ctx.fillRect(0, 0, 1024, 640);

      var rearShards = [
        [[18, 32], [295, 10], [356, 154], [86, 188]],
        [[362, 18], [688, 12], [636, 162], [316, 148]],
        [[702, 22], [1004, 38], [944, 184], [662, 146]],
        [[36, 228], [344, 192], [394, 344], [102, 378]],
        [[384, 206], [702, 194], [648, 356], [342, 348]],
        [[698, 210], [996, 232], [936, 386], [658, 348]],
        [[28, 412], [356, 392], [404, 594], [78, 616]],
        [[406, 404], [724, 396], [672, 608], [368, 602]],
        [[718, 412], [1002, 434], [946, 614], [674, 594]]
      ];
      rearShards.forEach(function (poly, idx) {
        ctx.fillStyle = idx % 2 === 0 ? "#fde047" : "#eab308";
        ctx.beginPath();
        ctx.moveTo(poly[0][0], poly[0][1]);
        for (var pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi][0], poly[pi][1]);
        ctx.closePath();
        ctx.fill();
      });

      // Aggressive black diagonal claw rips
      ctx.strokeStyle = "#05060a";
      ctx.lineWidth = 26;
      for (var k = 0; k < 8; k++) {
        ctx.beginPath();
        ctx.moveTo(110 + k * 128, 0);
        ctx.lineTo(22 + k * 128, 640);
        ctx.stroke();
      }

      // Giant iconic "MAFIA" graffiti badge centered on the rear engine deck (exact video 0:25!)
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "italic 900 198px Impact, 'Arial Black', sans-serif";
      ctx.strokeStyle = "#040508";
      ctx.lineWidth = 28;
      ctx.strokeText("MAFIA", 512, 290);
      var rGrad = ctx.createLinearGradient(0, 175, 0, 390);
      rGrad.addColorStop(0, "#ffffff");
      rGrad.addColorStop(0.5, "#fef08a");
      rGrad.addColorStop(1, "#f59e0b");
      ctx.fillStyle = rGrad;
      ctx.fillText("MAFIA", 512, 290);
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#ffffff";
      ctx.strokeText("MAFIA", 512, 290);

      // Sub-strip: KERALA MASS DJ • SHERU
      ctx.font = "900 42px Inter, Arial, sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = "#040508";
      ctx.lineWidth = 12;
      ctx.strokeText("KERALA   MASS   DJ   •   VILLAIN", 512, 470);
      ctx.fillText("KERALA   MASS   DJ   •   VILLAIN", 512, 470);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    // =========================================================================
    // KERALA WHITE DJ ("KOMBAN WHITE PEARL LIGHTS EDITION") LIVERY TEXTURES
    // Glossy Pearl-White Tourist Coach with Royal-Blue / Cyan / Magenta / Gold
    // Kerala Sweeping Aero Graphics & Festival Light Accents!
    // =========================================================================
    function makeKeralaWhiteFrontHeaderTex() {
      var key = "kerala_white_king_front_hdr_v7";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 420;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 420);

      // Deep glossy midnight-navy & obsidian upper sun-visor header hugging top of panoramic windshield
      var visG = ctx.createLinearGradient(0, 0, 0, 210);
      visG.addColorStop(0.0, "rgba(4,10,24,0.98)");
      visG.addColorStop(0.74, "rgba(6,24,52,0.92)");
      visG.addColorStop(1.0, "rgba(6,24,52,0.0)");
      ctx.fillStyle = visG;
      ctx.fillRect(0, 0, 1024, 210);

      // Crisp electric-cyan & gold header accent pinstripes
      var topBar = ctx.createLinearGradient(40, 0, 984, 0);
      topBar.addColorStop(0.0, "#38bdf8");
      topBar.addColorStop(0.35, "#00f0ff");
      topBar.addColorStop(0.50, "#facc15");
      topBar.addColorStop(0.65, "#ff00aa");
      topBar.addColorStop(1.0, "#38bdf8");
      ctx.fillStyle = topBar;
      ctx.fillRect(46, 12, 932, 7);
      ctx.fillRect(72, 168, 880, 5);

      // Bold Glowing "KERALA WHITE KING" Title
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 18;
      ctx.font = "900 italic 76px 'Arial Black', Impact, sans-serif";
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#031229";
      ctx.strokeText("KERALA WHITE KING", 512, 78);
      var titleG = ctx.createLinearGradient(0, 36, 0, 118);
      titleG.addColorStop(0.0, "#ffffff");
      titleG.addColorStop(0.55, "#bae6fd");
      titleG.addColorStop(1.0, "#38bdf8");
      ctx.fillStyle = titleG;
      ctx.fillText("KERALA WHITE KING", 512, 78);

      // Subtitle: "• KOCHI • DJ SOUND & LIGHTS • TOURIST •"
      ctx.shadowColor = "#facc15";
      ctx.shadowBlur = 10;
      ctx.font = "900 28px 'Arial Black', sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.fillText("• KOCHI • DJ SOUND & LIGHTS • TOURIST •", 512, 138);
      ctx.restore();

      // Twin Piercing Glowing Electric-Cyan Angel-Eye Halo Brows below header (matches previous Kerala White DJ!)
      [-1, 1].forEach(function (side) {
        var cx = 512 + side * 246;
        var cy = 286;
        ctx.save();
        var eg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 132);
        eg.addColorStop(0.0, "rgba(224,242,254,0.96)");
        eg.addColorStop(0.28, "rgba(0,240,255,0.78)");
        eg.addColorStop(0.62, "rgba(56,189,248,0.28)");
        eg.addColorStop(1.0, "rgba(56,189,248,0.0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 132, 46, side * -0.10, 0, Math.PI * 2);
        ctx.fill();

        // Sharp glowing cyan eyebrow slash
        ctx.strokeStyle = "#e0f2fe";
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = 18;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx - side * 112, cy + 16);
        ctx.quadraticCurveTo(cx, cy - 28, cx + side * 118, cy + 4);
        ctx.stroke();
        ctx.restore();
      });

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeLedFlareTex() {
      var key = "sheru_optical_led_flare_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 128, 128);
      var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0.0, "rgba(255,255,255,1.0)");
      g.addColorStop(0.16, "rgba(255,255,255,0.95)");
      g.addColorStop(0.36, "rgba(255,255,255,0.48)");
      g.addColorStop(0.68, "rgba(255,255,255,0.14)");
      g.addColorStop(1.0, "rgba(255,255,255,0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      ctx.save();
      ctx.translate(64, 64);
      for (var a = 0; a < 2; a++) {
        ctx.save();
        ctx.rotate((a * Math.PI) / 2);
        var sg = ctx.createLinearGradient(-60, 0, 60, 0);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(0.42, "rgba(255,255,255,0.35)");
        sg.addColorStop(0.5, "rgba(255,255,255,0.95)");
        sg.addColorStop(0.58, "rgba(255,255,255,0.35)");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = sg;
        ctx.fillRect(-60, -2.2, 120, 4.4);
        ctx.restore();
      }
      ctx.restore();
      var tex = new THREE.CanvasTexture(c);
      texCache.set(key, tex);
      return tex;
    }

    function makeUnderglowPoolTex() {
      var key = "sheru_underglow_pool_v1";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 512);
      ctx.save();
      ctx.translate(128, 256);
      ctx.scale(1.0, 2.0);
      var g = ctx.createRadialGradient(0, 0, 22, 0, 0, 124);
      g.addColorStop(0.0, "rgba(255,255,255,0.92)");
      g.addColorStop(0.48, "rgba(255,255,255,0.68)");
      g.addColorStop(0.76, "rgba(255,255,255,0.24)");
      g.addColorStop(1.0, "rgba(255,255,255,0.0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 124, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      var tex = new THREE.CanvasTexture(c);
      texCache.set(key, tex);
      return tex;
    }

    function makeKeralaWhiteDoorArtTex() {
      var key = "kerala_white_king_door_crest_v7";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 512);

      // Glowing Electric-Cyan & Gold Kerala White DJ Luxury Coach Door Crest
      ctx.save();
      ctx.translate(256, 256);
      ctx.strokeStyle = "#00f0ff";
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 178, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#facc15";
      ctx.shadowColor = "#facc15";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 152, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 54px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("KERALA", 0, -48);
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("WHITE DJ", 0, 14);
      ctx.font = "800 28px 'Arial', sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText("KOCHI • LUXURY", 0, 74);
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeKeralaWhiteCrownSignTex() {
      var key = "kerala_white_king_crown_sign_v7";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#06142c";
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 496, 112);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 46px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("KERALA WHITE DJ", 256, 66);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeKeralaWhiteFrontBumperTex() {
      var key = "kerala_white_king_front_bump_v7";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      var ctx = c.getContext("2d");

      // Pure Glossy Pearl-White Base matching previous Kerala White DJ!
      var bg = ctx.createLinearGradient(0, 0, 0, 512);
      bg.addColorStop(0.0, "#ffffff");
      bg.addColorStop(0.55, "#f8fafc");
      bg.addColorStop(0.88, "#eef2f6");
      bg.addColorStop(1.0, "#e2e8f0");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 512);

      // Sweeping Vibrant Cyan / Royal-Blue / Hot-Magenta / Gold Aero Wing Ribbons across upper front fascia!
      [-1, 1].forEach(function (side) {
        ctx.save();
        var cx = 512;
        // Electric Cyan upper wing
        ctx.fillStyle = "#0ea5e9";
        ctx.beginPath();
        ctx.moveTo(cx + side * 62, 18);
        ctx.quadraticCurveTo(cx + side * 265, 22, cx + side * 485, 86);
        ctx.lineTo(cx + side * 468, 126);
        ctx.quadraticCurveTo(cx + side * 260, 74, cx + side * 86, 64);
        ctx.closePath();
        ctx.fill();

        // Hot Magenta / Purple inner swoosh
        ctx.fillStyle = "#ec4899";
        ctx.beginPath();
        ctx.moveTo(cx + side * 84, 68);
        ctx.quadraticCurveTo(cx + side * 255, 84, cx + side * 448, 146);
        ctx.lineTo(cx + side * 428, 174);
        ctx.quadraticCurveTo(cx + side * 248, 118, cx + side * 98, 104);
        ctx.closePath();
        ctx.fill();

        // Festival Gold crisp accent blade
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(cx + side * 102, 112);
        ctx.quadraticCurveTo(cx + side * 240, 128, cx + side * 412, 186);
        ctx.lineTo(cx + side * 398, 200);
        ctx.quadraticCurveTo(cx + side * 236, 146, cx + side * 108, 128);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Center Glossy White & Electric-Blue Crest: "KERALA WHITE • SPECIAL EDITION"
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 48px 'Arial Black', Impact, sans-serif";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#ffffff";
      ctx.strokeText("KERALA WHITE", 512, 74);
      var kwG = ctx.createLinearGradient(0, 44, 0, 104);
      kwG.addColorStop(0.0, "#0284c7");
      kwG.addColorStop(0.55, "#1d4ed8");
      kwG.addColorStop(1.0, "#7c3aed");
      ctx.fillStyle = kwG;
      ctx.fillText("KERALA WHITE", 512, 74);

      ctx.font = "900 24px 'Arial', sans-serif";
      ctx.fillStyle = "#0f172a";
      ctx.fillText("SPECIAL EDITION  •  DJ KING", 512, 120);
      ctx.restore();

      // Wide Sleek Dark-Recessed Smile Intercooler Grille with Crisp Polished Chrome Horizontal Slats!
      ctx.fillStyle = "#0b1120";
      ctx.beginPath();
      ctx.moveTo(224, 198);
      ctx.lineTo(800, 198);
      ctx.lineTo(754, 384);
      ctx.lineTo(270, 384);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 6;
      ctx.stroke();

      // 5 Crisp Metallic Chrome Grille Slats inside dark intake
      for (var gs = 0; gs < 5; gs++) {
        var inset = gs * 8;
        var slG = ctx.createLinearGradient(0, 218 + gs * 32, 0, 234 + gs * 32);
        slG.addColorStop(0, "#ffffff");
        slG.addColorStop(0.5, "#cbd5e1");
        slG.addColorStop(1, "#94a3b8");
        ctx.fillStyle = slG;
        ctx.fillRect(244 + inset, 218 + gs * 32, 536 - inset * 2, 13);
      }

      // Subtle Cyan Lower Chin Accent Strip
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(68, 468, 888, 12);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeKeralaWhiteSideLiveryTex(side) {
      var key = "kerala_white_king_side_v7_" + side;
      if (texCache.has(key)) return texCache.get(key);
      var scaledObj = makeScaledCanvas(2048, 640);
      var c = scaledObj.canvas;
      var ctx = scaledObj.ctx;
      ctx.clearRect(0, 0, 2048, 640);

      // Pure Glossy Pearl-White Lower Flank & Upper Cantrail with Vibrant Neon Cyan / Royal-Blue / Magenta / Gold Kerala Waves!
      // World Z = -5.95 .. +6.15 (Length = 12.10m, center = +0.10m -> 169.256 px/m)
      // World Y = 0.26 .. 3.94 (Height = 3.68m -> 173.913 px/m)
      // UPPER PEARL-WHITE CANTRAIL (Y = 3.46 .. 3.94 -> canvas y = 0 .. 84)
      // TALL PANORAMIC SMOKED-BLUE SIDE GLASS (Y = 1.94 .. 3.46 -> canvas y = 84 .. 348 -> TRANSPARENT!)
      // LOWER PEARL-WHITE FLANK WITH VIBRANT KERALA LIVERY (Y = 0.26 .. 1.94 -> canvas y = 348 .. 640)

      // 1. Pure Pearl-White Upper Cantrail Band with Crisp Cyan & Gold Accent Stripe
      var topG = ctx.createLinearGradient(0, 0, 0, 84);
      topG.addColorStop(0, "#ffffff");
      topG.addColorStop(0.7, "#f8fafc");
      topG.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = topG;
      ctx.fillRect(0, 0, 2048, 84);
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(0, 70, 2048, 8);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 78, 2048, 5);

      // 2. Pure Glossy Pearl-White Lower Flank Base (canvas y = 348 .. 640)
      var lowerG = ctx.createLinearGradient(0, 348, 0, 640);
      lowerG.addColorStop(0.0, "#ffffff");
      lowerG.addColorStop(0.55, "#f8fafc");
      lowerG.addColorStop(0.88, "#eef2f6");
      lowerG.addColorStop(1.0, "#e2e8f0");
      ctx.fillStyle = lowerG;
      ctx.fillRect(0, 348, 2048, 292);

      // Helper for mapping world Z to canvas X
      var zToX = function (wz) {
        return side === "right" ? ((6.15 - wz) / 12.10) * 2048 : ((wz + 5.95) / 12.10) * 2048;
      };
      var yToY = function (wy) { return ((3.94 - wy) / 3.68) * 640; };

      // 3. Sweeping Vibrant Kerala Tourist Coach Aero Ribbons (Royal Blue + Electric Cyan + Hot Magenta/Purple + Gold!)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 348, 2048, 292);
      ctx.clip();

      // Deep Royal-Blue sweeping lower wave body
      var blueWaveG = ctx.createLinearGradient(0, 360, 2048, 620);
      blueWaveG.addColorStop(0.0, "#0284c7");
      blueWaveG.addColorStop(0.35, "#1d4ed8");
      blueWaveG.addColorStop(0.70, "#2563eb");
      blueWaveG.addColorStop(1.0, "#0ea5e9");
      ctx.fillStyle = blueWaveG;
      ctx.beginPath();
      ctx.moveTo(0, 446);
      ctx.bezierCurveTo(460, 348, 920, 495, 1420, 376);
      ctx.bezierCurveTo(1720, 332, 1920, 405, 2048, 430);
      ctx.lineTo(2048, 608);
      ctx.bezierCurveTo(1640, 622, 1180, 560, 680, 616);
      ctx.bezierCurveTo(360, 636, 160, 594, 0, 578);
      ctx.closePath();
      ctx.fill();

      // Hot Magenta / Neon Purple dynamic sweeping upper ribbon
      var magG = ctx.createLinearGradient(0, 355, 2048, 470);
      magG.addColorStop(0.0, "#ec4899");
      magG.addColorStop(0.5, "#a855f7");
      magG.addColorStop(1.0, "#ec4899");
      ctx.fillStyle = magG;
      ctx.beginPath();
      ctx.moveTo(0, 412);
      ctx.bezierCurveTo(440, 326, 910, 466, 1410, 350);
      ctx.bezierCurveTo(1710, 312, 1920, 378, 2048, 402);
      ctx.lineTo(2048, 442);
      ctx.bezierCurveTo(1900, 418, 1700, 354, 1410, 392);
      ctx.bezierCurveTo(910, 506, 440, 366, 0, 456);
      ctx.closePath();
      ctx.fill();

      // Electric Cyan & Bright Festival Gold crisp highlight swoosh lines!
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(0, 406);
      ctx.bezierCurveTo(440, 320, 910, 460, 1410, 344);
      ctx.bezierCurveTo(1710, 306, 1920, 372, 2048, 396);
      ctx.stroke();

      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 584);
      ctx.bezierCurveTo(420, 618, 1020, 548, 1520, 608);
      ctx.bezierCurveTo(1780, 622, 1940, 602, 2048, 594);
      ctx.stroke();

      // Crimson-Red lower skirt racing pinstripe
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(0, 618, 2048, 12);
      ctx.restore();

      // 4. Bold Crisp Non-Mirrored Side Typography: "KERALA WHITE DJ" + "KOMBAN LIGHTS • KOCHI • TOURIST"
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(3,7,18,0.85)";
      ctx.shadowBlur = 14;
      ctx.font = "900 italic 114px 'Arial Black', Impact, sans-serif";
      ctx.lineWidth = 14;
      ctx.strokeStyle = "#08142b";
      ctx.strokeText("KERALA WHITE DJ", 1040, 496);
      var txtG = ctx.createLinearGradient(0, 440, 0, 550);
      txtG.addColorStop(0.0, "#ffffff");
      txtG.addColorStop(0.55, "#e0f2fe");
      txtG.addColorStop(1.0, "#fde047");
      ctx.fillStyle = txtG;
      ctx.fillText("KERALA WHITE DJ", 1040, 496);

      ctx.font = "900 32px 'Arial Black', sans-serif";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#08142b";
      ctx.strokeText("KERALA WHITE KING  •  KOCHI  •  DJ SOUND & LIGHTS", 1040, 566);
      ctx.fillStyle = "#fef08a";
      ctx.fillText("KERALA WHITE KING  •  KOCHI  •  DJ SOUND & LIGHTS", 1040, 566);

      // Upper cantrail crisp branding
      ctx.shadowBlur = 0;
      ctx.font = "900 italic 36px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#0284c7";
      ctx.fillText("KERALA WHITE KING  •  AIR SUSPENSION LUXURY COACH  •  KOCHI", 1040, 38);
      ctx.restore();

      // 5. Transparent cutouts for 2-axle wheel wells (z = +3.75 front, -2.65 rear), right boarding door, and left driver glass!
      ctx.globalCompositeOperation = "destination-out";
      [3.75, -2.65].forEach(function (wz) {
        ctx.beginPath();
        ctx.arc(zToX(wz), yToY(0.48), 0.60 * 169.26, Math.PI, 0, false);
        ctx.lineTo(zToX(wz) + 0.60 * 169.26, 650);
        ctx.lineTo(zToX(wz) - 0.60 * 169.26, 650);
        ctx.closePath();
        ctx.fill();
      });
      if (side === "right") {
        // Boarding door cutout at z = 4.92..5.82
        var dx0 = zToX(5.82);
        var dx1 = zToX(4.92);
        ctx.fillRect(Math.min(dx0, dx1), yToY(3.46), Math.abs(dx1 - dx0), 640);
      } else {
        // Dropped driver panoramic side window cutout at z = 4.94..6.04, y = 1.44..3.44
        var dgx0 = zToX(4.94);
        var dgx1 = zToX(6.04);
        ctx.fillRect(Math.min(dgx0, dgx1), yToY(3.44), Math.abs(dgx1 - dgx0), yToY(1.44) - yToY(3.44));
      }
      ctx.globalCompositeOperation = "source-over";

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeKeralaWhiteRearBadgeTex() {
      var key = "kerala_white_king_rear_v7";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 768;
      var ctx = c.getContext("2d");

      // Pure Glossy Pearl-White Rear Tail with Sweeping Cyan / Royal-Blue / Magenta / Gold Kerala Graphics!
      var bg = ctx.createLinearGradient(0, 0, 0, 768);
      bg.addColorStop(0.0, "#ffffff");
      bg.addColorStop(0.65, "#f8fafc");
      bg.addColorStop(1.0, "#e2e8f0");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 768);

      // Sweeping colorful Kerala wave ribbon across upper rear deck
      var rg = ctx.createLinearGradient(0, 0, 1024, 180);
      rg.addColorStop(0.0, "#0284c7");
      rg.addColorStop(0.35, "#ec4899");
      rg.addColorStop(0.68, "#2563eb");
      rg.addColorStop(1.0, "#0ea5e9");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(1024, 0);
      ctx.lineTo(1024, 128);
      ctx.quadraticCurveTo(512, 224, 0, 128);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 134);
      ctx.quadraticCurveTo(512, 230, 1024, 134);
      ctx.stroke();

      // Bold Glowing "KERALA WHITE KING" Rear Title
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 86px 'Arial Black', Impact, sans-serif";
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#08142b";
      ctx.strokeText("KERALA WHITE", 512, 274);
      var rwG = ctx.createLinearGradient(0, 224, 0, 316);
      rwG.addColorStop(0, "#0284c7");
      rwG.addColorStop(0.55, "#1d4ed8");
      rwG.addColorStop(1, "#a855f7");
      ctx.fillStyle = rwG;
      ctx.fillText("KERALA WHITE", 512, 274);

      ctx.font = "900 italic 48px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#ec4899";
      ctx.fillText("DJ KING  •  KOCHI", 512, 356);

      ctx.font = "800 28px 'Arial', sans-serif";
      ctx.fillStyle = "#0f172a";
      ctx.fillText("MEGA LIGHTS  •  AIR SUSPENSION  •  TOURIST", 512, 412);
      ctx.restore();

      // Sculpted Rear Engine Bay Horizontal Ventilation Louvers
      ctx.fillStyle = "#0f172a";
      for (var lv = 0; lv < 4; lv++) {
        ctx.fillRect(216, 462 + lv * 34, 592, 16);
      }

      // Crisp Cyan & Gold Bottom Accent Bars
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(48, 704, 928, 14);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(96, 728, 832, 10);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    // =========================================================================
    // ARIES TOURIST ("DEVIANT FORM") — 1:1 VIDEO-ACCURATE PROCEDURAL TEXTURES
    // Metallic cool-silver lower hull + gloss jet-black upper cabin + crimson
    // upper window header ("FEARLESS • CREDIBLE • POWERFUL"), massive tight
    // metallic "ARIES" visor lettering, subtle dark-cabin green mascot & TRN
    // dash badge, sculpted DEVIANT FORM nose, and crisp ARIES TOURIST side art!
    // =========================================================================
    function makeAriesFrontHeaderTex() {
      var key = "aries_tourist_front_hdr_v2";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 420;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 1024, 420);

      // Deep glossy jet-black curved upper windshield sun-visor fading cleanly into smoked glass
      var visG = ctx.createLinearGradient(0, 0, 0, 320);
      visG.addColorStop(0.0, "rgba(4, 6, 11, 0.99)");
      visG.addColorStop(0.62, "rgba(6, 9, 16, 0.95)");
      visG.addColorStop(0.84, "rgba(8, 12, 20, 0.58)");
      visG.addColorStop(1.0, "rgba(8, 12, 20, 0.0)");
      ctx.fillStyle = visG;
      ctx.fillRect(0, 0, 1024, 320);

      // Subtle sleek red brow highlight along top curve
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(46, 14, 932, 5);

      // MASSIVE, HEAVY, CLOSE-KERNED METALLIC CHROME-SILVER "ARIES" SPANNING 90% OF WINDSHIELD WIDTH (exact video match!)
      ctx.save();
      ctx.translate(512, 168);
      ctx.scale(1.16, 1.02);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 214px 'Arial Black', Impact, sans-serif";

      // Deep 3D extruded dark drop shadow
      ctx.fillStyle = "#03050a";
      ctx.fillText("ARIES", 8, 12);

      // Bold outer dark charcoal + crimson-red inner rim bevel
      ctx.lineWidth = 22;
      ctx.strokeStyle = "#090d16";
      ctx.strokeText("ARIES", 0, 0);
      ctx.lineWidth = 8;
      ctx.strokeStyle = "#991b1b";
      ctx.strokeText("ARIES", 0, 0);

      // Brushed gunmetal-to-chrome metallic gradient fill (matches video's silver-chrome visor letters!)
      var txtG = ctx.createLinearGradient(0, -96, 0, 96);
      txtG.addColorStop(0.0, "#f8fafc");
      txtG.addColorStop(0.32, "#cbd5e1");
      txtG.addColorStop(0.48, "#64748b");
      txtG.addColorStop(0.56, "#e2e8f0");
      txtG.addColorStop(0.85, "#cbd5e1");
      txtG.addColorStop(1.0, "#94a3b8");
      ctx.fillStyle = txtG;
      ctx.fillText("ARIES", 0, 0);

      // Sharp horizontal specular reflection slash across upper half of letters
      ctx.fillStyle = "rgba(255,255,255,0.24)";
      ctx.fillRect(-375, -56, 750, 14);
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeAriesInteriorCabinTex() {
      var key = "aries_tourist_interior_dj_v2";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 512);

      // Subtle atmospheric green/magenta ceiling DJ lights deep inside dark cabin (exact video vibe!)
      ctx.save();
      var spots = [
        [108, 96, "#ff2e93", 14], [176, 86, "#22ff55", 12],
        [336, 86, "#22ff55", 12], [404, 96, "#ff2e93", 14],
        [136, 152, "#22ff55", 9], [376, 152, "#22ff55", 9]
      ];
      spots.forEach(function (sp) {
        var rg = ctx.createRadialGradient(sp[0], sp[1], 2, sp[0], sp[1], sp[3] * 2.1);
        rg.addColorStop(0, sp[2]);
        rg.addColorStop(0.45, sp[2] + "99");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(sp[0], sp[1], sp[3] * 2.1, 0, Math.PI * 2);
        ctx.fill();
      });

      // Stylized Neon-Green Mascot / Demon Emblem centered inside upper dark cabin
      ctx.translate(256, 184);
      ctx.shadowColor = "#22ff55";
      ctx.shadowBlur = 18;
      ctx.strokeStyle = "#39ff14";
      ctx.fillStyle = "rgba(18, 52, 26, 0.52)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(48, -32);
      ctx.lineTo(38, 36);
      ctx.lineTo(0, 62);
      ctx.lineTo(-38, 36);
      ctx.lineTo(-48, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#86efac";
      ctx.beginPath();
      ctx.moveTo(-30, -10); ctx.lineTo(-7, -2); ctx.lineTo(-24, 10); ctx.closePath();
      ctx.moveTo(30, -10); ctx.lineTo(7, -2); ctx.lineTo(24, 10); ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Crisp Illuminated Red/White "TRN" Dashboard Badge on lower right behind smoked windshield!
      ctx.save();
      ctx.fillStyle = "rgba(6, 9, 15, 0.92)";
      ctx.fillRect(272, 412, 164, 52);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 4;
      ctx.strokeRect(272, 412, 164, 52);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 36px 'Arial Black', Impact, sans-serif";
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ffffff";
      ctx.fillText("T R N", 354, 440);
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeAriesFrontBumperTex() {
      var key = "aries_tourist_front_bump_v2";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      var ctx = c.getContext("2d");

      // Authentic Metallic Cool-Silver / Satin Titanium-Grey Front Nose Paint (exact video tone!)
      var bg = ctx.createLinearGradient(0, 0, 0, 512);
      bg.addColorStop(0.0, "#ced6e0");
      bg.addColorStop(0.30, "#c0c9d5");
      bg.addColorStop(0.68, "#aeb8c6");
      bg.addColorStop(1.0, "#9ba6b5");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 512);

      // Subtle glossy horizontal nose shoulder highlight & sculpted cheek bevels
      var sheen = ctx.createLinearGradient(0, 14, 0, 72);
      sheen.addColorStop(0, "rgba(255,255,255,0.42)");
      sheen.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 14, 1024, 58);

      // Crisp sculpted hood seam lines framing "DEVIANT FORM" upper silver nose bar
      ctx.strokeStyle = "rgba(15, 23, 42, 0.34)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(28, 134); ctx.lineTo(220, 152); ctx.lineTo(804, 152); ctx.lineTo(996, 134);
      ctx.stroke();

      // Iconic "DEVIANT FORM" Dark Satin Typography centered cleanly on upper silver bar!
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 44px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#0b0f18";
      ctx.fillText("DEVIANT  FORM", 512, 82);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(384, 114, 256, 4);
      ctx.restore();

      // Deep Matte-Black Sculpted Hexagonal/Trapezoidal Center Grille Cavity (ZERO yellow plate!)
      ctx.fillStyle = "#070a10";
      ctx.beginPath();
      ctx.moveTo(222, 162);
      ctx.lineTo(802, 162);
      ctx.lineTo(754, 376);
      ctx.lineTo(270, 376);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 6;
      ctx.stroke();

      // Fine dark honeycomb mesh hint inside grille cavity
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 2;
      for (var hy = 180; hy <= 362; hy += 18) {
        ctx.beginPath();
        ctx.moveTo(240, hy);
        ctx.lineTo(784, hy);
        ctx.stroke();
      }

      // Outer Sculpted Matte-Black Bumper Side Fog-Light Intakes flanking lower corners
      [-1, 1].forEach(function (side) {
        var bx = side < 0 ? 34 : 814;
        ctx.fillStyle = "#090d14";
        ctx.beginPath();
        ctx.moveTo(bx, 310);
        ctx.lineTo(bx + 176, 310);
        ctx.lineTo(bx + 158, 444);
        ctx.lineTo(bx + 18, 444);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(203, 213, 225, 0.35)";
        ctx.lineWidth = 4;
        ctx.stroke();
      });

      // Lower central recessed black intercooler slot + sculpted silver chin lip
      ctx.fillStyle = "#090d15";
      ctx.beginPath();
      ctx.moveTo(292, 396);
      ctx.lineTo(732, 396);
      ctx.lineTo(712, 456);
      ctx.lineTo(312, 456);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#c2cbd6";
      ctx.fillRect(42, 468, 940, 26);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(42, 494, 940, 18);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeAriesDoorArtTex() {
      var key = "aries_tourist_door_art_v2";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 512, 512);

      // Crisp clean white geometric perimeter frame matching video front entry door
      ctx.strokeStyle = "rgba(241, 245, 249, 0.90)";
      ctx.lineWidth = 10;
      ctx.strokeRect(20, 20, 472, 472);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 5;
      ctx.strokeRect(38, 38, 436, 436);

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 68px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText("ARIES", 256, 206);
      ctx.font = "900 28px 'Arial', sans-serif";
      ctx.fillStyle = "#ef4444";
      ctx.fillText("TOURIST", 256, 268);
      ctx.font = "800 22px 'Arial', sans-serif";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("DEVIANT FORM", 256, 330);
      ctx.restore();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeAriesSideLiveryTex(side) {
      var key = "aries_tourist_side_v2_" + side;
      if (texCache.has(key)) return texCache.get(key);
      var scaledObj = makeScaledCanvas(2048, 640);
      var c = scaledObj.canvas;
      var ctx = scaledObj.ctx;
      ctx.clearRect(0, 0, 2048, 640);

      // Coordinate helpers matching 12.10m coach flank (Z = -5.95..+6.15, local Y = 0.26..3.94, scaled Y*0.91 in world!)
      var zToX = function (wz) {
        return side === "right" ? ((6.15 - wz) / 12.10) * 2048 : ((wz + 5.95) / 12.10) * 2048;
      };
      var yToY = function (wy) { return ((3.94 - wy) / 3.68) * 640; };

      // 1. GLOSS JET-BLACK CANTRAIL + DEEP CRIMSON-RED UPPER WINDOW HEADER ("FEARLESS • CREDIBLE • POWERFUL")
      ctx.fillStyle = "#06090f";
      ctx.fillRect(0, 0, 2048, 36);
      var redG = ctx.createLinearGradient(0, 34, 0, 108);
      redG.addColorStop(0.0, "#dc2626");
      redG.addColorStop(0.55, "#b91c1c");
      redG.addColorStop(1.0, "#7f1d1d");
      ctx.fillStyle = redG;
      ctx.fillRect(0, 34, 2048, 72);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(0, 104, 2048, 5);

      // Bold slanted white block slogan across upper crimson window header (exact match to 00:00 & 00:21!)
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 44px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.72)";
      ctx.shadowBlur = 8;
      ctx.fillText("FEARLESS     •     CREDIBLE     •     POWERFUL", 1040, 70);
      ctx.restore();

      // Dynamic crisp crimson/white/black stylized diagonal window-top decals (matches video upper glass graphics!)
      ctx.save();
      var decStart = side === "right" ? 1320 : 140;
      ctx.fillStyle = "rgba(220, 38, 38, 0.90)";
      ctx.beginPath();
      ctx.moveTo(decStart, 108);
      ctx.lineTo(decStart + 290, 108);
      ctx.lineTo(decStart + 195, 224);
      ctx.lineTo(decStart + 85, 224);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(241, 245, 249, 0.92)";
      ctx.beginPath();
      ctx.moveTo(decStart + 305, 108);
      ctx.lineTo(decStart + 365, 108);
      ctx.lineTo(decStart + 270, 224);
      ctx.lineTo(decStart + 220, 224);
      ctx.closePath();
      ctx.fill();
      // Secondary stylized red window-corner accent near opposite end
      var decEnd = side === "right" ? 310 : 1440;
      ctx.fillStyle = "rgba(185, 28, 28, 0.86)";
      ctx.beginPath();
      ctx.moveTo(decEnd, 108);
      ctx.lineTo(decEnd + 180, 108);
      ctx.lineTo(decEnd + 130, 198);
      ctx.lineTo(decEnd + 40, 198);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 2. LOWER METALLIC COOL-SILVER / SATIN LIGHT-GREY HULL (exact tone match to video!)
      var lowerG = ctx.createLinearGradient(0, 348, 0, 640);
      lowerG.addColorStop(0.0, "#ccd4de");
      lowerG.addColorStop(0.42, "#bec7d3");
      lowerG.addColorStop(0.84, "#aab4c2");
      lowerG.addColorStop(1.0, "#97a2b2");
      ctx.fillStyle = lowerG;
      ctx.fillRect(0, 348, 2048, 292);

      // Gloss-black window beltline strip + crisp hairline crimson pinstripe
      ctx.fillStyle = "#080c14";
      ctx.fillRect(0, 344, 2048, 14);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(0, 358, 2048, 5);

      // Realistic Luggage Bay Door Seams & Flush Recessed Black Latches
      ctx.strokeStyle = "rgba(15, 23, 42, 0.36)";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 372, 2048, 222);
      [-1.40, -0.25, 0.90, 2.05, 3.05].forEach(function (sz) {
        var sx = zToX(sz);
        ctx.beginPath();
        ctx.moveTo(sx, 372);
        ctx.lineTo(sx, 594);
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(sx - 24, 548, 18, 10);
      });

      // Rear Quarter Horizontal Engine Cooling Louver Vents (z = -4.1..-5.45)
      var lvMinX = Math.min(zToX(-4.1), zToX(-5.45));
      var lvW = Math.abs(zToX(-4.1) - zToX(-5.45));
      ctx.fillStyle = "#111827";
      for (var li = 0; li < 6; li++) {
        ctx.fillRect(lvMinX, 412 + li * 22, lvW, 8);
      }

      // Lower matte-black aerodynamic side skirt trim + amber clearance markers
      ctx.fillStyle = "#0b0f18";
      ctx.fillRect(0, 612, 2048, 28);
      [-4.6, -0.7, 1.3, 4.4].forEach(function (mz) {
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(zToX(mz) - 18, 600, 36, 9);
      });

      // 3. ICONIC CRISP BLACK "ARIES" + "TOURIST" SIDE BRANDING (aspect-corrected so NEVER vertically squished!)
      // Plane is 12.10m x 3.35m (ratio 3.61), canvas is 2048 x 640 (ratio 3.20) -> scaleX = 0.89 for true typography!
      var brandX = zToX(1.35);
      ctx.save();
      ctx.translate(brandX, 488);
      ctx.scale(0.92, 1.0);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Sleek crimson-red diagonal slash accent beside ARIES
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-228, -46);
      ctx.lineTo(-196, -46);
      ctx.lineTo(-220, 48);
      ctx.lineTo(-252, 48);
      ctx.closePath();
      ctx.fill();

      ctx.font = "900 italic 114px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#080c14";
      ctx.fillText("ARIES", 22, -12);

      ctx.font = "900 32px 'Arial Black', sans-serif";
      ctx.fillStyle = "#1e293b";
      ctx.fillText("T O U R I S T", 22, 54);
      ctx.restore();

      // Secondary crisp "DEVIANT FORM" stamp toward rear quarter
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 26px 'Arial Black', sans-serif";
      ctx.fillStyle = "#991b1b";
      ctx.fillText("DEVIANT FORM", zToX(-1.05), 412);
      ctx.restore();

      // 4. Clean Circular Wheel-Arch Cutouts (exact match to 0.62m radius centered at world Y=0.53 -> local Y=0.582!)
      ctx.globalCompositeOperation = "destination-out";
      [3.75, -2.65].forEach(function (wz) {
        var cx = zToX(wz);
        var cy = yToY(0.582);
        var rx = 0.63 * (2048 / 12.10);
        var ry = (0.63 / 0.91) * (640 / 3.68);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, false);
        ctx.lineTo(cx + rx, 650);
        ctx.lineTo(cx - rx, 650);
        ctx.closePath();
        ctx.fill();
      });
      if (side === "right") {
        var dx0 = zToX(5.82);
        var dx1 = zToX(4.92);
        ctx.fillRect(Math.min(dx0, dx1), yToY(3.46), Math.abs(dx1 - dx0), 640);
      } else {
        var dgx0 = zToX(4.94);
        var dgx1 = zToX(6.04);
        ctx.fillRect(Math.min(dgx0, dgx1), yToY(3.44), Math.abs(dgx1 - dgx0), yToY(1.44) - yToY(3.44));
      }
      ctx.globalCompositeOperation = "source-over";

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    function makeAriesRearBadgeTex() {
      var key = "aries_tourist_rear_v2";
      if (texCache.has(key)) return texCache.get(key);
      var c = document.createElement("canvas");
      c.width = 1024;
      c.height = 768;
      var ctx = c.getContext("2d");

      // Matching Metallic Cool-Silver Rear Engine Deck
      var bg = ctx.createLinearGradient(0, 0, 0, 768);
      bg.addColorStop(0.0, "#ccd4de");
      bg.addColorStop(0.52, "#bcc6d2");
      bg.addColorStop(1.0, "#9ea9b8");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, 768);

      // Top crimson accent bar
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, 1024, 54);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 italic 30px 'Arial Black', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("FEARLESS  •  CREDIBLE  •  POWERFUL", 512, 28);

      // Bold "ARIES" + crimson "TOURIST" rear branding
      ctx.font = "900 italic 148px 'Arial Black', Impact, sans-serif";
      ctx.fillStyle = "#080c14";
      ctx.fillText("ARIES", 512, 228);
      ctx.font = "900 46px 'Arial Black', sans-serif";
      ctx.fillStyle = "#b91c1c";
      ctx.fillText("T O U R I S T", 512, 326);

      // Sleek matte-black "DEVIANT FORM" recessed rear plate & engine bay vents
      ctx.fillStyle = "#090d16";
      ctx.fillRect(176, 404, 672, 80);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 4;
      ctx.strokeRect(176, 404, 672, 80);
      ctx.font = "900 38px 'Arial Black', sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText("DEVIANT  FORM", 512, 446);

      for (var rv = 0; rv < 4; rv++) {
        ctx.fillStyle = "#111827";
        ctx.fillRect(216, 524 + rv * 26, 592, 11);
      }

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(88, 676, 848, 12);

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      texCache.set(key, tex);
      return tex;
    }

    // =========================================================================
    // BESPOKE 3-AXLE / 2-AXLE SCULPTED SHERU TRAVELS & KERALA DJ COACH SHELL
    // =========================================================================
    function buildSheruTravelsBespokeShell(interior, M, glossBlackMat, isDjMassCoach, isKeralaWhiteDj, isAriesTourist) {
      var isTwoAxleDj = !!(isDjMassCoach || isKeralaWhiteDj);
      var shellGrp = new THREE.Group();
      shellGrp.name = isAriesTourist
        ? "AriesTouristDeviantFormShell"
        : (isKeralaWhiteDj ? "KeralaWhiteDjBespokeShell" : (isDjMassCoach ? "KeralaMassDjBespokeShell" : "SheruTravelsBespoke3AxleShell"));

      var obsidianMat = isAriesTourist
        ? getMat("aries_tourist_silver_body_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0xc0c9d5,
              roughness: 0.14,
              metalness: 0.42,
              clearcoat: 1.0,
              clearcoatRoughness: 0.035,
              envMapIntensity: 2.45
            });
          })
        : (isKeralaWhiteDj
          ? getMat("kerala_white_pearl_body_v1", function () {
              return new THREE.MeshPhysicalMaterial({
                color: 0xf8fafc,
                roughness: 0.10,
                metalness: 0.16,
                clearcoat: 1.0,
                clearcoatRoughness: 0.025,
                envMapIntensity: 2.25
              });
            })
          : getMat("sheru_bespoke_obsidian_v2", function () {
              return new THREE.MeshPhysicalMaterial({
                color: 0x05070d,
                roughness: 0.05,
                metalness: 0.54,
                clearcoat: 1.0,
                clearcoatRoughness: 0.02,
                envMapIntensity: 2.55
              });
            }));
      var upperRoofMat = isAriesTourist ? glossBlackMat : obsidianMat;
      var darkCarbonMat = isKeralaWhiteDj
        ? getMat("kerala_white_accent_trim_v1", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x1e293b,
              roughness: 0.22,
              metalness: 0.48,
              clearcoat: 0.9,
              clearcoatRoughness: 0.06,
              envMapIntensity: 1.9
            });
          })
        : getMat("sheru_bespoke_carbon_v1", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x10141e,
              roughness: 0.24,
              metalness: 0.55,
              clearcoat: 0.85,
              clearcoatRoughness: 0.08,
              envMapIntensity: 1.9
            });
          });
      var darkWellMat = getMat("sheru_bespoke_well_v1", function () {
        return new THREE.MeshStandardMaterial({ color: 0x07090d, roughness: 0.92, metalness: 0.06, side: THREE.DoubleSide });
      });
      // For Kerala DJ Coaches (ARIES Tourist, Black Mass DJ & Pearl-White DJ): Deep glossy dark-smoked limousine side glass!
      var clearSideGlassMat = isAriesTourist
        ? getMat("aries_smoked_limo_side_glass_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x05080f,
              roughness: 0.025,
              metalness: 0.34,
              clearcoat: 1.0,
              clearcoatRoughness: 0.015,
              envMapIntensity: 2.60,
              transparent: true,
              opacity: 0.88,
              depthWrite: false,
              side: THREE.FrontSide
            });
          })
        : (isTwoAxleDj
          ? getMat(isKeralaWhiteDj ? "dj_white_smoked_side_glass_v1" : "dj_mass_smoked_side_glass_v3", function () {
              return new THREE.MeshPhysicalMaterial({
                color: isKeralaWhiteDj ? 0x091628 : 0x04070e,
                roughness: 0.03,
                metalness: 0.30,
                clearcoat: 1.0,
                clearcoatRoughness: 0.015,
                envMapIntensity: 2.45,
                transparent: true,
                opacity: isKeralaWhiteDj ? 0.78 : 0.88,
                depthWrite: false,
                side: THREE.FrontSide
              });
            })
        : getMat("sheru_bespoke_clear_glass_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x0d1f36,
              roughness: 0.02,
              metalness: 0.16,
              clearcoat: 1.0,
              clearcoatRoughness: 0.015,
              envMapIntensity: 2.35,
              transparent: true,
              opacity: 0.16,
              depthWrite: false,
              side: THREE.FrontSide
            });
          }));
      var smokedRearSideGlassMat = getMat("sheru_bespoke_smoked_rear_glass_v1", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0x05070c,
          roughness: 0.04,
          metalness: 0.22,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 2.1,
          transparent: true,
          opacity: isTwoAxleDj ? 0.90 : 0.74,
          depthWrite: false,
          side: THREE.FrontSide
        });
      });
      var metallicGoldMat = getMat("sheru_bespoke_metal_gold_v2", function () {
        return new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xd97706,
          emissiveIntensity: 0.48,
          roughness: 0.18,
          metalness: 0.88
        });
      });
      var rearRedLedMat = getMat("sheru_bespoke_rear_red_led_v1", function () {
        return new THREE.MeshBasicMaterial({ color: 0xff1e2d });
      });
      var rearRedCoreMat = getMat("sheru_bespoke_rear_red_core_v1", function () {
        return new THREE.MeshBasicMaterial({ color: 0xff6b72 });
      });

      // Helper: Extrude lower flank panel in (Z, Y) plane!
      // - Kerala White DJ ("kerala_white_dj"): STRETCHED 12.10m CARLO Two-Tone Coach (Pure-White Lower Flank Y = 0.24..1.94 + Orange-Red Beltline + Jet-Black Smoked Glass Upper Half!)
      // - Kerala Mass DJ ("dj_mass_coach"): 10.70m 2-axle Kerala tourist coach (preserved separately!)
      // - Sheru Travels ("sheru_travels"): 10.70m flagship 3-axle coach.
      function makeFlankGeo(cacheKey, hasDoorCutout, isTwoAxleDj, isWhiteSuperHigh) {
        return getGeo(cacheKey, function () {
          var s = new THREE.Shape();
          if (isWhiteSuperHigh) {
            // STRETCHED 12.10m Two-Tone Super Coach Flank (Z = -5.95 .. +6.15)
            s.moveTo(-5.95, 0.30);
            s.lineTo(-5.80, 0.22);
            if (isAriesTourist) {
              // Inverse-Y compensated circular wheel arches (perfect r=0.62m circles in world space at Y=0.53m!)
              s.lineTo(-3.26, 0.22);
              s.absellipse(-2.65, 0.582, 0.62, 0.681, Math.PI + 0.52, -0.52, true, 0);
              s.lineTo(3.14, 0.22);
              s.absellipse(3.75, 0.582, 0.62, 0.681, Math.PI + 0.52, -0.52, true, 0);
            } else {
              // Rear drive wheel arch (z = -2.65)
              s.lineTo(-3.22, 0.22);
              s.absarc(-2.65, 0.48, 0.57, Math.PI + 0.38, -0.38, true);
              // Slammed pure-white lower side skirt
              s.lineTo(3.18, 0.22);
              // Front steer wheel arch (z = +3.75)
              s.absarc(3.75, 0.48, 0.57, Math.PI + 0.38, -0.38, true);
            }
            if (hasDoorCutout) {
              // Right (+X) curb side: stop cleanly at front boarding door rear jamb (z = +4.96)
              s.lineTo(4.96, 0.22);
              s.lineTo(4.96, 1.94);
            } else {
              // Left (-X) driver side: sleek dropped panoramic cockpit window sill (y = 1.44)
              s.lineTo(6.04, 0.22);
              s.lineTo(6.15, 0.38);
              s.lineTo(6.12, 1.48);
              s.lineTo(5.86, 1.44);
              s.lineTo(4.98, 1.44);
              s.lineTo(4.82, 1.94);
            }
            // Crisp horizontal beltline (Y = 1.94 -> tall flush black glass bay Y = 1.94..3.50 + black cantrail Y = 3.50..3.98!)
            s.lineTo(-5.95, 1.94);
            s.closePath();
          } else {
            // Trace bottom skirt from rear (-5.32) forward to front (+5.32)
            s.moveTo(-5.32, 0.36);
            s.lineTo(-5.18, 0.28);
            if (isTwoAxleDj) {
              s.lineTo(-2.84, 0.28);
              s.absarc(-2.28, 0.48, 0.56, Math.PI + 0.33, -0.33, true);
              s.lineTo(2.79, 0.28);
              s.absarc(3.35, 0.48, 0.56, Math.PI + 0.33, -0.33, true);
            } else {
              s.lineTo(-3.68, 0.30);
              s.absarc(-3.12, 0.48, 0.56, Math.PI + 0.33, -0.33, true);
              s.lineTo(-2.36, 0.30);
              s.absarc(-1.80, 0.48, 0.56, Math.PI + 0.33, -0.33, true);
              s.lineTo(2.96, 0.30);
              s.absarc(3.52, 0.48, 0.56, Math.PI + 0.33, -0.33, true);
            }
            if (hasDoorCutout) {
              s.lineTo(4.18, 0.28);
              s.lineTo(4.18, isTwoAxleDj ? 2.22 : 1.92);
            } else {
              s.lineTo(5.20, 0.28);
              s.lineTo(5.32, 0.44);
              s.lineTo(5.26, 1.18);
              s.lineTo(5.02, isTwoAxleDj ? 1.58 : 1.44);
              s.lineTo(4.16, isTwoAxleDj ? 1.58 : 1.44);
              s.lineTo(4.06, isTwoAxleDj ? 2.22 : 1.92);
            }
            if (isTwoAxleDj) {
              s.lineTo(-1.50, 2.34);
              s.lineTo(-5.32, 2.58);
            } else {
              s.lineTo(-5.32, 1.92);
            }
            s.closePath();
          }

          var g = new THREE.ExtrudeGeometry(s, {
            depth: 0.095,
            bevelEnabled: true,
            bevelThickness: 0.015,
            bevelSize: 0.015,
            bevelSegments: 2,
            curveSegments: 20
          });
          g.rotateY(-Math.PI / 2);
          return g;
        });
      }

      // Left (-X) flank outer skin at x = -1.105
      var leftFlank = new THREE.Mesh(
        makeFlankGeo(isAriesTourist ? "aries_flank_L_v2" : (isKeralaWhiteDj ? "kw_carlo_flank_L_v6" : (isTwoAxleDj ? "dj_mass_flank_L_v4" : "sheru_flank_L_v4")), false, isTwoAxleDj, isKeralaWhiteDj),
        obsidianMat
      );
      leftFlank.position.set(-1.005, 0, 0);
      leftFlank.castShadow = true;
      leftFlank.receiveShadow = true;
      // Right (+X) flank outer skin at x = +1.105
      var rightFlank = new THREE.Mesh(
        makeFlankGeo(isAriesTourist ? "aries_flank_R_v2" : (isKeralaWhiteDj ? "kw_carlo_flank_R_v6" : (isTwoAxleDj ? "dj_mass_flank_R_v4" : "sheru_flank_R_v4")), true, isTwoAxleDj, isKeralaWhiteDj),
        obsidianMat
      );
      rightFlank.position.set(1.100, 0, 0);
      rightFlank.castShadow = true;
      rightFlank.receiveShadow = true;
      // Right (+X) sleek front nose cheek ahead of boarding doorway
      var rightNoseCheek = new THREE.Mesh(
        isKeralaWhiteDj
          ? getGeo("kw_r_nose_cheek_v6", function () { return new THREE.BoxGeometry(0.11, 1.24, 0.42); })
          : getGeo("sheru_r_nose_cheek_v4", function () { return new THREE.BoxGeometry(0.11, 0.86, 0.38); }),
        obsidianMat
      );
      rightNoseCheek.position.set(1.045, isKeralaWhiteDj ? 0.86 : 0.72, isKeralaWhiteDj ? 5.93 : 5.13);
      shellGrp.add(leftFlank, rightFlank, rightNoseCheek);

      // Subtle modern chamfered luggage-bay seam grooves
      var seamLineGeo = getGeo("sheru_lug_seam_v4", function () { return new THREE.BoxGeometry(0.012, 1.02, 0.014); });
      [-1, 1].forEach(function (s) {
        [-0.82, 0.34, 1.50, 2.66].forEach(function (sz) {
          var sm = new THREE.Mesh(seamLineGeo, darkCarbonMat);
          sm.position.set(s * 1.112, 0.96, sz);
          shellGrp.add(sm);
        });
      });

      // Real dark wheel-well tubs, backing discs & sculpted fender arch lips
      var tubDrumGeo = getGeo("sheru_wheel_tub_v4", function () {
        var g = new THREE.CylinderGeometry(0.555, 0.555, 0.44, 18, 1, true, 0, Math.PI);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var tubBackGeo = getGeo("sheru_wheel_back_v4", function () { return new THREE.CircleGeometry(0.56, 16); });
      var fenderLipGeo = getGeo("sheru_fender_lip_v4", function () {
        var g = new THREE.TorusGeometry(0.562, 0.024, 7, 22, Math.PI);
        g.rotateY(Math.PI / 2);
        return g;
      });
      (isKeralaWhiteDj ? [3.75, -2.65] : (isTwoAxleDj ? [3.35, -2.28] : [3.52, -1.80, -3.12])).forEach(function (az) {
        [-1, 1].forEach(function (ws) {
          var tub = new THREE.Mesh(tubDrumGeo, darkWellMat);
          tub.position.set(ws * 0.88, isAriesTourist ? 0.582 : 0.48, az);
          if (isAriesTourist) tub.scale.set(1, 1.22, 1.12);
          var tBack = new THREE.Mesh(tubBackGeo, darkWellMat);
          tBack.position.set(ws * 0.67, isAriesTourist ? 0.582 : 0.48, az);
          tBack.rotation.y = ws > 0 ? Math.PI / 2 : -Math.PI / 2;
          if (isAriesTourist) tBack.scale.set(1.12, 1.22, 1);
          var lip = new THREE.Mesh(fenderLipGeo, glossBlackMat);
          lip.position.set(ws * 1.108, isAriesTourist ? 0.582 : 0.48, az);
          if (isAriesTourist) lip.scale.set(1.35, 1.21, 1.10);
          shellGrp.add(tub, tBack, lip);
        });
      });

      // Solid Underbody Chassis Belly Pan
      var bellyPan = new THREE.Mesh(
        isKeralaWhiteDj
          ? getGeo("kw_belly_pan_v5", function () { return new THREE.BoxGeometry(1.98, 0.24, 11.75); })
          : getGeo("sheru_belly_pan_v4", function () { return new THREE.BoxGeometry(1.98, 0.24, 10.30); }),
        darkWellMat
      );
      bellyPan.position.set(0, 0.42, isKeralaWhiteDj ? 0.08 : -0.02);
      shellGrp.add(bellyPan);

      // Sculpted Aerodynamic Super High-Deck Curved Roof Dome (JET GLOSS BLACK on CARLO two-tone edition!)
      var roofDomeGeo = isKeralaWhiteDj
        ? getGeo("kw_super_roof_dome_v5", function () {
            var rs = new THREE.Shape();
            rs.moveTo(-5.94, 3.68);
            rs.quadraticCurveTo(-5.90, 3.96, -5.35, 3.98);
            rs.lineTo(4.78, 3.98);
            rs.quadraticCurveTo(5.64, 4.02, 5.96, 3.74);
            rs.lineTo(5.72, 3.68);
            rs.lineTo(-5.94, 3.68);
            rs.closePath();
            var g = new THREE.ExtrudeGeometry(rs, {
              depth: 2.04,
              bevelEnabled: true,
              bevelThickness: 0.082,
              bevelSize: 0.060,
              bevelSegments: 3,
              curveSegments: 18
            });
            g.rotateY(-Math.PI / 2);
            g.translate(1.02, 0, 0);
            return g;
          })
        : getGeo("sheru_roof_dome_v4", function () {
            var rs = new THREE.Shape();
            rs.moveTo(-5.30, 3.34);
            rs.quadraticCurveTo(-5.28, 3.57, -4.82, 3.58);
            rs.lineTo(4.02, 3.58);
            rs.quadraticCurveTo(4.72, 3.58, 4.92, 3.34);
            rs.lineTo(-5.30, 3.34);
            rs.closePath();
            var g = new THREE.ExtrudeGeometry(rs, {
              depth: 2.02,
              bevelEnabled: true,
              bevelThickness: 0.080,
              bevelSize: 0.058,
              bevelSegments: 3,
              curveSegments: 16
            });
            g.rotateY(-Math.PI / 2);
            g.translate(1.01, 0, 0);
            return g;
          });
      var roofDome = new THREE.Mesh(roofDomeGeo, upperRoofMat);
      roofDome.castShadow = true;
      roofDome.receiveShadow = true;
      shellGrp.add(roofDome);

      // Sleek Gloss-Black Roof AC/Luggage Hump + Front Aero Roof Louver Scoop on CARLO!
      var acBaseY = isKeralaWhiteDj ? 3.98 : 3.59;
      function addRoofAcPod(cz, len, w, h, key, useMat) {
        var podGeo = getGeo(key, function () {
          var ps = new THREE.Shape();
          var hl = len * 0.5;
          ps.moveTo(-hl, 0);
          ps.lineTo(-hl + 0.22, h);
          ps.lineTo(hl - 0.26, h);
          ps.lineTo(hl, 0);
          ps.closePath();
          var g = new THREE.ExtrudeGeometry(ps, {
            depth: w,
            bevelEnabled: true,
            bevelThickness: 0.036,
            bevelSize: 0.028,
            bevelSegments: 2
          });
          g.rotateY(-Math.PI / 2);
          g.translate(w * 0.5, 0, 0);
          return g;
        });
        var pod = new THREE.Mesh(podGeo, useMat || obsidianMat);
        pod.position.set(0, acBaseY, cz);
        shellGrp.add(pod);
        var louvGeo = getGeo(key + "_lv", function () { return new THREE.BoxGeometry(0.025, h * 0.46, len * 0.72); });
        var trimGeo = getGeo(key + "_tr", function () { return new THREE.BoxGeometry(0.018, 0.016, len * 0.76); });
        [-1, 1].forEach(function (s) {
          var lv = new THREE.Mesh(louvGeo, darkCarbonMat);
          lv.position.set(s * (w * 0.5 + 0.032), acBaseY + h * 0.46, cz);
          shellGrp.add(lv);
          if (!isTwoAxleDj) {
            var tr = new THREE.Mesh(trimGeo, metallicGoldMat);
            tr.position.set(s * (w * 0.5 + 0.038), acBaseY + h * 0.84, cz);
            shellGrp.add(tr);
          }
        });
      }
      if (isKeralaWhiteDj) {
        // Gloss-Black Roof AC Pods on ARIES Tourist two-tone coach; Pearl-White on Kerala White DJ!
        addRoofAcPod(0.85, 3.30, 1.38, 0.125, "kw_king_ac_pod_front_v7", upperRoofMat);
        addRoofAcPod(-2.90, 2.35, 1.28, 0.105, "kw_king_ac_pod_rear_v7", upperRoofMat);
      } else if (isTwoAxleDj) {
        addRoofAcPod(-0.55, 3.60, 1.24, 0.088, "dj_mass_ac_pod_stealth_v1", obsidianMat);
      } else {
        addRoofAcPod(0.55, 3.12, 1.38, 0.135, "sheru_ac_pod_mid_v4", obsidianMat);
        addRoofAcPod(-2.65, 2.15, 1.28, 0.112, "sheru_ac_pod_rear_v4", obsidianMat);
      }

      // ULTRA-TALL FLUSH MODERN PANORAMIC SMOKED-BLUE SIDE GLAZING + UPPER CANTRAILS!
      if (isKeralaWhiteDj) {
        var kwSideGlassGeo = getGeo("kw_king_side_glass_v7", function () { return new THREE.PlaneGeometry(10.68, 1.56); });
        var kwDrvGlassGeo = getGeo("kw_king_drv_glass_v7", function () { return new THREE.PlaneGeometry(1.06, 2.02); });
        var kwDPillarGeo = getGeo("kw_king_dpillar_v7", function () { return new THREE.BoxGeometry(0.11, 1.98, 0.24); });
        var kwMullionGeo = getGeo("kw_king_mullion_v7", function () { return new THREE.BoxGeometry(0.032, 1.56, 0.058); });
        var kwSillTrimGeo = getGeo("kw_king_sill_v7", function () { return new THREE.BoxGeometry(0.030, 0.044, 10.90); });
        var kwTopCantrailGeo = getGeo("kw_king_cantrail_w_v7", function () { return new THREE.BoxGeometry(0.068, 0.44, 11.88); });

        [-1, 1].forEach(function (s) {
          // Tall Flush Modern Smoked Panoramic Side Glass Bay (Y = 1.94 .. 3.50, Z = -5.78 .. +4.90)
          var winPan = new THREE.Mesh(kwSideGlassGeo, clearSideGlassMat);
          winPan.position.set(s * 1.096, 2.72, -0.44);
          winPan.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
          winPan.renderOrder = 3;
          if (isAriesTourist) winPan.userData.preserveCoachGlass = true;
          // Rear D-pillar corner (Gloss-Black on ARIES two-tone, Pearl-White on Kerala White DJ)
          var dPil = new THREE.Mesh(kwDPillarGeo, upperRoofMat);
          dPil.position.set(s * 1.042, 2.92, -5.86);
          // Crisp Gloss-Black Window Sill Trim
          var sillTrim = new THREE.Mesh(kwSillTrimGeo, glossBlackMat);
          sillTrim.position.set(s * 1.104, 1.93, -0.49);
          // Upper Cantrail Fascia (Gloss-Black on ARIES two-tone, Pearl-White on Kerala White DJ)
          var cant = new THREE.Mesh(kwTopCantrailGeo, upperRoofMat);
          cant.position.set(s * 1.066, 3.68, 0.02);
          shellGrp.add(winPan, dPil, sillTrim, cant);

          // Crisp Gloss-Black Window Mullions
          [-4.80, -3.72, -2.64, -1.56, -0.48, 0.60, 1.68, 2.76, 3.84, 4.90].forEach(function (mz) {
            var mul = new THREE.Mesh(kwMullionGeo, glossBlackMat);
            mul.position.set(s * 1.102, 2.72, mz);
            shellGrp.add(mul);
          });
        });
        // Left (-X) massive dropped panoramic driver side glass (Z = +4.92..+5.98, Y = 1.44..3.46)
        var kwDrvGlass = new THREE.Mesh(kwDrvGlassGeo, clearSideGlassMat);
        kwDrvGlass.position.set(-1.096, 2.45, 5.45);
        kwDrvGlass.rotation.y = -Math.PI / 2;
        kwDrvGlass.renderOrder = 3;
        if (isAriesTourist) kwDrvGlass.userData.preserveCoachGlass = true;
        shellGrp.add(kwDrvGlass);
      } else {
        var sideClearGeo = getGeo("sheru_side_clear_glass_v4", function () { return new THREE.PlaneGeometry(7.72, 1.44); });
        var sideRearSmokeGeo = getGeo("sheru_side_smoke_glass_v4", function () { return new THREE.PlaneGeometry(1.56, 1.44); });
        var drvWinGlassGeo = getGeo("sheru_drv_side_glass_v4", function () { return new THREE.PlaneGeometry(0.92, 1.88); });
        var dPillarGeo = getGeo("sheru_d_pillar_v4", function () { return new THREE.BoxGeometry(0.11, 1.48, 0.24); });
        var sideMullionGeo = getGeo("sheru_side_mul_v4", function () { return new THREE.BoxGeometry(0.030, 1.46, 0.056); });
        var sillTrimGeo = getGeo("sheru_sill_trim_v4", function () { return new THREE.BoxGeometry(0.030, 0.044, 9.48); });
        var cantrailGeo = getGeo("sheru_cantrail_v4", function () { return new THREE.BoxGeometry(0.052, 0.14, 10.22); });

        [-1, 1].forEach(function (s) {
          var winClear = new THREE.Mesh(sideClearGeo, clearSideGlassMat);
          winClear.position.set(s * 1.092, 2.64, 0.24);
          winClear.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
          winClear.renderOrder = 3;
          var winSmoke = new THREE.Mesh(sideRearSmokeGeo, smokedRearSideGlassMat);
          winSmoke.position.set(s * 1.092, 2.64, -4.40);
          winSmoke.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
          winSmoke.renderOrder = 3;
          var dPil = new THREE.Mesh(dPillarGeo, obsidianMat);
          dPil.position.set(s * 1.042, 2.64, -5.24);
          var sill = new THREE.Mesh(sillTrimGeo, glossBlackMat);
          sill.position.set(s * 1.094, 1.92, -0.58);
          var cant = new THREE.Mesh(cantrailGeo, obsidianMat);
          cant.position.set(s * 1.072, 3.40, -0.22);
          shellGrp.add(winClear, winSmoke, dPil, sill, cant);

          [-4.34, -3.28, -2.22, -1.16, -0.10, 0.96, 2.02, 3.08, 4.12].forEach(function (mz) {
            var mul = new THREE.Mesh(sideMullionGeo, glossBlackMat);
            mul.position.set(s * 1.096, 2.64, mz);
            shellGrp.add(mul);
          });
        });

        var drvSideGlass = new THREE.Mesh(drvWinGlassGeo, clearSideGlassMat);
        drvSideGlass.position.set(-1.092, 2.38, 4.58);
        drvSideGlass.rotation.y = -Math.PI / 2;
        drvSideGlass.renderOrder = 3;
        shellGrp.add(drvSideGlass);
      }

      // SCULPTED MODERN FRONT NOSE SHELL!
      if (isKeralaWhiteDj) {
        // KERALA WHITE DJ — PURE PEARL-WHITE SCULPTED HIGH-DECK NOSE + WIDE CHROME-SLAT SMILE GRILLE + AERO CHIN SPLITTER!
        var kwFrontCore = new THREE.Mesh(
          getGeo("kw_king_front_core_v7", function () { return new THREE.BoxGeometry(2.12, 1.24, 0.34); }),
          obsidianMat
        );
        kwFrontCore.position.set(0, 0.86, 5.96);
        var kwFrontCornerGeo = getGeo("kw_king_front_corner_v7", function () { return new THREE.CylinderGeometry(0.13, 0.13, 1.24, 16); });
        [-1, 1].forEach(function (s) {
          var fc = new THREE.Mesh(kwFrontCornerGeo, obsidianMat);
          fc.position.set(s * 0.995, 0.86, 5.99);
          shellGrp.add(fc);
        });

        // Sleek Modern Lower Aero Chin Splitter
        var kwChinSplitter = new THREE.Mesh(
          getGeo("kw_king_chin_split_v7", function () { return new THREE.BoxGeometry(2.10, 0.085, 0.18); }),
          darkCarbonMat
        );
        kwChinSplitter.position.set(0, 0.255, 6.085);

        // Recessed Dark Center Intercooler Grille + 3D Sculpted Slats & ARIES Aero Bumper Trim!
        var kwGrilleCavity = new THREE.Mesh(
          getGeo("kw_king_grille_cav_v7", function () { return new THREE.BoxGeometry(1.16, 0.38, 0.055); }),
          darkWellMat
        );
        kwGrilleCavity.position.set(0, 0.76, 6.122);
        [
          { y: 0.90, w: 1.08 },
          { y: 0.81, w: 1.04 },
          { y: 0.72, w: 0.98 },
          { y: 0.63, w: 0.92 }
        ].forEach(function (sl, si) {
          var slat = new THREE.Mesh(
            getGeo("kw_king_grille_slat_v7_" + si, function () { return new THREE.BoxGeometry(sl.w, 0.024, 0.036); }),
            isAriesTourist ? (si === 0 ? M.chrome : darkCarbonMat) : M.chrome
          );
          slat.position.set(0, sl.y, isAriesTourist ? 6.178 : 6.148);
          shellGrp.add(slat);
        });

        if (isAriesTourist) {
          // 3D Sculpted Metallic-Silver Projecting Lower Bumper Lip + Cheek Blades + Curved Gloss-Black Aero Roof Brow!
          var ariesLowerLip = new THREE.Mesh(
            getGeo("aries_lower_chin_lip_v2", function () { return new THREE.BoxGeometry(2.14, 0.14, 0.14); }),
            obsidianMat
          );
          ariesLowerLip.position.set(0, 0.34, 6.165);
          var ariesCenterEmblem = new THREE.Mesh(
            getGeo("aries_center_badge_v2", function () { return new THREE.BoxGeometry(0.14, 0.14, 0.042); }),
            M.chrome
          );
          ariesCenterEmblem.position.set(0, 0.86, 6.192);
          ariesCenterEmblem.rotation.z = Math.PI / 4;
          var ariesBrowFairing = new THREE.Mesh(
            getGeo("aries_roof_brow_fairing_v2", function () {
              var bs = new THREE.Shape();
              bs.moveTo(-1.05, 0);
              bs.quadraticCurveTo(0, 0.16, 1.05, 0);
              bs.lineTo(1.02, -0.18);
              bs.quadraticCurveTo(0, -0.08, -1.02, -0.18);
              bs.closePath();
              return new THREE.ExtrudeGeometry(bs, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.028, bevelSegments: 3 });
            }),
            glossBlackMat
          );
          ariesBrowFairing.position.set(0, 3.86, 5.46);
          shellGrp.add(ariesLowerLip, ariesCenterEmblem, ariesBrowFairing);
        }

        shellGrp.add(kwFrontCore, kwChinSplitter, kwGrilleCavity);
      } else {
        var frontBodyCore = new THREE.Mesh(
          getGeo("sheru_front_body_core_v4", function () { return new THREE.BoxGeometry(2.12, 0.84, 0.28); }),
          obsidianMat
        );
        frontBodyCore.position.set(0, 0.72, 5.16);
        var frontChinSplitter = new THREE.Mesh(
          getGeo("sheru_front_chin_split_v4", function () { return new THREE.BoxGeometry(2.06, 0.075, 0.16); }),
          darkCarbonMat
        );
        frontChinSplitter.position.set(0, 0.305, 5.26);
        var frontCornerGeo = getGeo("sheru_front_corner_v4", function () { return new THREE.CylinderGeometry(0.11, 0.11, 0.84, 14); });
        [-1, 1].forEach(function (s) {
          var fc = new THREE.Mesh(frontCornerGeo, obsidianMat);
          fc.position.set(s * 1.00, 0.72, 5.19);
          shellGrp.add(fc);
        });
        var frontLowerGrille = new THREE.Mesh(
          getGeo("sheru_front_lgrille_v4", function () { return new THREE.BoxGeometry(1.12, 0.26, 0.055); }),
          darkWellMat
        );
        frontLowerGrille.position.set(0, 0.64, 5.298);
        var grilleSlatGeo = getGeo("sheru_front_gslat_v4", function () { return new THREE.BoxGeometry(1.02, 0.016, 0.024); });
        [0.58, 0.64, 0.70].forEach(function (gy) {
          var gs = new THREE.Mesh(grilleSlatGeo, darkCarbonMat);
          gs.position.set(0, gy, 5.322);
          shellGrp.add(gs);
        });
        shellGrp.add(frontBodyCore, frontChinSplitter, frontLowerGrille);
      }

      // =========================================================================
      // COMPLETE DETAILED TWO-TONE REAR TAIL, EXTENDED WHITE REAR LIP, 4-FIN
      // DIFFUSER, QUAD CHROME EXHAUSTS, F1 RAIN LIGHT & REAR MUDFLAPS!
      // =========================================================================
      var rZOff = isKeralaWhiteDj ? -0.60 : 0.0;
      var rHOff = isKeralaWhiteDj ? 0.38 : 0.0;
      var rearLowerWall = new THREE.Mesh(
        getGeo("sheru_rear_lower_wall_v4", function () { return new THREE.BoxGeometry(2.14, 1.84, 0.16); }),
        obsidianMat
      );
      rearLowerWall.position.set(0, 1.20, -5.26 + rZOff);
      var rearUpperHeader = new THREE.Mesh(
        getGeo("sheru_rear_upper_hdr_v4", function () { return new THREE.BoxGeometry(2.08, 0.26, 0.20); }),
        upperRoofMat
      );
      rearUpperHeader.position.set(0, 3.41 + rHOff, -5.26 + rZOff);

      // Integrated Aero Rear Roof Spoiler Lip + Full-Width High-Mount LED 3rd Brake Blade
      var rearAeroSpoiler = new THREE.Mesh(
        getGeo("sheru_rear_spoiler_v4", function () { return new THREE.BoxGeometry(2.04, 0.09, 0.26); }),
        upperRoofMat
      );
      rearAeroSpoiler.position.set(0, 3.53 + rHOff, -5.25 + rZOff);
      rearAeroSpoiler.rotation.x = 0.14;
      var rearThirdBrake = new THREE.Mesh(
        getGeo("sheru_rear_3rd_brk_v4", function () { return new THREE.BoxGeometry(0.96, 0.028, 0.030); }),
        rearRedLedMat
      );
      rearThirdBrake.position.set(0, 3.505 + rHOff, -5.374 + rZOff);

      var rearCornerGeo = isKeralaWhiteDj
        ? getGeo("kw_king_rear_corner_v7", function () { return new THREE.CylinderGeometry(0.10, 0.10, 3.56, 12); })
        : getGeo("sheru_rear_corner_v4", function () { return new THREE.CylinderGeometry(0.10, 0.10, 3.16, 12); });
      [-1, 1].forEach(function (s) {
        var rc = new THREE.Mesh(rearCornerGeo, obsidianMat);
        rc.position.set(s * 1.01, isKeralaWhiteDj ? 2.08 : 1.88, -5.25 + rZOff);
        shellGrp.add(rc);
      });

      if (!isTwoAxleDj) {
        var engineHatch = new THREE.Mesh(
          getGeo("sheru_rear_hatch_v4", function () { return new THREE.BoxGeometry(1.42, 0.64, 0.036); }),
          glossBlackMat
        );
        engineHatch.position.set(0, 1.16, -5.332);
        var rearGoldBar1 = new THREE.Mesh(
          getGeo("sheru_rear_gbar1_v4", function () { return new THREE.BoxGeometry(1.28, 0.040, 0.026); }),
          metallicGoldMat
        );
        rearGoldBar1.position.set(0, 1.32, -5.352);
        var rearGoldBar2 = new THREE.Mesh(
          getGeo("sheru_rear_gbar2_v4", function () { return new THREE.BoxGeometry(1.14, 0.036, 0.026); }),
          metallicGoldMat
        );
        rearGoldBar2.position.set(0, 1.18, -5.352);
        shellGrp.add(engineHatch, rearGoldBar1, rearGoldBar2);
      }

      // Rear Bumper + Diffuser + Quad Chrome Exhausts
      var rearBumper = new THREE.Mesh(
        getGeo("sheru_rear_bumper_v4", function () { return new THREE.BoxGeometry(2.12, 0.36, 0.14); }),
        obsidianMat
      );
      rearBumper.position.set(0, 0.46, -5.285 + rZOff);
      var rearDiffuser = new THREE.Mesh(
        getGeo("sheru_rear_diff_v4", function () { return new THREE.BoxGeometry(1.36, 0.14, 0.06); }),
        darkCarbonMat
      );
      rearDiffuser.position.set(0, 0.35, -5.355 + rZOff);

      if (isTwoAxleDj) {
        var djExhGeo = getGeo("dj_rear_quad_exh_v1", function () {
          var g = new THREE.CylinderGeometry(0.036, 0.036, 0.09, 10);
          g.rotateX(Math.PI / 2);
          return g;
        });
        [-0.64, -0.52, 0.52, 0.64].forEach(function (ex) {
          var et = new THREE.Mesh(djExhGeo, M.chrome);
          et.position.set(ex, 0.34, -5.368 + rZOff);
          shellGrp.add(et);
        });
        if (isKeralaWhiteDj) {
          var kwRearGlass = new THREE.Mesh(
            getGeo("kw_king_rear_glass_v7", function () { return new THREE.BoxGeometry(1.88, 1.36, 0.045); }),
            clearSideGlassMat
          );
          kwRearGlass.position.set(0, 2.94, -5.935);
          kwRearGlass.renderOrder = 3;
          if (isAriesTourist) kwRearGlass.userData.preserveCoachGlass = true;
          shellGrp.add(kwRearGlass);
        } else {
          var djRearWin = new THREE.Mesh(
            getGeo("dj_rear_smoked_win_v1", function () { return new THREE.BoxGeometry(1.48, 0.72, 0.045); }),
            glossBlackMat
          );
          djRearWin.position.set(0, 2.74, -5.312 + rZOff);
          var djRearEmblem = new THREE.Mesh(
            getGeo("dj_rear_neon_crest_v1", function () { return new THREE.PlaneGeometry(0.52, 0.52); }),
            getMat("dj_rear_neon_crest_mat_v1", function () {
              return new THREE.MeshBasicMaterial({ color: 0x22ff44, map: makeDjMassNoseEyesTex(), transparent: true, opacity: 0.90, depthWrite: false, side: THREE.FrontSide });
            })
          );
          djRearEmblem.position.set(0, 2.74, -5.344 + rZOff);
          djRearEmblem.rotation.y = Math.PI;
          djRearEmblem.renderOrder = 6;
          shellGrp.add(djRearWin, djRearEmblem);
        }
      } else {
        var exhTipGeo = getGeo("sheru_rear_exh_v4", function () { return new THREE.BoxGeometry(0.18, 0.068, 0.045); });
        [-0.56, 0.56].forEach(function (ex) {
          var et = new THREE.Mesh(exhTipGeo, M.chrome);
          et.position.set(ex, 0.35, -5.362);
          shellGrp.add(et);
        });
      }

      // SIGNATURE CURVED BOOMERANG VERTICAL RED LED TAILLIGHTS + CONTINUOUS FULL-WIDTH RED LED LIGHT BAR!
      var rearFullRedBar = new THREE.Mesh(
        getGeo("sheru_rear_full_redbar_v4", function () { return new THREE.BoxGeometry(1.76, 0.044, 0.034); }),
        rearRedLedMat
      );
      rearFullRedBar.position.set(0, 0.72, -5.354 + rZOff);
      var rearFullRedCore = new THREE.Mesh(
        getGeo("sheru_rear_full_redcore_v4", function () { return new THREE.BoxGeometry(1.68, 0.018, 0.038); }),
        rearRedCoreMat
      );
      rearFullRedCore.position.set(0, 0.72, -5.358 + rZOff);

      var boomHouseGeo = getGeo("sheru_boom_house_v4", function () { return new THREE.BoxGeometry(0.20, 0.80, 0.055); });
      var boomOuterRedGeo = getGeo("sheru_boom_outer_v4", function () { return new THREE.BoxGeometry(0.034, 0.74, 0.038); });
      var boomInnerRedGeo = getGeo("sheru_boom_inner_v4", function () { return new THREE.BoxGeometry(0.026, 0.58, 0.040); });
      var boomMidRibGeo = getGeo("sheru_boom_rib_v4", function () { return new THREE.BoxGeometry(0.11, 0.024, 0.042); });
      var rearTopPodGeo = getGeo("sheru_rear_top_pod_v4", function () { return new THREE.BoxGeometry(0.18, 0.044, 0.034); });
      var rearReflGeo = getGeo("sheru_rear_refl_v4", function () { return new THREE.BoxGeometry(0.24, 0.032, 0.030); });

      [-1, 1].forEach(function (s) {
        var tlGrp = new THREE.Group();
        tlGrp.position.set(s * 0.90, isKeralaWhiteDj ? 1.24 : 1.12, -5.342 + rZOff);
        tlGrp.rotation.z = isKeralaWhiteDj ? (-s * 0.03) : (-s * 0.09);
        var tlBase = new THREE.Mesh(boomHouseGeo, glossBlackMat);
        var tlOut = new THREE.Mesh(boomOuterRedGeo, rearRedLedMat);
        tlOut.position.set(s * 0.068, 0, -0.014);
        var tlIn = new THREE.Mesh(boomInnerRedGeo, rearRedCoreMat);
        tlIn.position.set(-s * 0.032, -0.02, -0.016);
        var tlTopCap = new THREE.Mesh(
          getGeo("sheru_boom_tcap_v4", function () { return new THREE.BoxGeometry(0.14, 0.036, 0.038); }),
          rearRedLedMat
        );
        tlTopCap.position.set(s * 0.01, 0.355, -0.014);
        tlTopCap.rotation.z = s * 0.35;
        tlGrp.add(tlBase, tlOut, tlIn, tlTopCap);
        [-0.18, -0.04, 0.10, 0.22].forEach(function (ry) {
          var rib = new THREE.Mesh(boomMidRibGeo, rearRedCoreMat);
          rib.position.set(s * 0.012, ry, -0.018);
          tlGrp.add(rib);
        });
        if (isKeralaWhiteDj) {
          // Crisp Amber Sequential Turn Strip + White Reverse Lens inside smoked vertical tail cluster!
          var tlAmb = new THREE.Mesh(
            getGeo("kw_carlo_tl_amb_v6", function () { return new THREE.BoxGeometry(0.13, 0.055, 0.042); }),
            M.amberLight
          );
          tlAmb.position.set(0, -0.28, -0.018);
          var tlRev = new THREE.Mesh(
            getGeo("kw_carlo_tl_rev_v6", function () { return new THREE.BoxGeometry(0.13, 0.048, 0.042); }),
            getMat("kw_carlo_tl_rev_mat_v6", function () { return new THREE.MeshBasicMaterial({ color: 0xf8fafc }); })
          );
          tlRev.position.set(0, -0.35, -0.018);
          tlGrp.add(tlAmb, tlRev);
        }
        shellGrp.add(tlGrp);

        // Upper rear corner red/amber clearance bars flanking top of tall rear glass
        var rTopPod = new THREE.Mesh(rearTopPodGeo, isKeralaWhiteDj ? rearRedLedMat : M.amberLight);
        rTopPod.position.set(s * 0.74, 3.41 + rHOff, -5.350 + rZOff);
        // Lower bumper red reflectors
        var rRefl = new THREE.Mesh(rearReflGeo, rearRedLedMat);
        rRefl.position.set(s * 0.78, 0.48, -5.356 + rZOff);
        shellGrp.add(rTopPod, rRefl);
      });

      shellGrp.add(rearLowerWall, rearUpperHeader, rearAeroSpoiler, rearThirdBrake, rearBumper, rearDiffuser, rearFullRedBar, rearFullRedCore);
      interior.add(shellGrp);
      return shellGrp;
    }

    // =========================================================================
    // BESPOKE 100%-ACCURATE 3D SCULPTED TNSTC 152 ECR GOVERNMENT LOCAL BUS SHELL
    // Built directly from the 4-view blueprint (FRONT, SIDE, REAR, 3/4 VIEW):
    // - True 2-Axle commercial layout (Front steer z=+2.74, Rear dual z=-1.84)
    // - Curb side (+X): Dual animated bi-fold boarding doorways (z=+1.76, -3.40)
    // - Driver side (-X): Continuous yellow flank + diagonal front window drop
    // - Matte-charcoal double-tier sliding windows + 3 chrome window guard bars
    // - Rounded mustard-yellow roof + twin slim black roof vent hatches (no AC box)
    // - Sculpted Ashok Leyland Viking nose, smiling black grille, navy trim stripe
    // - Curved teardrop 4-lamp vertical crimson rear taillight clusters!
    // =========================================================================
    function buildTnstcYellowLocalBespokeShell(interior, M, glossBlackMat) {
      var shellGrp = new THREE.Group();
      shellGrp.name = "TnstcYellowLocalBespokeShell";

      // Studio-accurate TNSTC 152 ECR warm golden-marigold enamel paint:
      // Low dielectric metalness (no muddy green/grey env reflections!), vertical Canary->Marigold->Amber contour gradient,
      // and warm golden subsurface shadow bounce matching the reference 3D render across all lighting angles!
      var yellowPaintMat = getMat("tnstc_yl_bespoke_yellow_v2", function () {
        var mat = new THREE.MeshPhysicalMaterial({
          color: 0xf7c522,
          roughness: 0.27,
          metalness: 0.04,
          clearcoat: 0.72,
          clearcoatRoughness: 0.16,
          envMapIntensity: 0.82
        });
        mat.onBeforeCompile = function (shader) {
          shader.vertexShader = shader.vertexShader
            .replace(
              "#include <common>",
              "#include <common>\nvarying float vTnBusY;\nvarying vec3 vTnLocalNrm;"
            )
            .replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\nvTnBusY = position.y;\nvTnLocalNrm = normalize(normal);"
            );
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <common>",
              "#include <common>\nvarying float vTnBusY;\nvarying vec3 vTnLocalNrm;"
            )
            .replace(
              "#include <color_fragment>",
              [
                "#include <color_fragment>",
                "// Authentic studio-render TNSTC golden-yellow tonal shading: warm honey-amber lower skirt -> rich marigold mid-body -> luminous sunlit canary crown!",
                "float ySkirt = smoothstep(0.28, 1.08, vTnBusY);",
                "float yCrown = smoothstep(1.65, 3.08, vTnBusY);",
                "vec3 amberSkirt = vec3(0.75, 0.36, 0.005);",
                "vec3 marigoldMid = vec3(0.92, 0.55, 0.011);",
                "vec3 canaryCrown = vec3(0.98, 0.67, 0.032);",
                "vec3 tnShade = mix(amberSkirt, marigoldMid, ySkirt);",
                "tnShade = mix(tnShade, canaryCrown, yCrown);",
                "// Soft studio AO crease along bottom bumper lip & right under window sill",
                "float botAO = mix(0.84, 1.0, smoothstep(0.26, 0.42, vTnBusY));",
                "float sillAO = 1.0 - 0.08 * exp(-pow((vTnBusY - 1.72) / 0.055, 2.0));",
                "float upBounce = 0.93 + 0.10 * clamp(vTnLocalNrm.y, -0.5, 1.0);",
                "diffuseColor.rgb = tnShade * botAO * sillAO * upBounce;"
              ].join("\n")
            )
            .replace(
              "#include <emissivemap_fragment>",
              [
                "#include <emissivemap_fragment>",
                "// Warm golden bounce prevents outdoor sky light from turning shadowed yellow panels muddy olive-grey!",
                "float warmLift = 0.095 + 0.055 * smoothstep(0.30, 2.90, vTnBusY);",
                "totalEmissiveRadiance += vec3(0.92, 0.48, 0.008) * warmLift;"
              ].join("\n")
            );
        };
        return mat;
      });
      var charcoalMat = getMat("tnstc_yl_bespoke_charcoal_v2", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0x242932,
          roughness: 0.42,
          metalness: 0.06,
          clearcoat: 0.24,
          clearcoatRoughness: 0.28,
          envMapIntensity: 0.65
        });
      });
      var navyTrimMat = getMat("tnstc_yl_bespoke_navy_v2", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0x1b56b5,
          roughness: 0.28,
          metalness: 0.06,
          clearcoat: 0.62,
          clearcoatRoughness: 0.16,
          envMapIntensity: 0.85
        });
      });
      var darkWellMat = getMat("tnstc_yl_bespoke_well_v1", function () {
        return new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.92, metalness: 0.05, side: THREE.DoubleSide });
      });
      var clearSideGlassMat = getMat("tnstc_yl_bespoke_side_glass_v1", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0x1b3448,
          roughness: 0.03,
          metalness: 0.14,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 1.85,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          side: THREE.FrontSide
        });
      });
      var crimsonHousingMat = getMat("tnstc_yl_bespoke_tail_house_v1", function () {
        return new THREE.MeshPhysicalMaterial({
          color: 0x991b1b,
          emissive: 0x450a0a,
          emissiveIntensity: 0.35,
          roughness: 0.18,
          metalness: 0.22,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06
        });
      });
      var redLensMat = getMat("tnstc_yl_bespoke_red_lens_v1", function () {
        return new THREE.MeshStandardMaterial({ color: 0xff2233, emissive: 0xdc2626, emissiveIntensity: 0.95, roughness: 0.12 });
      });
      var whiteLensMat = getMat("tnstc_yl_bespoke_wht_lens_v1", function () {
        return new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      });
      var amberLensMat = getMat("tnstc_yl_bespoke_amb_lens_v1", function () {
        return new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.85, roughness: 0.14 });
      });

      // Crease-aware smooth normal averager for non-indexed ExtrudeGeometry:
      // Eliminates faceted vertical shading stripes across curved roof/front/rear panels while keeping crisp edges!
      function smoothGeometryNormals(geo, creaseCos) {
        geo.computeVertexNormals();
        var pos = geo.attributes.position;
        var nrm = geo.attributes.normal;
        if (!pos || !nrm) return geo;
        var cosThresh = typeof creaseCos === "number" ? creaseCos : 0.56;
        var buckets = new Map();
        var count = pos.count;
        for (var i = 0; i < count; i++) {
          var key = Math.round(pos.getX(i) * 500) + "_" + Math.round(pos.getY(i) * 500) + "_" + Math.round(pos.getZ(i) * 500);
          var list = buckets.get(key);
          if (!list) { list = []; buckets.set(key, list); }
          list.push(i);
        }
        var outN = new Float32Array(count * 3);
        buckets.forEach(function (idxs) {
          var m = idxs.length;
          if (m === 1) {
            var i0 = idxs[0];
            outN[i0 * 3] = nrm.getX(i0);
            outN[i0 * 3 + 1] = nrm.getY(i0);
            outN[i0 * 3 + 2] = nrm.getZ(i0);
            return;
          }
          for (var a = 0; a < m; a++) {
            var ia = idxs[a];
            var nxA = nrm.getX(ia), nyA = nrm.getY(ia), nzA = nrm.getZ(ia);
            var sx = nxA, sy = nyA, sz = nzA;
            for (var b = 0; b < m; b++) {
              if (a === b) continue;
              var ib = idxs[b];
              var nxB = nrm.getX(ib), nyB = nrm.getY(ib), nzB = nrm.getZ(ib);
              if (nxA * nxB + nyA * nyB + nzA * nzB >= cosThresh) {
                sx += nxB; sy += nyB; sz += nzB;
              }
            }
            var len = Math.hypot(sx, sy, sz) || 1;
            outN[ia * 3] = sx / len;
            outN[ia * 3 + 1] = sy / len;
            outN[ia * 3 + 2] = sz / len;
          }
        });
        geo.setAttribute("normal", new THREE.BufferAttribute(outN, 3));
        return geo;
      }

      // Shared curved-bow helper so every front/rear surface shares identical smooth wrap-around curvature!
      function tnFrontBowZ(x) {
        var nx = Math.min(1, Math.abs(x) / 1.09);
        return 4.615 - nx * nx * 0.115 - Math.pow(nx, 4) * 0.075;
      }
      function tnRearBowZ(x) {
        var nx = Math.min(1, Math.abs(x) / 1.09);
        return -4.645 + nx * nx * 0.085 + Math.pow(nx, 4) * 0.070;
      }

      function extrudeFlankShape(cacheKey, buildFn) {
        return getGeo(cacheKey, function () {
          var s = new THREE.Shape();
          buildFn(s);
          var g = new THREE.ExtrudeGeometry(s, {
            depth: 0.095,
            bevelEnabled: true,
            bevelThickness: 0.022,
            bevelSize: 0.018,
            bevelSegments: 4,
            curveSegments: 24
          });
          // Map shape X -> +Z, shape Y -> +Y, extrude depth -> -X
          g.rotateY(-Math.PI / 2);
          return smoothGeometryNormals(g, 0.55);
        });
      }

      // 1A. DRIVER SIDE (-X): Smoothly contoured lower yellow flank with 2 wheel arches (z=-1.84, +2.74) & rounded front/rear overhang rises!
      var driverFlankGeo = extrudeFlankShape("tnstc_yl_flank_driver_v2", function (s) {
        s.moveTo(-4.46, 0.44);
        s.quadraticCurveTo(-4.40, 0.30, -4.16, 0.30);
        // Rear dual-wheel arch (z = -1.84, R = 0.55)
        s.lineTo(-2.366, 0.30);
        s.absarc(-1.84, 0.46, 0.55, Math.PI + 0.30, -0.30, true);
        // Mid yellow body skirt
        s.lineTo(2.214, 0.30);
        // Front steer wheel arch (z = +2.74, R = 0.55)
        s.absarc(2.74, 0.46, 0.55, Math.PI + 0.30, -0.30, true);
        // Smooth curved front overhang chin rising cleanly into wrap-around front nose
        s.lineTo(4.14, 0.30);
        s.quadraticCurveTo(4.42, 0.30, 4.46, 0.46);
        s.lineTo(4.44, 1.28);
        // Iconic TNSTC smooth diagonal front charcoal window drop (z=+3.68 -> +3.26)
        s.lineTo(3.72, 1.28);
        s.quadraticCurveTo(3.64, 1.28, 3.58, 1.36);
        s.lineTo(3.32, 1.66);
        s.quadraticCurveTo(3.26, 1.74, 3.16, 1.74);
        // Main window beltline back to rear corner
        s.lineTo(-4.46, 1.74);
        s.closePath();
      });
      var driverFlank = new THREE.Mesh(driverFlankGeo, yellowPaintMat);
      driverFlank.position.set(-1.005, 0, 0);
      driverFlank.castShadow = true;
      driverFlank.receiveShadow = true;

      // 1B. CURB SIDE (+X): 3 smoothly beveled lower yellow flank segments leaving genuine doorways at z=+1.76 (+1.40..+2.12) & z=-3.40 (-3.76..-3.04)!
      var curbRearGeo = extrudeFlankShape("tnstc_yl_flank_curb_rear_v2", function (s) {
        s.moveTo(-4.46, 0.44);
        s.quadraticCurveTo(-4.40, 0.30, -4.16, 0.30);
        s.lineTo(-3.76, 0.30);
        s.lineTo(-3.76, 1.74);
        s.lineTo(-4.46, 1.74);
        s.closePath();
      });
      var curbMidGeo = extrudeFlankShape("tnstc_yl_flank_curb_mid_v2", function (s) {
        s.moveTo(-3.04, 0.30);
        s.lineTo(-2.366, 0.30);
        s.absarc(-1.84, 0.46, 0.55, Math.PI + 0.30, -0.30, true);
        s.lineTo(1.40, 0.30);
        s.lineTo(1.40, 1.74);
        s.lineTo(-3.04, 1.74);
        s.closePath();
      });
      var curbFrontGeo = extrudeFlankShape("tnstc_yl_flank_curb_front_v2", function (s) {
        s.moveTo(2.12, 0.30);
        s.lineTo(2.214, 0.30);
        s.absarc(2.74, 0.46, 0.55, Math.PI + 0.30, -0.30, true);
        s.lineTo(4.14, 0.30);
        s.quadraticCurveTo(4.42, 0.30, 4.46, 0.46);
        s.lineTo(4.44, 1.28);
        s.lineTo(3.72, 1.28);
        s.quadraticCurveTo(3.64, 1.28, 3.58, 1.36);
        s.lineTo(3.32, 1.66);
        s.quadraticCurveTo(3.26, 1.74, 3.16, 1.74);
        s.lineTo(2.12, 1.74);
        s.closePath();
      });
      var curbRear = new THREE.Mesh(curbRearGeo, yellowPaintMat);
      var curbMid = new THREE.Mesh(curbMidGeo, yellowPaintMat);
      var curbFront = new THREE.Mesh(curbFrontGeo, yellowPaintMat);
      [curbRear, curbMid, curbFront].forEach(function (m) {
        m.position.set(1.100, 0, 0);
        m.castShadow = true;
        m.receiveShadow = true;
      });
      shellGrp.add(driverFlank, curbRear, curbMid, curbFront);

      // 2. DARK WHEEL-WELL TUBS, BACKING WALLS, BLACK RUBBER FENDER ARCH LIPS & SOLID UNDERBODY CHASSIS
      var tubFrontGeo = getGeo("tnstc_yl_tub_front_v1", function () {
        var g = new THREE.CylinderGeometry(0.542, 0.542, 0.44, 18, 1, true, 0, Math.PI);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var tubRearGeo = getGeo("tnstc_yl_tub_rear_v1", function () {
        var g = new THREE.CylinderGeometry(0.542, 0.542, 0.68, 18, 1, true, 0, Math.PI);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var tubBackGeo = getGeo("tnstc_yl_tub_back_v1", function () { return new THREE.CircleGeometry(0.545, 16); });
      var archLipGeo = getGeo("tnstc_yl_arch_lip_v1", function () {
        var g = new THREE.TorusGeometry(0.552, 0.022, 7, 20, Math.PI);
        g.rotateY(Math.PI / 2);
        return g;
      });
      [
        { z: 2.74, isRear: false },
        { z: -1.84, isRear: true }
      ].forEach(function (ax) {
        [-1, 1].forEach(function (s) {
          var tub = new THREE.Mesh(ax.isRear ? tubRearGeo : tubFrontGeo, darkWellMat);
          tub.position.set(s * (ax.isRear ? 0.78 : 0.89), 0.46, ax.z);
          var back = new THREE.Mesh(tubBackGeo, darkWellMat);
          back.position.set(s * (ax.isRear ? 0.45 : 0.67), 0.46, ax.z);
          back.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
          var lip = new THREE.Mesh(archLipGeo, charcoalMat);
          lip.position.set(s * 1.112, 0.46, ax.z);
          shellGrp.add(tub, back, lip);
        });
      });
      // Solid matte-black underbody chassis belly pan & rear axle differential casing (zero hollow gaps!)
      var chassisPan = new THREE.Mesh(
        getGeo("tnstc_yl_chassis_pan_v1", function () { return new THREE.BoxGeometry(1.78, 0.44, 8.70); }),
        darkWellMat
      );
      chassisPan.position.set(0, 0.60, -0.04);
      var rearAxleTube = new THREE.Mesh(
        getGeo("tnstc_yl_rear_axle_v1", function () {
          var g = new THREE.CylinderGeometry(0.085, 0.085, 1.56, 10);
          g.rotateZ(Math.PI / 2);
          return g;
        }),
        darkWellMat
      );
      rearAxleTube.position.set(0, 0.44, -1.84);
      var rearDiff = new THREE.Mesh(
        getGeo("tnstc_yl_rear_diff_v1", function () { return new THREE.SphereGeometry(0.18, 10, 8); }),
        darkWellMat
      );
      rearDiff.position.set(0, 0.44, -1.84);
      // Black rubber rear mudflaps behind both axles (visible in SIDE VIEW & REAR VIEW!)
      var mudFlapGeo = getGeo("tnstc_yl_mudflap_v1", function () { return new THREE.BoxGeometry(0.38, 0.24, 0.024); });
      [2.18, -2.42].forEach(function (mz) {
        [-1, 1].forEach(function (s) {
          var mf = new THREE.Mesh(mudFlapGeo, darkWellMat);
          mf.position.set(s * 0.88, 0.24, mz);
          shellGrp.add(mf);
        });
      });
      shellGrp.add(chassisPan, rearAxleTube, rearDiff);

      // 3. MATTE-CHARCOAL UPPER WINDOW SURROUND, DOUBLE-TIER SLIDING WINDOWS & 3 CHROME GUARD BARS!
      // Smoothly contoured cantrail with soft outer bevel tucked cleanly beneath the rounded yellow roof shoulder
      var cantrailGeo = getGeo("tnstc_yl_cantrail_v2", function () {
        var cs = new THREE.Shape();
        cs.moveTo(-4.42, 2.83);
        cs.lineTo(4.24, 2.83);
        cs.quadraticCurveTo(4.22, 2.93, 4.12, 2.94);
        cs.lineTo(-4.36, 2.94);
        cs.quadraticCurveTo(-4.44, 2.93, -4.42, 2.83);
        cs.closePath();
        var g = new THREE.ExtrudeGeometry(cs, {
          depth: 0.075,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.010,
          bevelSegments: 2,
          curveSegments: 10
        });
        g.rotateY(-Math.PI / 2);
        return g;
      });
      var sillTrimGeo = getGeo("tnstc_yl_sill_trim_v1", function () { return new THREE.BoxGeometry(0.055, 0.055, 7.82); });
      var transomBarGeo = getGeo("tnstc_yl_transom_bar_v1", function () { return new THREE.BoxGeometry(0.050, 0.052, 8.66); });
      var mullionGeo = getGeo("tnstc_yl_mullion_v1", function () { return new THREE.BoxGeometry(0.052, 1.18, 0.068); });
      var frontDropDiagGeo = getGeo("tnstc_yl_fdrop_diag_v1", function () { return new THREE.BoxGeometry(0.058, 0.064, 0.64); });
      var frontDropSillGeo = getGeo("tnstc_yl_fdrop_sill_v1", function () { return new THREE.BoxGeometry(0.058, 0.064, 0.72); });
      var frontDropVertGeo = getGeo("tnstc_yl_fdrop_vert_v1", function () { return new THREE.BoxGeometry(0.052, 1.64, 0.068); });

      // Driver-side continuous clear glass + front drop glass; Curb-side segmented clear glass skipping BOTH doorways!
      var driverMainGlassGeo = getGeo("tnstc_yl_drv_glass_v1", function () { return new THREE.PlaneGeometry(7.72, 1.12); });
      var frontDropGlassGeo = getGeo("tnstc_yl_fdrop_glass_v1", function () { return new THREE.PlaneGeometry(0.92, 1.56); });
      var curbRearGlassGeo = getGeo("tnstc_yl_curb_rglass_v2", function () { return new THREE.PlaneGeometry(0.66, 1.12); });
      var curbMidGlassGeo = getGeo("tnstc_yl_curb_mglass_v1", function () { return new THREE.PlaneGeometry(4.40, 1.12); });
      var curbFrontGlassGeo = getGeo("tnstc_yl_curb_fglass_v1", function () { return new THREE.PlaneGeometry(1.16, 1.12); });

      // 3 Horizontal Chrome Passenger Window Safety Guard Bars (cleanly segmented on curb side so doors stay 100% open!)
      function makeGuardBarGeo(key, len) {
        return getGeo(key, function () {
          var g = new THREE.CylinderGeometry(0.011, 0.011, len, 7);
          g.rotateX(Math.PI / 2);
          return g;
        });
      }
      var drvGuardGeo = makeGuardBarGeo("tnstc_yl_gbar_drv_v2", 7.62);
      var curbRearGuardGeo = makeGuardBarGeo("tnstc_yl_gbar_cr_v2", 0.62);
      var curbMidGuardGeo = makeGuardBarGeo("tnstc_yl_gbar_cm_v1", 4.38);
      var curbFrontGuardGeo = makeGuardBarGeo("tnstc_yl_gbar_cf_v1", 1.10);

      // Glowing amber lower side marker lights (cleanly placed along yellow skirt, clear of wheels & doors!)
      var sideMarkerGeo = getGeo("tnstc_yl_sidemk_v1", function () { return new THREE.BoxGeometry(0.026, 0.044, 0.14); });

      [-1, 1].forEach(function (s) {
        var isCurb = (s > 0);
        // Smooth beveled matte-charcoal window header cantrail (y = 2.83..2.94)
        var cantrail = new THREE.Mesh(cantrailGeo, charcoalMat);
        cantrail.position.set(s > 0 ? 1.095 : -1.020, 0, 0);
        // Front diagonal window drop charcoal trim & vertical divider at z=+3.26
        var fDiag = new THREE.Mesh(frontDropDiagGeo, charcoalMat);
        fDiag.position.set(s * 1.088, 1.51, 3.47);
        fDiag.rotation.x = 0.82;
        var fSill = new THREE.Mesh(frontDropSillGeo, charcoalMat);
        fSill.position.set(s * 1.088, 1.29, 4.02);
        var fVert = new THREE.Mesh(frontDropVertGeo, charcoalMat);
        fVert.position.set(s * 1.088, 2.10, 3.26);
        // Front side cab drop clear glass (driver/co-pilot bay z=+3.26..+4.22)
        var fGlass = new THREE.Mesh(frontDropGlassGeo, clearSideGlassMat);
        fGlass.position.set(s * 1.082, 2.10, 3.74);
        fGlass.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
        fGlass.renderOrder = 3;
        shellGrp.add(cantrail, fDiag, fSill, fVert, fGlass);

        if (!isCurb) {
          // Driver side (-X): continuous charcoal sill, horizontal transom, 8 window bay mullions, full glass & 3 chrome guard bars!
          var dSill = new THREE.Mesh(sillTrimGeo, charcoalMat);
          dSill.position.set(s * 1.088, 1.75, -0.58);
          var dTransom = new THREE.Mesh(transomBarGeo, charcoalMat);
          dTransom.position.set(s * 1.088, 2.50, -0.04);
          var dGlass = new THREE.Mesh(driverMainGlassGeo, clearSideGlassMat);
          dGlass.position.set(s * 1.082, 2.33, -0.58);
          dGlass.rotation.y = -Math.PI / 2;
          dGlass.renderOrder = 3;
          shellGrp.add(dSill, dTransom, dGlass);

          [-4.34, -3.50, -2.56, -1.60, -0.64, 0.32, 1.28, 2.24].forEach(function (mz) {
            var mul = new THREE.Mesh(mullionGeo, charcoalMat);
            mul.position.set(s * 1.088, 2.33, mz);
            shellGrp.add(mul);
          });
          [1.84, 1.94, 2.04].forEach(function (by) {
            var gb = new THREE.Mesh(drvGuardGeo, M.chrome);
            gb.position.set(s * 1.104, by, -0.58);
            shellGrp.add(gb);
          });
          // Driver-side lower amber marker lights
          [-3.40, -0.35, 1.40, 3.88].forEach(function (smz) {
            var sm = new THREE.Mesh(sideMarkerGeo, M.amberLight);
            sm.position.set(s * 1.116, 0.46, smz);
            shellGrp.add(sm);
          });
        } else {
          // Curb side (+X): segmented glass, transom bars & 3 chrome guard bars cleanly flanking Front (+1.40..+2.12) & Rear (-3.76..-3.04) doorways!
          var segs = [
            { z0: -4.40, z1: -3.76, gGeo: curbRearGlassGeo, bGeo: curbRearGuardGeo },
            { z0: -3.04, z1: 1.40, gGeo: curbMidGlassGeo, bGeo: curbMidGuardGeo },
            { z0: 2.12, z1: 3.26, gGeo: curbFrontGlassGeo, bGeo: curbFrontGuardGeo }
          ];
          segs.forEach(function (sg, idx) {
            var zMid = (sg.z0 + sg.z1) * 0.5;
            var zLen = sg.z1 - sg.z0;
            var segGlass = new THREE.Mesh(sg.gGeo, clearSideGlassMat);
            segGlass.position.set(s * 1.082, 2.33, zMid);
            segGlass.rotation.y = Math.PI / 2;
            segGlass.renderOrder = 3;
            var segSill = new THREE.Mesh(
              getGeo("tnstc_yl_csill_v2_" + idx, function () { return new THREE.BoxGeometry(0.055, 0.055, zLen); }),
              charcoalMat
            );
            segSill.position.set(s * 1.088, 1.75, zMid);
            var segTransom = new THREE.Mesh(
              getGeo("tnstc_yl_ctran_v2_" + idx, function () { return new THREE.BoxGeometry(0.050, 0.052, zLen); }),
              charcoalMat
            );
            segTransom.position.set(s * 1.088, 2.50, zMid);
            shellGrp.add(segGlass, segSill, segTransom);
            [1.84, 1.94, 2.04].forEach(function (by) {
              var gb = new THREE.Mesh(sg.bGeo, M.chrome);
              gb.position.set(s * 1.104, by, zMid);
              shellGrp.add(gb);
            });
          });
          // Transom bar across front cab drop bay (z=+3.26..+4.26)
          var cabTransom = new THREE.Mesh(
            getGeo("tnstc_yl_cab_tran_v1", function () { return new THREE.BoxGeometry(0.050, 0.052, 0.96); }),
            charcoalMat
          );
          cabTransom.position.set(s * 1.088, 2.50, 3.74);
          shellGrp.add(cabTransom);

          // Curb-side window bay mullions (aligned cleanly outside the 2 door openings)
          [-4.36, -3.76, -3.04, -2.18, -1.30, -0.42, 0.48, 1.40, 2.12].forEach(function (mz) {
            var mul = new THREE.Mesh(mullionGeo, charcoalMat);
            mul.position.set(s * 1.088, 2.33, mz);
            shellGrp.add(mul);
          });
          // Curb-side lower amber marker lights (clear of wheels & doorways)
          [-4.12, -0.35, 0.72, 3.88].forEach(function (smz) {
            var sm = new THREE.Mesh(sideMarkerGeo, M.amberLight);
            sm.position.set(s * 1.116, 0.46, smz);
            shellGrp.add(sm);
          });
        }
      });

      // 4. SMOOTHLY ARCHED & ROUNDED AUTOMOTIVE ROOF CROWN + CURVED SIDE SHOULDERS + BEVELED ROOF VENTS (ZERO BOXY EDGES!)
      var roofGeo = getGeo("tnstc_yl_roof_sculpt_v2", function () {
        // Cross-section in (X, Y) with generous R=0.16m rounded side shoulders & gentle convex roof crown arch!
        var cs = new THREE.Shape();
        cs.moveTo(-1.112, 2.91);
        cs.quadraticCurveTo(-1.112, 3.055, -0.92, 3.080);
        cs.quadraticCurveTo(0.0, 3.128, 0.92, 3.080);
        cs.quadraticCurveTo(1.112, 3.055, 1.112, 2.91);
        cs.lineTo(1.06, 2.89);
        cs.lineTo(-1.06, 2.89);
        cs.closePath();

        // Extrude along +Z (0 .. 8.92) with 28 steps so front brow & rear cap curve organically in 3D!
        var lenZ = 8.92;
        var g = new THREE.ExtrudeGeometry(cs, {
          depth: lenZ,
          steps: 28,
          bevelEnabled: true,
          bevelThickness: 0.045,
          bevelSize: 0.025,
          bevelSegments: 3,
          curveSegments: 16
        });
        g.translate(0, 0, -4.60); // spans approx z = -4.645 .. +4.365

        var pos = g.attributes.position;
        for (var vi = 0; vi < pos.count; vi++) {
          var vx = pos.getX(vi);
          var vy = pos.getY(vi);
          var vz = pos.getZ(vi);
          var ax = Math.abs(vx);
          var nx = Math.min(1, ax / 1.115);

          // Smooth rounded front roof brow curving down & back at corners (exact FRONT VIEW + 3/4 VIEW!)
          if (vz > 3.70) {
            var ft = Math.min(1, (vz - 3.70) / 0.66);
            var ft2 = ft * ft;
            // Front brow curves gracefully down toward windshield header & pulls corners smoothly back
            var cornerPullZ = nx * nx * 0.14 * ft;
            var dropY = ft2 * (0.092 + nx * nx * 0.036);
            var pinchX = 1.0 - ft2 * 0.042;
            vx *= pinchX;
            if (vy > 2.90) vy -= dropY * Math.min(1, (vy - 2.88) / 0.16);
            vz -= cornerPullZ;
          }
          // Smooth rounded rear roof cap curving seamlessly down into the rounded rear corners (exact REAR VIEW!)
          if (vz < -4.08) {
            var rt = Math.min(1, (-4.08 - vz) / 0.56);
            var rt2 = rt * rt;
            var rCornerPullZ = nx * nx * 0.12 * rt;
            var rDropY = rt2 * (0.088 + nx * nx * 0.032);
            var rPinchX = 1.0 - rt2 * 0.036;
            vx *= rPinchX;
            if (vy > 2.90) vy -= rDropY * Math.min(1, (vy - 2.88) / 0.16);
            vz += rCornerPullZ;
          }
          pos.setXYZ(vi, vx, vy, vz);
        }
        return smoothGeometryNormals(g, 0.50);
      });
      var roofMesh = new THREE.Mesh(roofGeo, yellowPaintMat);
      roofMesh.castShadow = true;
      roofMesh.receiveShadow = true;

      // Twin sleek beveled low-profile aero roof emergency/vent hatches (exact SIDE VIEW rounded silhouette!)
      var roofVentGeo = getGeo("tnstc_yl_roof_vent_v2", function () {
        var vs = new THREE.Shape();
        vs.moveTo(-0.42, 0);
        vs.lineTo(-0.34, 0.056);
        vs.lineTo(0.34, 0.056);
        vs.lineTo(0.42, 0);
        vs.closePath();
        var g = new THREE.ExtrudeGeometry(vs, {
          depth: 0.86,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.016,
          bevelSegments: 3
        });
        g.rotateY(-Math.PI / 2);
        g.translate(0.43, 0, 0);
        return g;
      });
      [1.95, -2.25].forEach(function (vz) {
        var vHatch = new THREE.Mesh(roofVentGeo, charcoalMat);
        vHatch.position.set(0, 3.095, vz);
        shellGrp.add(vHatch);
      });
      shellGrp.add(roofMesh);

      // 5. SCULPTED WRAP-AROUND CURVED YELLOW FRONT NOSE FASCIA, CURVED SMILING GRILLE, CURVED NAVY STRIPE & ROUNDED A-PILLARS!
      // Single-piece curved wrap-around lower front fascia & rounded lower bumper (y = 0.30..1.29, zero boxy corners!)
      var frontFasciaGeo = getGeo("tnstc_yl_front_fascia_sculpt_v2", function () {
        // Horizontal (X, Z) plan contour wrapping smoothly from left flank (x=-1.11) around R=0.22m front corners across curved nose to right flank (x=+1.11)
        var fp = new THREE.Shape();
        var outerPts = [];
        var innerPts = [];
        var segs = 28;
        for (var i = 0; i <= segs; i++) {
          var t = (i / segs) * 2 - 1; // -1 .. +1
          var px = t * 1.108;
          var pz = tnFrontBowZ(px);
          outerPts.push([px, pz]);
          innerPts.push([px * 0.90, pz - 0.14]);
        }
        fp.moveTo(outerPts[0][0], outerPts[0][1]);
        for (var oi = 1; oi < outerPts.length; oi++) fp.lineTo(outerPts[oi][0], outerPts[oi][1]);
        // Extend cleanly back to meet front side flank edge (z = 4.38, exact flush outer X = ±1.122 with bevel!)
        fp.lineTo(1.108, 4.38);
        fp.lineTo(0.98, 4.38);
        for (var ii = innerPts.length - 1; ii >= 0; ii--) fp.lineTo(innerPts[ii][0], innerPts[ii][1]);
        fp.lineTo(-0.98, 4.38);
        fp.lineTo(-1.108, 4.38);
        fp.closePath();

        // Extrude vertically along Y (0.30 .. 1.29) with 12 vertical steps so bottom bumper & top nose edge round smoothly!
        var g = new THREE.ExtrudeGeometry(fp, {
          depth: 0.99,
          steps: 12,
          bevelEnabled: true,
          bevelThickness: 0.022,
          bevelSize: 0.014,
          bevelSegments: 3
        });
        // Rotate so shape (X, Z_plan) maps cleanly to (X, +Z) and extrude depth maps to +Y!
        g.rotateX(-Math.PI / 2);
        // Flip Z sign because rotateX(-PI/2) sends shapeY -> -Z; instead rebuild direct coordinate mapping cleanly:
        var pos = g.attributes.position;
        for (var vi = 0; vi < pos.count; vi++) {
          var vx = pos.getX(vi);
          var vy = pos.getY(vi) + 0.30; // now y in ~0.28 .. 1.31
          var vz = -pos.getZ(vi);       // restore positive front Z (~4.38 .. 4.63)
          var nx = Math.min(1, Math.abs(vx) / 1.112);

          // 1. Rounded lower bumper chin tuck (y < 0.44 curves smoothly inward underneath!)
          if (vy < 0.44 && vz > 4.40) {
            var bt = Math.min(1, (0.44 - vy) / 0.16);
            vz -= bt * bt * 0.062;
            vx *= (1.0 - bt * bt * 0.028);
          }
          // 2. Subtle sculpted automotive bumper protrusion (y = 0.38..0.58)
          if (vy >= 0.36 && vy <= 0.59 && vz > 4.44) {
            var bumpBell = Math.sin(((vy - 0.36) / 0.23) * Math.PI);
            vz += bumpBell * 0.024 * (1 - nx * nx * 0.45);
          }
          // 3. Smooth aerodynamic backward sweep up to curved windshield base (y > 1.06)
          if (vy > 1.06 && vz > 4.40) {
            var ut = Math.min(1, (vy - 1.06) / 0.25);
            vz -= ut * ut * 0.068;
          }
          pos.setXYZ(vi, vx, vy, vz);
        }
        // Fix inverted winding caused by Z negation
        var idx = g.index;
        if (idx) {
          for (var ti = 0; ti < idx.count; ti += 3) {
            var b = idx.getX(ti + 1);
            idx.setX(ti + 1, idx.getX(ti + 2));
            idx.setX(ti + 2, b);
          }
        } else {
          for (var ti2 = 0; ti2 < pos.count; ti2 += 3) {
            var tx = pos.getX(ti2 + 1), ty = pos.getY(ti2 + 1), tz = pos.getZ(ti2 + 1);
            pos.setXYZ(ti2 + 1, pos.getX(ti2 + 2), pos.getY(ti2 + 2), pos.getZ(ti2 + 2));
            pos.setXYZ(ti2 + 2, tx, ty, tz);
          }
        }
        return smoothGeometryNormals(g, 0.52);
      });
      var frontNoseBlock = new THREE.Mesh(frontFasciaGeo, yellowPaintMat);
      frontNoseBlock.castShadow = true;
      frontNoseBlock.receiveShadow = true;

      // Smoothly Curved Charcoal Upper A-Pillar Corner Columns (sloped smoothly from rounded cheek into arched roof brow!)
      var frontUpperCornerGeo = getGeo("tnstc_yl_fucorner_v2", function () {
        var g = new THREE.CylinderGeometry(0.088, 0.105, 1.66, 16);
        return g;
      });
      [-1, 1].forEach(function (s) {
        var fuc = new THREE.Mesh(frontUpperCornerGeo, charcoalMat);
        fuc.position.set(s * 1.025, 2.09, 4.30);
        fuc.rotation.set(-0.18, 0, s * 0.032); // gentle automotive tumblehome matching FRONT VIEW!
        shellGrp.add(fuc);
      });

      // Curved Charcoal Windshield Upper Brow Arch (hugs the rounded yellow roof brow — zero flat rectangular block!)
      var frontWsTopHeaderGeo = getGeo("tnstc_yl_fws_hdr_v2", function () {
        var g = new THREE.BoxGeometry(2.04, 0.13, 0.16, 16, 2, 2);
        var pa = g.attributes.position;
        for (var vi = 0; vi < pa.count; vi++) {
          var vx = pa.getX(vi);
          var vy = pa.getY(vi);
          var vz = pa.getZ(vi);
          var nx = Math.min(1, Math.abs(vx) / 1.02);
          // Arch gently upward in center & bow forward matching windshield curvature
          vy += (1 - nx * nx) * 0.035;
          vz += (1 - nx * nx) * 0.085;
          pa.setXYZ(vi, vx, vy, vz);
        }
        g.computeVertexNormals();
        return g;
      });
      var frontWsTopHeader = new THREE.Mesh(frontWsTopHeaderGeo, charcoalMat);
      frontWsTopHeader.position.set(0, 2.89, 4.13);

      // Curved Smiling Trapezoidal Black Louvered Front Intake Grille (bent to hug the curved yellow nose!)
      var frontGrilleFrameGeo = getGeo("tnstc_yl_fgrille_frm_v2", function () {
        var gs = new THREE.Shape();
        // Authentic Ashok Leyland Viking smiling trapezoid with smoothly rounded corners!
        gs.moveTo(-0.52, 0.115);
        gs.quadraticCurveTo(0, 0.102, 0.52, 0.115);
        gs.quadraticCurveTo(0.58, 0.115, 0.56, 0.060);
        gs.lineTo(0.47, -0.082);
        gs.quadraticCurveTo(0.45, -0.115, 0.39, -0.115);
        gs.quadraticCurveTo(0, -0.128, -0.39, -0.115);
        gs.quadraticCurveTo(-0.45, -0.115, -0.47, -0.082);
        gs.lineTo(-0.56, 0.060);
        gs.quadraticCurveTo(-0.58, 0.115, -0.52, 0.115);
        gs.closePath();
        var g = new THREE.ExtrudeGeometry(gs, {
          depth: 0.036,
          bevelEnabled: true,
          bevelThickness: 0.010,
          bevelSize: 0.010,
          bevelSegments: 3,
          curveSegments: 14
        });
        var pa = g.attributes.position;
        for (var vi = 0; vi < pa.count; vi++) {
          var vx = pa.getX(vi);
          pa.setZ(vi, pa.getZ(vi) + tnFrontBowZ(vx) - 4.615);
        }
        g.computeVertexNormals();
        return g;
      });
      var frontGrilleFrame = new THREE.Mesh(frontGrilleFrameGeo, charcoalMat);
      frontGrilleFrame.position.set(0, 0.74, 4.602);

      // 3 curved horizontal glossy-black louvers nestled inside the smiling grille
      [
        { y: 0.805, w: 1.02 },
        { y: 0.745, w: 0.94 },
        { y: 0.685, w: 0.86 }
      ].forEach(function (sl, si) {
        var slatGeo = getGeo("tnstc_yl_fgrille_slat_v2_" + si, function () {
          var g = new THREE.BoxGeometry(sl.w, 0.020, 0.018, 12, 1, 1);
          var pa = g.attributes.position;
          for (var vi = 0; vi < pa.count; vi++) {
            var vx = pa.getX(vi);
            pa.setZ(vi, pa.getZ(vi) + tnFrontBowZ(vx) - 4.615);
          }
          g.computeVertexNormals();
          return g;
        });
        var slat = new THREE.Mesh(slatGeo, glossBlackMat);
        slat.position.set(0, sl.y, 4.642);
        shellGrp.add(slat);
      });

      // Signature Wrap-Around Curved Royal-Navy-Blue Front Waist Stripe (curves smoothly around rounded corners into side stripe!)
      var frontNavyBarGeo = getGeo("tnstc_yl_fnavy_bar_v2", function () {
        var g = new THREE.BoxGeometry(2.22, 0.044, 0.024, 28, 1, 1);
        var pa = g.attributes.position;
        for (var vi = 0; vi < pa.count; vi++) {
          var vx = pa.getX(vi);
          var vy = pa.getY(vi);
          var vz = pa.getZ(vi);
          var nx = Math.min(1, Math.abs(vx) / 1.11);
          // Subtle graceful upward curve toward outer headlamp corners + exact front nose wrap-around Z!
          vy += nx * nx * 0.022;
          vz += tnFrontBowZ(vx) - 4.615;
          pa.setXYZ(vi, vx, vy, vz);
        }
        g.computeVertexNormals();
        return g;
      });
      var frontNavyBar = new THREE.Mesh(frontNavyBarGeo, navyTrimMat);
      frontNavyBar.position.set(0, 0.885, 4.630);

      // Curved lower recessed black air intake slot hugging the rounded bumper chin
      var frontLowerSlotGeo = getGeo("tnstc_yl_fbumper_slot_v2", function () {
        var g = new THREE.BoxGeometry(1.06, 0.048, 0.028, 12, 1, 1);
        var pa = g.attributes.position;
        for (var vi = 0; vi < pa.count; vi++) {
          var vx = pa.getX(vi);
          pa.setZ(vi, pa.getZ(vi) + tnFrontBowZ(vx) - 4.615);
        }
        g.computeVertexNormals();
        return g;
      });
      var frontLowerSlot = new THREE.Mesh(frontLowerSlotGeo, charcoalMat);
      frontLowerSlot.position.set(0, 0.345, 4.610);
      shellGrp.add(frontNoseBlock, frontWsTopHeader, frontGrilleFrame, frontNavyBar, frontLowerSlot);

      // 6. SCULPTED CURVED REAR BODY SHELL WITH TRUE OPEN REAR WINDOW APERTURE, CURVED CORNER PILLARS, ROOF HEADER & HOLLOW CHARCOAL BEZEL!
      // Helper to build a curved horizontal-plan yellow rear shell section spanning [xMin..xMax] extruded vertically across [yMin..yMax]
      function buildCurvedRearWallSection(cacheKey, xMin, xMax, yMin, yMax, segs) {
        return getGeo(cacheKey, function () {
          var rp = new THREE.Shape();
          var outerPts = [];
          var innerPts = [];
          var stepsX = segs || 24;
          for (var i = 0; i <= stepsX; i++) {
            var frac = i / stepsX;
            var px = xMin + (xMax - xMin) * frac;
            var pz = tnRearBowZ(px);
            outerPts.push([px, pz]);
            var inX = px * 0.90;
            if (Math.abs(xMin) > 0.5 && xMin > 0) inX = Math.max(xMin, px - 0.11);
            if (Math.abs(xMax) > 0.5 && xMax < 0) inX = Math.min(xMax, px + 0.11);
            innerPts.push([inX, pz + 0.14]);
          }
          rp.moveTo(outerPts[0][0], outerPts[0][1]);
          for (var oi = 1; oi < outerPts.length; oi++) rp.lineTo(outerPts[oi][0], outerPts[oi][1]);
          var endX = xMax;
          var startX = xMin;
          if (endX > 1.05) {
            rp.lineTo(endX, -4.40);
            rp.lineTo(endX - 0.12, -4.40);
          } else {
            rp.lineTo(innerPts[innerPts.length - 1][0], innerPts[innerPts.length - 1][1]);
          }
          for (var ii = innerPts.length - 1; ii >= 0; ii--) rp.lineTo(innerPts[ii][0], innerPts[ii][1]);
          if (startX < -1.05) {
            rp.lineTo(startX + 0.12, -4.40);
            rp.lineTo(startX, -4.40);
          }
          rp.closePath();

          var height = yMax - yMin;
          var g = new THREE.ExtrudeGeometry(rp, {
            depth: height,
            steps: Math.max(4, Math.round(height * 7)),
            bevelEnabled: true,
            bevelThickness: 0.016,
            bevelSize: 0.010,
            bevelSegments: 2
          });
          g.rotateX(-Math.PI / 2);
          var pos = g.attributes.position;
          for (var vi = 0; vi < pos.count; vi++) {
            var vx = pos.getX(vi);
            var vy = pos.getY(vi) + yMin;
            var vz = -pos.getZ(vi);
            var nx = Math.min(1, Math.abs(vx) / 1.112);

            // 1. Rounded lower rear bumper chin tuck (y < 0.43)
            if (vy < 0.43 && vz < -4.42) {
              var bt = Math.min(1, (0.43 - vy) / 0.15);
              vz += bt * bt * 0.056;
              vx *= (1.0 - bt * bt * 0.024);
            }
            // 2. Sculpted rear wrap-around bumper fullness (y = 0.35..0.57)
            if (vy >= 0.35 && vy <= 0.57 && vz < -4.44) {
              var bBell = Math.sin(((vy - 0.35) / 0.22) * Math.PI);
              vz -= bBell * 0.026 * (1 - nx * nx * 0.40);
            }
            // 3. Gentle automotive tumblehome inward curve toward the rounded yellow roof crown (y > 1.85)
            if (vy > 1.85) {
              var ut = Math.min(1, (vy - 1.85) / 1.10);
              vx *= (1.0 - ut * ut * 0.026);
              if (vy > 2.78 && vz < -4.44) {
                var topT = Math.min(1, (vy - 2.78) / 0.20);
                vz += topT * topT * 0.044;
              }
            }
            pos.setXYZ(vi, vx, vy, vz);
          }
          // Fix inverted winding caused by Z negation
          var idx = g.index;
          if (idx) {
            for (var ti = 0; ti < idx.count; ti += 3) {
              var b = idx.getX(ti + 1);
              idx.setX(ti + 1, idx.getX(ti + 2));
              idx.setX(ti + 2, b);
            }
          } else {
            for (var ti2 = 0; ti2 < pos.count; ti2 += 3) {
              var tx = pos.getX(ti2 + 1), ty = pos.getY(ti2 + 1), tz = pos.getZ(ti2 + 1);
              pos.setXYZ(ti2 + 1, pos.getX(ti2 + 2), pos.getY(ti2 + 2), pos.getZ(ti2 + 2));
              pos.setXYZ(ti2 + 2, tx, ty, tz);
            }
          }
          return smoothGeometryNormals(g, 0.52);
        });
      }

      // Lower solid curved yellow rear wall stopping cleanly at y = 2.02 (strictly BELOW the open rear glass window!)
      var rearShellGeo = buildCurvedRearWallSection("tnstc_yl_rear_shell_lower_v3", -1.108, 1.108, 0.30, 2.02, 28);
      var rearLowerWall = new THREE.Mesh(rearShellGeo, yellowPaintMat);
      rearLowerWall.castShadow = true;
      rearLowerWall.receiveShadow = true;

      // Left & Right Curved Yellow Rear Corner Pillars flanking the open rear window (x = ±0.86..±1.108, y = 1.98..2.94)
      var rearPillarLGeo = buildCurvedRearWallSection("tnstc_yl_rear_pillar_l_v3", -1.108, -0.855, 1.98, 2.94, 8);
      var rearPillarRGeo = buildCurvedRearWallSection("tnstc_yl_rear_pillar_r_v3", 0.855, 1.108, 1.98, 2.94, 8);
      var rearPillarL = new THREE.Mesh(rearPillarLGeo, yellowPaintMat);
      var rearPillarR = new THREE.Mesh(rearPillarRGeo, yellowPaintMat);
      rearPillarL.castShadow = true;
      rearPillarR.castShadow = true;

      // Curved Upper Yellow Rear Roof Header above the rear window (y = 2.84..2.95)
      var rearHeaderGeo = buildCurvedRearWallSection("tnstc_yl_rear_header_v3", -1.08, 1.08, 2.84, 2.95, 24);
      var rearHeaderWall = new THREE.Mesh(rearHeaderGeo, yellowPaintMat);
      rearHeaderWall.castShadow = true;
      shellGrp.add(rearPillarL, rearPillarR, rearHeaderWall);

      // Helper to build a subdivided curved quad strip along tnRearBowZ(x) so curved bezels NEVER bow flat across chords!
      function buildCurvedRearPatch(cacheKey, segsX, segsY, evalFn) {
        return getGeo(cacheKey, function () {
          var g = new THREE.PlaneGeometry(1, 1, segsX, segsY);
          var pa = g.attributes.position;
          for (var vi = 0; vi < pa.count; vi++) {
            var u = pa.getX(vi) + 0.5; // 0..1 left-to-right
            var v = pa.getY(vi) + 0.5; // 0..1 bottom-to-top
            var pt = evalFn(u, v);
            pa.setXYZ(vi, pt[0], pt[1], pt[2]);
          }
          // Flip triangle winding so front normal faces -Z (outward rear)
          var idx = g.index;
          if (idx) {
            for (var ti = 0; ti < idx.count; ti += 3) {
              var b = idx.getX(ti + 1);
              idx.setX(ti + 1, idx.getX(ti + 2));
              idx.setX(ti + 2, b);
            }
          }
          g.computeVertexNormals();
          return g;
        });
      }

      // Iconic HOLLOW Curved Matte-Charcoal Rear Window Bezel + Rounded Downward U-Apron (for bold white TNSTC) — ZERO clipping!
      var rearCharcoalFrame = new THREE.Group();
      var charcoalRearSurfMat = getMat("tnstc_yl_charcoal_rear_surf_v3", function () {
        return new THREE.MeshStandardMaterial({ color: 0x1e242d, roughness: 0.44, metalness: 0.14, side: THREE.DoubleSide });
      });
      // Helper: exact outer bow Z including subtle upper tumblehome match
      function tnRearSurfZ(x, y, zOff) {
        var z = tnRearBowZ(x);
        if (y > 2.78) {
          var tt = Math.min(1, (y - 2.78) / 0.20);
          z += tt * tt * 0.040;
        }
        return z + (zOff || 0);
      }
      // 1. Lower Curved Charcoal U-Apron beneath the rear glass (carries bold white "TNSTC" cleanly!)
      var rearApronGeo = buildCurvedRearPatch("tnstc_yl_rear_apron_v3", 28, 6, function (u, v) {
        var s = u * 2 - 1; // -1..+1
        var s2 = s * s;
        var halfW = 0.875 - (1 - v) * 0.035;
        var x = s * halfW;
        var yTop = 2.135 + s2 * 0.025;
        var yBot = 1.905 + s2 * 0.095 + Math.pow(Math.abs(s), 4) * 0.115;
        var y = yBot + (yTop - yBot) * v;
        return [x, y, tnRearSurfZ(x, y, -0.020)];
      });
      // 2. Upper Curved Charcoal Window Header Arch (y = 2.785..2.865)
      var rearTopBezelGeo = buildCurvedRearPatch("tnstc_yl_rear_topbez_v3", 24, 3, function (u, v) {
        var s = u * 2 - 1;
        var s2 = s * s;
        var x = s * (0.875 - v * 0.015);
        var yBot = 2.785 + (1 - s2) * 0.018;
        var yTop = 2.860 + (1 - s2) * 0.015;
        var y = yBot + (yTop - yBot) * v;
        return [x, y, tnRearSurfZ(x, y, -0.018)];
      });
      // 3. Left & Right Curved Charcoal Window Side Pillars framing the open glass cleanly
      var rearSideBezelLGeo = buildCurvedRearPatch("tnstc_yl_rear_sidebez_l_v3", 4, 12, function (u, v) {
        var y = 2.06 + v * 0.78;
        var xOut = -0.885 + (1 - v) * 0.028;
        var xIn = -0.770 + (1 - v) * 0.018;
        var x = xOut + (xIn - xOut) * u;
        return [x, y, tnRearSurfZ(x, y, -0.019)];
      });
      var rearSideBezelRGeo = buildCurvedRearPatch("tnstc_yl_rear_sidebez_r_v3", 4, 12, function (u, v) {
        var y = 2.06 + v * 0.78;
        var xIn = 0.770 - (1 - v) * 0.018;
        var xOut = 0.885 - (1 - v) * 0.028;
        var x = xIn + (xOut - xIn) * u;
        return [x, y, tnRearSurfZ(x, y, -0.019)];
      });
      // 4. Inner black rubber gasket lip around window opening (adds crisp 3D depth between exterior bezel and cabin!)
      var rearGasketBotGeo = buildCurvedRearPatch("tnstc_yl_rear_gask_bot_v3", 24, 2, function (u, v) {
        var s = u * 2 - 1;
        var x = s * 0.78;
        var y = 2.135 + s * s * 0.024;
        var z = tnRearSurfZ(x, y, -0.018 + v * 0.12);
        return [x, y, z];
      });
      var rearGasketTopGeo = buildCurvedRearPatch("tnstc_yl_rear_gask_top_v3", 24, 2, function (u, v) {
        var s = u * 2 - 1;
        var x = s * 0.78;
        var y = 2.785 + (1 - s * s) * 0.018;
        var z = tnRearSurfZ(x, y, -0.018 + v * 0.12);
        return [x, y, z];
      });
      rearCharcoalFrame.add(
        new THREE.Mesh(rearApronGeo, charcoalRearSurfMat),
        new THREE.Mesh(rearTopBezelGeo, charcoalRearSurfMat),
        new THREE.Mesh(rearSideBezelLGeo, charcoalRearSurfMat),
        new THREE.Mesh(rearSideBezelRGeo, charcoalRearSurfMat),
        new THREE.Mesh(rearGasketBotGeo, charcoalRearSurfMat),
        new THREE.Mesh(rearGasketTopGeo, charcoalRearSurfMat)
      );

      // Subtle curved charcoal bumper reveal seam across rear bumper
      var rearBumperSeamGeo = getGeo("tnstc_yl_rear_bseam_v2", function () {
        var g = new THREE.BoxGeometry(1.98, 0.020, 0.022, 20, 1, 1);
        var pa = g.attributes.position;
        for (var vi = 0; vi < pa.count; vi++) {
          var vx = pa.getX(vi);
          pa.setZ(vi, pa.getZ(vi) + (tnRearBowZ(vx) + 4.645));
        }
        g.computeVertexNormals();
        return g;
      });
      var rearBumperSeam = new THREE.Mesh(rearBumperSeamGeo, charcoalMat);
      rearBumperSeam.position.set(0, 0.56, -4.672);

      // SIGNATURE CURVED TEARDROP VERTICAL 4-LAMP REAR TAILLIGHT CLUSTERS (EXACT REAR VIEW MATCH!)
      // Deep crimson teardrop housing (y = 0.66..1.44, x = ±0.88) with 4 stacked circular lenses:
      // Top Red Brake, Upper-Mid Red Tail, Lower-Mid Frosted White Reverse, Bottom Amber Turn Indicator!
      var tearHousingGeo = getGeo("tnstc_yl_tear_house_v1", function () {
        var ts = new THREE.Shape();
        ts.moveTo(-0.085, -0.36);
        ts.quadraticCurveTo(0.0, -0.41, 0.085, -0.36);
        ts.quadraticCurveTo(0.115, -0.04, 0.072, 0.34);
        ts.quadraticCurveTo(0.0, 0.42, -0.072, 0.34);
        ts.quadraticCurveTo(-0.115, -0.04, -0.085, -0.36);
        ts.closePath();
        return new THREE.ExtrudeGeometry(ts, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 2 });
      });
      var tailCircleGeo = getGeo("tnstc_yl_tail_circ_v1", function () { return new THREE.CircleGeometry(0.056, 16); });
      var tailRingGeo = getGeo("tnstc_yl_tail_ring_v1", function () { return new THREE.TorusGeometry(0.058, 0.008, 6, 16); });
      var rearReflGeo = getGeo("tnstc_yl_rear_refl_v1", function () { return new THREE.BoxGeometry(0.18, 0.036, 0.022); });
      var rearClearGeo = getGeo("tnstc_yl_rear_clr_v1", function () { return new THREE.BoxGeometry(0.12, 0.034, 0.024); });

      [-1, 1].forEach(function (s) {
        var tlGrp = new THREE.Group();
        var tlZ = tnRearBowZ(s * 0.88) - 0.004;
        tlGrp.position.set(s * 0.88, 1.05, tlZ);
        tlGrp.rotation.y = Math.PI - s * 0.16; // wrap gracefully around the curved rear corner!
        tlGrp.rotation.z = s * 0.05;
        var tHouse = new THREE.Mesh(tearHousingGeo, crimsonHousingMat);
        tHouse.position.z = -0.016;
        tlGrp.add(tHouse);

        // 4 stacked circular lamp lenses inside the teardrop cluster!
        var lenses = [
          { y: 0.25, mat: redLensMat, r: 0.92 },
          { y: 0.085, mat: redLensMat, r: 1.02 },
          { y: -0.085, mat: whiteLensMat, r: 1.00 },
          { y: -0.25, mat: amberLensMat, r: 0.96 }
        ];
        lenses.forEach(function (ln) {
          var lMesh = new THREE.Mesh(tailCircleGeo, ln.mat);
          lMesh.scale.set(ln.r, ln.r, 1);
          lMesh.position.set(0, ln.y, 0.046);
          var lRing = new THREE.Mesh(tailRingGeo, M.chrome);
          lRing.scale.set(ln.r, ln.r, 1);
          lRing.position.set(0, ln.y, 0.048);
          tlGrp.add(lMesh, lRing);
        });
        shellGrp.add(tlGrp);

        // Lower bumper red reflector & upper rear corner marker light hugging the curved rear wall
        var rRef = new THREE.Mesh(rearReflGeo, redLensMat);
        rRef.position.set(s * 0.80, 0.44, tnRearBowZ(s * 0.80) - 0.026);
        rRef.rotation.y = -s * 0.14;
        var rClr = new THREE.Mesh(rearClearGeo, redLensMat);
        rClr.position.set(s * 0.78, 2.94, tnRearBowZ(s * 0.78) + 0.012);
        rClr.rotation.y = -s * 0.14;
        shellGrp.add(rRef, rClr);
      });
      shellGrp.add(rearLowerWall, rearCharcoalFrame, rearBumperSeam);
      interior.add(shellGrp);
      return shellGrp;
    }

    function addGltfBusInterior(root, isPlayerBus, busVariant, customPaintHex, privateProfile) {
      var M = getSharedMaterials();
      var isDjMassCoach = (busVariant === "dj_mass_coach");
      var isAriesTourist = (busVariant === "aries_tourist");
      var isKeralaWhiteDj = (busVariant === "kerala_white_dj" || isAriesTourist);
      var isAnyKeralaDj = isDjMassCoach || isKeralaWhiteDj;
      var isSheruTravels = (busVariant === "sheru_travels" || isAnyKeralaDj);
      var isPrivateVolvo = (busVariant === "volvo_private");
      var isYellowLocal = (busVariant === "tnstc_yellow_local");
      var isCovaiBlue = (busVariant === "tnstc_blue_covai");
      var isLocalGovBus = isYellowLocal || isCovaiBlue;
      var isVolvoTn = !isLocalGovBus && ((busVariant === "volvo_tn") || isPrivateVolvo || isSheruTravels || (isPlayerBus && busVariant !== "tnstc_traffic"));
      // Realistic broad-shouldered, muscular wide-body luxury coach stance across ALL buses (never lean or skinny!)
      var kwWidthScale = isAriesTourist ? 1.44 : (isKeralaWhiteDj ? 1.38 : (isSheruTravels ? 1.34 : (isYellowLocal ? 1.28 : 1.24)));
      var isWideBus = kwWidthScale > 1.001;
      var privProf = isPrivateVolvo ? (privateProfile || null) : null;
      var privKey = privProf && privProf.id ? privProf.id : "default";
      var busColorInfo = resolveBusColorPreset(busVariant || (isVolvoTn ? "volvo_tn" : "tnstc_traffic"), customPaintHex);
      var interior = new THREE.Group();
      interior.name = "SheruBusGlassInterior";
      if (isWideBus) interior.scale.set(kwWidthScale, isAriesTourist ? 0.91 : 1, 1);
      var floorMat = getMat("glb_bus_floor_v5", function () {
        return new THREE.MeshStandardMaterial({ color: 0x1b2029, roughness: 0.88, metalness: 0.06 });
      });
      var innerWallMat = isSheruTravels
        ? getMat("glb_bus_wall_lux_charcoal_v5", function () {
            // Realistic matte charcoal-espresso automotive interior trim (ZERO washed-out white/pink emissive!)
            return new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.84, metalness: 0.08 });
          })
        : getMat("glb_bus_wall_v5", function () {
            return new THREE.MeshStandardMaterial({ color: 0x2c3646, roughness: 0.82, metalness: 0.06 });
          });
      var rackMat = isSheruTravels
        ? getMat("glb_bus_rack_lux_espresso_v5", function () {
            // Upholstered dark charcoal-slate overhead luggage bay (realistic luxury tourist coach!)
            return new THREE.MeshStandardMaterial({ color: 0x181d27, roughness: 0.78, metalness: 0.10 });
          })
        : innerWallMat;
      var ceilingMat = isAnyKeralaDj
        ? getMat("glb_bus_ceil_djmass_v3", function () {
            return new THREE.MeshStandardMaterial({ color: 0x10131b, roughness: 0.80, metalness: 0.08 });
          })
        : (isSheruTravels
          ? getMat("glb_bus_ceil_sheru_lux_v3", function () {
              return new THREE.MeshStandardMaterial({ color: 0x222834, roughness: 0.78, metalness: 0.06 });
            })
          : getMat("glb_bus_ceil_v5", function () {
              return new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78, metalness: 0.04 });
            }));
      var seatMat = getMat("glb_bus_seat_v3", function () {
        return new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.80, metalness: 0.04 });
      });
      var bolsterMat = getMat("glb_bus_bolster_v3", function () {
        return new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.76, metalness: 0.04 });
      });
      var curtainTex = getTex("glb_bus_pleated_curtain_tex_v1", function () {
        var c = document.createElement("canvas");
        c.width = 128;
        c.height = 256;
        var ctx = c.getContext("2d");
        for (var px = 0; px < 128; px++) {
          var fold = 0.62 + 0.38 * Math.sin((px / 128) * Math.PI * 10);
          var v = Math.round(fold * 230);
          ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
          ctx.fillRect(px, 0, 1, 256);
        }
        // Subtle woven horizontal satin band near bottom
        ctx.fillStyle = "rgba(250,204,21,0.35)";
        ctx.fillRect(0, 224, 128, 10);
        var tx = new THREE.CanvasTexture(c);
        tx.encoding = THREE.sRGBEncoding;
        return tx;
      });
      var curtainMat = isAriesTourist
        ? getMat("glb_bus_curtain_aries_crimson_v2", function () {
            return new THREE.MeshStandardMaterial({
              color: 0x7f1d1d,
              map: curtainTex,
              roughness: 0.88,
              metalness: 0.04
            });
          })
        : (isKeralaWhiteDj
          ? getMat("glb_bus_curtain_keralawhite_royal_v1", function () {
              return new THREE.MeshStandardMaterial({
                color: 0x1e3a8a,
                map: curtainTex,
                roughness: 0.86,
                metalness: 0.04
              });
            })
          : (isDjMassCoach
            ? getMat("glb_bus_curtain_djmass_crimson_v3", function () {
                // Deep plush burgundy-crimson pleated velvet curtains (realistic, zero neon glare!)
                return new THREE.MeshStandardMaterial({
                  color: 0x7f1d1d,
                  map: curtainTex,
                  roughness: 0.88,
                  metalness: 0.04
                });
              })
            : getMat("glb_bus_curtain_hex_v3_" + busColorInfo.curtain.toString(16), function () {
                return new THREE.MeshStandardMaterial({
                  color: busColorInfo.curtain,
                  map: curtainTex,
                  roughness: 0.86,
                  metalness: 0.04
                });
              })));
      // Per-bus controllable LED materials so the driver's cabin light switch genuinely toggles cabin illumination!
      var cabinLedMat = isPlayerBus
        ? new THREE.MeshBasicMaterial({ color: isKeralaWhiteDj ? 0x38bdf8 : (isDjMassCoach ? 0xf59e0b : (isSheruTravels ? 0x38bdf8 : (isPrivateVolvo ? 0x67e8f9 : 0xe0f2fe))) })
        : getMat(isKeralaWhiteDj ? "glb_bus_led_kwhite_v1" : (isDjMassCoach ? "glb_bus_led_djmass_v2" : (isSheruTravels ? "glb_bus_led_sheru_v1" : "glb_bus_led_v3")), function () {
            return new THREE.MeshBasicMaterial({ color: isKeralaWhiteDj ? 0x38bdf8 : (isDjMassCoach ? 0xf59e0b : (isSheruTravels ? 0x38bdf8 : 0xe0f2fe)) });
          });
      var cabinWarmMat = getMat("glb_bus_warm_led_v1", function () {
        return new THREE.MeshBasicMaterial({ color: 0xfef08a });
      });
      var glossBlackMat = getMat("glb_bus_gloss_black", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0x0a0d12, roughness: 0.14, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.08 });
      });
      if (isSheruTravels) {
        buildSheruTravelsBespokeShell(interior, M, glossBlackMat, isDjMassCoach, isKeralaWhiteDj, isAriesTourist);
      } else if (isYellowLocal) {
        buildTnstcYellowLocalBespokeShell(interior, M, glossBlackMat);
      }
      // Dynamic glossy metallic coach paint matching the selected bus color (doors, jambs, rear spoiler)
      var busRedPaintMat = getMat("glb_bus_paint_hex_" + busColorInfo.hex.toString(16), function () {
        return new THREE.MeshPhysicalMaterial({
          color: busColorInfo.hex,
          roughness: isKeralaWhiteDj ? 0.10 : (isSheruTravels ? 0.08 : (busColorInfo.isLight ? 0.18 : 0.22)),
          metalness: isKeralaWhiteDj ? 0.16 : (isSheruTravels ? 0.44 : (busColorInfo.isLight ? 0.14 : 0.28)),
          clearcoat: 1.0,
          clearcoatRoughness: isSheruTravels ? 0.03 : 0.07
        });
      });
      var tnPearlWhiteMat = getMat("glb_bus_tnstc_white_v2", function () {
        return new THREE.MeshPhysicalMaterial({ color: 0xf4f7fb, roughness: 0.24, metalness: 0.12, clearcoat: 0.90, clearcoatRoughness: 0.10 });
      });
      var tnEmeraldMat = getMat("glb_bus_tnstc_green_v2", function () {
        return new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.34, metalness: 0.18 });
      });
      var doorGlassMat = isAriesTourist
        ? getMat("glb_bus_door_glass_aries_smoked_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x05080f,
              roughness: 0.025,
              metalness: 0.34,
              clearcoat: 1.0,
              clearcoatRoughness: 0.015,
              envMapIntensity: 2.55,
              transparent: true,
              opacity: 0.86,
              depthWrite: false,
              side: THREE.FrontSide
            });
          })
        : (isAnyKeralaDj
          ? getMat(isKeralaWhiteDj ? "glb_bus_door_glass_kwhite_smoked_v1" : "glb_bus_door_glass_djmass_smoked_v3", function () {
              return new THREE.MeshPhysicalMaterial({
                color: isKeralaWhiteDj ? 0x091628 : 0x050811,
                roughness: 0.03,
                metalness: 0.28,
                clearcoat: 1.0,
                clearcoatRoughness: 0.02,
                envMapIntensity: 2.25,
                transparent: true,
                opacity: isKeralaWhiteDj ? 0.72 : 0.78,
                depthWrite: false,
                side: THREE.FrontSide
              });
            })
        : ((isLocalGovBus || isSheruTravels)
          ? getMat(isSheruTravels ? "glb_bus_door_glass_sheru_clear_v1" : "glb_bus_door_glass_local_clear_v1", function () {
              return new THREE.MeshPhysicalMaterial({
                color: isSheruTravels ? 0x102033 : 0x1e3448,
                roughness: 0.04,
                metalness: 0.14,
                clearcoat: 1.0,
                clearcoatRoughness: 0.02,
                envMapIntensity: 1.85,
                transparent: true,
                opacity: isSheruTravels ? 0.28 : 0.34,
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
            })));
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

      // Realistic Luxury Coach Floor Texture: Rich Dark Walnut Woodgrain Center Aisle + Charcoal Ribbed Carpet Seat Decks!
      function makeRealCoachFloorTex() {
        var fKey = "glb_bus_real_walnut_floor_tex_v5";
        if (texCache.has(fKey)) return texCache.get(fKey);
        var fc = document.createElement("canvas");
        fc.width = 512;
        fc.height = 1024;
        var fctx = fc.getContext("2d");

        // Dark charcoal commercial ribbed coach carpet under seating bays (left & right thirds)
        fctx.fillStyle = "#181c24";
        fctx.fillRect(0, 0, 512, 1024);
        for (var cy = 0; cy < 1024; cy += 4) {
          fctx.fillStyle = (cy % 8 === 0) ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.12)";
          fctx.fillRect(0, cy, 512, 2);
        }
        // Subtle carpet fleck texture
        for (var cf = 0; cf < 1800; cf++) {
          var fx = (cf * 73) % 512;
          var fy = (cf * 197) % 1024;
          fctx.fillStyle = (cf % 3 === 0) ? "rgba(148,163,184,0.06)" : "rgba(15,23,42,0.16)";
          fctx.fillRect(fx, fy, 2, 2);
        }

        // Rich Dark Walnut Hardwood Plank Center Walkway (x = 176..336)
        var aisleX0 = 176, aisleW = 160;
        var woodG = fctx.createLinearGradient(aisleX0, 0, aisleX0 + aisleW, 0);
        woodG.addColorStop(0, "#3b2314");
        woodG.addColorStop(0.25, "#5a361e");
        woodG.addColorStop(0.5, "#6b4226");
        woodG.addColorStop(0.75, "#52301a");
        woodG.addColorStop(1, "#382112");
        fctx.fillStyle = woodG;
        fctx.fillRect(aisleX0, 0, aisleW, 1024);

        // Longitudinal wood plank seams & woodgrain fibers
        var plankW = aisleW / 4;
        for (var pi = 0; pi < 4; pi++) {
          var px0 = aisleX0 + pi * plankW;
          fctx.fillStyle = (pi % 2 === 0) ? "rgba(0,0,0,0.08)" : "rgba(255,220,180,0.04)";
          fctx.fillRect(px0, 0, plankW, 1024);
          fctx.fillStyle = "rgba(15,8,4,0.55)";
          fctx.fillRect(px0, 0, 2, 1024);
          // Fine woodgrain streaks
          for (var gi = 0; gi < 26; gi++) {
            var gx = px0 + 3 + ((gi * 11 + pi * 7) % Math.max(4, Math.floor(plankW - 6)));
            fctx.fillStyle = (gi % 2 === 0) ? "rgba(25,12,5,0.22)" : "rgba(180,120,70,0.10)";
            fctx.fillRect(gx, 0, 1.5, 1024);
          }
          // Plank end-butt joints
          for (var py = (pi * 77) % 160; py < 1024; py += 170) {
            fctx.fillStyle = "rgba(15,8,4,0.48)";
            fctx.fillRect(px0, py, plankW, 2);
          }
        }
        // Brushed aluminum anti-slip edging trim flanking the wood aisle
        fctx.fillStyle = "#94a3b8";
        fctx.fillRect(aisleX0 - 4, 0, 5, 1024);
        fctx.fillRect(aisleX0 + aisleW - 1, 0, 5, 1024);

        var ftex = new THREE.CanvasTexture(fc);
        ftex.encoding = THREE.sRGBEncoding;
        ftex.anisotropy = 4;
        texCache.set(fKey, ftex);
        return ftex;
      }

      // Realistic Diamond-Quilted Luxury Coach Leather Texture (Dark Charcoal / Saddle Cognac / Royal Blue)
      function makeRealCoachLeatherTex(theme) {
        var lKey = "glb_bus_real_leather_v5_" + theme;
        if (texCache.has(lKey)) return texCache.get(lKey);
        var lc = document.createElement("canvas");
        lc.width = 256;
        lc.height = 256;
        var lctx = lc.getContext("2d");

        var baseBg = theme === "kerala_white" ? "#161d2e" : (theme === "kerala_mass" ? "#19191f" : (theme === "sheru" ? "#5c3a21" : "#1e293b"));
        var stitchCol = theme === "kerala_white" ? "rgba(56,189,248,0.42)" : (theme === "kerala_mass" ? "rgba(220,38,38,0.44)" : (theme === "sheru" ? "rgba(245,197,114,0.42)" : "rgba(148,163,184,0.34)"));
        var shadeHi = theme === "sheru" ? "rgba(255,215,165,0.10)" : "rgba(255,255,255,0.06)";

        lctx.fillStyle = baseBg;
        lctx.fillRect(0, 0, 256, 256);

        // Subtle leather grain speckles
        for (var g = 0; g < 1600; g++) {
          var gx = (g * 59) % 256;
          var gy = (g * 103) % 256;
          lctx.fillStyle = (g % 2 === 0) ? "rgba(0,0,0,0.14)" : shadeHi;
          lctx.fillRect(gx, gy, 2, 2);
        }

        // Quilted cushion diamond shading + double-stitch seams
        lctx.strokeStyle = "rgba(0,0,0,0.52)";
        lctx.lineWidth = 3;
        for (var d = -256; d < 512; d += 36) {
          lctx.beginPath(); lctx.moveTo(d, 0); lctx.lineTo(d + 256, 256); lctx.stroke();
          lctx.beginPath(); lctx.moveTo(d + 256, 0); lctx.lineTo(d, 256); lctx.stroke();
        }
        lctx.strokeStyle = stitchCol;
        lctx.lineWidth = 1.4;
        lctx.setLineDash([4, 4]);
        for (var ds = -256; ds < 512; ds += 36) {
          lctx.beginPath(); lctx.moveTo(ds + 1, 0); lctx.lineTo(ds + 257, 256); lctx.stroke();
          lctx.beginPath(); lctx.moveTo(ds + 255, 0); lctx.lineTo(ds - 1, 256); lctx.stroke();
        }
        lctx.setLineDash([]);

        // Center perforated breathability dots inside each diamond
        lctx.fillStyle = "rgba(0,0,0,0.35)";
        for (var py = 18; py < 256; py += 36) {
          for (var px = 18; px < 256; px += 36) {
            lctx.fillRect(px - 1, py - 1, 2, 2);
          }
        }

        var ltex = new THREE.CanvasTexture(lc);
        ltex.encoding = THREE.sRGBEncoding;
        ltex.wrapS = THREE.RepeatWrapping;
        ltex.wrapT = THREE.RepeatWrapping;
        ltex.repeat.set(1.5, 1.8);
        texCache.set(lKey, ltex);
        return ltex;
      }

      // Realistic Woven Linen Headrest Antimacassar Towel Cover Texture (Matte Off-White/Cream, Zero Neon White Glare!)
      function makeRealHeadrestTowelTex(theme) {
        var hKey = "glb_bus_real_hr_towel_v5_" + theme;
        if (texCache.has(hKey)) return texCache.get(hKey);
        var hc = document.createElement("canvas");
        hc.width = 256;
        hc.height = 192;
        var hctx = hc.getContext("2d");

        hctx.fillStyle = theme === "sheru" ? "#d6c5ae" : "#cbd5e1";
        hctx.fillRect(0, 0, 256, 192);
        // Fine linen fabric cross-weave
        for (var y = 0; y < 192; y += 3) {
          hctx.fillStyle = (y % 6 === 0) ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.06)";
          hctx.fillRect(0, y, 256, 1);
        }
        // Subtle stitched piping border
        hctx.strokeStyle = theme === "kerala_white" ? "#1d4ed8" : (theme === "kerala_mass" ? "#991b1b" : "#78350f");
        hctx.lineWidth = 5;
        hctx.strokeRect(10, 10, 236, 172);
        // Embroidered coach crest text
        hctx.textAlign = "center";
        hctx.textBaseline = "middle";
        hctx.fillStyle = theme === "kerala_white" ? "#1e3a8a" : (theme === "kerala_mass" ? "#7f1d1d" : "#451a03");
        hctx.font = "bold 20px Georgia, serif";
        hctx.fillText(theme === "kerala_white" ? "KERALA WHITE" : (theme === "kerala_mass" ? "KERALA DJ" : "SHERU LUXURY"), 128, 86);
        hctx.font = "bold 12px sans-serif";
        hctx.fillStyle = "#475569";
        hctx.fillText("VIP RECLINER", 128, 118);

        var htex = new THREE.CanvasTexture(hc);
        htex.encoding = THREE.sRGBEncoding;
        texCache.set(hKey, htex);
        return htex;
      }

      // Realistic Molded Dark ABS Seat-Back Shell with Recessed Folding Meal Tray + Woven Magazine Mesh Pocket!
      function makeRealSeatBackShellTex() {
        var bKey = "glb_bus_real_seatback_shell_v5";
        if (texCache.has(bKey)) return texCache.get(bKey);
        var bc = document.createElement("canvas");
        bc.width = 256;
        bc.height = 384;
        var bctx = bc.getContext("2d");

        // Matte dark automotive ABS shell
        var bg = bctx.createLinearGradient(0, 0, 0, 384);
        bg.addColorStop(0, "#1e232d");
        bg.addColorStop(0.5, "#151922");
        bg.addColorStop(1, "#0f131b");
        bctx.fillStyle = bg;
        bctx.fillRect(0, 0, 256, 384);

        // Side molded contour bevel highlights
        bctx.fillStyle = "rgba(255,255,255,0.04)";
        bctx.fillRect(8, 12, 10, 360);
        bctx.fillRect(238, 12, 10, 360);

        // Recessed Fold-Down Meal Tray (upper middle)
        bctx.fillStyle = "#11151d";
        bctx.fillRect(24, 58, 208, 132);
        bctx.strokeStyle = "#334155";
        bctx.lineWidth = 3;
        bctx.strokeRect(24, 58, 208, 132);
        // Tray lock twist-latch at top center
        bctx.fillStyle = "#64748b";
        bctx.fillRect(108, 46, 40, 14);
        // Cupholder ring indentation on tray
        bctx.strokeStyle = "rgba(148,163,184,0.22)";
        bctx.lineWidth = 2;
        bctx.beginPath();
        bctx.arc(190, 98, 22, 0, Math.PI * 2);
        bctx.stroke();

        // Elastic Woven Mesh Magazine Pocket (lower half)
        bctx.fillStyle = "#0b0e14";
        bctx.fillRect(28, 214, 200, 126);
        bctx.fillStyle = "#334155";
        bctx.fillRect(26, 210, 204, 8); // Elastic top hem
        bctx.strokeStyle = "rgba(100,116,139,0.26)";
        bctx.lineWidth = 1.2;
        for (var mx = 28; mx <= 228; mx += 12) {
          bctx.beginPath(); bctx.moveTo(mx, 218); bctx.lineTo(mx + 24, 340); bctx.stroke();
          bctx.beginPath(); bctx.moveTo(mx + 24, 218); bctx.lineTo(mx, 340); bctx.stroke();
        }
        // Subtle USB charging port indicator LED beside pocket
        bctx.fillStyle = "#38bdf8";
        bctx.fillRect(198, 196, 12, 5);

        var btex = new THREE.CanvasTexture(bc);
        btex.encoding = THREE.sRGBEncoding;
        texCache.set(bKey, btex);
        return btex;
      }

      var detailedFloorMat = isSheruTravels
        ? getMat("glb_bus_real_walnut_floor_mat_v5", function () {
            return new THREE.MeshStandardMaterial({ map: makeRealCoachFloorTex(), roughness: 0.72, metalness: 0.08 });
          })
        : getMat("glb_bus_floor_tex_v5", function () {
            return new THREE.MeshStandardMaterial({ map: makeBusFloorTex(), roughness: 0.78, metalness: 0.06 });
          });
      var seatThemeKey = isAriesTourist ? "kerala_mass" : (isKeralaWhiteDj ? "kerala_white" : (isDjMassCoach ? "kerala_mass" : (isSheruTravels ? "sheru" : "volvo")));
      var quiltedLeatherMat = isYellowLocal
        ? getMat("glb_bus_tnstc_yl_blue_seat_v1", function () {
            return new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.62, metalness: 0.06 });
          })
        : getMat("glb_bus_real_leather_mat_v5_" + seatThemeKey, function () {
            return new THREE.MeshStandardMaterial({
              map: makeRealCoachLeatherTex(seatThemeKey),
              roughness: 0.56,
              metalness: 0.08
            });
          });
      var seatBackShellMat = getMat("glb_bus_real_seatback_mat_v5", function () {
        return new THREE.MeshStandardMaterial({
          map: makeRealSeatBackShellTex(),
          roughness: 0.64,
          metalness: 0.14
        });
      });
      var sheruCockpitBlackMat = getMat("glb_bus_sheru_pilot_black_v1", function () {
        return new THREE.MeshStandardMaterial({ color: 0x141821, roughness: 0.42, metalness: 0.14 });
      });
      var sheruDriverHrMat = getMat("glb_bus_sheru_drv_hr_v1", function () {
        return new THREE.MeshStandardMaterial({
          map: makeSheruTravelsDriverHeadrestTex(),
          emissive: 0xfbbf24,
          emissiveMap: makeSheruTravelsDriverHeadrestTex(),
          emissiveIntensity: 0.20,
          roughness: 0.44,
          metalness: 0.12
        });
      });
      var headrestEmbroiderMat = isYellowLocal
        ? getMat("glb_bus_tnstc_yl_blue_hr_v1", function () {
            return new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.58, metalness: 0.06 });
          })
        : getMat("glb_bus_real_hr_towel_mat_v5_" + seatThemeKey, function () {
            return new THREE.MeshStandardMaterial({
              map: makeRealHeadrestTowelTex(seatThemeKey),
              roughness: 0.82,
              metalness: 0.02
            });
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

      // Super High-Deck Flagship dimensional offsets (Kerala White DJ stretched to 12.10m x 3.96m!)
      var shCeilOff = isKeralaWhiteDj ? 0.82 : (isSheruTravels ? 0.44 : 0);
      var shFrontZ = isKeralaWhiteDj ? 1.48 : (isSheruTravels ? 0.68 : 0);
      var shRearZ = isKeralaWhiteDj ? -1.30 : (isSheruTravels ? -0.70 : 0);
      var kwFrontZ = isKeralaWhiteDj ? 0.80 : 0.0;
      var kwRearZ = isKeralaWhiteDj ? -0.60 : 0.0;
      var kwRoofH = isKeralaWhiteDj ? 0.38 : 0.0;

      // Full textured coach floor (stopped before front entry stairwells), front cockpit deck, rear bulkhead & sculpted ceiling liner
      var floor = new THREE.Mesh(
        isKeralaWhiteDj
          ? getGeo("glb_bus_floor_kwhite_v5", function () { return new THREE.BoxGeometry(1.94, 0.08, 10.00); })
          : (isSheruTravels
            ? getGeo("glb_bus_floor_sheru_v4", function () { return new THREE.BoxGeometry(1.94, 0.08, 8.60); })
            : getGeo("glb_bus_floor_v3", function () { return new THREE.BoxGeometry(1.94, 0.08, 7.15); })),
        detailedFloorMat
      );
      floor.position.set(0, 1.16, isKeralaWhiteDj ? -0.35 : (isSheruTravels ? -0.40 : -0.38));
      var frontDeck = new THREE.Mesh(
        getGeo("glb_bus_fdeck_v1", function () { return new THREE.BoxGeometry(1.10, 0.08, 1.15); }),
        floorMat
      );
      frontDeck.position.set(0, 1.16, 3.64 + shFrontZ);
      var ceiling = new THREE.Mesh(
        isKeralaWhiteDj
          ? getGeo("glb_bus_ceiling_kwhite_v5", function () { return new THREE.BoxGeometry(1.88, 0.06, 10.50); })
          : (isSheruTravels
            ? getGeo("glb_bus_ceiling_sheru_v4", function () { return new THREE.BoxGeometry(1.88, 0.06, 9.10); })
            : getGeo("glb_bus_ceiling_v2", function () { return new THREE.BoxGeometry(1.88, 0.06, 7.6); })),
        ceilingMat
      );
      ceiling.position.set(0, 2.94 + shCeilOff, isKeralaWhiteDj ? -0.10 : -0.15);
      // Recessed central AC air-conditioning spine duct + sleek subtle dome LED diffuser strip
      var ceilingDuct = new THREE.Mesh(
        isKeralaWhiteDj
          ? getGeo("glb_bus_ceil_duct_kwhite_v5", function () { return new THREE.BoxGeometry(0.56, 0.05, 9.60); })
          : (isSheruTravels
            ? getGeo("glb_bus_ceil_duct_sheru_v4", function () { return new THREE.BoxGeometry(0.56, 0.05, 8.20); })
            : getGeo("glb_bus_ceil_duct", function () { return new THREE.BoxGeometry(0.56, 0.05, 6.8); })),
        isAnyKeralaDj ? glossBlackMat : rackMat
      );
      ceilingDuct.position.set(0, 2.90 + shCeilOff, isKeralaWhiteDj ? -0.25 : -0.30);
      var centerDomeLed = new THREE.Mesh(
        isKeralaWhiteDj
          ? getGeo("glb_bus_dome_led_kwhite_v5", function () { return new THREE.BoxGeometry(0.16, 0.020, 9.40); })
          : (isSheruTravels
            ? getGeo("glb_bus_dome_led_sheru_v4", function () { return new THREE.BoxGeometry(0.16, 0.020, 8.00); })
            : getGeo("glb_bus_dome_led", function () { return new THREE.BoxGeometry(0.20, 0.022, 6.6); })),
        isAnyKeralaDj
          ? getMat("glb_bus_djmass_spine_dim_v2", function () { return new THREE.MeshBasicMaterial({ color: 0x1e293b }); })
          : (isSheruTravels ? getMat("glb_bus_sheru_gold_ceil_v2", function () { return new THREE.MeshBasicMaterial({ color: 0xfde68a }); }) : cabinLedMat)
      );
      centerDomeLed.position.set(0, 2.872 + shCeilOff, isKeralaWhiteDj ? -0.25 : -0.30);

      // KERALA DJ INTERIOR DISCO ARRAYS (animated live to music beat on BOTH Kerala Mass DJ & Kerala White DJ!)
      var djZigZagMats = [];
      var djAisleEqMats = [];
      var djInteriorDiscoGrp = null;
      if (isAnyKeralaDj) {
        djInteriorDiscoGrp = new THREE.Group();
        djInteriorDiscoGrp.name = "KeralaMassDjCabinDisco";
        var djCeilPalette = isKeralaWhiteDj
          ? [0x00f0ff, 0x3b82f6, 0xff00aa, 0xfacc15, 0x22ff44, 0xa855f7]
          : [0x22ff44, 0x00f0ff, 0x3b82f6, 0xff00aa, 0xff3b30, 0xfacc15];

        // 1. Twin Sleek Recessed Warm-Gold / Cyan Overhead Cove Strips along roof edge
        var djGoldCoveMat = getMat(isKeralaWhiteDj ? "glb_bus_kwhite_cove_v1" : "glb_bus_dj_gold_cove_v2", function () {
          return new THREE.MeshBasicMaterial({ color: isKeralaWhiteDj ? 0x38bdf8 : 0xfbbf24 });
        });
        var djGoldCoveGeo = isKeralaWhiteDj
          ? getGeo("glb_bus_kw_cove_geo_v5", function () { return new THREE.BoxGeometry(0.032, 0.024, 9.70); })
          : getGeo("glb_bus_dj_gold_cove_geo_v3", function () { return new THREE.BoxGeometry(0.032, 0.024, 8.30); });
        [-0.87, 0.87].forEach(function (gx) {
          var gBar = new THREE.Mesh(djGoldCoveGeo, djGoldCoveMat);
          gBar.position.set(gx, 2.83 + shCeilOff, isKeralaWhiteDj ? -0.15 : -0.22);
          djInteriorDiscoGrp.add(gBar);
        });

        // 2. CONTINUOUS 3D ZIG-ZAG NEON RGB CEILING TUBES tucked neatly along BOTH sides of the dark ceiling spine!
        var zzSegCount = isKeralaWhiteDj ? 21 : 18;
        var zzStartZ = isKeralaWhiteDj ? -4.75 : -4.05;
        var zzStepZ = 0.45;
        for (var zi = 0; zi < zzSegCount; zi++) {
          var zMat = new THREE.MeshBasicMaterial({ color: djCeilPalette[zi % djCeilPalette.length] });
          djZigZagMats.push(zMat);
          var z0 = zzStartZ + zi * zzStepZ;
          var y0 = 2.82 + shCeilOff + (zi % 2 === 0 ? -0.028 : 0.028);
          var y1 = 2.82 + shCeilOff + (zi % 2 === 0 ? 0.028 : -0.028);
          var xOff0 = (zi % 2 === 0 ? -0.055 : 0.055);
          var xOff1 = (zi % 2 === 0 ? 0.055 : -0.055);
          var segKey = "glb_bus_dj_zztube_v4_" + (zi % 2);
          var segTubeGeo = getGeo(segKey, function () {
            var c = new THREE.LineCurve3(
              new THREE.Vector3(xOff0, y0 - (2.82 + shCeilOff), 0),
              new THREE.Vector3(xOff1, y1 - (2.82 + shCeilOff), zzStepZ)
            );
            return new THREE.TubeGeometry(c, 4, 0.014, 6, false);
          });
          [-0.44, 0.44].forEach(function (sideX) {
            var seg = new THREE.Mesh(segTubeGeo, zMat);
            seg.position.set(sideX, 2.82 + shCeilOff, z0);
            if (sideX > 0) seg.scale.x = -1;
            djInteriorDiscoGrp.add(seg);
          });
        }

        // 3. SLEEK THIN RECESSED DUAL AISLE FLOOR RGB RUNNER STRIPS (flanking the dark walnut hardwood planks — NO garish rainbow floor blocks!)
        var aisleEqGeo = getGeo("glb_bus_dj_aisle_eq_thin_v4", function () { return new THREE.BoxGeometry(0.018, 0.008, 0.44); });
        var aisleEqCount = isKeralaWhiteDj ? 19 : 16;
        var aisleStartZ = isKeralaWhiteDj ? -4.65 : -3.95;
        for (var ai = 0; ai < aisleEqCount; ai++) {
          var aMat = new THREE.MeshBasicMaterial({ color: djCeilPalette[ai % djCeilPalette.length] });
          djAisleEqMats.push(aMat);
          [-0.255, 0.255].forEach(function (rx) {
            var aBar = new THREE.Mesh(aisleEqGeo, aMat);
            aBar.position.set(rx, 1.204, aisleStartZ + ai * 0.50);
            djInteriorDiscoGrp.add(aBar);
          });
        }

        // 4. REAR BULKHEAD QUAD NEON SUBWOOFER SPEAKER RINGS + DJ EQUALIZER HEADER!
        var rearSubGeo = getGeo("glb_bus_dj_sub_ring_v3", function () { return new THREE.TorusGeometry(0.17, 0.022, 8, 22); });
        var rearSubConeGeo = getGeo("glb_bus_dj_sub_cone_v3", function () { return new THREE.CircleGeometry(0.155, 18); });
        [
          { x: -0.68, y: 1.78, ci: 0 },
          { x: -0.30, y: 1.78, ci: 3 },
          { x: 0.30, y: 1.78, ci: 6 },
          { x: 0.68, y: 1.78, ci: 9 }
        ].forEach(function (sp) {
          var sRing = new THREE.Mesh(rearSubGeo, djZigZagMats[sp.ci % djZigZagMats.length]);
          sRing.position.set(sp.x, sp.y, -4.40 + shRearZ);
          var sCone = new THREE.Mesh(rearSubConeGeo, glossBlackMat);
          sCone.position.set(sp.x, sp.y, -4.41 + shRearZ);
          djInteriorDiscoGrp.add(sRing, sCone);
        });
        var rearHeaderBar = new THREE.Mesh(
          getGeo("glb_bus_dj_rear_hdr_bar_v3", function () { return new THREE.BoxGeometry(1.52, 0.044, 0.032); }),
          djZigZagMats[2]
        );
        rearHeaderBar.position.set(0, 2.78 + shCeilOff, -4.36 + shRearZ);
        djInteriorDiscoGrp.add(rearHeaderBar);

        interior.add(djInteriorDiscoGrp);
      } else if (isSheruTravels) {
        // Luxury royal-blue ambient ceiling cove strips & recessed warm-gold ceiling light panels (glows dramatically through tall panoramic glass!)
        var sheruBlueCoveMat = getMat("glb_bus_sheru_blue_cove_v1", function () { return new THREE.MeshBasicMaterial({ color: 0x3b82f6 }); });
        var sheruGoldPanelMat = getMat("glb_bus_sheru_gold_panel_v1", function () { return new THREE.MeshBasicMaterial({ color: 0xfcd34d }); });
        var coveBarGeo = getGeo("glb_bus_sheru_cove_bar_v4", function () { return new THREE.BoxGeometry(0.08, 0.042, 8.40); });
        [-0.84, 0.84].forEach(function (cx) {
          var coveBar = new THREE.Mesh(coveBarGeo, sheruBlueCoveMat);
          coveBar.position.set(cx, 2.86 + shCeilOff, -0.22);
          interior.add(coveBar);
        });
        var goldRecessGeo = getGeo("glb_bus_sheru_gold_recess", function () { return new THREE.BoxGeometry(0.46, 0.024, 0.72); });
        [-3.45, -2.10, -0.75, 0.60, 1.95, 3.30].forEach(function (rz) {
          var gp = new THREE.Mesh(goldRecessGeo, sheruGoldPanelMat);
          gp.position.set(0, 2.865 + shCeilOff, rz);
          interior.add(gp);
        });
      } else if (isYellowLocal) {
        // Authentic TNSTC cool blue-white LED ceiling tubes + bright-yellow vertical floor-to-ceiling commuter grab poles!
        var ylTubeMat = getMat("glb_bus_yl_ceil_tube_v1", function () { return new THREE.MeshBasicMaterial({ color: 0xbae6fd }); });
        var ylTubeGeo = getGeo("glb_bus_yl_ceil_tube_geo", function () { return new THREE.BoxGeometry(0.06, 0.028, 7.60); });
        [-0.68, 0.68].forEach(function (cx) {
          var tube = new THREE.Mesh(ylTubeGeo, ylTubeMat);
          tube.position.set(cx, 2.865, -0.20);
          interior.add(tube);
        });
        var ylStanchionGeo = getGeo("glb_bus_yl_stanchion_v1", function () { return new THREE.CylinderGeometry(0.019, 0.019, 1.72, 8); });
        [-3.00, -1.70, -0.40, 0.90, 2.20].forEach(function (pz) {
          [-0.25, 0.25].forEach(function (px) {
            var pole = new THREE.Mesh(ylStanchionGeo, safetyYellowMat);
            pole.position.set(px, 2.04, pz);
            interior.add(pole);
          });
        });
      }
      // =========================================================================
      // OPERABLE 3D OVERHEAD SMART LED TV INSIDE THE BUS CABIN!
      // Mounted prominently at top-center of front windshield flanked by ornate
      // pleated golden-brown tasseled valance curtains + center rearview mirror
      // (matching real luxury tourist coach wide-cabin view!) + clickable 3D raycast!
      // =========================================================================
      var busTvInteractiveMeshes = [];
      if (isPlayerBus) {
        var tvScreenMat = (typeof global !== "undefined" && global.sheruBusTvSystem && global.sheruBusTvSystem.screenMat)
          ? global.sheruBusTvSystem.screenMat
          : getMat("glb_bus_tv_screen_shared_v1", function () {
              return new THREE.MeshBasicMaterial({ color: 0x0a0f18, side: THREE.DoubleSide });
            });
        var tvLedMat = (typeof global !== "undefined" && global.sheruBusTvSystem && global.sheruBusTvSystem.ledMat)
          ? global.sheruBusTvSystem.ledMat
          : getMat("glb_bus_tv_led_shared_v1", function () {
              return new THREE.MeshBasicMaterial({ color: 0x22c55e });
            });
        var tvBezelGeo = getGeo("glb_bus_tv_bezel_v2", function () { return new THREE.BoxGeometry(1.16, 0.62, 0.055); });
        var tvChinGeo = getGeo("glb_bus_tv_chin_v2", function () { return new THREE.BoxGeometry(1.16, 0.032, 0.060); });
        var tvScreenGeo = getGeo("glb_bus_tv_screen_v2", function () { return new THREE.PlaneGeometry(1.08, 0.54); });
        var tvRodGeo = getGeo("glb_bus_tv_rod_v2", function () { return new THREE.CylinderGeometry(0.014, 0.014, 0.24, 8); });
        var tvLedGeo = getGeo("glb_bus_tv_led_v2", function () { return new THREE.SphereGeometry(0.012, 8, 6); });

        function mountOverheadBusTv(zPos, scaleVal, tiltX, yOffset) {
          var tvGrp = new THREE.Group();
          tvGrp.name = "OperableBusSmartTv3D";
          var ceilY = 2.88 + shCeilOff;
          var tvY = ceilY - (yOffset != null ? yOffset : 0.36) * scaleVal;
          tvGrp.position.set(0, tvY, zPos);
          tvGrp.scale.setScalar(scaleVal);

          var bezel = new THREE.Mesh(tvBezelGeo, glossBlackMat);
          bezel.userData.cockpitAction = "tv";
          var chin = new THREE.Mesh(tvChinGeo, M.chrome);
          chin.position.set(0, -0.305, -0.004);
          // Screen faces -Z toward wide cabin view, driver, aisle & passengers!
          var scr = new THREE.Mesh(tvScreenGeo, tvScreenMat);
          scr.name = "BusSmartTvScreenMesh";
          scr.position.set(0, 0.01, -0.031);
          scr.rotation.y = Math.PI;
          scr.userData.cockpitAction = "tv";
          busTvInteractiveMeshes.push(scr, bezel);
          var led = new THREE.Mesh(tvLedGeo, tvLedMat);
          led.name = "BusSmartTvStatusLed";
          led.position.set(0.48, -0.305, -0.036);
          [-0.36, 0.36].forEach(function (rx) {
            var rod = new THREE.Mesh(tvRodGeo, M.chrome);
            rod.position.set(rx, 0.39, 0);
            tvGrp.add(rod);
          });
          tvGrp.rotation.x = tiltX != null ? tiltX : 0.14; // Tilted down cleanly like real overhead coach Smart TV!
          tvGrp.add(bezel, chin, scr, led);
          interior.add(tvGrp);
        }

        // Primary Front Windshield Overhead Widescreen Smart TV (centered above rearview mirror, directly in Wide Cabin frame!)
        var frontTvZ = 3.74 + shFrontZ;
        mountOverheadBusTv(frontTvZ, isSheruTravels ? 0.96 : 0.88, 0.15, 0.28);

        // Ornate Pleated Golden-Brown Tasseled Coach Windshield Valance Curtains flanking the overhead Smart TV!
        var valanceClothMat = getMat("glb_bus_valance_cloth_v1", function () {
          return new THREE.MeshStandardMaterial({ color: 0x7c532c, roughness: 0.86, metalness: 0.06, side: THREE.DoubleSide });
        });
        var valanceGoldMat = getMat("glb_bus_valance_gold_v1", function () {
          return new THREE.MeshStandardMaterial({ color: 0xd4a24c, roughness: 0.45, metalness: 0.35 });
        });
        var pleatGeo = getGeo("glb_bus_valance_pleat_v1", function () { return new THREE.CylinderGeometry(0.036, 0.044, 0.24, 6); });
        var tasselGeo = getGeo("glb_bus_valance_tassel_v1", function () { return new THREE.ConeGeometry(0.016, 0.052, 6); });
        [-1, 1].forEach(function (vSide) {
          var vGrp = new THREE.Group();
          vGrp.position.set(vSide * 0.78, 2.75 + shCeilOff, frontTvZ + 0.05);
          var vTrim = new THREE.Mesh(
            getGeo("glb_bus_valance_trim_v1", function () { return new THREE.BoxGeometry(0.56, 0.032, 0.042); }),
            valanceGoldMat
          );
          vTrim.position.set(0, 0.11, 0);
          vGrp.add(vTrim);
          for (var vp = -3; vp <= 3; vp++) {
            var pl = new THREE.Mesh(pleatGeo, valanceClothMat);
            pl.position.set(vp * 0.072, -0.02, 0);
            pl.scale.set(1, 1, 0.55);
            var ts = new THREE.Mesh(tasselGeo, valanceGoldMat);
            ts.position.set(vp * 0.072, -0.155, 0);
            vGrp.add(pl, ts);
          }
          interior.add(vGrp);
        });

        // Center Overhead Rearview Mirror right beneath the Smart TV bezel (exact match to coach cabin photo!)
        var mirBracket = new THREE.Mesh(
          getGeo("glb_bus_in_mir_brk_v1", function () { return new THREE.CylinderGeometry(0.010, 0.012, 0.13, 8); }),
          glossBlackMat
        );
        mirBracket.position.set(0, 2.33 + shCeilOff, frontTvZ + 0.05);
        var mirBody = new THREE.Mesh(
          getGeo("glb_bus_in_mir_body_v1", function () { return new THREE.BoxGeometry(0.24, 0.125, 0.028); }),
          glossBlackMat
        );
        mirBody.position.set(0, 2.25 + shCeilOff, frontTvZ + 0.05);
        mirBody.rotation.x = 0.10;
        var mirLens = new THREE.Mesh(
          getGeo("glb_bus_in_mir_lens_v1", function () { return new THREE.PlaneGeometry(0.215, 0.104); }),
          getMat("glb_bus_in_mir_glass_v1", function () {
            return new THREE.MeshStandardMaterial({ color: 0xbcd4e6, roughness: 0.08, metalness: 0.92 });
          })
        );
        mirLens.position.set(0, 0, -0.016);
        mirLens.rotation.y = Math.PI;
        mirBody.add(mirLens);
        interior.add(mirBracket, mirBody);

        // Secondary Mid-Cabin Flip-Down Overhead TV on luxury / Kerala DJ coaches
        if (isSheruTravels) {
          mountOverheadBusTv(-0.55, 0.84, 0.07, 0.42);
        }
      }

      // Emergency Roof Escape Hatch in center ceiling
      var roofHatch = new THREE.Mesh(
        getGeo("glb_bus_roof_hatch", function () { return new THREE.BoxGeometry(0.58, 0.04, 0.62); }),
        glossBlackMat
      );
      roofHatch.position.set(0, 2.89 + shCeilOff, 0.25);
      // Lower rear cabin bulkhead ONLY below the rear window sill (so the back glass is 100% clean!)
      var rearWall = new THREE.Mesh(
        isSheruTravels
          ? getGeo("glb_bus_rearwall_sheru_v4", function () { return new THREE.BoxGeometry(1.94, 0.94, 0.08); })
          : getGeo("glb_bus_rearwall_low_v3", function () { return new THREE.BoxGeometry(1.94, 0.74, 0.08); }),
        innerWallMat
      );
      rearWall.position.set(0, isSheruTravels ? 1.62 : 1.52, -4.46 + shRearZ);
      var rearSill = new THREE.Mesh(
        getGeo("glb_bus_rearsill_v1", function () { return new THREE.BoxGeometry(1.94, 0.05, 0.24); }),
        M.darkTrim
      );
      rearSill.position.set(0, isSheruTravels ? 2.10 : (isYellowLocal ? 2.02 : 1.88), -4.48 + shRearZ);
      // Dark glossy sun-control cooling glass (non-transparent smoked emerald-charcoal automotive sunfilm for Volvo/SETC!)
      var rearGlassMat = isYellowLocal
        ? getMat("glb_bus_rear_clear_glass_yl_v3", function () {
            // Authentic TNSTC Rear View lightly tinted clear automotive safety glass with subtle glossy reflection & dark frit edge — clearly shows illuminated cabin seats, blue-white LED ceiling tubes & yellow poles!
            var cgCanvas = document.createElement("canvas");
            cgCanvas.width = 512;
            cgCanvas.height = 256;
            var cgCtx = cgCanvas.getContext("2d");
            var grad = cgCtx.createLinearGradient(0, 0, 0, 256);
            grad.addColorStop(0, "rgba(18, 38, 56, 0.52)");
            grad.addColorStop(0.28, "rgba(148, 206, 238, 0.26)");
            grad.addColorStop(0.68, "rgba(28, 52, 74, 0.24)");
            grad.addColorStop(1, "rgba(15, 28, 42, 0.48)");
            cgCtx.fillStyle = grad;
            cgCtx.fillRect(0, 0, 512, 256);
            // Subtle glossy diagonal sky reflection sheen
            cgCtx.fillStyle = "rgba(224, 242, 254, 0.20)";
            cgCtx.beginPath();
            cgCtx.moveTo(78, 0); cgCtx.lineTo(170, 0); cgCtx.lineTo(86, 256); cgCtx.lineTo(-6, 256);
            cgCtx.closePath(); cgCtx.fill();
            cgCtx.fillStyle = "rgba(224, 242, 254, 0.11)";
            cgCtx.beginPath();
            cgCtx.moveTo(212, 0); cgCtx.lineTo(256, 0); cgCtx.lineTo(172, 256); cgCtx.lineTo(128, 256);
            cgCtx.closePath(); cgCtx.fill();
            // Crisp dark ceramic frit perimeter seal
            cgCtx.strokeStyle = "rgba(12, 16, 24, 0.92)";
            cgCtx.lineWidth = 18;
            cgCtx.strokeRect(9, 9, 494, 238);
            var cgTex = new THREE.CanvasTexture(cgCanvas);
            cgTex.encoding = THREE.sRGBEncoding;
            return new THREE.MeshPhysicalMaterial({
              map: cgTex,
              color: 0xdbeafe,
              roughness: 0.06,
              metalness: 0.18,
              clearcoat: 1.0,
              clearcoatRoughness: 0.03,
              envMapIntensity: 1.75,
              transparent: true,
              opacity: 0.42,
              depthWrite: false,
              side: THREE.DoubleSide
            });
          })
        : getMat("glb_bus_rear_cooling_glass_v1", function () {
            var cgCanvas = document.createElement("canvas");
            cgCanvas.width = 512;
            cgCanvas.height = 256;
            var cgCtx = cgCanvas.getContext("2d");
            var grad = cgCtx.createLinearGradient(0, 0, 0, 256);
            grad.addColorStop(0, "#050e12");
            grad.addColorStop(0.28, "#0e262d");
            grad.addColorStop(0.65, "#081a20");
            grad.addColorStop(1, "#040a0e");
            cgCtx.fillStyle = grad;
            cgCtx.fillRect(0, 0, 512, 256);
            // Subtle glossy diagonal sunfilm reflection bands
            cgCtx.fillStyle = "rgba(165, 232, 240, 0.14)";
            cgCtx.beginPath();
            cgCtx.moveTo(85, 0); cgCtx.lineTo(195, 0); cgCtx.lineTo(95, 256); cgCtx.lineTo(-15, 256);
            cgCtx.closePath(); cgCtx.fill();
            cgCtx.fillStyle = "rgba(186, 230, 253, 0.08)";
            cgCtx.beginPath();
            cgCtx.moveTo(235, 0); cgCtx.lineTo(282, 0); cgCtx.lineTo(182, 256); cgCtx.lineTo(135, 256);
            cgCtx.closePath(); cgCtx.fill();
            // Dark ceramic frit perimeter border
            cgCtx.strokeStyle = "#030712";
            cgCtx.lineWidth = 18;
            cgCtx.strokeRect(9, 9, 494, 238);
            var cgTex = new THREE.CanvasTexture(cgCanvas);
            cgTex.encoding = THREE.sRGBEncoding;
            return new THREE.MeshPhysicalMaterial({
              map: cgTex,
              color: 0xffffff,
              roughness: 0.05,
              metalness: 0.72,
              clearcoat: 1.0,
              clearcoatRoughness: 0.02,
              envMapIntensity: 2.35,
              transparent: false,
              side: THREE.DoubleSide
            });
          });
      var rearGlassPane = new THREE.Mesh(
        isYellowLocal
          ? getGeo("glb_bus_rear_glass_pane_yl_v3", function () {
              // Subdivided 24x12 curved automotive rear glass pane matching exact tnRearBowZ(x) & hollow charcoal frame — ZERO chord clipping!
              var g = new THREE.PlaneGeometry(1, 1, 24, 12);
              var pa = g.attributes.position;
              var uv = g.attributes.uv;
              for (var vi = 0; vi < pa.count; vi++) {
                var u = pa.getX(vi) + 0.5; // 0..1
                var v = pa.getY(vi) + 0.5; // 0..1
                var s = u * 2 - 1;         // -1..+1
                var s2 = s * s;
                // Gentle trapezoidal inward taper toward lower edge matching REAR VIEW
                var halfW = 0.772 + v * 0.022;
                var vx = s * halfW;
                var yBot = 2.132 + s2 * 0.024;
                var yTop = 2.788 + (1 - s2) * 0.018;
                var vy = yBot + (yTop - yBot) * v;
                var nx = Math.min(1, Math.abs(vx) / 1.09);
                var vz = -4.645 + nx * nx * 0.085 + Math.pow(nx, 4) * 0.070 - 0.012;
                if (vy > 2.78) {
                  var tt = Math.min(1, (vy - 2.78) / 0.20);
                  vz += tt * tt * 0.040;
                }
                pa.setXYZ(vi, vx, vy, vz);
                if (uv) uv.setXY(vi, u, v);
              }
              // Flip winding so outward normal faces -Z
              var idx = g.index;
              if (idx) {
                for (var ti = 0; ti < idx.count; ti += 3) {
                  var b = idx.getX(ti + 1);
                  idx.setX(ti + 1, idx.getX(ti + 2));
                  idx.setX(ti + 2, b);
                }
              }
              g.computeVertexNormals();
              return g;
            })
          : (isSheruTravels
            ? getGeo("glb_bus_rear_glass_pane_sheru_v4", function () { return new THREE.PlaneGeometry(1.90, 1.22); })
            : getGeo("glb_bus_rear_glass_pane_v1", function () { return new THREE.PlaneGeometry(1.86, 0.96); })),
        rearGlassMat
      );
      rearGlassPane.position.set(0, isYellowLocal ? 0 : (isKeralaWhiteDj ? 3.04 : (isSheruTravels ? 2.71 : 2.36)), isYellowLocal ? 0 : (-4.612 + shRearZ));
      if (isYellowLocal) rearGlassPane.renderOrder = 4;
      if (isAriesTourist) rearGlassPane.userData.preserveCoachGlass = true;
      var rearFrameTop = new THREE.Mesh(
        getGeo("glb_bus_rframe_h", function () { return new THREE.BoxGeometry(1.92, 0.055, 0.04); }),
        glossBlackMat
      );
      rearFrameTop.position.set(0, isKeralaWhiteDj ? 3.66 : (isSheruTravels ? 3.31 : 2.84), -4.62 + shRearZ);
      var rearFrameBot = new THREE.Mesh(
        getGeo("glb_bus_rframe_h", function () { return new THREE.BoxGeometry(1.92, 0.055, 0.04); }),
        glossBlackMat
      );
      rearFrameBot.position.set(0, isKeralaWhiteDj ? 2.42 : (isSheruTravels ? 2.11 : 1.88), -4.62 + shRearZ);
      var rearFrameSideGeo = isSheruTravels
        ? getGeo("glb_bus_rframe_v_sheru_v4", function () { return new THREE.BoxGeometry(0.055, 1.26, 0.04); })
        : getGeo("glb_bus_rframe_v", function () { return new THREE.BoxGeometry(0.055, 1.00, 0.04); });
      var rearFrameL = new THREE.Mesh(rearFrameSideGeo, glossBlackMat);
      rearFrameL.position.set(-0.93, isKeralaWhiteDj ? 3.04 : (isSheruTravels ? 2.71 : 2.36), -4.62 + shRearZ);
      var rearFrameR = new THREE.Mesh(rearFrameSideGeo, glossBlackMat);
      rearFrameR.position.set(0.93, isKeralaWhiteDj ? 3.04 : (isSheruTravels ? 2.71 : 2.36), -4.62 + shRearZ);
      if (isYellowLocal) {
        rearFrameTop.visible = false;
        rearFrameBot.visible = false;
        rearFrameL.visible = false;
        rearFrameR.visible = false;
      }
      // Backlit green EXIT sign mounted cleanly above the rear window
      var rearExitSign = new THREE.Mesh(
        getGeo("glb_bus_rear_exit", function () { return new THREE.BoxGeometry(0.42, 0.09, 0.03); }),
        greenExitMat
      );
      rearExitSign.position.set(0, 2.86 + shCeilOff, -4.44 + shRearZ);
      // Mid-cabin small TV (only on older Volvo/SETC buses; luxury Sheru/Kerala coaches use the huge operable Front Overhead Smart LED TV!)
      var tvHousing = new THREE.Mesh(
        getGeo("glb_bus_tv_box_v2", function () { return new THREE.BoxGeometry(0.68, 0.25, 0.045); }),
        glossBlackMat
      );
      tvHousing.position.set(0, 2.74 + shCeilOff, 2.94 + shFrontZ * 0.7);
      tvHousing.rotation.x = 0.14;
      tvHousing.visible = !isYellowLocal && !isSheruTravels;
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
      frontClockBar.position.set(0, 2.83 + shCeilOff, 3.86 + shFrontZ);
      // Driver tinted overhead fold-down sun visor at top edge of huge panoramic glass
      var sunVisor = new THREE.Mesh(
        getGeo("glb_bus_sunvisor", function () { return new THREE.BoxGeometry(0.76, 0.14, 0.02); }),
        getMat("glb_bus_sunvisor_mat", function () { return new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, transparent: true, opacity: 0.72 }); })
      );
      sunVisor.position.set(-0.46, 2.74 + shCeilOff, 3.92 + shFrontZ);
      sunVisor.rotation.x = 0.12;
      interior.add(floor, frontDeck, ceiling, ceilingDuct, centerDomeLed, roofHatch, rearWall, rearSill, rearGlassPane, rearFrameTop, rearFrameBot, rearFrameL, rearFrameR, rearExitSign, tvHousing, frontClockBar, sunVisor);

      // Standing passenger grab rails + hanging grip straps ONLY on commuter/local buses (luxury tourist coaches have clean overhead luggage racks!)
      if (!isSheruTravels) {
        var grabRailGeo = getGeo("glb_bus_aisle_rail", function () { return new THREE.CylinderGeometry(0.015, 0.015, 6.45, 7); });
        var strapGeo = getGeo("glb_bus_hand_strap", function () { return new THREE.BoxGeometry(0.022, 0.16, 0.018); });
        var strapRingGeo = getGeo("glb_bus_strap_ring", function () { return new THREE.TorusGeometry(0.036, 0.008, 6, 10); });
        for (var grSide = -1; grSide <= 1; grSide += 2) {
          var gRail = new THREE.Mesh(grabRailGeo, isYellowLocal ? safetyYellowMat : M.chrome);
          gRail.rotation.x = Math.PI / 2;
          gRail.position.set(grSide * 0.34, 2.58 + shCeilOff * 0.85, -0.25);
          interior.add(gRail);
          if (isLocalGovBus) {
            for (var stZ = 2.2; stZ >= -3.0; stZ -= 1.05) {
              var stBand = new THREE.Mesh(strapGeo, M.darkTrim);
              stBand.position.set(grSide * 0.34, 2.49 + shCeilOff * 0.85, stZ);
              var stRing = new THREE.Mesh(strapRingGeo, safetyYellowMat);
              stRing.position.set(grSide * 0.34, 2.38 + shCeilOff * 0.85, stZ);
              interior.add(stBand, stRing);
            }
          }
        }
      }

      // Side inner liners, sculpted matte-dark overhead parcel racks, brushed chrome grab rails, curtains, window pillars & safety dashes
      var lowerSideGeo = isKeralaWhiteDj
        ? getGeo("glb_bus_innerside_kwhite_v5", function () { return new THREE.BoxGeometry(0.05, 0.44, 9.95); })
        : (isSheruTravels
          ? getGeo("glb_bus_innerside_sheru_v4", function () { return new THREE.BoxGeometry(0.05, 0.62, 8.55); })
          : getGeo("glb_bus_innerside_v3", function () { return new THREE.BoxGeometry(0.05, 0.56, 7.05); }));
      var rackGeo = isKeralaWhiteDj
        ? getGeo("glb_bus_rack_kwhite_v5", function () { return new THREE.BoxGeometry(0.42, 0.065, 9.85); })
        : (isSheruTravels
          ? getGeo("glb_bus_rack_sheru_v5", function () { return new THREE.BoxGeometry(0.42, 0.065, 8.45); })
          : getGeo("glb_bus_rack_v2", function () { return new THREE.BoxGeometry(0.42, 0.07, 7.0); }));
      var rackLipGeo = isKeralaWhiteDj
        ? getGeo("glb_bus_rack_lip_kwhite_v5", function () { return new THREE.CylinderGeometry(0.016, 0.016, 9.80, 8); })
        : (isSheruTravels
          ? getGeo("glb_bus_rack_lip_sheru_v5", function () { return new THREE.CylinderGeometry(0.016, 0.016, 8.40, 8); })
          : getGeo("glb_bus_rack_lip", function () { return new THREE.BoxGeometry(0.025, 0.075, 6.95); }));
      var ledStripGeo = isKeralaWhiteDj
        ? getGeo("glb_bus_ledstrip_kwhite_v5", function () { return new THREE.BoxGeometry(0.022, 0.016, 9.65); })
        : (isSheruTravels
          ? getGeo("glb_bus_ledstrip_sheru_v5", function () { return new THREE.BoxGeometry(0.022, 0.016, 8.25); })
          : getGeo("glb_bus_ledstrip_v2", function () { return new THREE.BoxGeometry(0.05, 0.03, 6.8); }));
      var outerMullionGeo = getGeo("glb_bus_outer_mullion", function () { return new THREE.BoxGeometry(0.024, 1.16, 0.055); });
      var curtainGeo = isKeralaWhiteDj
        ? getGeo("glb_bus_curtain_kwhite_v5", function () { return new THREE.BoxGeometry(0.032, 1.88, 0.20); })
        : (isSheruTravels
          ? getGeo("glb_bus_curtain_sheru_v5", function () { return new THREE.BoxGeometry(0.032, 1.38, 0.20); })
          : getGeo("glb_bus_curtain_geo", function () { return new THREE.BoxGeometry(0.038, 0.98, 0.16); }));
      var curtainTieGeo = getGeo("glb_bus_curtain_tie", function () { return new THREE.BoxGeometry(0.040, 0.034, 0.21); });
      var safetyDashGeo = getGeo("glb_bus_sdash_geo", function () { return new THREE.BoxGeometry(0.014, 0.042, 0.18); });
      var beltChromeGeo = getGeo("glb_bus_belt_chrome", function () { return new THREE.BoxGeometry(0.018, 0.026, 7.12); });
      var sideMarkerGeo = getGeo("glb_bus_side_mk", function () { return new THREE.BoxGeometry(0.022, 0.036, 0.12); });
      var bagGeo = getGeo("glb_bus_lug_bag", function () { return new THREE.BoxGeometry(0.28, 0.17, 0.44); });
      var pillarZs = isKeralaWhiteDj
        ? [-4.55, -3.20, -1.85, -0.50, 0.85, 2.20, 3.55, 4.90]
        : (isSheruTravels
          ? [-4.34, -3.28, -2.22, -1.16, -0.10, 0.96, 2.02, 3.08, 4.12]
          : [-3.65, -2.52, -1.38, -0.24, 0.90, 2.04, 3.16]);
      var curtainTieMat = getMat("glb_bus_curtain_tie_gold_v5", function () {
        return new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.52, metalness: 0.28 });
      });
      for (var sideW = -1; sideW <= 1; sideW += 2) {
        var lw = new THREE.Mesh(lowerSideGeo, innerWallMat);
        lw.position.set(sideW * 0.96, isKeralaWhiteDj ? 1.38 : (isSheruTravels ? 1.48 : 1.44), isKeralaWhiteDj ? -0.35 : -0.40);
        var rack = new THREE.Mesh(rackGeo, rackMat);
        rack.position.set(sideW * 0.74, 2.66 + shCeilOff, isKeralaWhiteDj ? -0.15 : -0.20);
        var rackLip = new THREE.Mesh(rackLipGeo, M.chrome);
        if (isSheruTravels) {
          rackLip.rotation.x = Math.PI / 2;
          rackLip.position.set(sideW * 0.52, 2.665 + shCeilOff, isKeralaWhiteDj ? -0.15 : -0.20);
        } else {
          rackLip.position.set(sideW * 0.535, 2.695 + shCeilOff, -0.20);
        }
        var strip = new THREE.Mesh(ledStripGeo, cabinLedMat);
        strip.position.set(sideW * 0.535, 2.632 + shCeilOff, isKeralaWhiteDj ? -0.15 : -0.20);
        interior.add(lw, rack, rackLip, strip);
        if (!isSheruTravels && !isYellowLocal) {
          var belt = new THREE.Mesh(beltChromeGeo, M.chrome);
          belt.position.set(sideW * 1.084, 1.66, -0.40);
          interior.add(belt);
        }
        if (!isVolvoTn && !isYellowLocal) {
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

        // Realistic passenger backpacks & duffle bags resting neatly in the overhead parcel racks (skipped on open local commuter bus!)
        if (!isYellowLocal) {
          (isSheruTravels ? [-3.4, -1.5, 0.6, 2.4] : [-2.8, -0.9, 1.25, 2.35]).forEach(function (bz, bIdx) {
            if ((bIdx + (sideW > 0 ? 1 : 0)) % 2 === 0) {
              var bag = new THREE.Mesh(bagGeo, bagMats[(bIdx + (sideW > 0 ? 2 : 0)) % bagMats.length]);
              bag.position.set(sideW * 0.75, 2.775 + shCeilOff, bz);
              bag.rotation.y = (bIdx % 2 === 0 ? 0.08 : -0.06);
              interior.add(bag);
            }
          });
        }

        // Bonded black exterior window pillars + pleated velvet interior curtains + safety dashes
        for (var pi = 0; pi < pillarZs.length; pi++) {
          var pz = pillarZs[pi];
          if (!isSheruTravels && !isYellowLocal) {
            var om = new THREE.Mesh(outerMullionGeo, glossBlackMat);
            om.position.set(sideW * 1.072, 2.26, pz);
            interior.add(om);
          }
          if (!isYellowLocal && pi > 0 && pi < pillarZs.length - 1) {
            var cur = new THREE.Mesh(curtainGeo, curtainMat);
            cur.position.set(sideW * 0.985, isSheruTravels ? 2.66 : 2.20, pz);
            var tie = new THREE.Mesh(curtainTieGeo, curtainTieMat);
            tie.position.set(sideW * 0.980, isSheruTravels ? 2.40 : 2.02, pz);
            interior.add(cur, tie);
          }
          if (!isSheruTravels && !isYellowLocal && pi < pillarZs.length - 1) {
            var midZ = (pz + pillarZs[pi + 1]) * 0.5;
            var sDash = new THREE.Mesh(safetyDashGeo, safetyDashMat);
            sDash.position.set(sideW * 1.066, 2.74, midZ);
            interior.add(sDash);
          }
        }
        // Glowing amber LED highway side marker lights along lower skirt (bespoke shells place their own!)
        if (!isSheruTravels && !isYellowLocal) {
          [-3.45, -1.15, 0.95, 2.98].forEach(function (smz) {
            var sm = new THREE.Mesh(sideMarkerGeo, M.amberLight);
            sm.position.set(sideW * 1.088, 0.54, smz);
            interior.add(sm);
          });
        }
      }

      // =========================================================================
      // REAL SCULPTED CONTOURED 3D LUXURY RECLINING COACH SEATS (ZERO FLAT BOXES!)
      // Ergonomic S-curve ExtrudeGeometry backrest, rounded waterfall thigh-roll
      // cushion, curved side-support bolsters, winged headrest + linen antimacassar,
      // molded dark rear ABS shell w/ folding meal tray & magazine pocket, curved
      // padded armrests & twin angled steel pedestals!
      // =========================================================================
      var seatBolsterRedMat = isKeralaWhiteDj
        ? getMat("glb_bus_kwhite_bolster_v5", function () {
            return new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.54, metalness: 0.08 });
          })
        : (isDjMassCoach
          ? getMat("glb_bus_djmass_bolster_v5", function () {
              return new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.56, metalness: 0.08 });
            })
          : (isSheruTravels
            ? getMat("glb_bus_sheru_cognac_bolster_v5", function () {
                return new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.50, metalness: 0.08 });
              })
            : (isYellowLocal
              ? getMat("glb_bus_tnstc_yl_blue_bolster_v1", function () {
                  return new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.52, metalness: 0.06 });
                })
              : getMat("glb_bus_exec_bolster_v5", function () {
                  return new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.52, metalness: 0.08 });
                }))));
      var floorBlueLedMat = getMat("glb_bus_aisle_blue_led", function () {
        return new THREE.MeshBasicMaterial({ color: isKeralaWhiteDj ? 0x38bdf8 : (isDjMassCoach ? 0xf59e0b : 0x38bdf8) });
      });

      // 1. Sculpted Waterfall Seat Cushion (rounded front thigh support roll + gentle ergonomic scoop)
      var realCushGeo = getGeo("glb_bus_real_cush_v5", function () {
        var s = new THREE.Shape();
        s.moveTo(-0.21, 0.0);
        s.lineTo(0.15, 0.0);
        s.quadraticCurveTo(0.24, 0.005, 0.245, 0.055);
        s.quadraticCurveTo(0.24, 0.115, 0.15, 0.118);
        s.quadraticCurveTo(0.02, 0.105, -0.18, 0.095);
        s.quadraticCurveTo(-0.22, 0.08, -0.21, 0.0);
        var g = new THREE.ExtrudeGeometry(s, { depth: 0.30, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.016, bevelSegments: 3 });
        g.translate(0, 0, -0.15);
        g.rotateY(-Math.PI / 2); // Extrusion along X (-0.15..+0.15), profile depth along +Z (front thigh roll at +Z!)
        g.computeVertexNormals();
        return g;
      });
      // 2. Ergonomic S-Curve Contoured Reclining Backrest (lumbar curve + recessed upper shoulder cushion!)
      var realBackGeo = getGeo("glb_bus_real_back_v5", function () {
        var s = new THREE.Shape();
        s.moveTo(-0.04, 0.0);
        s.lineTo(0.045, 0.0);
        s.bezierCurveTo(0.078, 0.14, 0.068, 0.26, 0.042, 0.40);
        s.quadraticCurveTo(0.036, 0.50, 0.052, 0.56);
        s.quadraticCurveTo(0.01, 0.59, -0.045, 0.56);
        s.bezierCurveTo(-0.052, 0.38, -0.054, 0.18, -0.04, 0.0);
        var g = new THREE.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 3 });
        g.translate(0, 0, -0.13);
        g.rotateY(-Math.PI / 2);
        g.computeVertexNormals();
        return g;
      });
      // 3. Rounded Contoured Side-Support Bolster Wings (hugging torso cleanly!)
      var realBolsterGeo = getGeo("glb_bus_real_bolster_v5", function () {
        var g = new THREE.CylinderGeometry(0.038, 0.044, 0.50, 10);
        g.scale(0.85, 1.0, 1.35);
        return g;
      });
      // 4. Sculpted Winged Coach Headrest Cushion + Linen Antimacassar Drape
      var realHeadGeo = getGeo("glb_bus_real_head_v5", function () {
        var s = new THREE.Shape();
        s.moveTo(-0.125, -0.072);
        s.quadraticCurveTo(0, -0.082, 0.125, -0.072);
        s.quadraticCurveTo(0.145, 0, 0.122, 0.078);
        s.quadraticCurveTo(0, 0.095, -0.122, 0.078);
        s.quadraticCurveTo(-0.145, 0, -0.125, -0.072);
        var g = new THREE.ExtrudeGeometry(s, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.014, bevelSegments: 3 });
        g.translate(0, 0, -0.0375);
        g.computeVertexNormals();
        return g;
      });
      var realTowelGeo = getGeo("glb_bus_real_towel_v5", function () {
        var g = new THREE.PlaneGeometry(0.24, 0.16);
        return g;
      });
      // 5. Molded Rear ABS Seat-Back Shell (with tray & magazine pocket texture facing backwards along -Z!)
      var realBackShellGeo = getGeo("glb_bus_real_bshell_v5", function () { return new THREE.PlaneGeometry(0.31, 0.52); });
      // 6. Curved Tubular Chrome Passenger Top Grab Handle
      var realGrabGeo = getGeo("glb_bus_real_grab_v5", function () {
        var c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.12, 0, 0),
          new THREE.Vector3(-0.10, 0.045, -0.025),
          new THREE.Vector3(0.10, 0.045, -0.025),
          new THREE.Vector3(0.12, 0, 0)
        ]);
        return new THREE.TubeGeometry(c, 12, 0.011, 6, false);
      });
      // 7. Curved Padded Fold-Down Armrest + Twin Steel Pedestal Legs
      var realArmGeo = getGeo("glb_bus_real_arm_v5", function () {
        var s = new THREE.Shape();
        s.moveTo(-0.16, 0);
        s.lineTo(0.14, 0);
        s.quadraticCurveTo(0.18, 0.005, 0.18, 0.034);
        s.quadraticCurveTo(0.16, 0.052, 0.08, 0.052);
        s.lineTo(-0.15, 0.048);
        s.closePath();
        var g = new THREE.ExtrudeGeometry(s, { depth: 0.038, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
        g.translate(0, 0, -0.019);
        g.rotateY(-Math.PI / 2);
        return g;
      });
      var realLegGeo = getGeo("glb_bus_real_leg_v5", function () { return new THREE.CylinderGeometry(0.018, 0.020, 0.24, 7); });
      var realFootBarGeo = getGeo("glb_bus_real_footbar_v5", function () { return new THREE.CylinderGeometry(0.011, 0.011, 0.28, 6); });
      var acPodGeo = getGeo("glb_bus_ac_pod_v5", function () { return new THREE.BoxGeometry(0.22, 0.026, 0.16); });
      var acPodMat = getMat("glb_bus_ac_pod_dark_v5", function () {
        return new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 });
      });
      var readLightGeo = getGeo("glb_bus_read_led", function () { return new THREE.CylinderGeometry(0.014, 0.014, 0.012, 7); });

      // Sleek under-seat aisle guide strips along both sides of center walkway (skipped on Kerala DJ since it has animated dual RGB runners!)
      if (!isAnyKeralaDj) {
        var aisleLedGeo = isSheruTravels
          ? getGeo("glb_bus_aisle_ledstrip_sheru_v4", function () { return new THREE.BoxGeometry(0.018, 0.012, 7.8); })
          : getGeo("glb_bus_aisle_ledstrip", function () { return new THREE.BoxGeometry(0.018, 0.012, 6.4); });
        for (var alS = -1; alS <= 1; alS += 2) {
          var alStrip = new THREE.Mesh(aisleLedGeo, floorBlueLedMat);
          alStrip.position.set(alS * 0.255, 1.206, -0.35);
          interior.add(alStrip);
        }
      }

      // Start Row 0 cleanly BEHIND the front cockpit & Wide Cabin camera (stretched 10-row layout on Kerala White DJ!)
      var seatRowCount = isKeralaWhiteDj ? 10 : (isSheruTravels ? 9 : 7);
      var seatStartZ = isKeralaWhiteDj ? 3.36 : (isSheruTravels ? 2.58 : 2.18);
      var seatStepZ = isSheruTravels ? 0.84 : 0.82;
      for (var row = 0; row < seatRowCount; row++) {
        var sz = seatStartZ - row * seatStepZ;
        for (var side = -1; side <= 1; side += 2) {
          // On TNSTC Yellow Local bus, keep Curb-side (+X) Front & Rear Doorways 100% open!
          if (isYellowLocal && side === 1 && (row === 0 || row === 6)) continue;
          // Dark matte overhead personal AC diffuser & recessed warm reading spotlight (coaches only!)
          if (!isYellowLocal) {
            var acPod = new THREE.Mesh(acPodGeo, acPodMat);
            acPod.position.set(side * 0.68, 2.62 + shCeilOff, sz - 0.10);
            var readLed = new THREE.Mesh(readLightGeo, warmReadingLedMat);
            readLed.position.set(side * 0.62, 2.605 + shCeilOff, sz - 0.08);
            interior.add(acPod, readLed);
          }

          // Twin realistic sculpted reclining coach seats per side (window seat + aisle seat)
          for (var pair = 0; pair < 2; pair++) {
            var sx = side * (pair === 0 ? 0.77 : 0.43);
            var seatGrp = new THREE.Group();
            seatGrp.position.set(sx, 1.20, sz);

            // Twin angled tubular steel seat legs + rear passenger footrest bar
            var legL = new THREE.Mesh(realLegGeo, M.darkTrim);
            legL.position.set(-0.095, 0.11, -0.04);
            var legR = new THREE.Mesh(realLegGeo, M.darkTrim);
            legR.position.set(0.095, 0.11, -0.04);
            var footBar = new THREE.Mesh(realFootBarGeo, M.chrome);
            footBar.rotation.z = Math.PI / 2;
            footBar.position.set(0, 0.06, -0.17);

            // Sculpted waterfall thigh-roll cushion
            var cushion = new THREE.Mesh(realCushGeo, quiltedLeatherMat);
            cushion.position.set(0, 0.21, 0.02);

            // Ergonomic reclined S-curve backrest assembly
            var backGrp = new THREE.Group();
            backGrp.position.set(0, 0.26, -0.175);
            backGrp.rotation.x = isYellowLocal ? -0.10 : -0.20;

            var backCore = new THREE.Mesh(realBackGeo, quiltedLeatherMat);
            var wingL = new THREE.Mesh(realBolsterGeo, seatBolsterRedMat);
            wingL.position.set(-0.142, 0.27, 0.024);
            var wingR = new THREE.Mesh(realBolsterGeo, seatBolsterRedMat);
            wingR.position.set(0.142, 0.27, 0.024);

            // Winged contoured headrest + woven linen antimacassar towel on front & back
            var hrCush = new THREE.Mesh(realHeadGeo, seatBolsterRedMat);
            hrCush.position.set(0, 0.61, 0.010);
            var hrTowelFront = new THREE.Mesh(realTowelGeo, headrestEmbroiderMat);
            hrTowelFront.position.set(0, 0.60, 0.066);
            var hrTowelBack = new THREE.Mesh(realTowelGeo, headrestEmbroiderMat);
            hrTowelBack.position.set(0, 0.60, -0.056);
            hrTowelBack.rotation.y = Math.PI;

            var grabBar = new THREE.Mesh(realGrabGeo, isYellowLocal ? safetyYellowMat : M.chrome);
            grabBar.position.set(0, 0.68, -0.015);
            backGrp.add(backCore, wingL, wingR, hrCush, hrTowelFront, hrTowelBack, grabBar);

            // Molded dark rear ABS shell with folding meal tray & magazine mesh pocket (visible when looking down the aisle!)
            if (!isYellowLocal) {
              var backShell = new THREE.Mesh(realBackShellGeo, seatBackShellMat);
              backShell.position.set(0, 0.285, -0.064);
              backShell.rotation.y = Math.PI;
              backGrp.add(backShell);
            }

            // Curved padded fold-down aisle armrest (plus center divider armrest between pair!)
            if (pair === 1 && !isYellowLocal) {
              var armRest = new THREE.Mesh(realArmGeo, seatBolsterRedMat);
              armRest.position.set(-side * 0.172, 0.36, -0.01);
              seatGrp.add(armRest);
            }
            seatGrp.add(legL, legR, footBar, cushion, backGrp);
            interior.add(seatGrp);
          }
        }
      }

      // =========================================================================
      // REAL 3D HUMAN PASSENGERS (RIGGED GLB HUMANS ON PLAYER BUS — ZERO BOX DOLLS!)
      // =========================================================================
      var realPassengerGroup = new THREE.Group();
      realPassengerGroup.name = "SheruRealBusPassengers";
      (isKeralaWhiteDj ? root : interior).add(realPassengerGroup);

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
        var eqPax = getEngineQuality();
        var paxLimit = (eqPax && typeof eqPax.busPassengerCap === "number")
          ? Math.max(1, Math.min(realPaxSlots.length, eqPax.busPassengerCap))
          : realPaxSlots.length;
        for (var pxi = 0; pxi < paxLimit; pxi++) {
          var slot = realPaxSlots[pxi];
          var pSz = seatStartZ - slot.row * seatStepZ;
          var pSx = slot.side * (slot.pair === 0 ? 0.76 : 0.42) * kwWidthScale;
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
            coPilotHandle.root.position.set(0.58 * kwWidthScale, 0.70, 3.16 + shFrontZ);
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

      var cockpitGrp = new THREE.Group();
      cockpitGrp.name = "BusCockpitBay";
      cockpitGrp.position.set(0, 0, shFrontZ);
      interior.add(cockpitGrp);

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
      cockpitGrp.add(dashUpperPad, dashKneeBolster);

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
        cockpitGrp.add(ventGrp);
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
      var wingHazardMat = isPlayerBus
        ? new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.45, roughness: 0.35 })
        : redSafetyMat;
      var wingHazardBtn = new THREE.Mesh(
        getGeo("glb_bus_wing_haz", function () { return new THREE.BoxGeometry(0.056, 0.028, 0.056); }),
        wingHazardMat
      );
      wingHazardBtn.position.set(-0.86, 1.624, 3.74);
      wingHazardBtn.userData.cockpitAction = "hazard";
      var wingRotaryKnob = new THREE.Mesh(
        getGeo("glb_bus_wing_rot", function () { return new THREE.CylinderGeometry(0.024, 0.028, 0.030, 12); }),
        M.chrome
      );
      wingRotaryKnob.position.set(-0.86, 1.624, 3.64);
      wingRotaryKnob.userData.cockpitAction = "headlights";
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
        cockpitGrp.add(aDial, aBez);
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
      cockpitGrp.add(pilotSideWing, pilotWingTop, wingHazardBtn, wingRotaryKnob, mirrorJoy, driverFloorMat, pedalDead, pedalClutch);

      // Authentic Front-Engine Bonnet (Doghouse) ONLY on front-engine commuter buses (modern luxury/Kerala coaches are rear-engine with a wide open front walkthrough!)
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
      if (isSheruTravels) {
        engineBonnet.visible = false;
        bonnetTopTrim.visible = false;
        ticketTray.visible = false;
        clipBoard.visible = false;
      } else {
        cockpitGrp.add(clipBoard);
      }

      // Sculpted Anti-Glare Instrument Binnacle Hood positioned cleanly above/behind the steering wheel hub!
      var binnacleHood = new THREE.Mesh(
        getGeo("glb_bus_binnacle_v3", function () { return new THREE.BoxGeometry(0.68, 0.22, 0.30); }),
        steerLeatherMat
      );
      binnacleHood.position.set(-0.46, 1.71, 3.82);
      var binnacleVisor = new THREE.Mesh(
        getGeo("glb_bus_bin_visor", function () { return new THREE.BoxGeometry(0.70, 0.032, 0.34); }),
        softDashMat
      );
      binnacleVisor.position.set(-0.46, 1.83, 3.80);
      binnacleVisor.rotation.x = 0.08;
      var binnacleFrame = new THREE.Mesh(
        getGeo("glb_bus_bin_frame", function () { return new THREE.BoxGeometry(0.64, 0.20, 0.018); }),
        satinAlloyMat
      );
      binnacleFrame.position.set(-0.46, 1.72, 3.675);
      binnacleFrame.rotation.x = -0.24;
      cockpitGrp.add(binnacleVisor, binnacleFrame);

      // LIVE Dynamic Functional Instrument Cluster Canvas (Real moving Speedo & RPM needles, Gear, Turn Signals, P-Brake, Beam & Switch Lamps!)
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
        liveClusterTex.userData = { __sheruDisposable: true };
        gaugeClusterMat = new THREE.MeshBasicMaterial({ map: liveClusterTex });
      } else {
        gaugeClusterMat = getMat("glb_bus_gauges_mat", function () { return new THREE.MeshBasicMaterial({ map: makeDashGaugeTex() }); });
      }
      var gaugeCluster = new THREE.Mesh(
        getGeo("glb_bus_gauges_geo_v3", function () { return new THREE.PlaneGeometry(0.60, 0.18); }),
        gaugeClusterMat
      );
      gaugeCluster.position.set(-0.46, 1.72, 3.662);
      gaugeCluster.rotation.set(-0.24, Math.PI, 0);

      // Angled Center LIVE GPS Navigation & Cabin Status Touchscreen Monitor + Brushed Climate Control Panel!
      var liveGpsCanvas = null;
      var liveGpsCtx = null;
      var liveGpsTex = null;
      var gpsScreenMat = null;
      if (isPlayerBus && typeof document !== "undefined") {
        liveGpsCanvas = document.createElement("canvas");
        liveGpsCanvas.width = 384;
        liveGpsCanvas.height = 224;
        liveGpsCtx = liveGpsCanvas.getContext("2d");
        liveGpsTex = new THREE.CanvasTexture(liveGpsCanvas);
        liveGpsTex.encoding = THREE.sRGBEncoding;
        liveGpsTex.userData = { __sheruDisposable: true };
        gpsScreenMat = new THREE.MeshBasicMaterial({ map: liveGpsTex });
      } else {
        gpsScreenMat = getMat("glb_bus_gps_mat", function () { return new THREE.MeshBasicMaterial({ map: makeCockpitGpsTex() }); });
      }
      var gpsFrame = new THREE.Mesh(
        getGeo("glb_bus_gps_f_v2", function () { return new THREE.BoxGeometry(0.34, 0.21, 0.034); }),
        glossBlackMat
      );
      gpsFrame.position.set(-0.02, 1.78, 3.79);
      gpsFrame.rotation.set(-0.16, Math.PI + 0.28, 0);
      var gpsScreen = new THREE.Mesh(
        getGeo("glb_bus_gps_s", function () { return new THREE.PlaneGeometry(0.295, 0.172); }),
        gpsScreenMat
      );
      gpsScreen.position.set(0, 0, 0.019);
      gpsFrame.add(gpsScreen);

      // Rotary Climate Control & USB Fascia directly below GPS Monitor
      var hvacFascia = new THREE.Mesh(
        getGeo("glb_bus_hvac_panel", function () { return new THREE.BoxGeometry(0.34, 0.09, 0.03); }),
        satinAlloyMat
      );
      hvacFascia.position.set(-0.02, 1.64, 3.75);
      hvacFascia.rotation.set(-0.24, Math.PI + 0.28, 0);
      var dialGeo = getGeo("glb_bus_hvac_dial", function () { return new THREE.CylinderGeometry(0.024, 0.026, 0.022, 14); });
      var dialRingGeo = getGeo("glb_bus_hvac_ring", function () { return new THREE.TorusGeometry(0.026, 0.004, 6, 14); });
      [-0.10, 0, 0.10].forEach(function (dx) {
        var hDial = new THREE.Mesh(dialGeo, glossBlackMat);
        hDial.rotation.x = Math.PI / 2;
        hDial.position.set(dx, 0, 0.020);
        hDial.userData.cockpitAction = "fan";
        var hRing = new THREE.Mesh(dialRingGeo, cabinLedMat);
        hRing.position.set(dx, 0, 0.016);
        hvacFascia.add(hDial, hRing);
      });
      cockpitGrp.add(hvacFascia);

      // Interactive 3D Curved Burr-Woodgrain Coach Dashboard Switch Console!
      // Integrates ALL 10 real bus cabin controls directly onto the driver's center dashboard
      // as glowing, labeled, directly clickable 3D backlit tactile rocker switches!
      var dashWoodMat = getMat("glb_bus_dash_burr_wood_v1", function () {
        return new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.22, metalness: 0.22 });
      });
      var swConsoleBase = new THREE.Mesh(
        getGeo("glb_bus_sw_base_v2", function () { return new THREE.BoxGeometry(0.46, 0.044, 0.22); }),
        dashWoodMat
      );
      swConsoleBase.position.set(-0.02, 1.56, 3.68);
      swConsoleBase.rotation.set(-0.36, Math.PI + 0.22, 0);
      var swInnerWell = new THREE.Mesh(
        getGeo("glb_bus_sw_well_v2", function () { return new THREE.BoxGeometry(0.42, 0.012, 0.185); }),
        glossBlackMat
      );
      swInnerWell.position.set(0, 0.020, 0);
      swConsoleBase.add(swInnerWell);

      function makeDashRockerLabelTex(labelText, accentHex) {
        if (typeof document === "undefined") return null;
        var key = "glb_dash_rk_lbl_" + labelText + "_" + accentHex;
        return getTex(key, function () {
          var c = document.createElement("canvas");
          c.width = 96;
          c.height = 96;
          var x = c.getContext("2d");
          x.fillStyle = "#0f172a";
          x.fillRect(0, 0, 96, 96);
          x.strokeStyle = accentHex;
          x.lineWidth = 6;
          x.strokeRect(5, 5, 86, 86);
          // Top glowing LED indicator bar
          x.fillStyle = accentHex;
          x.fillRect(20, 14, 56, 12);
          x.fillStyle = "#ffffff";
          x.font = "900 22px Inter, system-ui, sans-serif";
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText(labelText, 48, 60);
          var tx = new THREE.CanvasTexture(c);
          tx.encoding = THREE.sRGBEncoding;
          return tx;
        });
      }

      var rockerGeo = getGeo("glb_bus_rocker_cap_v2", function () { return new THREE.BoxGeometry(0.068, 0.032, 0.068); });
      var rockerLblGeo = getGeo("glb_bus_rocker_lbl_v2", function () { return new THREE.PlaneGeometry(0.060, 0.060); });
      var rockerSwitches = {};
      var rockerDefs = [
        // Row 1 (front): ENG, P-BRK, DOOR, BEAM, LIGHT
        { id: "ignition",   lbl: "ENG",   hex: "#22c55e", x: -0.156, z: -0.044, onCol: 0x22c55e, offCol: 0x1e293b },
        { id: "handbrake",  lbl: "PARK",  hex: "#ef4444", x: -0.078, z: -0.044, onCol: 0xef4444, offCol: 0x1e293b },
        { id: "door",       lbl: "DOOR",  hex: "#10b981", x:  0.000, z: -0.044, onCol: 0x22c55e, offCol: 0x1e293b },
        { id: "headlights", lbl: "BEAM",  hex: "#38bdf8", x:  0.078, z: -0.044, onCol: 0x38bdf8, offCol: 0x1e293b },
        { id: "lights",     lbl: "LGHT",  hex: "#facc15", x:  0.156, z: -0.044, onCol: 0xfacc15, offCol: 0x1e293b },
        // Row 2 (rear): MUSIC, TV, WIPER, HAZ, FAN
        { id: "music",      lbl: "DJ",    hex: "#ec4899", x: -0.156, z:  0.044, onCol: 0xec4899, offCol: 0x1e293b },
        { id: "tv",         lbl: "TV",    hex: "#ef4444", x: -0.078, z:  0.044, onCol: 0xff2244, offCol: 0x1e293b },
        { id: "wipers",     lbl: "WIPR",  hex: "#60a5fa", x:  0.000, z:  0.044, onCol: 0x38bdf8, offCol: 0x1e293b },
        { id: "hazard",     lbl: "HAZ",   hex: "#f97316", x:  0.078, z:  0.044, onCol: 0xf97316, offCol: 0x1e293b },
        { id: "fan",        lbl: "FAN",   hex: "#a855f7", x:  0.156, z:  0.044, onCol: 0xa855f7, offCol: 0x1e293b }
      ];
      rockerDefs.forEach(function (rd) {
        var rm = isPlayerBus ? new THREE.MeshBasicMaterial({ color: rd.offCol }) : M.darkTrim;
        var cap = new THREE.Mesh(rockerGeo, rm);
        cap.position.set(rd.x, 0.032, rd.z);
        cap.userData.cockpitAction = rd.id;
        if (isPlayerBus) {
          var lTex = makeDashRockerLabelTex(rd.lbl, rd.hex);
          if (lTex) {
            var lMesh = new THREE.Mesh(
              rockerLblGeo,
              getMat("glb_dash_rk_lmat_" + rd.id, function () {
                return new THREE.MeshBasicMaterial({ map: lTex });
              })
            );
            lMesh.rotation.x = -Math.PI / 2;
            lMesh.position.set(0, 0.017, 0);
            lMesh.userData.cockpitAction = rd.id;
            cap.add(lMesh);
          }
        }
        swConsoleBase.add(cap);
        rockerSwitches[rd.id] = { mesh: cap, mat: rm, onCol: rd.onCol, offCol: rd.offCol };
      });

      // Signature Curved Polished Chrome Passenger Stairwell Grab Arch & Wood-Trim Partition (matches real wide coach cabin!)
      if (isPlayerBus) {
        var grabArchCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.32, 1.22, 3.06),
          new THREE.Vector3(0.32, 1.88, 3.16),
          new THREE.Vector3(0.32, 1.98, 3.42),
          new THREE.Vector3(0.32, 1.76, 3.66),
          new THREE.Vector3(0.32, 1.22, 3.70)
        ]);
        var grabArchMesh = new THREE.Mesh(
          getGeo("glb_bus_stair_grab_arch_v1", function () { return new THREE.TubeGeometry(grabArchCurve, 22, 0.024, 10, false); }),
          M.chrome
        );
        var stairDeckTop = new THREE.Mesh(
          getGeo("glb_bus_stair_deck_top_v1", function () { return new THREE.BoxGeometry(0.56, 0.048, 0.64); }),
          dashWoodMat
        );
        stairDeckTop.position.set(0.62, 1.50, 3.42);
        var stairDeckTray = new THREE.Mesh(
          getGeo("glb_bus_stair_deck_tray_v1", function () { return new THREE.BoxGeometry(0.46, 0.016, 0.52); }),
          glossBlackMat
        );
        stairDeckTray.position.set(0.62, 1.528, 3.42);
        cockpitGrp.add(grabArchMesh, stairDeckTop, stairDeckTray);
      }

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

      // LIVE Animated Pneumatic Parking Handbrake Valve Lever mounted on Pilot Side Wing (clickable!)
      var handBrakePivot = new THREE.Group();
      handBrakePivot.position.set(-0.82, 1.56, 3.46);
      var handBrake = new THREE.Mesh(
        getGeo("glb_bus_hbrake", function () { return new THREE.BoxGeometry(0.036, 0.23, 0.050); }),
        redSafetyMat
      );
      handBrake.position.set(0, 0.105, 0);
      handBrake.userData.cockpitAction = "handbrake";
      var handBrakeGrip = new THREE.Mesh(
        getGeo("glb_bus_hbrake_g", function () { return new THREE.CylinderGeometry(0.025, 0.025, 0.09, 10); }),
        glossBlackMat
      );
      handBrakeGrip.rotation.z = Math.PI / 2;
      handBrakeGrip.position.set(0, 0.21, 0);
      handBrakeGrip.userData.cockpitAction = "handbrake";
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
      if (!isSheruTravels) {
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
      }

      // Authentic Spinning Stainless Steel Tamil Nadu Driver Cabin Fan mounted at top-left pillar!
      var fanMount = new THREE.Group();
      fanMount.position.set(-0.78, 2.62 + shCeilOff, 3.82);
      fanMount.rotation.set(0.26, 0.42, 0);
      if (isWideBus) fanMount.scale.set(1 / kwWidthScale, 1, 1);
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
      pilotVisor.position.set(-0.48, 2.74 + shCeilOff, 3.96);
      pilotVisor.rotation.x = 0.28;
      var coPilotVisor = new THREE.Mesh(sunVisorGeo, visorMat);
      coPilotVisor.position.set(0.54, 2.74 + shCeilOff, 3.96);
      coPilotVisor.rotation.x = 0.28;
      var overheadRadio = new THREE.Mesh(
        getGeo("glb_bus_radio_box", function () { return new THREE.BoxGeometry(0.38, 0.11, 0.18); }),
        glossBlackMat
      );
      overheadRadio.position.set(-0.04, 2.78 + shCeilOff, 3.84);
      var radioLed = new THREE.Mesh(
        getGeo("glb_bus_radio_led", function () { return new THREE.BoxGeometry(0.20, 0.034, 0.01); }),
        cabinLedMat
      );
      radioLed.position.set(-0.04, 2.78 + shCeilOff, 3.748);
      // Overhead Driver & Co-Pilot Lockable Cubby Compartments + Reading Map Spotlights
      [-0.56, 0.56].forEach(function (cx) {
        var cubby = new THREE.Mesh(
          getGeo("glb_bus_ov_cubby", function () { return new THREE.BoxGeometry(0.56, 0.16, 0.24); }),
          softDashMat
        );
        cubby.position.set(cx, 2.86 + shCeilOff, 3.78);
        var cubbyLatch = new THREE.Mesh(
          getGeo("glb_bus_ov_latch", function () { return new THREE.BoxGeometry(0.08, 0.02, 0.02); }),
          M.chrome
        );
        cubbyLatch.position.set(cx, 2.82 + shCeilOff, 3.655);
        var readSpot = new THREE.Mesh(
          getGeo("glb_bus_read_spot", function () { return new THREE.CylinderGeometry(0.022, 0.026, 0.016, 10); }),
          cabinLedMat
        );
        readSpot.position.set(cx, 2.775 + shCeilOff, 3.74);
        cockpitGrp.add(cubby, cubbyLatch, readSpot);
      });
      cockpitGrp.add(pilotVisor, coPilotVisor, overheadRadio, radioLed);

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
      steerCol.position.set(-0.46, 1.59, 3.60);
      steerCol.rotation.x = -0.64;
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
      // Upper sculpted steering housing shroud + clickable ignition cylinder & turning brass/red key
      var colShroud = new THREE.Mesh(
        getGeo("glb_bus_col_shroud", function () { return new THREE.CylinderGeometry(0.068, 0.054, 0.13, 14); }),
        glossBlackMat
      );
      colShroud.position.y = 0.17;
      var ignLock = new THREE.Mesh(
        getGeo("glb_bus_ign_lock", function () { return new THREE.CylinderGeometry(0.018, 0.018, 0.040, 10); }),
        M.chrome
      );
      ignLock.rotation.z = Math.PI / 2;
      ignLock.position.set(0.074, 0.14, 0.01);
      ignLock.userData.cockpitAction = "ignition";
      var ignKeyHead = new THREE.Mesh(
        getGeo("glb_bus_ign_key", function () { return new THREE.BoxGeometry(0.052, 0.032, 0.014); }),
        redSafetyMat
      );
      ignKeyHead.position.set(0.108, 0.14, 0.01);
      ignKeyHead.userData.cockpitAction = "ignition";
      steerCol.add(colShroud, ignLock, ignKeyHead);

      // Dual Multi-Function Commercial Stalks (Left Turn/Indicator + Right Wiper/Retarder Paddle)
      var stalkGeo = getGeo("glb_bus_col_stalk_v2", function () { return new THREE.CylinderGeometry(0.008, 0.011, 0.18, 8); });
      var stalkTipGeo = getGeo("glb_bus_stalk_tip", function () { return new THREE.CylinderGeometry(0.016, 0.014, 0.058, 10); });
      var colStalkL = new THREE.Group();
      colStalkL.position.set(-0.56, 1.72, 3.51);
      colStalkL.rotation.z = Math.PI * 0.44;
      var slBar = new THREE.Mesh(stalkGeo, glossBlackMat);
      var slTip = new THREE.Mesh(stalkTipGeo, satinAlloyMat);
      slTip.position.y = 0.085;
      slBar.userData.cockpitAction = "indicator";
      slTip.userData.cockpitAction = "indicator";
      colStalkL.add(slBar, slTip);
      var colStalkR = new THREE.Group();
      colStalkR.position.set(-0.36, 1.72, 3.51);
      colStalkR.rotation.z = -Math.PI * 0.44;
      var srBar = new THREE.Mesh(stalkGeo, glossBlackMat);
      var srTip = new THREE.Mesh(stalkTipGeo, satinAlloyMat);
      srTip.position.y = 0.085;
      srBar.userData.cockpitAction = "wipers";
      srTip.userData.cockpitAction = "wipers";
      colStalkR.add(srBar, srTip);
      cockpitGrp.add(colStalkL, colStalkR);

      // Live Multi-Turn 3D Deep-Dish 4-Spoke Commercial Bus Steering Wheel Assembly (Properly in front of driver & clear of gauge cluster!)
      var wheelPivot = new THREE.Group();
      wheelPivot.position.set(-0.46, 1.79, 3.44);
      wheelPivot.rotation.x = 0.50;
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
      hornCapMesh.userData.cockpitAction = "horn";
      // Textured Coach Emblem face mounted flush on driver-facing side of horn pad
      var hornFace = new THREE.Mesh(
        getGeo("glb_bus_horn_face", function () { return new THREE.CircleGeometry(0.062, 22); }),
        hornEmblemTex
      );
      hornFace.rotation.set(Math.PI / 2, 0, Math.PI);
      hornFace.position.set(0, -0.0145, 0);
      hornFace.userData.cockpitAction = "horn";
      hornCapMesh.add(hornFace);
      var hornRingMesh = new THREE.Mesh(
        getGeo("glb_bus_horn_ring_v2", function () { return new THREE.TorusGeometry(0.074, 0.0065, 8, 24); }),
        M.chrome
      );
      hornRingMesh.position.set(0, 0, -0.032);
      hornRingMesh.userData.cockpitAction = "horn";
      wheelPivot.add(wheelRim, gripL, gripR, wheelTopMark, wheelHub, wheelHubCollar, hornCapMesh, hornRingMesh);

      // Helper to add Realistic Bolstered Air-Suspension Captain Seat details (bellows, bolsters, headrest posts, 3-point belt)
      function addCaptainSeatDetails(sx, sz, beltSide) {
        // Pneumatic air-suspension corrugated rubber bellows + chrome height lever
        var sBellGeo = getGeo("glb_bus_seat_bellow", function () { return new THREE.TorusGeometry(0.14, 0.022, 8, 16); });
        [1.20, 1.26, 1.32].forEach(function (by) {
          var sb = new THREE.Mesh(sBellGeo, steerLeatherMat);
          sb.rotation.x = Math.PI / 2;
          sb.position.set(sx, by, sz);
          cockpitGrp.add(sb);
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
          cockpitGrp.add(tb, bb);
        });
        // Twin Chrome Headrest Support Rods
        var hrPostGeo = getGeo("glb_bus_hr_post", function () { return new THREE.CylinderGeometry(0.009, 0.009, 0.12, 8); });
        [-0.08, 0.08].forEach(function (hx) {
          var hp = new THREE.Mesh(hrPostGeo, M.chrome);
          hp.position.set(sx + hx, 2.18, sz - 0.22);
          cockpitGrp.add(hp);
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
        cockpitGrp.add(airLever, beltStrap, beltBuckle);
      }

      // Ergonomic Air-Suspension Pilot (Driver) Captain Seat with bolsters, armrests & 3-point belt
      var pilotSeatLeatherMat = isSheruTravels ? sheruCockpitBlackMat : quiltedLeatherMat;
      var pilotHeadrestMat = isSheruTravels ? sheruDriverHrMat : headrestEmbroiderMat;
      var drvSeatCush = new THREE.Mesh(
        getGeo("glb_bus_drv_cush", function () { return new THREE.BoxGeometry(0.46, 0.14, 0.46); }),
        pilotSeatLeatherMat
      );
      drvSeatCush.position.set(-0.46, 1.46, 3.24);
      var drvSeatPed = new THREE.Mesh(
        getGeo("glb_bus_drv_ped", function () { return new THREE.BoxGeometry(0.24, 0.28, 0.28); }),
        M.darkTrim
      );
      drvSeatPed.position.set(-0.46, 1.28, 3.24);
      var drvSeatBack = new THREE.Mesh(
        getGeo("glb_bus_drv_seat", function () { return new THREE.BoxGeometry(0.46, 0.72, 0.12); }),
        pilotSeatLeatherMat
      );
      drvSeatBack.position.set(-0.46, 1.84, 3.04);
      drvSeatBack.rotation.x = -0.10;
      var drvHeadrest = new THREE.Mesh(
        getGeo("glb_bus_drv_hr", function () { return new THREE.BoxGeometry(0.30, 0.18, 0.10); }),
        pilotHeadrestMat
      );
      drvHeadrest.position.set(-0.46, 2.26, 3.00);
      if (isSheruTravels) {
        // Embroidered Golden Crowned Roaring Lion emblem on front face of Driver Captain Seat (clearly visible through giant panoramic windshield!)
        var drvLogoPlane = new THREE.Mesh(
          getGeo("glb_bus_sheru_drv_logo", function () { return new THREE.PlaneGeometry(0.28, 0.28); }),
          sheruDriverHrMat
        );
        drvLogoPlane.position.set(-0.46, 2.20, 3.058);
        cockpitGrp.add(drvLogoPlane);
      }
      var armRestGeo = getGeo("glb_bus_armrest", function () { return new THREE.BoxGeometry(0.065, 0.065, 0.36); });
      var drvArmL = new THREE.Mesh(armRestGeo, steerLeatherMat);
      drvArmL.position.set(-0.71, 1.66, 3.24);
      var drvArmR = new THREE.Mesh(armRestGeo, steerLeatherMat);
      drvArmR.position.set(-0.21, 1.66, 3.24);
      cockpitGrp.add(drvArmL, drvArmR);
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
        pilotSeatLeatherMat
      );
      coPilotSeatCush.position.set(0.58, 1.46, 3.16);
      var coPilotSeatBack = new THREE.Mesh(
        getGeo("glb_bus_drv_seat", function () { return new THREE.BoxGeometry(0.46, 0.72, 0.12); }),
        pilotSeatLeatherMat
      );
      coPilotSeatBack.position.set(0.58, 1.84, 2.96);
      coPilotSeatBack.rotation.x = -0.10;
      var coPilotHeadrest = new THREE.Mesh(
        getGeo("glb_bus_drv_hr", function () { return new THREE.BoxGeometry(0.30, 0.18, 0.10); }),
        pilotHeadrestMat
      );
      coPilotHeadrest.position.set(0.58, 2.26, 2.92);
      if (isSheruTravels) {
        // Matching Embroidered Golden Crowned Roaring Lion emblem on Co-Pilot Captain Seat (twin headrests visible in FRONT VIEW!)
        var coLogoPlane = new THREE.Mesh(
          getGeo("glb_bus_sheru_drv_logo", function () { return new THREE.PlaneGeometry(0.28, 0.28); }),
          sheruDriverHrMat
        );
        coLogoPlane.position.set(0.58, 2.20, 2.978);
        cockpitGrp.add(coLogoPlane);
      }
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
      cockpitGrp.add(
        coPilotSeatPed, coPilotSeatCush, coPilotSeatBack, coPilotHeadrest, coPilotArmL, coPilotArmR,
        coGrabBar, coGrabSleeve, coGrabPostL, coGrabPostR, coGlovebox, coGloveLatch,
        etmBody, cupHolderRing, waterBottle, bottleCap, coFootrest, coStairRail
      );

      // Overhead Panoramic Interior Cabin Rear-View Mirror + Convex Passenger-Check Dome Mirror
      var cabinMirrorFrame = new THREE.Mesh(
        getGeo("glb_bus_cmirror_f", function () { return new THREE.BoxGeometry(0.46, 0.11, 0.035); }),
        glossBlackMat
      );
      cabinMirrorFrame.position.set(0.06, 2.54 + shCeilOff, 3.92);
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

      // Working Real 3D Cabin Interior Dome Light (balanced warm illumination — ZERO white/pink washout!)
      var cabinPointLight = null;
      if (isPlayerBus) {
        cabinPointLight = new THREE.PointLight(0xfff5e4, 0.48, 9.5, 1.8);
        cabinPointLight.position.set(0, 2.74 + shCeilOff, 1.10);
        interior.add(cabinPointLight);
      }

      cockpitGrp.add(
        dash, dashTopTrim, engineBonnet, bonnetTopTrim, ticketTray,
        binnacleHood, gaugeCluster, gpsFrame, swConsoleBase,
        gearPivot, handBrakePivot, pedalAccPivot, pedalBrkPivot,
        charmPad, charmBase, charmTop, fanMount, fireExt,
        steerCol, drvSeatPed, drvSeatCush, drvSeatBack, drvHeadrest,
        cabinMirrorFrame, modRail, modBase, modGlass, drvPartBase, drvPartRailH, drvPartGlass, drvPartPole
      );
      if (isWideBus) {
        // Keep rotating steering wheel at uniform (1,1,1) scale on root so it stays a 100% crisp circle!
        wheelPivot.position.set(-0.46 * kwWidthScale, 1.79, 3.44 + shFrontZ);
        root.add(wheelPivot);
      } else {
        cockpitGrp.add(wheelPivot);
      }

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

      var doorSidesToBuild = isYellowLocal ? [] : (isSheruTravels ? [1] : [-1, 1]);
      if (isYellowLocal) {
        // =====================================================================
        // AUTHENTIC TNSTC 152 ECR DUAL CURB-SIDE (+X) BI-FOLD BOARDING DOORS
        // Front Boarding Door (z = +1.76) & Rear Boarding Door (z = -3.40) on +X ONLY!
        // Recessed cool blue-white LED 3-step stairwells, vertical yellow grab poles,
        // red/white "சென்னை" header badges, and animated twin clear-glass bi-fold leaves!
        // =====================================================================
        var ylStepLedMat = getMat("tnstc_yl_step_led_v1", function () {
          return new THREE.MeshBasicMaterial({ color: 0xbae6fd });
        });
        var ylDoorHdrMat = getMat("tnstc_yl_door_hdr_mat_v1", function () {
          return new THREE.MeshBasicMaterial({ map: makeYellowLocalDoorHeaderTex(), side: THREE.FrontSide });
        });
        var ylDoorHdrGeo = getGeo("tnstc_yl_door_hdr_geo_v1", function () { return new THREE.PlaneGeometry(0.66, 0.16); });
        var ylLeafFrameVGeo = getGeo("tnstc_yl_dleaf_v_v1", function () { return new THREE.BoxGeometry(0.044, 2.34, 0.046); });
        var ylLeafFrameHGeo = getGeo("tnstc_yl_dleaf_h_v1", function () { return new THREE.BoxGeometry(0.044, 0.056, 0.34); });
        var ylLeafGlassGeo = getGeo("tnstc_yl_dleaf_g_v1", function () { return new THREE.BoxGeometry(0.018, 2.18, 0.28); });
        var ylJambVGeo = getGeo("tnstc_yl_djamb_v_v1", function () { return new THREE.BoxGeometry(0.075, 2.54, 0.068); });
        var ylJambTopGeo = getGeo("tnstc_yl_djamb_t_v1", function () { return new THREE.BoxGeometry(0.080, 0.24, 0.78); });
        var ylWellRailGeo = getGeo("tnstc_yl_dwrail_v1", function () { return new THREE.CylinderGeometry(0.017, 0.017, 1.56, 8); });
        var ylDoorGlassMat = getMat("tnstc_yl_dglass_clear_v1", function () {
          return new THREE.MeshPhysicalMaterial({
            color: 0x1b3448,
            roughness: 0.03,
            metalness: 0.14,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            envMapIntensity: 1.85,
            transparent: true,
            opacity: 0.22,
            depthWrite: false,
            side: THREE.DoubleSide
          });
        });

        [1.76, -3.40].forEach(function (dz) {
          // 1. Recessed 3-step stairwell with glowing cool blue-white LED risers (visible right through clear doors!)
          var wGrp = new THREE.Group();
          wGrp.position.set(0.84, 0, dz);
          wGrp.scale.z = 0.84;
          var wb = new THREE.Mesh(wellBackGeo, innerWallMat); wb.position.set(-0.24, 0.78, 0);
          var wf = new THREE.Mesh(wellWallGeo, innerWallMat); wf.position.set(0, 0.78, 0.43);
          var wa = new THREE.Mesh(wellWallGeo, innerWallMat); wa.position.set(0, 0.78, -0.43);
          wGrp.add(wb, wf, wa);
          for (var st = 0; st < 3; st++) {
            var sY = 0.40 + st * 0.25;
            var sX = 0.15 - st * 0.14;
            var tr = new THREE.Mesh(stepGeo, stepTreadMat);
            tr.scale.x = 1 - st * 0.18;
            tr.position.set(sX, sY, 0);
            var ns = new THREE.Mesh(stepNoseGeo, ylStepLedMat);
            ns.position.set(sX + 0.22 * (1 - st * 0.18), sY + 0.004, 0);
            var sl = new THREE.Mesh(stepLedGeo, ylStepLedMat);
            sl.position.set(sX + 0.23 * (1 - st * 0.18), sY - 0.026, 0);
            // Keep cool blue-white step risers visibly illuminated just like the SIDE VIEW blueprint!
            wGrp.add(tr, ns, sl);
          }
          [-0.36, 0.36].forEach(function (rz) {
            var rl = new THREE.Mesh(ylWellRailGeo, safetyYellowMat);
            rl.position.set(0.16, 1.44, rz);
            wGrp.add(rl);
          });
          var cLmp = new THREE.Mesh(
            getGeo("glb_door_clmp", function () { return new THREE.BoxGeometry(0.10, 0.032, 0.48); }),
            ylStepLedMat
          );
          cLmp.position.set(0.14, 2.60, 0);
          wGrp.add(cLmp);
          interior.add(wGrp);

          // 2. Crisp matte-charcoal door surround jambs + red/white "சென்னை" overhead door header sign!
          var jF = new THREE.Mesh(ylJambVGeo, glossBlackMat); jF.position.set(1.08, 1.57, dz + 0.365);
          var jA = new THREE.Mesh(ylJambVGeo, glossBlackMat); jA.position.set(1.08, 1.57, dz - 0.365);
          var jT = new THREE.Mesh(ylJambTopGeo, glossBlackMat); jT.position.set(1.08, 2.74, dz);
          var dHdr = new THREE.Mesh(ylDoorHdrGeo, ylDoorHdrMat);
          dHdr.position.set(1.124, 2.74, dz);
          dHdr.rotation.y = Math.PI / 2;
          interior.add(jF, jA, jT, dHdr);

          // 3. Twin Articulated Clear-Glass Bi-Fold Pneumatic Door Leaves!
          function buildBifoldLeaf(hingeZ, dir) {
            var piv = new THREE.Group();
            piv.position.set(1.094, 1.49, hingeZ);
            var zOff = -dir * 0.17;
            var vOuter = new THREE.Mesh(ylLeafFrameVGeo, glossBlackMat); vOuter.position.set(0, 0, -dir * 0.02);
            var vInner = new THREE.Mesh(ylLeafFrameVGeo, glossBlackMat); vInner.position.set(0, 0, -dir * 0.32);
            var hTop = new THREE.Mesh(ylLeafFrameHGeo, glossBlackMat); hTop.position.set(0, 1.14, zOff);
            var hMid = new THREE.Mesh(ylLeafFrameHGeo, glossBlackMat); hMid.position.set(0, -0.06, zOff);
            var hBot = new THREE.Mesh(ylLeafFrameHGeo, glossBlackMat); hBot.position.set(0, -1.14, zOff);
            var lGlass = new THREE.Mesh(ylLeafGlassGeo, ylDoorGlassMat); lGlass.position.set(0, 0, zOff); lGlass.renderOrder = 4;
            piv.add(vOuter, vInner, hTop, hMid, hBot, lGlass);
            interior.add(piv);
            return piv;
          }
          var fLeafPiv = buildBifoldLeaf(dz + 0.34, 1);
          var rLeafPiv = buildBifoldLeaf(dz - 0.34, -1);

          doorAssemblies.push({
            side: 1,
            isBifold: true,
            frontPivot: fLeafPiv,
            rearPivot: rLeafPiv
          });
        });
      }
      doorSidesToBuild.forEach(function (dSide) {
        var doorZCenter = isKeralaWhiteDj ? 5.36 : (isSheruTravels ? 4.56 : 3.66);
        var doorZScale = isKeralaWhiteDj ? 0.88 : (isSheruTravels ? 0.80 : 1.0);
        var doorYScale = isKeralaWhiteDj ? 1.32 : (isSheruTravels ? 1.16 : 1.0);
        // Recessed illuminated 3-step boarding stairwell inside each door aperture
        var wellGrp = new THREE.Group();
        wellGrp.position.set(dSide * 0.84, 0, doorZCenter);
        wellGrp.scale.z = doorZScale;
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
        courtesyLamp.position.set(dSide * 0.14, 2.54 + shCeilOff * 0.75, 0);
        courtesyLamp.visible = false;
        doorStepLights.push(courtesyLamp);
        wellGrp.add(courtesyLamp);
        interior.add(wellGrp);

        // Clean rigid outer door-jamb bezel flush on bus body
        var jambVGeo = getGeo("glb_door_jamb_v", function () { return new THREE.BoxGeometry(0.058, 2.38, 0.095); });
        var jambHGeo = getGeo("glb_door_jamb_h", function () { return new THREE.BoxGeometry(0.058, 0.105, 1.04); });
        var jambGrp = new THREE.Group();
        jambGrp.position.set(dSide * 1.068, isKeralaWhiteDj ? 1.98 : (isSheruTravels ? 1.78 : 1.46), doorZCenter);
        jambGrp.scale.set(1, doorYScale, doorZScale);
        var jFore = new THREE.Mesh(jambVGeo, glossBlackMat); jFore.position.set(0, 0, 0.475);
        var jAft = new THREE.Mesh(jambVGeo, glossBlackMat); jAft.position.set(0, 0, -0.475);
        var jTop = new THREE.Mesh(jambHGeo, glossBlackMat); jTop.position.set(0, 1.15, 0);
        var jBot = new THREE.Mesh(jambHGeo, busRedPaintMat); jBot.position.set(0, -1.14, 0);
        jambGrp.add(jFore, jAft, jTop, jBot);
        interior.add(jambGrp);

        // Twin articulating pantograph swing arms anchored to front jamb
        var doorParent = isWideBus ? root : interior;
        var armTopPivot = new THREE.Group();
        armTopPivot.position.set(dSide * 1.02 * kwWidthScale, isKeralaWhiteDj ? 3.06 : (isSheruTravels ? 2.74 : 2.40), doorZCenter + 0.40 * doorZScale);
        var armTopMesh = new THREE.Mesh(pantoArmGeo, M.darkTrim);
        armTopMesh.position.set(dSide * 0.14, 0, -0.02);
        armTopPivot.add(armTopMesh);
        var armBotPivot = new THREE.Group();
        armBotPivot.position.set(dSide * 1.02 * kwWidthScale, 0.56, doorZCenter + 0.40 * doorZScale);
        var armBotMesh = new THREE.Mesh(pantoArmGeo, M.darkTrim);
        armBotMesh.position.set(dSide * 0.14, 0, -0.02);
        armBotPivot.add(armBotMesh);
        doorParent.add(armTopPivot, armBotPivot);

        // Articulated Out-Swing Plug Door Leaf
        var doorLeaf = new THREE.Group();
        var closedX = dSide * (isSheruTravels ? 1.096 : 1.084) * kwWidthScale;
        var closedY = isKeralaWhiteDj ? 1.98 : (isSheruTravels ? 1.80 : 1.46);
        var closedZ = doorZCenter;
        doorLeaf.position.set(closedX, closedY, closedZ);
        doorLeaf.scale.set(1, doorYScale, doorZScale);

        // Glossy dark outer gasket perimeter frame
        var fFront = new THREE.Mesh(doorFrameVGeo, glossBlackMat); fFront.position.set(0, 0, 0.425);
        var fRear = new THREE.Mesh(doorFrameVGeo, glossBlackMat); fRear.position.set(0, 0, -0.425);
        var fTop = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fTop.position.set(0, 1.09, 0);
        var fBot = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fBot.position.set(0, -1.09, 0);
        var fMidTop = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fMidTop.position.set(0, -0.02, 0);
        var fMidBot = new THREE.Mesh(doorFrameHGeo, glossBlackMat); fMidBot.position.set(0, -0.62, 0);
        var dMid = new THREE.Mesh(doorMidPanelGeo, busRedPaintMat); dMid.position.set(0, -0.32, 0);
        var dUGlass = new THREE.Mesh(doorUpperGlassGeo, doorGlassMat); dUGlass.position.set(0, 0.54, 0); dUGlass.renderOrder = 4;
        var dLGlass = new THREE.Mesh(doorLowerGlassGeo, doorGlassMat); dLGlass.position.set(0, -0.84, 0); dLGlass.renderOrder = 4;
        if (isAriesTourist) { dUGlass.userData.preserveCoachGlass = true; dLGlass.userData.preserveCoachGlass = true; }
        var dHandle = new THREE.Mesh(doorHandleGeo, M.chrome); dHandle.position.set(dSide * 0.028, -0.22, -0.32);
        var dGrab = new THREE.Mesh(doorGrabGeo, safetyYellowMat);
        dGrab.rotation.x = Math.PI / 2;
        dGrab.position.set(-dSide * 0.045, 0.18, 0);
        if (isSheruTravels) {
          // Sleek full-glass luxury coach door with glowing DJ Crest!
          doorLeaf.add(fFront, fRear, fTop, fBot, fMidBot, dMid, dUGlass, dLGlass, dHandle, dGrab);
          if (isAnyKeralaDj && dSide > 0) {
            if (isKeralaWhiteDj) {
              var kwDoorCrestMat = getMat(isAriesTourist ? "glb_bus_aries_door_crest_v1" : "glb_bus_kw_king_door_crest_v7", function () {
                return new THREE.MeshBasicMaterial({ map: isAriesTourist ? makeAriesDoorArtTex() : makeKeralaWhiteDoorArtTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
              });
              var kwDoorCrest = new THREE.Mesh(
                getGeo("glb_bus_kw_king_door_geo_v7", function () { return new THREE.PlaneGeometry(0.62, 0.62); }),
                kwDoorCrestMat
              );
              kwDoorCrest.position.set(0.036, 0.48, 0);
              kwDoorCrest.rotation.y = Math.PI / 2;
              kwDoorCrest.renderOrder = 6;
              doorLeaf.add(kwDoorCrest);
            } else {
              var doorCrestMat = getMat("glb_bus_dj_door_crest_v2", function () {
                return new THREE.MeshBasicMaterial({ map: makeDjMassDoorCrestTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
              });
              var doorCrest = new THREE.Mesh(
                getGeo("glb_bus_dj_door_crest_geo_v2", function () { return new THREE.PlaneGeometry(0.56, 0.82); }),
                doorCrestMat
              );
              doorCrest.position.set(0.036, 0.50, 0);
              doorCrest.rotation.y = Math.PI / 2;
              doorCrest.renderOrder = 6;
              doorLeaf.add(doorCrest);
            }
          }
        } else {
          var dBelt = new THREE.Mesh(getGeo("glb_door_belt", function () { return new THREE.BoxGeometry(0.052, 0.026, 0.84); }), M.chrome);
          dBelt.position.set(dSide * 0.004, 0.20, 0);
          var dYellow = new THREE.Mesh(doorSkirtGeo, safetyYellowMat); dYellow.position.set(dSide * 0.004, -0.96, 0);
          var dDash = new THREE.Mesh(safetyDashGeo, safetyDashMat); dDash.position.set(dSide * 0.022, 1.00, 0);
          doorLeaf.add(fFront, fRear, fTop, fBot, fMidTop, fMidBot, dMid, dBelt, dYellow, dUGlass, dLGlass, dDash, dHandle, dGrab);
        }
        doorParent.add(doorLeaf);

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
      var frontGlassMat = isAriesTourist
        ? getMat("glb_bus_aries_pano_glass_smoked_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x040811,
              roughness: 0.02,
              metalness: 0.34,
              clearcoat: 1.0,
              clearcoatRoughness: 0.015,
              envMapIntensity: 2.65,
              transparent: true,
              opacity: 0.66,
              depthWrite: false,
              side: THREE.FrontSide
            });
          })
        : isAnyKeralaDj
        ? getMat(isKeralaWhiteDj ? "glb_bus_kwhite_pano_glass_v1" : "glb_bus_dj_pano_glass_smoked_v2", function () {
            return new THREE.MeshPhysicalMaterial({
              color: isKeralaWhiteDj ? 0x0a1c34 : 0x050912,
              roughness: 0.025,
              metalness: 0.22,
              clearcoat: 1.0,
              clearcoatRoughness: 0.015,
              envMapIntensity: 2.45,
              transparent: true,
              opacity: isKeralaWhiteDj ? 0.42 : 0.56,
              depthWrite: false,
              side: THREE.FrontSide
            });
          })
        : isSheruTravels
        ? getMat("glb_bus_sheru_pano_glass_clear_v4", function () {
            return new THREE.MeshPhysicalMaterial({
              color: 0x0d213a,
              roughness: 0.02,
              metalness: 0.16,
              clearcoat: 1.0,
              clearcoatRoughness: 0.015,
              envMapIntensity: 2.35,
              transparent: true,
              opacity: 0.14,
              depthWrite: false,
              side: THREE.FrontSide
            });
          })
        : (isYellowLocal
          ? getMat("glb_bus_local_pano_glass_clear_v2", function () {
              return new THREE.MeshPhysicalMaterial({
                color: 0x1c3448,
                roughness: 0.03,
                metalness: 0.14,
                clearcoat: 1.0,
                clearcoatRoughness: 0.02,
                envMapIntensity: 1.85,
                transparent: true,
                opacity: 0.16,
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
            }));
      var panoGlassGeo = isKeralaWhiteDj
        ? getGeo("glb_bus_kwhite_pano_glass_v5", function () {
            // MASSIVE 2.10m x 2.38m Super High-Deck compound-curved panoramic windshield!
            var g = new THREE.PlaneGeometry(2.10, 2.38, 16, 4);
            var pAttr = g.attributes.position;
            for (var vi = 0; vi < pAttr.count; vi++) {
              var vx = pAttr.getX(vi);
              var vy = pAttr.getY(vi);
              var nx = vx / 1.05;
              var ny = vy / 1.19;
              var bow = (1 - nx * nx) * 0.115;
              var topSweep = ny > 0.55 ? Math.pow((ny - 0.55) / 0.45, 2) * 0.065 : 0;
              pAttr.setZ(vi, bow - topSweep);
            }
            g.computeVertexNormals();
            return g;
          })
        : (isSheruTravels
          ? getGeo("glb_bus_sheru_pano_glass_v4", function () {
              // MASSIVE 2.06m x 2.34m compound-curved super high-deck panoramic front windshield!
              var g = new THREE.PlaneGeometry(2.06, 2.34, 16, 4);
              var pAttr = g.attributes.position;
              for (var vi = 0; vi < pAttr.count; vi++) {
                var vx = pAttr.getX(vi);
                var vy = pAttr.getY(vi);
                var nx = vx / 1.03;
                var ny = vy / 1.17;
                var bow = (1 - nx * nx) * 0.115;
                var topSweep = ny > 0.55 ? Math.pow((ny - 0.55) / 0.45, 2) * 0.065 : 0;
                pAttr.setZ(vi, bow - topSweep);
              }
              g.computeVertexNormals();
              return g;
            })
          : getGeo("glb_bus_volvo_pano_geo", function () {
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
            }));
      var panoWindshield = new THREE.Mesh(panoGlassGeo, frontGlassMat);
      panoWindshield.position.set(0, isKeralaWhiteDj ? 2.61 : (isSheruTravels ? 2.29 : 2.07), isKeralaWhiteDj ? 5.83 : (isSheruTravels ? 5.01 : 4.30));
      panoWindshield.rotation.x = isKeralaWhiteDj ? -0.145 : (isSheruTravels ? -0.185 : -0.205);
      panoWindshield.renderOrder = 4;
      if (isAriesTourist) panoWindshield.userData.preserveCoachGlass = true;
      interior.add(panoWindshield);

      if (isSheruTravels) {
        // Sleek smoked ceramic upper sun-strip tint band hugging the top brow of the giant panoramic windshield
        var sunStripGeo = getGeo("glb_bus_sheru_sunstrip_v4", function () {
          var g = new THREE.PlaneGeometry(2.02, 0.34, 14, 1);
          var pa = g.attributes.position;
          for (var si = 0; si < pa.count; si++) {
            var snx = pa.getX(si) / 1.01;
            pa.setZ(si, (1 - snx * snx) * 0.105);
          }
          g.computeVertexNormals();
          return g;
        });
        var sunStripMat = getMat("glb_bus_sheru_sunstrip_mat_v4", function () {
          return new THREE.MeshBasicMaterial({ color: 0x050811, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.FrontSide });
        });
        var sunStrip = new THREE.Mesh(sunStripGeo, sunStripMat);
        sunStrip.position.set(0, isKeralaWhiteDj ? 3.56 : 3.22, isKeralaWhiteDj ? 5.71 : 4.895);
        sunStrip.rotation.x = isKeralaWhiteDj ? -0.145 : -0.185;
        sunStrip.renderOrder = 4;
        interior.add(sunStrip);
      }

      // Sleek sculpted glossy-black windshield surround frame (top brow + razor-thin A-pillars + curved bottom glass lip)
      var wsTopTrim = new THREE.Mesh(
        isSheruTravels
          ? getGeo("glb_bus_sheru_ws_toptrim_v4", function () { return new THREE.BoxGeometry(2.06, 0.056, 0.085); })
          : getGeo("glb_bus_ws_toptrim_v2", function () { return new THREE.BoxGeometry(1.96, 0.065, 0.075); }),
        glossBlackMat
      );
      wsTopTrim.position.set(0, isKeralaWhiteDj ? 3.78 : (isSheruTravels ? 3.44 : 2.87), isKeralaWhiteDj ? 5.68 : (isSheruTravels ? 4.86 : 4.18));
      if (isYellowLocal) wsTopTrim.visible = false;
      var wsPillarGeo = isKeralaWhiteDj
        ? getGeo("glb_bus_kwhite_ws_pillar_v5", function () { return new THREE.BoxGeometry(0.056, 2.40, 0.072); })
        : (isSheruTravels
          ? getGeo("glb_bus_sheru_ws_pillar_v4", function () { return new THREE.BoxGeometry(0.056, 2.36, 0.072); })
          : getGeo("glb_bus_ws_pillar_v2", function () { return new THREE.BoxGeometry(0.068, 1.66, 0.075); }));
      if (!isYellowLocal) {
        for (var wp = -1; wp <= 1; wp += 2) {
          var pil = new THREE.Mesh(wsPillarGeo, glossBlackMat);
          pil.position.set(wp * (isKeralaWhiteDj ? 1.032 : (isSheruTravels ? 1.022 : 0.965)), isKeralaWhiteDj ? 2.61 : (isSheruTravels ? 2.29 : 2.06), isKeralaWhiteDj ? 5.835 : (isSheruTravels ? 5.015 : 4.31));
          pil.rotation.set(isKeralaWhiteDj ? -0.145 : (isSheruTravels ? -0.185 : -0.205), wp * (isSheruTravels ? 0.18 : 0.16), 0);
          interior.add(pil);
        }
      }

      // Slim sculpted Volvo 9600 glossy piano-black smiling lower grille mask CLEANLY BELOW the big glass
      var frontMaskC = new THREE.Mesh(
        getGeo("glb_bus_volvo_mask_c_v2", function () { return new THREE.BoxGeometry(1.42, 0.27, 0.09); }),
        glossBlackMat
      );
      frontMaskC.position.set(0, (isPrivateVolvo || isSheruTravels) ? 1.02 : 1.15, 4.535);
      frontMaskC.rotation.x = -0.10;
      var frontMaskWingGeo = getGeo("glb_bus_volvo_mask_w_v2", function () { return new THREE.BoxGeometry(0.32, 0.26, 0.08); });
      if (!isPrivateVolvo && !isSheruTravels && !isYellowLocal) {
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
      chromeTopBar.visible = !isPrivateVolvo && !isSheruTravels && !isYellowLocal;
      var chromeBotBar = new THREE.Mesh(
        getGeo("glb_bus_chrome_bbar_v2", function () { return new THREE.BoxGeometry(1.46, 0.022, 0.032); }),
        M.chrome
      );
      chromeBotBar.position.set(0, (isPrivateVolvo || isSheruTravels) ? 0.92 : 1.03, 4.588);
      chromeBotBar.visible = !isSheruTravels && !isYellowLocal;
      var chromeSash = new THREE.Mesh(
        getGeo("glb_bus_chrome_sash_v2", function () { return new THREE.BoxGeometry(0.76, 0.024, 0.034); }),
        M.chrome
      );
      chromeSash.position.set(0, 1.14, 4.586);
      chromeSash.rotation.set(-0.10, 0, 0.25);
      chromeSash.visible = !isPrivateVolvo && !isSheruTravels && !isYellowLocal;
      var badgeRing = new THREE.Mesh(
        getGeo("glb_bus_badge_ring", function () { return new THREE.TorusGeometry(0.068, 0.016, 7, 16); }),
        M.chrome
      );
      badgeRing.position.set(0, 1.14, 4.596);
      badgeRing.rotation.x = -0.10;
      badgeRing.visible = !isPrivateVolvo && !isSheruTravels && !isYellowLocal;

      // Signature Volvo 9600 white horizontal bumper bar + wide recessed black lower intake
      var bumperAccent = new THREE.Mesh(
        getGeo("glb_bus_bmp_accent_v2", function () { return new THREE.BoxGeometry(1.32, 0.032, 0.03); }),
        safetyDashMat
      );
      bumperAccent.position.set(0, 0.88, 4.586);
      bumperAccent.visible = !isPrivateVolvo && !isSheruTravels && !isYellowLocal;
      var lowerAirDam = new THREE.Mesh(
        getGeo("glb_bus_airdam_v2", function () { return new THREE.BoxGeometry(1.12, 0.22, 0.05); }),
        glossBlackMat
      );
      lowerAirDam.position.set(0, 0.68, 4.576);
      if (isYellowLocal || isSheruTravels) {
        frontMaskC.visible = false;
        lowerAirDam.visible = false;
      }

      // Twin opposing Volvo butterfly wipers resting cleanly at the very bottom edge of the huge panoramic glass
      var wiperBladeGeo = getGeo("glb_bus_wiper_v4", function () { return new THREE.BoxGeometry(0.72, 0.028, 0.024); });
      var wiperHubGeo = getGeo("glb_bus_whub", function () { return new THREE.CylinderGeometry(0.028, 0.032, 0.04, 8); });
      var wiperPivots = [];
      [-1, 1].forEach(function (ws) {
        var wpiv = new THREE.Group();
        wpiv.position.set(ws * (isSheruTravels ? 0.16 : 0.14), isKeralaWhiteDj ? 1.465 : (isSheruTravels ? 1.175 : 1.31), isKeralaWhiteDj ? 6.13 : (isSheruTravels ? 5.318 : 4.545));
        wpiv.rotation.x = isKeralaWhiteDj ? -0.145 : (isSheruTravels ? -0.185 : -0.205);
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

      // Front windshield top header lettering + Glowing Monster/Eagle Eyes for Kerala DJ coaches!
      var djHeaderEyeMat = null;
      var headerMat = isAnyKeralaDj
        ? (djHeaderEyeMat = new THREE.MeshBasicMaterial({ map: isAriesTourist ? makeAriesFrontHeaderTex() : (isKeralaWhiteDj ? makeKeralaWhiteFrontHeaderTex() : makeDjMassFrontHeaderTex()), transparent: true, opacity: 0.98, depthWrite: false, side: THREE.FrontSide }))
        : (isSheruTravels
          ? getMat("glb_bus_ws_header_sheru_v1", function () {
              return new THREE.MeshBasicMaterial({ map: makeSheruTravelsFrontHeaderTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
            })
          : (isPrivateVolvo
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
                    }))))));
      var wsHeader = new THREE.Mesh(
        isKeralaWhiteDj
          ? getGeo("glb_bus_ws_header_kwking_geo_v7", function () {
              var g = new THREE.PlaneGeometry(2.06, 0.90, 16, 2);
              var pa = g.attributes.position;
              for (var hi = 0; hi < pa.count; hi++) {
                var hnx = pa.getX(hi) / 1.03;
                pa.setZ(hi, (1 - hnx * hnx) * 0.112);
              }
              g.computeVertexNormals();
              return g;
            })
          : (isAnyKeralaDj
            ? getGeo("glb_bus_ws_header_djeyes_geo_v2", function () {
                var g = new THREE.PlaneGeometry(2.02, 0.86, 14, 1);
                var pa = g.attributes.position;
                for (var hi = 0; hi < pa.count; hi++) {
                  var hnx = pa.getX(hi) / 1.01;
                  pa.setZ(hi, (1 - hnx * hnx) * 0.105);
                }
                g.computeVertexNormals();
                return g;
              })
            : (isSheruTravels
              ? getGeo("glb_bus_ws_header_sheru_geo_v4", function () {
                  var g = new THREE.PlaneGeometry(2.00, 0.44, 12, 1);
                  var pa = g.attributes.position;
                  for (var hi = 0; hi < pa.count; hi++) {
                    var hnx = pa.getX(hi) / 1.00;
                    pa.setZ(hi, (1 - hnx * hnx) * 0.105);
                  }
                  g.computeVertexNormals();
                  return g;
                })
              : (isCovaiBlue
                ? getGeo("glb_bus_ws_header_covai_geo", function () { return new THREE.PlaneGeometry(1.90, 0.56); })
                : (isYellowLocal
                  ? getGeo("glb_bus_ws_header_yloc_geo_v2", function () {
                      var g = new THREE.PlaneGeometry(1.88, 0.48, 12, 1);
                      var pa = g.attributes.position;
                      for (var hi = 0; hi < pa.count; hi++) {
                        var hnx = pa.getX(hi) / 0.97;
                        pa.setZ(hi, (1 - hnx * hnx) * 0.075);
                      }
                      g.computeVertexNormals();
                      return g;
                    })
                  : (isPrivateVolvo
                    ? getGeo("glb_bus_ws_header_priv_geo", function () { return new THREE.PlaneGeometry(1.88, 0.38); })
                    : getGeo("glb_bus_ws_header_v3", function () { return new THREE.PlaneGeometry(1.64, 0.30); })))))),
        headerMat
      );
      wsHeader.position.set(0, isKeralaWhiteDj ? 3.30 : (isAnyKeralaDj ? 2.98 : (isSheruTravels ? 3.19 : (isCovaiBlue ? 2.57 : (isYellowLocal ? 2.60 : (isPrivateVolvo ? 2.66 : 2.70))))), isKeralaWhiteDj ? 5.745 : (isAnyKeralaDj ? 4.938 : (isSheruTravels ? 4.892 : (isCovaiBlue ? 4.282 : (isYellowLocal ? 4.212 : (isPrivateVolvo ? 4.265 : 4.25))))));
      wsHeader.rotation.x = isKeralaWhiteDj ? -0.145 : (isSheruTravels ? -0.185 : -0.205);
      wsHeader.renderOrder = 6;
      interior.add(wsHeader);

      // Shared dynamic DJ neon materials (animated every frame in privateLightRig when isAnyKeralaDj!)
      var djNeonMats = null;
      var djSmileMat = null;
      var kwFlareSpritesGlobal = [];
      if (isAnyKeralaDj) {
        djNeonMats = isKeralaWhiteDj
          ? [
              new THREE.MeshBasicMaterial({ color: 0x00f0ff }), // Electric cyan
              new THREE.MeshBasicMaterial({ color: 0xff00aa }), // Hot magenta
              new THREE.MeshBasicMaterial({ color: 0xfacc15 }), // Festival gold
              new THREE.MeshBasicMaterial({ color: 0x3b82f6 }), // Royal blue
              new THREE.MeshBasicMaterial({ color: 0x22ff44 })  // Neon emerald
            ]
          : [
              new THREE.MeshBasicMaterial({ color: 0xff1e2d }),
              new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
              new THREE.MeshBasicMaterial({ color: 0x22ff44 }),
              new THREE.MeshBasicMaterial({ color: 0x00f0ff }),
              new THREE.MeshBasicMaterial({ color: 0xc084fc })
            ];
        djSmileMat = new THREE.MeshBasicMaterial({ color: isKeralaWhiteDj ? 0x00f0ff : 0x22ff44 });

        // Live Interior Cabin DJ Graphic & TRN Dashboard Sign tucked cleanly BEHIND dark smoked windshield!
        var djMaskMat = new THREE.MeshBasicMaterial({
          map: isAriesTourist ? makeAriesInteriorCabinTex() : makeDjMassNoseEyesTex(),
          color: isAriesTourist ? 0xffffff : (isKeralaWhiteDj ? 0x38bdf8 : 0xc084fc),
          transparent: true,
          opacity: isAriesTourist ? 0.78 : (isKeralaWhiteDj ? 0.52 : 0.86),
          depthWrite: false,
          side: THREE.FrontSide
        });
        var djEyesMesh = new THREE.Mesh(
          getGeo(isAriesTourist ? "glb_bus_aries_cabin_geo_v2" : "glb_bus_djmass_mask_geo_v3", function () { return new THREE.PlaneGeometry(isAriesTourist ? 1.50 : 1.04, isAriesTourist ? 1.50 : 1.04); }),
          djMaskMat
        );
        djEyesMesh.position.set(0, isAriesTourist ? 2.26 : (isKeralaWhiteDj ? 2.40 : 2.08), isAriesTourist ? 5.66 : (isKeralaWhiteDj ? 5.91 : 5.105));
        djEyesMesh.rotation.x = isKeralaWhiteDj ? -0.145 : -0.185;
        djEyesMesh.renderOrder = isAriesTourist ? 3 : 5;

        // WIDE CURVED 3D GLOWING COLOR-CYCLING NEON "W-FANG / SMILE" BAR below panoramic windshield (hidden on ARIES Tourist for clean DEVIANT FORM nose!)
        var djSmileGrp = new THREE.Group();
        var smYOff = isKeralaWhiteDj ? 0.24 : 0.0;
        var smZOff = isKeralaWhiteDj ? 0.81 : 0.0;
        var smilePts = [
          [-0.94, 1.52 + smYOff, 5.198 + smZOff],
          [-0.72, 1.36 + smYOff, 5.268 + smZOff],
          [-0.36, 1.29 + smYOff, 5.316 + smZOff],
          [0.0,   1.32 + smYOff, 5.328 + smZOff],
          [0.36,  1.29 + smYOff, 5.316 + smZOff],
          [0.72,  1.36 + smYOff, 5.268 + smZOff],
          [0.94,  1.52 + smYOff, 5.198 + smZOff]
        ];
        var smileCurvePts = smilePts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
        var smileCurve = new THREE.CatmullRomCurve3(smileCurvePts);
        var smileTubeGeo = getGeo(isKeralaWhiteDj ? "glb_bus_kw_smile_tube_v7" : "glb_bus_dj_smile_tube_v4", function () {
          return new THREE.TubeGeometry(smileCurve, 32, isKeralaWhiteDj ? 0.036 : 0.048, 10, false);
        });
        var smileHaloGeo = getGeo(isKeralaWhiteDj ? "glb_bus_kw_smile_halo_v7" : "glb_bus_dj_smile_halo_v4", function () {
          return new THREE.TubeGeometry(smileCurve, 32, isKeralaWhiteDj ? 0.072 : 0.090, 10, false);
        });
        var smileTube = new THREE.Mesh(smileTubeGeo, djSmileMat);
        var smileHaloMat = new THREE.MeshBasicMaterial({ color: isKeralaWhiteDj ? 0x00f0ff : 0x22ff44, transparent: true, opacity: 0.38, depthWrite: false });
        var smileHalo = new THREE.Mesh(smileHaloGeo, smileHaloMat);
        djSmileGrp.add(smileTube, smileHalo);
        djSmileGrp.visible = !isAriesTourist;
        djSmileMat.userData = { haloMat: smileHaloMat, maskMat: isAriesTourist ? null : djMaskMat };

        // Sculpted Curved Front Nose Bumper Fascia (ARIES DEVIANT FORM, Pearl-White Kerala White King, or Black/Yellow Mass DJ!)
        var djBumperMat = isAriesTourist
          ? getMat("glb_bus_aries_front_bumper_mat_v2", function () {
              var at = makeAriesFrontBumperTex();
              return new THREE.MeshPhysicalMaterial({
                map: at,
                roughness: 0.14,
                metalness: 0.36,
                clearcoat: 1.0,
                clearcoatRoughness: 0.04,
                envMapIntensity: 2.35
              });
            })
          : (isKeralaWhiteDj
            ? getMat("glb_bus_kwking_front_bumper_mat_v7", function () {
                var wt = makeKeralaWhiteFrontBumperTex();
                return new THREE.MeshStandardMaterial({
                  map: wt,
                  emissive: 0x38bdf8,
                  emissiveMap: wt,
                  emissiveIntensity: 0.14,
                  roughness: 0.12,
                  metalness: 0.10
                });
              })
            : getMat("glb_bus_dj_front_bumper_mat_v4", function () {
                var bt = makeDjMassFrontBumperTex();
                return new THREE.MeshStandardMaterial({
                  map: bt,
                  emissive: 0xfacc15,
                  emissiveMap: bt,
                  emissiveIntensity: 0.28,
                  roughness: 0.16,
                  metalness: 0.34
                });
              }));
        var djNosePanel = new THREE.Mesh(
          isAriesTourist
            ? getGeo("glb_bus_aries_bumper_curved_v2", function () {
                // Compound-curved sculpted aerodynamic front nose bowing forward +0.095m at center!
                var g = new THREE.PlaneGeometry(2.16, 1.24, 20, 6);
                var pa = g.attributes.position;
                for (var bi = 0; bi < pa.count; bi++) {
                  var bnx = pa.getX(bi) / 1.08;
                  var bny = pa.getY(bi) / 0.62;
                  var horizBow = (1 - bnx * bnx) * 0.088;
                  var chinKick = bny < -0.35 ? (-0.35 - bny) * 0.045 : 0;
                  pa.setZ(bi, horizBow + chinKick);
                }
                g.computeVertexNormals();
                return g;
              })
            : (isKeralaWhiteDj
              ? getGeo("glb_bus_kwking_bumper_curved_v7", function () {
                  var g = new THREE.PlaneGeometry(2.14, 1.24, 16, 4);
                  var pa = g.attributes.position;
                  for (var bi = 0; bi < pa.count; bi++) {
                    var bnx = pa.getX(bi) / 1.07;
                    pa.setZ(bi, (1 - bnx * bnx) * 0.032);
                  }
                  g.computeVertexNormals();
                  return g;
                })
              : getGeo("glb_bus_dj_bumper_curved_v4", function () {
                  var g = new THREE.PlaneGeometry(2.14, 0.88, 16, 4);
                  var pa = g.attributes.position;
                  for (var bi = 0; bi < pa.count; bi++) {
                    var bnx = pa.getX(bi) / 1.07;
                    pa.setZ(bi, (1 - bnx * bnx) * 0.095);
                  }
                  g.computeVertexNormals();
                  return g;
                })),
          djBumperMat
        );
        djNosePanel.position.set(0, isKeralaWhiteDj ? 0.88 : 0.74, isAriesTourist ? 6.136 : (isKeralaWhiteDj ? 6.120 : 5.268));
        djNosePanel.rotation.x = isKeralaWhiteDj ? -0.012 : -0.04;
        interior.add(djEyesMesh, djSmileGrp, djNosePanel);
      } else if (isSheruTravels) {
        // Modernized Low-Slung Glossy Obsidian Nose Deck + Full-Width Electric-Blue/Ice-White LED Horizon Blade + 3D Raised Gold Crowned Lion Medallion!
        var sheruBlueLedMat = getMat("sheru_bus_elec_blue_led", function () { return new THREE.MeshBasicMaterial({ color: 0x3b82f6 }); });
        var sheruIceBlueMat = getMat("sheru_bus_ice_blue_led", function () { return new THREE.MeshBasicMaterial({ color: 0xbfdbfe }); });
        var sheruGoldLedMat = getMat("sheru_bus_gold_led", function () { return new THREE.MeshBasicMaterial({ color: 0xfbbf24 }); });

        var sheruNosePanel = new THREE.Mesh(
          getGeo("glb_bus_sheru_nose_panel_v4", function () { return new THREE.BoxGeometry(2.04, 0.30, 0.064); }),
          glossBlackMat
        );
        sheruNosePanel.position.set(0, 0.99, 5.288);
        sheruNosePanel.rotation.x = -0.08;

        // Sleek Full-Width Electric-Blue & Ice-White LED Horizon Blade connecting the Quad-Projector Matrix Headlights!
        var sheruBlueBar = new THREE.Mesh(
          getGeo("glb_bus_sheru_blue_bar_v4", function () { return new THREE.BoxGeometry(1.68, 0.024, 0.036); }),
          sheruIceBlueMat
        );
        sheruBlueBar.position.set(0, 0.89, 5.335);
        var sheruBlueGlow = new THREE.Mesh(
          getGeo("glb_bus_sheru_blue_glow_v4", function () { return new THREE.BoxGeometry(1.74, 0.044, 0.022); }),
          sheruBlueLedMat
        );
        sheruBlueGlow.position.set(0, 0.89, 5.328);

        // Raised 3D obsidian disc + glowing gold crowned roaring lion medallion dead-center on the sleek front nose!
        var crestDisc = new THREE.Mesh(
          getGeo("glb_bus_sheru_crest_disc_v4", function () {
            var g = new THREE.CylinderGeometry(0.155, 0.165, 0.038, 22);
            g.rotateX(Math.PI / 2);
            return g;
          }),
          glossBlackMat
        );
        crestDisc.position.set(0, 0.93, 5.332);
        var crestRing = new THREE.Mesh(
          getGeo("glb_bus_sheru_crest_ring_v4", function () { return new THREE.TorusGeometry(0.158, 0.011, 8, 24); }),
          sheruGoldLedMat
        );
        crestRing.position.set(0, 0.93, 5.348);
        var crestMat = getMat("glb_bus_sheru_front_crest_mat", function () {
          return new THREE.MeshBasicMaterial({ map: makeSheruTravelsFrontCrestTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var crestFace = new THREE.Mesh(
          getGeo("glb_bus_sheru_crest_face_v4", function () { return new THREE.PlaneGeometry(0.35, 0.35); }),
          crestMat
        );
        crestFace.position.set(0, 0.955, 5.358);
        crestFace.renderOrder = 6;
        interior.add(sheruNosePanel, sheruBlueGlow, sheruBlueBar, crestDisc, crestRing, crestFace);
      } else if (isPrivateVolvo) {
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
        // AUTHENTIC TNSTC 152 ECR GOVERNMENT LOCAL BUS FRONT GRAPHICS & POO MAALAI
        // Lower windshield TNSTC sticker + yellow Tamil band, Ashok Leyland Viking
        // nose emblem, and authentic 3D Yellow-Orange Marigold & Green Leaf Garland!
        // =====================================================================
        var ylLowerMat = getMat("glb_bus_ws_lower_yloc_v3", function () {
          return new THREE.MeshBasicMaterial({ map: makeYellowLocalWindshieldLowerTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var ylLower = new THREE.Mesh(
          getGeo("glb_bus_ws_lower_yloc_geo_v4", function () {
            var g = new THREE.PlaneGeometry(1.88, 0.48, 12, 1);
            var pa = g.attributes.position;
            for (var li = 0; li < pa.count; li++) {
              var lnx = pa.getX(li) / 0.97;
              pa.setZ(li, (1 - lnx * lnx) * 0.075);
            }
            g.computeVertexNormals();
            return g;
          }),
          ylLowerMat
        );
        ylLower.position.set(0, 1.56, 4.432);
        ylLower.rotation.x = -0.205;
        ylLower.renderOrder = 5;

        // Ashok Leyland circular chrome "L" + ASHOK LEYLAND + VIKING badge curved flush onto sculpted yellow nose!
        var ylNoseMat = getMat("glb_bus_yloc_nose_badge_v3", function () {
          return new THREE.MeshBasicMaterial({ map: makeYellowLocalNoseBadgeTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
        });
        var ylNoseBadge = new THREE.Mesh(
          getGeo("glb_bus_yloc_nose_badge_geo_v4", function () {
            var g = new THREE.PlaneGeometry(1.52, 0.30, 14, 1);
            var pa = g.attributes.position;
            for (var ni = 0; ni < pa.count; ni++) {
              var nvx = pa.getX(ni);
              var nnx = Math.min(1, Math.abs(nvx) / 1.09);
              pa.setZ(ni, -(nnx * nnx * 0.115 + Math.pow(nnx, 4) * 0.075));
            }
            g.computeVertexNormals();
            return g;
          }),
          ylNoseMat
        );
        ylNoseBadge.position.set(0, 1.09, 4.638);
        ylNoseBadge.renderOrder = 5;

        // Authentic 3D Yellow & Orange Marigold Flower Garland (Poo Maalai) draped cleanly around TN 32 / N 5092 front plate!
        var garlandGrp = new THREE.Group();
        var marigoldYMat = getMat("glb_bus_marigold_y", function () { return new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.72, metalness: 0.02 }); });
        var marigoldOMat = getMat("glb_bus_marigold_o", function () { return new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72, metalness: 0.02 }); });
        var marigoldGMat = getMat("glb_bus_marigold_g", function () { return new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78, metalness: 0.02 }); });
        var flowerGeo = getGeo("glb_bus_marigold_puff", function () { return new THREE.SphereGeometry(0.032, 7, 6); });
        for (var fi = 0; fi <= 18; fi++) {
          var ft = (fi / 18) * 2 - 1; // -1 .. +1
          var fx = ft * 0.24;
          var fy = 0.64 - (1 - ft * ft) * 0.34;
          var fz = 4.680 + (1 - Math.abs(ft)) * 0.014;
          var fMat = fi % 6 === 0 ? marigoldGMat : (fi % 2 === 0 ? marigoldYMat : marigoldOMat);
          var fl = new THREE.Mesh(flowerGeo, fMat);
          fl.position.set(fx, fy, fz);
          fl.scale.set(1.0, 0.92, 0.78);
          garlandGrp.add(fl);
        }
        // Center hanging floral tassel at bottom of U-garland
        var tassel = new THREE.Mesh(flowerGeo, marigoldOMat);
        tassel.position.set(0, 0.255, 4.690);
        tassel.scale.set(1.12, 1.38, 0.85);
        garlandGrp.add(tassel);

        interior.add(ylLower, ylNoseBadge, garlandGrp);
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
      if (!isPrivateVolvo && !isLocalGovBus && !isSheruTravels) {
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

      var sheruBlueHlMat = getMat("sheru_bus_hl_blue", function () { return new THREE.MeshBasicMaterial({ color: 0x3b82f6 }); });
      var sheruIceDrlMat = getMat("sheru_bus_drl_ice", function () { return new THREE.MeshBasicMaterial({ color: 0xbfdbfe }); });
      var sheruGoldTrimMat = getMat("sheru_bus_gold_trim_led", function () { return new THREE.MeshBasicMaterial({ color: 0xfbbf24 }); });

      for (var ls = -1; ls <= 1; ls += 2) {
        var hlGrp = new THREE.Group();
        if (isAriesTourist && djNeonMats) {
          // ARIES TOURIST ("DEVIANT FORM"): Commanding Swept-Back Gloss-Black Headlamps + Bold White V-Boomerang DRL + Triple Stepped Bi-LED Projectors + Sculpted Lower Fog DRL Blades!
          hlGrp.position.set(ls * 0.75, 0.90, 6.185);
          hlGrp.rotation.set(0, ls * 0.18, ls * 0.14);
          var ariesPureWhiteMat = getMat("glb_bus_aries_pure_drl_v2", function () { return new THREE.MeshBasicMaterial({ color: 0xffffff }); });
          var ariesIceWhiteMat = getMat("glb_bus_aries_ice_drl_v2", function () { return new THREE.MeshBasicMaterial({ color: 0xe6f6ff }); });
          var ariesHlHousingGeo = getGeo("glb_bus_aries_hl_pod_v2_" + (ls > 0 ? "R" : "L"), function () {
            var sh = new THREE.Shape();
            sh.moveTo(-ls * 0.30, -0.105);
            sh.lineTo(ls * 0.28, -0.048);
            sh.lineTo(ls * 0.32, 0.112);
            sh.lineTo(-ls * 0.08, 0.120);
            sh.lineTo(-ls * 0.31, 0.022);
            sh.closePath();
            return new THREE.ExtrudeGeometry(sh, { depth: 0.068, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.010, bevelSegments: 2 });
          });
          var ariesHlPod = new THREE.Mesh(ariesHlHousingGeo, glossBlackMat);
          ariesHlPod.position.z = -0.028;

          // Razor-sharp continuous pure-white V-boomerang LED DRL wrapping outer & lower headlight edge
          var ariesDrlCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-ls * 0.28, 0.032, 0.046),
            new THREE.Vector3(ls * 0.04, 0.098, 0.048),
            new THREE.Vector3(ls * 0.30, 0.098, 0.046),
            new THREE.Vector3(ls * 0.26, -0.046, 0.046),
            new THREE.Vector3(-ls * 0.27, -0.092, 0.046)
          ]);
          var ariesDrlBoom = new THREE.Mesh(
            getGeo("glb_bus_aries_drl_boom_v2_" + (ls > 0 ? "R" : "L"), function () { return new THREE.TubeGeometry(ariesDrlCurve, 24, 0.019, 6, false); }),
            ariesPureWhiteMat
          );

          // Triple large stepped circular Bi-LED projector pods (exact video match!)
          var ariesProjRingGeo = getGeo("glb_bus_aries_proj_ring_v2", function () { return new THREE.TorusGeometry(0.054, 0.010, 8, 18); });
          var ariesProjCoreGeo = getGeo("glb_bus_aries_proj_core_v2", function () {
            var g = new THREE.CylinderGeometry(0.040, 0.040, 0.038, 14);
            g.rotateX(Math.PI / 2);
            return g;
          });
          var ariesHlFlareTex = makeLedFlareTex();
          [
            { x: -0.16, y: -0.024 },
            { x: -0.01, y: 0.008 },
            { x: 0.14, y: 0.038 }
          ].forEach(function (pp, pIdx) {
            var ring = new THREE.Mesh(ariesProjRingGeo, M.chrome);
            ring.position.set(ls * pp.x, pp.y, 0.046);
            var core = new THREE.Mesh(ariesProjCoreGeo, pIdx === 1 ? ariesPureWhiteMat : ariesIceWhiteMat);
            core.position.set(ls * pp.x, pp.y, 0.036);
            hlGrp.add(ring, core);
            var fMat = new THREE.SpriteMaterial({
              map: ariesHlFlareTex,
              color: 0xf0f9ff,
              transparent: true,
              opacity: 0.42,
              blending: THREE.AdditiveBlending,
              depthWrite: false
            });
            var fSpr = new THREE.Sprite(fMat);
            fSpr.position.set(ls * pp.x, pp.y, 0.068);
            fSpr.scale.set(0.24 / kwWidthScale, 0.24, 1);
            hlGrp.add(fSpr);
            kwFlareSpritesGlobal.push({ sprite: fSpr, mat: fMat, phase: pIdx * 0.5, baseScale: 0.24, baseOp: 0.42, isHeadlight: true, colorIdx: -1 });
          });

          // Sculpted lower bumper L-shaped pure-white LED fog DRL blade inside lower dark pocket!
          var ariesFogBlade = new THREE.Mesh(
            getGeo("glb_bus_aries_fog_blade_v2", function () { return new THREE.BoxGeometry(0.26, 0.034, 0.034); }),
            ariesPureWhiteMat
          );
          ariesFogBlade.position.set(ls * 0.02, -0.37, 0.044);
          var ariesFogCorner = new THREE.Mesh(
            getGeo("glb_bus_aries_fog_corner_v2", function () { return new THREE.BoxGeometry(0.034, 0.13, 0.034); }),
            ariesPureWhiteMat
          );
          ariesFogCorner.position.set(ls * 0.14, -0.32, 0.044);
          hlGrp.add(ariesHlPod, ariesDrlBoom, ariesFogBlade, ariesFogCorner);
        } else if (isKeralaWhiteDj && djNeonMats) {
          // KERALA WHITE DJ KING: Modern Swept-Back Matrix Bi-LED + Glowing White/Cyan Boomerang DRL Headlights + Circular Optical Flares!
          hlGrp.position.set(ls * 0.74, 0.86, 6.135);
          hlGrp.rotation.set(0, ls * 0.16, ls * 0.10);
          var kwPureWhiteMat = getMat("glb_bus_dj_pure_drl_v4", function () { return new THREE.MeshBasicMaterial({ color: 0xffffff }); });
          var kwCyanDrlMat = getMat("glb_bus_kw_cyan_drl_v7", function () { return new THREE.MeshBasicMaterial({ color: 0x38bdf8 }); });
          var kwHlHousingGeo = getGeo("glb_bus_kw_hl_blade_v7_" + (ls > 0 ? "R" : "L"), function () {
            var sh = new THREE.Shape();
            sh.moveTo(-ls * 0.29, -0.068);
            sh.quadraticCurveTo(0, -0.088, ls * 0.28, -0.020);
            sh.quadraticCurveTo(ls * 0.31, 0.065, ls * 0.18, 0.092);
            sh.quadraticCurveTo(-ls * 0.08, 0.082, -ls * 0.30, 0.018);
            sh.closePath();
            return new THREE.ExtrudeGeometry(sh, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
          });
          var kwHlPod = new THREE.Mesh(kwHlHousingGeo, glossBlackMat);
          kwHlPod.position.z = -0.022;
          var kwDrlCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-ls * 0.28, -0.056, 0.036),
            new THREE.Vector3(-ls * 0.02, -0.064, 0.038),
            new THREE.Vector3(ls * 0.26, -0.006, 0.036),
            new THREE.Vector3(ls * 0.24, 0.068, 0.034)
          ]);
          var kwDrlBoom = new THREE.Mesh(
            getGeo("glb_bus_kw_drl_boom_v7_" + (ls > 0 ? "R" : "L"), function () { return new THREE.TubeGeometry(kwDrlCurve, 18, 0.015, 6, false); }),
            kwPureWhiteMat
          );
          var kwUpperBrowCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-ls * 0.27, 0.032, 0.035),
            new THREE.Vector3(0, 0.072, 0.036),
            new THREE.Vector3(ls * 0.22, 0.082, 0.034)
          ]);
          var kwUpperBrow = new THREE.Mesh(
            getGeo("glb_bus_kw_drl_brow_v7_" + (ls > 0 ? "R" : "L"), function () { return new THREE.TubeGeometry(kwUpperBrowCurve, 14, 0.011, 6, false); }),
            kwCyanDrlMat
          );
          var kwRingGeo = getGeo("glb_bus_kw_matrix_ring_v7", function () { return new THREE.TorusGeometry(0.038, 0.008, 8, 16); });
          var kwCoreGeo = getGeo("glb_bus_kw_matrix_core_v7", function () {
            var g = new THREE.CylinderGeometry(0.026, 0.026, 0.034, 12);
            g.rotateX(Math.PI / 2);
            return g;
          });
          var kwHlFlareTex = makeLedFlareTex();
          [-0.145, -0.015, 0.115].forEach(function (px, pIdx) {
            var ring = new THREE.Mesh(kwRingGeo, pIdx === 1 ? djNeonMats[0] : M.chrome);
            ring.position.set(ls * px, 0.008, 0.034);
            var core = new THREE.Mesh(kwCoreGeo, kwPureWhiteMat);
            core.position.set(ls * px, 0.008, 0.026);
            hlGrp.add(ring, core);
            if (pIdx !== 1) {
              var fMat = new THREE.SpriteMaterial({
                map: kwHlFlareTex,
                color: pIdx === 0 ? 0xe0f2fe : 0xffffff,
                transparent: true,
                opacity: 0.78,
                blending: THREE.AdditiveBlending,
                depthWrite: false
              });
              var fSpr = new THREE.Sprite(fMat);
              fSpr.position.set(ls * px, 0.008, 0.058);
              fSpr.scale.set(0.36 / kwWidthScale, 0.36, 1);
              hlGrp.add(fSpr);
              kwFlareSpritesGlobal.push({ sprite: fSpr, mat: fMat, phase: pIdx * 0.7, baseScale: 0.36, baseOp: 0.74, isHeadlight: true, colorIdx: -1 });
            }
          });
          hlGrp.add(kwHlPod, kwDrlBoom, kwUpperBrow);
        } else if (isAnyKeralaDj && djNeonMats) {
          // KERALA MASS DJ: Sleek Swept-Back Razor LED DRL Boomerang Headlights + Twin Chrome Projector Lenses (exact video match!)
          hlGrp.position.set(ls * 0.72, 0.82, 5.292);
          hlGrp.rotation.set(0, ls * 0.22, ls * 0.14);
          var djHlHousingGeo = getGeo("glb_bus_dj_hl_blade_v4_" + (ls > 0 ? "R" : "L"), function () {
            var sh = new THREE.Shape();
            sh.moveTo(-ls * 0.26, -0.055);
            sh.quadraticCurveTo(0, -0.075, ls * 0.26, -0.015);
            sh.quadraticCurveTo(ls * 0.28, 0.055, ls * 0.16, 0.078);
            sh.quadraticCurveTo(-ls * 0.08, 0.068, -ls * 0.27, 0.012);
            sh.closePath();
            return new THREE.ExtrudeGeometry(sh, { depth: 0.046, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
          });
          var djHlPod = new THREE.Mesh(djHlHousingGeo, glossBlackMat);
          djHlPod.position.z = -0.022;
          var djPureWhiteMat = getMat("glb_bus_dj_pure_drl_v4", function () { return new THREE.MeshBasicMaterial({ color: 0xffffff }); });
          var djDrlCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-ls * 0.25, -0.048, 0.036),
            new THREE.Vector3(-ls * 0.02, -0.054, 0.038),
            new THREE.Vector3(ls * 0.24, -0.004, 0.036),
            new THREE.Vector3(ls * 0.22, 0.058, 0.034)
          ]);
          var djDrlBoom = new THREE.Mesh(
            getGeo("glb_bus_dj_drl_boom_v4_" + (ls > 0 ? "R" : "L"), function () { return new THREE.TubeGeometry(djDrlCurve, 16, 0.014, 6, false); }),
            djPureWhiteMat
          );
          var djRingGeo = getGeo("glb_bus_dj_angel_ring_v4", function () { return new THREE.TorusGeometry(0.038, 0.008, 8, 16); });
          var djCoreGeo = getGeo("glb_bus_dj_angel_core_v4", function () {
            var g = new THREE.CylinderGeometry(0.026, 0.026, 0.032, 12);
            g.rotateX(Math.PI / 2);
            return g;
          });
          [-0.085, 0.065].forEach(function (px, pIdx) {
            var ring = new THREE.Mesh(djRingGeo, pIdx === 0 ? djNeonMats[1] : M.chrome);
            ring.position.set(ls * px, 0.008, 0.034);
            var core = new THREE.Mesh(djCoreGeo, sheruIceDrlMat);
            core.position.set(ls * px, 0.008, 0.026);
            hlGrp.add(ring, core);
          });
          hlGrp.add(djHlPod, djDrlBoom);
        } else if (isSheruTravels) {
          // Modernized Quad-Projector Matrix Electric-Blue LED Headlights + Razor-Sharp C-DRL Blade + Glowing Gold Eyebrow!
          hlGrp.position.set(ls * 0.74, 0.85, 5.275);
          hlGrp.rotation.set(0, ls * 0.18, ls * 0.09);
          var shHlPod = new THREE.Mesh(
            getGeo("glb_bus_sheru_hlpod_v4", function () { return new THREE.BoxGeometry(0.50, 0.20, 0.08); }),
            glossBlackMat
          );
          // 4 horizontal crystal Matrix LED projector lenses + ice-blue cores
          var shProjGeo = getGeo("glb_bus_sheru_proj_v4", function () {
            var g = new THREE.CylinderGeometry(0.038, 0.038, 0.04, 12);
            g.rotateX(Math.PI / 2);
            return g;
          });
          var shCoreGeo = getGeo("glb_bus_sheru_pcore_v4", function () {
            var g = new THREE.CylinderGeometry(0.020, 0.020, 0.046, 10);
            g.rotateX(Math.PI / 2);
            return g;
          });
          [-0.165, -0.055, 0.055, 0.165].forEach(function (px) {
            var pRing = new THREE.Mesh(shProjGeo, sheruBlueHlMat);
            pRing.position.set(px, 0.0, 0.032);
            var pCore = new THREE.Mesh(shCoreGeo, sheruIceDrlMat);
            pCore.position.set(px, 0.0, 0.036);
            hlGrp.add(pRing, pCore);
          });
          // Sharp electric-blue C-shaped DRL framing the quad Matrix projectors
          var shDrlTop = new THREE.Mesh(getGeo("glb_bus_sheru_drl_h_v4", function () { return new THREE.BoxGeometry(0.48, 0.020, 0.038); }), sheruIceDrlMat);
          shDrlTop.position.set(0, 0.086, 0.036);
          var shDrlBot = new THREE.Mesh(getGeo("glb_bus_sheru_drl_h_v4", function () { return new THREE.BoxGeometry(0.48, 0.020, 0.038); }), sheruBlueHlMat);
          shDrlBot.position.set(0, -0.086, 0.036);
          var shDrlOut = new THREE.Mesh(getGeo("glb_bus_sheru_drl_v_v4", function () { return new THREE.BoxGeometry(0.024, 0.19, 0.038); }), sheruIceDrlMat);
          shDrlOut.position.set(ls * 0.23, 0, 0.036);
          // Glowing Gold eyebrow piping right above headlight bezel
          var shGoldBrow = new THREE.Mesh(getGeo("glb_bus_sheru_gbrow_v4", function () { return new THREE.BoxGeometry(0.52, 0.022, 0.036); }), sheruGoldTrimMat);
          shGoldBrow.position.set(0, 0.114, 0.032);
          hlGrp.add(shHlPod, shDrlTop, shDrlBot, shDrlOut, shGoldBrow);
        } else if (isCovaiBlue) {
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
          // Authentic Ashok Leyland Viking curved swept teardrop charcoal bezel hugging the rounded front corners!
          hlGrp.position.set(ls * 0.76, 0.72, 4.552);
          hlGrp.rotation.set(0, ls * 0.25, ls * 0.08);
          var ylPodGeo = getGeo("glb_bus_yloc_hlpod_v3_" + (ls > 0 ? "R" : "L"), function () {
            var hs = new THREE.Shape();
            // Swept teardrop mask: rounded narrower inner nose, sweeping softly wider & upward toward outer cheek!
            hs.moveTo(-ls * 0.19, -0.075);
            hs.quadraticCurveTo(0, -0.105, ls * 0.19, -0.065);
            hs.quadraticCurveTo(ls * 0.235, -0.02, ls * 0.225, 0.070);
            hs.quadraticCurveTo(ls * 0.18, 0.112, ls * 0.04, 0.095);
            hs.quadraticCurveTo(-ls * 0.14, 0.082, -ls * 0.215, 0.025);
            hs.quadraticCurveTo(-ls * 0.23, -0.04, -ls * 0.19, -0.075);
            hs.closePath();
            return new THREE.ExtrudeGeometry(hs, {
              depth: 0.048,
              bevelEnabled: true,
              bevelThickness: 0.012,
              bevelSize: 0.010,
              bevelSegments: 3,
              curveSegments: 14
            });
          });
          var ylPod = new THREE.Mesh(ylPodGeo, glossBlackMat);
          ylPod.position.z = -0.024;
          var ylRingGeo = getGeo("glb_bus_yloc_hlring_v2", function () { return new THREE.TorusGeometry(0.056, 0.009, 6, 16); });
          var ylEyeIn = new THREE.Mesh(hlProjGeo, M.headlight);
          ylEyeIn.position.set(-ls * 0.11, -0.012, 0.026);
          var ylRingIn = new THREE.Mesh(ylRingGeo, M.chrome);
          ylRingIn.position.set(-ls * 0.11, -0.012, 0.036);
          var ylEyeOut = new THREE.Mesh(hlProjGeo, M.headlight);
          ylEyeOut.position.set(ls * 0.025, 0.004, 0.026);
          var ylRingOut = new THREE.Mesh(ylRingGeo, M.chrome);
          ylRingOut.position.set(ls * 0.025, 0.004, 0.036);
          var ylTurnLens = new THREE.Mesh(
            getGeo("glb_bus_yloc_turn_v3", function () {
              var g = new THREE.CylinderGeometry(0.046, 0.046, 0.032, 12);
              g.rotateX(Math.PI / 2);
              return g;
            }),
            M.amberLight
          );
          ylTurnLens.scale.set(0.88, 1.18, 1);
          ylTurnLens.position.set(ls * 0.148, 0.018, 0.026);
          hlGrp.add(ylPod, ylEyeIn, ylRingIn, ylEyeOut, ylRingOut, ylTurnLens);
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

        // Lower bumper fog lamps: Twin Optical LED Fog Pods + Glowing Cyan/Gold Slash DRLs on Kerala White DJ!
        if (isKeralaWhiteDj && djNeonMats) {
          var kwFogGrp = new THREE.Group();
          kwFogGrp.position.set(ls * 0.78, 0.48, 6.142);
          kwFogGrp.rotation.y = ls * 0.18;
          var kwFogFlareTex = makeLedFlareTex();
          var kwFogPureMat = getMat("glb_bus_dj_pure_drl_v4", function () { return new THREE.MeshBasicMaterial({ color: 0xffffff }); });
          var kwFogPodGeo = getGeo("glb_bus_kw_fog_pod_v7", function () {
            var g = new THREE.CylinderGeometry(0.048, 0.052, 0.036, 14);
            g.rotateX(Math.PI / 2);
            return g;
          });
          var kwFogRingGeo = getGeo("glb_bus_kw_fog_ring_v7", function () { return new THREE.TorusGeometry(0.042, 0.008, 6, 14); });
          var kwFogLensGeo = getGeo("glb_bus_kw_fog_lens_v7", function () { return new THREE.SphereGeometry(0.025, 10, 8); });
          [-0.068, 0.068].forEach(function (fx, fi) {
            var fPod = new THREE.Mesh(kwFogPodGeo, glossBlackMat);
            fPod.position.set(ls * fx, 0, 0);
            var fRing = new THREE.Mesh(kwFogRingGeo, fi === 0 ? djNeonMats[0] : M.chrome);
            fRing.position.set(ls * fx, 0, 0.020);
            var fLn = new THREE.Mesh(kwFogLensGeo, fi === 0 ? kwFogPureMat : sheruGoldTrimMat);
            fLn.scale.set(1, 1, 0.45);
            fLn.position.set(ls * fx, 0, 0.018);
            kwFogGrp.add(fPod, fRing, fLn);
          });
          var kwFogSlash = new THREE.Mesh(
            getGeo("glb_bus_kw_fog_slash_v7", function () { return new THREE.BoxGeometry(0.28, 0.020, 0.024); }),
            djNeonMats[0]
          );
          kwFogSlash.position.set(-ls * 0.08, -0.068, 0.022);
          kwFogSlash.rotation.z = -ls * 0.18;
          var ffMat = new THREE.SpriteMaterial({
            map: kwFogFlareTex,
            color: 0xe0f2fe,
            transparent: true,
            opacity: 0.70,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          var ffSpr = new THREE.Sprite(ffMat);
          ffSpr.position.set(0, 0, 0.048);
          ffSpr.scale.set(0.30 / kwWidthScale, 0.30, 1);
          kwFogGrp.add(kwFogSlash, ffSpr);
          kwFlareSpritesGlobal.push({ sprite: ffSpr, mat: ffMat, phase: ls > 0 ? 0.5 : 0.0, baseScale: 0.28, baseOp: 0.66, isHeadlight: true, colorIdx: -1 });
          interior.add(kwFogGrp);
        } else if (isAnyKeralaDj && djNeonMats) {
          var djFogGrp = new THREE.Group();
          djFogGrp.position.set(ls * 0.78, 0.46, 5.298);
          djFogGrp.rotation.y = ls * 0.22;
          var djFogRing = new THREE.Mesh(fogBezelGeo, M.chrome);
          djFogRing.scale.setScalar(0.82);
          djFogRing.position.set(0, 0, 0.024);
          var djFogBulb = new THREE.Mesh(fogLensGeo, sheruIceDrlMat);
          djFogBulb.scale.setScalar(0.74);
          djFogBulb.position.set(0, 0, 0.018);
          var djFogSlash = new THREE.Mesh(
            getGeo("glb_bus_dj_fog_slash_v4", function () { return new THREE.BoxGeometry(0.26, 0.020, 0.024); }),
            djNeonMats[1]
          );
          djFogSlash.position.set(-ls * 0.14, -0.055, 0.022);
          djFogSlash.rotation.z = -ls * 0.22;
          djFogGrp.add(djFogRing, djFogBulb, djFogSlash);
          interior.add(djFogGrp);
        } else if (isSheruTravels) {
          var shFogGrp = new THREE.Group();
          shFogGrp.position.set(ls * 0.75, 0.49, 5.285);
          shFogGrp.rotation.y = ls * 0.18;
          var shFogBack = new THREE.Mesh(getGeo("glb_bus_sheru_fback_v4", function () { return new THREE.BoxGeometry(0.38, 0.22, 0.055); }), glossBlackMat);
          var shFogTopGold = new THREE.Mesh(getGeo("glb_bus_sheru_fg_h_v4", function () { return new THREE.BoxGeometry(0.40, 0.022, 0.042); }), sheruGoldTrimMat);
          shFogTopGold.position.set(0, 0.114, 0.022);
          shFogTopGold.rotation.z = ls * 0.11;
          var shFogBotGold = new THREE.Mesh(getGeo("glb_bus_sheru_fg_h_v4", function () { return new THREE.BoxGeometry(0.40, 0.022, 0.042); }), sheruGoldTrimMat);
          shFogBotGold.position.set(0, -0.114, 0.022);
          shFogBotGold.rotation.z = -ls * 0.08;
          var shFogInGold = new THREE.Mesh(getGeo("glb_bus_sheru_fg_v_v4", function () { return new THREE.BoxGeometry(0.022, 0.23, 0.042); }), sheruGoldTrimMat);
          shFogInGold.position.set(-ls * 0.19, 0, 0.022);
          shFogInGold.rotation.z = -ls * 0.24;
          var shFogHalo = new THREE.Mesh(fogBezelGeo, sheruBlueHlMat);
          shFogHalo.position.set(0, 0, 0.034);
          var shFogBulb = new THREE.Mesh(fogLensGeo, sheruIceDrlMat);
          shFogBulb.position.set(0, 0, 0.026);
          shFogGrp.add(shFogBack, shFogTopGold, shFogBotGold, shFogInGold, shFogHalo, shFogBulb);
          interior.add(shFogGrp);
        } else if (isPrivateVolvo) {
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
          fogBez.position.set(ls * (isYellowLocal ? 0.72 : 0.82), 0.46, isYellowLocal ? 4.568 : 4.525);
          fogBez.rotation.y = ls * (isYellowLocal ? 0.22 : 0.14);
          var fogLen = new THREE.Mesh(fogLensGeo, M.headlight);
          fogLen.position.set(ls * (isYellowLocal ? 0.72 : 0.82), 0.46, isYellowLocal ? 4.558 : 4.515);
          fogLen.rotation.y = ls * (isYellowLocal ? 0.22 : 0.14);
          interior.add(fogBez, fogLen);
        }

        // Outer front & rear roof clearance lights (Kerala DJ coaches place dedicated forehead bullet arrays!)
        if (!isAnyKeralaDj) {
          var rMk = new THREE.Mesh(
            (isPrivateVolvo || isSheruTravels)
              ? getGeo("priv_bus_roof_pod", function () { return new THREE.BoxGeometry(0.18, 0.068, 0.06); })
              : roofMarkerGeo,
            isSheruTravels ? sheruGoldTrimMat : (isPrivateVolvo ? privIceWhiteMat : M.amberLight)
          );
          rMk.position.set(ls * (isSheruTravels ? 0.80 : 0.78), isSheruTravels ? 3.47 : (isYellowLocal ? 2.97 : 2.94), isSheruTravels ? 4.86 : (isYellowLocal ? 4.21 : 4.17));
          if (isYellowLocal) rMk.rotation.y = ls * 0.16;
          interior.add(rMk);
        }
        if (!isYellowLocal) {
          var rearMk = new THREE.Mesh(roofMarkerGeo, M.taillight);
          rearMk.position.set(ls * (isSheruTravels ? 0.82 : 0.78), isKeralaWhiteDj ? 3.85 : (isSheruTravels ? 3.47 : 2.95), isKeralaWhiteDj ? -5.86 : (isSheruTravels ? -5.26 : -4.56));
          interior.add(rearMk);
        }

        // Authentic Wing Mirrors:
        if (isLocalGovBus) {
          var mirGrp = new THREE.Group();
          var isElephantArm = isYellowLocal && ls < 0; // Driver side (-X) curved top-overhang arm matching SIDE & 3/4 VIEW!
          var mirOutX = ls * (isElephantArm ? 1.29 : 1.25);
          var mirZ = (ls > 0 && isCovaiBlue) ? 4.46 : (isElephantArm ? 4.46 : 4.30);
          var topArm = new THREE.Mesh(tubArmTopGeo, glossBlackMat);
          topArm.position.set(ls * 1.15, isElephantArm ? 2.74 : 2.66, mirZ - 0.10);
          topArm.rotation.set(isElephantArm ? 0.42 : 0.22, 0, ls * -1.28);
          var vertArm = new THREE.Mesh(tubArmVertGeo, glossBlackMat);
          vertArm.position.set(mirOutX, 2.46, mirZ);
          var botArm = new THREE.Mesh(tubArmBotGeo, glossBlackMat);
          botArm.position.set(ls * 1.15, 2.18, mirZ - 0.08);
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
          mGlass.position.set(ls * (isAnyKeralaDj ? 1.28 : (isSheruTravels ? 1.22 : 1.18)), isKeralaWhiteDj ? 2.78 : (isAnyKeralaDj ? 2.48 : (isSheruTravels ? 2.74 : 2.34)), isKeralaWhiteDj ? 6.03 : (isAnyKeralaDj ? 5.22 : (isSheruTravels ? 5.005 : 4.30)));
          mGlass.rotation.y = ls * -0.14;
          if (isAnyKeralaDj) {
            // Iconic Kerala Tourist Coach Sculpted "Rabbit-Ear" Aero Wing Mirrors (Pearl-White on Kerala White DJ, Gloss-Black on Mass DJ!)
            var mYOff = isKeralaWhiteDj ? 0.44 : 0.0;
            var mZOff = isKeralaWhiteDj ? 0.82 : 0.0;
            var djMirCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(ls * 1.04, 2.72 + mYOff, 4.92 + mZOff),
              new THREE.Vector3(ls * 1.24, 2.84 + mYOff, 5.10 + mZOff),
              new THREE.Vector3(ls * 1.30, 2.74 + mYOff, 5.26 + mZOff),
              new THREE.Vector3(ls * 1.29, 2.54 + mYOff, 5.26 + mZOff)
            ]);
            var djMirArm = new THREE.Mesh(
              getGeo((isKeralaWhiteDj ? "kw_white_rabbit_arm_v7_" : "dj_bus_rabbit_arm_v4_") + (ls > 0 ? "R" : "L"), function () { return new THREE.TubeGeometry(djMirCurve, 14, isKeralaWhiteDj ? 0.030 : 0.026, 8, false); }),
              (isKeralaWhiteDj && !isAriesTourist) ? busRedPaintMat : glossBlackMat
            );
            var djMirHead = new THREE.Mesh(
              getGeo(isKeralaWhiteDj ? "kw_white_rabbit_head_v7" : "dj_bus_rabbit_head_v4", function () { return new THREE.BoxGeometry(isKeralaWhiteDj ? 0.14 : 0.13, isKeralaWhiteDj ? 0.42 : 0.36, isKeralaWhiteDj ? 0.095 : 0.085); }),
              (isKeralaWhiteDj && !isAriesTourist) ? busRedPaintMat : glossBlackMat
            );
            djMirHead.position.set(ls * 1.29, 2.48 + mYOff, 5.265 + mZOff);
            djMirHead.rotation.y = ls * -0.12;
            var djMirLed = new THREE.Mesh(
              getGeo("dj_bus_rabbit_led_v4", function () { return new THREE.BoxGeometry(0.024, 0.28, 0.024); }),
              isAriesTourist ? M.amberLight : (djNeonMats ? djNeonMats[0] : M.amberLight)
            );
            djMirLed.position.set(ls * 1.30, 2.48 + mYOff, 5.318 + mZOff);
            if (isKeralaWhiteDj) {
              mGlass.position.set(ls * 1.28, 2.48 + mYOff, 5.210 + mZOff);
            }
            interior.add(djMirArm, djMirHead, djMirLed);
          } else if (isSheruTravels) {
            // High-Mounted Modern Swept Swan-Neck Aero Coach Mirror with FULL 4-Sided Warm-Gold LED Perimeter Blade + Mini Lion Crest!
            var shMCap = new THREE.Mesh(
              getGeo("sheru_bus_mcap_v4", function () { return new THREE.BoxGeometry(0.14, 0.42, 0.10); }),
              glossBlackMat
            );
            shMCap.position.set(ls * 1.23, 2.74, 5.06);
            var shMArm = new THREE.Mesh(
              getGeo("sheru_bus_marm_v4", function () { return new THREE.BoxGeometry(0.32, 0.09, 0.11); }),
              glossBlackMat
            );
            shMArm.position.set(ls * 1.09, 3.00, 4.99);
            shMArm.rotation.z = -ls * 0.24;
            var shMirFrameV = getGeo("sheru_bus_mframe_v_v4", function () { return new THREE.BoxGeometry(0.020, 0.42, 0.022); });
            var shMirFrameH = getGeo("sheru_bus_mframe_h_v4", function () { return new THREE.BoxGeometry(0.14, 0.020, 0.022); });
            var shMirL = new THREE.Mesh(shMirFrameV, sheruGoldTrimMat); shMirL.position.set(ls * 1.17, 2.74, 5.114);
            var shMirR = new THREE.Mesh(shMirFrameV, sheruGoldTrimMat); shMirR.position.set(ls * 1.29, 2.74, 5.114);
            var shMirT = new THREE.Mesh(shMirFrameH, sheruGoldTrimMat); shMirT.position.set(ls * 1.23, 2.94, 5.114);
            var shMirB = new THREE.Mesh(shMirFrameH, sheruGoldTrimMat); shMirB.position.set(ls * 1.23, 2.54, 5.114);
            var shMirCrest = new THREE.Mesh(
              getGeo("sheru_bus_mcrest_geo", function () { return new THREE.PlaneGeometry(0.088, 0.088); }),
              getMat("glb_bus_sheru_front_crest_mat", function () {
                return new THREE.MeshBasicMaterial({ map: makeSheruTravelsFrontCrestTex(), transparent: true, depthWrite: false, side: THREE.FrontSide });
              })
            );
            shMirCrest.position.set(ls * 1.23, 2.78, 5.118);
            shMirCrest.renderOrder = 6;
            interior.add(shMCap, shMArm, shMirL, shMirR, shMirT, shMirB, shMirCrest);
          } else if (isPrivateVolvo) {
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

        // Tall vertical multi-element rear LED taillight cluster (Sheru Travels & TNSTC Yellow Local use bespoke sculpted taillights!)
        if (!isSheruTravels && !isYellowLocal) {
          var rTl = new THREE.Mesh(rearTailGeo, M.taillight);
          rTl.position.set(ls * 0.88, 1.16, -4.648);
          var rAm = new THREE.Mesh(rearAmbGeo, M.amberLight);
          rAm.position.set(ls * 0.88, 0.68, -4.654);
          var rRev = new THREE.Mesh(rearRevGeo, reverseLightMat);
          rRev.position.set(ls * 0.88, 0.84, -4.654);
          interior.add(rTl, rAm, rRev);
        }
      }

      // Rear aerodynamic roof spoiler + glowing high-mount 3rd brake light + glossy engine grille vents + AC louvers (coaches only!)
      if (!isSheruTravels && !isYellowLocal) {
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
      }

      // Commercial yellow South India HSRP plates in crisp black frames (front & rear) + crisp rear fascia board
      var plateText = isAriesTourist ? "KL 07 AR 0001" : (isKeralaWhiteDj ? "KL 07 KW 7777" : (isDjMassCoach ? "KL 07 DJ 7777" : (isSheruTravels ? "TN 01 SH 0001" : (isCovaiBlue ? "TN 38 N 3195" : (isYellowLocal ? "TN 32 N 5092" : "TN 01 AN 6753")))));
      var plateMat = getMat("glb_bus_tn_plate_" + (isAriesTourist ? "kl07ar0001" : (isKeralaWhiteDj ? "kl07kw7777" : (isDjMassCoach ? "kl07dj7777" : (isSheruTravels ? "sh0001" : (isCovaiBlue ? "3195" : (isYellowLocal ? "5092" : "6753")))))), function () {
        return new THREE.MeshBasicMaterial({ map: makePlateTex(plateText, true) });
      });
      var plateFrameGeo = getGeo("glb_bus_pframe", function () { return new THREE.BoxGeometry(0.73, 0.21, 0.024); });
      var plateGeo = getGeo("glb_bus_plate_geo", function () { return new THREE.PlaneGeometry(0.68, 0.17); });
      var fPlateFrame = new THREE.Mesh(
        isYellowLocal ? getGeo("glb_bus_pframe_2line_v1", function () { return new THREE.BoxGeometry(0.38, 0.25, 0.024); }) : plateFrameGeo,
        glossBlackMat
      );
      fPlateFrame.position.set(0, isKeralaWhiteDj ? 0.45 : (isSheruTravels ? 0.43 : (isYellowLocal ? 0.47 : (isCovaiBlue ? 0.50 : 0.54))), isYellowLocal ? 4.662 : (isKeralaWhiteDj ? 6.162 : (isSheruTravels ? 5.318 : (isCovaiBlue ? 4.588 : 4.572))));
      var fPlate = new THREE.Mesh(
        isYellowLocal ? getGeo("glb_bus_plate_2line_v1", function () { return new THREE.PlaneGeometry(0.34, 0.21); }) : plateGeo,
        isYellowLocal
          ? getMat("glb_bus_tn_plate_2line_5092", function () {
              return new THREE.MeshBasicMaterial({ map: makeYellowLocalTwoLinePlateTex("TN 32", "N 5092") });
            })
          : plateMat
      );
      fPlate.position.set(0, isKeralaWhiteDj ? 0.45 : (isSheruTravels ? 0.43 : (isYellowLocal ? 0.47 : (isCovaiBlue ? 0.50 : 0.54))), isYellowLocal ? 4.676 : (isKeralaWhiteDj ? 6.178 : (isSheruTravels ? 5.334 : (isCovaiBlue ? 4.604 : 4.588))));
      if (isAriesTourist) {
        // Clean show-bus DEVIANT FORM front grille with zero yellow plate blocking the sculpted bumper (exact video match!)
        fPlateFrame.visible = false;
        fPlate.visible = false;
      }
      var rPlateFrame = new THREE.Mesh(plateFrameGeo, glossBlackMat);
      rPlateFrame.position.set(0, isSheruTravels ? 0.47 : (isYellowLocal ? 0.44 : 0.58), isYellowLocal ? -4.696 : (isKeralaWhiteDj ? -5.952 : (isSheruTravels ? -5.348 : -4.646)));
      var rPlate = new THREE.Mesh(plateGeo, plateMat);
      rPlate.position.set(0, isSheruTravels ? 0.47 : (isYellowLocal ? 0.44 : 0.58), isYellowLocal ? -4.712 : (isKeralaWhiteDj ? -5.968 : (isSheruTravels ? -5.364 : -4.662)));
      rPlate.rotation.y = Math.PI;
      var rearBadgeMat = isAriesTourist
        ? getMat("glb_bus_rear_badge_aries_v1", function () {
            var rtA = makeAriesRearBadgeTex();
            return new THREE.MeshStandardMaterial({
              map: rtA,
              roughness: 0.16,
              metalness: 0.22
            });
          })
        : (isKeralaWhiteDj
          ? getMat("glb_bus_rear_badge_kwking_v7", function () {
              var rtW = makeKeralaWhiteRearBadgeTex();
              return new THREE.MeshStandardMaterial({
                map: rtW,
                emissive: 0x38bdf8,
                emissiveMap: rtW,
                emissiveIntensity: 0.14,
                roughness: 0.16,
                metalness: 0.12
              });
            })
        : (isDjMassCoach
          ? getMat("glb_bus_rear_badge_djmass_v2", function () {
              var rt = makeDjMassRearBadgeTex();
              return new THREE.MeshStandardMaterial({
                map: rt,
                emissive: 0xfacc15,
                emissiveMap: rt,
                emissiveIntensity: 0.25,
                roughness: 0.22,
                metalness: 0.30
              });
            })
          : (isSheruTravels
            ? getMat("glb_bus_rear_badge_sheru_v3", function () {
                return new THREE.MeshBasicMaterial({ map: makeSheruTravelsRearBadgeTex(), transparent: true, depthWrite: false, alphaTest: 0.02 });
              })
            : (isPrivateVolvo
              ? getMat("glb_bus_rear_badge_private_v3_" + privKey, function () {
                  return new THREE.MeshBasicMaterial({ map: makePrivateVolvoRearBadgeTex(privProf), transparent: true, depthWrite: false, alphaTest: 0.02 });
                })
              : (isCovaiBlue
                ? getMat("glb_bus_rear_badge_covai_v1", function () {
                    return new THREE.MeshBasicMaterial({ map: makeCovaiBlueRearBadgeTex() });
                  })
                : (isYellowLocal
                  ? getMat("glb_bus_rear_badge_yloc_v4", function () {
                      return new THREE.MeshBasicMaterial({ map: makeYellowLocalRearBadgeTex(), transparent: true, depthWrite: false, alphaTest: 0.02 });
                    })
                  : (isVolvoTn
                    ? getMat("glb_bus_rear_badge_volvo_v1", function () {
                        return new THREE.MeshBasicMaterial({ map: makeVolvoTnRearBadgeTex(), transparent: true, depthWrite: false, alphaTest: 0.02 });
                      })
                    : getMat("glb_bus_rear_badge_v3", function () {
                        return new THREE.MeshBasicMaterial({ map: makeSetcRearBadgeTex() });
                      }))))))));
      var rearBadge = new THREE.Mesh(
        isYellowLocal
          ? getGeo("glb_bus_rear_badge_yloc_geo_v5", function () {
              var g = new THREE.PlaneGeometry(1.94, 1.54, 24, 2);
              var pa = g.attributes.position;
              for (var ri = 0; ri < pa.count; ri++) {
                var rvx = pa.getX(ri);
                var rnx = Math.min(1, Math.abs(rvx) / 1.09);
                var rbow = rnx * rnx * 0.085 + Math.pow(rnx, 4) * 0.070;
                pa.setZ(ri, -rbow);
              }
              g.computeVertexNormals();
              return g;
            })
          : (isKeralaWhiteDj
            ? getGeo("glb_bus_rear_badge_kwking_geo_v7", function () { return new THREE.PlaneGeometry(2.04, 1.58); })
            : (isAnyKeralaDj
              ? getGeo("glb_bus_rear_badge_djmass_geo_v4", function () { return new THREE.PlaneGeometry(2.04, 1.62); })
              : (isSheruTravels
                ? getGeo("glb_bus_rear_badge_sheru_geo_v4", function () { return new THREE.PlaneGeometry(1.56, 0.58); })
                : getGeo("glb_bus_rear_badge_geo_v2", function () { return new THREE.PlaneGeometry(1.48, 0.56); })))),
        rearBadgeMat
      );
      rearBadge.position.set(0, isYellowLocal ? 1.32 : (isKeralaWhiteDj ? 1.24 : (isAnyKeralaDj ? 1.48 : (isSheruTravels ? 1.80 : 1.56))), isYellowLocal ? -4.674 : (isKeralaWhiteDj ? -5.946 : (isSheruTravels ? -5.358 : -4.654)));
      rearBadge.rotation.y = Math.PI;
      if (isYellowLocal || isAnyKeralaDj) rearBadge.renderOrder = 5;
      interior.add(fPlateFrame, fPlate, rPlateFrame, rPlate, rearBadge);
      if (!isVolvoTn && !isLocalGovBus) {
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
      if (isAnyKeralaDj) {
        var djSideGeo = isKeralaWhiteDj
          ? getGeo("glb_bus_side_decal_kwking_geo_v7", function () { return new THREE.PlaneGeometry(12.10, 3.68); })
          : getGeo("glb_bus_side_decal_djmass_geo_v4", function () { return new THREE.PlaneGeometry(10.70, 3.24); });
        var djMatL = isAriesTourist
          ? getMat("glb_bus_side_decal_aries_L_v1", function () {
              var tAL = makeAriesSideLiveryTex("left");
              return new THREE.MeshStandardMaterial({
                map: tAL,
                roughness: 0.16,
                metalness: 0.22,
                transparent: true,
                alphaTest: 0.03,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                polygonOffsetUnits: -2
              });
            })
          : (isKeralaWhiteDj
            ? getMat("glb_bus_side_decal_kwking_L_v7", function () {
                var tWL = makeKeralaWhiteSideLiveryTex("left");
                return new THREE.MeshStandardMaterial({
                  map: tWL,
                  emissive: 0x38bdf8,
                  emissiveMap: tWL,
                  emissiveIntensity: 0.14,
                  roughness: 0.15,
                  metalness: 0.14,
                  transparent: true,
                  alphaTest: 0.03,
                  depthWrite: false,
                  polygonOffset: true,
                  polygonOffsetFactor: -2,
                  polygonOffsetUnits: -2
                });
              })
            : getMat("glb_bus_side_decal_djmass_L_v4", function () {
                var tL = makeDjMassSideLiveryTex("left");
                return new THREE.MeshStandardMaterial({
                  map: tL,
                  emissive: 0xfde047,
                  emissiveMap: tL,
                  emissiveIntensity: 0.28,
                  roughness: 0.16,
                  metalness: 0.34,
                  transparent: true,
                  alphaTest: 0.03,
                  depthWrite: false,
                  polygonOffset: true,
                  polygonOffsetFactor: -2,
                  polygonOffsetUnits: -2
                });
              }));
        var djMatR = isAriesTourist
          ? getMat("glb_bus_side_decal_aries_R_v1", function () {
              var tAR = makeAriesSideLiveryTex("right");
              return new THREE.MeshStandardMaterial({
                map: tAR,
                roughness: 0.16,
                metalness: 0.22,
                transparent: true,
                alphaTest: 0.03,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                polygonOffsetUnits: -2
              });
            })
          : (isKeralaWhiteDj
            ? getMat("glb_bus_side_decal_kwking_R_v7", function () {
                var tWR = makeKeralaWhiteSideLiveryTex("right");
                return new THREE.MeshStandardMaterial({
                  map: tWR,
                  emissive: 0x38bdf8,
                  emissiveMap: tWR,
                  emissiveIntensity: 0.14,
                  roughness: 0.15,
                  metalness: 0.14,
                  transparent: true,
                  alphaTest: 0.03,
                  depthWrite: false,
                  polygonOffset: true,
                  polygonOffsetFactor: -2,
                  polygonOffsetUnits: -2
                });
              })
            : getMat("glb_bus_side_decal_djmass_R_v4", function () {
                var tR = makeDjMassSideLiveryTex("right");
                return new THREE.MeshStandardMaterial({
                  map: tR,
                  emissive: 0xfde047,
                  emissiveMap: tR,
                  emissiveIntensity: 0.28,
                  roughness: 0.16,
                  metalness: 0.34,
                  transparent: true,
                  alphaTest: 0.03,
                  depthWrite: false,
                  polygonOffset: true,
                  polygonOffsetFactor: -2,
                  polygonOffsetUnits: -2
                });
              }));
        var djDecalR = new THREE.Mesh(djSideGeo, djMatR);
        djDecalR.position.set(1.120, isKeralaWhiteDj ? 2.10 : 1.90, isKeralaWhiteDj ? 0.10 : 0.0);
        djDecalR.rotation.y = Math.PI / 2;
        djDecalR.renderOrder = 5;
        var djDecalL = new THREE.Mesh(djSideGeo, djMatL);
        djDecalL.position.set(-1.120, isKeralaWhiteDj ? 2.10 : 1.90, isKeralaWhiteDj ? 0.10 : 0.0);
        djDecalL.rotation.y = -Math.PI / 2;
        djDecalL.renderOrder = 5;
        interior.add(djDecalR, djDecalL);
      } else if (isSheruTravels) {
        // 1:1 Blueprint Full-Flank HD Metallic Gold Roaring Lion + Flowing Flame Mane + Crown + SHERU TRAVELS / PRIVATE LIMITED + Sweeping Gold Ribbons!
        // Spans elongated flagship Z = -5.35..+5.35 (length 10.70m) & Y = 0.30..2.96 (height 2.66m) with exact 3-axle cutouts!
        var sheruSideGeo = getGeo("glb_bus_side_decal_sheru_geo_v4", function () { return new THREE.PlaneGeometry(10.70, 2.66); });
        var sheruMatL = getMat("glb_bus_side_decal_sheru_L_v4", function () {
          var tL = makeSheruTravelsSideLiveryTex("left");
          return new THREE.MeshStandardMaterial({
            map: tL,
            emissive: 0xffd260,
            emissiveMap: tL,
            emissiveIntensity: 0.45,
            roughness: 0.16,
            metalness: 0.68,
            transparent: true,
            alphaTest: 0.03,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
        });
        var sheruMatR = getMat("glb_bus_side_decal_sheru_R_v4", function () {
          var tR = makeSheruTravelsSideLiveryTex("right");
          return new THREE.MeshStandardMaterial({
            map: tR,
            emissive: 0xffd260,
            emissiveMap: tR,
            emissiveIntensity: 0.45,
            roughness: 0.16,
            metalness: 0.68,
            transparent: true,
            alphaTest: 0.03,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
        });
        var decalR = new THREE.Mesh(sheruSideGeo, sheruMatR);
        decalR.position.set(1.119, 1.63, 0.0);
        decalR.rotation.y = Math.PI / 2;
        decalR.renderOrder = 5;
        var decalL = new THREE.Mesh(sheruSideGeo, sheruMatL);
        decalL.position.set(-1.119, 1.63, 0.0);
        decalL.rotation.y = -Math.PI / 2;
        decalL.renderOrder = 5;
        interior.add(decalR, decalL);
      } else if (isYellowLocal) {
        // Full-Length Wrap-Around Side Liveries (curved ends hug the rounded front/rear corners seamlessly, sitting cleanly flush outside ±1.122 flanks!)
        var ylSideGeo = getGeo("glb_bus_side_decal_yloc_full_v4", function () {
          var g = new THREE.PlaneGeometry(9.30, 1.44, 56, 1);
          var pa = g.attributes.position;
          for (var si = 0; si < pa.count; si++) {
            var sx = pa.getX(si);
            var absX = Math.abs(sx);
            if (absX > 4.38) {
              var sign = sx >= 0 ? 1 : -1;
              var t = Math.min(1, (absX - 4.38) / 0.27);
              var wrappedX = sign * (4.38 + Math.sin(t * Math.PI * 0.5) * 0.09);
              var bendIn = -Math.pow(t, 1.8) * 0.058;
              pa.setX(si, wrappedX);
              pa.setZ(si, bendIn);
            }
          }
          g.computeVertexNormals();
          return g;
        });
        var ylMatCurb = getMat("glb_bus_side_decal_yloc_curb_v3", function () {
          return new THREE.MeshStandardMaterial({
            map: makeYellowLocalSideDecalTex("curb"),
            roughness: 0.24,
            metalness: 0.12,
            transparent: true,
            alphaTest: 0.02,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
        });
        var ylMatDriver = getMat("glb_bus_side_decal_yloc_driver_v3", function () {
          return new THREE.MeshStandardMaterial({
            map: makeYellowLocalSideDecalTex("driver"),
            roughness: 0.24,
            metalness: 0.12,
            transparent: true,
            alphaTest: 0.02,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
        });
        var ylDecalR = new THREE.Mesh(ylSideGeo, ylMatCurb);
        ylDecalR.position.set(1.126, 1.02, 0.0);
        ylDecalR.rotation.y = Math.PI / 2;
        ylDecalR.renderOrder = 5;
        var ylDecalL = new THREE.Mesh(ylSideGeo, ylMatDriver);
        ylDecalL.position.set(-1.126, 1.02, 0.0);
        ylDecalL.rotation.y = -Math.PI / 2;
        ylDecalL.renderOrder = 5;
        interior.add(ylDecalR, ylDecalL);
      } else {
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
      }

      // Spinning & Steerable 3D Coach Wheel Hubs (3-Axle Tandem Chrome Multi-Lug + Electric-Blue Halos on Sheru Travels!)
      var privRimHex = (privProf && privProf.rimHex != null) ? privProf.rimHex : 0xfacc15;
      var alloyRimMat = isAnyKeralaDj
        ? getMat("glb_bus_dj_chrome_rim_mat_v4", function () {
            var djHubTex = makeBusAlloyRimTex();
            return new THREE.MeshStandardMaterial({
              color: 0xf8fafc,
              map: djHubTex,
              emissive: 0xcbd5e1,
              emissiveMap: djHubTex,
              emissiveIntensity: 0.34,
              transparent: true,
              alphaTest: 0.12,
              roughness: 0.12,
              metalness: 0.90,
              side: THREE.DoubleSide
            });
          })
        : (isSheruTravels
          ? getMat("glb_bus_sheru_chrome_rim_mat_v1", function () {
              var sHubTex = makeSheruTravelsChromeHubTex();
              return new THREE.MeshStandardMaterial({
                map: sHubTex,
                emissive: 0x3b82f6,
                emissiveMap: sHubTex,
                emissiveIntensity: 0.42,
                transparent: true,
                alphaTest: 0.12,
                roughness: 0.14,
                metalness: 0.88,
                side: THREE.DoubleSide
              });
            })
        : (isPrivateVolvo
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
                })))));
      var rimDiscMat = isSheruTravels
        ? M.chrome
        : (isPrivateVolvo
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
              : M.chrome)));
      var alloyDiscGeo = getGeo("glb_bus_alloy_disc", function () {
        var g = new THREE.CylinderGeometry(0.32, 0.32, 0.036, 20);
        g.rotateZ(Math.PI / 2);
        return g;
      });
      var alloyFaceGeo = getGeo("glb_bus_alloy_face", function () {
        return new THREE.CircleGeometry(0.325, 20);
      });
      var sheruExtraTireGeo = isSheruTravels
        ? getGeo("glb_bus_sheru_extra_tire_v4", function () {
            var g = new THREE.CylinderGeometry(0.48, 0.48, 0.29, 24);
            g.rotateZ(Math.PI / 2);
            return g;
          })
        : getGeo("glb_bus_sheru_extra_tire_v2", function () {
            var g = new THREE.CylinderGeometry(0.46, 0.46, 0.28, 24);
            g.rotateZ(Math.PI / 2);
            return g;
          });
      var sheruTireWallGeo = isSheruTravels
        ? getGeo("glb_bus_sheru_tire_wall_v4", function () {
            var g = new THREE.TorusGeometry(0.402, 0.078, 10, 24);
            g.rotateY(Math.PI / 2);
            return g;
          })
        : getGeo("glb_bus_sheru_tire_wall_v1", function () {
            var g = new THREE.TorusGeometry(0.385, 0.075, 10, 24);
            g.rotateY(Math.PI / 2);
            return g;
          });
      var sheruRimHaloGeo = getGeo("glb_bus_sheru_rim_halo_v4", function () {
        var g = new THREE.TorusGeometry(0.322, 0.014, 7, 22);
        g.rotateY(Math.PI / 2);
        return g;
      });
      var spinningWheels = [];
      var busFrontSteerPivots = [];
      var busAxles = isKeralaWhiteDj
        ? [
            { z: 3.75, xAbs: 1.055, isFront: true, extraTire: true, isDual: false },
            { z: -2.65, xAbs: 1.050, isFront: false, extraTire: true, isDual: true }
          ]
        : (isAnyKeralaDj
          ? [
              { z: 3.35, xAbs: 1.055, isFront: true, extraTire: true, isDual: false },
              { z: -2.28, xAbs: 1.050, isFront: false, extraTire: true, isDual: true }
            ]
          : (isSheruTravels
            ? [
                { z: 3.52, xAbs: 1.055, isFront: true, extraTire: true, isDual: false },
                { z: -1.80, xAbs: 1.050, isFront: false, extraTire: true, isDual: false },
                { z: -3.12, xAbs: 1.050, isFront: false, extraTire: true, isDual: false }
              ]
            : (isYellowLocal
              ? [
                  { z: 2.74, xAbs: 1.045, isFront: true, extraTire: true, isDual: false },
                  { z: -1.84, xAbs: 1.040, isFront: false, extraTire: true, isDual: true }
                ]
              : [
                  { z: 2.455, xAbs: 1.086, isFront: true, extraTire: false, isDual: false },
                  { z: -2.265, xAbs: 1.064, isFront: false, extraTire: false, isDual: false }
                ])));
      busAxles.forEach(function (axle) {
        [-1, 1].forEach(function (wSide) {
          var steerPiv = new THREE.Group();
          // Mount wide-body wheels directly on root (uniform 1,1,1 scale) at widened track X so front steering has ZERO shear!
          var wheelY = isAriesTourist ? 0.53 : (isYellowLocal ? 0.46 : 0.48);
          var trackMul = isAriesTourist ? 1.015 : 1.0;
          steerPiv.position.set(wSide * (isWideBus ? (axle.xAbs * kwWidthScale * trackMul) : axle.xAbs), wheelY, axle.z);
          var wHub = new THREE.Group();
          var tireYSc = isAriesTourist ? 1.11 : 1.0;
          var tireWSc = isAriesTourist ? 1.38 : (isWideBus ? 1.22 : 1.0);
          if (axle.extraTire) {
            var exTire = new THREE.Mesh(sheruExtraTireGeo, M.tire);
            exTire.position.x = -wSide * (isAriesTourist ? 0.16 : (isWideBus ? 0.14 : 0.12));
            exTire.scale.set(tireWSc, tireYSc, tireYSc);
            exTire.castShadow = true;
            var tWall = new THREE.Mesh(sheruTireWallGeo, M.tire);
            tWall.position.x = -wSide * (isAriesTourist ? 0.03 : 0.04);
            tWall.scale.set(isAriesTourist ? 1.25 : 1.0, tireYSc, tireYSc);
            wHub.add(exTire, tWall);
            if (axle.isDual) {
              var innerTire = new THREE.Mesh(sheruExtraTireGeo, M.tire);
              innerTire.position.x = -wSide * (isAriesTourist ? 0.54 : (isWideBus ? 0.48 : 0.42));
              innerTire.scale.set(tireWSc, tireYSc, tireYSc);
              innerTire.castShadow = true;
              wHub.add(innerTire);
            }
          }
          var disc = new THREE.Mesh(alloyDiscGeo, rimDiscMat);
          var face = new THREE.Mesh(alloyFaceGeo, alloyRimMat);
          face.position.x = wSide * (isAriesTourist ? 0.032 : 0.022);
          face.rotation.y = wSide > 0 ? Math.PI / 2 : -Math.PI / 2;
          if (isAriesTourist) {
            disc.scale.set(1.2, 1.16, 1.16);
            face.scale.set(1.16, 1.16, 1);
          } else if (isSheruTravels) {
            disc.scale.set(1, 1.05, 1.05);
            face.scale.set(1.05, 1.05, 1);
          }
          wHub.add(disc, face);
          if (isSheruTravels && !isAriesTourist) {
            var blueRimHalo = new THREE.Mesh(sheruRimHaloGeo, (isAnyKeralaDj && djNeonMats) ? djNeonMats[0] : sheruBlueHlMat);
            blueRimHalo.position.x = wSide * 0.028;
            wHub.add(blueRimHalo);
          }
          steerPiv.add(wHub);
          (isWideBus ? root : interior).add(steerPiv);
          spinningWheels.push(wHub);
          if (axle.isFront) busFrontSteerPivots.push(steerPiv);
        });
      });

      // =========================================================================
      // SIGNATURE EXTERIOR LED LIGHT RIGS (KERALA MASS DJ, KERALA WHITE DJ MEGA-LIGHTS, SHERU TRAVELS & VOLVO)
      // =========================================================================
      var privateLightRig = null;
      if (isAnyKeralaDj && djNeonMats) {
        var djGrp = new THREE.Group();
        djGrp.name = isKeralaWhiteDj ? "KeralaWhiteDjMegaLightsRig" : "KeralaMassDjRgbLightRig";

        var djPaletteHex = isKeralaWhiteDj
          ? [0x00f0ff, 0xff00aa, 0xfacc15, 0x3b82f6, 0x22ff44, 0xa855f7]
          : [0xff1e2d, 0xfacc15, 0x22ff44, 0x00f0ff, 0x3b82f6, 0xff00aa];
        var djPaletteCols = djPaletteHex.map(function (h) { return new THREE.Color(h); });
        var djTmpColA = new THREE.Color();
        var djTmpColB = new THREE.Color();

        var roofMarkerGeo = getGeo("dj_crimson_roof_pod_v4", function () { return new THREE.SphereGeometry(0.042, 10, 8); });
        var roofCrimsonMat = new THREE.MeshBasicMaterial({ color: isKeralaWhiteDj ? 0x00f0ff : 0xff1122 });

        var kwPixelMats = [];
        var kwFlareSprites = kwFlareSpritesGlobal;
        var kwUnderglowPoolMat = null;

        if (isAriesTourist) {
          // =====================================================================
          // ARIES TOURIST ("DEVIANT FORM") — 6 CRISP WARM-AMBER ROOF RALLY PODS!
          // Exact video match: 6 distinct warm golden-amber rally lamps mounted
          // on a sculpted black crossbar along the curved gloss-black roof brow
          // with tight realistic amber optical glow (zero blurry yellow clouds!).
          // =====================================================================
          var ariesFlareTex = makeLedFlareTex();
          var ariesBracketMat = getMat("aries_rally_brkt_v2", function () {
            return new THREE.MeshStandardMaterial({ color: 0x090c14, roughness: 0.28, metalness: 0.78 });
          });
          var ariesAmberLensMat = getMat("aries_rally_amber_v2", function () {
            return new THREE.MeshBasicMaterial({ color: 0xff9b14 });
          });
          var ariesHotCoreMat = getMat("aries_rally_core_v2", function () {
            return new THREE.MeshBasicMaterial({ color: 0xfff5c4 });
          });
          var ariesPodBodyGeo = getGeo("aries_rally_pod_v2", function () {
            return new THREE.BoxGeometry(0.175, 0.125, 0.105);
          });
          var ariesPodLensGeo = getGeo("aries_rally_lens_v2", function () {
            return new THREE.BoxGeometry(0.152, 0.098, 0.020);
          });
          var ariesPodCoreGeo = getGeo("aries_rally_core_geo_v2", function () {
            return new THREE.BoxGeometry(0.088, 0.044, 0.012);
          });
          var ariesBrktGeo = getGeo("aries_rally_brkt_geo_v2", function () {
            return new THREE.BoxGeometry(0.036, 0.075, 0.056);
          });

          // Sleek black roof lightbar rail supporting all 6 rally pods
          var rallyRail = new THREE.Mesh(
            getGeo("aries_rally_rail_v2", function () { return new THREE.BoxGeometry(1.94, 0.030, 0.044); }),
            ariesBracketMat
          );
          rallyRail.position.set(0, 3.93, 5.74);
          djGrp.add(rallyRail);

          [-0.82, -0.51, -0.20, 0.20, 0.51, 0.82].forEach(function (rx, ri) {
            var curveZ = (1 - (rx / 1.05) * (rx / 1.05)) * 0.072;
            var lampG = new THREE.Group();
            lampG.position.set(rx, 4.02, 5.75 + curveZ);

            var brkt = new THREE.Mesh(ariesBrktGeo, ariesBracketMat);
            brkt.position.set(0, -0.068, -0.016);
            var body = new THREE.Mesh(ariesPodBodyGeo, ariesBracketMat);
            var lens = new THREE.Mesh(ariesPodLensGeo, ariesAmberLensMat);
            lens.position.z = 0.048;
            var hotCore = new THREE.Mesh(ariesPodCoreGeo, ariesHotCoreMat);
            hotCore.position.z = 0.056;
            lampG.add(brkt, body, lens, hotCore);
            djGrp.add(lampG);

            var sMat = new THREE.SpriteMaterial({
              map: ariesFlareTex,
              color: 0xff9f1a,
              transparent: true,
              opacity: 0.52,
              blending: THREE.AdditiveBlending,
              depthWrite: false
            });
            var spr = new THREE.Sprite(sMat);
            spr.position.set(rx, 4.02, 5.83 + curveZ);
            spr.scale.set(0.24 / kwWidthScale, 0.24, 1);
            djGrp.add(spr);
            kwFlareSprites.push({
              sprite: spr,
              mat: sMat,
              phase: ri * 0.35,
              baseScale: 0.24,
              baseOp: 0.52,
              isHeadlight: true,
              colorIdx: -1
            });
          });
        } else if (isKeralaWhiteDj) {
          // =====================================================================
          // KERALA WHITE DJ KING — FULL OPTICAL LED MEGA-LIGHTS RIG!
          // 9 curved forehead crown optical LED pods + flares, nose & chin LEDs,
          // full-length roof-edge chaser, 2-axle RGB wheel-arch halos, side-skirt
          // LED tubes, neon tarmac underglow pool, and rear spoiler/diffuser LEDs!
          // =====================================================================
          var kwOptFlareTex = makeLedFlareTex();
          var kwWhiteCoreMat = getMat("kw_opt_white_core_v5", function () { return new THREE.MeshBasicMaterial({ color: 0xffffff }); });
          var kwDarkChanMat = getMat("kw_opt_dark_chan_v5", function () {
            return new THREE.MeshStandardMaterial({ color: 0x0b1019, roughness: 0.22, metalness: 0.78 });
          });
          for (var pmi = 0; pmi < 16; pmi++) {
            kwPixelMats.push(new THREE.MeshBasicMaterial({ color: djPaletteHex[pmi % djPaletteHex.length] }));
          }

          var kwBezelGeo = getGeo("kw_opt_led_bez_v5", function () { return new THREE.CylinderGeometry(0.022, 0.026, 0.015, 10); });
          var kwDiodeGeo = getGeo("kw_opt_led_diode_v5", function () { return new THREE.SphereGeometry(0.014, 8, 6); });
          var kwRingHaloGeo = getGeo("kw_opt_led_ring_v5", function () { return new THREE.TorusGeometry(0.021, 0.0055, 6, 12); });

          function addOpticalLedPod(x, y, z, faceAxis, pixelIdx, flareScale, flareOp, skipFlare) {
            var pGrp = new THREE.Group();
            pGrp.position.set(x, y, z);
            if (faceAxis === "z+") pGrp.rotation.x = Math.PI / 2;
            else if (faceAxis === "z-") pGrp.rotation.x = -Math.PI / 2;
            else if (faceAxis === "x+") pGrp.rotation.z = -Math.PI / 2;
            else if (faceAxis === "x-") pGrp.rotation.z = Math.PI / 2;

            var bez = new THREE.Mesh(kwBezelGeo, kwDarkChanMat);
            var diode = new THREE.Mesh(kwDiodeGeo, kwWhiteCoreMat);
            diode.position.y = 0.010;
            var ring = new THREE.Mesh(kwRingHaloGeo, kwPixelMats[pixelIdx % 16]);
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 0.009;
            pGrp.add(bez, diode, ring);
            djGrp.add(pGrp);

            if (!skipFlare) {
              var sMat = new THREE.SpriteMaterial({
                map: kwOptFlareTex,
                color: djPaletteHex[pixelIdx % djPaletteHex.length],
                transparent: true,
                opacity: flareOp || 0.62,
                blending: THREE.AdditiveBlending,
                depthWrite: false
              });
              var spr = new THREE.Sprite(sMat);
              var ox = faceAxis === "x+" ? 0.024 : (faceAxis === "x-" ? -0.024 : 0);
              var oz = faceAxis === "z+" ? 0.024 : (faceAxis === "z-" ? -0.024 : 0);
              spr.position.set(x + ox, y, z + oz);
              var fSc = flareScale || 0.24;
              spr.scale.set(fSc / kwWidthScale, fSc, 1);
              djGrp.add(spr);
              kwFlareSprites.push({
                sprite: spr,
                mat: sMat,
                phase: pixelIdx * 0.45,
                baseScale: fSc,
                baseOp: flareOp || 0.62,
                colorIdx: pixelIdx % 16
              });
            }
          }

          // 1. 9 Curved Forehead Roof-Crown Optical LED Pods + Halo Flares across top front brow (Y = 3.91)
          for (var cIdx = 0; cIdx < 9; cIdx++) {
            var cx = -0.88 + cIdx * 0.22;
            var cCurveZ = (1 - (cx / 1.05) * (cx / 1.05)) * 0.075;
            addOpticalLedPod(cx, 3.91, 5.66 + cCurveZ, "z+", cIdx, 0.26, 0.66, false);
          }

          // 2. Front Chin Splitter Optical LED Blade + Front Bumper Chaser Pods + Corner Cheek Vertical Strips
          var kwChinBlade = new THREE.Mesh(
            getGeo("kw_white_chin_led_v7", function () { return new THREE.BoxGeometry(2.08, 0.028, 0.036); }),
            djNeonMats[0]
          );
          kwChinBlade.position.set(0, 0.265, 6.202);
          djGrp.add(kwChinBlade);
          for (var fci = 0; fci < 7; fci++) {
            addOpticalLedPod(-0.78 + fci * 0.26, 0.305, 6.185, "z+", fci + 2, 0.20, 0.56, fci % 2 === 1);
          }

          // 3. Full-Length Roof-Edge Chaser, Segmented Side-Skirt Optical LED Tubes & 2-Axle Wheel-Arch RGB Halos!
          var kwSkirtRearGeo = getGeo("kw_white_skirt_rear_v7", function () { return new THREE.BoxGeometry(0.036, 0.036, 2.66); });
          var kwSkirtMidGeo = getGeo("kw_white_skirt_mid_v7", function () { return new THREE.BoxGeometry(0.036, 0.036, 5.18); });
          var kwSkirtFrontGeo = getGeo("kw_white_skirt_front_v7", function () { return new THREE.BoxGeometry(0.036, 0.036, 1.56); });
          var kwUnderSideGeo = getGeo("kw_white_under_side_v7", function () { return new THREE.BoxGeometry(0.064, 0.034, 10.60); });
          var kwArchHaloGeo = getGeo("kw_white_arch_halo_v7", function () {
            var g = new THREE.TorusGeometry(0.58, 0.020, 6, 20, Math.PI);
            g.rotateY(Math.PI / 2);
            return g;
          });

          [-1, 1].forEach(function (side) {
            var xFace = side > 0 ? "x+" : "x-";
            var skRear = new THREE.Mesh(kwSkirtRearGeo, djNeonMats[0]);
            skRear.position.set(side * 1.116, 0.27, -4.58);
            var skMid = new THREE.Mesh(kwSkirtMidGeo, djNeonMats[1]);
            skMid.position.set(side * 1.116, 0.27, 0.55);
            var skFront = new THREE.Mesh(kwSkirtFrontGeo, djNeonMats[0]);
            skFront.position.set(side * 1.116, 0.27, 5.12);
            var uBar = new THREE.Mesh(kwUnderSideGeo, djNeonMats[0]);
            uBar.position.set(side * 0.96, 0.20, 0.10);
            djGrp.add(skRear, skMid, skFront, uBar);

            // 2-axle glowing RGB wheel-arch halos
            [3.75, -2.65].forEach(function (wz, wi) {
              var arch = new THREE.Mesh(kwArchHaloGeo, djNeonMats[wi % 2]);
              arch.position.set(side * 1.112, 0.48, wz);
              djGrp.add(arch);
            });

            // Roof-edge full-length optical LED chaser pods
            for (var rj = 0; rj < 12; rj++) {
              var rjz = -5.45 + rj * 0.98;
              addOpticalLedPod(side * 1.092, 3.89, rjz, xFace, rj, 0.22, 0.54, rj % 2 === 1);
            }
            // Mid-body lower sill optical LED accent pods
            for (var bj = 0; bj < 9; bj++) {
              var bjz = -5.20 + bj * 1.25;
              addOpticalLedPod(side * 1.122, 0.42, bjz, xFace, bj + 4, 0.18, 0.48, bj % 2 === 1);
            }
          });

          // 4. REAL GLOWING NEON CYAN/RGB TARMAC UNDERGLOW POOL beneath the wide-body pearl-white coach!
          kwUnderglowPoolMat = new THREE.MeshBasicMaterial({
            map: makeUnderglowPoolTex(),
            color: 0x00f0ff,
            transparent: true,
            opacity: 0.68,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
          });
          var kwUnderglowPool = new THREE.Mesh(
            getGeo("kw_underglow_pool_v5", function () {
              var g = new THREE.PlaneGeometry(3.85, 13.2);
              g.rotateX(-Math.PI / 2);
              return g;
            }),
            kwUnderglowPoolMat
          );
          kwUnderglowPool.position.set(0, 0.042, 0.10);
          kwUnderglowPool.renderOrder = 2;
          djGrp.add(kwUnderglowPool);

          // 5. REAR TAIL OPTICAL LIGHT SHOW (Rear Spoiler Optical LED Chaser + Vertical Tail Glow Pods + Rear Diffuser Neon Blade!)
          var kwRearSpoilerBar = new THREE.Mesh(
            getGeo("kw_white_rear_spoiler_bar_v7", function () { return new THREE.BoxGeometry(2.04, 0.036, 0.040); }),
            djNeonMats[0]
          );
          kwRearSpoilerBar.position.set(0, 3.89, -5.962);
          djGrp.add(kwRearSpoilerBar);
          for (var rsi = 0; rsi < 9; rsi++) {
            addOpticalLedPod(-0.88 + rsi * 0.22, 3.89, -5.982, "z-", rsi, 0.24, 0.58, rsi % 2 === 1);
          }

          [-0.90, 0.90].forEach(function (rx, ri) {
            for (var rti = 0; rti < 3; rti++) {
              addOpticalLedPod(rx, 0.96 + rti * 0.26, -5.978, "z-", rti + ri * 3, 0.24, 0.56, false);
            }
          });

          var kwRearDiffCore = new THREE.Mesh(
            getGeo("kw_white_rear_diff_led_v7", function () { return new THREE.BoxGeometry(1.94, 0.032, 0.034); }),
            djNeonMats[1]
          );
          kwRearDiffCore.position.set(0, 0.27, -5.965);
          djGrp.add(kwRearDiffCore);
        } else {
          // KERALA MASS DJ (Black/Yellow Claw-Camo Edition — preserved separately!)
          // 1. 6 CRISP ROUNDED CRIMSON BULLET FOREHEAD MARKER LEDS ACROSS TOP FRONT BROW
          [-0.78, -0.47, -0.16, 0.16, 0.47, 0.78].forEach(function (rx) {
            var pod = new THREE.Mesh(roofMarkerGeo, roofCrimsonMat);
            var curveZ = (1 - (rx / 1.0) * (rx / 1.0)) * 0.085;
            pod.scale.set(1.5, 0.72, 1.0);
            pod.position.set(rx, 3.505, 4.82 + curveZ);
            djGrp.add(pod);
          });

          // 2. Crimson Front Under-Lip, Rear Roof Spoiler Lightbar & Rear Diffuser Neon Bar
          var djFrontChin = new THREE.Mesh(
            getGeo("sheru_bus_fchin_gold_v4", function () { return new THREE.BoxGeometry(2.06, 0.044, 0.064); }),
            roofCrimsonMat
          );
          djFrontChin.position.set(0, 0.285, 5.332);
          var djRearSpoilerRgb = new THREE.Mesh(
            getGeo("dj_rear_spoiler_rgb_v1", function () { return new THREE.BoxGeometry(1.98, 0.042, 0.044); }),
            djNeonMats[0]
          );
          djRearSpoilerRgb.position.set(0, 3.54, -5.365);
          var djRearDiffRgb = new THREE.Mesh(
            getGeo("dj_rear_diff_rgb_v1", function () { return new THREE.BoxGeometry(1.86, 0.040, 0.044); }),
            roofCrimsonMat
          );
          djRearDiffRgb.position.set(0, 0.28, -5.355);
          djGrp.add(djFrontChin, djRearSpoilerRgb, djRearDiffRgb);

          // 3. Full-Length Underbody Crimson/RGB Neon Tubes, Segmented Side Skirts & 2-Axle Wheel-Arch Halos!
          var djSkirtRearGeo = getGeo("dj_skirt_seg_rear_v4", function () { return new THREE.BoxGeometry(0.042, 0.042, 2.34); });
          var djSkirtMidGeo = getGeo("dj_skirt_seg_mid_v4", function () { return new THREE.BoxGeometry(0.042, 0.042, 4.44); });
          var djSkirtFrontGeo = getGeo("dj_skirt_seg_front_v4", function () { return new THREE.BoxGeometry(0.042, 0.042, 1.24); });
          var djUnderTubeGeo = getGeo("dj_under_tube_v1", function () { return new THREE.BoxGeometry(0.075, 0.048, 9.60); });
          var djArchHaloGeo = getGeo("dj_arch_halo_2ax_v4", function () {
            var g = new THREE.TorusGeometry(0.575, 0.020, 6, 18, Math.PI);
            g.rotateY(Math.PI / 2);
            return g;
          });
          var djSideDotGeo = getGeo("dj_side_marker_dot_v4", function () { return new THREE.SphereGeometry(0.022, 8, 6); });
          var djSideDotMat = getMat("dj_side_marker_dot_mat_v4", function () { return new THREE.MeshBasicMaterial({ color: 0xfef08a }); });

          [-1, 1].forEach(function (side) {
            var skRear = new THREE.Mesh(djSkirtRearGeo, roofCrimsonMat);
            skRear.position.set(side * 1.114, 0.285, -4.14);
            var skMid = new THREE.Mesh(djSkirtMidGeo, roofCrimsonMat);
            skMid.position.set(side * 1.114, 0.285, 0.54);
            var skFront = new THREE.Mesh(djSkirtFrontGeo, roofCrimsonMat);
            skFront.position.set(side * 1.114, 0.285, 4.62);
            var uTube = new THREE.Mesh(djUnderTubeGeo, roofCrimsonMat);
            uTube.position.set(side * 0.94, 0.22, 0.0);
            djGrp.add(skRear, skMid, skFront, uTube);

            [3.35, -2.28].forEach(function (wz, wi) {
              var arch = new THREE.Mesh(djArchHaloGeo, djNeonMats[wi % 2]);
              arch.position.set(side * 1.106, 0.48, wz);
              djGrp.add(arch);
            });

            for (var j = 0; j < 11; j++) {
              var jz = -4.5 + j * 0.92;
              var jw = new THREE.Mesh(djSideDotGeo, (j % 2 === 0) ? djSideDotMat : roofCrimsonMat);
              jw.position.set(side * 1.075, 3.49, jz);
              djGrp.add(jw);
            }
          });
        }

        // Underbody Ground-Wash + Tasteful Atmospheric Cabin Disco Accent Light (ZERO pink/white washout on ARIES!)
        var djUnderMid = null;
        var djUnderFront = null;
        var djCabinDiscoLight = null;
        if (isPlayerBus) {
          if (!isAriesTourist) {
            djUnderMid = new THREE.PointLight(isKeralaWhiteDj ? 0x00f0ff : 0xff1122, isKeralaWhiteDj ? 4.2 : 3.2, 20.0, 1.35);
            djUnderMid.position.set(0, 0.34, 0.10);
            djUnderFront = new THREE.PointLight(isKeralaWhiteDj ? 0x38bdf8 : 0xff1e2d, isKeralaWhiteDj ? 3.8 : 2.8, 17.0, 1.35);
            djUnderFront.position.set(0, 0.46, isKeralaWhiteDj ? 5.95 : 5.12);
            djGrp.add(djUnderMid, djUnderFront);
          }
          djCabinDiscoLight = new THREE.PointLight(isAriesTourist ? 0x22ff55 : 0x00f0ff, isAriesTourist ? 0.35 : 0.55, 9.5, 1.8);
          djCabinDiscoLight.position.set(0, 2.95 + kwRoofH, -0.30);
          djGrp.add(djCabinDiscoLight);
        }

        interior.add(djGrp);
        privateLightRig = {
          group: djGrp,
          isAriesEdition: isAriesTourist,
          isWhiteEdition: isKeralaWhiteDj,
          widthScale: kwWidthScale,
          interiorDiscoGrp: djInteriorDiscoGrp,
          neonMats: djNeonMats,
          pixelMats: kwPixelMats,
          flareSprites: kwFlareSprites,
          underglowPoolMat: kwUnderglowPoolMat,
          smileMat: djSmileMat,
          headerEyeMat: djHeaderEyeMat,
          crimsonMat: roofCrimsonMat,
          zigZagMats: djZigZagMats,
          aisleEqMats: djAisleEqMats,
          palette: djPaletteCols,
          underglowLight: djUnderMid,
          frontUnderglowLight: djUnderFront,
          cabinDiscoLight: djCabinDiscoLight,
          update: function (nowMs, lightsOn) {
            var active = !!lightsOn;
            this.group.visible = active;
            if (this.interiorDiscoGrp) this.interiorDiscoGrp.visible = active;
            if (!active) {
              if (this.underglowLight) this.underglowLight.intensity = 0;
              if (this.frontUnderglowLight) this.frontUnderglowLight.intensity = 0;
              if (this.cabinDiscoLight) this.cabinDiscoLight.intensity = 0;
              return;
            }
            var t = (nowMs || Date.now()) * 0.0028;
            var palLen = this.palette.length;
            var musicBeat = (typeof global !== "undefined" && typeof global.sheruBusMusicBeat === "number")
              ? Math.max(0, Math.min(1, global.sheruBusMusicBeat))
              : 0;
            var beatBoost = 1.0 + musicBeat * 0.85;
            var speedMul = 1.0 + musicBeat * 1.4;

            if (this.smileMat) {
              var sPhase = (t * 0.95) % palLen;
              var si0 = Math.floor(sPhase);
              var si1 = (si0 + 1) % palLen;
              djTmpColA.copy(this.palette[si0]).lerp(this.palette[si1], sPhase - si0);
              this.smileMat.color.copy(djTmpColA);
              if (this.smileMat.userData && this.smileMat.userData.haloMat) {
                this.smileMat.userData.haloMat.color.copy(djTmpColA);
                this.smileMat.userData.haloMat.opacity = 0.34 + 0.28 * Math.max(musicBeat, 0.5 + 0.5 * Math.sin(t * 4.5));
              }
              if (this.smileMat.userData && this.smileMat.userData.maskMat) {
                var mPhase = (t * 0.72 + 2.4) % palLen;
                var mi0 = Math.floor(mPhase);
                var mi1 = (mi0 + 1) % palLen;
                djTmpColB.copy(this.palette[mi0]).lerp(this.palette[mi1], mPhase - mi0);
                this.smileMat.userData.maskMat.color.copy(djTmpColB);
                this.smileMat.userData.maskMat.opacity = (this.isWhiteEdition ? 0.48 : 0.74) + 0.20 * Math.max(musicBeat, 0.5 + 0.5 * Math.sin(t * 3.4));
              }
            }

            if (this.headerEyeMat) {
              this.headerEyeMat.opacity = 0.88 + 0.12 * Math.max(musicBeat, 0.5 + 0.5 * Math.sin(t * 3.8));
            }

            for (var ci = 0; ci < this.neonMats.length; ci++) {
              var phase = (t * 1.05 + ci * 1.25) % palLen;
              var i0 = Math.floor(phase);
              var i1 = (i0 + 1) % palLen;
              djTmpColA.copy(this.palette[i0]).lerp(this.palette[i1], phase - i0);
              this.neonMats[ci].color.copy(djTmpColA);
            }

            // Animate 16-phase chasing pixel LED nodes on Kerala White DJ!
            if (this.pixelMats && this.pixelMats.length) {
              for (var pi = 0; pi < this.pixelMats.length; pi++) {
                var pPhase = (t * 2.1 * speedMul + pi * 0.38) % palLen;
                var pi0 = Math.floor(pPhase);
                var pi1 = (pi0 + 1) % palLen;
                djTmpColA.copy(this.palette[pi0]).lerp(this.palette[pi1], pPhase - pi0);
                this.pixelMats[pi].color.copy(djTmpColA);
              }
            }

            // Animate real additive optical lens-flare sprites with smooth wave shimmer & music beat bloom (counter-scaled for wide-body aspect!)
            if (this.flareSprites && this.flareSprites.length) {
              var wInv = 1 / (this.widthScale || 1);
              for (var fi = 0; fi < this.flareSprites.length; fi++) {
                var fl = this.flareSprites[fi];
                var wave = 0.78 + 0.26 * Math.sin(t * 4.4 * speedMul + fl.phase);
                var sc = fl.baseScale * (wave + musicBeat * 0.24);
                fl.sprite.scale.set(sc * wInv, sc, 1);
                fl.mat.opacity = Math.min(1.0, fl.baseOp * (0.76 + 0.28 * Math.sin(t * 3.8 + fl.phase) + musicBeat * 0.20));
                if (!fl.isHeadlight && fl.colorIdx >= 0 && this.pixelMats && this.pixelMats.length) {
                  fl.mat.color.copy(this.pixelMats[fl.colorIdx % this.pixelMats.length].color);
                }
              }
            }

            // Animate neon tarmac underglow light-pool beneath Kerala White DJ!
            if (this.underglowPoolMat) {
              this.underglowPoolMat.color.copy(this.neonMats[0].color);
              this.underglowPoolMat.opacity = Math.min(0.92, (0.58 + 0.20 * Math.sin(t * 3.6)) * beatBoost);
            }

            for (var zi = 0; zi < this.zigZagMats.length; zi++) {
              var zPhase = (t * 2.1 * speedMul + zi * 0.42) % palLen;
              var zi0 = Math.floor(zPhase);
              var zi1 = (zi0 + 1) % palLen;
              djTmpColB.copy(this.palette[zi0]).lerp(this.palette[zi1], zPhase - zi0);
              var zWave = 0.58 + 0.42 * (0.5 + 0.5 * Math.sin(t * 5.2 + zi * 0.65));
              this.zigZagMats[zi].color.copy(djTmpColB).multiplyScalar(Math.min(1.4, zWave * beatBoost));
            }

            for (var ai = 0; ai < this.aisleEqMats.length; ai++) {
              var aPhase = (t * 2.5 * speedMul + ai * 0.55) % palLen;
              var ai0 = Math.floor(aPhase);
              var ai1 = (ai0 + 1) % palLen;
              djTmpColB.copy(this.palette[ai0]).lerp(this.palette[ai1], aPhase - ai0);
              var aPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 6.4 - ai * 0.55));
              this.aisleEqMats[ai].color.copy(djTmpColB).multiplyScalar(Math.min(1.4, aPulse * beatBoost));
            }

            if (this.underglowLight) {
              if (this.isWhiteEdition) {
                this.underglowLight.color.copy(this.neonMats[0].color);
                this.underglowLight.intensity = (3.6 + 0.9 * Math.sin(t * 4.2)) * beatBoost;
              } else {
                this.underglowLight.color.setHex(0xff1428);
                this.underglowLight.intensity = (2.8 + 0.7 * Math.sin(t * 4.2)) * beatBoost;
              }
            }
            if (this.frontUnderglowLight) {
              this.frontUnderglowLight.color.copy(this.smileMat ? this.smileMat.color : this.neonMats[1].color);
              this.frontUnderglowLight.intensity = (2.8 + 0.7 * Math.cos(t * 4.0)) * beatBoost;
            }
            if (this.cabinDiscoLight) {
              this.cabinDiscoLight.color.copy(this.zigZagMats.length ? this.zigZagMats[0].color : this.neonMats[1].color);
              // Restrained atmospheric cabin bounce (never washes out sculpted leather seats!)
              this.cabinDiscoLight.intensity = (0.42 + 0.24 * Math.sin(t * 5.0)) * Math.min(1.45, beatBoost);
            }
          }
        };
      } else if (isSheruTravels) {
        // Modernized Super High-Deck 10.70m Flagship Gold + Electric-Blue LED Contour Rig:
        // Front arched electric-blue roof LED crown bar, twin stacked shoulder amber pods,
        // continuous glowing warm-gold LED outline piping along roofline, curved brow, massive
        // 2.34m A-pillars, front cheeks, chin & segmented lower side skirts (cleanly clearing all 3 big wheel arches!),
        // plus warm amber lower side marker lights & luxury ground reflections!
        var shGrp = new THREE.Group();
        shGrp.name = "SheruTravelsGoldBlueLightRig";
        var shGoldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
        var shGoldWarmMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
        var shBlueRoofMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
        var shBlueCoreMat = new THREE.MeshBasicMaterial({ color: 0xbfdbfe });

        // 1. Electric-Blue Arched/U-Shaped Roof Crown LED Bar centered on super high-deck roof dome (y = 3.575!)
        var shRoofBlueBar = new THREE.Mesh(
          getGeo("sheru_bus_roof_blue_bar_v4", function () { return new THREE.BoxGeometry(1.24, 0.036, 0.075); }),
          shBlueCoreMat
        );
        shRoofBlueBar.position.set(0, 3.575, 4.66);
        var shRoofBlueGlow = new THREE.Mesh(
          getGeo("sheru_bus_roof_blue_glow_v4", function () { return new THREE.BoxGeometry(1.32, 0.056, 0.058); }),
          shBlueRoofMat
        );
        shRoofBlueGlow.position.set(0, 3.575, 4.65);
        var shRoofBlueSideGeo = getGeo("sheru_bus_roof_blue_side_v4", function () { return new THREE.BoxGeometry(0.044, 0.036, 0.40); });
        [-0.63, 0.63].forEach(function (bx) {
          var bs = new THREE.Mesh(shRoofBlueSideGeo, shBlueRoofMat);
          bs.position.set(bx, 3.585, 4.46);
          shGrp.add(bs);
        });
        shGrp.add(shRoofBlueGlow, shRoofBlueBar);

        // 2. Continuous Warm-Gold Front Brow & Lower Chin Lip
        var shFrontBrow = new THREE.Mesh(
          getGeo("sheru_bus_fbrow_gold_v4", function () { return new THREE.BoxGeometry(2.04, 0.030, 0.040); }),
          shGoldMat
        );
        shFrontBrow.position.set(0, 3.455, 4.865);
        var shFrontChin = new THREE.Mesh(
          getGeo("sheru_bus_fchin_gold_v4", function () { return new THREE.BoxGeometry(2.06, 0.034, 0.058); }),
          shGoldMat
        );
        shFrontChin.position.set(0, 0.285, 5.325);
        shGrp.add(shFrontBrow, shFrontChin);

        // 3. Full-Length 10.70m Warm-Gold Upper Roofline, Tall A-Pillars, Front Cheeks, Segmented Lower Skirts & Amber Pods!
        var shRoofEdgeGeo = getGeo("sheru_bus_roof_edge_g_v4", function () { return new THREE.BoxGeometry(0.034, 0.034, 10.12); });
        var shAPillarGeo = getGeo("sheru_bus_apil_g_v4", function () { return new THREE.BoxGeometry(0.032, 2.36, 0.034); });
        var shCheekDiagGeo = getGeo("sheru_bus_cheek_diag_g_v4", function () { return new THREE.BoxGeometry(0.030, 0.68, 0.032); });
        var shRoofPodGeo = getGeo("sheru_bus_rpod_g", function () { return new THREE.BoxGeometry(0.052, 0.044, 0.24); });
        var shFrontShoulderPodGeo = getGeo("sheru_bus_fshpod_g", function () { return new THREE.BoxGeometry(0.16, 0.042, 0.048); });
        var shSideMarkGeo = getGeo("sheru_bus_smark_g", function () { return new THREE.BoxGeometry(0.028, 0.044, 0.13); });
        // Segmented skirt LED bars cleanly bypassing all 3 big wheel arches (z = +3.52, -1.80, -3.12)!
        var shSkirtRearGeo = getGeo("sheru_skirt_seg_rear_v4", function () { return new THREE.BoxGeometry(0.036, 0.034, 1.52); });
        var shSkirtMidGeo = getGeo("sheru_skirt_seg_mid_v4", function () { return new THREE.BoxGeometry(0.036, 0.034, 4.12); });
        var shSkirtFrontGeo = getGeo("sheru_skirt_seg_front_v4", function () { return new THREE.BoxGeometry(0.036, 0.034, 1.12); });

        [-1, 1].forEach(function (side) {
          var rEdge = new THREE.Mesh(shRoofEdgeGeo, shGoldMat);
          rEdge.position.set(side * 1.094, 3.38, -0.22);
          // Segmented lower golden skirt piping (zero wheel clipping!)
          var skRear = new THREE.Mesh(shSkirtRearGeo, shGoldMat);
          skRear.position.set(side * 1.112, 0.285, -4.48);
          var skMid = new THREE.Mesh(shSkirtMidGeo, shGoldMat);
          skMid.position.set(side * 1.112, 0.285, 0.86);
          var skFront = new THREE.Mesh(shSkirtFrontGeo, shGoldMat);
          skFront.position.set(side * 1.112, 0.285, 4.68);

          var aPil = new THREE.Mesh(shAPillarGeo, shGoldMat);
          aPil.position.set(side * 1.032, 2.29, 5.025);
          aPil.rotation.set(-0.185, side * 0.18, 0);
          var cDiag = new THREE.Mesh(shCheekDiagGeo, shGoldMat);
          cDiag.position.set(side * 0.995, 0.78, 5.23);
          cDiag.rotation.set(0.16, side * 0.18, -side * 0.16);
          shGrp.add(rEdge, skRear, skMid, skFront, aPil, cDiag);

          // Twin stacked front roof shoulder amber clearance pods
          var fPodTop = new THREE.Mesh(shFrontShoulderPodGeo, shGoldWarmMat);
          fPodTop.position.set(side * 0.80, 3.53, 4.81);
          shGrp.add(fPodTop);

          // Glowing golden rectangular roof clearance pods along the elongated 10.70m curved upper roof eaves
          [-4.1, -2.5, -0.9, 0.7, 2.3, 3.8].forEach(function (rz) {
            var pod = new THREE.Mesh(shRoofPodGeo, shGoldWarmMat);
            pod.position.set(side * 1.05, 3.52, rz);
            shGrp.add(pod);
          });

          // Warm golden rectangular lower side marker lights along flank bays (cleanly between axles!)
          [-4.55, -0.55, 0.55, 1.65, 2.55, 4.62].forEach(function (sz) {
            var sm = new THREE.Mesh(shSideMarkGeo, shGoldWarmMat);
            sm.position.set(side * 1.116, 0.52, sz);
            shGrp.add(sm);
          });
        });

        // 4. Warm-Gold Underbody Ground-Glow & Front Blue-Gold Accent PointLights (player bus only)
        var shGoldGlow = null;
        var shFrontGlow = null;
        if (isPlayerBus) {
          shGoldGlow = new THREE.PointLight(0xf59e0b, 2.4, 14.0, 1.5);
          shGoldGlow.position.set(0, 0.34, -0.20);
          shFrontGlow = new THREE.PointLight(0x3b82f6, 2.2, 12.0, 1.45);
          shFrontGlow.position.set(0, 0.42, 5.05);
          shGrp.add(shGoldGlow, shFrontGlow);
        }

        interior.add(shGrp);
        privateLightRig = {
          group: shGrp,
          goldMat: shGoldMat,
          blueMat: shBlueRoofMat,
          underglowLight: shGoldGlow,
          frontUnderglowLight: shFrontGlow,
          update: function (nowMs, lightsOn) {
            var active = !!lightsOn;
            this.group.visible = active;
            if (!active) {
              if (this.underglowLight) this.underglowLight.intensity = 0;
              if (this.frontUnderglowLight) this.frontUnderglowLight.intensity = 0;
              return;
            }
            // Subtle luxury breathing shimmer in gold/amber & electric-blue without rainbow disco clashing!
            var pulse = 0.90 + 0.10 * Math.sin((nowMs || Date.now()) * 0.003);
            if (this.underglowLight) this.underglowLight.intensity = 2.4 * pulse;
            if (this.frontUnderglowLight) this.frontUnderglowLight.intensity = 2.2 * pulse;
          }
        };
      } else if (isPrivateVolvo) {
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

      // Real Bus Exterior Headlight Road Beam + Blinking Front & Rear Amber Turn-Signal Lamps (Player Bus!)
      var busHeadlightBeam = null;
      var busHeadlightGlowL = null;
      var busHeadlightGlowR = null;
      var turnSigLMat = null;
      var turnSigRMat = null;
      if (isPlayerBus) {
        var frontBeamZ = isSheruTravels ? 5.38 : 4.62;
        var rearSigZ = isSheruTravels ? -5.34 : -4.64;
        busHeadlightBeam = new THREE.PointLight(0xfff4d6, 3.2, 34, 1.35);
        busHeadlightBeam.position.set(0, 1.05, frontBeamZ + 5.2);
        interior.add(busHeadlightBeam);

        var hlLensMat = new THREE.MeshBasicMaterial({ color: 0xfefce8, transparent: true, opacity: 0.85, depthWrite: false });
        var hlLensGeo = getGeo("glb_bus_hl_glow", function () { return new THREE.CircleGeometry(0.16, 14); });
        busHeadlightGlowL = new THREE.Mesh(hlLensGeo, hlLensMat);
        busHeadlightGlowL.position.set(-0.76, 0.80, frontBeamZ);
        busHeadlightGlowR = new THREE.Mesh(hlLensGeo, hlLensMat);
        busHeadlightGlowR.position.set(0.76, 0.80, frontBeamZ);
        interior.add(busHeadlightGlowL, busHeadlightGlowR);

        turnSigLMat = new THREE.MeshBasicMaterial({ color: 0x3b2608 });
        turnSigRMat = new THREE.MeshBasicMaterial({ color: 0x3b2608 });
        var turnLampGeo = getGeo("glb_bus_turn_lamp", function () { return new THREE.BoxGeometry(0.14, 0.06, 0.04); });
        // Note: in RHD (+Z forward), +X is LEFT side, -X is RIGHT side
        var flTurn = new THREE.Mesh(turnLampGeo, turnSigLMat); flTurn.position.set(0.92, 0.88, frontBeamZ);
        var frTurn = new THREE.Mesh(turnLampGeo, turnSigRMat); frTurn.position.set(-0.92, 0.88, frontBeamZ);
        var rlTurn = new THREE.Mesh(turnLampGeo, turnSigLMat); rlTurn.position.set(0.92, 0.94, rearSigZ);
        var rrTurn = new THREE.Mesh(turnLampGeo, turnSigRMat); rrTurn.position.set(-0.92, 0.94, rearSigZ);
        interior.add(flTurn, frTurn, rlTurn, rrTurn);
      }

      // Collect all 3D interactive driver cabin controls & overhead Smart TV for direct tap/click raycasting in Inside View!
      var cockpitInteractiveParts = [];
      if (isPlayerBus) {
        [hornCapMesh, hornFace, hornRingMesh, wingHazardBtn, wingRotaryKnob, handBrake, handBrakeGrip, ignLock, ignKeyHead, slBar, slTip, srBar, srTip].forEach(function (obj) {
          if (obj) cockpitInteractiveParts.push(obj);
        });
        busTvInteractiveMeshes.forEach(function (tvObj) {
          if (tvObj) cockpitInteractiveParts.push(tvObj);
        });
        Object.keys(rockerSwitches).forEach(function (rk) {
          if (rockerSwitches[rk] && rockerSwitches[rk].mesh) {
            cockpitInteractiveParts.push(rockerSwitches[rk].mesh);
            if (rockerSwitches[rk].mesh.children && rockerSwitches[rk].mesh.children[0]) {
              cockpitInteractiveParts.push(rockerSwitches[rk].mesh.children[0]);
            }
          }
        });
      }

      // Live Functional Driver Cabin State & Dynamic Instrument + Live GPS Renderer!
      var cockpitState = {
        engineOn: true,
        handBrakeOn: false,
        cabinLightsOn: true,
        wipersOn: false,
        headlightsOn: true,
        fanOn: true,
        indicatorMode: 0, // 0 = OFF, -1 = LEFT, 1 = RIGHT, 2 = HAZARD
        hornActive: false,
        interactiveParts: cockpitInteractiveParts,
        _lastDashDraw: 0,
        _lastGpsDraw: 0,
        _smoothGearX: 0,
        _smoothAcc: 0,
        _smoothBrk: 0,
        _smoothHBrake: -0.18,
        _smoothIgnRot: 0.72,
        _smoothStalkL: Math.PI * 0.44,
        redrawGps: function (kmh, gearCode, doorOpen, navCtx) {
          if (!liveGpsCtx || !liveGpsTex) return;
          var ctx = liveGpsCtx;
          var W = 384, H = 224;
          ctx.fillStyle = "#06111f";
          ctx.fillRect(0, 0, W, H);

          // Top Navigation Header Bar
          ctx.fillStyle = "#0c1f38";
          ctx.fillRect(0, 0, W, 38);
          ctx.fillStyle = this.engineOn ? "#38bdf8" : "#94a3b8";
          ctx.font = "900 14px Inter, system-ui, sans-serif";
          ctx.textAlign = "left";
          var zoneTxt = (navCtx && navCtx.zone) ? String(navCtx.zone).toUpperCase() : "TAMIL NADU NH-44";
          ctx.fillText("GPS • " + zoneTxt.slice(0, 22), 12, 24);
          ctx.textAlign = "right";
          ctx.fillStyle = "#fbbf24";
          var kmTxt = (navCtx && typeof navCtx.km === "number") ? ("KM " + navCtx.km.toFixed(1)) : "KM 0.0";
          ctx.fillText(kmTxt, W - 12, 24);

          if (!this.engineOn) {
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(28, 66, W - 56, 98);
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2;
            ctx.strokeRect(28, 66, W - 56, 98);
            ctx.fillStyle = "#f8fafc";
            ctx.font = "900 22px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("ENGINE STANDBY", W * 0.5, 108);
            ctx.fillStyle = "#94a3b8";
            ctx.font = "700 13px Inter, sans-serif";
            ctx.fillText("Tap Ignition Key or Engine button to start", W * 0.5, 138);
            liveGpsTex.needsUpdate = true;
            return;
          }

          // Left Live 3D-Style Perspective Highway Map View
          ctx.save();
          ctx.beginPath();
          ctx.rect(10, 46, 212, 134);
          ctx.clip();
          var mapGrad = ctx.createLinearGradient(0, 46, 0, 180);
          mapGrad.addColorStop(0, "#0b2239");
          mapGrad.addColorStop(1, "#0f334a");
          ctx.fillStyle = mapGrad;
          ctx.fillRect(10, 46, 212, 134);
          // Perspective Highway Ribbon
          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.moveTo(96, 46);
          ctx.lineTo(136, 46);
          ctx.lineTo(188, 180);
          ctx.lineTo(44, 180);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(116, 46);
          ctx.lineTo(116, 180);
          ctx.stroke();
          // Animated lane dashes
          var dashPhase = ((navCtx && navCtx.nowMs ? navCtx.nowMs : Date.now()) * (0.04 + kmh * 0.004)) % 28;
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          for (var dy = 46 + dashPhase - 28; dy < 180; dy += 28) {
            ctx.beginPath();
            ctx.moveTo(116, dy);
            ctx.lineTo(116, dy + 12);
            ctx.stroke();
          }
          // Bus Direction Chevron Marker
          ctx.fillStyle = "#22c55e";
          ctx.beginPath();
          ctx.moveTo(116, 128);
          ctx.lineTo(130, 158);
          ctx.lineTo(116, 150);
          ctx.lineTo(102, 158);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = "#1e40af";
          ctx.lineWidth = 2;
          ctx.strokeRect(10, 46, 212, 134);

          // Right Live Telemetry Panel (Compass, Speed, Gear, Bus Systems)
          ctx.fillStyle = "#0b192d";
          ctx.fillRect(230, 46, 144, 134);
          ctx.strokeStyle = "#1e3a5f";
          ctx.strokeRect(230, 46, 144, 134);
          ctx.textAlign = "center";
          ctx.fillStyle = "#94a3b8";
          ctx.font = "800 11px Inter, sans-serif";
          ctx.fillText("HDG " + ((navCtx && navCtx.heading) || "N") + "  •  GEAR " + gearCode, 302, 66);
          ctx.fillStyle = "#f8fafc";
          ctx.font = "900 34px Inter, sans-serif";
          ctx.fillText(String(Math.round(kmh)), 302, 108);
          ctx.fillStyle = "#38bdf8";
          ctx.font = "800 11px Inter, sans-serif";
          ctx.fillText("KM/H LIVE", 302, 124);
          ctx.fillStyle = this.handBrakeOn ? "#ef4444" : "#34d399";
          ctx.font = "900 12px Inter, sans-serif";
          ctx.fillText(this.handBrakeOn ? "PARK BRAKE ON" : (doorOpen ? "DOOR OPEN" : "ALL CLEAR"), 302, 152);
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "700 10px Inter, sans-serif";
          ctx.fillText(this.headlightsOn ? "BEAM: HIGH" : "BEAM: OFF", 302, 170);

          // Bottom Live Status Strip
          var pills = [
            { t: "ENG", on: this.engineOn, c: "#22c55e" },
            { t: "DOOR", on: !!doorOpen, c: "#10b981" },
            { t: "BEAM", on: this.headlightsOn, c: "#38bdf8" },
            { t: "WIPER", on: this.wipersOn, c: "#60a5fa" },
            { t: "HAZ", on: this.indicatorMode === 2, c: "#ef4444" },
            { t: "FAN", on: this.fanOn, c: "#fb923c" }
          ];
          for (var pi = 0; pi < pills.length; pi++) {
            var px = 10 + pi * 61;
            ctx.fillStyle = pills[pi].on ? pills[pi].c : "#1e293b";
            ctx.fillRect(px, 188, 56, 26);
            ctx.fillStyle = pills[pi].on ? "#020617" : "#64748b";
            ctx.font = "900 11px Inter, sans-serif";
            ctx.fillText(pills[pi].t, px + 28, 205);
          }

          liveGpsTex.needsUpdate = true;
        },
        redrawCluster: function (kmh, rpmNorm, gearCode, doorOpen, blinkOn) {
          if (!liveClusterCtx || !liveClusterTex) return;
          var ctx = liveClusterCtx;
          ctx.fillStyle = this.engineOn ? "#050b16" : "#02050a";
          ctx.fillRect(0, 0, 512, 160);
          ctx.strokeStyle = this.engineOn ? "#1e3a5f" : "#111827";
          ctx.lineWidth = 4;
          ctx.strokeRect(4, 4, 504, 152);

          // Top Left / Right Green Turn Indicator Arrows + Blue High-Beam + Red Parking Brake Warning Icons!
          var leftIndOn = blinkOn && (this.indicatorMode === -1 || this.indicatorMode === 2);
          var rightIndOn = blinkOn && (this.indicatorMode === 1 || this.indicatorMode === 2);
          ctx.font = "900 22px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = leftIndOn ? "#22c55e" : "#172536";
          ctx.fillText("◀", 154, 30);
          ctx.fillStyle = rightIndOn ? "#22c55e" : "#172536";
          ctx.fillText("▶", 358, 30);

          // Left Analog Speedometer Dial (0..140 km/h)
          var sCx = 92, sCy = 86, sR = 56;
          ctx.beginPath();
          ctx.arc(sCx, sCy, sR, Math.PI * 0.78, Math.PI * 2.22);
          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 10;
          ctx.stroke();
          var spdFrac = this.engineOn ? Math.max(0, Math.min(1, kmh / 140)) : 0;
          if (spdFrac > 0.001) {
            ctx.beginPath();
            ctx.arc(sCx, sCy, sR, Math.PI * 0.78, Math.PI * (0.78 + 1.44 * spdFrac));
            ctx.strokeStyle = kmh > 95 ? "#f43f5e" : "#38bdf8";
            ctx.lineWidth = 10;
            ctx.stroke();
          }
          var spdAng = Math.PI * (0.78 + 1.44 * spdFrac);
          ctx.beginPath();
          ctx.moveTo(sCx, sCy);
          ctx.lineTo(sCx + Math.cos(spdAng) * (sR - 10), sCy + Math.sin(spdAng) * (sR - 10));
          ctx.strokeStyle = this.engineOn ? "#fb7185" : "#475569";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.fillStyle = this.engineOn ? "#f8fafc" : "#475569";
          ctx.font = "900 28px Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(String(Math.round(kmh)), sCx, sCy + 10);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 11px Inter, sans-serif";
          ctx.fillText("KM/H", sCx, sCy + 28);

          // Center Digital Gear, Air Brake Pressure, Parking Brake (P) & Active Driver Cabin Indicators
          ctx.fillStyle = "#0b172a";
          ctx.fillRect(172, 16, 168, 128);
          ctx.strokeStyle = !this.engineOn ? "#334155" : (isKeralaWhiteDj ? "#38bdf8" : (isDjMassCoach ? "#ff00aa" : (isSheruTravels ? "#f59e0b" : (isPrivateVolvo ? "#a855f7" : "#0ea5e9"))));
          ctx.lineWidth = 2;
          ctx.strokeRect(174, 18, 164, 124);
          if (!this.engineOn) {
            ctx.fillStyle = "#f87171";
            ctx.font = "900 22px Inter, sans-serif";
            ctx.fillText("IGN OFF", 256, 56);
            ctx.fillStyle = "#94a3b8";
            ctx.font = "800 11px Inter, sans-serif";
            ctx.fillText("TURN KEY TO START", 256, 82);
          } else {
            ctx.fillStyle = this.handBrakeOn ? "#ef4444" : (gearCode === "D" ? "#34d399" : (gearCode === "R" ? "#fb7185" : "#fbbf24"));
            ctx.font = "900 42px Inter, sans-serif";
            ctx.fillText(this.handBrakeOn ? "P" : gearCode, 256, 60);
            ctx.fillStyle = "#e2e8f0";
            ctx.font = "800 11px Inter, sans-serif";
            ctx.fillText(
              isAriesTourist
                ? "AIR 9.0 BAR  •  ARIES TOURIST"
                : (isKeralaWhiteDj
                  ? "AIR 9.0 BAR  •  KERALA WHITE DJ"
                  : (isDjMassCoach
                    ? "AIR 8.9 BAR  •  KERALA MASS DJ"
                    : (isSheruTravels
                      ? "AIR 8.8 BAR  •  SHERU TRAVELS"
                      : (isPrivateVolvo ? "AIR 8.6 BAR  •  PRIVATE VOLVO" : (isYellowLocal ? "AIR 8.6 BAR  •  TNSTC 152 ECR" : (isVolvoTn ? "AIR 8.6 BAR  •  S.E.T.C. VOLVO" : "AIR 8.6 BAR  •  TNSTC")))))),
              256, 84, 158
            );
          }
          // 5 Glowing Status Indicator Pills
          var inds = [
            { t: "DR", on: doorOpen, col: "#22c55e" },
            { t: "LT", on: this.cabinLightsOn, col: "#facc15" },
            { t: "WP", on: this.wipersOn, col: "#38bdf8" },
            { t: "HL", on: this.headlightsOn, col: "#60a5fa" },
            { t: "P", on: this.handBrakeOn, col: "#ef4444" }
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
          var rFrac = this.engineOn ? Math.max(0.14, Math.min(1, rpmNorm)) : 0;
          if (rFrac > 0.001) {
            ctx.beginPath();
            ctx.arc(rCx, rCy, rR, Math.PI * 0.78, Math.PI * (0.78 + 1.44 * rFrac));
            ctx.strokeStyle = rFrac > 0.82 ? "#ef4444" : "#f59e0b";
            ctx.lineWidth = 10;
            ctx.stroke();
          }
          var rAng = Math.PI * (0.78 + 1.44 * rFrac);
          ctx.beginPath();
          ctx.moveTo(rCx, rCy);
          ctx.lineTo(rCx + Math.cos(rAng) * (rR - 10), rCy + Math.sin(rAng) * (rR - 10));
          ctx.strokeStyle = this.engineOn ? "#fde047" : "#475569";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.fillStyle = this.engineOn ? "#f8fafc" : "#475569";
          ctx.font = "900 22px Inter, sans-serif";
          ctx.fillText((rFrac * 3.5).toFixed(1), rCx, rCy + 10);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 10px Inter, sans-serif";
          ctx.fillText("x1000 RPM", rCx, rCy + 28);

          liveClusterTex.needsUpdate = true;
        },
        syncSwitchesVisual: function (doorOpen) {
          var tvIsOn = !!(typeof global !== "undefined" && global.sheruBusTvSystem && global.sheruBusTvSystem.isPoweredOn);
          var djIsOn = !!(typeof global !== "undefined" && typeof global.sheruBusMusicBeat === "number" && global.sheruBusMusicBeat > 0.01);
          var states = {
            ignition: !!this.engineOn,
            handbrake: !!this.handBrakeOn,
            door: !!doorOpen,
            lights: !!this.cabinLightsOn,
            wipers: !!this.wipersOn,
            headlights: !!this.headlightsOn,
            hazard: this.indicatorMode === 2,
            fan: !!this.fanOn,
            tv: tvIsOn,
            music: djIsOn
          };
          Object.keys(states).forEach(function (k) {
            var sw = rockerSwitches[k];
            if (!sw) return;
            var isOn = states[k];
            if (sw.mat && sw.mat.color) sw.mat.color.setHex(isOn ? sw.onCol : sw.offCol);
            sw.mesh.rotation.x = isOn ? -0.26 : 0.22;
          });
          if (isPlayerBus && cabinLedMat && cabinLedMat.color) {
            cabinLedMat.color.setHex(this.cabinLightsOn ? (isKeralaWhiteDj ? 0x38bdf8 : (isDjMassCoach ? 0xf59e0b : 0xbae6fd)) : 0x1e293b);
          }
          if (cabinPointLight) {
            cabinPointLight.intensity = this.cabinLightsOn ? 0.50 : 0.0;
          }
          if (busHeadlightBeam) {
            busHeadlightBeam.intensity = (this.headlightsOn && this.engineOn) ? 3.2 : (this.headlightsOn ? 1.2 : 0.0);
          }
          if (busHeadlightGlowL) busHeadlightGlowL.visible = !!this.headlightsOn;
          if (busHeadlightGlowR) busHeadlightGlowR.visible = !!this.headlightsOn;
        },
        update: function (dt, signedSpeed, steer, wantAcc, wantBrk, nowMs, isRaining, doorOpen, navCtx) {
          var sDt = Math.min(0.05, Math.max(0.004, dt || 0.016));
          var tNow = nowMs || Date.now();
          var absSpd = Math.abs(signedSpeed || 0);
          var kmh = absSpd * 2.2;
          var gearCode = !this.engineOn ? "N" : (signedSpeed < -0.4 ? "R" : (signedSpeed > 0.4 ? "D" : "N"));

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

          // Smoothly animate Pneumatic Parking Handbrake Lever based on REAL handBrakeOn state!
          var tgtHBrk = this.handBrakeOn ? 0.50 : -0.18;
          this._smoothHBrake += (tgtHBrk - this._smoothHBrake) * Math.min(1, sDt * 10);
          handBrakePivot.rotation.x = this._smoothHBrake;

          // Smoothly twist 3D Ignition Key when Engine is turned ON/OFF!
          var tgtIgn = this.engineOn ? 0.72 : 0.0;
          this._smoothIgnRot += (tgtIgn - this._smoothIgnRot) * Math.min(1, sDt * 14);
          if (ignKeyHead) ignKeyHead.rotation.x = this._smoothIgnRot;

          // Smoothly tilt Left Indicator Stalk + blink exterior & dash turn signals!
          var tgtStalkL = Math.PI * 0.44 + (this.indicatorMode === -1 ? -0.22 : (this.indicatorMode === 1 ? 0.22 : 0));
          this._smoothStalkL += (tgtStalkL - this._smoothStalkL) * Math.min(1, sDt * 14);
          if (colStalkL) colStalkL.rotation.z = this._smoothStalkL;

          var blinkOn = Math.floor(tNow / 420) % 2 === 0;
          var sigLOn = blinkOn && (this.indicatorMode === -1 || this.indicatorMode === 2);
          var sigROn = blinkOn && (this.indicatorMode === 1 || this.indicatorMode === 2);
          if (turnSigLMat) turnSigLMat.color.setHex(sigLOn ? 0xffb000 : 0x3b2608);
          if (turnSigRMat) turnSigRMat.color.setHex(sigROn ? 0xffb000 : 0x3b2608);
          if (isPlayerBus && wingHazardMat && wingHazardMat.emissive) {
            var hazFlash = (this.indicatorMode === 2 && blinkOn);
            wingHazardMat.emissive.setHex(hazFlash ? 0xff2222 : 0x7f1d1d);
            wingHazardMat.emissiveIntensity = hazFlash ? 1.85 : 0.45;
          }

          // Spin Stainless Tamil Nadu Driver Cabin Fan smoothly!
          if (this.fanOn && this.engineOn) {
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

          // Update illuminated rocker switches + cabin lights + headlight beam + Private Volvo exterior light show!
          this.syncSwitchesVisual(doorOpen);
          if (privateLightRig) {
            privateLightRig.update(nowMs, this.cabinLightsOn);
          }

          // Redraw live speedometer & RPM cluster at ~12 Hz for smooth needles & blinking turn arrows
          if (isPlayerBus && liveClusterCtx && (!this._lastDashDraw || (tNow - this._lastDashDraw) > 80)) {
            this._lastDashDraw = tNow;
            var rpmNorm = this.engineOn ? Math.min(1, 0.16 + (kmh / 135) * 0.62 + (wantAcc ? 0.24 : 0)) : 0;
            this.redrawCluster(kmh, rpmNorm, gearCode, !!doorOpen, blinkOn);
          }
          // Redraw live GPS navigation monitor at ~4 Hz
          if (isPlayerBus && liveGpsCtx && (!this._lastGpsDraw || (tNow - this._lastGpsDraw) > 240)) {
            this._lastGpsDraw = tNow;
            this.redrawGps(kmh, gearCode, !!doorOpen, navCtx || { nowMs: tNow });
          }
        },
        triggerHornVisual: function (nowMs) {
          this._hornUntil = (nowMs || performance.now()) + 380;
        }
      };
      if (isPlayerBus) {
        cockpitState.syncSwitchesVisual(false);
        cockpitState.redrawCluster(0, 0.18, "N", false, false);
        cockpitState.redrawGps(0, "N", false, { zone: "SHERU VILLAGE", km: 0, heading: "N", nowMs: Date.now() });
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
              if (da.isBifold) {
                // Smooth pneumatic bi-fold double-leaf opening (both front & rear curb doors!)
                if (da.frontPivot) da.frontPivot.rotation.y = -e * 1.48;
                if (da.rearPivot) da.rearPivot.rotation.y = e * 1.48;
              } else {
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
          rearGeo.setIndex(new THREE.BufferAttribute(use32 ? new Uint32Array(rearIdx) : new Uint16Array(rearIdx), 1));
          frontGeo.setIndex(new THREE.BufferAttribute(use32 ? new Uint32Array(frontIdx) : new Uint16Array(frontIdx), 1));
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
      var isBusKind = kind === "bus" || kind === "setc_coach";
      var busVariant = styleName === "aries_tourist"
        ? "aries_tourist"
        : (styleName === "kerala_white_dj"
          ? "kerala_white_dj"
          : (styleName === "dj_mass_coach"
            ? "dj_mass_coach"
            : (styleName === "sheru_travels"
              ? "sheru_travels"
              : (styleName === "volvo_private"
                ? "volvo_private"
                : (styleName === "tnstc_yellow_local"
                  ? "tnstc_yellow_local"
                  : (styleName === "tnstc_blue_covai"
                    ? "tnstc_blue_covai"
                    : ((styleName === "volvo_tn" || (isPlayerBus && styleName !== "tnstc_traffic")) ? "volvo_tn" : "tnstc_traffic")))))));
      if (isBusKind && (busVariant === "sheru_travels" || busVariant === "dj_mass_coach" || busVariant === "kerala_white_dj" || busVariant === "aries_tourist")) {
        // Bespoke Flagship Coach (ARIES TOURIST, SHERU TRAVELS 3-Axle, KERALA MASS DJ Black, or KERALA WHITE DJ!)
        var sheruRoot = new THREE.Group();
        sheruRoot.name = busVariant === "aries_tourist"
          ? "AriesTouristDeviantFormCoach"
          : (busVariant === "kerala_white_dj"
            ? "KeralaWhiteDjCoach"
            : (busVariant === "dj_mass_coach" ? "KeralaMassDj3AxleCoach" : "SheruTravelsFlagship3AxleCoach"));
        var defPaint = busVariant === "aries_tourist" ? 0xdce2e8 : (busVariant === "kerala_white_dj" ? 0xf8fafc : 0x06080e);
        addGltfBusInterior(sheruRoot, !!isPlayerBus, busVariant, paintColor != null ? paintColor : defPaint, privateProfile);
        sheruRoot.userData.realGltfVehicle = true;
        sheruRoot.userData.vehicleKind = kind;
        sheruRoot.userData.wheels = Array.isArray(sheruRoot.userData.busAlloyWheels) ? sheruRoot.userData.busAlloyWheels.slice() : [];
        sheruRoot.userData.frontSteers = Array.isArray(sheruRoot.userData.busFrontSteers) ? sheruRoot.userData.busFrontSteers.slice() : [];
        sheruRoot.userData.wheelRadius = busVariant === "aries_tourist" ? 0.53 : 0.48;
        return sheruRoot;
      }
      if (isBusKind && busVariant === "tnstc_yellow_local") {
        // Bespoke 100%-Accurate 2-Axle TNSTC 152 ECR Government Local Bus (zero mismatched coach GLB shell!)
        var tnstcLocalRoot = new THREE.Group();
        tnstcLocalRoot.name = "TnstcYellowLocal152EcrBus";
        addGltfBusInterior(tnstcLocalRoot, !!isPlayerBus, "tnstc_yellow_local", paintColor != null ? paintColor : 0xf4c41c, privateProfile);
        tnstcLocalRoot.userData.realGltfVehicle = true;
        tnstcLocalRoot.userData.vehicleKind = kind;
        tnstcLocalRoot.userData.wheels = Array.isArray(tnstcLocalRoot.userData.busAlloyWheels) ? tnstcLocalRoot.userData.busAlloyWheels.slice() : [];
        tnstcLocalRoot.userData.frontSteers = Array.isArray(tnstcLocalRoot.userData.busFrontSteers) ? tnstcLocalRoot.userData.busFrontSteers.slice() : [];
        tnstcLocalRoot.userData.wheelRadius = 0.46;
        return tnstcLocalRoot;
      }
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
      if (isBusKind) {
        model.scale.x *= 1.24;
        model.position.x *= 1.24;
      }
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
    // Frame-budgeted queue for background traffic GLB upgrades so 60+ traffic vehicles
    // never stall the main thread in one synchronous post-load burst!
    var _trafficUpgradeQueue = [];
    var _trafficQueueActive = false;
    function scheduleTrafficUpgradeDrain() {
      if (_trafficQueueActive || _trafficUpgradeQueue.length === 0) return;
      _trafficQueueActive = true;
      var runTick = function () {
        _trafficQueueActive = false;
        if (_trafficUpgradeQueue.length === 0) return;
        var t0 = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
        // Process 1 traffic vehicle per animation frame (or up to 2 if ultra-fast <3ms)
        var processed = 0;
        while (_trafficUpgradeQueue.length > 0 && processed < 2) {
          var fn = _trafficUpgradeQueue.shift();
          try { fn(); } catch (e) {}
          processed++;
          var elapsed = ((typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now()) - t0;
          if (elapsed >= 4.5) break;
        }
        if (_trafficUpgradeQueue.length > 0) {
          scheduleTrafficUpgradeDrain();
        }
      };
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(runTick);
      } else {
        setTimeout(runTick, 16);
      }
    }

    function replaceWithRealGltf(targetGroup, kind, keepWheelsRef, keepFrontSteersRef, paintColor, styleName, isPlayerBus, privateProfile, highPriority) {
      if (!targetGroup) return;
      targetGroup.userData = targetGroup.userData || {};
      var swapToken = (targetGroup.userData._gltfSwapToken || 0) + 1;
      targetGroup.userData._gltfSwapToken = swapToken;
      var isImmediate = Boolean(isPlayerBus || highPriority || Array.isArray(keepWheelsRef) || Array.isArray(keepFrontSteersRef));

      function applyLoadedSource(source) {
        if (!targetGroup.userData || targetGroup.userData._gltfSwapToken !== swapToken) return;
        // Clone per vehicle; never share a mutable scene graph or paint material.
        var ready = prepareRealVehicle(source, kind, paintColor, isPlayerBus, styleName, privateProfile);
        for (var i = targetGroup.children.length - 1; i >= 0; i--) {
          var prevChild = targetGroup.children[i];
          targetGroup.remove(prevChild);
          disposeVehicleHierarchy(prevChild);
        }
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
      }

      if ((styleName === "sheru_travels" || styleName === "dj_mass_coach" || styleName === "kerala_white_dj" || styleName === "aries_tourist" || styleName === "tnstc_yellow_local") && (kind === "setc_coach" || kind === "bus")) {
        // Build bespoke Sheru Travels, Kerala Mass DJ, Kerala White DJ, or TNSTC 152 ECR Local Bus with zero GLB fetch delay!
        if (isImmediate) {
          applyLoadedSource(null);
        } else {
          _trafficUpgradeQueue.push(function () { applyLoadedSource(null); });
          scheduleTrafficUpgradeDrain();
        }
        return;
      }

      loadRealVehicle(kind).then(function (source) {
        if (!targetGroup.userData || targetGroup.userData._gltfSwapToken !== swapToken) return;
        if (isImmediate) {
          applyLoadedSource(source);
        } else {
          _trafficUpgradeQueue.push(function () { applyLoadedSource(source); });
          scheduleTrafficUpgradeDrain();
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
      // 2. SCULPTED CURVED AERODYNAMIC FRONT HOOD, FENDERS & BRAND-DISTINCT FASCIA
      // ----------------------------------------------------------------------
      var isMpvCar = o.style === "mpv";
      // Smooth Beveled Curved Front Nose, Aerodynamic Sloped Bonnet & Sculpted Wheel-Well Arch (Zero boxy slabs!)
      var frontHoodPts = isMpvCar
        ? [
            [0.84, 0.36],
            [2.16, 0.36],
            [2.32, 0.44],
            [2.38, 0.66],
            [2.34, 0.88],
            [2.16, 1.03],
            [1.62, 1.13],
            [0.86, 1.19]
          ]
        : [
            [0.84, 0.36],
            [2.18, 0.36],
            [2.34, 0.46],
            [2.38, 0.72],
            [2.33, 0.96],
            [2.14, 1.07],
            [1.56, 1.14],
            [0.86, 1.18]
          ];
      var frontSculptBody = extrudeSideProfile(frontHoodPts, 1.98, 0.11, paintMat);
      root.add(frontSculptBody);

      // Dark Recessed Inner Wheel-Well Liners (front & rear) so spinning alloys nest inside realistic dark arches!
      var wellInnerMat = new THREE.MeshStandardMaterial({ color: 0x090c12, roughness: 0.92, metalness: 0.06 });
      [-1, 1].forEach(function (side) {
        [1.44, -1.40].forEach(function (wz) {
          var wellDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.465, 0.465, 0.32, 20, 1, false, 0, Math.PI), wellInnerMat);
          wellDrum.rotation.z = Math.PI / 2;
          wellDrum.rotation.x = Math.PI / 2;
          wellDrum.position.set(side * 0.86, 0.43, wz);
          root.add(wellDrum);
        });
      });

      // Twin sculpted hood power-dome shoulder creases flowing seamlessly along the curved bonnet
      [-0.62, 0.62].forEach(function (rx) {
        var domeCrease = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.036, 1.18), paintMat);
        domeCrease.position.set(rx, 1.125, 1.50);
        domeCrease.rotation.x = 0.085;
        root.add(domeCrease);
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

      if (isMpvCar) {
        // Sleek Horizontal 4-Bar Chrome Innova-Style MPV Grille + Satin Chrome Trim Surround
        var mpvSlatYs = [0.95, 0.87, 0.79, 0.71];
        mpvSlatYs.forEach(function (sy, idx) {
          var wBar = 1.14 - idx * 0.06;
          var hBar = new THREE.Mesh(new THREE.BoxGeometry(wBar, 0.026, 0.045), chromeMat);
          hBar.position.set(0, sy, 2.362);
          root.add(hBar);
        });
        var mpvBadgeRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 10, 22), chromeMat);
        mpvBadgeRing.position.set(0, 0.86, 2.39);
        var mpvBadgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.020, 0.022), chromeMat);
        mpvBadgeBar.position.set(0, 0.86, 2.39);
        root.add(mpvBadgeRing, mpvBadgeBar);
      } else {
        // 7 Vertical Sculpted Satin-Silver/Gunmetal Mahindra Grille Bars (left 4 + right 4 + central emblem bay)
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
      }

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
      // Smooth Sculpted Beveled Rear Quarter & Curved Tailgate Shell (z = -2.36 .. -1.04)
      var rearBodyPts = [
        [-2.24, 0.38],
        [-1.02, 0.38],
        [-1.02, 1.15],
        [-1.78, 1.18],
        [-2.26, 1.16],
        [-2.36, 0.96],
        [-2.37, 0.58]
      ];
      var rearLower = extrudeSideProfile(rearBodyPts, 2.02, 0.10, paintMat);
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

      // Sculpted Curved Aerodynamic Roof Crown, Contoured Cant Rails & Flush Panoramic Skyroof!
      var roofFrontPts = [
        [-0.24, 1.77],
        [0.34, 1.74],
        [0.42, 1.78],
        [0.26, 1.84],
        [-0.24, 1.855]
      ];
      var roofFront = extrudeSideProfile(roofFrontPts, 1.76, 0.06, paintMat);
      var roofRearPts = [
        [isMpvCar ? -2.28 : -2.18, 1.74],
        [-1.34, 1.76],
        [-1.34, 1.845],
        [isMpvCar ? -2.08 : -1.96, 1.83],
        [isMpvCar ? -2.36 : -2.32, 1.77]
      ];
      var roofRear = extrudeSideProfile(roofRearPts, 1.76, 0.06, paintMat);
      var roofHeadliner = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.03, 0.50), headlinerMat);
      roofHeadliner.position.set(0, 1.755, 0.10);
      var sunroofGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.24), sunroofGlassMat);
      sunroofGlass.rotation.x = -Math.PI / 2;
      sunroofGlass.position.set(0, 1.835, -0.80);
      [-1, 1].forEach(function (side) {
        var rSidePts = [
          [isMpvCar ? -2.22 : -2.12, 1.75],
          [0.36, 1.74],
          [0.24, 1.835],
          [-0.60, 1.855],
          [isMpvCar ? -2.06 : -1.94, 1.825]
        ];
        var rSide = extrudeSideProfile(rSidePts, 0.22, 0.045, paintMat);
        rSide.position.x = side * 0.77;
        root.add(rSide);
      });
      // Integrated High-Mount LED Stop Lamp + Gloss-Black Shark-Fin Antenna
      var highBrake = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.04), tailLedMat);
      highBrake.position.set(0, 1.78, isMpvCar ? -2.375 : -2.335);
      var sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.145, 4), blackGlossMat);
      sharkFin.position.set(0, 1.895, -1.76);
      sharkFin.rotation.x = -0.32;
      root.add(roofFront, roofRear, roofHeadliner, sunroofGlass, highBrake, sharkFin);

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

      // Dark Glossy Sun-Control Cooling Rear Glass + Perimeter Rubber Frame + Vertical Sculpted LED Tail-Lamp Blades + Rear Roof Spoiler
      var rearCoolingGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b2228,
        roughness: 0.05,
        metalness: 0.78,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2.3,
        transparent: false,
        side: THREE.DoubleSide
      });
      var rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.72), rearCoolingGlassMat);
      rearGlass.position.set(0, 1.80, -2.72);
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
        // Sleek Sculpted 3D Midnight Navy 7-Seater MPV (spinning/steering 18" alloys, opening doors, AdrenoX interior, zero torn glass!)
        mesh = buildKolliMPV();
        realGltfKind = null;
        realPaintHex = 0x1b2b48;
        customSpecs = {
          key: "mpv",
          name: "MPV 7-Seater",
          maxFwd: 58,
          maxRev: -16,
          accel: 35,
          brake: 65,
          turnRate: 1.98,
          camRadius: 8.4,
          camHeight: 1.46,
          eyeX: -0.44,
          eyeY: 1.36,
          eyeZ: 0.14,
          halfW: 1.02,
          halfL: 2.38,
          hornFreqs: [380, 475],
          driverSeat: { x: -0.44, y: 0.02, z: 0.04, scale: 0.66, spineLean: -0.10, hipFlex: 1.46, hipSplay: 0.08, kneeBend: -1.28, armPitch: -0.36, armRaise: 1.36, foreBend: 0.22 }
        };
      } else {
        // Sleek Sculpted 3D Mahindra XUV 7XO SUV (curved metallic bodywork, spinning/steering 18" diamond-cut alloys, swinging doors & AdrenoX cockpit!)
        var paintColor = style === "benz_suv" ? 0xd2c9bc : (colorHex || 0xc8beb1);
        mesh = buildShowroomPlayerCar({ style: style, color: paintColor, plate: "TN 09 CX 4488", displayName: "XUV 7XO SUV" });
        realGltfKind = null;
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
          eyeX: -0.44,
          eyeY: 1.36,
          eyeZ: 0.14,
          halfW: 1.02,
          halfL: 2.38,
          hornFreqs: [345, 435],
          driverSeat: { x: -0.44, y: 0.02, z: 0.04, scale: 0.66, spineLean: -0.10, hipFlex: 1.46, hipSplay: 0.08, kneeBend: -1.28, armPitch: -0.36, armRaise: 1.36, foreBend: 0.22 }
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
      // Supports Kerala White DJ ("kerala_white_dj"), Kerala Mass DJ ("dj_mass_coach"), Sheru Travels Flagship ("sheru_travels"),
      // SETC Volvo ("volvo_tn"), Private Luxury Tourist Volvo ("volvo_private"), TNSTC Yellow Local ("tnstc_yellow_local"),
      // and TNSTC Coimbatore Route 32 Blue-White Town Bus ("tnstc_blue_covai")!
      var resolvedStyle = busStyle === "aries_tourist"
        ? "aries_tourist"
        : (busStyle === "kerala_white_dj"
          ? "kerala_white_dj"
          : (busStyle === "dj_mass_coach"
            ? "dj_mass_coach"
            : (busStyle === "sheru_travels"
              ? "sheru_travels"
              : (busStyle === "volvo_private"
                ? "volvo_private"
                : (busStyle === "tnstc_yellow_local"
                  ? "tnstc_yellow_local"
                  : (busStyle === "tnstc_blue_covai" ? "tnstc_blue_covai" : "volvo_tn"))))));
      var colorPreset = resolveBusColorPreset(resolvedStyle, paintHex);
      if (!busGroup.userData || !busGroup.userData.realGltfVehicle) {
        var mesh = buildRealSetcBus(
          resolvedStyle === "aries_tourist"
            ? "ARIES TOURIST • DEVIANT FORM"
            : (resolvedStyle === "kerala_white_dj"
              ? "KERALA WHITE KING • KOCHI"
              : (resolvedStyle === "dj_mass_coach"
                ? "SHERU DJ KING • KERALA MASS EDITION"
                : (resolvedStyle === "sheru_travels"
                  ? "SHERU TRAVELS • PRIVATE LIMITED"
                  : (resolvedStyle === "volvo_private"
                    ? "KRITHIKA • PRIVATE VOLVO"
                    : (resolvedStyle === "tnstc_blue_covai"
                      ? "32 • GANDHIPURAM ↔ COIMBATORE"
                      : (resolvedStyle === "tnstc_yellow_local" ? "152 ECR • CUDDALORE ↔ CHENNAI" : "CHENNAI ↔ KANYAKUMARI")))))),
          resolvedStyle === "aries_tourist"
            ? "KL 07 AR 0001"
            : (resolvedStyle === "kerala_white_dj"
              ? "KL 07 KW 7777"
              : (resolvedStyle === "dj_mass_coach"
                ? "KL 07 DJ 7777"
                : (resolvedStyle === "sheru_travels"
                  ? "TN 01 SH 0001"
                  : (resolvedStyle === "tnstc_blue_covai"
                    ? "TN 38 N 3195"
                    : (resolvedStyle === "tnstc_yellow_local" ? "TN 32 N 5092" : "TN 01 AN 6753")))))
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
      var resolvedStyle = busStyle === "aries_tourist"
        ? "aries_tourist"
        : (busStyle === "kerala_white_dj"
          ? "kerala_white_dj"
          : (busStyle === "dj_mass_coach"
            ? "dj_mass_coach"
            : (busStyle === "sheru_travels"
              ? "sheru_travels"
              : (busStyle === "volvo_private"
                ? "volvo_private"
                : (busStyle === "tnstc_yellow_local"
                  ? "tnstc_yellow_local"
                  : (busStyle === "tnstc_blue_covai" ? "tnstc_blue_covai" : "volvo_tn"))))));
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
      if (vehKey === "aries_tourist") {
        var arModel = prepareRealVehicle(null, "setc_coach", 0xdce2e8, false, "aries_tourist");
        return Promise.resolve({ model: arModel, radius: 10.9, targetY: 1.88 });
      }
      if (vehKey === "kerala_white_dj") {
        var kwModel = prepareRealVehicle(null, "setc_coach", 0xf8fafc, false, "kerala_white_dj");
        return Promise.resolve({ model: kwModel, radius: 10.9, targetY: 1.88 });
      }
      if (vehKey === "dj_mass_coach") {
        var djModel = prepareRealVehicle(null, "setc_coach", 0x06080e, false, "dj_mass_coach");
        return Promise.resolve({ model: djModel, radius: 10.9, targetY: 1.88 });
      }
      if (vehKey === "sheru_travels") {
        // Wait briefly for the 4-view blueprint PNG so the 3D Garage selector card displays the HD gold lion!
        return new Promise(function (resolve) {
          var done = false;
          function finish() {
            if (done) return;
            done = true;
            var m = prepareRealVehicle(null, "setc_coach", 0x06080e, false, "sheru_travels");
            resolve({ model: m, radius: 10.9, targetY: 1.88 });
          }
          onSheruBlueprintReady(finish);
          setTimeout(finish, 1200);
        });
      }
      if (vehKey === "local_bus") {
        var ylModel = prepareRealVehicle(null, "setc_coach", 0xf4c41c, false, "tnstc_yellow_local");
        return Promise.resolve({ model: ylModel, radius: 9.2, targetY: 1.55 });
      }
      if (vehKey === "private_bus" || vehKey === "covai_blue_bus" || vehKey === "bus") {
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
          var fb = buildRealSetcBus("SHERU TRAVELS", "TN 01 SH 0001");
          return { model: fb, radius: 9.2, targetY: 1.55 };
        });
      }
      if (vehKey === "mahindra_xuv7xo" || vehKey === "mpv") {
        var showroomCar = vehKey === "mpv"
          ? buildKolliMPV()
          : buildShowroomPlayerCar({ style: "mahindra_xuv7xo", color: 0xc8beb1, plate: "TN 09 CX 4488", displayName: "XUV 7XO SUV" });
        return Promise.resolve({ model: showroomCar, radius: 5.5, targetY: 0.96 });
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

    var _garageThumbRunActive = false;
    function renderGarage3DThumbnails(renderer, keys, onThumbReady) {
      if (!renderer || !Array.isArray(keys) || !keys.length) return;
      // On mobile / performance tiers, keep instant 0ms crisp vector previews to avoid
      // 16x full 3D offscreen builds + synchronous readRenderTargetPixels VRAM OOM stalls!
      var eqThumb = getEngineQuality();
      if (eqThumb && eqThumb.garageThumbMode === "vector") return;
      if (global.SheruEngine && global.SheruEngine.hardware && global.SheruEngine.hardware.isMobile) return;
      // Immediately serve already-cached thumbnails & avoid duplicate concurrent studio sessions
      var pendingKeys = [];
      for (var ci = 0; ci < keys.length; ci++) {
        var ck = keys[ci];
        if (garageThumbCache[ck]) {
          if (typeof onThumbReady === "function") onThumbReady(ck, garageThumbCache[ck]);
        } else {
          pendingKeys.push(ck);
        }
      }
      if (!pendingKeys.length || _garageThumbRunActive) return;
      _garageThumbRunActive = true;

      var W = 192;
      var H = 104;
      var thumbScene = new THREE.Scene();
      thumbScene.background = new THREE.Color(0x0b1220);
      var hemi = new THREE.HemisphereLight(0xf0f7ff, 0x1e293b, 1.35);
      var keyLight = new THREE.DirectionalLight(0xfff7e6, 1.75);
      keyLight.position.set(10, 14, 14);
      var rimLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
      rimLight.position.set(-10, 8, -10);
      thumbScene.add(hemi, keyLight, rimLight);

      var floorGeo = new THREE.CircleGeometry(14, 24);
      var floorMat = new THREE.MeshStandardMaterial({ color: 0x172033, roughness: 0.65, metalness: 0.25 });
      var studioFloor = new THREE.Mesh(floorGeo, floorMat);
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
      function cleanupStudio() {
        _garageThumbRunActive = false;
        try { rt.dispose(); } catch (e) {}
        try { floorGeo.dispose(); } catch (e) {}
        try { floorMat.dispose(); } catch (e) {}
      }
      function isGarageStillOpen() {
        var gm = typeof document !== "undefined" ? document.getElementById("vehicle-garage-modal") : null;
        return !gm || !gm.classList.contains("hidden");
      }
      function scheduleNext() {
        if (!isGarageStillOpen()) {
          cleanupStudio();
          return;
        }
        if (typeof requestAnimationFrame === "function") {
          requestAnimationFrame(function () { setTimeout(processNext, 90); });
        } else {
          setTimeout(processNext, 90);
        }
      }
      function processNext() {
        if (idx >= pendingKeys.length || !isGarageStillOpen()) {
          cleanupStudio();
          return;
        }
        var k = pendingKeys[idx++];
        if (garageThumbCache[k]) {
          if (typeof onThumbReady === "function") onThumbReady(k, garageThumbCache[k]);
          setTimeout(processNext, 0);
          return;
        }
        buildGaragePreviewModelAsync(k).then(function (entry) {
          var mdl = entry && entry.model;
          try {
            if (!mdl) { scheduleNext(); return; }
            thumbScene.add(mdl);
            var ang = 0.62; // Hero front-three-quarter angle displaying front face, mirrors, headlights & side livery!
            var rad = entry.radius;
            var ty = entry.targetY;
            thumbCam.position.set(Math.sin(ang) * rad, ty + rad * 0.21, Math.cos(ang) * rad);
            thumbCam.lookAt(0, ty, 0.25);

            var prevTarget = renderer.getRenderTarget();
            var prevViewport = new THREE.Vector4();
            var prevScissor = new THREE.Vector4();
            var prevScissorTest = renderer.getScissorTest();
            var prevClearColor = new THREE.Color();
            var prevClearAlpha = renderer.getClearAlpha();
            renderer.getViewport(prevViewport);
            renderer.getScissor(prevScissor);
            renderer.getClearColor(prevClearColor);
            try {
              renderer.setRenderTarget(rt);
              renderer.setScissorTest(false);
              renderer.setViewport(0, 0, W, H);
              renderer.clear();
              renderer.render(thumbScene, thumbCam);
              renderer.readRenderTargetPixels(rt, 0, 0, W, H, pixelBuf);
            } finally {
              renderer.setRenderTarget(prevTarget);
              renderer.setViewport(prevViewport);
              renderer.setScissor(prevScissor);
              renderer.setScissorTest(prevScissorTest);
              renderer.setClearColor(prevClearColor, prevClearAlpha);
            }
            thumbScene.remove(mdl);
            disposeVehicleHierarchy(mdl);

            // Flip WebGL Y-axis cleanly into 2D ImageData
            var dst = imgData.data;
            var rowStride = W * 4;
            for (var y = 0; y < H; y++) {
              var srcRow = (H - 1 - y) * rowStride;
              var dstRow = y * rowStride;
              dst.set(pixelBuf.subarray(srcRow, srcRow + rowStride), dstRow);
            }
            ctx2d.putImageData(imgData, 0, 0);
            var url = "";
            try { url = c2d.toDataURL("image/webp", 0.88); } catch (we) {}
            if (!url || url.indexOf("data:image/webp") !== 0) {
              url = c2d.toDataURL("image/jpeg", 0.88);
            }
            garageThumbCache[k] = url;
            if (typeof onThumbReady === "function") onThumbReady(k, url);
          } catch (e) {
            if (mdl) {
              try { thumbScene.remove(mdl); disposeVehicleHierarchy(mdl); } catch (e2) {}
            }
          }
          scheduleNext();
        }).catch(function () {
          scheduleNext();
        });
      }
      scheduleNext();
    }

    function upgradeTrafficVehicles(vehiclesArr, initialDelayMs) {
      if (!Array.isArray(vehiclesArr) || vehiclesArr.length === 0) return;
      var eqTraffic = getEngineQuality();
      var trafficMode = (eqTraffic && eqTraffic.trafficUpgradeMode) || "deferred_full";
      var maxProceduralCount = trafficMode === "minimal" ? Math.min(vehiclesArr.length, 10) : vehiclesArr.length;
      var maxGltfCount = trafficMode === "minimal" ? 0 : (trafficMode === "deferred_light" ? 8 : vehiclesArr.length);
      var sliceBudgetMs = trafficMode === "minimal" ? 2.5 : (trafficMode === "deferred_light" ? 3.2 : 5.0);
      var runBatch = function () {
        var privateBusCounter = 0;
        var localBusCounter = 0;
        var gltfQueued = 0;
        var cursor = 0;
        function processSlice() {
          var t0 = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
          while (cursor < maxProceduralCount) {
            var i = cursor++;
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
              built = buildRealTnstcBus(!isCovaiTraffic, isCovaiTraffic ? "32 • GANDHIPURAM ↔ COIMBATORE" : "152 ECR • CUDDALORE ↔ CHENNAI", isCovaiTraffic ? "TN 38 N 3195" : "TN 32 N 5092");
            } else if (v.kind === "setc") {
              var sr = SETC_ROUTES[i % SETC_ROUTES.length];
              built = buildRealSetcBus(sr.route, sr.plate);
            } else if (v.kind === "bus") {
              var tr = TNSTC_ROUTES[i % TNSTC_ROUTES.length];
              built = buildRealTnstcBus(i % 2 === 0, tr.route, tr.plate);
            } else if (v.kind === "lorry") {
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
            // Only queue heavy GLB traffic swaps when quality budget permits
            if (gltfQueued < maxGltfCount) {
              var trafficPaint = v.color != null ? v.color : CAR_COLORS[i % CAR_COLORS.length];
              if (v.kind === "private_bus") {
                var profIdx = typeof v.privateProfileIndex === "number" ? v.privateProfileIndex : (privateBusCounter - 1);
                var privProfile = PRIVATE_ROAD_FLEET[Math.abs(profIdx) % PRIVATE_ROAD_FLEET.length];
                replaceWithRealGltf(v.mesh, "setc_coach", null, null, privProfile.paintHex, "volvo_private", false, privProfile, false);
                gltfQueued++;
              } else if (v.kind === "local_bus") {
                var useCovai = ((localBusCounter - 1) % 2 === 0);
                replaceWithRealGltf(v.mesh, "bus", null, null, useCovai ? 0x5b8be6 : 0xf5c410, useCovai ? "tnstc_blue_covai" : "tnstc_yellow_local", false, null, false);
                gltfQueued++;
              } else if (v.kind === "setc" || v.kind === "bus") {
                var covaiChance = (v.kind === "bus" && i % 2 === 0);
                replaceWithRealGltf(v.mesh, v.kind === "setc" ? "setc_coach" : "bus", null, null, covaiChance ? 0x5b8be6 : null, covaiChance ? "tnstc_blue_covai" : "tnstc_traffic", false, null, false);
                gltfQueued++;
              } else if (v.kind === "suv") {
                replaceWithRealGltf(v.mesh, "suv_luxury", null, null, trafficPaint, null, false, null, false);
                gltfQueued++;
              } else if (v.kind === "sedan" || v.kind === "car") {
                var trafficCarKind = (i % 6 === 0) ? "ferrari_car" : (i % 3 === 0 ? "sports_sedan" : (i % 3 === 1 ? "city_taxi" : "city_van"));
                replaceWithRealGltf(v.mesh, trafficCarKind, null, null, trafficPaint, null, false, null, false);
                gltfQueued++;
              } else if (v.kind === "taxi") {
                replaceWithRealGltf(v.mesh, "city_taxi", null, null, trafficPaint, null, false, null, false);
                gltfQueued++;
              } else if (v.kind === "van") {
                replaceWithRealGltf(v.mesh, "city_van", null, null, trafficPaint, null, false, null, false);
                gltfQueued++;
              } else if (v.kind === "police") {
                replaceWithRealGltf(v.mesh, "police_car", null, null, trafficPaint, null, false, null, false);
                gltfQueued++;
              }
            }
            var dt = ((typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now()) - t0;
            if (dt >= sliceBudgetMs) break;
          }
          if (cursor < maxProceduralCount) {
            if (typeof requestAnimationFrame === "function") requestAnimationFrame(processSlice);
            else setTimeout(processSlice, 16);
          }
        }
        processSlice();
      };
      if (typeof initialDelayMs === "number" && initialDelayMs > 0) {
        setTimeout(runBatch, initialDelayMs);
      } else {
        runBatch();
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
