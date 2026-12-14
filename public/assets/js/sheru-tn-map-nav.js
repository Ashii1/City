/* ============================================================================
   SHERU CITY — INTERACTIVE TAMIL NADU WORLD MAP, LIVE GPS NAVIGATOR & FAVOURITES
   Displays full Chennai → Kanyakumari Regional Road Network + Connected Branches
   (Nilgiris/Ooty, Kodaikanal, Valparai/Aliyar, Courtallam) with Road-Class Legend,
   Pan/Zoom, Tap-to-Select, Live GPS Route Guidance, Fast Travel & Favourites.
   Android Mobile 60 FPS Safe • Zero backdrop-filter • Pure Canvas 2D
   ============================================================================ */
(function (global) {
  "use strict";

  var FAV_STORAGE_KEY = "sheru_tn_fav_places_v1";

  var ROAD_STYLES = {
    national_highway: { color: "#f59e0b", width: 3.6, label: "National Hwy" },
    state_highway:    { color: "#38bdf8", width: 2.8, label: "State Hwy" },
    village_road:     { color: "#84cc16", width: 2.3, label: "Village Road" },
    coastal_road:     { color: "#06b6d4", width: 2.8, label: "Coastal Road" },
    forest_road:      { color: "#10b981", width: 2.5, label: "Forest Road" },
    mountain_ghat:    { color: "#f43f5e", width: 2.9, label: "Mountain Ghat" },
    town_street:      { color: "#fb923c", width: 2.7, label: "Town Street" },
    river_bridge:     { color: "#a78bfa", width: 3.1, label: "River Bridge" },
    sea_bridge:       { color: "#a78bfa", width: 3.3, label: "Sea Bridge" },
    tunnel:           { color: "#cbd5e1", width: 3.0, label: "Mountain Tunnel" }
  };

  function safeReadFavs() {
    try {
      var raw = localStorage.getItem(FAV_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function safeWriteFavs(arr) {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  function classifyPlaceCategory(place) {
    var txt = ((place.name || "") + " " + (place.region || "") + " " + (place.roadClass || "")).toLowerCase();
    if (place.branchId === "nilgiris_ooty" || place.branchId === "kodaikanal_palani" || place.branchId === "valparai_ghats" ||
        txt.indexOf("ooty") >= 0 || txt.indexOf("coonoor") >= 0 || txt.indexOf("doddabetta") >= 0 ||
        txt.indexOf("kodai") >= 0 || txt.indexOf("palani") >= 0 || txt.indexOf("valparai") >= 0 ||
        txt.indexOf("yercaud") >= 0 || txt.indexOf("ghat") >= 0 || txt.indexOf("hill") >= 0) {
      return "hills";
    }
    if (txt.indexOf("village") >= 0 || txt.indexOf("pollachi") >= 0 || txt.indexOf("tenkasi") >= 0 ||
        txt.indexOf("villupuram") >= 0 || txt.indexOf("delta") >= 0 || txt.indexOf("nagercoil") >= 0 ||
        place.roadClass === "village_road") {
      return "villages";
    }
    if (txt.indexOf("falls") >= 0 || txt.indexOf("courtallam") >= 0 || txt.indexOf("hogenakkal") >= 0 ||
        txt.indexOf("cascade") >= 0 || txt.indexOf("beach") >= 0 || txt.indexOf("coast") >= 0 ||
        txt.indexOf("mahabalipuram") >= 0 || txt.indexOf("pamban") >= 0 || txt.indexOf("rameswaram") >= 0 ||
        txt.indexOf("kanyakumari") >= 0 || txt.indexOf("dam") >= 0 || place.roadClass === "coastal_road" ||
        place.roadClass === "sea_bridge") {
      return "coast_falls";
    }
    return "towns";
  }

  function createSheruTamilNaduMapNav(opts) {
    opts = opts || {};
    var getWorldMapData = opts.getWorldMapData;
    var onFastTravel = opts.onFastTravel;
    var onToast = opts.onToast;

    var isOpen = false;
    var mapData = null;
    var allPlaces = [];
    var favIds = safeReadFavs();
    var activeFilter = "all";
    var selectedPlace = null;
    var activeDestination = null;
    var arrivedNotified = false;

    // Live player snapshot
    var playerState = { x: 0, z: -324, y: 0, rotY: Math.PI / 2, roadMeta: null };

    // Canvas pan/zoom state (normalized map space: u = horizontal East/West, v = vertical North/South)
    var cam = { zoom: 1.0, panX: 0, panY: 0 };
    var bounds = { minU: -1, maxU: 1, minV: -1, maxV: 1 };
    var dragging = false;
    var dragMoved = false;
    var dragStart = { x: 0, y: 0, panX: 0, panY: 0 };
    var pinScreenCoords = [];

    // DOM elements (created lazily once)
    var modalEl = null;
    var canvasEl = null;
    var ctx = null;
    var listEl = null;
    var detailEl = null;
    var filterBarEl = null;
    var gpsHudEl = null;
    var gpsArrowEl = null;
    var gpsDestEl = null;
    var gpsDistEl = null;
    var gpsRoadEl = null;
    var lastHudTick = 0;

    // Project 3D world (x, z) -> Geographic Tamil Nadu 2D map coordinates (u = West/East, v = North/South)
    // Main road runs +X (Chennai -> Kanyakumari), -Z is Western Ghats (Left), +Z is East Coast (Right)
    function worldToMapUV(wx, wz) {
      var sx = mapData ? mapData.startX : 1400;
      var sz = mapData ? mapData.startZ : -324;
      // Magnify Z-axis slightly so mountain hairpin branches stand out clearly beside the 500km spine
      var u = (wz - sz) * 3.4;
      var v = (wx - sx);
      return { u: u, v: v };
    }

    function refreshMapData() {
      if (typeof getWorldMapData !== "function") return;
      mapData = getWorldMapData();
      if (!mapData) return;

      allPlaces = [];
      // Add Sheru City Origin Anchor
      allPlaces.push({
        id: "sheru_city_start",
        name: "Chennai CMBT & Sheru City",
        tamil: "சென்னை · சேரு நகரம்",
        region: "Zone A · Chennai Metro",
        roadClass: "national_highway",
        km: 0,
        x: mapData.startX + 18,
        y: 0.25,
        z: mapData.startZ + 4,
        category: "towns"
      });

      // Add Main Corridor Landmarks + Regional Highlights
      var mainSpots = mapData.mainLandmarks || [];
      for (var i = 0; i < mainSpots.length; i++) {
        var sp = mainSpots[i];
        var item = {
          id: sp.id,
          name: sp.name,
          tamil: sp.tamil || "",
          region: sp.region || "Tamil Nadu",
          roadClass: sp.roadClass || "national_highway",
          km: sp.km,
          x: sp.x,
          y: sp.y || 0,
          z: sp.z,
          branchId: null,
          progressT: null
        };
        item.category = classifyPlaceCategory(item);
        allPlaces.push(item);
      }

      // Add Extra Key Regional Road Stops if not already present
      var extraStops = [
        { id: "villupuram_village_stop", name: "Villupuram Rural Village Road", tamil: "விழுப்புரம் கிராம சாலை", region: "Zone C · Villupuram Rural", km: 44, roadClass: "village_road" },
        { id: "coimbatore_ooty_jct", name: "Coimbatore–Ooty Ghat Junction", tamil: "கோவை – ஊட்டி சந்திப்பு", region: "Zone F · Coimbatore Foothills", km: 192, roadClass: "state_highway" },
        { id: "tirunelveli_halwa_town", name: "Tirunelveli Halwa Town Street", tamil: "திருநெல்வேலி டவுன்", region: "Zone J · Tirunelveli", km: 419, roadClass: "town_street" }
      ];
      var mainPoly = mapData.mainPolyline || [];
      for (var ei = 0; ei < extraStops.length; ei++) {
        var es = extraStops[ei];
        var bestPt = null;
        var bestDk = 1e9;
        for (var pi = 0; pi < mainPoly.length; pi++) {
          var dk = Math.abs(mainPoly[pi].km - es.km);
          if (dk < bestDk) { bestDk = dk; bestPt = mainPoly[pi]; }
        }
        if (bestPt) {
          var exItem = {
            id: es.id,
            name: es.name,
            tamil: es.tamil,
            region: es.region,
            roadClass: es.roadClass,
            km: es.km,
            x: bestPt.x,
            y: bestPt.y || 0,
            z: bestPt.z,
            branchId: null,
            progressT: null
          };
          exItem.category = classifyPlaceCategory(exItem);
          allPlaces.push(exItem);
        }
      }

      // Add Connected Mountain & Forest Branch Landmarks (Nilgiris, Kodaikanal, Valparai, Courtallam)
      var branches = mapData.branches || [];
      for (var bi = 0; bi < branches.length; bi++) {
        var br = branches[bi];
        var lms = br.landmarks || [];
        for (var li = 0; li < lms.length; li++) {
          var lm = lms[li];
          var bItem = {
            id: lm.id,
            name: lm.name,
            tamil: lm.tamil || br.tamil || "",
            region: lm.region || br.region,
            roadClass: lm.roadClass || br.roadClass,
            km: br.junctionKm,
            branchId: br.id,
            branchName: br.shortName || br.name,
            hairpinCount: br.hairpinCount || 0,
            progressT: lm.progressT,
            junctionPoint: br.junctionPoint,
            x: lm.x,
            y: lm.y || 0,
            z: lm.z
          };
          bItem.category = classifyPlaceCategory(bItem);
          allPlaces.push(bItem);
        }
      }

      // Compute tight geographic UV bounds
      var minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
      function expand(wx, wz) {
        var uv = worldToMapUV(wx, wz);
        if (uv.u < minU) minU = uv.u;
        if (uv.u > maxU) maxU = uv.u;
        if (uv.v < minV) minV = uv.v;
        if (uv.v > maxV) maxV = uv.v;
      }
      for (var p1 = 0; p1 < mainPoly.length; p1++) expand(mainPoly[p1].x, mainPoly[p1].z);
      for (var b2 = 0; b2 < branches.length; b2++) {
        var bpoly = branches[b2].polyline || [];
        for (var p2 = 0; p2 < bpoly.length; p2++) expand(bpoly[p2].x, bpoly[p2].z);
      }
      if (!isFinite(minU)) { minU = -5000; maxU = 5000; minV = 0; maxV = 45000; }
      var padU = Math.max(2800, (maxU - minU) * 0.14);
      var padV = Math.max(2200, (maxV - minV) * 0.06);
      bounds = { minU: minU - padU, maxU: maxU + padU, minV: minV - padV, maxV: maxV + padV };
    }

    function uvToScreen(u, v, cw, ch) {
      var spanU = Math.max(1, bounds.maxU - bounds.minU);
      var spanV = Math.max(1, bounds.maxV - bounds.minV);
      var pad = 26;
      var availW = Math.max(80, cw - pad * 2);
      var availH = Math.max(80, ch - pad * 2);
      var baseScale = Math.min(availW / spanU, availH / spanV);
      var scale = baseScale * cam.zoom;
      var midU = (bounds.minU + bounds.maxU) * 0.5;
      var midV = (bounds.minV + bounds.maxV) * 0.5;
      var sx = cw * 0.5 + (u - midU) * scale + cam.panX;
      var sy = ch * 0.5 + (v - midV) * scale + cam.panY;
      return { x: sx, y: sy, scale: scale };
    }

    function worldToScreen(wx, wz, cw, ch) {
      var uv = worldToMapUV(wx, wz);
      return uvToScreen(uv.u, uv.v, cw, ch);
    }

    function isFav(id) {
      return favIds.indexOf(id) >= 0;
    }

    function toggleFav(id) {
      var idx = favIds.indexOf(id);
      if (idx >= 0) favIds.splice(idx, 1);
      else favIds.push(id);
      safeWriteFavs(favIds);
      renderList();
      renderDetail();
      drawMap();
    }

    // Build GPS waypoint chain from player -> (current branch junction) -> (dest branch junction) -> dest
    function buildGpsRoutePoints() {
      if (!activeDestination || !mapData) return [];
      var pts = [{ x: playerState.x, z: playerState.z }];
      var pBranchId = playerState.roadMeta && playerState.roadMeta.isBranch ? playerState.roadMeta.branchId : null;
      var dBranchId = activeDestination.branchId || null;
      var branches = mapData.branches || [];

      function findBranch(id) {
        for (var i = 0; i < branches.length; i++) if (branches[i].id === id) return branches[i];
        return null;
      }

      if (pBranchId && pBranchId !== dBranchId) {
        var pb = findBranch(pBranchId);
        if (pb && pb.junctionPoint) pts.push({ x: pb.junctionPoint.x, z: pb.junctionPoint.z });
      }
      if (dBranchId && dBranchId !== pBranchId) {
        var db = findBranch(dBranchId);
        if (db && db.junctionPoint) {
          // Sample main polyline between current X and branch junction X
          var startX = pts[pts.length - 1].x;
          var endX = db.junctionPoint.x;
          var mp = mapData.mainPolyline || [];
          var loX = Math.min(startX, endX), hiX = Math.max(startX, endX);
          var seg = [];
          for (var k = 0; k < mp.length; k++) {
            if (mp[k].x >= loX && mp[k].x <= hiX) seg.push({ x: mp[k].x, z: mp[k].z });
          }
          if (startX > endX) seg.reverse();
          for (var s = 0; s < seg.length; s++) pts.push(seg[s]);
          pts.push({ x: db.junctionPoint.x, z: db.junctionPoint.z });
          // Sample along destination branch up to landmark
          var bPoly = db.polyline || [];
          var stopIdx = Math.max(1, Math.floor((activeDestination.progressT || 0.8) * (bPoly.length - 1)));
          for (var bp = 0; bp <= stopIdx && bp < bPoly.length; bp++) {
            pts.push({ x: bPoly[bp].x, z: bPoly[bp].z });
          }
        }
      } else if (!pBranchId && !dBranchId) {
        var mp2 = mapData.mainPolyline || [];
        var lo2 = Math.min(playerState.x, activeDestination.x);
        var hi2 = Math.max(playerState.x, activeDestination.x);
        var seg2 = [];
        for (var k2 = 0; k2 < mp2.length; k2++) {
          if (mp2[k2].x >= lo2 && mp2[k2].x <= hi2) seg2.push({ x: mp2[k2].x, z: mp2[k2].z });
        }
        if (playerState.x > activeDestination.x) seg2.reverse();
        for (var s2 = 0; s2 < seg2.length; s2++) pts.push(seg2[s2]);
      }

      pts.push({ x: activeDestination.x, z: activeDestination.z });
      return pts;
    }

    function computeDistanceKm(ax, az, bx, bz) {
      var meters = Math.hypot(bx - ax, bz - az);
      // Scale world units cleanly to Tamil Nadu highway KM (100m = 1 KM on main corridor)
      return meters / 100;
    }

    function drawMap() {
      if (!isOpen || !canvasEl || !ctx || !mapData) return;
      var rect = canvasEl.getBoundingClientRect();
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var cw = Math.max(240, Math.floor(rect.width));
      var ch = Math.max(220, Math.floor(rect.height));
      if (canvasEl.width !== Math.floor(cw * dpr) || canvasEl.height !== Math.floor(ch * dpr)) {
        canvasEl.width = Math.floor(cw * dpr);
        canvasEl.height = Math.floor(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep topographic slate-ocean backdrop
      ctx.fillStyle = "#081221";
      ctx.fillRect(0, 0, cw, ch);

      // Subtle geographic latitude/longitude grid
      ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      for (var gx = 32; gx < cw; gx += 48) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, ch); ctx.stroke();
      }
      for (var gy = 32; gy < ch; gy += 48) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(cw, gy); ctx.stroke();
      }

      // Soft Bay of Bengal & Western Ghats geographic shading
      var spineMid = worldToScreen(mapData.startX + 22500, mapData.startZ, cw, ch);
      ctx.fillStyle = "rgba(6, 182, 212, 0.07)";
      ctx.fillRect(Math.max(0, spineMid.x + 28), 0, cw, ch);
      ctx.fillStyle = "rgba(16, 185, 129, 0.06)";
      ctx.fillRect(0, 0, Math.max(0, spineMid.x - 28), ch);

      // Geographic water/ghat watermark labels
      ctx.font = "700 10px Inter, system-ui, sans-serif";
      ctx.fillStyle = "rgba(56, 189, 248, 0.40)";
      ctx.textAlign = "right";
      ctx.fillText("BAY OF BENGAL", cw - 12, ch * 0.34);
      ctx.fillText("INDIAN OCEAN", cw - 12, ch - 14);
      ctx.fillStyle = "rgba(52, 211, 153, 0.40)";
      ctx.textAlign = "left";
      ctx.fillText("WESTERN GHATS", 12, ch * 0.44);

      // 1. Draw Main Chennai -> Kanyakumari Corridor color-coded by roadClass
      var mainPoly = mapData.mainPolyline || [];
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (var i = 1; i < mainPoly.length; i++) {
        var a = mainPoly[i - 1];
        var b = mainPoly[i];
        var sa = worldToScreen(a.x, a.z, cw, ch);
        var sb = worldToScreen(b.x, b.z, cw, ch);
        var st = ROAD_STYLES[b.roadClass] || ROAD_STYLES.national_highway;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = Math.max(2, st.width * Math.min(1.6, Math.sqrt(cam.zoom)));
        ctx.setLineDash(b.roadClass === "tunnel" ? [4, 4] : []);
        ctx.beginPath();
        ctx.moveTo(sa.x, sa.y);
        ctx.lineTo(sb.x, sb.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // 2. Draw all 4 Connected Mountain & Forest Branches (showing actual switchbacks!)
      var branches = mapData.branches || [];
      for (var bi = 0; bi < branches.length; bi++) {
        var br = branches[bi];
        var poly = br.polyline || [];
        for (var pi = 1; pi < poly.length; pi++) {
          var ba = poly[pi - 1];
          var bb = poly[pi];
          var sba = worldToScreen(ba.x, ba.z, cw, ch);
          var sbb = worldToScreen(bb.x, bb.z, cw, ch);
          var bst = ROAD_STYLES[bb.roadClass] || ROAD_STYLES.mountain_ghat;
          ctx.strokeStyle = bst.color;
          ctx.lineWidth = Math.max(2.2, bst.width * Math.min(1.7, Math.sqrt(cam.zoom)));
          ctx.beginPath();
          ctx.moveTo(sba.x, sba.y);
          ctx.lineTo(sbb.x, sbb.y);
          ctx.stroke();
        }
        // Highlight branch junction diamond
        if (br.junctionPoint) {
          var sj = worldToScreen(br.junctionPoint.x, br.junctionPoint.z, cw, ch);
          ctx.fillStyle = "#fef08a";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sj.x, sj.y, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // 3. Draw Active Live GPS Route Overlay (Glowing Cyan Dashed Line!)
      if (activeDestination) {
        var routePts = buildGpsRoutePoints();
        if (routePts.length >= 2) {
          ctx.save();
          ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
          ctx.lineWidth = 7;
          ctx.beginPath();
          for (var r0 = 0; r0 < routePts.length; r0++) {
            var sp0 = worldToScreen(routePts[r0].x, routePts[r0].z, cw, ch);
            if (r0 === 0) ctx.moveTo(sp0.x, sp0.y);
            else ctx.lineTo(sp0.x, sp0.y);
          }
          ctx.stroke();

          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 2.8;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          for (var r1 = 0; r1 < routePts.length; r1++) {
            var sp1 = worldToScreen(routePts[r1].x, routePts[r1].z, cw, ch);
            if (r1 === 0) ctx.moveTo(sp1.x, sp1.y);
            else ctx.lineTo(sp1.x, sp1.y);
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Draw Landmark Pins & Smart Labels
      pinScreenCoords = [];
      var filtered = getFilteredPlaces();
      for (var li = 0; li < filtered.length; li++) {
        var pl = filtered[li];
        var sc = worldToScreen(pl.x, pl.z, cw, ch);
        var isSel = selectedPlace && selectedPlace.id === pl.id;
        var isDest = activeDestination && activeDestination.id === pl.id;
        var fav = isFav(pl.id);
        var rStyle = ROAD_STYLES[pl.roadClass] || ROAD_STYLES.national_highway;
        var rad = isSel || isDest ? 6.5 : (fav ? 5.2 : 4.2);

        pinScreenCoords.push({ place: pl, x: sc.x, y: sc.y, r: Math.max(14, rad + 8) });

        if (isSel || isDest) {
          ctx.beginPath();
          ctx.arc(sc.x, sc.y, rad + 5, 0, Math.PI * 2);
          ctx.fillStyle = isDest ? "rgba(34, 211, 238, 0.28)" : "rgba(250, 204, 21, 0.28)";
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(sc.x, sc.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = isDest ? "#22d3ee" : (fav ? "#facc15" : rStyle.color);
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "#081221";
        ctx.stroke();

        // Draw crisp label for key hubs, selected, destination, favourites, or zoomed-in view
        var showLabel = isSel || isDest || fav || cam.zoom >= 1.55 ||
          pl.id === "sheru_city_start" || pl.id === "ooty_boat_lake" || pl.id === "kodai_lake" ||
          pl.id === "valparai_tea_town" || pl.id === "courtallam_main_falls" ||
          pl.id === "madurai_meenakshi" || pl.id === "kanyakumari" || pl.id === "thanjavur" ||
          pl.id === "mahabalipuram" || pl.id === "villupuram_village_stop";
        if (showLabel && sc.x > -40 && sc.x < cw + 40 && sc.y > -20 && sc.y < ch + 20) {
          var shortLbl = pl.name.replace(/ & .*/, "").slice(0, 22);
          ctx.font = (isSel || isDest ? "800 11px" : "600 10px") + " Inter, system-ui, sans-serif";
          ctx.textAlign = sc.x > cw * 0.68 ? "right" : "left";
          var tx = sc.x + (sc.x > cw * 0.68 ? -(rad + 5) : (rad + 5));
          ctx.fillStyle = "rgba(8, 18, 33, 0.82)";
          var tw = ctx.measureText(shortLbl).width;
          ctx.fillRect(ctx.textAlign === "left" ? tx - 3 : tx - tw - 3, sc.y - 7, tw + 6, 14);
          ctx.fillStyle = isDest ? "#67e8f9" : (isSel ? "#fde047" : "#e2e8f0");
          ctx.fillText(shortLbl, tx, sc.y + 3.5);
        }
      }

      // 5. Draw Live Rotating Player Arrow Marker
      var pSc = worldToScreen(playerState.x, playerState.z, cw, ch);
      ctx.save();
      ctx.translate(pSc.x, pSc.y);
      // Forward vector in world is (sin(rotY), cos(rotY)) -> in map (du = cos(rotY)*3.4, dv = sin(rotY))
      var dirU = Math.cos(playerState.rotY);
      var dirV = Math.sin(playerState.rotY);
      var ang = Math.atan2(dirV, dirU);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-6, -5.5);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, 5.5);
      ctx.closePath();
      ctx.fillStyle = "#38bdf8";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.restore();
    }

    function getFilteredPlaces() {
      return allPlaces.filter(function (p) {
        if (activeFilter === "all") return true;
        if (activeFilter === "fav") return isFav(p.id);
        return p.category === activeFilter;
      });
    }

    function renderFilterBar() {
      if (!filterBarEl) return;
      var filters = [
        { id: "all", label: "All (" + allPlaces.length + ")" },
        { id: "hills", label: "Hill Stations" },
        { id: "villages", label: "Villages" },
        { id: "towns", label: "Temples & Towns" },
        { id: "coast_falls", label: "Coast & Falls" },
        { id: "fav", label: "★ Favourites (" + favIds.length + ")" }
      ];
      filterBarEl.innerHTML = "";
      for (var i = 0; i < filters.length; i++) {
        (function (f) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = f.label;
          var active = activeFilter === f.id;
          btn.style.cssText =
            "padding:5px 10px;border-radius:8px;font-size:11px;font-weight:700;white-space:nowrap;cursor:pointer;border:1px solid " +
            (active ? "#f59e0b" : "rgba(255,255,255,0.14)") + ";" +
            "background:" + (active ? "#f59e0b" : "#111c33") + ";" +
            "color:" + (active ? "#090f1d" : "#cbd5e1") + ";";
          btn.onclick = function () {
            activeFilter = f.id;
            renderFilterBar();
            renderList();
            drawMap();
          };
          filterBarEl.appendChild(btn);
        })(filters[i]);
      }
    }

    function renderList() {
      if (!listEl) return;
      var filtered = getFilteredPlaces();
      listEl.innerHTML = "";
      if (filtered.length === 0) {
        var empty = document.createElement("div");
        empty.style.cssText = "padding:16px 10px;font-size:12px;color:#94a3b8;text-align:center;";
        empty.textContent = activeFilter === "fav"
          ? "No favourite places yet. Tap ★ Save on any location!"
          : "No locations match this filter.";
        listEl.appendChild(empty);
        return;
      }
      for (var i = 0; i < filtered.length; i++) {
        (function (pl) {
          var row = document.createElement("button");
          row.type = "button";
          var isSel = selectedPlace && selectedPlace.id === pl.id;
          var rStyle = ROAD_STYLES[pl.roadClass] || ROAD_STYLES.national_highway;
          var distKm = computeDistanceKm(playerState.x, playerState.z, pl.x, pl.z).toFixed(1);
          row.style.cssText =
            "width:100%;text-align:left;padding:8px 10px;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid " +
            (isSel ? "#f59e0b" : "rgba(255,255,255,0.08)") + ";" +
            "background:" + (isSel ? "rgba(245,158,11,0.15)" : "#0f192e") + ";";
          row.innerHTML =
            '<div style="min-width:0;flex:1;">' +
              '<div style="display:flex;align-items:center;gap:6px;">' +
                '<span style="width:8px;height:8px;border-radius:99px;flex-shrink:0;background:' + rStyle.color + ';"></span>' +
                '<span style="font-size:12px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' +
                  (isFav(pl.id) ? "★ " : "") + pl.name +
                '</span>' +
              '</div>' +
              '<div style="font-size:10px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' +
                pl.region + ' · ' + rStyle.label +
              '</div>' +
            '</div>' +
            '<div style="font-size:11px;font-weight:800;color:#38bdf8;white-space:nowrap;font-variant-numeric:tabular-nums;">' +
              distKm + ' km' +
            '</div>';
          row.onclick = function () {
            selectedPlace = pl;
            renderList();
            renderDetail();
            drawMap();
          };
          listEl.appendChild(row);
        })(filtered[i]);
      }
    }

    function renderDetail() {
      if (!detailEl) return;
      if (!selectedPlace) {
        detailEl.innerHTML =
          '<div style="font-size:12px;color:#94a3b8;text-align:center;padding:6px 0;">Tap any pin on the Tamil Nadu map or pick a destination to start GPS navigation or Fast Travel.</div>';
        return;
      }
      var pl = selectedPlace;
      var rStyle = ROAD_STYLES[pl.roadClass] || ROAD_STYLES.national_highway;
      var distKm = computeDistanceKm(playerState.x, playerState.z, pl.x, pl.z).toFixed(1);
      var altM = pl.branchId ? Math.round(800 + Math.max(0, pl.y || 0) * 10.5) : Math.round(12 + Math.max(0, pl.y || 0) * 6);
      var fav = isFav(pl.id);
      var isNavigatingHere = activeDestination && activeDestination.id === pl.id;

      detailEl.innerHTML =
        '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
          '<div style="min-width:0;">' +
            '<div style="font-size:14px;font-weight:900;color:#ffffff;line-height:1.2;">' + pl.name + '</div>' +
            (pl.tamil ? '<div style="font-size:11px;color:#fcd34d;font-weight:700;margin-top:2px;">' + pl.tamil + '</div>' : '') +
            '<div style="font-size:11px;color:#94a3b8;margin-top:2px;">' +
              pl.region + ' · <span style="color:' + rStyle.color + ';font-weight:700;">' + rStyle.label + '</span>' +
              (pl.hairpinCount ? ' · ' + pl.hairpinCount + ' Hairpins' : '') +
            '</div>' +
          '</div>' +
          '<div style="text-align:right;flex-shrink:0;">' +
            '<div style="font-size:13px;font-weight:900;color:#38bdf8;font-variant-numeric:tabular-nums;">' + distKm + ' km</div>' +
            '<div style="font-size:10px;color:#94a3b8;">Elev ' + altM + 'm</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px;">' +
          '<button id="tn-map-btn-nav" type="button" style="padding:8px 10px;border-radius:10px;font-size:12px;font-weight:800;cursor:pointer;border:none;background:' + (isNavigatingHere ? "#0ea5e9" : "#22d3ee") + ';color:#081221;">' +
            (isNavigatingHere ? "GPS Active ✓" : "Navigate (GPS)") +
          '</button>' +
          '<button id="tn-map-btn-travel" type="button" style="padding:8px 10px;border-radius:10px;font-size:12px;font-weight:800;cursor:pointer;border:none;background:#f59e0b;color:#081221;">' +
            'Fast Travel' +
          '</button>' +
          '<button id="tn-map-btn-fav" type="button" style="padding:8px 12px;border-radius:10px;font-size:12px;font-weight:800;cursor:pointer;border:1px solid ' + (fav ? "#facc15" : "rgba(255,255,255,0.2)") + ';background:' + (fav ? "rgba(250,204,21,0.2)" : "#111c33") + ';color:' + (fav ? "#fde047" : "#e2e8f0") + ';">' +
            (fav ? "★ Saved" : "☆ Save") +
          '</button>' +
        '</div>';

      var btnNav = detailEl.querySelector("#tn-map-btn-nav");
      var btnTravel = detailEl.querySelector("#tn-map-btn-travel");
      var btnFav = detailEl.querySelector("#tn-map-btn-fav");
      if (btnNav) btnNav.onclick = function () {
        setDestination(pl);
        closeMap();
      };
      if (btnTravel) btnTravel.onclick = function () {
        closeMap();
        if (typeof onFastTravel === "function") onFastTravel(pl);
      };
      if (btnFav) btnFav.onclick = function () {
        toggleFav(pl.id);
        renderFilterBar();
      };
    }

    function ensureDOM() {
      if (modalEl) return;

      // 1. Live GPS Guidance Top-Center Banner (Hidden until GPS route is active)
      gpsHudEl = document.createElement("div");
      gpsHudEl.id = "sheru-tn-gps-hud";
      gpsHudEl.style.cssText =
        "display:none;position:fixed;top:52px;left:50%;transform:translateX(-50%);z-index:38;" +
        "background:rgba(9,16,30,0.96);border:1px solid rgba(34,211,238,0.55);border-radius:14px;" +
        "padding:6px 12px;color:#f8fafc;font-family:Inter,system-ui,sans-serif;" +
        "box-shadow:0 10px 28px rgba(0,0,0,0.55);max-width:92vw;align-items:center;gap:10px;";
      gpsHudEl.innerHTML =
        '<div id="tn-gps-arrow" style="width:26px;height:26px;border-radius:8px;background:#0e243d;border:1px solid rgba(56,189,248,0.5);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;color:#22d3ee;flex-shrink:0;">▲</div>' +
        '<div style="min-width:0;line-height:1.2;">' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<span id="tn-gps-dest" style="font-size:12px;font-weight:800;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px;">Ooty</span>' +
            '<span id="tn-gps-dist" style="font-size:12px;font-weight:900;color:#22d3ee;font-variant-numeric:tabular-nums;white-space:nowrap;">12.4 km</span>' +
          '</div>' +
          '<div id="tn-gps-road" style="font-size:10px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px;">National Hwy · Limit 100 km/h</div>' +
        '</div>' +
        '<button id="tn-gps-open-map" type="button" style="padding:4px 8px;border-radius:8px;background:#17253f;border:1px solid rgba(255,255,255,0.16);color:#e2e8f0;font-size:10px;font-weight:800;cursor:pointer;">Map</button>' +
        '<button id="tn-gps-cancel" type="button" title="Stop GPS" style="padding:4px 7px;border-radius:8px;background:rgba(244,63,94,0.18);border:1px solid rgba(244,63,94,0.4);color:#fda4af;font-size:11px;font-weight:900;cursor:pointer;">✕</button>';
      document.body.appendChild(gpsHudEl);

      gpsArrowEl = gpsHudEl.querySelector("#tn-gps-arrow");
      gpsDestEl = gpsHudEl.querySelector("#tn-gps-dest");
      gpsDistEl = gpsHudEl.querySelector("#tn-gps-dist");
      gpsRoadEl = gpsHudEl.querySelector("#tn-gps-road");
      gpsHudEl.querySelector("#tn-gps-open-map").onclick = function () { openMap(); };
      gpsHudEl.querySelector("#tn-gps-cancel").onclick = function () { clearDestination(); };

      // 2. Full Interactive Tamil Nadu World Map Modal (Solid Dark Slate, ZERO backdrop-filter)
      modalEl = document.createElement("div");
      modalEl.id = "sheru-tn-world-map-modal";
      modalEl.style.cssText =
        "display:none;position:fixed;inset:0;z-index:60;background:rgba(4,9,18,0.92);" +
        "padding:10px;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;";
      modalEl.innerHTML =
        '<div style="width:100%;max-width:980px;height:min(90dvh,700px);background:#0b1220;border:1px solid rgba(245,158,11,0.42);border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.7);">' +
          // Header
          '<div style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0e172a;">' +
            '<div>' +
              '<div style="font-size:14px;font-weight:900;color:#ffffff;letter-spacing:-0.01em;">Tamil Nadu Regional Road Network &amp; GPS</div>' +
              '<div style="font-size:11px;color:#94a3b8;">Chennai → Kanyakumari • Ooty, Kodaikanal, Valparai &amp; Courtallam Branches</div>' +
            '</div>' +
            '<button id="tn-map-close" type="button" style="padding:6px 11px;border-radius:10px;background:#1e293b;border:1px solid rgba(255,255,255,0.15);color:#f8fafc;font-size:12px;font-weight:800;cursor:pointer;">✕ Close</button>' +
          '</div>' +
          // Category Filter Bar
          '<div id="tn-map-filters" style="padding:8px 12px;display:flex;align-items:center;gap:6px;overflow-x:auto;border-bottom:1px solid rgba(255,255,255,0.08);background:#0b1220;"></div>' +
          // Main Body (Responsive Split: Canvas Left/Top + Places List Right/Bottom)
          '<div id="tn-map-body" style="flex:1;min-height:0;display:flex;flex-wrap:wrap;overflow:hidden;">' +
            '<div style="position:relative;flex:1.45 1 320px;min-height:240px;height:100%;background:#081221;border-right:1px solid rgba(255,255,255,0.08);">' +
              '<canvas id="tn-map-canvas" style="width:100%;height:100%;display:block;touch-action:none;cursor:grab;"></canvas>' +
              // Zoom & Center Floating Buttons
              '<div style="position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:5px;">' +
                '<button id="tn-map-zoom-in" type="button" style="width:32px;height:32px;border-radius:8px;background:#0f192e;border:1px solid rgba(255,255,255,0.18);color:#fff;font-size:16px;font-weight:900;cursor:pointer;">+</button>' +
                '<button id="tn-map-zoom-out" type="button" style="width:32px;height:32px;border-radius:8px;background:#0f192e;border:1px solid rgba(255,255,255,0.18);color:#fff;font-size:16px;font-weight:900;cursor:pointer;">−</button>' +
                '<button id="tn-map-center" type="button" title="Center on Player" style="width:32px;height:32px;border-radius:8px;background:#0f192e;border:1px solid rgba(56,189,248,0.45);color:#38bdf8;font-size:13px;font-weight:900;cursor:pointer;">◎</button>' +
                '<button id="tn-map-reset" type="button" title="Show Full Tamil Nadu" style="width:32px;height:32px;border-radius:8px;background:#0f192e;border:1px solid rgba(255,255,255,0.18);color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer;">TN</button>' +
              '</div>' +
              // Compact Road-Class Legend
              '<div style="position:absolute;left:10px;bottom:10px;background:rgba(11,18,32,0.92);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:5px 8px;display:flex;flex-wrap:wrap;gap:6px 10px;max-width:calc(100% - 20px);font-size:10px;color:#cbd5e1;pointer-events:none;">' +
                '<span><b style="color:#f59e0b;">■</b> NH-44</span>' +
                '<span><b style="color:#38bdf8;">■</b> State Hwy</span>' +
                '<span><b style="color:#84cc16;">■</b> Village</span>' +
                '<span><b style="color:#f43f5e;">■</b> Ghat Hairpins</span>' +
                '<span><b style="color:#06b6d4;">■</b> Coastal</span>' +
                '<span><b style="color:#10b981;">■</b> Forest</span>' +
                '<span><b style="color:#fb923c;">■</b> Town</span>' +
              '</div>' +
            '</div>' +
            '<div style="flex:1 1 250px;max-width:340px;height:100%;display:flex;flex-direction:column;min-height:0;background:#0b1220;">' +
              '<div id="tn-map-list" style="flex:1;min-height:0;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:5px;"></div>' +
              '<div id="tn-map-detail" style="padding:10px 12px;border-top:1px solid rgba(255,255,255,0.12);background:#0f192e;"></div>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modalEl);

      canvasEl = modalEl.querySelector("#tn-map-canvas");
      ctx = canvasEl.getContext("2d");
      listEl = modalEl.querySelector("#tn-map-list");
      detailEl = modalEl.querySelector("#tn-map-detail");
      filterBarEl = modalEl.querySelector("#tn-map-filters");

      // Responsive mobile stack adjustment
      function adjustLayout() {
        var body = modalEl.querySelector("#tn-map-body");
        if (!body) return;
        var narrow = window.innerWidth < 720;
        var mapWrap = body.children[0];
        var sideWrap = body.children[1];
        if (narrow) {
          body.style.flexDirection = "column";
          mapWrap.style.height = "52%";
          mapWrap.style.borderRight = "none";
          mapWrap.style.borderBottom = "1px solid rgba(255,255,255,0.1)";
          sideWrap.style.height = "48%";
          sideWrap.style.maxWidth = "none";
        } else {
          body.style.flexDirection = "row";
          mapWrap.style.height = "100%";
          mapWrap.style.borderRight = "1px solid rgba(255,255,255,0.08)";
          mapWrap.style.borderBottom = "none";
          sideWrap.style.height = "100%";
          sideWrap.style.maxWidth = "340px";
        }
        drawMap();
      }
      window.addEventListener("resize", adjustLayout);
      adjustLayout();

      modalEl.querySelector("#tn-map-close").onclick = closeMap;
      modalEl.onclick = function (ev) {
        if (ev.target === modalEl) closeMap();
      };
      modalEl.querySelector("#tn-map-zoom-in").onclick = function () {
        cam.zoom = Math.min(8, cam.zoom * 1.38);
        drawMap();
      };
      modalEl.querySelector("#tn-map-zoom-out").onclick = function () {
        cam.zoom = Math.max(0.75, cam.zoom / 1.38);
        drawMap();
      };
      modalEl.querySelector("#tn-map-reset").onclick = function () {
        cam.zoom = 1.0; cam.panX = 0; cam.panY = 0;
        drawMap();
      };
      modalEl.querySelector("#tn-map-center").onclick = function () {
        centerOnWorld(playerState.x, playerState.z, Math.max(2.2, cam.zoom));
      };

      // Pointer drag & tap-to-select pin on canvas
      canvasEl.addEventListener("pointerdown", function (ev) {
        dragging = true;
        dragMoved = false;
        dragStart = { x: ev.clientX, y: ev.clientY, panX: cam.panX, panY: cam.panY };
        try { canvasEl.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      canvasEl.addEventListener("pointermove", function (ev) {
        if (!dragging) return;
        var dx = ev.clientX - dragStart.x;
        var dy = ev.clientY - dragStart.y;
        if (Math.hypot(dx, dy) > 5) dragMoved = true;
        cam.panX = dragStart.panX + dx;
        cam.panY = dragStart.panY + dy;
        drawMap();
      });
      canvasEl.addEventListener("pointerup", function (ev) {
        if (!dragging) return;
        dragging = false;
        if (!dragMoved) {
          var r = canvasEl.getBoundingClientRect();
          var px = ev.clientX - r.left;
          var py = ev.clientY - r.top;
          var best = null;
          var bestD = 26;
          for (var i = 0; i < pinScreenCoords.length; i++) {
            var pin = pinScreenCoords[i];
            var d = Math.hypot(px - pin.x, py - pin.y);
            if (d < bestD) { bestD = d; best = pin.place; }
          }
          if (best) {
            selectedPlace = best;
            renderList();
            renderDetail();
            drawMap();
          }
        }
      });
      canvasEl.addEventListener("wheel", function (ev) {
        ev.preventDefault();
        var factor = ev.deltaY < 0 ? 1.18 : 0.85;
        cam.zoom = Math.max(0.75, Math.min(8, cam.zoom * factor));
        drawMap();
      }, { passive: false });
    }

    function centerOnWorld(wx, wz, zoomVal) {
      if (!canvasEl) return;
      cam.zoom = zoomVal || cam.zoom;
      cam.panX = 0;
      cam.panY = 0;
      var rect = canvasEl.getBoundingClientRect();
      var sc = worldToScreen(wx, wz, rect.width, rect.height);
      cam.panX = rect.width * 0.5 - sc.x;
      cam.panY = rect.height * 0.5 - sc.y;
      drawMap();
    }

    function openMap() {
      ensureDOM();
      refreshMapData();
      isOpen = true;
      modalEl.style.display = "flex";
      renderFilterBar();
      renderList();
      renderDetail();
      setTimeout(drawMap, 20);
    }

    function closeMap() {
      isOpen = false;
      if (modalEl) modalEl.style.display = "none";
    }

    function toggleMap() {
      if (isOpen) closeMap();
      else openMap();
    }

    function setDestination(place) {
      ensureDOM();
      activeDestination = place;
      arrivedNotified = false;
      if (gpsHudEl) gpsHudEl.style.display = "flex";
      if (typeof onToast === "function" && place) {
        onToast("GPS Route set to " + place.name);
      }
      updateGpsHud(performance.now());
    }

    function clearDestination() {
      activeDestination = null;
      if (gpsHudEl) gpsHudEl.style.display = "none";
      if (isOpen) {
        renderDetail();
        drawMap();
      }
    }

    function updateGpsHud(now) {
      if (!activeDestination || !gpsHudEl) return;
      // Target next logical waypoint (branch junction first if player is on main road heading to a branch)
      var targetX = activeDestination.x;
      var targetZ = activeDestination.z;
      var pBranchId = playerState.roadMeta && playerState.roadMeta.isBranch ? playerState.roadMeta.branchId : null;
      var dBranchId = activeDestination.branchId || null;
      if (dBranchId && dBranchId !== pBranchId && activeDestination.junctionPoint) {
        var distToJct = Math.hypot(activeDestination.junctionPoint.x - playerState.x, activeDestination.junctionPoint.z - playerState.z);
        if (distToJct > 65) {
          targetX = activeDestination.junctionPoint.x;
          targetZ = activeDestination.junctionPoint.z;
        }
      }

      var rawDistM = Math.hypot(activeDestination.x - playerState.x, activeDestination.z - playerState.z);
      if (rawDistM < 95 && !arrivedNotified) {
        arrivedNotified = true;
        if (typeof onToast === "function") {
          onToast("Arrived at " + activeDestination.name + "!");
        }
        clearDestination();
        return;
      }

      // Compute bearing relative to player heading (forward = [sin(rotY), cos(rotY)])
      var dx = targetX - playerState.x;
      var dz = targetZ - playerState.z;
      var targetYaw = Math.atan2(dx, dz);
      var relAngle = targetYaw - (playerState.rotY || 0);
      while (relAngle > Math.PI) relAngle -= Math.PI * 2;
      while (relAngle < -Math.PI) relAngle += Math.PI * 2;
      // Rotate upward arrow: positive relAngle = turn left (-deg in CSS)
      var arrowDeg = -(relAngle * 180 / Math.PI);
      if (gpsArrowEl) {
        gpsArrowEl.style.transform = "rotate(" + arrowDeg.toFixed(0) + "deg)";
      }
      if (gpsDestEl) {
        gpsDestEl.textContent = activeDestination.name;
      }
      if (gpsDistEl) {
        var km = rawDistM / 100;
        gpsDistEl.textContent = km >= 1.0 ? (km.toFixed(1) + " km") : (Math.round(rawDistM) + " m");
      }
      if (gpsRoadEl) {
        var rm = playerState.roadMeta;
        if (rm) {
          var rLabel = (ROAD_STYLES[rm.roadClass] && ROAD_STYLES[rm.roadClass].label) || "Highway";
          gpsRoadEl.textContent = rLabel + " · Limit " + (rm.speedLimit || 80) + " km/h · " + (rm.regionName || "Tamil Nadu");
        } else {
          gpsRoadEl.textContent = "Head East onto NH-44 Chennai–Kanyakumari";
        }
      }
      lastHudTick = now;
    }

    function update(playerX, playerZ, playerY, playerRotY, roadMeta, now) {
      playerState.x = playerX;
      playerState.z = playerZ;
      playerState.y = playerY || 0;
      playerState.rotY = playerRotY || 0;
      playerState.roadMeta = roadMeta || null;
      var t = now || performance.now();
      if (activeDestination && t - lastHudTick > 120) {
        updateGpsHud(t);
      }
      if (isOpen && t - lastHudTick > 350) {
        lastHudTick = t;
        drawMap();
      }
    }

    function getActiveNavState() {
      if (!activeDestination) return null;
      var rawDistM = Math.hypot(activeDestination.x - playerState.x, activeDestination.z - playerState.z);
      return {
        name: activeDestination.name,
        region: activeDestination.region,
        distKm: rawDistM / 100
      };
    }

    return {
      openMap: openMap,
      closeMap: closeMap,
      toggleMap: toggleMap,
      isOpen: function () { return isOpen; },
      setDestination: setDestination,
      clearDestination: clearDestination,
      getActiveNavState: getActiveNavState,
      update: update
    };
  }

  global.createSheruTamilNaduMapNav = createSheruTamilNaduMapNav;
})(typeof window !== "undefined" ? window : globalThis);
