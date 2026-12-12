/**
 * SHERU CITY — CENTRAL REALISTIC 3D HUMAN AVATAR SYSTEM
 * Uses Three.js r128 + GLTFLoader + SkeletonUtils + AnimationMixer
 *
 * Features:
 *  - Verified realistic rigged GLB human models (ZERO cartoon fallback!)
 *  - Modern Stylish Streetwear & Character Diversity Engine (18 outfits, skin/hair tones,
 *    headwear/glasses toggles, bone-mounted designer sunglasses, headphones, caps & backpacks)
 *  - Exact foot grounding calibration + player-first priority XHR loader with live progress
 */
(function (global) {
  "use strict";

  var DEFAULT_INSTALLED_MODELS = [
    {
      id: "human_001",
      slot: 1,
      name: "Arjun — Modern Streetwear Male",
      category: "casual_male",
      gender: "male",
      status: "installed",
      url: "/assets/models/humans/human_001_rpm_male.glb",
      rigType: "rpm",
      animProfile: "masculine",
      targetHeight: 1.84,
      fixedNormScale: 0.98,
      fixedGroundOffset: 0.03,
      facingYOffset: 0,
      outfitMeshes: {
        top: ["Wolf3D_Outfit_Top"],
        bottom: ["Wolf3D_Outfit_Bottom"],
        shoes: ["Wolf3D_Outfit_Footwear"],
        headwear: ["Wolf3D_Headwear"],
        glasses: ["Wolf3D_Glasses"],
        hair: ["Wolf3D_Beard", "Wolf3D_Hair"],
        skin: ["Wolf3D_Head", "Wolf3D_Body"]
      }
    },
    {
      id: "human_006",
      slot: 6,
      name: "Priya — Realistic Brunette Female",
      category: "casual_female",
      gender: "female",
      status: "installed",
      url: "/assets/models/humans/human_006_rpm_female.glb",
      rigType: "rpm",
      animProfile: "feminine",
      targetHeight: 1.72,
      fixedNormScale: 0.96,
      fixedGroundOffset: 0.03,
      facingYOffset: 0,
      outfitMeshes: {
        top: ["Wolf3D_Outfit_Top"],
        bottom: ["Wolf3D_Outfit_Bottom"],
        shoes: ["Wolf3D_Outfit_Footwear"],
        headwear: ["Wolf3D_Headwear"],
        glasses: ["Wolf3D_Glasses"],
        hair: ["Wolf3D_Hair"],
        skin: ["Wolf3D_Head", "Wolf3D_Body"]
      }
    },
    {
      id: "human_007",
      slot: 7,
      name: "Ananya — Casual Modern Female",
      category: "casual_female",
      gender: "female",
      status: "installed",
      url: "/assets/models/humans/human_007_mixamo_female.glb",
      rigType: "mixamo",
      animProfile: "feminine",
      targetHeight: 1.70,
      fixedNormScale: 1.04,
      fixedGroundOffset: 0.03,
      facingYOffset: 0,
      outfitMeshes: { top: [], bottom: [], shoes: [], headwear: [], glasses: [], hair: [], skin: [] }
    },
    {
      id: "human_021",
      slot: 21,
      name: "Vikram — Security & City Specialist",
      category: "worker",
      gender: "male",
      status: "installed",
      url: "/assets/models/humans/human_021_mixamo_guard.glb",
      rigType: "mixamo",
      animProfile: "masculine",
      hasEmbeddedClips: true,
      targetHeight: 1.86,
      fixedNormScale: 1.01,
      fixedGroundOffset: 0.03,
      facingYOffset: Math.PI,
      outfitMeshes: { top: [], bottom: [], shoes: [], headwear: [], glasses: [], hair: [], skin: [] }
    }
  ];

  // 18 Curated Modern Streetwear, Urban & Smart-Casual Outfits so no two citizens look alike
  var MODERN_STYLE_PRESETS = [
    { top: 0x2563eb, bottom: 0x1e293b, shoes: 0xf8fafc, cap: 0x1d4ed8, skin: 0xfff3ea, hair: 0x2a1f18 }, // Cobalt Techwear + White Sneakers
    { top: 0xdc2626, bottom: 0x111827, shoes: 0xfef2f2, cap: 0x991b1b, skin: 0xf5dfcf, hair: 0x1f1712 }, // Crimson Street Jacket
    { top: 0x059669, bottom: 0x334155, shoes: 0xf1f5f9, cap: 0x065f46, skin: 0xebd0bb, hair: 0x241913 }, // Emerald Urban Bomber
    { top: 0xf59e0b, bottom: 0x1e293b, shoes: 0xfffbeb, cap: 0xb45309, skin: 0xdcb89d, hair: 0x1c1410 }, // Golden Amber Hoodie
    { top: 0xf8fafc, bottom: 0x1d4ed8, shoes: 0xef4444, cap: 0x0f172a, skin: 0xfff5ee, hair: 0x3a281d }, // Crisp White Tee + Blue Denim
    { top: 0x7c3aed, bottom: 0x0f172a, shoes: 0xe2e8f0, cap: 0x5b21b6, skin: 0xf2d9c6, hair: 0x1e1612 }, // Royal Violet Street
    { top: 0x0891b2, bottom: 0x3f3f46, shoes: 0xf8fafc, cap: 0x155e75, skin: 0xe6c7ae, hair: 0x2e2017 }, // Cyan Athletic Shell
    { top: 0xe11d48, bottom: 0x1f2937, shoes: 0xfef9c3, cap: 0x9f1239, skin: 0xd5af92, hair: 0x19120e }, // Coral Rose Modern
    { top: 0x4d7c0f, bottom: 0x292524, shoes: 0xf5f5f4, cap: 0x365314, skin: 0xfbe9dc, hair: 0x332419 }, // Olive Cargo Bomber
    { top: 0x0f172a, bottom: 0x78716c, shoes: 0xf8fafc, cap: 0xf59e0b, skin: 0xe9cbb4, hair: 0x1a1412 }, // Matte Black + Khaki Chinos
    { top: 0x0284c7, bottom: 0x0f172a, shoes: 0x38bdf8, cap: 0x0369a1, skin: 0xf3dcc9, hair: 0x2b1e16 }, // Sky Runner Streetwear
    { top: 0x9a3412, bottom: 0x1c1917, shoes: 0xfef3c7, cap: 0x7c2d12, skin: 0xd2a889, hair: 0x1c130f }, // Rust Terracotta Knit
    { top: 0xbe185d, bottom: 0x1e1b4b, shoes: 0xfdf2f8, cap: 0x831843, skin: 0xf7e1d1, hair: 0x2a1d15 }, // Magenta Pop Jacket
    { top: 0x334155, bottom: 0xd6d3d1, shoes: 0x0f172a, cap: 0x1e293b, skin: 0xe5c3a8, hair: 0x211813 }, // Slate Smart Casual + Cream Pants
    { top: 0x0d9488, bottom: 0x1e293b, shoes: 0xccfbf1, cap: 0x115e59, skin: 0xfae7d9, hair: 0x312319 }, // Teal Athleisure
    { top: 0x4338ca, bottom: 0x27272a, shoes: 0xf4f4f5, cap: 0x312e81, skin: 0xddb99e, hair: 0x1d1410 }, // Indigo Varsity
    { top: 0xea580c, bottom: 0x1e293b, shoes: 0xfff7ed, cap: 0x9a3412, skin: 0xf0d5bf, hair: 0x261b14 }, // Sunset Orange Windbreaker
    { top: 0x1e293b, bottom: 0x0f172a, shoes: 0xfacc15, cap: 0x0f172a, skin: 0xe2bfa3, hair: 0x19130f }  // Executive Noir + Gold Kicks
  ];

  var DEFAULT_ANIMATION_URLS = {
    masculine: {
      idle: "/assets/models/animations/m_idle.glb",
      walk: "/assets/models/animations/m_walk.glb",
      run: "/assets/models/animations/m_run.glb",
      talk: "/assets/models/animations/m_talk.glb",
      wave: "/assets/models/animations/m_wave.glb"
    },
    feminine: {
      idle: "/assets/models/animations/f_idle.glb",
      walk: "/assets/models/animations/f_walk.glb",
      run: "/assets/models/animations/f_run.glb",
      talk: "/assets/models/animations/f_talk.glb",
      wave: "/assets/models/animations/m_wave.glb"
    }
  };

  function hashString(str) {
    var s = String(str || "citizen");
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createSheruAvatarSystem(THREE, systemOptions) {
    if (!THREE) {
      throw new Error("SheruAvatarSystem requires window.THREE (r128)");
    }

    var sysOpts = systemOptions || {};
    var onPlayerStatus = typeof sysOpts.onPlayerStatus === "function" ? sysOpts.onPlayerStatus : null;

    var gltfLoader = null;
    var activeInstances = [];
    var modelCache = new Map();
    var loadingPromises = new Map();
    var animCache = new Map();
    var animPromises = new Map();
    var adaptedClipCache = new Map();
    var failedAssets = {};
    var manifestLoadingPromise = null;
    var allModels = DEFAULT_INSTALLED_MODELS.slice();
    var animationUrls = DEFAULT_ANIMATION_URLS;
    var shadowTex = null;
    var npcSeedCounter = 0;

    var isMobileDevice = typeof window !== "undefined" && (window.innerWidth || 360) < 900;
    var sharedMaterialPool = {};
    var sharedAcc = null;

    // Strict Player-First Priority Queue + Time-Sliced Staggered Mount Queue (ZERO frame freezes!)
    var playerPrimaryLoaded = false;
    var backgroundQueue = [];
    var backgroundActive = false;
    var mountQueue = [];
    var mountTimer = null;

    function scheduleMountStep() {
      if (mountTimer || mountQueue.length === 0) return;
      mountTimer = setTimeout(function () {
        mountTimer = null;
        while (mountQueue.length > 0) {
          var item = mountQueue.shift();
          if (item && (!item.isDisposed || !item.isDisposed())) {
            try {
              item.run();
            } catch (e) {}
            break;
          }
        }
        if (mountQueue.length > 0) {
          scheduleMountStep();
        }
      }, isMobileDevice ? 280 : 45);
    }

    function enqueueStaggeredMount(isDisposedFn, runFn) {
      mountQueue.push({ isDisposed: isDisposedFn, run: runFn });
      scheduleMountStep();
    }

    function releaseBackgroundQueue() {
      if (playerPrimaryLoaded) return;
      playerPrimaryLoaded = true;
      pumpBackgroundQueue();
    }

    var safetyReleaseTimer = setTimeout(function () {
      releaseBackgroundQueue();
    }, 6500);

    function pumpBackgroundQueue() {
      if (!playerPrimaryLoaded || backgroundActive) return;
      while (backgroundQueue.length > 0) {
        var nextItem = backgroundQueue[0];
        if (nextItem.isDisposed && nextItem.isDisposed()) {
          backgroundQueue.shift();
          continue;
        }
        if (modelCache.has(nextItem.model.id)) {
          backgroundQueue.shift();
          (function (it, cachedEntry) {
            enqueueStaggeredMount(it.isDisposed, function () { it.onResolve(cachedEntry); });
          })(nextItem, modelCache.get(nextItem.model.id));
          continue;
        }
        break;
      }
      if (backgroundQueue.length === 0) return;

      backgroundActive = true;
      var job = backgroundQueue.shift();
      avatarLoader.loadHumanModel(job.model, { priority: "low" })
        .then(function (entry) {
          backgroundActive = false;
          enqueueStaggeredMount(job.isDisposed, function () { job.onResolve(entry); });
          for (var i = backgroundQueue.length - 1; i >= 0; i--) {
            var q = backgroundQueue[i];
            if (q.model && q.model.id === job.model.id) {
              backgroundQueue.splice(i, 1);
              if (!q.isDisposed || !q.isDisposed()) {
                (function (queuedJob) {
                  enqueueStaggeredMount(queuedJob.isDisposed, function () { queuedJob.onResolve(entry); });
                })(q);
              }
            }
          }
          setTimeout(pumpBackgroundQueue, isMobileDevice ? 260 : 80);
        })
        .catch(function (err) {
          backgroundActive = false;
          job.onReject(err);
          setTimeout(pumpBackgroundQueue, 120);
        });
    }

    function ensureLoader() {
      if (!gltfLoader) {
        if (typeof THREE.GLTFLoader !== "function") {
          throw new Error("THREE.GLTFLoader (r128) is not loaded.");
        }
        gltfLoader = new THREE.GLTFLoader();
      }
      return gltfLoader;
    }

    function getContactShadowTex() {
      if (shadowTex) return shadowTex;
      if (typeof document === "undefined") return null;
      var c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      var ctx = c.getContext("2d");
      if (!ctx) return null;
      var grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, "rgba(0,0,0,0.42)");
      grad.addColorStop(0.65, "rgba(0,0,0,0.16)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      shadowTex = new THREE.CanvasTexture(c);
      return shadowTex;
    }

    // =========================================================================
    // 1. AVATAR REGISTRY
    // =========================================================================
    var avatarRegistry = {
      failedAssets: failedAssets,

      loadManifest: function () {
        if (manifestLoadingPromise) return manifestLoadingPromise;
        if (typeof fetch !== "function") {
          manifestLoadingPromise = Promise.resolve(allModels);
          return manifestLoadingPromise;
        }
        manifestLoadingPromise = fetch("/api/avatars/manifest", { cache: "no-store", credentials: "include" })
          .then(function (r) {
            if (!r.ok) throw new Error("Manifest HTTP " + r.status);
            return r.json();
          })
          .then(function (data) {
            if (data && Array.isArray(data.models) && data.models.length > 0) {
              // Preserve local outfitMeshes/ground calibration enrichments
              allModels = data.models.map(function (m) {
                if (m.id === "human_001") {
                  m.fixedGroundOffset = 0.03;
                  if (m.outfitMeshes) m.outfitMeshes.headwear = ["Wolf3D_Headwear"];
                } else if (m.id === "human_006") {
                  m.fixedGroundOffset = 0.03;
                  if (m.outfitMeshes) m.outfitMeshes.glasses = ["Wolf3D_Glasses"];
                } else if (m.id === "human_007" || m.id === "human_021") {
                  m.fixedGroundOffset = 0.03;
                }
                return m;
              });
              if (data.animations) {
                var parsedAnims = { masculine: {}, feminine: {} };
                ["masculine", "feminine"].forEach(function (prof) {
                  var src = data.animations[prof] || {};
                  Object.keys(src).forEach(function (k) {
                    parsedAnims[prof][k] = typeof src[k] === "string" ? src[k] : (src[k] && src[k].url);
                  });
                });
                animationUrls = parsedAnims;
              }
            }
            return allModels;
          })
          .catch(function () {
            return allModels;
          });
        return manifestLoadingPromise;
      },

      getAllModels: function () {
        return allModels.slice();
      },

      getInstalledModels: function () {
        return allModels.filter(function (m) {
          return m && m.status === "installed" && typeof m.url === "string" && m.url.length > 0;
        });
      },

      getMissingModels: function () {
        return allModels.filter(function (m) {
          return !m || m.status !== "installed" || !m.url;
        });
      },

      getModelById: function (id) {
        if (!id) return null;
        var clean = String(id).trim().toLowerCase();
        for (var i = 0; i < allModels.length; i++) {
          if (allModels[i].id === clean) return allModels[i];
        }
        return null;
      },

      resolveModel: function (opts) {
        var o = opts || {};
        var installed = this.getInstalledModels();
        if (installed.length === 0) return DEFAULT_INSTALLED_MODELS[0];

        if (o.avatarModelId || o.modelId) {
          var reqId = String(o.avatarModelId || o.modelId).trim().toLowerCase();
          var found = this.getModelById(reqId);
          if (found) {
            if (found.status === "installed" && found.url && !failedAssets[found.id]) {
              return found;
            }
            if (found.fallbackInstalledId) {
              var fb = this.getModelById(found.fallbackInstalledId);
              if (fb && fb.status === "installed" && fb.url && !failedAssets[fb.id]) {
                return fb;
              }
            }
          }
        }

        var style = String(o.outfitStyle || o.roleTag || o.category || "").toLowerCase();

        // Mobile Anti-Hang Optimization: Reuse the 2 lightest RPM models (human_001 & human_006)
        // for background crowd NPCs (still varied across all 18 modern outfits, skin tones, hair & accessories!)
        // so phones never stall downloading/parsing 4 heavy GLB files simultaneously!
        if (isMobileDevice && !o.isPlayer && !o.isMultiplayer && !o.avatarModelId && !o.modelId) {
          var rpmPool = installed.filter(function (m) {
            return (m.id === "human_001" || m.id === "human_006") && !failedAssets[m.id];
          });
          if (rpmPool.length > 0) {
            if (o.gender === "female" || style === "nurse") {
              var femRpm = rpmPool.filter(function (m) { return m.id === "human_006"; });
              if (femRpm.length > 0) return femRpm[0];
            } else if (o.gender === "male" || o.hasGun || style === "guard" || style === "security" || style === "police") {
              var malRpm = rpmPool.filter(function (m) { return m.id === "human_001"; });
              if (malRpm.length > 0) return malRpm[0];
            }
            var mMobSeed = hashString(o.seed || o.displayName || o.handle || ("mob_" + (npcSeedCounter++)));
            return rpmPool[mMobSeed % rpmPool.length];
          }
        }

        if (o.hasGun || style === "guard" || style === "security" || style === "bodyguard" || style === "police") {
          var guardModel = this.getModelById("human_021");
          if (guardModel && guardModel.status === "installed" && !failedAssets[guardModel.id]) {
            return guardModel;
          }
        }
        if (style === "nurse" || o.gender === "female") {
          var females = installed.filter(function (m) {
            return m.gender === "female" && !failedAssets[m.id];
          });
          if (females.length > 0) {
            var fSeed = hashString(o.displayName || o.handle || ("f_" + (npcSeedCounter++)));
            return females[fSeed % females.length];
          }
        }
        if (o.gender === "male" || style === "tea_master" || style === "auto_driver" || style === "railway_staff" || style === "bus_staff" || style === "doctor") {
          var civilianMales = installed.filter(function (m) {
            return m.gender === "male" && m.id !== "human_021" && !failedAssets[m.id];
          });
          if (civilianMales.length > 0) {
            var mSeed = hashString(o.displayName || o.handle || ("m_" + (npcSeedCounter++)));
            return civilianMales[mSeed % civilianMales.length];
          }
        }

        // Balanced mix across all civilian male & female realistic models
        var civilians = installed.filter(function (m) {
          return m.id !== "human_021" && !failedAssets[m.id];
        });
        var pool = civilians.length > 0 ? civilians : installed;
        var seed = hashString(
          o.seed ||
          o.displayName ||
          o.handle ||
          (String(o.shirtColor || "") + "_" + String(o.skinColor || "") + "_" + (npcSeedCounter++))
        );
        return pool[seed % pool.length];
      },

      getApprovedFallback: function (excludeId) {
        var installed = this.getInstalledModels();
        for (var i = 0; i < installed.length; i++) {
          var m = installed[i];
          if (m.id !== excludeId && !failedAssets[m.id]) {
            return m;
          }
        }
        return null;
      }
    };

    // =========================================================================
    // 2. AVATAR LOADER (CREDENTIALED XHR + MAGIC VALIDATION + CACHE)
    // =========================================================================
    function downloadArrayBuffer(url, timeoutMs, onProgress) {
      return new Promise(function (resolve, reject) {
        if (typeof XMLHttpRequest === "function") {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, true);
          xhr.responseType = "arraybuffer";
          xhr.withCredentials = true;
          xhr.timeout = timeoutMs;

          xhr.onprogress = function (ev) {
            if (onProgress && ev) {
              try {
                onProgress(ev.loaded || 0, ev.lengthComputable ? (ev.total || 0) : 0);
              } catch (e) {}
            }
          };

          xhr.onload = function () {
            if (xhr.status >= 200 && xhr.status < 300) {
              var buf = xhr.response;
              if (!buf || buf.byteLength < 20) {
                reject(new Error("Empty GLB response from " + url));
                return;
              }
              resolve(buf);
            } else {
              reject(new Error("HTTP " + xhr.status + " loading " + url));
            }
          };

          xhr.onerror = function () {
            reject(new Error("Network error downloading " + url));
          };

          xhr.ontimeout = function () {
            reject(new Error("Download timed out (" + Math.round(timeoutMs / 1000) + "s) for " + url));
          };

          try {
            xhr.send();
          } catch (sendErr) {
            reject(sendErr);
          }
          return;
        }

        fetch(url, { credentials: "include", cache: "default" })
          .then(function (resp) {
            if (!resp.ok) throw new Error("HTTP " + resp.status + " loading " + url);
            return resp.arrayBuffer();
          })
          .then(resolve, reject);
      });
    }

    function validateGlbMagic(arrayBuffer, url) {
      if (!arrayBuffer || arrayBuffer.byteLength < 20) {
        throw new Error("Empty GLB payload: " + url);
      }
      var view = new Uint8Array(arrayBuffer, 0, 4);
      if (view[0] !== 0x67 || view[1] !== 0x6c || view[2] !== 0x54 || view[3] !== 0x46) {
        throw new Error("Server returned non-GLB content for " + url + " (auth/cache redirect)");
      }
    }

    function parseGlbBufferWithTimeout(arrayBuffer, url, timeoutMs) {
      var loader = ensureLoader();
      return new Promise(function (resolve, reject) {
        var settled = false;
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          reject(new Error("Timeout building 3D textures/rig: " + url));
        }, timeoutMs);

        try {
          loader.parse(
            arrayBuffer,
            "",
            function (gltf) {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              if (!gltf || !gltf.scene) {
                reject(new Error("GLB parsed with empty scene: " + url));
                return;
              }
              resolve(gltf);
            },
            function (err) {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              reject(err || new Error("GLTFLoader.parse failed: " + url));
            }
          );
        } catch (syncErr) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(syncErr);
        }
      });
    }

    function loadGlbWithRetries(url, maxRetries, opts) {
      var o = opts || {};
      var onProgress = typeof o.onProgress === "function" ? o.onProgress : null;
      var onStage = typeof o.onStage === "function" ? o.onStage : null;
      var attempts = 0;

      function attemptLoad() {
        return downloadArrayBuffer(url, 18000, onProgress)
          .then(function (buf) {
            validateGlbMagic(buf, url);
            if (onStage) {
              try { onStage("parsing"); } catch (e) {}
            }
            return parseGlbBufferWithTimeout(buf, url, 15000);
          })
          .catch(function (err) {
            attempts += 1;
            if (attempts <= maxRetries) {
              return new Promise(function (res) {
                setTimeout(res, 350 * attempts);
              }).then(attemptLoad);
            }
            throw err;
          });
      }

      return attemptLoad();
    }

    function inspectLoadedGltf(gltf, modelMeta) {
      gltf.scene.updateMatrixWorld(true);
      var box = new THREE.Box3().setFromObject(gltf.scene);
      var minY = isFinite(box.min.y) ? box.min.y : 0;
      var maxY = isFinite(box.max.y) ? box.max.y : 1.78;
      var rawHeight = maxY - minY;
      if (!isFinite(rawHeight) || rawHeight < 0.25) {
        rawHeight = (modelMeta && modelMeta.targetHeight) || 1.78;
        minY = 0;
      }

      var bonePrefix = "";
      var foundBones = {};
      gltf.scene.traverse(function (obj) {
        if (obj && obj.isBone && obj.name) {
          foundBones[obj.name] = true;
          if (!bonePrefix && obj.name.indexOf("mixamorig:") === 0) {
            bonePrefix = "mixamorig:";
          } else if (!bonePrefix && obj.name.indexOf("mixamorig") === 0 && obj.name.indexOf("mixamorig:") !== 0) {
            bonePrefix = "mixamorig";
          }
        }
      });

      return {
        gltf: gltf,
        modelMeta: modelMeta,
        boxMinY: minY,
        boxHeight: rawHeight,
        bonePrefix: bonePrefix,
        boneNames: foundBones
      };
    }

    var avatarLoader = {
      modelCache: modelCache,
      loadingPromises: loadingPromises,
      animCache: animCache,

      loadHumanModel: function (model, opts) {
        if (!model || !model.url) {
          return Promise.reject(new Error("Model entry has no installed GLB URL"));
        }
        if (modelCache.has(model.id)) {
          return Promise.resolve(modelCache.get(model.id));
        }
        if (loadingPromises.has(model.id)) {
          return loadingPromises.get(model.id);
        }

        var promise = loadGlbWithRetries(model.url, 1, opts)
          .then(function (gltf) {
            var entry = inspectLoadedGltf(gltf, model);
            modelCache.set(model.id, entry);
            delete failedAssets[model.id];
            return entry;
          })
          .catch(function (err) {
            failedAssets[model.id] = {
              url: model.url,
              error: err && err.message ? err.message : String(err),
              timestamp: Date.now()
            };
            console.error("[SheruAvatarSystem] Realistic human GLB failed:", model.id, model.url, err);
            throw err;
          })
          .finally(function () {
            loadingPromises.delete(model.id);
          });

        loadingPromises.set(model.id, promise);
        return promise;
      },

      loadAnimationClip: function (animProfile, clipName) {
        var prof = animProfile === "feminine" ? "feminine" : "masculine";
        var key = prof + ":" + clipName;
        if (animCache.has(key)) {
          return Promise.resolve(animCache.get(key));
        }
        if (animPromises.has(key)) {
          return animPromises.get(key);
        }
        var urlMap = animationUrls[prof] || DEFAULT_ANIMATION_URLS[prof];
        var url = (urlMap && urlMap[clipName]) || DEFAULT_ANIMATION_URLS.masculine[clipName];
        if (!url) {
          return Promise.resolve(null);
        }

        var promise = loadGlbWithRetries(url, 1, { priority: "low" })
          .then(function (gltf) {
            var clip = gltf.animations && gltf.animations[0] ? gltf.animations[0] : null;
            if (clip) {
              animCache.set(key, clip);
            }
            return clip;
          })
          .catch(function () {
            return null;
          })
          .finally(function () {
            animPromises.delete(key);
          });

        animPromises.set(key, promise);
        return promise;
      },

      getAdaptedClip: function (baseClip, cacheKeyPrefix, bonePrefix, validBoneNames) {
        if (!baseClip) return null;
        var fullKey = cacheKeyPrefix + "|" + (bonePrefix || "std");
        if (adaptedClipCache.has(fullKey)) {
          return adaptedClipCache.get(fullKey);
        }

        var tracks = [];
        for (var i = 0; i < baseClip.tracks.length; i++) {
          var tr = baseClip.tracks[i];
          var dotIdx = tr.name.lastIndexOf(".");
          if (dotIdx <= 0) continue;
          var rawBone = tr.name.slice(0, dotIdx);
          var prop = tr.name.slice(dotIdx + 1);
          if (prop !== "quaternion") continue;

          var cleanBone = rawBone.replace(/^mixamorig:?/, "");
          var targetBone = bonePrefix ? (bonePrefix + cleanBone) : cleanBone;

          if (validBoneNames && !validBoneNames[targetBone]) {
            if (validBoneNames[cleanBone]) {
              targetBone = cleanBone;
            } else {
              continue;
            }
          }

          var clonedTrack = tr.clone();
          clonedTrack.name = targetBone + "." + prop;
          tracks.push(clonedTrack);
        }

        if (tracks.length === 0) return null;
        var adapted = new THREE.AnimationClip(baseClip.name + "_" + (bonePrefix || "std"), baseClip.duration, tracks);
        adaptedClipCache.set(fullKey, adapted);
        return adapted;
      }
    };

    // =========================================================================
    // 3. AVATAR APPEARANCE (MODERN STYLISH DIVERSITY + SKINNING-SAFE PBR)
    // =========================================================================
    function toThreeColor(val) {
      if (val === undefined || val === null || val === "") return null;
      if (typeof val === "number") return new THREE.Color(val);
      if (typeof val === "string") {
        try {
          return new THREE.Color(val);
        } catch (e) {
          return null;
        }
      }
      return null;
    }

    function computeCharacterStyle(opts, seedNum) {
      var o = opts || {};
      var preset = MODERN_STYLE_PRESETS[seedNum % MODERN_STYLE_PRESETS.length];
      var outfitStyle = String(o.outfitStyle || "").toLowerCase();

      var topCol = o.isPlayer
        ? (toThreeColor(o.shirtColor) || new THREE.Color(0x2563eb))
        : (toThreeColor(o.shirtColor) || new THREE.Color(preset.top));
      var bottomCol = o.isPlayer
        ? (toThreeColor(o.pantsColor) || new THREE.Color(0x1e293b))
        : (toThreeColor(o.pantsColor) || new THREE.Color(preset.bottom));
      var shoesCol = new THREE.Color(o.isPlayer ? 0xf8fafc : preset.shoes);
      var capCol = new THREE.Color(o.isPlayer ? 0x111827 : preset.cap);
      var skinTint = new THREE.Color(preset.skin);
      var hairTint = o.isPlayer && o.hairColor ? toThreeColor(o.hairColor) : new THREE.Color(preset.hair);

      if (outfitStyle === "doctor") {
        topCol = new THREE.Color(0xf8fafc);
        bottomCol = new THREE.Color(0x334155);
      } else if (outfitStyle === "nurse") {
        topCol = new THREE.Color(0x0ea5e9);
        bottomCol = new THREE.Color(0xe0f2fe);
      } else if (outfitStyle === "formal") {
        topCol = new THREE.Color(0x1e293b);
        bottomCol = new THREE.Color(0x0f172a);
      } else if (outfitStyle === "auto_driver") {
        topCol = new THREE.Color(0xd97706);
        bottomCol = new THREE.Color(0x451a03);
      }

      var presetIdx = seedNum % MODERN_STYLE_PRESETS.length;
      var variant = seedNum % 12;
      return {
        presetIdx: presetIdx,
        outfitStyle: outfitStyle,
        topCol: topCol,
        bottomCol: bottomCol,
        shoesCol: shoesCol,
        capCol: capCol,
        skinTint: skinTint,
        hairTint: hairTint,
        showBuiltInHeadwear: o.isPlayer ? false : (variant % 3 === 0),
        showBuiltInGlasses: o.isPlayer ? false : (variant % 4 === 1),
        wearSunglasses: o.isPlayer ? true : (variant === 1 || variant === 5 || variant === 9),
        wearHeadphones: !o.isPlayer && (variant === 2 || variant === 7),
        wearStreetCap: !o.isPlayer && (variant === 4 || variant === 10),
        wearBackpack: !o.isPlayer && (variant === 3 || variant === 6 || variant === 11),
        wearGoldChain: !!o.isPlayer,
        frameColor: (variant % 2 === 0) ? 0xd4af37 : 0x111827
      };
    }

    var avatarAppearance = {
      applyToClonedModel: function (clonedScene, modelMeta, opts, clonedMaterialsOut, styleCfg) {
        var o = opts || {};
        var st = styleCfg || computeCharacterStyle(o, 0);

        var outfitCfg = (modelMeta && modelMeta.outfitMeshes) || {};
        var topNames = outfitCfg.top || [];
        var bottomNames = outfitCfg.bottom || [];
        var shoeNames = outfitCfg.shoes || [];
        var headwearNames = outfitCfg.headwear || ["Wolf3D_Headwear"];
        var glassesNames = outfitCfg.glasses || ["Wolf3D_Glasses"];
        var skinNames = outfitCfg.skin || [];
        var hairNames = outfitCfg.hair || [];

        var allowShadow = o.isPlayer ? true : (!isMobileDevice && (o.castShadow !== undefined ? !!o.castShadow : !o.isCrowdNpc));
        var useSharedPool = !!o.isCrowdNpc && !o.isPlayer && !o.isMultiplayer;
        var poolModelId = (modelMeta && modelMeta.id) || "m";

        clonedScene.traverse(function (node) {
          if (!node || !node.isMesh) return;

          node.castShadow = allowShadow;
          node.receiveShadow = o.isPlayer || !isMobileDevice;
          if (node.isSkinnedMesh) {
            node.frustumCulled = false;
          }

          var name = node.name || "";
          var isHeadwear = headwearNames.indexOf(name) !== -1 || /headwear/i.test(name);
          var isGlasses = glassesNames.indexOf(name) !== -1 || /glasses/i.test(name);

          // Toggle built-in headwear & glasses across citizens for strong silhouette diversity!
          if (isHeadwear) {
            node.visible = !!st.showBuiltInHeadwear;
            if (!node.visible) return;
          }
          if (isGlasses) {
            node.visible = !!st.showBuiltInGlasses;
            if (!node.visible) return;
          }

          var isTop = topNames.indexOf(name) !== -1;
          var isBottom = bottomNames.indexOf(name) !== -1;
          var isShoes = shoeNames.indexOf(name) !== -1 || /footwear|shoes/i.test(name);
          var isSkin = skinNames.indexOf(name) !== -1 || /skin|head|body/i.test(name);
          var isHair = hairNames.indexOf(name) !== -1 || /hair|beard/i.test(name);
          var isEye = /eye|teeth/i.test(name);

          var isWholeBodyMixamo = (topNames.length === 0 && !isEye && node.isSkinnedMesh);

          var mats = Array.isArray(node.material) ? node.material : [node.material];
          var newMats = mats.map(function (mat, mIdx) {
            if (!mat) return mat;

            var needsPerInstance = isTop || isBottom || isShoes || isHeadwear || isSkin || isHair || isWholeBodyMixamo;
            if (needsPerInstance && useSharedPool) {
              var poolKey = poolModelId + "|" + name + "|" + mIdx + "|" + (st.outfitStyle || "") + "|" + (st.presetIdx || 0) + "|" + (st.topCol ? st.topCol.getHex() : 0);
              if (sharedMaterialPool[poolKey]) {
                return sharedMaterialPool[poolKey];
              }
              var pooledMat = mat.clone();
              sharedMaterialPool[poolKey] = pooledMat;
              mat = pooledMat;
              needsPerInstance = false;
            }
            var targetMat = needsPerInstance ? mat.clone() : mat;
            if (needsPerInstance && clonedMaterialsOut) {
              clonedMaterialsOut.push(targetMat);
            }

            // CRITICAL for Three.js r128: always preserve skinning on cloned SkinnedMesh materials
            if (node.isSkinnedMesh) {
              targetMat.skinning = true;
            }
            if (node.morphTargetInfluences && node.morphTargetInfluences.length > 0) {
              targetMat.morphTargets = true;
            }

            if (targetMat.map) {
              targetMat.map.encoding = THREE.sRGBEncoding;
            }
            if (typeof targetMat.roughness === "number") {
              if (isSkin && !isEye) {
                targetMat.roughness = Math.max(0.56, Math.min(0.76, targetMat.roughness || 0.62));
                targetMat.metalness = Math.min(0.03, targetMat.metalness || 0.0);
              } else if (isHair) {
                targetMat.roughness = Math.max(0.46, Math.min(0.70, targetMat.roughness || 0.56));
                targetMat.metalness = Math.min(0.08, targetMat.metalness || 0.02);
              } else if (isTop || isBottom || isHeadwear) {
                targetMat.roughness = Math.max(0.68, targetMat.roughness || 0.76);
                targetMat.metalness = Math.min(0.06, targetMat.metalness || 0.02);
              }
            }
            if (typeof targetMat.envMapIntensity === "number") {
              targetMat.envMapIntensity = isEye ? 0.95 : 0.68;
            }

            // Rich modern outfit coloring (distinct vibrant jacket/shirt, pants, sneakers, headwear & subtle skin/hair variation)
            if (targetMat.color) {
              if (isTop && st.topCol) {
                targetMat.color.setHex(0xffffff).lerp(st.topCol, 0.82);
                if (targetMat.emissive) {
                  targetMat.emissive.copy(st.topCol).multiplyScalar(0.06);
                }
                targetMat.needsUpdate = true;
              } else if (isBottom && st.bottomCol) {
                targetMat.color.setHex(0xffffff).lerp(st.bottomCol, 0.76);
                targetMat.needsUpdate = true;
              } else if (isShoes && st.shoesCol) {
                targetMat.color.setHex(0xffffff).lerp(st.shoesCol, 0.72);
                targetMat.needsUpdate = true;
              } else if (isHeadwear && st.capCol) {
                targetMat.color.setHex(0xffffff).lerp(st.capCol, 0.78);
                targetMat.needsUpdate = true;
              } else if (isSkin && !isEye && st.skinTint && !o.isPlayer) {
                targetMat.color.setHex(0xffffff).lerp(st.skinTint, 0.45);
                targetMat.needsUpdate = true;
              } else if (isHair && st.hairTint) {
                targetMat.color.setHex(0xffffff).lerp(st.hairTint, 0.42);
                targetMat.needsUpdate = true;
              } else if (isWholeBodyMixamo && st.topCol && !o.isPlayer) {
                // Subtle color variation on single-mesh Mixamo characters so multiple instances look varied
                targetMat.color.setHex(0xffffff).lerp(st.topCol, 0.24);
                targetMat.needsUpdate = true;
              }
            }

            return targetMat;
          });

          node.material = Array.isArray(node.material) ? newMats : newMats[0];
        });
      }
    };

    // =========================================================================
    // 4. BONE-MOUNTED MODERN STYLISH ACCESSORIES (SUNGLASSES, CAP, HEADPHONES, PACK)
    // =========================================================================
    function ensureSharedAccAssets() {
      if (sharedAcc) return sharedAcc;
      var cupGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.026, 10);
      cupGeo.rotateZ(Math.PI / 2);
      var ringGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.030, 10);
      ringGeo.rotateZ(Math.PI / 2);
      sharedAcc = {
        lensGeo: new THREE.BoxGeometry(0.056, 0.036, 0.010),
        bridgeGeo: new THREE.BoxGeometry(0.022, 0.008, 0.010),
        topBarGeo: new THREE.BoxGeometry(0.132, 0.007, 0.012),
        armGeo: new THREE.BoxGeometry(0.007, 0.008, 0.115),
        bandGeo: new THREE.TorusGeometry(0.102, 0.011, 6, 16, Math.PI),
        cupGeo: cupGeo,
        ringGeo: ringGeo,
        crownGeo: new THREE.SphereGeometry(0.104, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
        visorGeo: new THREE.BoxGeometry(0.135, 0.012, 0.115),
        bagGeo: new THREE.BoxGeometry(0.28, 0.38, 0.14),
        pocketGeo: new THREE.BoxGeometry(0.23, 0.18, 0.05),
        chainGeo: new THREE.TorusGeometry(0.082, 0.006, 6, 16),
        lensMat: new THREE.MeshStandardMaterial({ color: 0x050811, roughness: 0.08, metalness: 0.85 }),
        frameGoldMat: new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.90 }),
        frameBlackMat: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25, metalness: 0.75 }),
        hpMat: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.45 }),
        bpAccentMat: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.25 }),
        goldChainMat: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.94 }),
        colorMats: {}
      };
      return sharedAcc;
    }

    function getSharedAccColorMat(colObj, roughness, metalness) {
      var a = ensureSharedAccAssets();
      var hex = colObj && colObj.getHex ? colObj.getHex() : 0x1e293b;
      var k = hex + "_" + roughness + "_" + metalness;
      if (!a.colorMats[k]) {
        a.colorMats[k] = new THREE.MeshStandardMaterial({ color: hex, roughness: roughness, metalness: metalness });
      }
      return a.colorMats[k];
    }

    function attachStylishAccessories(bones, entry, styleCfg) {
      if (!bones || !styleCfg) return;
      var rigType = (entry.modelMeta && entry.modelMeta.rigType) || "rpm";
      if (rigType !== "rpm") return;

      var a = ensureSharedAccAssets();
      var headBone = bones.Head;
      var chestBone = bones.Spine2 || bones.Spine1 || bones.Spine;

      if (headBone) {
        if (styleCfg.wearSunglasses) {
          var sgGroup = new THREE.Group();
          sgGroup.name = "StylishSunglasses";
          var frameMat = (styleCfg.frameColor === 0xd4af37) ? a.frameGoldMat : a.frameBlackMat;
          var lensL = new THREE.Mesh(a.lensGeo, a.lensMat);
          lensL.position.set(-0.034, 0, 0);
          var lensR = new THREE.Mesh(a.lensGeo, a.lensMat);
          lensR.position.set(0.034, 0, 0);
          var bridge = new THREE.Mesh(a.bridgeGeo, frameMat);
          bridge.position.set(0, 0.008, 0.002);
          var topBar = new THREE.Mesh(a.topBarGeo, frameMat);
          topBar.position.set(0, 0.019, 0.002);
          var armL = new THREE.Mesh(a.armGeo, frameMat);
          armL.position.set(-0.064, 0.010, -0.056);
          var armR = new THREE.Mesh(a.armGeo, frameMat);
          armR.position.set(0.064, 0.010, -0.056);
          sgGroup.add(lensL, lensR, bridge, topBar, armL, armR);
          sgGroup.position.set(0, 0.072, 0.106);
          headBone.add(sgGroup);
        }

        if (styleCfg.wearHeadphones && !styleCfg.showBuiltInHeadwear) {
          var hpGroup = new THREE.Group();
          hpGroup.name = "WirelessHeadphones";
          var hpTrim = getSharedAccColorMat(styleCfg.topCol, 0.25, 0.75);
          var band = new THREE.Mesh(a.bandGeo, a.hpMat);
          band.position.set(0, 0.095, 0.004);
          var cupL = new THREE.Mesh(a.cupGeo, a.hpMat);
          cupL.position.set(-0.102, 0.072, 0.004);
          var cupR = new THREE.Mesh(a.cupGeo, a.hpMat);
          cupR.position.set(0.102, 0.072, 0.004);
          var trimL = new THREE.Mesh(a.ringGeo, hpTrim);
          trimL.position.copy(cupL.position);
          var trimR = new THREE.Mesh(a.ringGeo, hpTrim);
          trimR.position.copy(cupR.position);
          hpGroup.add(band, cupL, cupR, trimL, trimR);
          headBone.add(hpGroup);
        }

        if (styleCfg.wearStreetCap && !styleCfg.showBuiltInHeadwear) {
          var capGroup = new THREE.Group();
          capGroup.name = "StreetwearCap";
          var capMat = getSharedAccColorMat(styleCfg.capCol, 0.78, 0.05);
          var crown = new THREE.Mesh(a.crownGeo, capMat);
          crown.scale.set(0.96, 0.92, 1.06);
          var visor = new THREE.Mesh(a.visorGeo, capMat);
          visor.position.set(0, 0.008, 0.105);
          visor.rotation.x = 0.12;
          capGroup.add(crown, visor);
          capGroup.position.set(0, 0.116, -0.004);
          capGroup.rotation.x = -0.10;
          headBone.add(capGroup);
        }
      }

      if (chestBone) {
        if (styleCfg.wearBackpack) {
          var bpGroup = new THREE.Group();
          bpGroup.name = "UrbanBackpack";
          var bpMat = getSharedAccColorMat(styleCfg.capCol, 0.80, 0.05);
          var mainBag = new THREE.Mesh(a.bagGeo, bpMat);
          var frontPocket = new THREE.Mesh(a.pocketGeo, a.bpAccentMat);
          frontPocket.position.set(0, -0.07, -0.085);
          bpGroup.add(mainBag, frontPocket);
          bpGroup.position.set(0, 0.02, -0.175);
          chestBone.add(bpGroup);
        }

        if (styleCfg.wearGoldChain) {
          var chain = new THREE.Mesh(a.chainGeo, a.goldChainMat);
          chain.rotation.x = Math.PI * 0.42;
          chain.position.set(0, 0.165, 0.052);
          chestBone.add(chain);
        }
      }
    }

    // =========================================================================
    // 5. AVATAR ANIMATOR (TWO-PHASE FAST CLIP LOAD + SMOOTH CROSSFADE)
    // =========================================================================
    function collectNamedBones(rootObj) {
      var map = {};
      rootObj.traverse(function (obj) {
        if (obj && obj.isBone && obj.name) {
          var clean = obj.name.replace(/^mixamorig:?/, "");
          map[clean] = obj;
          map[obj.name] = obj;
        }
      });
      return map;
    }

    function createAnimatorController(clonedScene, entry, opts) {
      var mixer = new THREE.AnimationMixer(clonedScene);
      var bones = collectNamedBones(clonedScene);
      // Capture each bone's clean bind-pose rest quaternion BEFORE any animation clips play,
      // so seated driving poses multiply clean anatomical deltas onto the true rig rest axes!
      var restQuats = {};
      var boneKeys = Object.keys(bones);
      for (var rbi = 0; rbi < boneKeys.length; rbi++) {
        var bk = boneKeys[rbi];
        if (bones[bk] && bones[bk].quaternion) {
          restQuats[bk] = bones[bk].quaternion.clone();
        }
      }
      var _tmpSeatEuler = new THREE.Euler(0, 0, 0, "XYZ");
      var _tmpSeatQuat = new THREE.Quaternion();
      function setBoneFromRest(name, rx, ry, rz) {
        var bone = bones[name];
        var rq = restQuats[name];
        if (!bone || !rq) return;
        _tmpSeatEuler.set(rx, ry, rz, "XYZ");
        _tmpSeatQuat.setFromEuler(_tmpSeatEuler);
        bone.quaternion.copy(rq).multiply(_tmpSeatQuat);
      }
      var actions = {};
      var currentState = "";
      var activeAction = null;
      var animProfile = (entry.modelMeta && entry.modelMeta.animProfile) || "masculine";
      var hasEmbedded = !!(entry.modelMeta && entry.modelMeta.hasEmbeddedClips && entry.gltf.animations && entry.gltf.animations.length > 0);
      var isReady = false;
      var disposedAnim = false;
      var pendingState = (opts && opts.initialState) || "idle";

      function registerAction(name, clip) {
        if (!clip || disposedAnim) return;
        var act = mixer.clipAction(clip);
        act.loop = THREE.LoopRepeat;
        act.clampWhenFinished = false;
        actions[name] = act;
      }

      if (hasEmbedded) {
        var embedded = entry.gltf.animations;
        for (var i = 0; i < embedded.length; i++) {
          var c = embedded[i];
          var nm = String(c.name || "").toLowerCase();
          if (nm === "idle") registerAction("idle", c);
          else if (nm === "walk" || nm === "walking") registerAction("walk", c);
          else if (nm === "run" || nm === "running") registerAction("run", c);
        }
        isReady = true;
      } else {
        Promise.all([
          avatarLoader.loadAnimationClip(animProfile, "idle"),
          avatarLoader.loadAnimationClip(animProfile, "walk")
        ]).then(function (coreClips) {
          if (disposedAnim) return;
          var coreNames = ["idle", "walk"];
          for (var j = 0; j < coreNames.length; j++) {
            if (coreClips[j]) {
              var adapted = avatarLoader.getAdaptedClip(
                coreClips[j],
                animProfile + ":" + coreNames[j],
                entry.bonePrefix,
                entry.boneNames
              );
              registerAction(coreNames[j], adapted);
            }
          }
          isReady = true;
          if (pendingState) {
            controller.playState(pendingState, 0.12);
          }

          Promise.all([
            avatarLoader.loadAnimationClip(animProfile, "run"),
            avatarLoader.loadAnimationClip(animProfile, "talk"),
            avatarLoader.loadAnimationClip(animProfile, "wave")
          ]).then(function (extraClips) {
            if (disposedAnim) return;
            var extraNames = ["run", "talk", "wave"];
            for (var k = 0; k < extraNames.length; k++) {
              if (extraClips[k]) {
                var adaptedExtra = avatarLoader.getAdaptedClip(
                  extraClips[k],
                  animProfile + ":" + extraNames[k],
                  entry.bonePrefix,
                  entry.boneNames
                );
                registerAction(extraNames[k], adaptedExtra);
              }
            }
            if (pendingState && pendingState !== currentState && actions[pendingState]) {
              controller.playState(pendingState, 0.14);
            }
          });
        });
      }

      var controller = {
        mixer: mixer,
        bones: bones,
        actions: actions,
        mode: "walk",
        speed: 0,
        steer: 0,
        emote: "",
        phase: (opts && opts.phase) || Math.random() * 6.28,

        playState: function (stateName, fadeSec) {
          pendingState = stateName;
          if (!isReady) return;

          var resolved = stateName;
          if (!actions[resolved]) {
            if (resolved === "wave" || resolved === "talk") resolved = actions.idle ? "idle" : Object.keys(actions)[0];
            else if (resolved === "run") resolved = actions.walk ? "walk" : "idle";
            else resolved = actions.idle ? "idle" : Object.keys(actions)[0];
          }
          var next = actions[resolved];
          if (!next) return;
          if (currentState === resolved && activeAction === next && next.isRunning()) return;

          var dur = fadeSec !== undefined ? fadeSec : 0.22;
          next.reset();
          next.enabled = true;
          next.setEffectiveWeight(1);
          next.play();

          if (activeAction && activeAction !== next) {
            activeAction.crossFadeTo(next, dur, true);
          }
          activeAction = next;
          currentState = resolved;
        },

        setTimeScale: function (scale) {
          if (activeAction) {
            activeAction.setEffectiveTimeScale(Math.max(0.55, Math.min(1.85, scale || 1)));
          }
        },

        applySeatedOrVehiclePose: function (mode, speed, steer, now) {
          var b = bones;
          var tSec = now * 0.001 + this.phase;
          var isDriving = (mode === "car" || mode === "bus" || mode === "bike" || mode === "cycle" || mode === "boat" || mode === "sit");
          if (!isDriving) return false;

          if (actions.idle && currentState !== "idle") {
            this.playState("idle", 0.15);
          }

          var st = Math.max(-1, Math.min(1, steer || 0));
          var pedal = 0;

          // Anatomical seated joint deltas multiplied onto each bone's verified bind-pose rest quaternion:
          // LeftUpLeg / RightUpLeg have +Y pointing down in rest pose, so +X bends thighs HORIZONTALLY FORWARD,
          // and LeftLeg / RightLeg -X bends shins STRAIGHT DOWN onto the cabin floor & pedals!
          var seatSpec = this.seatSpec || null;
          var hipFlex = 1.48;
          var hipSplay = 0.08;
          var hipYaw = 0;
          var kneeBend = -1.42;
          var spineLean = 0.05;
          var spine1Lean = 0.025;
          var spine2Lean = 0.02;
          var headPitch = 0;
          var armPitch = -0.34;
          var armYaw = 0.14;
          var armRaise = 1.34;
          var forePitch = 0.06;
          var foreYaw = 0.14;
          var foreBend = 0.22;

          if (mode === "car") {
            // Per-vehicle seated driving posture (supports low reclined Ferrari 458, XUV 7XO SUV, MPV, Traveller, Mini Truck, Eicher, Lorry!)
            hipFlex = (seatSpec && typeof seatSpec.hipFlex === "number") ? seatSpec.hipFlex : 1.44;
            hipSplay = (seatSpec && typeof seatSpec.hipSplay === "number") ? seatSpec.hipSplay : 0.08;
            kneeBend = (seatSpec && typeof seatSpec.kneeBend === "number") ? seatSpec.kneeBend : -1.30;
            spineLean = (seatSpec && typeof seatSpec.spineLean === "number") ? seatSpec.spineLean : -0.08;
            spine1Lean = spineLean * 0.55;
            spine2Lean = spineLean < -0.10 ? 0.08 : 0.02;
            headPitch = spineLean < -0.10 ? 0.16 : 0.04;
            armPitch = (seatSpec && typeof seatSpec.armPitch === "number") ? seatSpec.armPitch : -0.38;
            armYaw = 0.15;
            armRaise = (seatSpec && typeof seatSpec.armRaise === "number") ? seatSpec.armRaise : 1.36;
            forePitch = 0.08;
            foreYaw = 0.16;
            foreBend = (seatSpec && typeof seatSpec.foreBend === "number") ? seatSpec.foreBend : 0.24;
          } else if (mode === "bus") {
            // Upright Volvo coach captain-seat driving posture; feet on bus pedals, hands on large coach wheel
            hipFlex = 1.50;
            hipSplay = 0.08;
            kneeBend = -1.44;
            spineLean = 0.03;
            spine1Lean = 0.015;
            armPitch = -0.36;
            armYaw = 0.15;
            armRaise = 1.36;
            forePitch = 0.05;
            foreYaw = 0.15;
            foreBend = 0.20;
          } else if (mode === "bike") {
            // Authentic Sport-Bike riding posture: pelvis planted in saddle, knees hugging fuel tank,
            // boots on rear-set footpegs, torso leaned forward, BOTH hands firmly locked onto handlebar grips!
            hipFlex = 0.96;
            hipSplay = 0.40;
            hipYaw = 0.14;
            kneeBend = -1.68;
            spineLean = 0.36;
            spine1Lean = 0.24;
            spine2Lean = 0.14;
            headPitch = -0.52;
            armPitch = -0.68;
            armYaw = -0.32;
            armRaise = 0.88;
            forePitch = 0.16;
            foreYaw = 0.18;
            foreBend = 0.12;
          } else if (mode === "cycle") {
            pedal = speed > 0.6 ? Math.sin(tSec * 9.5) * 0.42 : 0;
            hipFlex = 0.96;
            hipSplay = 0.22;
            kneeBend = -1.16;
            spineLean = 0.20;
            spine1Lean = 0.12;
            headPitch = -0.20;
            armPitch = -0.36;
            armYaw = 0.06;
            armRaise = 1.32;
            forePitch = 0.05;
            foreYaw = 0.10;
            foreBend = 0.16;
          } else if (mode === "boat") {
            hipFlex = 1.34;
            hipSplay = 0.10;
            kneeBend = -1.25;
            spineLean = 0.04;
            armPitch = -0.32;
            armYaw = 0.14;
            armRaise = 1.32;
          } else if (mode === "sit") {
            hipFlex = 1.52;
            hipSplay = 0.07;
            kneeBend = -1.46;
            spineLean = 0.02;
            armPitch = -0.18;
            armYaw = 0.10;
            armRaise = 0.65;
            forePitch = 0.08;
            foreYaw = 0.12;
            foreBend = 0.35;
          }

          // Keep pelvis level & upright against seat backrest (prevents idle hip sway from twisting seated driver)
          setBoneFromRest("Hips", 0, 0, 0);
          setBoneFromRest("Spine", spineLean, 0, 0);
          setBoneFromRest("Spine1", spine1Lean, 0, 0);
          setBoneFromRest("Spine2", spine2Lean, 0, 0);
          // Positive rz on LeftUpLeg / negative rz on RightUpLeg abducts thighs OUTWARD to straddle bike tank cleanly!
          setBoneFromRest("LeftUpLeg", hipFlex + pedal, hipYaw, hipSplay);
          setBoneFromRest("RightUpLeg", hipFlex - pedal, -hipYaw, -hipSplay);
          setBoneFromRest("LeftLeg", kneeBend - Math.max(0, -pedal) * 0.42, 0, 0);
          setBoneFromRest("RightLeg", kneeBend - Math.max(0, pedal) * 0.42, 0, 0);
          // Live steering arm tracking: on bikes, push outside arm forward & bend inside elbow as handlebars turn!
          if (mode === "bike" || mode === "cycle") {
            var lBikeReach = st * 0.24;
            var rBikeReach = -st * 0.24;
            var lBikeBend = Math.max(0, st) * 0.22;
            var rBikeBend = Math.max(0, -st) * 0.22;
            setBoneFromRest("LeftArm", armPitch + lBikeReach, armYaw + st * 0.08, armRaise);
            setBoneFromRest("RightArm", armPitch + rBikeReach, -armYaw + st * 0.08, -armRaise);
            setBoneFromRest("LeftForeArm", forePitch, foreYaw, foreBend + lBikeBend);
            setBoneFromRest("RightForeArm", forePitch, -foreYaw, -(foreBend + rBikeBend));
          } else {
            var lSteerLift = -st * 0.18;
            var rSteerLift = st * 0.18;
            setBoneFromRest("LeftArm", armPitch + lSteerLift, armYaw, armRaise);
            setBoneFromRest("RightArm", armPitch + rSteerLift, -armYaw, -armRaise);
            setBoneFromRest("LeftForeArm", forePitch, foreYaw, foreBend);
            setBoneFromRest("RightForeArm", forePitch, -foreYaw, -foreBend);
          }
          if (mode === "sit") {
            var baseHeadYaw = typeof opts.headLookYaw === "number" ? opts.headLookYaw : 0;
            var seedOff = (opts.passengerIndex || 0) * 1.37;
            var gentleLook = Math.sin((now || 0) * 0.00055 + seedOff) * 0.16;
            var gentleNod = Math.sin((now || 0) * 0.0011 + seedOff * 0.7) * 0.035;
            setBoneFromRest("Head", gentleNod, baseHeadYaw + gentleLook, 0);
          } else {
            setBoneFromRest("Head", headPitch, -st * 0.28, 0);
          }
          return true;
        },

        update: function (dt, now) {
          mixer.update(dt);
          if (this.mode === "car" || this.mode === "bus" || this.mode === "bike" || this.mode === "cycle" || this.mode === "boat" || this.mode === "sit") {
            this.applySeatedOrVehiclePose(this.mode, this.speed, this.steer, now);
          } else if (this.mode === "climb") {
            var ct = (now || 0) * 0.011;
            var climbWave = Math.sin(ct);
            if (bones.Spine) bones.Spine.rotation.x = -0.10;
            if (bones.Head) bones.Head.rotation.x = -0.35;
            if (bones.LeftArm) {
              bones.LeftArm.rotation.x = -2.35 + climbWave * 0.55;
              bones.LeftArm.rotation.z = 0.25;
            }
            if (bones.RightArm) {
              bones.RightArm.rotation.x = -2.35 - climbWave * 0.55;
              bones.RightArm.rotation.z = -0.25;
            }
            if (bones.LeftForeArm) bones.LeftForeArm.rotation.x = -0.45 - Math.max(0, climbWave) * 0.45;
            if (bones.RightForeArm) bones.RightForeArm.rotation.x = -0.45 - Math.max(0, -climbWave) * 0.45;
            if (bones.LeftUpLeg) bones.LeftUpLeg.rotation.x = -0.75 - climbWave * 0.48;
            if (bones.RightUpLeg) bones.RightUpLeg.rotation.x = -0.75 + climbWave * 0.48;
            if (bones.LeftLeg) bones.LeftLeg.rotation.x = 0.95 + Math.max(0, -climbWave) * 0.45;
            if (bones.RightLeg) bones.RightLeg.rotation.x = 0.95 + Math.max(0, climbWave) * 0.45;
          } else if (this.mode === "walk" && this.speed > 0.6 && this.steer && bones.Head) {
            bones.Head.rotation.y = -(this.steer || 0) * 0.26;
          }
        },

        dispose: function () {
          disposedAnim = true;
          mixer.stopAllAction();
          mixer.uncacheRoot(clonedScene);
        }
      };

      if (hasEmbedded) {
        controller.playState(pendingState, 0.05);
      }
      return controller;
    }

    // =========================================================================
    // 6. SLEEK LOADING RING & OPTIONAL PROPS
    // =========================================================================
    function createSubtleGroundRing() {
      var g = new THREE.Group();
      g.name = "SheruAvatarLoadingRing";
      var ringMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide
      });
      var ring = new THREE.Mesh(new THREE.RingGeometry(0.30, 0.42, 28), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      g.add(ring);
      return g;
    }

    function createErrorPlaceholder(failedId) {
      var g = new THREE.Group();
      g.name = "SheruAvatarErrorPlaceholder_" + String(failedId || "unknown");
      var ringMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide
      });
      var ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.46, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      g.add(ring);
      return g;
    }

    function attachOptionalPropsToAvatar(bones, bodyGroup, opts) {
      var o = opts || {};
      if (o.hasGun) {
        var gunMetal = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.34, metalness: 0.78 });
        var gunDark = new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.58, metalness: 0.42 });
        var gunRig = new THREE.Group();
        var receiver = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.10, 0.42), gunMetal);
        var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.36, 8), gunMetal);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.01, 0.38);
        var stock = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.095, 0.26), gunDark);
        stock.position.set(0, -0.01, -0.28);
        var mag = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.20, 0.072), gunDark);
        mag.position.set(0, -0.12, 0.08);
        mag.rotation.x = 0.22;
        gunRig.add(receiver, barrel, stock, mag);
        gunRig.position.set(0.16, 1.14, 0.24);
        bodyGroup.add(gunRig);
      }
      if (o.hasBat) {
        var batGroup = new THREE.Group();
        var handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.018, 0.26, 8),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
        );
        var blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.095, 0.52, 0.036),
          new THREE.MeshStandardMaterial({ color: 0xe7c68c, roughness: 0.56 })
        );
        blade.position.y = -0.38;
        batGroup.add(handle, blade);
        batGroup.position.set(0.28, 0.92, 0.24);
        batGroup.rotation.set(0.55, 0, -0.18);
        bodyGroup.add(batGroup);
      }
      if (o.hasCup) {
        var cup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.042, 0.032, 0.09, 10),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.42, metalness: 0.12 })
        );
        cup.position.set(0.22, 1.08, 0.28);
        bodyGroup.add(cup);
      }
      if (o.balloonColor) {
        var bGroup = new THREE.Group();
        bGroup.position.set(-0.28, 1.05, 0.16);
        var bString = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 1.35, 5),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 })
        );
        bString.position.y = 0.68;
        var bSphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 12, 10),
          new THREE.MeshStandardMaterial({ color: o.balloonColor, roughness: 0.24, metalness: 0.12 })
        );
        bSphere.scale.set(0.92, 1.15, 0.92);
        bSphere.position.y = 1.52;
        bGroup.add(bString, bSphere);
        bodyGroup.add(bGroup);
      }
    }

    // =========================================================================
    // 7. AVATAR FACTORY
    // =========================================================================
    function createDummyJointProxy() {
      return new THREE.Group();
    }

    // Compact Small Overhead Identification Name Tag (Verified Blue Tick vs Guest Badge)
    var nameTagTexCache = new Map();
    var GUEST_FALLBACK_NAMES = [
      "Arun", "Priya", "Karthik", "Divya", "Vijay", "Sneha", "Surya", "Ananya",
      "Rahul", "Meera", "Praveen", "Kavya", "Dinesh", "Nisha", "Rohan", "Pooja",
      "Harish", "Lakshmi", "Sathish", "Keerthi", "Deepak", "Swathi", "Manoj", "Aishwarya"
    ];

    function createCharIdTexture(rawName, isVerified) {
      var clean = String(rawName || "Guest").trim().replace(/\s+/g, " ");
      if (!clean) clean = "Guest";
      if (clean.length > 18) clean = clean.slice(0, 17) + "…";
      var label = isVerified ? (clean.charAt(0) === "@" ? clean : "@" + clean) : clean;
      var key = (isVerified ? "V|" : "G|") + label;
      if (nameTagTexCache.has(key)) return nameTagTexCache.get(key);

      var c = document.createElement("canvas");
      c.width = 360;
      c.height = 72;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);

      ctx.font = "700 24px Inter, system-ui, -apple-system, sans-serif";
      var textW = Math.min(230, Math.ceil(ctx.measureText(label).width));
      var badgeExtra = isVerified ? 34 : 74;
      var pillW = Math.min(344, Math.max(118, textW + badgeExtra + 28));
      var pillH = 44;
      var px = (c.width - pillW) * 0.5;
      var py = (c.height - pillH) * 0.5;
      var rad = pillH * 0.5;

      // Sleek small semi-transparent dark pill for crisp readability without clutter
      ctx.fillStyle = isVerified ? "rgba(15, 23, 42, 0.80)" : "rgba(15, 23, 42, 0.74)";
      ctx.strokeStyle = isVerified ? "rgba(56, 189, 248, 0.72)" : "rgba(251, 191, 36, 0.55)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px + rad, py);
      ctx.lineTo(px + pillW - rad, py);
      ctx.quadraticCurveTo(px + pillW, py, px + pillW, py + rad);
      ctx.lineTo(px + pillW, py + pillH - rad);
      ctx.quadraticCurveTo(px + pillW, py + pillH, px + pillW - rad, py + pillH);
      ctx.lineTo(px + rad, py + pillH);
      ctx.quadraticCurveTo(px, py + pillH, px, py + pillH - rad);
      ctx.lineTo(px, py + rad);
      ctx.quadraticCurveTo(px, py, px + rad, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Name text
      var contentStartX = px + 16;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(label, contentStartX, c.height * 0.5 + 1, 230);

      if (isVerified) {
        // Authentic Blue Verified Tick Badge (matching house owner!)
        var cx = contentStartX + textW + 17;
        var cy = c.height * 0.5;
        ctx.fillStyle = "#1d9bf0";
        ctx.beginPath();
        ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.8;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 5.0, cy + 0.5);
        ctx.lineTo(cx - 1.4, cy + 4.2);
        ctx.lineTo(cx + 5.4, cy - 3.8);
        ctx.stroke();
      } else {
        // Compact Guest / Visitor Indicator Tag
        var gx = contentStartX + textW + 10;
        var gw = 58;
        var gh = 22;
        var gy = (c.height - gh) * 0.5;
        ctx.fillStyle = "rgba(245, 158, 11, 0.24)";
        ctx.strokeStyle = "rgba(251, 191, 36, 0.72)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(gx + 11, gy);
        ctx.lineTo(gx + gw - 11, gy);
        ctx.quadraticCurveTo(gx + gw, gy, gx + gw, gy + 11);
        ctx.lineTo(gx + gw, gy + gh - 11);
        ctx.quadraticCurveTo(gx + gw, gy + gh, gx + gw - 11, gy + gh);
        ctx.lineTo(gx + 11, gy + gh);
        ctx.quadraticCurveTo(gx, gy + gh, gx, gy + gh - 11);
        ctx.lineTo(gx, gy + 11);
        ctx.quadraticCurveTo(gx, gy, gx + 11, gy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.font = "800 12px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde68a";
        ctx.fillText("GUEST", gx + gw * 0.5, c.height * 0.5 + 0.5);
      }

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      if (nameTagTexCache.size < 220) {
        nameTagTexCache.set(key, tex);
      }
      return tex;
    }

    function createCharIdSprite(rawName, isVerified) {
      var tex = createCharIdTexture(rawName, !!isVerified);
      var mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: true,
        depthWrite: false
      });
      var sp = new THREE.Sprite(mat);
      // Small & crisp strictly for identification without blocking the 3D world
      sp.scale.set(1.52, 0.31, 1);
      sp.position.set(0, 2.06, 0);
      sp.renderOrder = 10;
      return sp;
    }

    var avatarFactory = {
      createHuman: function (opts) {
        var o = opts || {};
        var baseScale = o.scale || 1.0;
        var resolvedModel = avatarRegistry.resolveModel(o);
        var charSeed = hashString(
          o.seed ||
          o.displayName ||
          o.handle ||
          ("cit_" + (npcSeedCounter++) + "_" + String(o.shirtColor || ""))
        );
        var styleCfg = computeCharacterStyle(o, charSeed);

        var root = new THREE.Group();
        root.name = "RealisticHumanRoot_" + resolvedModel.id;
        var body = new THREE.Group();
        root.add(body);

        var shadowDisc = null;
        var sTex = getContactShadowTex();
        if (sTex) {
          shadowDisc = new THREE.Mesh(
            new THREE.PlaneGeometry(0.94, 0.94),
            new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false })
          );
          shadowDisc.rotation.x = -Math.PI / 2;
          shadowDisc.position.y = 0.025;
          shadowDisc.visible = !!o.isPlayer;
          root.add(shadowDisc);
        }

        var placeholder = null;
        if (o.isPlayer) {
          placeholder = createSubtleGroundRing();
          body.add(placeholder);
        }

        root.scale.set(baseScale, baseScale, baseScale);

        var clonedMaterials = [];
        var disposed = false;

        var handle = {
          isGLBAvatar: true,
          avatarState: "loading",
          modelId: resolvedModel.id,
          modelMeta: resolvedModel,
          root: root,
          body: body,
          torso: createDummyJointProxy(),
          head: createDummyJointProxy(),
          leftLeg: createDummyJointProxy(),
          rightLeg: createDummyJointProxy(),
          leftKnee: createDummyJointProxy(),
          rightKnee: createDummyJointProxy(),
          leftArm: createDummyJointProxy(),
          rightArm: createDummyJointProxy(),
          leftElbow: createDummyJointProxy(),
          rightElbow: createDummyJointProxy(),
          leftHand: createDummyJointProxy(),
          rightHand: createDummyJointProxy(),
          gunRig: null,
          balloon: null,
          contactShadow: shadowDisc,
          baseScale: baseScale,
          animator: null,
          modelWrap: null,
          isPlayer: !!o.isPlayer,
          isMultiplayer: !!o.isMultiplayer,
          isCrowdNpc: !!o.isCrowdNpc,
          isBusPassenger: !!o.isBusPassenger,
          hideNameTag: !!o.hideNameTag,
          charSeed: charSeed,
          tagDisplayName: o.hideNameTag ? "" : String(o.displayName || o.handle || "").trim(),
          tagVerified: !!o.isVerified,
          nameTagSprite: null,
          lastPosX: 0,
          lastPosZ: 0,
          hasLastPos: false,
          inferredSpeed: 0,
          lodAccumDt: 0,
          lodFrameSkip: 0,
          lastManualPoseAt: 0,

          setNameTag: function (nameText, isVerifiedFlag) {
            var nextName = String(nameText || "").trim();
            if (!nextName) nextName = "Guest";
            var nextVer = !!isVerifiedFlag;
            if (this.nameTagSprite && this.tagDisplayName === nextName && this.tagVerified === nextVer) {
              return;
            }
            this.tagDisplayName = nextName;
            this.tagVerified = nextVer;
            if (this.nameTagSprite) {
              this.root.remove(this.nameTagSprite);
              if (this.nameTagSprite.material) {
                try { this.nameTagSprite.material.dispose(); } catch (e) {}
              }
              this.nameTagSprite = null;
            }
            var sp = createCharIdSprite(nextName, nextVer);
            this.nameTagSprite = sp;
            this.root.add(sp);
          },

          setState: function (stateName, fadeSec) {
            if (this.animator) {
              this.animator.playState(stateName, fadeSec);
            }
          },

          applyPose: function (mode, speed, steer, now, emoteName, emoteActive, phaseOrSeat, seatSpecArg) {
            this.lastManualPoseAt = now || (typeof performance !== "undefined" ? performance.now() : Date.now());
            var m = mode || "walk";
            var sp = typeof speed === "number" ? speed : 0;
            var st = typeof steer === "number" ? steer : 0;
            var seatSpec = (seatSpecArg && typeof seatSpecArg === "object")
              ? seatSpecArg
              : ((phaseOrSeat && typeof phaseOrSeat === "object") ? phaseOrSeat : null);
            if (this.contactShadow) {
              this.contactShadow.visible = (m === "walk" && (this.avatarState === "ready" || this.isPlayer));
            }

            if (m === "car") {
              // Per-vehicle exact seat alignment (Ferrari 458 LHD low bucket, XUV 7XO/MPV RHD, Traveller, Mini Truck, Eicher, Lorry!)
              var cs = (seatSpec && typeof seatSpec.scale === "number") ? seatSpec.scale : 0.68;
              var cx = (seatSpec && typeof seatSpec.x === "number") ? seatSpec.x : -0.38;
              var cy = (seatSpec && typeof seatSpec.y === "number") ? seatSpec.y : -0.04;
              var cz = (seatSpec && typeof seatSpec.z === "number") ? seatSpec.z : 0.06;
              this.root.scale.set(cs, cs, cs);
              this.root.position.set(cx, cy, cz);
            } else if (m === "bus") {
              // Seat realistic rigged GLB human squarely ON the Indian RHD Volvo/TNSTC/Sheru captain seat cushion
              var bs = (seatSpec && typeof seatSpec.scale === "number") ? seatSpec.scale : 0.82;
              var bx = (seatSpec && typeof seatSpec.x === "number") ? seatSpec.x : -0.46;
              var by = (seatSpec && typeof seatSpec.y === "number") ? seatSpec.y : 0.72;
              var bz = (seatSpec && typeof seatSpec.z === "number") ? seatSpec.z : 3.22;
              this.root.scale.set(bs, bs, bs);
              this.root.position.set(bx, by, bz);
            } else if (m === "bike") {
              // Sport-bike rider saddle: hips planted forward in saddle pocket behind fuel tank so hands grip handlebars cleanly!
              this.root.scale.set(0.78, 0.78, 0.78);
              this.root.position.set(0, -0.02, -0.04);
            } else if (m === "cycle") {
              // Bicycle saddle (0, 1.12, -0.40): pelvis aligned to real saddle
              this.root.scale.set(0.82, 0.82, 0.82);
              this.root.position.set(0, 0.22, -0.34);
            } else if (m === "boat") {
              this.root.scale.set(this.baseScale, this.baseScale, this.baseScale);
              this.root.position.set(0, 0.04, -0.52);
            } else {
              this.root.scale.set(this.baseScale, this.baseScale, this.baseScale);
              if (this.isPlayer || this.isMultiplayer) {
                this.root.position.set(0, 0, 0);
              }
            }

            if (this.nameTagSprite) {
              if (m === "car" || m === "bus") {
                this.nameTagSprite.position.set(0, 2.35, 0);
              } else if (m === "bike" || m === "cycle") {
                this.nameTagSprite.position.set(0, 2.15, 0);
              } else {
                this.nameTagSprite.position.set(0, 2.06, 0);
              }
            }

            if (this.animator) {
              this.animator.mode = m;
              this.animator.speed = sp;
              this.animator.steer = st;
              this.animator.seatSpec = seatSpec;
              if (m === "climb") {
                this.animator.playState("idle", 0.12);
                this.animator.setTimeScale(1.0);
              } else if (m === "walk") {
                if (emoteActive && (emoteName === "wave" || emoteName === "dance" || emoteName === "cheer")) {
                  this.animator.playState("wave", 0.18);
                  this.animator.setTimeScale(1.0);
                } else if (emoteActive && emoteName === "talk") {
                  this.animator.playState("talk", 0.18);
                  this.animator.setTimeScale(1.0);
                } else if (sp > 10.5) {
                  this.animator.playState("run", 0.18);
                  this.animator.setTimeScale(Math.max(0.85, Math.min(1.55, sp / 14)));
                } else if (sp > 0.65) {
                  this.animator.playState("walk", 0.18);
                  this.animator.setTimeScale(Math.max(0.75, Math.min(1.45, sp / 6.2)));
                } else {
                  this.animator.playState("idle", 0.22);
                  this.animator.setTimeScale(1.0);
                }
              }
            }
          },

          dispose: function () {
            if (disposed) return;
            disposed = true;
            if (this.animator) {
              this.animator.dispose();
              this.animator = null;
            }
            for (var i = 0; i < clonedMaterials.length; i++) {
              try {
                clonedMaterials[i].dispose();
              } catch (e) {}
            }
            clonedMaterials.length = 0;
            if (this.nameTagSprite && this.nameTagSprite.material) {
              try { this.nameTagSprite.material.dispose(); } catch (e) {}
            }
            var idx = activeInstances.indexOf(this);
            if (idx !== -1) activeInstances.splice(idx, 1);
          }
        };

        activeInstances.push(handle);
        if (!handle.hideNameTag) {
          if (handle.tagDisplayName) {
            handle.setNameTag(handle.tagDisplayName, handle.tagVerified);
          } else if (!handle.isPlayer && !handle.isMultiplayer) {
            var fallbackGuest = GUEST_FALLBACK_NAMES[(charSeed || 0) % GUEST_FALLBACK_NAMES.length];
            handle.setNameTag(fallbackGuest, false);
          }
        }

        function mountEntry(entry) {
          if (disposed) return;
          if (!THREE.SkeletonUtils || typeof THREE.SkeletonUtils.clone !== "function") {
            throw new Error("THREE.SkeletonUtils.clone (r128) is not available.");
          }

          var clonedScene = THREE.SkeletonUtils.clone(entry.gltf.scene);
          avatarAppearance.applyToClonedModel(clonedScene, entry.modelMeta, o, clonedMaterials, styleCfg);

          var normScale;
          var groundOffset;
          if (entry.modelMeta && typeof entry.modelMeta.fixedNormScale === "number") {
            normScale = entry.modelMeta.fixedNormScale;
            groundOffset = typeof entry.modelMeta.fixedGroundOffset === "number" ? entry.modelMeta.fixedGroundOffset : 0.03;
          } else {
            var targetH = (entry.modelMeta && entry.modelMeta.targetHeight) || 1.78;
            normScale = targetH / Math.max(0.25, entry.boxHeight);
            normScale = Math.max(0.005, Math.min(3.5, normScale));
            groundOffset = -entry.boxMinY * normScale + 0.03;
          }

          var modelWrap = new THREE.Group();
          modelWrap.name = "RealisticHumanModel_" + entry.modelMeta.id;
          modelWrap.scale.setScalar(normScale);
          modelWrap.position.y = groundOffset;
          modelWrap.rotation.y = (entry.modelMeta && entry.modelMeta.facingYOffset) || 0;
          modelWrap.add(clonedScene);

          if (placeholder && placeholder.parent === body) {
            body.remove(placeholder);
            placeholder = null;
          }
          body.add(modelWrap);
          if (shadowDisc) shadowDisc.visible = (!o.isBusPassenger && !o.isSeated);

          handle.modelWrap = modelWrap;
          handle.modelId = entry.modelMeta.id;
          handle.modelMeta = entry.modelMeta;
          handle.avatarState = "ready";

          var animator = createAnimatorController(clonedScene, entry, o);
          handle.animator = animator;
          handle.skeletonBones = animator.bones;

          attachStylishAccessories(animator.bones, entry, styleCfg);
          attachOptionalPropsToAvatar(animator.bones, body, o);

          if (o.isSeated || o.mode === "sit" || o.mode === "cycle") {
            handle.applyPose(o.mode || "sit", 0, 0, typeof performance !== "undefined" ? performance.now() : Date.now(), "", false);
          }

          if (o.isPlayer) {
            clearTimeout(safetyReleaseTimer);
            if (onPlayerStatus) {
              onPlayerStatus("ready", entry.modelMeta.name || entry.modelMeta.id);
            }
            setTimeout(releaseBackgroundQueue, isMobileDevice ? 650 : 200);
          }
        }

        function handleFatalError(targetModel, err) {
          if (disposed) return;
          handle.avatarState = "error";
          if (placeholder && placeholder.parent === body) {
            body.remove(placeholder);
            placeholder = null;
          }
          if (o.isPlayer) {
            body.add(createErrorPlaceholder(targetModel.id));
            if (onPlayerStatus) {
              onPlayerStatus("error", (err && err.message) || ("Unable to load " + targetModel.url));
            }
            releaseBackgroundQueue();
          }
        }

        function loadAndMountPriority(targetModel, triedFallback) {
          if (o.isPlayer && onPlayerStatus) {
            onPlayerStatus("loading", "Downloading 3D human...");
          }
          avatarLoader.loadHumanModel(targetModel, {
            priority: "high",
            onProgress: o.isPlayer && onPlayerStatus
              ? function (loaded, total) {
                  if (total > 0) {
                    var pct = Math.min(99, Math.round((loaded / total) * 100));
                    onPlayerStatus("loading", "Downloading 3D human (" + pct + "%)...");
                  } else if (loaded > 0) {
                    onPlayerStatus("loading", "Downloading 3D human (" + Math.round(loaded / 1024) + " KB)...");
                  }
                }
              : null,
            onStage: o.isPlayer && onPlayerStatus
              ? function (stage) {
                  if (stage === "parsing") {
                    onPlayerStatus("loading", "Building 3D human...");
                  }
                }
              : null
          })
            .then(function (entry) {
              mountEntry(entry);
            })
            .catch(function (err) {
              if (disposed) return;
              if (!triedFallback) {
                var fallbackModel = avatarRegistry.getApprovedFallback(targetModel.id);
                if (fallbackModel) {
                  loadAndMountPriority(fallbackModel, true);
                  return;
                }
              }
              handleFatalError(targetModel, err);
            });
        }

        function enqueueNpcLoad(targetModel) {
          if (modelCache.has(targetModel.id)) {
            enqueueStaggeredMount(
              function () { return disposed; },
              function () { mountEntry(modelCache.get(targetModel.id)); }
            );
            return;
          }
          backgroundQueue.push({
            model: targetModel,
            isDisposed: function () { return disposed; },
            onResolve: function (entry) {
              mountEntry(entry);
            },
            onReject: function () {
              if (disposed) return;
              var fallbackModel = avatarRegistry.getApprovedFallback(targetModel.id);
              if (fallbackModel && modelCache.has(fallbackModel.id)) {
                mountEntry(modelCache.get(fallbackModel.id));
              }
            }
          });
          if (playerPrimaryLoaded) {
            pumpBackgroundQueue();
          }
        }

        if (o.isPlayer || o.isMultiplayer || o.isBusPassenger) {
          loadAndMountPriority(resolvedModel, false);
        } else {
          enqueueNpcLoad(resolvedModel);
        }

        return handle;
      }
    };

    var playerAvatar = {
      current: null,
      create: function (opts) {
        if (this.current && this.current.dispose) {
          this.current.dispose();
        }
        var merged = Object.assign({ isPlayer: true, castShadow: true }, opts || {});
        this.current = avatarFactory.createHuman(merged);
        return this.current;
      }
    };

    var npcSpawner = {
      spawn: function (opts) {
        var merged = Object.assign({ isCrowdNpc: true }, opts || {});
        return avatarFactory.createHuman(merged);
      }
    };

    var multiplayerAvatar = {
      create: function (opts) {
        var merged = Object.assign({ isMultiplayer: true, castShadow: true }, opts || {});
        return avatarFactory.createHuman(merged);
      }
    };

    var _worldPos = new THREE.Vector3();
    var _visibleCrowdBuf = [];

    function updateAll(dt, now, camX, camZ) {
      if (!dt || dt <= 0) return;
      var safeDt = Math.min(dt, 0.1);
      var hasCam = typeof camX === "number" && typeof camZ === "number";
      var maxNpcDist = isMobileDevice ? 42 : 110;
      var maxNpcDistSq = maxNpcDist * maxNpcDist;
      var maxVisibleNpcs = isMobileDevice ? 5 : 22;
      _visibleCrowdBuf.length = 0;

      for (var i = activeInstances.length - 1; i >= 0; i--) {
        var inst = activeInstances[i];
        if (!inst || !inst.root) {
          activeInstances.splice(i, 1);
          continue;
        }
        if (!inst.root.visible) continue;
        if (!inst.isPlayer && !inst.isMultiplayer && !inst.root.parent) continue;

        if (inst.avatarState === "loading") {
          if (inst.body && inst.body.children[0]) {
            inst.body.children[0].rotation.y += safeDt * 2.8;
          }
          continue;
        }

        if (!inst.animator) continue;

        // Player, multiplayer avatars & seated player-bus passengers are NEVER culled by city crowd cap
        if (inst.isPlayer || inst.isMultiplayer || !hasCam) {
          if (inst.modelWrap && !inst.modelWrap.visible) inst.modelWrap.visible = true;
          updateSingleInstance(inst, safeDt, now);
          continue;
        }
        if (inst.isBusPassenger) {
          inst.root.getWorldPosition(_worldPos);
          var bdx = _worldPos.x - camX;
          var bdz = _worldPos.z - camZ;
          var bDistSq = bdx * bdx + bdz * bdz;
          var showPax = bDistSq < (72 * 72);
          if (inst.modelWrap && inst.modelWrap.visible !== showPax) inst.modelWrap.visible = showPax;
          if (inst.contactShadow && inst.contactShadow.visible) inst.contactShadow.visible = false;
          if (showPax) {
            if (bDistSq > (24 * 24)) {
              inst.lodAccumDt += safeDt;
              inst.lodFrameSkip = (inst.lodFrameSkip + 1) % 3;
              if (inst.lodFrameSkip === 0) {
                updateSingleInstance(inst, Math.min(inst.lodAccumDt, 0.12), now);
                inst.lodAccumDt = 0;
              }
            } else {
              updateSingleInstance(inst, safeDt, now);
            }
          }
          continue;
        }

        // Strict Squared-Distance Visibility Culling for Crowd NPCs (eliminates GPU skinning lag & Math.hypot calls!)
        inst.root.getWorldPosition(_worldPos);
        var dx = _worldPos.x - camX;
        var dz = _worldPos.z - camZ;
        var distSq = dx * dx + dz * dz;

        if (distSq > maxNpcDistSq) {
          if (inst.modelWrap && inst.modelWrap.visible) inst.modelWrap.visible = false;
          if (inst.contactShadow && inst.contactShadow.visible) inst.contactShadow.visible = false;
          if (inst.nameTagSprite && inst.nameTagSprite.visible) inst.nameTagSprite.visible = false;
          continue;
        }

        inst._lastCamDist = Math.sqrt(distSq);
        _visibleCrowdBuf.push(inst);
      }

      // Cap simultaneously rendered SkinnedMesh NPCs to the nearest N for rock-solid mobile FPS
      if (_visibleCrowdBuf.length > maxVisibleNpcs) {
        _visibleCrowdBuf.sort(function (a, b) { return a._lastCamDist - b._lastCamDist; });
      }

      for (var j = 0; j < _visibleCrowdBuf.length; j++) {
        var npc = _visibleCrowdBuf[j];
        var keepVisible = j < maxVisibleNpcs;
        if (npc.modelWrap && npc.modelWrap.visible !== keepVisible) {
          npc.modelWrap.visible = keepVisible;
        }
        if (npc.contactShadow && npc.contactShadow.visible !== keepVisible) {
          npc.contactShadow.visible = keepVisible;
        }
        if (npc.nameTagSprite) {
          var showTag = keepVisible && npc._lastCamDist < (isMobileDevice ? 22 : 26);
          if (npc.nameTagSprite.visible !== showTag) npc.nameTagSprite.visible = showTag;
        }
        if (!keepVisible) continue;

        var d = npc._lastCamDist;
        if (d > 48) {
          npc.lodAccumDt += safeDt;
          npc.lodFrameSkip = (npc.lodFrameSkip + 1) % 4;
          if (npc.lodFrameSkip !== 0) continue;
          var step4 = Math.min(npc.lodAccumDt, 0.16);
          npc.lodAccumDt = 0;
          updateSingleInstance(npc, step4, now);
        } else if (d > 26) {
          npc.lodAccumDt += safeDt;
          npc.lodFrameSkip = (npc.lodFrameSkip + 1) % 2;
          if (npc.lodFrameSkip !== 0) continue;
          var step2 = Math.min(npc.lodAccumDt, 0.12);
          npc.lodAccumDt = 0;
          updateSingleInstance(npc, step2, now);
        } else {
          updateSingleInstance(npc, safeDt, now);
        }
      }
    }

    function updateSingleInstance(inst, dt, now) {
      if (!inst.isPlayer && !inst.isMultiplayer && (now - inst.lastManualPoseAt > 180)) {
        inst.root.getWorldPosition(_worldPos);
        if (inst.hasLastPos) {
          var moved = Math.hypot(_worldPos.x - inst.lastPosX, _worldPos.z - inst.lastPosZ);
          var instSpeed = moved / Math.max(0.016, dt);
          inst.inferredSpeed = inst.inferredSpeed * 0.72 + instSpeed * 0.28;
          if (inst.animator.mode === "walk") {
            if (inst.inferredSpeed > 5.5) {
              inst.animator.playState("run", 0.2);
              inst.animator.setTimeScale(1.1);
            } else if (inst.inferredSpeed > 0.35) {
              inst.animator.playState("walk", 0.2);
              inst.animator.setTimeScale(Math.max(0.75, Math.min(1.4, inst.inferredSpeed / 2.2)));
            } else {
              inst.animator.playState("idle", 0.25);
              inst.animator.setTimeScale(1.0);
            }
          }
        }
        inst.lastPosX = _worldPos.x;
        inst.lastPosZ = _worldPos.z;
        inst.hasLastPos = true;
      }

      inst.animator.update(dt, now);
    }

    avatarRegistry.loadManifest();

    return {
      avatarRegistry: avatarRegistry,
      avatarLoader: avatarLoader,
      avatarAppearance: avatarAppearance,
      avatarAnimator: { createController: createAnimatorController },
      avatarFactory: avatarFactory,
      playerAvatar: playerAvatar,
      npcSpawner: npcSpawner,
      multiplayerAvatar: multiplayerAvatar,
      updateAll: updateAll,
      createCharIdSprite: createCharIdSprite,
      refreshAllNameTags: function (verifyFn, residentHandlesPool) {
        var pool = Array.isArray(residentHandlesPool) ? residentHandlesPool : [];
        for (var i = 0; i < activeInstances.length; i++) {
          var inst = activeInstances[i];
          if (!inst || !inst.setNameTag || inst.hideNameTag) continue;
          if (inst.isPlayer || inst.isMultiplayer) {
            var pName = inst.tagDisplayName || "Guest";
            var pVer = typeof verifyFn === "function" ? !!verifyFn(pName) : !!inst.tagVerified;
            inst.setNameTag(pName, pVer);
          } else {
            var curName = inst.tagDisplayName;
            var seed = inst.charSeed || (i * 17 + 3);
            if (!curName) {
              // ~70% verified village house residents from followers list, ~30% visiting guests
              if (pool.length > 0 && (seed % 10) < 7) {
                curName = pool[seed % pool.length];
              } else {
                curName = GUEST_FALLBACK_NAMES[seed % GUEST_FALLBACK_NAMES.length];
              }
            }
            var nVer = typeof verifyFn === "function" ? !!verifyFn(curName) : false;
            inst.setNameTag(curName, nVer);
          }
        }
      },
      getActiveCount: function () {
        return activeInstances.length;
      },
      getStats: function () {
        return {
          installedModels: avatarRegistry.getInstalledModels().length,
          missingModels: avatarRegistry.getMissingModels().length,
          cachedModels: modelCache.size,
          cachedAnimations: animCache.size,
          activeHumans: activeInstances.length,
          queuedNpcs: backgroundQueue.length,
          failedAssets: Object.keys(failedAssets)
        };
      }
    };
  }

  global.createSheruAvatarSystem = createSheruAvatarSystem;
})(typeof window !== "undefined" ? window : globalThis);
