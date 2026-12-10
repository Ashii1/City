(function (global) {
  "use strict";

  // ============================================================================
  // SHERU CITY — PHOTOREALISTIC PBR NATURE, ROAD & ARCHITECTURE ASSET KIT
  // Shared procedural CanvasTextures, BumpMaps & Organic Instanced Geometries:
  //   • Charcoal Indian NHAI Bitumen Asphalt + Aggregate BumpMap
  //   • Weathered Architectural Concrete & South Indian Sandstone Masonry
  //   • Deeply Fissured Tree Bark & Ringed Coconut Palm Trunk
  //   • Organic Multi-Branch Trunks & Ruffled Broadleaf/Forest Canopies
  //   • Feathered Alpha-Cutout Arching Coconut Palm Fronds (Zero Cartoon Cones!)
  // ============================================================================

  function createSheruRealismKit(THREE, maxAniso) {
    var aniso = Math.min(8, maxAniso || 4);
    var cache = {};

    function seededNoise(n) {
      var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function makeCanvasTex(w, h, drawFn, repX, repY, isData) {
      var c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      var ctx = c.getContext("2d");
      drawFn(ctx, w, h);
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (repX || repY) tex.repeat.set(repX || 1, repY || 1);
      if (!isData) tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = aniso;
      return tex;
    }

    // 1. PHOTOREALISTIC INDIAN BITUMEN ASPHALT + MATCHING BUMP MAP
    function getAsphaltBase() {
      if (cache.asphaltBase) return cache.asphaltBase;
      var map = makeCanvasTex(512, 512, function (ctx, w, h) {
        // Rich dark charcoal asphalt (natural bitumen, NOT flat cartoon blue!)
        ctx.fillStyle = "#26282c";
        ctx.fillRect(0, 0, w, h);

        // Subtle asphalt roller mottling & tonal patches
        for (var p = 0; p < 85; p++) {
          var px = seededNoise(p * 3.1) * w;
          var py = seededNoise(p * 7.3) * h;
          var pr = 22 + seededNoise(p * 11.7) * 52;
          var dark = p % 2 === 0;
          var g = ctx.createRadialGradient(px, py, 2, px, py, pr);
          g.addColorStop(0, dark ? "rgba(18, 20, 23, 0.24)" : "rgba(62, 65, 70, 0.16)");
          g.addColorStop(1, "rgba(38, 40, 44, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }

        // Fine crushed granite & basalt mineral aggregate speckle
        for (var i = 0; i < 6500; i++) {
          var x = seededNoise(i * 1.17) * w;
          var y = seededNoise(i * 2.31) * h;
          var r = seededNoise(i * 5.13);
          var lum = r < 0.14 ? (78 + Math.floor(r * 190)) : (24 + Math.floor(r * 34));
          var warm = (i % 5 === 0) ? 4 : 0;
          ctx.fillStyle = "rgb(" + (lum + warm) + "," + lum + "," + Math.max(0, lum - 2) + ")";
          var sz = r > 0.88 ? 2.2 : 1.3;
          ctx.fillRect(x, y, sz, sz);
        }

        // Subtle longitudinal rubber tire-wear polishing tracks
        ctx.fillStyle = "rgba(15, 17, 20, 0.18)";
        ctx.fillRect(68, 0, 56, h);
        ctx.fillRect(190, 0, 56, h);
        ctx.fillRect(320, 0, 56, h);
        ctx.fillRect(424, 0, 48, h);

        // Faint weathered tar-sealed hairline cracks
        ctx.strokeStyle = "rgba(12, 13, 15, 0.42)";
        ctx.lineWidth = 1.4;
        for (var cr = 0; cr < 5; cr++) {
          var cx = seededNoise(cr * 19.1) * w;
          var cy = seededNoise(cr * 23.7) * h;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          for (var s = 0; s < 6; s++) {
            cx += (seededNoise(cr * 31 + s * 7) - 0.5) * 34;
            cy += 14 + seededNoise(cr * 13 + s * 5) * 24;
            ctx.lineTo(cx, cy);
          }
          ctx.stroke();
        }
      }, 1, 1, false);

      var bump = makeCanvasTex(256, 256, function (ctx, w, h) {
        ctx.fillStyle = "#808080";
        ctx.fillRect(0, 0, w, h);
        for (var i = 0; i < 4200; i++) {
          var x = seededNoise(i * 1.17) * w;
          var y = seededNoise(i * 2.31) * h;
          var v = 86 + Math.floor(seededNoise(i * 4.71) * 98);
          ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
          ctx.fillRect(x, y, 2, 2);
        }
      }, 1, 1, true);

      cache.asphaltBase = { map: map, bumpMap: bump };
      return cache.asphaltBase;
    }

    function clonePair(base, repX, repY, rotate90) {
      var m = base.map.clone();
      m.needsUpdate = true;
      m.wrapS = THREE.RepeatWrapping;
      m.wrapT = THREE.RepeatWrapping;
      m.repeat.set(repX || 1, repY || 1);
      m.anisotropy = aniso;
      var b = base.bumpMap.clone();
      b.needsUpdate = true;
      b.wrapS = THREE.RepeatWrapping;
      b.wrapT = THREE.RepeatWrapping;
      b.repeat.set(repX || 1, repY || 1);
      b.anisotropy = aniso;
      if (rotate90) {
        m.center.set(0.5, 0.5); m.rotation = Math.PI / 2;
        b.center.set(0.5, 0.5); b.rotation = Math.PI / 2;
      }
      return { map: m, bumpMap: b };
    }

    function getAsphaltTextures(repX, repY, rotate90) {
      return clonePair(getAsphaltBase(), repX, repY, rotate90);
    }

    // 2. WEATHERED ARCHITECTURAL CONCRETE & BRIDGE PARAPET TEXTURE + BUMP
    function getConcreteBase() {
      if (cache.concreteBase) return cache.concreteBase;
      var map = makeCanvasTex(512, 512, function (ctx, w, h) {
        ctx.fillStyle = "#a5a8ac";
        ctx.fillRect(0, 0, w, h);

        // Subtle moisture gradient (slightly darker near ground splash zone)
        var vg = ctx.createLinearGradient(0, 0, 0, h);
        vg.addColorStop(0.0, "rgba(255,255,255,0.08)");
        vg.addColorStop(0.72, "rgba(0,0,0,0.0)");
        vg.addColorStop(1.0, "rgba(45,42,36,0.28)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);

        // Natural mottled cement aggregate & rain weathering streaks
        for (var i = 0; i < 3600; i++) {
          var x = seededNoise(i * 2.13) * w;
          var y = seededNoise(i * 3.77) * h;
          var v = 132 + Math.floor(seededNoise(i * 6.91) * 56);
          ctx.fillStyle = "rgba(" + v + "," + (v - 1) + "," + (v - 4) + ",0.45)";
          ctx.fillRect(x, y, 2.5, 2.5);
        }
        for (var st = 0; st < 28; st++) {
          var sx = seededNoise(st * 13.7) * w;
          var sw = 4 + seededNoise(st * 5.3) * 14;
          var sh = 70 + seededNoise(st * 9.1) * 260;
          ctx.fillStyle = "rgba(56, 54, 48, 0.08)";
          ctx.fillRect(sx, 0, sw, sh);
        }
        // Subtle concrete formwork panel joints & tie holes
        ctx.strokeStyle = "rgba(58, 60, 64, 0.28)";
        ctx.lineWidth = 2;
        for (var gy = 128; gy < h; gy += 128) {
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }
        for (var gx = 128; gx < w; gx += 128) {
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
        }
        ctx.fillStyle = "rgba(48, 50, 54, 0.34)";
        for (var ty = 64; ty < h; ty += 128) {
          for (var tx = 64; tx < w; tx += 128) {
            ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill();
          }
        }
      }, 1, 1, false);

      var bump = makeCanvasTex(256, 256, function (ctx, w, h) {
        ctx.fillStyle = "#888888";
        ctx.fillRect(0, 0, w, h);
        for (var i = 0; i < 2400; i++) {
          var x = seededNoise(i * 2.13) * w;
          var y = seededNoise(i * 3.77) * h;
          var v = 96 + Math.floor(seededNoise(i * 6.91) * 74);
          ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
          ctx.fillRect(x, y, 2, 2);
        }
        ctx.strokeStyle = "#484848";
        ctx.lineWidth = 2;
        for (var g = 64; g < w; g += 64) {
          ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(w, g); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, h); ctx.stroke();
        }
      }, 1, 1, true);

      cache.concreteBase = { map: map, bumpMap: bump };
      return cache.concreteBase;
    }

    function getConcreteTextures(repX, repY) {
      return clonePair(getConcreteBase(), repX, repY, false);
    }

    // 3. WEATHERED SOUTH INDIAN SANDSTONE / GRANITE MASONRY TEXTURE + BUMP
    function getStoneBase() {
      if (cache.stoneBase) return cache.stoneBase;
      var map = makeCanvasTex(512, 512, function (ctx, w, h) {
        ctx.fillStyle = "#c9b89c";
        ctx.fillRect(0, 0, w, h);
        var rowH = 64;
        var colW = 128;
        for (var r = 0; r < h / rowH; r++) {
          var offX = (r % 2) * (colW * 0.5);
          for (var c = -1; c <= w / colW + 1; c++) {
            var bx = c * colW + offX;
            var by = r * rowH;
            var n = seededNoise(r * 17.3 + c * 31.7);
            var rr = Math.floor(194 + (n - 0.5) * 28);
            var gg = Math.floor(176 + (n - 0.5) * 24);
            var bb = Math.floor(146 + (n - 0.5) * 22);
            ctx.fillStyle = "rgb(" + rr + "," + gg + "," + bb + ")";
            ctx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
            ctx.strokeStyle = "rgba(82, 68, 52, 0.42)";
            ctx.lineWidth = 3;
            ctx.strokeRect(bx + 1, by + 1, colW - 2, rowH - 2);
          }
        }
        // Fine mineral grain & weathering
        for (var i = 0; i < 3000; i++) {
          var x = seededNoise(i * 3.17) * w;
          var y = seededNoise(i * 5.41) * h;
          ctx.fillStyle = (i % 2 === 0) ? "rgba(70,56,40,0.14)" : "rgba(255,248,235,0.14)";
          ctx.fillRect(x, y, 2.2, 2.2);
        }
      }, 1, 1, false);

      var bump = makeCanvasTex(256, 256, function (ctx, w, h) {
        ctx.fillStyle = "#a0a0a0";
        ctx.fillRect(0, 0, w, h);
        var rowH = 32;
        var colW = 64;
        ctx.strokeStyle = "#363636";
        ctx.lineWidth = 3;
        for (var r = 0; r < h / rowH; r++) {
          var offX = (r % 2) * (colW * 0.5);
          for (var c = -1; c <= w / colW + 1; c++) {
            ctx.strokeRect(c * colW + offX, r * rowH, colW, rowH);
          }
        }
      }, 1, 1, true);

      cache.stoneBase = { map: map, bumpMap: bump };
      return cache.stoneBase;
    }

    function getStoneTextures(repX, repY) {
      return clonePair(getStoneBase(), repX, repY, false);
    }

    // 4. DEEP FISSURED TREE BARK + RINGED COCONUT PALM BARK
    function getTreeBark() {
      if (cache.treeBark) return cache.treeBark;
      var map = makeCanvasTex(256, 512, function (ctx, w, h) {
        ctx.fillStyle = "#4b392b";
        ctx.fillRect(0, 0, w, h);
        // Vertical deep bark furrows & pale grey-brown ridges
        for (var i = 0; i < 160; i++) {
          var bx = seededNoise(i * 4.1) * w;
          var bw = 2 + seededNoise(i * 9.3) * 7;
          var col = i % 3 === 0 ? "#2c2017" : (i % 3 === 1 ? "#634e3b" : "#3d2e22");
          ctx.fillStyle = col;
          ctx.fillRect(bx, 0, bw, h);
        }
        // Horizontal bark cracks & subtle tropical lichen/moss hints
        for (var k = 0; k < 220; k++) {
          var kx = seededNoise(k * 7.7) * w;
          var ky = seededNoise(k * 11.3) * h;
          ctx.fillStyle = k % 9 === 0 ? "rgba(74, 98, 52, 0.28)" : "rgba(28, 19, 13, 0.34)";
          ctx.fillRect(kx, ky, 4 + seededNoise(k * 2.1) * 14, 2 + seededNoise(k * 5.7) * 6);
        }
      }, 1, 2, false);

      var bump = makeCanvasTex(256, 256, function (ctx, w, h) {
        ctx.fillStyle = "#787878";
        ctx.fillRect(0, 0, w, h);
        for (var i = 0; i < 140; i++) {
          var bx = seededNoise(i * 4.1) * w;
          var bw = 2 + seededNoise(i * 9.3) * 6;
          ctx.fillStyle = i % 2 === 0 ? "#2e2e2e" : "#c8c8c8";
          ctx.fillRect(bx, 0, bw, h);
        }
      }, 1, 2, true);

      cache.treeBark = { map: map, bumpMap: bump };
      return cache.treeBark;
    }

    function getPalmBark() {
      if (cache.palmBark) return cache.palmBark;
      var map = makeCanvasTex(256, 512, function (ctx, w, h) {
        ctx.fillStyle = "#6e5a47";
        ctx.fillRect(0, 0, w, h);
        // Characteristic coconut palm horizontal leaf-scar rings
        for (var y = 0; y < h; y += 16) {
          ctx.fillStyle = "#48392b";
          ctx.fillRect(0, y, w, 4);
          ctx.fillStyle = "#87725d";
          ctx.fillRect(0, y + 4, w, 3);
        }
        for (var i = 0; i < 900; i++) {
          var x = seededNoise(i * 3.1) * w;
          var y2 = seededNoise(i * 6.7) * h;
          ctx.fillStyle = i % 2 === 0 ? "rgba(42,32,22,0.22)" : "rgba(165,148,128,0.18)";
          ctx.fillRect(x, y2, 2, 7);
        }
      }, 1, 3, false);

      var bump = makeCanvasTex(128, 256, function (ctx, w, h) {
        ctx.fillStyle = "#808080";
        ctx.fillRect(0, 0, w, h);
        for (var y = 0; y < h; y += 8) {
          ctx.fillStyle = "#323232";
          ctx.fillRect(0, y, w, 2);
          ctx.fillStyle = "#c2c2c2";
          ctx.fillRect(0, y + 2, w, 2);
        }
      }, 1, 3, true);

      cache.palmBark = { map: map, bumpMap: bump };
      return cache.palmBark;
    }

    // 5. PHOTOREALISTIC DENSE OVERLAPPING TROPICAL FOLIAGE LEAF TEXTURE + BUMP
    function getFoliageTextures() {
      if (cache.foliage) return cache.foliage;
      var leafPalette = [
        "#1d3619", "#24421e", "#2b4d22", "#355a27",
        "#3f662d", "#4c7233", "#274725", "#5a7c3a"
      ];
      var map = makeCanvasTex(512, 512, function (ctx, w, h) {
        // Deep inner canopy shadow base (gives rich 3D depth between outer leaves!)
        ctx.fillStyle = "#162913";
        ctx.fillRect(0, 0, w, h);

        // Draw 950 overlapping pointed botanical leaves across dark→mid→sunlit layers
        for (var i = 0; i < 950; i++) {
          var lx = seededNoise(i * 1.93) * w;
          var ly = seededNoise(i * 3.11) * h;
          var ang = seededNoise(i * 5.77) * Math.PI * 2;
          var len = 11 + seededNoise(i * 7.31) * 16;
          var wid = len * (0.36 + seededNoise(i * 9.13) * 0.22);
          var layer = Math.floor((i / 950) * leafPalette.length);
          var col = leafPalette[(layer + (i % 3)) % leafPalette.length];

          // Tile across edges seamlessly
          for (var ox = -1; ox <= 1; ox++) {
            for (var oy = -1; oy <= 1; oy++) {
              var tx = lx + ox * w;
              var ty = ly + oy * h;
              if (tx < -30 || tx > w + 30 || ty < -30 || ty > h + 30) continue;
              ctx.save();
              ctx.translate(tx, ty);
              ctx.rotate(ang);
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
              ctx.fill();
              // Subtle sunlit midrib vein on outer leaves
              if (i > 420) {
                ctx.strokeStyle = "rgba(182, 208, 120, 0.22)";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-len * 0.7, 0);
                ctx.lineTo(len * 0.7, 0);
                ctx.stroke();
              }
              ctx.restore();
            }
          }
        }
      }, 2, 2, false);

      var bump = makeCanvasTex(256, 256, function (ctx, w, h) {
        ctx.fillStyle = "#303030";
        ctx.fillRect(0, 0, w, h);
        for (var i = 0; i < 650; i++) {
          var lx = seededNoise(i * 1.93) * w;
          var ly = seededNoise(i * 3.11) * h;
          var ang = seededNoise(i * 5.77) * Math.PI * 2;
          var len = 6 + seededNoise(i * 7.31) * 9;
          var v = 90 + Math.floor((i / 650) * 145);
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(ang);
          ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
          ctx.beginPath();
          ctx.ellipse(0, 0, len, len * 0.44, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }, 2, 2, true);

      cache.foliage = { map: map, bumpMap: bump };
      return cache.foliage;
    }

    // 6. FEATHERED ALPHA-CUTOUT COCONUT PALM FROND TEXTURE (PINNATE LEAFLETS!)
    function getPalmFrondTexture() {
      if (cache.palmFrond) return cache.palmFrond;
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 512;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 512);

      // Central woody yellow-green stem (rachis) from base (y=512) to tip (y=10)
      var stemGrad = ctx.createLinearGradient(128, 512, 128, 10);
      stemGrad.addColorStop(0, "#7c7a3e");
      stemGrad.addColorStop(0.45, "#4c722f");
      stemGrad.addColorStop(1, "#628a38");
      ctx.strokeStyle = stemGrad;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(128, 508);
      ctx.lineTo(128, 16);
      ctx.stroke();

      // 38 pairs of graceful tapered coconut palm leaflets sweeping upward-outward
      var pairs = 38;
      for (var i = 0; i < pairs; i++) {
        var t = i / (pairs - 1); // 0 = base, 1 = tip
        var y = 492 - t * 474;
        var span = Math.sin(Math.pow(t, 0.72) * Math.PI) * 116 + 14;
        if (t > 0.92) span *= (1.0 - (t - 0.92) * 8.5);
        var sweepY = -28 - t * 22;
        var wBase = 5.5 - t * 2.0;

        for (var side = -1; side <= 1; side += 2) {
          var j = (seededNoise(i * 7.1 + side * 3.3) - 0.5) * 10;
          var tipX = 128 + side * Math.max(8, span + j);
          var tipY = y + sweepY + (seededNoise(i * 4.3 + side) - 0.5) * 10;
          var ctrlX = 128 + side * (span * 0.55);
          var ctrlY = y + sweepY * 0.25;

          var lg = ctx.createLinearGradient(128, y, tipX, tipY);
          lg.addColorStop(0, (i % 2 === 0) ? "#274e21" : "#2f5a26");
          lg.addColorStop(0.65, (i % 3 === 0) ? "#467630" : "#3a6929");
          lg.addColorStop(1, "#6d933d");
          ctx.fillStyle = lg;

          ctx.beginPath();
          ctx.moveTo(128, y + wBase * 0.5);
          ctx.quadraticCurveTo(ctrlX, ctrlY + wBase * 0.35, tipX, tipY);
          ctx.quadraticCurveTo(ctrlX, ctrlY - wBase * 0.55, 128, y - wBase * 0.5);
          ctx.closePath();
          ctx.fill();
        }
      }

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = aniso;
      cache.palmFrond = tex;
      return tex;
    }

    // 7. CLEAN GEOMETRY MERGER (non-indexed safe, preserves position/normal/uv)
    function mergeGeos(list) {
      var nonIndexed = [];
      var totalVerts = 0;
      for (var i = 0; i < list.length; i++) {
        var g = list[i].index ? list[i].toNonIndexed() : list[i];
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.uv) {
          var c = g.attributes.position.count;
          g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(c * 2), 2));
        }
        nonIndexed.push(g);
        totalVerts += g.attributes.position.count;
      }
      var pos = new Float32Array(totalVerts * 3);
      var norm = new Float32Array(totalVerts * 3);
      var uv = new Float32Array(totalVerts * 2);
      var off = 0;
      for (var j = 0; j < nonIndexed.length; j++) {
        var ng = nonIndexed[j];
        var cnt = ng.attributes.position.count;
        pos.set(ng.attributes.position.array, off * 3);
        norm.set(ng.attributes.normal.array, off * 3);
        uv.set(ng.attributes.uv.array, off * 2);
        off += cnt;
      }
      var out = new THREE.BufferGeometry();
      out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      out.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
      out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      out.computeBoundingSphere();
      return out;
    }

    // Organically ruffled foliage cluster (eliminates smooth geometric ball silhouettes!)
    function makeRuffledCluster(rx, ry, rz, cx, cy, cz, seed) {
      var geo = new THREE.IcosahedronGeometry(1.0, 2);
      var pos = geo.attributes.position;
      var uvs = new Float32Array(pos.count * 2);
      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i);
        var vy = pos.getY(i);
        var vz = pos.getZ(i);
        // Organic leaf-clump displacement
        var n1 = Math.sin(vx * 4.3 + seed) * Math.cos(vy * 3.9 - seed * 0.7) * Math.sin(vz * 4.1 + seed * 1.3);
        var n2 = Math.cos(vx * 7.8 - vz * 6.5 + seed * 2.1) * 0.5;
        var disp = 1.0 + n1 * 0.24 + n2 * 0.11;
        // Slight natural flattening on bottom of foliage tufts
        var flatY = vy < -0.25 ? vy * 0.78 : vy;
        pos.setXYZ(i, vx * rx * disp + cx, flatY * ry * disp + cy, vz * rz * disp + cz);
        // Spherical triplanar-like UV so dense leaf texture tiles naturally
        var u = 0.5 + Math.atan2(vz, vx) / (Math.PI * 2);
        var v = 0.5 + Math.asin(Math.max(-1, Math.min(1, vy))) / Math.PI;
        uvs[i * 2] = u * 1.4;
        uvs[i * 2 + 1] = v * 1.4;
      }
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      return geo;
    }

    // 8. SHARED ORGANIC TREE & PALM GEOMETRIES (BASE AT Y = 0!)
    function getNatureGeometries() {
      if (cache.geoms) return cache.geoms;

      // A. Tropical Broadleaf Tree (Neem / Banyan / Tamarind) — Forked Trunk + Flared Roots
      var bTrunkParts = [];
      var mainT = new THREE.CylinderGeometry(0.32, 0.58, 4.6, 8);
      mainT.translate(0, 2.3, 0);
      bTrunkParts.push(mainT);
      // 3 Flared Root Buttresses at base
      for (var r = 0; r < 3; r++) {
        var ra = (r / 3) * Math.PI * 2 + 0.4;
        var root = new THREE.CylinderGeometry(0.16, 0.34, 1.5, 6);
        root.rotateZ(0.45);
        root.rotateY(ra);
        root.translate(Math.cos(ra) * 0.36, 0.62, Math.sin(ra) * 0.36);
        bTrunkParts.push(root);
      }
      // 3 Forked Upper Boughs reaching into the crown
      var branchAngles = [0.2, 2.35, 4.45];
      for (var b = 0; b < 3; b++) {
        var ba = branchAngles[b];
        var br = new THREE.CylinderGeometry(0.14, 0.28, 2.8, 6);
        br.rotateZ(0.52);
        br.rotateY(ba);
        br.translate(Math.cos(ba) * 0.72, 4.9, Math.sin(ba) * 0.72);
        bTrunkParts.push(br);
      }
      var broadleafTrunk = mergeGeos(bTrunkParts);

      // Multi-lobe Ruffled Broadleaf Canopy (6 organic clusters -> realistic irregular silhouette!)
      var broadleafCrown = mergeGeos([
        makeRuffledCluster(2.95, 2.15, 2.85, 0.0, 6.45, 0.0, 1.1),
        makeRuffledCluster(2.25, 1.75, 2.15, 1.75, 5.65, 0.85, 2.7),
        makeRuffledCluster(2.15, 1.65, 2.25, -1.65, 5.85, 0.75, 4.3),
        makeRuffledCluster(2.05, 1.60, 2.15, -0.55, 5.55, -1.75, 5.9),
        makeRuffledCluster(1.90, 1.55, 1.95, 1.25, 6.05, -1.35, 7.4),
        makeRuffledCluster(2.05, 1.50, 2.00, 0.25, 7.95, -0.20, 9.2)
      ]);

      // B. Tall Western Ghats / Nilgiri Forest Tree (Replaces Cartoon Stacked Cones!)
      var tallTrunkParts = [];
      var tMain = new THREE.CylinderGeometry(0.38, 0.86, 13.5, 8);
      tMain.translate(0, 6.75, 0);
      tallTrunkParts.push(tMain);
      for (var tr = 0; tr < 4; tr++) {
        var tra = (tr / 4) * Math.PI * 2;
        var tRoot = new THREE.CylinderGeometry(0.22, 0.48, 2.6, 6);
        tRoot.rotateZ(0.42);
        tRoot.rotateY(tra);
        tRoot.translate(Math.cos(tra) * 0.56, 1.05, Math.sin(tra) * 0.56);
        tallTrunkParts.push(tRoot);
      }
      var tallForestTrunk = mergeGeos(tallTrunkParts);

      // 8 Organic Ruffled Spreading Branch-Clusters tapering gracefully upward (ZERO cone primitives!)
      var tallForestCrown = mergeGeos([
        makeRuffledCluster(4.2, 2.35, 4.0, 1.8, 9.6, 1.1, 1.4),
        makeRuffledCluster(4.1, 2.30, 4.2, -1.9, 10.2, 0.8, 2.9),
        makeRuffledCluster(4.0, 2.25, 3.9, 0.3, 9.9, -2.0, 4.2),
        makeRuffledCluster(3.6, 2.20, 3.6, -1.2, 13.4, -1.1, 5.6),
        makeRuffledCluster(3.5, 2.15, 3.7, 1.5, 13.8, 0.6, 7.1),
        makeRuffledCluster(3.2, 2.10, 3.2, 0.1, 16.5, 0.3, 8.7),
        makeRuffledCluster(2.4, 1.85, 2.4, -0.4, 18.8, -0.2, 10.3)
      ]);

      // C. Authentic Curved Ringed Coconut Palm Trunk (6 curved segments + coconut bunch at crown!)
      var palmTrunkParts = [];
      var pSegs = 6;
      var pTotalH = 10.6;
      var segH = pTotalH / pSegs;
      var cx = 0, cy = 0, cz = 0;
      for (var ps = 0; ps < pSegs; ps++) {
        var frac0 = ps / pSegs;
        var frac1 = (ps + 1) / pSegs;
        var rBot = 0.36 - frac0 * 0.16;
        var rTop = 0.36 - frac1 * 0.16;
        var tilt = 0.05 + frac0 * 0.14;
        var pSeg = new THREE.CylinderGeometry(rTop, rBot, segH + 0.14, 8);
        pSeg.rotateZ(-tilt);
        var midX = cx + Math.sin(tilt) * segH * 0.5;
        var midY = cy + Math.cos(tilt) * segH * 0.5;
        pSeg.translate(midX, midY, cz);
        palmTrunkParts.push(pSeg);
        cx += Math.sin(tilt) * segH;
        cy += Math.cos(tilt) * segH;
      }
      // Subtle coconut cluster right beneath the palm fronds
      for (var cci = 0; cci < 4; cci++) {
        var ca = (cci / 4) * Math.PI * 2;
        var coco = new THREE.SphereGeometry(0.24, 6, 5);
        coco.translate(cx + Math.cos(ca) * 0.32, cy - 0.38, cz + Math.sin(ca) * 0.32);
        palmTrunkParts.push(coco);
      }
      var palmTrunk = mergeGeos(palmTrunkParts);

      // D. 12 Arching Feathered Coconut Palm Fronds (Curved 5-segment drooping ribbons with real UVs!)
      var frondParts = [];
      var frondConfigs = [];
      // 7 lower graceful drooping fronds + 5 upper rising sunlit fronds
      for (var fl = 0; fl < 7; fl++) {
        frondConfigs.push({
          ang: (fl / 7) * Math.PI * 2 + 0.12,
          len: 4.35 + (fl % 2) * 0.35,
          rise: 0.72,
          droop: 2.05,
          width: 1.55,
          yOff: -0.05
        });
      }
      for (var fu = 0; fu < 5; fu++) {
        frondConfigs.push({
          ang: (fu / 5) * Math.PI * 2 + 0.45,
          len: 3.45 + (fu % 2) * 0.28,
          rise: 1.45,
          droop: 0.95,
          width: 1.38,
          yOff: 0.12
        });
      }

      for (var fi = 0; fi < frondConfigs.length; fi++) {
        var fc = frondConfigs[fi];
        var fSegs = 5;
        var fPos = new Float32Array((fSegs + 1) * 3 * 3); // left, center-ridge, right for natural V-fold!
        var fUv = new Float32Array((fSegs + 1) * 3 * 2);
        var fIdx = [];
        var cosA = Math.cos(fc.ang);
        var sinA = Math.sin(fc.ang);
        var perpX = -sinA;
        var perpZ = cosA;

        for (var s = 0; s <= fSegs; s++) {
          var t = s / fSegs;
          var dist = t * fc.len;
          // Parabolic arch: rises gracefully then droops naturally at tip
          var fy = cy + fc.yOff + Math.sin(t * Math.PI * 0.82) * fc.rise - t * t * fc.droop;
          var fx = cx + cosA * dist;
          var fz = cz + sinA * dist;
          var halfW = fc.width * 0.5;
          var vFold = 0.16 * Math.sin(t * Math.PI); // natural V-arch across leaflets

          var vi = s * 3;
          // Left edge
          fPos[vi * 3] = fx - perpX * halfW;
          fPos[vi * 3 + 1] = fy - vFold;
          fPos[vi * 3 + 2] = fz - perpZ * halfW;
          fUv[vi * 2] = 0;
          fUv[vi * 2 + 1] = t;

          // Center stem ridge
          fPos[(vi + 1) * 3] = fx;
          fPos[(vi + 1) * 3 + 1] = fy + 0.04;
          fPos[(vi + 1) * 3 + 2] = fz;
          fUv[(vi + 1) * 2] = 0.5;
          fUv[(vi + 1) * 2 + 1] = t;

          // Right edge
          fPos[(vi + 2) * 3] = fx + perpX * halfW;
          fPos[(vi + 2) * 3 + 1] = fy - vFold;
          fPos[(vi + 2) * 3 + 2] = fz + perpZ * halfW;
          fUv[(vi + 2) * 2] = 1;
          fUv[(vi + 2) * 2 + 1] = t;

          if (s < fSegs) {
            var a0 = vi, a1 = vi + 1, a2 = vi + 2;
            var b0 = vi + 3, b1 = vi + 4, b2 = vi + 5;
            fIdx.push(a0, a1, b0, a1, b1, b0);
            fIdx.push(a1, a2, b1, a2, b2, b1);
          }
        }
        var fGeo = new THREE.BufferGeometry();
        fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
        fGeo.setAttribute("uv", new THREE.BufferAttribute(fUv, 2));
        fGeo.setIndex(fIdx);
        fGeo.computeVertexNormals();
        frondParts.push(fGeo);
      }
      var palmCrown = mergeGeos(frondParts);

      // E. Organic Ruffled Bush / Shrub
      var bushGeo = mergeGeos([
        makeRuffledCluster(1.55, 1.05, 1.45, 0, 0.85, 0, 3.3),
        makeRuffledCluster(1.15, 0.85, 1.15, 0.85, 0.70, 0.45, 6.1)
      ]);

      cache.geoms = {
        broadleafTrunk: broadleafTrunk,
        broadleafCrown: broadleafCrown,
        tallForestTrunk: tallForestTrunk,
        tallForestCrown: tallForestCrown,
        palmTrunk: palmTrunk,
        palmCrown: palmCrown,
        bush: bushGeo
      };
      return cache.geoms;
    }

    // 9. READY-MADE PHOTOREALISTIC MATERIALS (Shared across World, Corridor & 500 KM Highway!)
    function getNatureMaterials() {
      if (cache.mats) return cache.mats;
      var tb = getTreeBark();
      var pb = getPalmBark();
      var fol = getFoliageTextures();
      var pf = getPalmFrondTexture();

      cache.mats = {
        bark: new THREE.MeshStandardMaterial({
          map: tb.map,
          bumpMap: tb.bumpMap,
          bumpScale: 0.08,
          roughness: 0.94,
          metalness: 0.01
        }),
        palmBark: new THREE.MeshStandardMaterial({
          map: pb.map,
          bumpMap: pb.bumpMap,
          bumpScale: 0.07,
          roughness: 0.92,
          metalness: 0.01
        }),
        foliageTintable: new THREE.MeshStandardMaterial({
          map: fol.map,
          bumpMap: fol.bumpMap,
          bumpScale: 0.16,
          color: 0xffffff,
          roughness: 0.84,
          metalness: 0.01
        }),
        foliageDeep: new THREE.MeshStandardMaterial({
          map: fol.map,
          bumpMap: fol.bumpMap,
          bumpScale: 0.16,
          color: 0xd4e2c6,
          roughness: 0.85,
          metalness: 0.01
        }),
        palmFrond: new THREE.MeshStandardMaterial({
          map: pf,
          alphaTest: 0.32,
          side: THREE.DoubleSide,
          roughness: 0.74,
          metalness: 0.02
        })
      };
      return cache.mats;
    }

    return {
      getAsphaltTextures: getAsphaltTextures,
      getConcreteTextures: getConcreteTextures,
      getStoneTextures: getStoneTextures,
      getTreeBark: getTreeBark,
      getPalmBark: getPalmBark,
      getFoliageTextures: getFoliageTextures,
      getPalmFrondTexture: getPalmFrondTexture,
      getNatureGeometries: getNatureGeometries,
      getNatureMaterials: getNatureMaterials
    };
  }

  global.createSheruRealismKit = createSheruRealismKit;
})(typeof window !== "undefined" ? window : globalThis);
