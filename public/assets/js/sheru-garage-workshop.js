(function (global) {
  "use strict";

  // ============================================================================
  // SHERU CITY — 3D INDOOR CUSTOM GARAGE WORKSHOP & VEHICLE CUSTOMIZER
  // Enclosed pro automotive & bus workshop bay with rotating turntable,
  // hydraulic lifts, rolling tool chests, spare alloy racks, overhead LED
  // lightbars, 3-point studio lighting, and live multi-part vehicle customizer.
  // ============================================================================

  var STORAGE_KEY = "sheru_garage_customs_v3";

  var DEFAULT_CONFIG = {
    paintHex: null,
    paintFinish: "gloss",
    rimColor: "stock",
    windowTint: "smoke",
    underglow: "off",
    headlightColor: "stock",
    stance: "stock",
    engineTune: "stock",
    plateText: ""
  };

  var PAINT_FINISHES = {
    gloss: { label: "Gloss", roughness: 0.24, metalness: 0.25 },
    metallic: { label: "Metallic", roughness: 0.16, metalness: 0.78 },
    matte: { label: "Matte", roughness: 0.78, metalness: 0.06 }
  };

  var RIM_COLORS = {
    stock: { label: "Stock", hex: null, metalness: 0.65, roughness: 0.28 },
    chrome: { label: "Chrome Silver", hex: 0xe5edf7, metalness: 0.92, roughness: 0.12 },
    black: { label: "Gloss Black", hex: 0x161922, metalness: 0.45, roughness: 0.22 },
    gold: { label: "Gold Alloy", hex: 0xd99b26, metalness: 0.85, roughness: 0.20 },
    cyan: { label: "Neon Cyan", hex: 0x22d3ee, metalness: 0.65, roughness: 0.20 },
    red: { label: "Racing Red", hex: 0xdc2626, metalness: 0.55, roughness: 0.22 }
  };

  var WINDOW_TINTS = {
    clear: { label: "Clear", hex: 0xcbe8f8, opacity: 0.24 },
    light: { label: "Light Tint", hex: 0x5c7a96, opacity: 0.36 },
    smoke: { label: "Dark Smoke", hex: 0x1c2838, opacity: 0.52 },
    limo: { label: "Limo Black", hex: 0x090d14, opacity: 0.72 },
    blue: { label: "Blue Mirror", hex: 0x1e4e8c, opacity: 0.56 }
  };

  var UNDERGLOW_PRESETS = {
    off: { label: "Off", hex: 0x000000, enabled: false },
    cyan: { label: "Ice Cyan", hex: 0x22d3ee, enabled: true },
    gold: { label: "Gold Amber", hex: 0xfbbf24, enabled: true },
    magenta: { label: "Neon Pink", hex: 0xe879f9, enabled: true },
    blue: { label: "Electric Blue", hex: 0x3b82f6, enabled: true },
    emerald: { label: "Emerald", hex: 0x10b981, enabled: true },
    red: { label: "Laser Red", hex: 0xef4444, enabled: true },
    rgb: { label: "RGB Party", hex: 0x22d3ee, enabled: true, rgb: true }
  };

  var HEADLIGHT_PRESETS = {
    stock: { label: "Warm Halogen", hex: 0xfff3d1, intensity: 1.0 },
    ice: { label: "Ice White LED", hex: 0xe6f7ff, intensity: 1.35 },
    gold: { label: "Golden Fog", hex: 0xffc13b, intensity: 1.25 },
    xenon: { label: "Blue Xenon", hex: 0x60b5ff, intensity: 1.30 }
  };

  var STANCE_PRESETS = {
    low: { label: "Low Stance", offsetY: -0.10 },
    stock: { label: "Stock Height", offsetY: 0.0 },
    lift: { label: "High Lift", offsetY: 0.16 }
  };

  var ENGINE_TUNES = {
    stock: { label: "Stock Tune", speedMult: 1.00, accelMult: 1.00, badge: "100% Power" },
    sport: { label: "Sport Stage 1", speedMult: 1.15, accelMult: 1.22, badge: "+15% Speed" },
    turbo: { label: "Turbo Stage 2", speedMult: 1.32, accelMult: 1.42, badge: "+32% Turbo" }
  };

  var PAINT_SWATCHES = [
    { hex: 0xe8edf4, name: "Pearl White" },
    { hex: 0xdc1420, name: "Racing Red" },
    { hex: 0x5b8be6, name: "Kovai Sky Blue" },
    { hex: 0xf5c410, name: "TNSTC Yellow" },
    { hex: 0x181c24, name: "Midnight Black" },
    { hex: 0x1d4ed8, name: "Electric Blue" },
    { hex: 0x059669, name: "Peacock Emerald" },
    { hex: 0xea580c, name: "Sunset Orange" },
    { hex: 0x6d28d9, name: "Royal Violet" },
    { hex: 0xdb2777, name: "Neon Magenta" },
    { hex: 0x921424, name: "Ruby Crimson" },
    { hex: 0x0ea5e9, name: "Kerala Cyan" }
  ];

  function createSheruGarageWorkshop(THREE, opts) {
    opts = opts || {};
    var scene = opts.scene || null;
    var isMobile = !!opts.isMobile;

    var GARAGE_X = 0;
    var GARAGE_Y = 320;
    var GARAGE_Z = 0;
    var TURNTABLE_TOP_Y = GARAGE_Y + 0.14;

    var rootGroup = new THREE.Group();
    rootGroup.name = "SheruIndoorGarageWorkshop";
    rootGroup.position.set(GARAGE_X, GARAGE_Y, GARAGE_Z);
    rootGroup.visible = false;
    if (scene) scene.add(rootGroup);

    var built = false;
    var turntableRingMat = null;
    var turntableDisc = null;
    var neonWallStripMat = null;
    var studioLights = [];
    var autoSpinEnabled = true;

    // Load & persist customizations per vehicle key
    var customsStore = {};
    try {
      var raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") customsStore = parsed;
      }
    } catch (e) {}

    function saveStore() {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(customsStore));
        }
      } catch (e) {}
    }

    function getVehicleConfig(vehKey) {
      var key = String(vehKey || "default");
      var saved = customsStore[key];
      var out = {};
      var dk = Object.keys(DEFAULT_CONFIG);
      for (var i = 0; i < dk.length; i++) {
        var prop = dk[i];
        out[prop] = (saved && saved[prop] !== undefined) ? saved[prop] : DEFAULT_CONFIG[prop];
      }
      return out;
    }

    function setVehicleConfig(vehKey, patch) {
      var key = String(vehKey || "default");
      var cur = getVehicleConfig(key);
      if (patch && typeof patch === "object") {
        var pk = Object.keys(patch);
        for (var i = 0; i < pk.length; i++) {
          cur[pk[i]] = patch[pk[i]];
        }
      }
      customsStore[key] = cur;
      saveStore();
      return cur;
    }

    function resetVehicleConfig(vehKey) {
      var key = String(vehKey || "default");
      delete customsStore[key];
      saveStore();
      return getVehicleConfig(key);
    }

    // ------------------------------------------------------------------------
    // PROCEDURAL WORKSHOP TEXTURES (Zero external URLs, r128 sRGBEncoding)
    // ------------------------------------------------------------------------
    function makeCanvasTex(w, h, drawFn, repX, repY) {
      if (typeof document === "undefined") return null;
      var c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      var ctx = c.getContext("2d");
      if (ctx && typeof drawFn === "function") drawFn(ctx, w, h);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      if (repX || repY) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repX || 1, repY || 1);
      }
      return tex;
    }

    function buildShowroomFloorTexture() {
      return makeCanvasTex(1024, 1024, function (ctx, w, h) {
        // Honed dark architectural polished concrete / satin epoxy showroom floor
        var baseGrad = ctx.createLinearGradient(0, 0, w, h);
        baseGrad.addColorStop(0, "#151922");
        baseGrad.addColorStop(0.5, "#191f2a");
        baseGrad.addColorStop(1, "#131720");
        ctx.fillStyle = baseGrad;
        ctx.fillRect(0, 0, w, h);

        // Large-format architectural concrete slabs (4x4 per tile) with subtle tonal variance
        var step = w / 4;
        for (var gy = 0; gy < 4; gy++) {
          for (var gx = 0; gx < 4; gx++) {
            var shade = ((gx * 7 + gy * 13) % 5 - 2) * 3;
            var r = 24 + shade;
            var g = 29 + shade;
            var b = 39 + shade;
            ctx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
            ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);

            // Soft diagonal sheen highlight inside each honed slab
            var sg = ctx.createLinearGradient(gx * step, gy * step, (gx + 1) * step, (gy + 1) * step);
            sg.addColorStop(0, "rgba(255,255,255,0.032)");
            sg.addColorStop(0.5, "rgba(255,255,255,0.0)");
            sg.addColorStop(1, "rgba(0,0,0,0.05)");
            ctx.fillStyle = sg;
            ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
          }
        }

        // Precision recessed hairline expansion seams
        ctx.strokeStyle = "rgba(8, 11, 18, 0.72)";
        ctx.lineWidth = 3;
        for (var x = 0; x <= w; x += step) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (var y = 0; y <= h; y += step) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        ctx.strokeStyle = "rgba(186, 206, 232, 0.08)";
        ctx.lineWidth = 1;
        for (var x2 = 2; x2 <= w; x2 += step) {
          ctx.beginPath(); ctx.moveTo(x2, 0); ctx.lineTo(x2, h); ctx.stroke();
        }
        for (var y2 = 2; y2 <= h; y2 += step) {
          ctx.beginPath(); ctx.moveTo(0, y2); ctx.lineTo(w, y2); ctx.stroke();
        }

        // Fine terrazzo / honed mineral micro-grain
        for (var i = 0; i < 1400; i++) {
          var sx = (i * 173 + 31) % w;
          var sy = (i * 317 + 73) % h;
          ctx.fillStyle = (i % 3 === 0) ? "rgba(255,255,255,0.028)" : "rgba(0,0,0,0.07)";
          ctx.fillRect(sx, sy, 2, 2);
        }
      }, 4, 4);
    }

    function buildArchitecturalWallTexture() {
      return makeCanvasTex(512, 512, function (ctx, w, h) {
        // Modern board-formed dark architectural concrete panels
        var wg = ctx.createLinearGradient(0, 0, 0, h);
        wg.addColorStop(0, "#171c26");
        wg.addColorStop(0.65, "#1e2430");
        wg.addColorStop(1, "#131822");
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, w, h);

        // Horizontal architectural precast concrete reveal panels
        var panelH = h / 4;
        for (var py = 0; py < 4; py++) {
          var y0 = py * panelH;
          ctx.fillStyle = (py % 2 === 0) ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.045)";
          ctx.fillRect(0, y0, w, panelH - 3);
          // Shadow-reveal horizontal groove
          ctx.fillStyle = "rgba(5, 8, 14, 0.75)";
          ctx.fillRect(0, y0 + panelH - 3, w, 3);
          ctx.fillStyle = "rgba(203, 213, 225, 0.06)";
          ctx.fillRect(0, y0, w, 1);

          // Subtle architectural concrete tie-rod dimples
          ctx.fillStyle = "rgba(7, 10, 16, 0.45)";
          [w * 0.16, w * 0.5, w * 0.84].forEach(function (tx) {
            ctx.beginPath();
            ctx.arc(tx, y0 + panelH * 0.5, 3, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Vertical panel joint
        ctx.fillStyle = "rgba(6, 9, 15, 0.6)";
        ctx.fillRect(w * 0.5 - 1, 0, 2, h);

        // Sleek brushed dark-anodized datum trim bar & lower graphite plinth
        ctx.fillStyle = "#2b3342";
        ctx.fillRect(0, h * 0.76, w, 6);
        ctx.fillStyle = "rgba(251, 191, 36, 0.28)";
        ctx.fillRect(0, h * 0.76 + 6, w, 2);
        ctx.fillStyle = "#111620";
        ctx.fillRect(0, h * 0.775, w, h * 0.225);

        // Subtle stone/concrete micro texture
        for (var n = 0; n < 700; n++) {
          var nx = (n * 131) % w;
          var ny = (n * 227) % h;
          ctx.fillStyle = (n % 2 === 0) ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.05)";
          ctx.fillRect(nx, ny, 2, 2);
        }
      }, 4, 1);
    }

    function buildWoodSlatTexture() {
      return makeCanvasTex(512, 512, function (ctx, w, h) {
        // Deep charcoal acoustic felt backing behind warm American walnut vertical slats
        ctx.fillStyle = "#0e1117";
        ctx.fillRect(0, 0, w, h);

        var slatPitch = 32;
        var slatW = 20;
        for (var x = 0; x < w; x += slatPitch) {
          var tone = ((x / slatPitch) % 3);
          var sg = ctx.createLinearGradient(x, 0, x + slatW, 0);
          if (tone === 0) {
            sg.addColorStop(0, "#4a3020");
            sg.addColorStop(0.45, "#6b472f");
            sg.addColorStop(1, "#3b2417");
          } else if (tone === 1) {
            sg.addColorStop(0, "#543724");
            sg.addColorStop(0.5, "#775036");
            sg.addColorStop(1, "#41291a");
          } else {
            sg.addColorStop(0, "#462c1d");
            sg.addColorStop(0.5, "#63412b");
            sg.addColorStop(1, "#352014");
          }
          ctx.fillStyle = sg;
          ctx.fillRect(x + 2, 0, slatW, h);

          // Subtle vertical wood grain lines
          ctx.fillStyle = "rgba(24, 12, 6, 0.22)";
          ctx.fillRect(x + 6, 0, 2, h);
          ctx.fillStyle = "rgba(255, 224, 185, 0.08)";
          ctx.fillRect(x + 12, 0, 1, h);
        }
      }, 2, 1);
    }

    function buildGlassBayDoorTexture() {
      return makeCanvasTex(1024, 768, function (ctx, w, h) {
        // Modern full-view black anodized aluminum & smoked architectural glass sectional garage door
        ctx.fillStyle = "#0b0f17";
        ctx.fillRect(0, 0, w, h);

        var rows = 5;
        var cols = 4;
        var pad = 22;
        var cellW = (w - pad * (cols + 1)) / cols;
        var cellH = (h - pad * (rows + 1)) / rows;

        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var x = pad + c * (cellW + pad);
            var y = pad + r * (cellH + pad);

            // Smoked architectural glass pane with exterior twilight reflection gradient
            var gg = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
            if (r === rows - 1) {
              // Bottom solid brushed dark aluminum kick-panel
              gg.addColorStop(0, "#1c2330");
              gg.addColorStop(0.5, "#252e3e");
              gg.addColorStop(1, "#161c27");
            } else {
              gg.addColorStop(0, "#121b2c");
              gg.addColorStop(0.42, "#1c2b44");
              gg.addColorStop(0.55, "#233654");
              gg.addColorStop(1, "#0f1726");
            }
            ctx.fillStyle = gg;
            ctx.fillRect(x, y, cellW, cellH);

            if (r < rows - 1) {
              // Crisp architectural glass diagonal light reflection streak
              ctx.fillStyle = "rgba(186, 224, 255, 0.08)";
              ctx.beginPath();
              ctx.moveTo(x + cellW * 0.14, y);
              ctx.lineTo(x + cellW * 0.36, y);
              ctx.lineTo(x + cellW * 0.12, y + cellH);
              ctx.lineTo(x, y + cellH);
              ctx.closePath();
              ctx.fill();
            }

            // Inner anodized aluminum bevel highlight
            ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
          }
        }
      }, 1, 1);
    }

    function buildMezzanineWindowTexture() {
      return makeCanvasTex(1024, 256, function (ctx, w, h) {
        // Warm modern VIP Observation Lounge glass wall behind black mullions
        var lg = ctx.createLinearGradient(0, 0, 0, h);
        lg.addColorStop(0, "#2b2118");
        lg.addColorStop(0.35, "#423020");
        lg.addColorStop(0.75, "#241e1b");
        lg.addColorStop(1, "#141821");
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, w, h);

        // Warm recessed lounge ceiling linear lights & silhouettes inside VIP balcony
        for (var i = 0; i < 4; i++) {
          var cx = (i + 0.5) * (w / 4);
          var rg = ctx.createRadialGradient(cx, 54, 12, cx, 90, 150);
          rg.addColorStop(0, "rgba(255, 226, 168, 0.55)");
          rg.addColorStop(0.55, "rgba(251, 191, 36, 0.16)");
          rg.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = rg;
          ctx.fillRect(i * (w / 4), 0, w / 4, h);

          // Minimalist lounge linear pendant bar
          ctx.fillStyle = "rgba(255, 241, 212, 0.85)";
          ctx.fillRect(cx - 56, 36, 112, 6);
        }

        // Sleek dark-anodized architectural mullions
        ctx.fillStyle = "#0b0f17";
        ctx.fillRect(0, 0, w, 14);
        ctx.fillRect(0, h - 16, w, 16);
        for (var m = 0; m <= 4; m++) {
          ctx.fillRect(m * (w / 4) - 8, 0, 16, h);
        }
        // Glass specular sheen sweep
        ctx.fillStyle = "rgba(186, 224, 255, 0.08)";
        ctx.beginPath();
        ctx.moveTo(w * 0.08, 0);
        ctx.lineTo(w * 0.22, 0);
        ctx.lineTo(w * 0.12, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
      }, 1, 1);
    }

    function buildStudioSignageTexture() {
      return makeCanvasTex(1024, 256, function (ctx, w, h) {
        // Luxury obsidian brushed metallic architectural feature sign
        var grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#090c12");
        grad.addColorStop(0.5, "#111622");
        grad.addColorStop(1, "#090c12");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Subtle champagne-gold architectural hairline border
        ctx.strokeStyle = "rgba(234, 179, 8, 0.72)";
        ctx.lineWidth = 4;
        ctx.strokeRect(14, 14, w - 28, h - 28);

        // Soft warm-white center architectural backlight halo
        var halo = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, 380);
        halo.addColorStop(0, "rgba(255, 248, 232, 0.14)");
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(16, 16, w - 32, h - 32);

        ctx.textAlign = "center";
        ctx.fillStyle = "#f8fafc";
        ctx.font = "900 72px 'Plus Jakarta Sans', Arial, sans-serif";
        ctx.fillText("SHERU CUSTOMS", w * 0.5, 114);

        // Precision dual accent line
        var lineGrad = ctx.createLinearGradient(w * 0.22, 0, w * 0.78, 0);
        lineGrad.addColorStop(0, "rgba(251, 191, 36, 0)");
        lineGrad.addColorStop(0.3, "#f59e0b");
        lineGrad.addColorStop(0.7, "#38bdf8");
        lineGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = lineGrad;
        ctx.fillRect(w * 0.20, 134, w * 0.60, 4);

        ctx.fillStyle = "#fbbf24";
        ctx.font = "800 28px 'Plus Jakarta Sans', Arial, sans-serif";
        ctx.fillText("BESPOKE AUTOMOTIVE & COACH DESIGN STUDIO", w * 0.5, 180);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 21px 'Plus Jakarta Sans', Arial, sans-serif";
        ctx.fillText("COATING LAB  ·  FORGED ALLOYS  ·  AIR STANCE  ·  STAGE-3 DYNO", w * 0.5, 218);
      }, 1, 1);
    }

    function buildDynoScreenTexture() {
      return makeCanvasTex(512, 320, function (ctx, w, h) {
        // Modern wall-mounted telemetry & dyno calibration display
        ctx.fillStyle = "#070b13";
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 3;
        ctx.strokeRect(8, 8, w - 16, h - 16);

        // Top header bar
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(12, 12, w - 24, 38);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "800 18px Arial, sans-serif";
        ctx.fillText("SHERU DYNO & TELEMETRY  ·  BAY 01", 26, 37);
        ctx.fillStyle = "#10b981";
        ctx.beginPath(); ctx.arc(w - 30, 31, 6, 0, Math.PI * 2); ctx.fill();

        // Dyno grid area
        var gx = 28, gy = 68, gw = 290, gh = 175;
        ctx.fillStyle = "#0b1220";
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
        ctx.lineWidth = 1;
        for (var i = 0; i <= 5; i++) {
          var yy = gy + (gh / 5) * i;
          ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy); ctx.stroke();
        }
        for (var j = 0; j <= 6; j++) {
          var xx = gx + (gw / 6) * j;
          ctx.beginPath(); ctx.moveTo(xx, gy); ctx.lineTo(xx, gy + gh); ctx.stroke();
        }

        // Power curve (cyan)
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(gx + 6, gy + gh - 14);
        ctx.bezierCurveTo(gx + 95, gy + gh - 40, gx + 185, gy + 45, gx + gw - 12, gy + 18);
        ctx.stroke();

        // Torque curve (amber)
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(gx + 6, gy + gh - 50);
        ctx.bezierCurveTo(gx + 85, gy + 56, gx + 175, gy + 40, gx + gw - 12, gy + 82);
        ctx.stroke();

        // Right-side KPI cards
        var cards = [
          { lbl: "PEAK OUTPUT", val: "640 HP", col: "#22d3ee" },
          { lbl: "TORQUE", val: "1,850 Nm", col: "#fbbf24" },
          { lbl: "AIR STANCE", val: "ACTIVE", col: "#34d399" }
        ];
        for (var ci = 0; ci < cards.length; ci++) {
          var cy = 68 + ci * 62;
          ctx.fillStyle = "#111b2e";
          ctx.fillRect(334, cy, 152, 52);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 11px Arial, sans-serif";
          ctx.fillText(cards[ci].lbl, 346, cy + 18);
          ctx.fillStyle = cards[ci].col;
          ctx.font = "900 22px Arial, sans-serif";
          ctx.fillText(cards[ci].val, 346, cy + 43);
        }

        // Bottom status strip
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 13px Arial, sans-serif";
        ctx.fillText("LASER ALIGNMENT: 0.00°   ·   CERAMIC GLOSS: 98.4 GU   ·   CLIMATE: 21°C", 28, 282);
      }, 1, 1);
    }

    function buildTurntableTexture() {
      return makeCanvasTex(1024, 1024, function (ctx, w, h) {
        var cx = w * 0.5;
        var cy = h * 0.5;
        var rad = w * 0.49;

        // Precision brushed dark-titanium & obsidian showroom turntable
        var grd = ctx.createRadialGradient(cx, cy, 24, cx, cy, rad);
        grd.addColorStop(0, "#242c3b");
        grd.addColorStop(0.55, "#19202d");
        grd.addColorStop(0.88, "#121824");
        grd.addColorStop(0.95, "#2b3648");
        grd.addColorStop(1, "#1a2230");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);

        // Subtle brushed anodized radial sweep sheen
        for (var s = 0; s < 180; s++) {
          var angS = (s / 180) * Math.PI * 2;
          ctx.strokeStyle = (s % 2 === 0) ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.035)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angS) * rad, cy + Math.sin(angS) * rad);
          ctx.stroke();
        }

        // Architectural concentric precision machining rings
        [0.20, 0.42, 0.66, 0.84, 0.93, 0.97].forEach(function (r, idx) {
          ctx.strokeStyle = (idx === 4) ? "rgba(251, 191, 36, 0.35)" : "rgba(148, 163, 184, 0.22)";
          ctx.lineWidth = (idx === 4) ? 3 : 2;
          ctx.beginPath();
          ctx.arc(cx, cy, rad * r, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Precision degree vernier ticks along outer bezel
        for (var a = 0; a < 72; a++) {
          var ang = (a / 72) * Math.PI * 2;
          var isMajor = (a % 6 === 0);
          var r0 = rad * (isMajor ? 0.86 : 0.90);
          var r1 = rad * 0.955;
          ctx.strokeStyle = isMajor ? "rgba(248, 250, 252, 0.48)" : "rgba(148, 163, 184, 0.24)";
          ctx.lineWidth = isMajor ? 3 : 1.5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
          ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx.stroke();
        }
      }, 1, 1);
    }

    function buildContactShadowTexture() {
      return makeCanvasTex(512, 512, function (ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        // Elongated soft radial ambient occlusion shadow to ground vehicles on the turntable
        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(0.62, 1.0);
        var grd = ctx.createRadialGradient(0, 0, 20, 0, 0, w * 0.48);
        grd.addColorStop(0, "rgba(0, 0, 0, 0.68)");
        grd.addColorStop(0.52, "rgba(0, 0, 0, 0.36)");
        grd.addColorStop(0.82, "rgba(0, 0, 0, 0.10)");
        grd.addColorStop(1, "rgba(0, 0, 0, 0.0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }, 1, 1);
    }

    function buildToolShadowboardTexture() {
      return makeCanvasTex(512, 256, function (ctx, w, h) {
        ctx.fillStyle = "#111622";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);

        // Subtle carbon grid perforation
        ctx.fillStyle = "#090d14";
        for (var y = 22; y < h - 18; y += 18) {
          for (var x = 22; x < w - 18; x += 18) {
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Symmetrical brushed chrome wrench set
        ctx.fillStyle = "#cbd5e1";
        for (var wi = 0; wi < 9; wi++) {
          var wx = 34 + wi * 26;
          var wh = 54 + wi * 11;
          ctx.fillRect(wx, 42, 8, wh);
          ctx.beginPath(); ctx.arc(wx + 4, 40, 8.5, 0, Math.PI * 2); ctx.fill();
        }
        // Precision torque wrenches & matte-crimson drivers
        for (var si = 0; si < 6; si++) {
          var sx = 294 + si * 32;
          ctx.fillStyle = (si % 2 === 0) ? "#dc2626" : "#38bdf8";
          ctx.fillRect(sx, 48, 12, 38);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(sx + 4, 86, 4, 98);
        }
      }, 1, 1);
    }

    // ------------------------------------------------------------------------
    // BUILD MODERN LUXURY 3D AUTOMOTIVE DESIGN & TUNING STUDIO
    // ------------------------------------------------------------------------
    function ensureBuilt() {
      if (built) return;
      built = true;

      var W = 60;
      var D = 56;
      var H = 14.6;
      var halfW = W * 0.5;
      var halfD = D * 0.5;

      var floorTex = buildShowroomFloorTexture();
      var wallTex = buildArchitecturalWallTexture();
      var woodTex = buildWoodSlatTexture();
      var glassDoorTex = buildGlassBayDoorTexture();
      var mezzTex = buildMezzanineWindowTexture();
      var signTex = buildStudioSignageTexture();
      var dynoTex = buildDynoScreenTexture();
      var ttTex = buildTurntableTexture();
      var shadowTex = buildContactShadowTexture();
      var toolTex = buildToolShadowboardTexture();

      // Rich PBR Material Palette with distinct roughness/metalness contrast
      var floorMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: floorTex,
        roughness: 0.18,
        metalness: 0.28
      });
      var wallMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: wallTex,
        roughness: 0.74,
        metalness: 0.12
      });
      var woodSlatMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: woodTex,
        roughness: 0.62,
        metalness: 0.06
      });
      var ceilingMat = new THREE.MeshStandardMaterial({
        color: 0x0b0f17,
        roughness: 0.88,
        metalness: 0.12
      });
      var darkAnodizedMat = new THREE.MeshStandardMaterial({
        color: 0x1a202c,
        roughness: 0.34,
        metalness: 0.78
      });
      var brushedAlumMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.26,
        metalness: 0.86
      });
      var chromeMat = new THREE.MeshStandardMaterial({
        color: 0xe8eef5,
        roughness: 0.12,
        metalness: 0.94
      });
      var crimsonMat = new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.28,
        metalness: 0.52
      });
      var goldMat = new THREE.MeshStandardMaterial({
        color: 0xd99b26,
        roughness: 0.24,
        metalness: 0.84
      });
      var obsidianGlossMat = new THREE.MeshStandardMaterial({
        color: 0x0f141e,
        roughness: 0.20,
        metalness: 0.62
      });
      var tireMat = new THREE.MeshStandardMaterial({
        color: 0x12151c,
        roughness: 0.88,
        metalness: 0.04
      });
      var smokedGlassMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.10,
        metalness: 0.55,
        transparent: true,
        opacity: 0.42
      });

      var ledNeutralMat = new THREE.MeshBasicMaterial({ color: 0xf6faff });
      var ledWarmMat = new THREE.MeshBasicMaterial({ color: 0xffdf9e });
      neonWallStripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      turntableRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      // 1. Honed Showroom Floor & Matte Architectural Ceiling
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      rootGroup.add(floor);

      var ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceilingMat);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.y = H;
      rootGroup.add(ceiling);

      // Recessed brushed-aluminum architectural floor inlay channels framing the central stage
      var floorStripLongGeo = new THREE.PlaneGeometry(20.6, 0.18);
      var floorStripSideGeo = new THREE.PlaneGeometry(0.18, 20.6);
      [[-10.3, 0, true], [10.3, 0, true], [0, -10.3, false], [0, 10.3, false]].forEach(function (ch) {
        var mesh = new THREE.Mesh(ch[2] ? floorStripSideGeo : floorStripLongGeo, brushedAlumMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(ch[0], 0.012, ch[1]);
        rootGroup.add(mesh);
      });

      // 2. Enclosed Modern Concrete Architectural Walls
      var backWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
      backWall.position.set(0, H * 0.5, -halfD);
      rootGroup.add(backWall);

      var frontWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
      frontWall.position.set(0, H * 0.5, halfD);
      frontWall.rotation.y = Math.PI;
      rootGroup.add(frontWall);

      var leftWall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
      leftWall.position.set(-halfW, H * 0.5, 0);
      leftWall.rotation.y = Math.PI / 2;
      rootGroup.add(leftWall);

      var rightWall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
      rightWall.position.set(halfW, H * 0.5, 0);
      rightWall.rotation.y = -Math.PI / 2;
      rootGroup.add(rightWall);

      // 3. Signature Luxury Feature Back Wall (Walnut Acoustic Slat Wings + Backlit Signage + Mezzanine)
      // Flanking warm American walnut vertical wood-slat accent panels
      var slatWingGeo = new THREE.BoxGeometry(9.6, 8.2, 0.22);
      var slatL = new THREE.Mesh(slatWingGeo, woodSlatMat);
      slatL.position.set(-14.6, 4.1, -halfD + 0.14);
      rootGroup.add(slatL);
      var slatR = new THREE.Mesh(slatWingGeo, woodSlatMat);
      slatR.position.set(14.6, 4.1, -halfD + 0.14);
      rootGroup.add(slatR);

      // Warm recessed vertical LED wall-washer accent blades framing the walnut panels
      var wallWasherGeo = new THREE.BoxGeometry(0.10, 7.8, 0.10);
      [-9.75, 9.75, -19.45, 19.45].forEach(function (wx) {
        var wLight = new THREE.Mesh(wallWasherGeo, ledWarmMat);
        wLight.position.set(wx, 4.1, -halfD + 0.24);
        rootGroup.add(wLight);
      });

      // Central obsidian architectural monolith backdrop
      var centerMonolith = new THREE.Mesh(new THREE.BoxGeometry(18.6, 8.4, 0.24), obsidianGlossMat);
      centerMonolith.position.set(0, 4.2, -halfD + 0.14);
      rootGroup.add(centerMonolith);

      // Backlit 3D Floating "SHERU CUSTOMS" Studio Signage
      var signBackglow = new THREE.Mesh(new THREE.BoxGeometry(15.2, 3.85, 0.10), ledWarmMat);
      signBackglow.position.set(0, 6.2, -halfD + 0.26);
      rootGroup.add(signBackglow);

      var signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(14.8, 3.55, 0.22),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissiveMap: signTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.56,
          roughness: 0.24,
          metalness: 0.22
        })
      );
      signBoard.position.set(0, 6.2, -halfD + 0.42);
      rootGroup.add(signBoard);

      // Upper VIP Observation Mezzanine Lounge Windows (Back wall upper tier + Left/Right upper galleries)
      var mezzMat = new THREE.MeshStandardMaterial({
        map: mezzTex,
        emissiveMap: mezzTex,
        emissive: new THREE.Color(0xffdfa8),
        emissiveIntensity: 0.55,
        roughness: 0.14,
        metalness: 0.45
      });
      var backMezz = new THREE.Mesh(new THREE.BoxGeometry(36.0, 2.55, 0.18), mezzMat);
      backMezz.position.set(0, 10.1, -halfD + 0.18);
      rootGroup.add(backMezz);

      // Sleek architectural mezzanine floor fascia beam + smoked glass balcony rail
      var mezzBeam = new THREE.Mesh(new THREE.BoxGeometry(W - 0.6, 0.42, 0.65), darkAnodizedMat);
      mezzBeam.position.set(0, 8.65, -halfD + 0.35);
      rootGroup.add(mezzBeam);
      var mezzAccentStrip = new THREE.Mesh(new THREE.BoxGeometry(W - 1.2, 0.08, 0.10), neonWallStripMat);
      mezzAccentStrip.position.set(0, 8.42, -halfD + 0.64);
      rootGroup.add(mezzAccentStrip);

      // Upper Mezzanine Viewing Windows on Left & Right Walls
      var sideMezzGeo = new THREE.BoxGeometry(0.18, 2.45, 22.0);
      var leftMezz = new THREE.Mesh(sideMezzGeo, mezzMat);
      leftMezz.position.set(-halfW + 0.18, 9.9, 0);
      rootGroup.add(leftMezz);
      var rightMezz = new THREE.Mesh(sideMezzGeo, mezzMat);
      rightMezz.position.set(halfW - 0.18, 9.9, 0);
      rootGroup.add(rightMezz);

      // Continuous horizontal recessed LED accent cove strips along left & right walls
      var sideCoveGeo = new THREE.BoxGeometry(0.10, 0.11, D - 3.6);
      var leftCove = new THREE.Mesh(sideCoveGeo, neonWallStripMat);
      leftCove.position.set(-halfW + 0.16, 8.35, 0);
      rootGroup.add(leftCove);
      var rightCove = new THREE.Mesh(sideCoveGeo, neonWallStripMat);
      rightCove.position.set(halfW - 0.16, 8.35, 0);
      rootGroup.add(rightCove);

      // 4. Modern Full-View Black Aluminum & Smoked Glass Drive-Out Door (Front wall +Z)
      var glassDoorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(11.6, 7.8, 0.28),
        new THREE.MeshStandardMaterial({
          map: glassDoorTex,
          roughness: 0.18,
          metalness: 0.68
        })
      );
      glassDoorMesh.position.set(0, 3.9, halfD - 0.22);
      rootGroup.add(glassDoorMesh);

      // Clean architectural dark-anodized portal surround (zero yellow hazard stripes!)
      var doorHeader = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.55, 0.58), darkAnodizedMat);
      doorHeader.position.set(0, 8.05, halfD - 0.30);
      rootGroup.add(doorHeader);
      [-6.05, 6.05].forEach(function (dx) {
        var jamb = new THREE.Mesh(new THREE.BoxGeometry(0.50, 7.8, 0.58), darkAnodizedMat);
        jamb.position.set(dx, 3.9, halfD - 0.30);
        rootGroup.add(jamb);
      });
      var doorTransomLed = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.10, 0.12), ledNeutralMat);
      doorTransomLed.position.set(0, 7.75, halfD - 0.52);
      rootGroup.add(doorTransomLed);

      // Flanking walnut wood-slat accent panels on front wall beside the glass bay door (pushed wide near outer corners!)
      var frontSlatGeo = new THREE.BoxGeometry(15.0, 8.2, 0.20);
      var fSlatL = new THREE.Mesh(frontSlatGeo, woodSlatMat);
      fSlatL.position.set(-19.2, 4.1, halfD - 0.14);
      rootGroup.add(fSlatL);
      var fSlatR = new THREE.Mesh(frontSlatGeo, woodSlatMat);
      fSlatR.position.set(19.2, 4.1, halfD - 0.14);
      rootGroup.add(fSlatR);

      // 5. Signature Modern Hexagonal Overhead LED Detailing Ceiling Grid + Architectural Columns
      var hexGroup = new THREE.Group();
      hexGroup.position.set(0, H - 0.95, 0);

      // Suspended matte-black structural ceiling frame perimeter
      var frameW = 24.4;
      var frameD = 22.4;
      var frameBarX = new THREE.BoxGeometry(frameW, 0.22, 0.28);
      var frameBarZ = new THREE.BoxGeometry(0.28, 0.22, frameD);
      [-frameD * 0.5, frameD * 0.5].forEach(function (fz) {
        var b = new THREE.Mesh(frameBarX, darkAnodizedMat);
        b.position.set(0, 0.12, fz);
        hexGroup.add(b);
      });
      [-frameW * 0.5, frameW * 0.5].forEach(function (fx) {
        var b = new THREE.Mesh(frameBarZ, darkAnodizedMat);
        b.position.set(fx, 0.12, 0);
        hexGroup.add(b);
      });

      // Honeycomb Hexagonal LED Tube Array (crisp modern supercar studio lighting signature!)
      var hexRadius = 2.65;
      var hexEdgeLen = hexRadius * 0.96;
      var hexTubeGeo = new THREE.BoxGeometry(hexEdgeLen, 0.08, 0.16);
      var hexHousingGeo = new THREE.BoxGeometry(hexEdgeLen + 0.06, 0.10, 0.22);
      var hexDx = hexRadius * 1.62;
      var hexDz = hexRadius * Math.sqrt(3) * 0.94;
      var hexCenters = [
        [0, 0],
        [0, -hexDz], [0, hexDz],
        [-hexDx, -hexDz * 0.5], [-hexDx, hexDz * 0.5],
        [hexDx, -hexDz * 0.5], [hexDx, hexDz * 0.5],
        [-hexDx * 2, -hexDz], [-hexDx * 2, 0], [-hexDx * 2, hexDz],
        [hexDx * 2, -hexDz], [hexDx * 2, 0], [hexDx * 2, hexDz]
      ];
      for (var hi = 0; hi < hexCenters.length; hi++) {
        var hcx = hexCenters[hi][0];
        var hcz = hexCenters[hi][1];
        for (var e = 0; e < 6; e++) {
          var a0 = (e / 6) * Math.PI * 2;
          var a1 = ((e + 1) / 6) * Math.PI * 2;
          var mx = hcx + (Math.cos(a0) + Math.cos(a1)) * 0.5 * hexRadius;
          var mz = hcz + (Math.sin(a0) + Math.sin(a1)) * 0.5 * hexRadius;
          var rot = Math.atan2(Math.sin(a1) - Math.sin(a0), Math.cos(a1) - Math.cos(a0));

          var hBar = new THREE.Mesh(hexHousingGeo, darkAnodizedMat);
          hBar.position.set(mx, 0.04, mz);
          hBar.rotation.y = -rot;
          hexGroup.add(hBar);

          var lBar = new THREE.Mesh(hexTubeGeo, ledNeutralMat);
          lBar.position.set(mx, -0.02, mz);
          lBar.rotation.y = -rot;
          hexGroup.add(lBar);
        }
      }
      // Subtle perimeter warm cove LEDs around the suspended ceiling frame
      var coveLenX = new THREE.BoxGeometry(frameW - 0.6, 0.08, 0.12);
      var coveLenZ = new THREE.BoxGeometry(0.12, 0.08, frameD - 0.6);
      [-frameD * 0.5 + 0.18, frameD * 0.5 - 0.18].forEach(function (cz) {
        var cBar = new THREE.Mesh(coveLenX, ledNeutralMat);
        cBar.position.set(0, -0.02, cz);
        hexGroup.add(cBar);
      });
      [-frameW * 0.5 + 0.18, frameW * 0.5 - 0.18].forEach(function (cx) {
        var cBar = new THREE.Mesh(coveLenZ, ledNeutralMat);
        cBar.position.set(cx, -0.02, 0);
        hexGroup.add(cBar);
      });
      rootGroup.add(hexGroup);

      // Architectural wrapped dark-titanium columns along left & right walls with vertical accent trim
      var colGeo = new THREE.BoxGeometry(0.72, H, 0.72);
      var colTrimGeo = new THREE.BoxGeometry(0.08, 7.6, 0.10);
      [-14.5, -5.0, 5.0, 14.5].forEach(function (zp) {
        var pL = new THREE.Mesh(colGeo, darkAnodizedMat);
        pL.position.set(-halfW + 0.36, H * 0.5, zp);
        rootGroup.add(pL);
        var tL = new THREE.Mesh(colTrimGeo, brushedAlumMat);
        tL.position.set(-halfW + 0.74, 4.1, zp);
        rootGroup.add(tL);

        var pR = new THREE.Mesh(colGeo, darkAnodizedMat);
        pR.position.set(halfW - 0.36, H * 0.5, zp);
        rootGroup.add(pR);
        var tR = new THREE.Mesh(colTrimGeo, brushedAlumMat);
        tR.position.set(halfW - 0.74, 4.1, zp);
        rootGroup.add(tR);
      });

      // 6. Precision Luxury Showroom Turntable (Radius 8.0m, Top at y = 0.14m)
      var ttOuterBezel = new THREE.Mesh(
        new THREE.CylinderGeometry(8.42, 8.68, 0.07, 64),
        darkAnodizedMat
      );
      ttOuterBezel.position.set(0, 0.035, 0);
      rootGroup.add(ttOuterBezel);

      turntableDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(7.92, 8.16, 0.14, 64),
        new THREE.MeshStandardMaterial({
          map: ttTex,
          roughness: 0.24,
          metalness: 0.68
        })
      );
      turntableDisc.position.set(0, 0.07, 0);
      turntableDisc.receiveShadow = true;
      rootGroup.add(turntableDisc);

      // Glowing Recessed Perimeter LED Halo Ring around turntable
      var ttRing = new THREE.Mesh(
        new THREE.TorusGeometry(8.18, 0.065, 12, 72),
        turntableRingMat
      );
      ttRing.rotation.x = Math.PI / 2;
      ttRing.position.set(0, 0.095, 0);
      rootGroup.add(ttRing);

      // Outer hairline brushed-chrome architectural trim ring
      var ttTrimRing = new THREE.Mesh(
        new THREE.TorusGeometry(8.56, 0.035, 8, 72),
        brushedAlumMat
      );
      ttTrimRing.rotation.x = Math.PI / 2;
      ttTrimRing.position.set(0, 0.055, 0);
      rootGroup.add(ttTrimRing);

      // Soft radial ambient-occlusion contact shadow grounded right onto the turntable surface
      var contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(11.6, 14.2),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.88,
          depthWrite: false
        })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.set(0, 0.144, 0);
      rootGroup.add(contactShadow);

      // 7. Modern Studio Equipment, Modular Cabinets, Dyno Wall, Alloy Showcase & Asymmetric Lifts
      // (a) Modern Matte-Black & Crimson Modular Pro-Series Cabinet Workstation (Left Wall)
      var cabWall = new THREE.Group();
      cabWall.position.set(-halfW + 1.05, 0, 0);
      cabWall.rotation.y = Math.PI / 2;

      var lowerCab = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.12, 0.96), obsidianGlossMat);
      lowerCab.position.set(0, 0.56, 0);
      cabWall.add(lowerCab);
      // Brushed stainless steel workbench countertop
      var counterTop = new THREE.Mesh(new THREE.BoxGeometry(9.32, 0.09, 1.06), brushedAlumMat);
      counterTop.position.set(0, 1.16, 0.02);
      cabWall.add(counterTop);
      // Precision crimson drawer fronts & chrome handles
      for (var bay = 0; bay < 4; bay++) {
        var bx = -3.3 + bay * 2.2;
        for (var dr = 0; dr < 3; dr++) {
          var drawerFace = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.25, 0.05), (bay % 2 === 0) ? crimsonMat : darkAnodizedMat);
          drawerFace.position.set(bx, 0.24 + dr * 0.30, 0.49);
          cabWall.add(drawerFace);
          var handle = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.035, 0.05), chromeMat);
          handle.position.set(bx, 0.30 + dr * 0.30, 0.53);
          cabWall.add(handle);
        }
      }
      // Precision Tool Shadowboard & Under-Cabinet Task LED
      var shadowBoard = new THREE.Mesh(
        new THREE.BoxGeometry(8.8, 1.55, 0.10),
        new THREE.MeshStandardMaterial({ map: toolTex, roughness: 0.42, metalness: 0.35 })
      );
      shadowBoard.position.set(0, 2.02, -0.34);
      cabWall.add(shadowBoard);

      var upperCab = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.15, 0.66), obsidianGlossMat);
      upperCab.position.set(0, 3.42, -0.14);
      cabWall.add(upperCab);
      var underCabLed = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.06, 0.08), ledNeutralMat);
      underCabLed.position.set(0, 2.83, 0.10);
      cabWall.add(underCabLed);

      // Tall Pro-Series Tool Locker Cabinets flanking the bench
      [-5.45, 5.45].forEach(function (lx) {
        var locker = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.0, 0.96), obsidianGlossMat);
        locker.position.set(lx, 2.0, 0);
        cabWall.add(locker);
        var lockerAccent = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.6, 0.06), crimsonMat);
        lockerAccent.position.set(lx, 2.0, 0.49);
        cabWall.add(lockerAccent);
      });
      rootGroup.add(cabWall);

      // (b) Live Wall-Mounted Digital Dyno & Telemetry Studio Screens (Back-Left & Back-Right Walls)
      var dynoMat = new THREE.MeshStandardMaterial({
        map: dynoTex,
        emissiveMap: dynoTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.72,
        roughness: 0.16,
        metalness: 0.25
      });
      [[-14.6, 4.0, -halfD + 0.36, 0], [14.6, 4.0, -halfD + 0.36, 0]].forEach(function (ds) {
        var bezel = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.25, 0.14), obsidianGlossMat);
        bezel.position.set(ds[0], ds[1], ds[2]);
        rootGroup.add(bezel);
        var scr = new THREE.Mesh(new THREE.PlaneGeometry(4.94, 3.0), dynoMat);
        scr.position.set(ds[0], ds[1], ds[2] + 0.08);
        rootGroup.add(scr);
      });

      // (c) Illuminated Luxury Forged Alloy Wheel Showcase Wall (Right Wall)
      var alloyWall = new THREE.Group();
      alloyWall.position.set(halfW - 0.85, 0, 0);
      alloyWall.rotation.y = -Math.PI / 2;

      var alcoveBack = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.2, 0.22), obsidianGlossMat);
      alcoveBack.position.set(0, 2.35, -0.35);
      alloyWall.add(alcoveBack);
      // Illuminated top & bottom showcase LED light bars
      var showcaseLedTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 0.10), ledNeutralMat);
      showcaseLedTop.position.set(0, 4.35, 0.05);
      alloyWall.add(showcaseLedTop);
      var showcaseLedBot = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 0.10), neonWallStripMat);
      showcaseLedBot.position.set(0, 0.32, 0.05);
      alloyWall.add(showcaseLedBot);

      // Smoked glass floating shelf plinths
      [0.85, 2.55].forEach(function (sy) {
        var shelf = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 0.72), smokedGlassMat);
        shelf.position.set(0, sy, 0.08);
        alloyWall.add(shelf);
      });

      var dispTireGeo = new THREE.TorusGeometry(0.45, 0.17, 10, 22);
      var dispRimGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18);
      var dispHubGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.30, 12);
      var dispSpokeGeo = new THREE.BoxGeometry(0.56, 0.05, 0.06);
      var alloyPalette = [chromeMat, goldMat, crimsonMat, brushedAlumMat, new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.18 })];

      for (var row = 0; row < 2; row++) {
        for (var col = 0; col < 5; col++) {
          var wx = -3.5 + col * 1.75;
          var wy = row === 0 ? 1.52 : 3.22;
          var rimMatUse = alloyPalette[(col + row * 2) % alloyPalette.length];

          var wHolder = new THREE.Group();
          wHolder.position.set(wx, wy, 0.08);
          wHolder.rotation.y = 0.24; // Subtle showroom display angle!

          var wt = new THREE.Mesh(dispTireGeo, tireMat);
          wHolder.add(wt);

          var wr = new THREE.Mesh(dispRimGeo, rimMatUse);
          wr.rotation.x = Math.PI / 2;
          wHolder.add(wr);

          var wh = new THREE.Mesh(dispHubGeo, darkAnodizedMat);
          wh.rotation.x = Math.PI / 2;
          wHolder.add(wh);

          for (var spk = 0; spk < 3; spk++) {
            var spMesh = new THREE.Mesh(dispSpokeGeo, rimMatUse);
            spMesh.rotation.z = (spk / 3) * Math.PI;
            spMesh.position.z = 0.10;
            wHolder.add(spMesh);
          }
          alloyWall.add(wHolder);
        }
      }
      rootGroup.add(alloyWall);

      // (d) Twin Modern Asymmetric 2-Post Hydraulic Studio Lifts (Charcoal + Crimson Engineering)
      function addModernHydraulicLift(lx, lz, rotY) {
        var lg = new THREE.Group();
        lg.position.set(lx, 0, lz);
        lg.rotation.y = rotY || 0;

        var postGeo = new THREE.BoxGeometry(0.46, 4.75, 0.42);
        var basePlateGeo = new THREE.BoxGeometry(1.05, 0.10, 1.05);
        var carriageGeo = new THREE.BoxGeometry(0.56, 0.85, 0.56);
        var pistonGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.6, 12);
        var padGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.08, 12);

        [-2.35, 2.35].forEach(function (px) {
          var post = new THREE.Mesh(postGeo, darkAnodizedMat);
          post.position.set(px, 2.375, 0);
          lg.add(post);

          var stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.3, 0.44), crimsonMat);
          stripe.position.set(px > 0 ? px - 0.22 : px + 0.22, 2.35, 0);
          lg.add(stripe);

          var base = new THREE.Mesh(basePlateGeo, brushedAlumMat);
          base.position.set(px, 0.05, 0);
          lg.add(base);

          var carriage = new THREE.Mesh(carriageGeo, crimsonMat);
          carriage.position.set(px, 0.65, 0.06);
          lg.add(carriage);

          var piston = new THREE.Mesh(pistonGeo, chromeMat);
          piston.position.set(px, 2.55, -0.10);
          lg.add(piston);

          // Twin articulated lift arms with rubber pads
          [-0.45, 0.45].forEach(function (az) {
            var arm = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.18), brushedAlumMat);
            arm.position.set(px > 0 ? px - 0.72 : px + 0.72, 0.34, az);
            arm.rotation.y = (px > 0 ? -1 : 1) * (az > 0 ? 0.22 : -0.22);
            lg.add(arm);

            var pad = new THREE.Mesh(padGeo, tireMat);
            pad.position.set(px > 0 ? px - 1.38 : px + 1.38, 0.42, az * 1.35);
            lg.add(pad);
          });
        });

        var overheadBeam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.30, 0.38), darkAnodizedMat);
        overheadBeam.position.set(0, 4.78, 0);
        lg.add(overheadBeam);
        var beamAccent = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 0.40), crimsonMat);
        beamAccent.position.set(0, 4.78, 0);
        lg.add(beamAccent);

        rootGroup.add(lg);
      }
      addModernHydraulicLift(-24.2, -16.5, Math.PI / 2);
      addModernHydraulicLift(24.2, -16.5, -Math.PI / 2);

      // (e) Sleek Matte-Black & Crimson Rolling Detailing Trolleys (Near Outer Front Corners)
      function addDetailingTrolley(tx, tz, rotY) {
        var tg = new THREE.Group();
        tg.position.set(tx, 0, tz);
        tg.rotation.y = rotY || 0;

        var chassis = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.96, 0.72), obsidianGlossMat);
        chassis.position.y = 0.62;
        tg.add(chassis);
        var tray = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.78), brushedAlumMat);
        tray.position.y = 1.12;
        tg.add(tray);
        for (var di = 0; di < 3; di++) {
          var trim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.05), (di === 0) ? crimsonMat : chromeMat);
          trim.position.set(0, 0.32 + di * 0.26, 0.37);
          tg.add(trim);
        }
        [[-0.55, -0.26], [0.55, -0.26], [-0.55, 0.26], [0.55, 0.26]].forEach(function (wc) {
          var cw = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), tireMat);
          cw.rotation.z = Math.PI / 2;
          cw.position.set(wc[0], 0.08, wc[1]);
          tg.add(cw);
        });
        rootGroup.add(tg);
      }
      addDetailingTrolley(-25.0, 15.5, Math.PI / 2 - 0.18);
      addDetailingTrolley(25.0, 15.5, -Math.PI / 2 + 0.18);

      // (f) Architectural Studio Photography Softbox Monolith Stands (Wide Outer Corners — 100% Clear of 360° Orbit!)
      [
        [-21.5, 17.5, 0.85],
        [21.5, 17.5, -0.85],
        [-21.5, -17.5, Math.PI - 0.85],
        [21.5, -17.5, -Math.PI + 0.85]
      ].forEach(function (sl) {
        var stand = new THREE.Group();
        stand.position.set(sl[0], 0, sl[1]);
        stand.rotation.y = sl[2];

        var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 16), darkAnodizedMat);
        foot.position.y = 0.04;
        stand.add(foot);
        var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 3.1, 10), brushedAlumMat);
        mast.position.y = 1.55;
        stand.add(mast);
        var panelBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.12), obsidianGlossMat);
        panelBack.position.set(0, 3.15, 0);
        stand.add(panelBack);
        var panelDiffuser = new THREE.Mesh(new THREE.PlaneGeometry(1.60, 0.92), ledNeutralMat);
        panelDiffuser.position.set(0, 3.15, 0.07);
        stand.add(panelDiffuser);
        rootGroup.add(stand);
      });

      // 8. Calibrated 3-Point + Under-Bounce Modern Studio Lighting
      var hemiStudio = new THREE.HemisphereLight(0xf6faff, 0x1e2533, 0.98);
      hemiStudio.position.set(0, H, 0);
      rootGroup.add(hemiStudio);
      studioLights.push(hemiStudio);

      var keyStudio = new THREE.DirectionalLight(0xfff9f0, 1.32);
      keyStudio.position.set(9, 13, 12);
      keyStudio.target.position.set(0, 1.5, 0);
      rootGroup.add(keyStudio);
      rootGroup.add(keyStudio.target);
      studioLights.push(keyStudio);

      var rimStudio = new THREE.DirectionalLight(0x93c5fd, 0.88);
      rimStudio.position.set(-13, 9, -12);
      rimStudio.target.position.set(0, 1.6, 0);
      rootGroup.add(rimStudio);
      rootGroup.add(rimStudio.target);
      studioLights.push(rimStudio);

      var fillStudio = new THREE.DirectionalLight(0xfde68a, 0.42);
      fillStudio.position.set(-10, 5.5, 10);
      fillStudio.target.position.set(0, 1.2, 0);
      rootGroup.add(fillStudio);
      rootGroup.add(fillStudio.target);
      studioLights.push(fillStudio);

      var bounceStudio = new THREE.DirectionalLight(0xcbd5e1, 0.24);
      bounceStudio.position.set(0, 0.5, 11);
      bounceStudio.target.position.set(0, 1.6, 0);
      rootGroup.add(bounceStudio);
      rootGroup.add(bounceStudio.target);
      studioLights.push(bounceStudio);

      // Freeze every static studio mesh (zero per-frame matrix recomputation for locked high FPS!)
      rootGroup.updateMatrixWorld(true);
      rootGroup.traverse(function (obj) {
        if (obj === rootGroup || obj === turntableDisc || obj.isLight) return;
        obj.matrixAutoUpdate = false;
      });
    }

    // ------------------------------------------------------------------------
    // LIVE VEHICLE CUSTOMISATION ENGINE (Works on ALL 15 Vehicles!)
    // ------------------------------------------------------------------------
    function isGlassMaterial(mat) {
      if (!mat) return false;
      if (mat.transparent && mat.opacity > 0.12 && mat.opacity < 0.92) return true;
      var n = String(mat.name || "").toLowerCase();
      return n.indexOf("glass") >= 0 || n.indexOf("window") >= 0 || n.indexOf("windshield") >= 0;
    }

    function isLikelyRimMesh(mesh) {
      if (!mesh || !mesh.isMesh) return false;
      var n = String(mesh.name || "").toLowerCase();
      var pName = (mesh.parent && mesh.parent.name) ? String(mesh.parent.name).toLowerCase() : "";
      if (n.indexOf("rim") >= 0 || n.indexOf("alloy") >= 0 || n.indexOf("hub") >= 0 || n.indexOf("spoke") >= 0) return true;
      var inWheel = (n.indexOf("wheel") >= 0 || pName.indexOf("wheel") >= 0 || pName.indexOf("axle") >= 0);
      if (inWheel && mesh.material && mesh.material.color) {
        var c = mesh.material.color;
        var lum = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
        // Skip dark matte rubber tires (low lum & high roughness); keep metallic/bright hub/rim parts!
        if (lum > 0.20 || (mesh.material.metalness || 0) > 0.42) return true;
      }
      return false;
    }

    function isLikelyHeadlightMesh(mesh) {
      if (!mesh || !mesh.isMesh || !mesh.material) return false;
      var n = String(mesh.name || "").toLowerCase();
      if (n.indexOf("headlight") >= 0 || n.indexOf("headlamp") >= 0 || n.indexOf("beam") >= 0 || n.indexOf("drl") >= 0) return true;
      var m = mesh.material;
      if (m.emissive && m.emissiveIntensity > 0.4) {
        var ec = m.emissive;
        // Bright warm/white/amber emissive (exclude red brake lights!)
        if (ec.r > 0.65 && ec.g > 0.55 && ec.b > 0.25) return true;
      }
      return false;
    }

    function isLikelyPaintableBodyMesh(mesh, isBus) {
      if (!mesh || !mesh.isMesh || !mesh.material) return false;
      var n = String(mesh.name || "").toLowerCase();
      if (n.indexOf("sherucustom") >= 0 || n.indexOf("underglow") >= 0 || n.indexOf("plate") >= 0) return false;
      if (n.indexOf("wheel") >= 0 || n.indexOf("tire") >= 0 || n.indexOf("rim") >= 0 || n.indexOf("glass") >= 0 || n.indexOf("window") >= 0) return false;
      if (n.indexOf("seat") >= 0 || n.indexOf("interior") >= 0 || n.indexOf("dash") >= 0 || n.indexOf("driver") >= 0) return false;
      var p = mesh.parent;
      while (p) {
        var pn = String(p.name || "").toLowerCase();
        if (pn.indexOf("interior") >= 0 || pn.indexOf("cockpit") >= 0 || pn.indexOf("wheel") >= 0 || pn.indexOf("sherucustom") >= 0 || pn.indexOf("passenger") >= 0) {
          return false;
        }
        p = p.parent;
      }
      var m = mesh.material;
      if (Array.isArray(m) || !m.color || isGlassMaterial(m)) return false;
      if (m.isMeshBasicMaterial) return false;
      if (m.emissiveIntensity && m.emissiveIntensity > 0.55) return false;
      if (isBus && m.map) return false; // Preserve rich Kerala / TNSTC / Sheru painted livery textures!
      // Skip pure black rubber/trim or pure chrome
      var lum = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11;
      if (!isBus && lum < 0.08 && (m.roughness || 0.5) > 0.65) return false;
      return true;
    }

    function ensureClonedMaterial(mesh) {
      if (!mesh || !mesh.material || Array.isArray(mesh.material)) return null;
      if (!mesh.userData) mesh.userData = {};
      if (!mesh.userData._sheruCustomMatCloned) {
        mesh.userData._sheruOrigColor = mesh.material.color ? mesh.material.color.getHex() : null;
        mesh.userData._sheruOrigRough = typeof mesh.material.roughness === "number" ? mesh.material.roughness : 0.4;
        mesh.userData._sheruOrigMetal = typeof mesh.material.metalness === "number" ? mesh.material.metalness : 0.2;
        mesh.userData._sheruOrigOpacity = typeof mesh.material.opacity === "number" ? mesh.material.opacity : 1.0;
        mesh.userData._sheruOrigEmissive = mesh.material.emissive ? mesh.material.emissive.getHex() : null;
        mesh.material = mesh.material.clone();
        mesh.userData._sheruCustomMatCloned = true;
      }
      return mesh.material;
    }

    function buildUnderglowRig(vehicleRoot, mode) {
      if (!vehicleRoot) return null;
      var existing = vehicleRoot.getObjectByName("SheruCustomUnderglowRig");
      if (existing) {
        vehicleRoot.remove(existing);
        existing.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
      }

      // Compute neat vehicle dimensions by mode / vehicleSpecs
      var sp = (vehicleRoot.userData && vehicleRoot.userData.vehicleSpecs) ? vehicleRoot.userData.vehicleSpecs : null;
      var halfW = mode === "bus" ? 1.42 : (mode === "bike" ? 0.34 : (sp && sp.halfW ? sp.halfW * 0.88 : 0.92));
      var halfL = mode === "bus" ? 5.20 : (mode === "bike" ? 0.92 : (sp && sp.halfL ? sp.halfL * 0.78 : 2.10));
      var stripY = mode === "bike" ? 0.20 : 0.24;

      var rig = new THREE.Group();
      rig.name = "SheruCustomUnderglowRig";

      var stripMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      var sideGeo = new THREE.BoxGeometry(0.08, 0.06, halfL * 1.82);
      var endGeo = new THREE.BoxGeometry(halfW * 1.72, 0.06, 0.08);

      var sL = new THREE.Mesh(sideGeo, stripMat); sL.position.set(-halfW, stripY, 0); rig.add(sL);
      var sR = new THREE.Mesh(sideGeo, stripMat); sR.position.set(halfW, stripY, 0); rig.add(sR);
      var sF = new THREE.Mesh(endGeo, stripMat); sF.position.set(0, stripY, halfL); rig.add(sF);
      var sB = new THREE.Mesh(endGeo, stripMat); sB.position.set(0, stripY, -halfL); rig.add(sB);

      // Soft floor glow projection pool under vehicle (zero extra PointLight cost!)
      var glowTex = makeCanvasTex(128, 256, function (ctx, w, h) {
        var g = ctx.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, h * 0.48);
        g.addColorStop(0, "rgba(255,255,255,0.68)");
        g.addColorStop(0.55, "rgba(255,255,255,0.28)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      var poolMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        map: glowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      var pool = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 3.1, halfL * 2.55), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.03;
      rig.add(pool);

      rig.userData.stripMat = stripMat;
      rig.userData.poolMat = poolMat;
      vehicleRoot.add(rig);
      return rig;
    }

    function applyLicensePlate(vehicleRoot, mode, plateText) {
      if (!vehicleRoot) return;
      var old = vehicleRoot.getObjectByName("SheruCustomLicensePlateRig");
      if (old) {
        vehicleRoot.remove(old);
        old.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            if (o.material.map) o.material.map.dispose();
            o.material.dispose();
          }
        });
      }
      var cleanText = String(plateText || "").trim().toUpperCase().slice(0, 14);
      if (!cleanText) return;

      var isCommercial = (mode === "bus");
      var tex = makeCanvasTex(256, 64, function (ctx, w, h) {
        ctx.fillStyle = isCommercial ? "#facc15" : "#f8fafc";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        // IND blue strip
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(6, 6, 26, h - 12);
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 11px Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("IND", 19, 42);
        ctx.fillStyle = "#090d16";
        ctx.font = "900 28px 'Plus Jakarta Sans', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(cleanText, w * 0.5 + 12, 43);
      });

      var plateMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        metalness: 0.15
      });

      var sp = (vehicleRoot.userData && vehicleRoot.userData.vehicleSpecs) ? vehicleRoot.userData.vehicleSpecs : null;
      var frontZ = mode === "bus" ? 6.18 : (mode === "bike" ? 1.05 : (sp && sp.halfL ? sp.halfL + 0.08 : 2.38));
      var rearZ = mode === "bus" ? -6.18 : (mode === "bike" ? -1.05 : (sp && sp.halfL ? -(sp.halfL + 0.08) : -2.38));
      var pY = mode === "bus" ? 0.62 : (mode === "bike" ? 0.52 : 0.54);
      var pW = mode === "bus" ? 0.92 : (mode === "bike" ? 0.34 : 0.66);
      var pH = pW * 0.25;

      var rig = new THREE.Group();
      rig.name = "SheruCustomLicensePlateRig";
      var geo = new THREE.BoxGeometry(pW, pH, 0.04);

      var frontP = new THREE.Mesh(geo, plateMat);
      frontP.position.set(0, pY, frontZ);
      rig.add(frontP);

      var rearP = new THREE.Mesh(geo, plateMat);
      rearP.position.set(0, pY, rearZ);
      rearP.rotation.y = Math.PI;
      rig.add(rearP);

      vehicleRoot.add(rig);
    }

    function applyCustomization(vehicleRoot, mode, vehKey, configOverride) {
      if (!vehicleRoot) return null;
      var cfg = configOverride || getVehicleConfig(vehKey);
      var isBus = (mode === "bus");
      var fin = PAINT_FINISHES[cfg.paintFinish] || PAINT_FINISHES.gloss;
      var rim = RIM_COLORS[cfg.rimColor] || RIM_COLORS.stock;
      var tint = WINDOW_TINTS[cfg.windowTint] || WINDOW_TINTS.smoke;
      var glow = UNDERGLOW_PRESETS[cfg.underglow] || UNDERGLOW_PRESETS.off;
      var hl = HEADLIGHT_PRESETS[cfg.headlightColor] || HEADLIGHT_PRESETS.stock;
      var st = STANCE_PRESETS[cfg.stance] || STANCE_PRESETS.stock;
      var tune = ENGINE_TUNES[cfg.engineTune] || ENGINE_TUNES.stock;

      // 1. Traverse vehicle cleanly for Paint Finish, Rim Color, Window Tint, and Headlight Beam
      vehicleRoot.traverse(function (obj) {
        if (!obj || !obj.isMesh || !obj.material || Array.isArray(obj.material)) return;
        var nm = String(obj.name || "");
        if (nm.indexOf("SheruCustom") === 0) return;

        // Window glass tint (respect bespoke dark-smoked coach glass on stock Smoke preset!)
        if (isGlassMaterial(obj.material)) {
          if (obj.userData && obj.userData.preserveCoachGlass && cfg.windowTint === "smoke") return;
          var gm = ensureClonedMaterial(obj);
          if (gm && gm.color) {
            gm.color.setHex(tint.hex);
            gm.opacity = tint.opacity;
            gm.roughness = 0.08;
            gm.metalness = 0.25;
            gm.needsUpdate = true;
          }
          return;
        }

        // Alloy wheel rim color
        if (isLikelyRimMesh(obj)) {
          var rm = ensureClonedMaterial(obj);
          if (rm && rm.color) {
            if (rim.hex != null) {
              rm.color.setHex(rim.hex);
              rm.metalness = rim.metalness;
              rm.roughness = rim.roughness;
            } else {
              if (obj.userData._sheruOrigColor != null) rm.color.setHex(obj.userData._sheruOrigColor);
              rm.metalness = obj.userData._sheruOrigMetal;
              rm.roughness = obj.userData._sheruOrigRough;
            }
            rm.needsUpdate = true;
          }
          return;
        }

        // Headlight color
        if (isLikelyHeadlightMesh(obj)) {
          var hm = ensureClonedMaterial(obj);
          if (hm) {
            if (hm.emissive) {
              hm.emissive.setHex(cfg.headlightColor === "stock" && obj.userData._sheruOrigEmissive != null ? obj.userData._sheruOrigEmissive : hl.hex);
              hm.emissiveIntensity = hl.intensity;
            } else if (hm.color) {
              hm.color.setHex(hl.hex);
            }
            hm.needsUpdate = true;
          }
          return;
        }

        // Body Paint & Finish (Gloss / Metallic / Matte)
        if (isLikelyPaintableBodyMesh(obj, isBus)) {
          var bm = ensureClonedMaterial(obj);
          if (bm) {
            if (!isBus) {
              if (cfg.paintHex != null && cfg.paintHex > 0) {
                bm.color.setHex(cfg.paintHex);
              } else if (obj.userData._sheruOrigColor != null) {
                bm.color.setHex(obj.userData._sheruOrigColor);
              }
            }
            if (typeof bm.roughness === "number") bm.roughness = fin.roughness;
            if (typeof bm.metalness === "number") bm.metalness = fin.metalness;
            bm.needsUpdate = true;
          }
        }
      });

      // 2. Underglow Neon LED Rig
      var glowRig = vehicleRoot.getObjectByName("SheruCustomUnderglowRig");
      if (glow.enabled) {
        if (!glowRig || glowRig.userData._forMode !== mode) {
          glowRig = buildUnderglowRig(vehicleRoot, mode);
          if (glowRig) glowRig.userData._forMode = mode;
        }
        if (glowRig) {
          glowRig.visible = true;
          glowRig.userData.rgbCycle = !!glow.rgb;
          if (glowRig.userData.stripMat) glowRig.userData.stripMat.color.setHex(glow.hex);
          if (glowRig.userData.poolMat) glowRig.userData.poolMat.color.setHex(glow.hex);
        }
        if (turntableRingMat) turntableRingMat.color.setHex(glow.hex);
        if (neonWallStripMat) neonWallStripMat.color.setHex(glow.hex);
      } else {
        if (glowRig) glowRig.visible = false;
        if (turntableRingMat) turntableRingMat.color.setHex(0xf59e0b);
        if (neonWallStripMat) neonWallStripMat.color.setHex(0x22d3ee);
      }

      // 3. Suspension Stance / Ride Height
      vehicleRoot.userData = vehicleRoot.userData || {};
      vehicleRoot.userData.customRideOffsetY = st.offsetY;
      vehicleRoot.position.y = st.offsetY;

      // 4. Performance Engine Tune (honored live in road driving physics!)
      vehicleRoot.userData.customPerf = {
        tune: cfg.engineTune,
        speedMult: tune.speedMult,
        accelMult: tune.accelMult,
        label: tune.label
      };

      // 5. Custom HSRP License Plate
      applyLicensePlate(vehicleRoot, mode, cfg.plateText);

      vehicleRoot.userData.customConfig = cfg;
      return cfg;
    }

    // ------------------------------------------------------------------------
    // PER-FRAME GARAGE ANIMATION (RGB Underglow + Turntable Ring Pulse)
    // ------------------------------------------------------------------------
    var _tmpColor = new THREE.Color();
    function update(dt, nowMs, activeVehicleRoot) {
      var t = (nowMs || 0) * 0.001;
      if (activeVehicleRoot) {
        var glowRig = activeVehicleRoot.getObjectByName("SheruCustomUnderglowRig");
        if (glowRig && glowRig.visible && glowRig.userData.rgbCycle) {
          var hue = (t * 0.28) % 1;
          _tmpColor.setHSL(hue, 0.95, 0.56);
          if (glowRig.userData.stripMat) glowRig.userData.stripMat.color.copy(_tmpColor);
          if (glowRig.userData.poolMat) glowRig.userData.poolMat.color.copy(_tmpColor);
          if (rootGroup.visible && turntableRingMat) turntableRingMat.color.copy(_tmpColor);
          if (rootGroup.visible && neonWallStripMat) neonWallStripMat.color.copy(_tmpColor);
        }
      }
      if (rootGroup.visible && turntableDisc && autoSpinEnabled) {
        turntableDisc.rotation.y += (dt || 0.016) * 0.16;
      }
    }

    function setActive(active) {
      if (active) ensureBuilt();
      rootGroup.visible = !!active;
    }

    function setAutoSpin(enabled) {
      autoSpinEnabled = !!enabled;
    }

    function isAutoSpin() {
      return autoSpinEnabled;
    }

    // Camera Presets inside the grand 60x56m studio (portrait-aware so the ENTIRE bus front & body stays centered!)
    function getCameraPreset(presetName, mode, vehicleRoot, aspect) {
      var sp = (mode === "car" && vehicleRoot && vehicleRoot.userData && vehicleRoot.userData.vehicleSpecs)
        ? vehicleRoot.userData.vehicleSpecs
        : null;
      var asp = (typeof aspect === "number" && aspect > 0.2)
        ? aspect
        : ((typeof window !== "undefined" && window.innerHeight > 0) ? (window.innerWidth / window.innerHeight) : 1.6);
      var isPortrait = asp < 0.88;
      var portraitBoost = isPortrait ? Math.min(1.48, Math.max(1.06, 0.92 / Math.max(0.46, asp))) : 1.0;
      var baseRad = mode === "bus" ? 12.2 : (mode === "bike" ? 4.8 : Math.max(6.4, ((sp && sp.halfL) ? sp.halfL : 2.5) * 2.15 + 1.5));
      var tgtY = TURNTABLE_TOP_Y + (mode === "bus" ? 2.10 : (mode === "bike" ? 1.02 : (sp ? (sp.camHeight || 1.32) : 1.32)));

      if (presetName === "front") {
        return { theta: 0.04, phi: 1.40, radius: Math.min(18.5, baseRad * 0.86 * (isPortrait ? Math.min(1.26, portraitBoost) : 1.0)), targetY: tgtY };
      }
      if (presetName === "side") {
        return { theta: Math.PI * 0.5, phi: 1.41, radius: Math.min(20.5, baseRad * 1.10 * portraitBoost), targetY: tgtY };
      }
      if (presetName === "rear") {
        return { theta: Math.PI - 0.12, phi: 1.38, radius: Math.min(18.5, baseRad * 0.90 * (isPortrait ? Math.min(1.26, portraitBoost) : 1.0)), targetY: tgtY };
      }
      if (presetName === "wheels") {
        return { theta: 1.08, phi: 1.49, radius: Math.min(15.5, baseRad * 0.74 * (isPortrait ? 1.15 : 1.0)), targetY: TURNTABLE_TOP_Y + 0.82 };
      }
      // Default: "hero" low-angle wide front-3/4 showcase (full muscular front face + side livery!)
      return { theta: 0.44, phi: 1.35, radius: Math.min(19.5, baseRad * 1.06 * portraitBoost), targetY: tgtY };
    }

    return {
      GARAGE_X: GARAGE_X,
      GARAGE_Y: GARAGE_Y,
      GARAGE_Z: GARAGE_Z,
      TURNTABLE_TOP_Y: TURNTABLE_TOP_Y,
      PAINT_SWATCHES: PAINT_SWATCHES,
      PAINT_FINISHES: PAINT_FINISHES,
      RIM_COLORS: RIM_COLORS,
      WINDOW_TINTS: WINDOW_TINTS,
      UNDERGLOW_PRESETS: UNDERGLOW_PRESETS,
      HEADLIGHT_PRESETS: HEADLIGHT_PRESETS,
      STANCE_PRESETS: STANCE_PRESETS,
      ENGINE_TUNES: ENGINE_TUNES,
      rootGroup: rootGroup,
      ensureBuilt: ensureBuilt,
      setActive: setActive,
      setAutoSpin: setAutoSpin,
      isAutoSpin: isAutoSpin,
      getVehicleConfig: getVehicleConfig,
      setVehicleConfig: setVehicleConfig,
      resetVehicleConfig: resetVehicleConfig,
      applyCustomization: applyCustomization,
      getCameraPreset: getCameraPreset,
      update: update
    };
  }

  global.createSheruGarageWorkshop = createSheruGarageWorkshop;
})(typeof window !== "undefined" ? window : globalThis);
