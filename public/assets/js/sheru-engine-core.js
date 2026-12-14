/**
 * SHERU CITY 3D — CORE ENGINE, MEMORY HYGIENE & ADAPTIVE QUALITY MANAGER
 * Professional modular runtime layer designed for stability, zero main-thread hangs,
 * aggressive GPU VRAM leak prevention, and clean extensibility for future features.
 */
(function (global) {
  "use strict";

  var QUALITY_STORAGE_KEY = "sheru_engine_quality_v1";
  var VALID_PRESETS = { auto: true, performance: true, balanced: true, ultra: true };

  // Lightweight pub/sub event bus for decoupled feature modules
  var listeners = Object.create(null);
  var modules = Object.create(null);

  function on(eventName, handler) {
    if (!eventName || typeof handler !== "function") return function () {};
    if (!listeners[eventName]) listeners[eventName] = [];
    listeners[eventName].push(handler);
    return function off() {
      var list = listeners[eventName];
      if (!list) return;
      var idx = list.indexOf(handler);
      if (idx !== -1) list.splice(idx, 1);
    };
  }

  function emit(eventName, payload) {
    var list = listeners[eventName];
    if (!list || !list.length) return;
    for (var i = 0; i < list.length; i++) {
      try { list[i](payload); } catch (e) {}
    }
  }

  function registerModule(name, api) {
    if (!name) return;
    modules[name] = api;
    emit("module:registered", { name: name, api: api });
  }

  function getModule(name) {
    return modules[name] || null;
  }

  // Probe hardware & GPU once cleanly (frees probe WebGL context immediately!)
  function detectHardwareProfile() {
    var w = (typeof window !== "undefined" && window.innerWidth) ? window.innerWidth : 390;
    var h = (typeof window !== "undefined" && window.innerHeight) ? window.innerHeight : 844;
    var ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
    var isTouchMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || w < 900;
    var deviceMemoryGb = Number((typeof navigator !== "undefined" && navigator.deviceMemory) || (isTouchMobile ? 4 : 8));
    var cpuCores = Number((typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 4);
    var dpr = Number((typeof window !== "undefined" && window.devicePixelRatio) || 1);

    var isSoftwareGl = false;
    var gpuName = "";
    try {
      var probeCanvas = document.createElement("canvas");
      var probeGl = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl") || probeCanvas.getContext("experimental-webgl");
      if (probeGl) {
        var dbg = probeGl.getExtension("WEBGL_debug_renderer_info");
        if (dbg) {
          gpuName = String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
        } else {
          gpuName = String(probeGl.getParameter(probeGl.RENDERER) || "");
        }
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);
        var loseExt = probeGl.getExtension("WEBGL_lose_context");
        if (loseExt && typeof loseExt.loseContext === "function") {
          loseExt.loseContext();
        }
      } else {
        isSoftwareGl = true;
      }
    } catch (e) {}

    var isLowEnd = isSoftwareGl || deviceMemoryGb <= 3 || cpuCores <= 4;
    var isHighEndMobile = isTouchMobile && !isLowEnd && deviceMemoryGb >= 6 && cpuCores >= 8;

    return {
      width: w,
      height: h,
      dpr: dpr,
      isMobile: isTouchMobile,
      isLowEnd: isLowEnd,
      isHighEndMobile: isHighEndMobile,
      isSoftwareGl: isSoftwareGl,
      deviceMemoryGb: deviceMemoryGb,
      memoryGb: deviceMemoryGb,
      cpuCores: cpuCores,
      cores: cpuCores,
      gpuName: gpuName
    };
  }

  var hardware = detectHardwareProfile();

  function readSavedPreset() {
    try {
      var raw = window.localStorage.getItem(QUALITY_STORAGE_KEY);
      if (raw && VALID_PRESETS[raw]) return raw;
    } catch (e) {}
    return "auto";
  }

  var activePreset = readSavedPreset();

  function resolveEffectiveTier(preset) {
    var p = VALID_PRESETS[preset] ? preset : "auto";
    if (p !== "auto") return p;
    if (hardware.isSoftwareGl || hardware.isLowEnd) return "performance";
    if (hardware.isMobile) return hardware.isHighEndMobile ? "balanced" : "performance";
    return hardware.deviceMemoryGb >= 8 && hardware.cpuCores >= 6 ? "ultra" : "balanced";
  }

  function buildQualityConfig(preset) {
    var tier = resolveEffectiveTier(preset);
    if (tier === "performance") {
      return {
        preset: preset,
        tier: "performance",
        label: "Fast",
        pixelRatioCap: hardware.isSoftwareGl ? 0.85 : (hardware.isMobile ? 0.95 : 1.0),
        antialias: false,
        shadowsEnabled: false,
        shadows: false,
        shadowMapSize: 512,
        farPlane: hardware.isMobile ? 820 : 1400,
        fogDensity: hardware.isMobile ? 0.00095 : 0.00072,
        maxAniso: 2,
        maxTexDim: 512,
        maxCanvasDim: 512,
        texScale: 0.5,
        busPassengerCap: 2,
        garageThumbMode: "vector",
        trafficUpgradeMode: "minimal",
        maxVisibleNpcs: 4,
        nameplateEveryNFrames: 32
      };
    }
    if (tier === "balanced") {
      return {
        preset: preset,
        tier: "balanced",
        label: "Balanced",
        pixelRatioCap: hardware.isMobile ? (hardware.isHighEndMobile ? 1.2 : 1.05) : 1.35,
        antialias: !hardware.isMobile,
        shadowsEnabled: !hardware.isMobile,
        shadows: !hardware.isMobile,
        shadowMapSize: hardware.isMobile ? 512 : 1024,
        farPlane: hardware.isMobile ? 1150 : 2800,
        fogDensity: hardware.isMobile ? 0.00080 : 0.00058,
        maxAniso: hardware.isMobile ? 4 : 6,
        maxTexDim: hardware.isMobile ? 1024 : 1536,
        maxCanvasDim: hardware.isMobile ? 1024 : 1536,
        texScale: hardware.isMobile ? 0.5 : 0.75,
        busPassengerCap: hardware.isMobile ? 4 : 8,
        garageThumbMode: hardware.isMobile ? "vector" : "3d_throttled",
        trafficUpgradeMode: hardware.isMobile ? "deferred_light" : "deferred",
        maxVisibleNpcs: hardware.isMobile ? 6 : 16,
        nameplateEveryNFrames: hardware.isMobile ? 24 : 10
      };
    }
    // Ultra
    return {
      preset: preset,
      tier: "ultra",
      label: "High",
      pixelRatioCap: hardware.isMobile ? 1.35 : 1.75,
      antialias: true,
      shadowsEnabled: !hardware.isSoftwareGl,
      shadows: !hardware.isSoftwareGl,
      shadowMapSize: hardware.isMobile ? 1024 : 2048,
      farPlane: hardware.isMobile ? 1600 : 4600,
      fogDensity: hardware.isMobile ? 0.00068 : 0.00050,
      maxAniso: 8,
      maxTexDim: hardware.isMobile ? 1024 : 2048,
      maxCanvasDim: hardware.isMobile ? 1024 : 2048,
      texScale: hardware.isMobile ? 0.65 : 1.0,
      busPassengerCap: hardware.isMobile ? 6 : 12,
      garageThumbMode: hardware.isMobile ? "vector" : "3d_throttled",
      trafficUpgradeMode: "full",
      maxVisibleNpcs: hardware.isMobile ? 8 : 22,
      nameplateEveryNFrames: hardware.isMobile ? 18 : 8
    };
  }

  var qualityConfig = buildQualityConfig(activePreset);
  var boundRuntime = null;

  function applyQualityToRuntime(cfg) {
    if (!boundRuntime) return;
    var r = boundRuntime.renderer;
    var cam = boundRuntime.camera;
    var scn = boundRuntime.scene;
    if (r) {
      var cap = Math.min(window.devicePixelRatio || 1, cfg.pixelRatioCap);
      r.setPixelRatio(cap);
      var w = Math.max(window.innerWidth || 360, 300);
      var h = Math.max(window.innerHeight || 640, 300);
      r.setSize(w, h, false);
      if (r.shadowMap) {
        r.shadowMap.enabled = !!cfg.shadowsEnabled;
        r.shadowMap.needsUpdate = !!cfg.shadowsEnabled;
      }
    }
    if (cam) {
      cam.far = cfg.farPlane;
      cam.updateProjectionMatrix();
    }
    var indoor = typeof boundRuntime.isIndoor === "function" ? Boolean(boundRuntime.isIndoor()) : false;
    if (scn && scn.fog && typeof scn.fog.density === "number" && !indoor) {
      scn.fog.density = cfg.fogDensity;
    }
    if (typeof boundRuntime.onQualityChanged === "function") {
      try { boundRuntime.onQualityChanged(cfg); } catch (e) {}
    }
    if (typeof boundRuntime.onQualityChange === "function") {
      try { boundRuntime.onQualityChange(activePreset, cfg); } catch (e) {}
    }
  }

  function setQualityPreset(nextPreset) {
    var clean = VALID_PRESETS[nextPreset] ? nextPreset : "auto";
    activePreset = clean;
    try { window.localStorage.setItem(QUALITY_STORAGE_KEY, clean); } catch (e) {}
    qualityConfig = buildQualityConfig(activePreset);
    applyQualityToRuntime(qualityConfig);
    emit("quality:changed", qualityConfig);
    return qualityConfig;
  }

  function bindRuntime(runtimeHooks) {
    boundRuntime = runtimeHooks || null;
    applyQualityToRuntime(qualityConfig);
  }

  // GPU Texture & Object Disposal Utility (Prevents mobile WebGL OOM crashes!)
  var TEXTURE_SLOTS = [
    "map", "emissiveMap", "roughnessMap", "metalnessMap",
    "normalMap", "bumpMap", "alphaMap", "aoMap", "lightMap", "specularMap"
  ];

  function disposeMaterialSafe(mat) {
    if (!mat || (mat.userData && mat.userData.__sheruShared)) return;
    for (var ti = 0; ti < TEXTURE_SLOTS.length; ti++) {
      var tex = mat[TEXTURE_SLOTS[ti]];
      if (tex && typeof tex.dispose === "function") {
        if (!tex.userData || !tex.userData.__sheruShared) {
          try { tex.dispose(); } catch (e) {}
        }
      }
    }
    try { mat.dispose(); } catch (e) {}
  }

  function disposeObject3D(rootObj) {
    if (!rootObj || typeof rootObj.traverse !== "function") return;
    rootObj.traverse(function (node) {
      if (!node) return;
      if (node.userData && Array.isArray(node.userData.realBusPassengers)) {
        var list = node.userData.realBusPassengers;
        for (var i = 0; i < list.length; i++) {
          if (list[i] && typeof list[i].dispose === "function") {
            try { list[i].dispose(); } catch (e) {}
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
        disposeMaterialSafe(mats[mi]);
      }
    });
  }

  // Smart VRAM-aware Canvas Factory for procedural CanvasTextures
  function createOptimalCanvas(logicalW, logicalH, opts) {
    var o = opts || {};
    var maxDim = o.maxDim || qualityConfig.maxTexDim || 1024;
    var scale = o.forceFullRes ? 1 : Math.min(1, qualityConfig.texScale || 1);
    var targetW = Math.max(32, Math.round(logicalW * scale));
    var targetH = Math.max(32, Math.round(logicalH * scale));
    var peak = Math.max(targetW, targetH);
    if (peak > maxDim) {
      var clampFactor = maxDim / peak;
      targetW = Math.max(32, Math.round(targetW * clampFactor));
      targetH = Math.max(32, Math.round(targetH * clampFactor));
    }
    var c = document.createElement("canvas");
    c.width = targetW;
    c.height = targetH;
    var ctx = c.getContext("2d");
    if (ctx && (targetW !== logicalW || targetH !== logicalH)) {
      ctx.scale(targetW / logicalW, targetH / logicalH);
    }
    return { canvas: c, ctx: ctx, scaleX: targetW / logicalW, scaleY: targetH / logicalH };
  }

  // Parallel script loader with automatic fallback URLs per module
  function loadSingleScriptWithFallback(entry) {
    return new Promise(function (resolve, reject) {
      var urls = Array.isArray(entry.urls) ? entry.urls : [entry.url];
      var idx = 0;
      function tryLoad() {
        if (idx >= urls.length) {
          reject(new Error("Failed to load module: " + (entry.name || urls[0])));
          return;
        }
        var url = urls[idx++];
        var sc = document.createElement("script");
        sc.src = url;
        sc.async = true;
        sc.onload = function () { resolve(entry.name || url); };
        sc.onerror = function () {
          try { if (sc.parentNode) sc.parentNode.removeChild(sc); } catch (e) {}
          setTimeout(tryLoad, 160);
        };
        document.head.appendChild(sc);
      }
      tryLoad();
    });
  }

  function loadScriptsParallel(entries, onProgress) {
    if (!Array.isArray(entries) || !entries.length) return Promise.resolve([]);
    var done = 0;
    var total = entries.length;
    return Promise.all(entries.map(function (entry) {
      return loadSingleScriptWithFallback(entry).then(function (name) {
        done++;
        if (typeof onProgress === "function") {
          try { onProgress(done, total, name); } catch (e) {}
        }
        return name;
      });
    }));
  }

  // Frame-sliced async boot pipeline — yields cleanly between heavy 3D build stages
  // so mobile browsers NEVER show "Page Unresponsive" or drop the splash animation!
  function yieldFrame() {
    return new Promise(function (resolve) {
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(function () { resolve(); });
      } else {
        setTimeout(resolve, 16);
      }
    });
  }

  function updateBootSplash(percent, stageLabel) {
    var bar = document.getElementById("sheru-boot-bar");
    var txt = document.getElementById("sheru-boot-status") || document.getElementById("sheru-boot-label");
    var pct = document.getElementById("sheru-boot-pct");
    var clamped = Math.max(0, Math.min(100, Math.round(percent || 0)));
    if (bar) bar.style.width = clamped + "%";
    if (pct) pct.textContent = clamped + "%";
    if (txt && stageLabel) txt.textContent = stageLabel;
  }

  function dismissBootSplash() {
    var splash = document.getElementById("sheru-boot-splash");
    if (!splash || splash.dataset.dismissed === "1") return;
    splash.dataset.dismissed = "1";
    updateBootSplash(100, "Welcome to Sheru City");
    splash.style.opacity = "0";
    splash.style.pointerEvents = "none";
    setTimeout(function () {
      if (splash && splash.parentNode) {
        splash.classList.add("hidden");
      }
    }, 340);
  }

  function runBootStages(stages) {
    var chain = Promise.resolve();
    for (var i = 0; i < stages.length; i++) {
      (function (stage) {
        chain = chain.then(function () {
          updateBootSplash(stage.pct, stage.label);
          return yieldFrame().then(function () {
            var stageFn = typeof stage.run === "function" ? stage.run : stage.fn;
            if (typeof stageFn === "function") {
              return stageFn();
            }
          });
        });
      })(stages[i]);
    }
    return chain;
  }

  // Automatic WebGL Context-Loss Recovery Shield
  function attachContextRecovery(canvas, onLost, onRestored) {
    if (!canvas) return;
    var lostCount = 0;
    canvas.addEventListener("webglcontextlost", function (ev) {
      ev.preventDefault();
      lostCount++;
      // Step down quality tier automatically if context drops under VRAM pressure
      if (qualityConfig.tier !== "performance") {
        setQualityPreset("performance");
      }
      if (typeof onLost === "function") onLost(lostCount);
      emit("webgl:contextlost", { count: lostCount });
    }, false);

    canvas.addEventListener("webglcontextrestored", function () {
      if (typeof onRestored === "function") onRestored();
      emit("webgl:contextrestored", { count: lostCount });
    }, false);
  }

  global.SheruEngine = {
    version: "2.0.0",
    hardware: hardware,
    getQualityPreset: function () { return activePreset; },
    getQualityConfig: function () { return qualityConfig; },
    setQualityPreset: setQualityPreset,
    bindRuntime: bindRuntime,
    disposeObject3D: disposeObject3D,
    disposeMaterialSafe: disposeMaterialSafe,
    createOptimalCanvas: createOptimalCanvas,
    loadSingleScriptWithFallback: loadSingleScriptWithFallback,
    loadScriptsParallel: loadScriptsParallel,
    updateBootSplash: updateBootSplash,
    dismissBootSplash: dismissBootSplash,
    runBootStages: runBootStages,
    yieldFrame: yieldFrame,
    attachContextRecovery: attachContextRecovery,
    on: on,
    off: function (ev, fn) {
      var list = listeners[ev];
      if (!list) return;
      var i = list.indexOf(fn);
      if (i !== -1) list.splice(i, 1);
    },
    emit: emit,
    registerModule: registerModule,
    getModule: getModule
  };
})(typeof window !== "undefined" ? window : globalThis);
