(function (global) {
  "use strict";

  // Sheru City real-scale Tamil Nadu world foundation.
  // Coordinates are WGS84. Three.js convention: +X east, -Z north.
  // One world unit represents one metre. This module is data/math only;
  // it deliberately does not replace or mutate the existing Chennai scene.

  var EARTH_RADIUS_M = 6371008.8;
  var METRES_PER_DEGREE_LAT = 111132;
  var TILE_SIZE_M = 1000;
  var ORIGIN = { lat: 13.0827, lon: 80.2707, name: "Chennai" };

  // Approximate town-centre coordinates for route planning and streaming.
  // Road geometry must be sourced from OSM/authoritative GIS before being
  // treated as drivable lanes; these points are not a substitute for roads.
  var MAIN_ROUTE = [
    { id: "chennai", name: "Chennai", lat: 13.0827, lon: 80.2707, region: "Chennai Metro", highway: "NH32", type: "metro", poi: ["Marina Beach", "Fort St George", "Central Railway Station"] },
    { id: "tambaram", name: "Tambaram", lat: 12.9249, lon: 80.1000, region: "Chengalpattu Belt", highway: "NH32", type: "suburb", poi: ["Tambaram Railway Station"] },
    { id: "chengalpattu", name: "Chengalpattu", lat: 12.6819, lon: 79.9888, region: "Chengalpattu Belt", highway: "NH32", type: "town", poi: ["Kolavai Lake"] },
    { id: "melmaruvathur", name: "Melmaruvathur", lat: 12.4260, lon: 79.8300, region: "Northern Villages", highway: "NH32", type: "village-town", poi: ["Temple precinct"] },
    { id: "tindivanam", name: "Tindivanam", lat: 12.2340, lon: 79.6550, region: "Northern Villages", highway: "NH32", type: "town", poi: ["Market streets"] },
    { id: "vikravandi", name: "Vikravandi", lat: 12.0360, lon: 79.5450, region: "Villupuram Belt", highway: "NH32", type: "village-town", poi: ["Highway service area"] },
    { id: "villupuram", name: "Villupuram", lat: 11.9401, lon: 79.4861, region: "Villupuram Belt", highway: "NH38", type: "city", poi: ["Villupuram Junction"] },
    { id: "ulundurpet", name: "Ulundurpet", lat: 11.6970, lon: 79.3270, region: "Central Villages", highway: "NH38", type: "town", poi: ["Roadside markets"] },
    { id: "perambalur", name: "Perambalur", lat: 11.2342, lon: 78.8807, region: "Central Villages", highway: "NH38", type: "town", poi: ["Agricultural outskirts"] },
    { id: "tiruchirappalli", name: "Tiruchirappalli", lat: 10.7905, lon: 78.7047, region: "Cauvery Delta Gateway", highway: "NH38", type: "city", poi: ["Rockfort", "Srirangam", "Kallanai"] },
    { id: "dindigul", name: "Dindigul", lat: 10.3673, lon: 77.9803, region: "Southern Plains", highway: "NH44", type: "city", poi: ["Dindigul Fort"] },
    { id: "madurai", name: "Madurai", lat: 9.9252, lon: 78.1198, region: "Southern Plains", highway: "NH44", type: "city", poi: ["Meenakshi Amman Temple", "Thirumalai Nayakkar Mahal"] },
    { id: "virudhunagar", name: "Virudhunagar", lat: 9.5680, lon: 77.9624, region: "Southern Plains", highway: "NH44", type: "town", poi: ["Town market"] },
    { id: "sattur", name: "Sattur", lat: 9.3550, lon: 77.9240, region: "Southern Plains", highway: "NH44", type: "town", poi: ["Fireworks and match industries"] },
    { id: "kovilpatti", name: "Kovilpatti", lat: 9.1717, lon: 77.8699, region: "Thoothukudi Belt", highway: "NH44", type: "town", poi: ["Kadalaimittai shops"] },
    { id: "tirunelveli", name: "Tirunelveli", lat: 8.7139, lon: 77.7567, region: "Tirunelveli Belt", highway: "NH44", type: "city", poi: ["Nellaiappar Temple", "Tamiraparani River"] },
    { id: "nanguneri", name: "Nanguneri", lat: 8.4933, lon: 77.6580, region: "Tirunelveli Belt", highway: "NH44", type: "town", poi: ["Vanamamalai Temple"] },
    { id: "nagercoil", name: "Nagercoil", lat: 8.1833, lon: 77.4119, region: "Kanyakumari District", highway: "NH44", type: "city", poi: ["Nagaraja Temple", "Vadasery Market"] },
    { id: "suchindram", name: "Suchindram", lat: 8.1540, lon: 77.4670, region: "Kanyakumari District", highway: "NH44", type: "town", poi: ["Thanumalayan Temple"] },
    { id: "kanyakumari", name: "Kanyakumari", lat: 8.0883, lon: 77.5385, region: "Kanyakumari District", highway: "NH44", type: "coastal", poi: ["Vivekananda Rock Memorial", "Thiruvalluvar Statue", "Sunrise Point"] }
  ];

  // Iconic Tamil Nadu Hill Stations & Famous Cultural / Natural Destinations
  var FAMOUS_DESTINATIONS = [
    { id: "ooty", name: "Ooty (Udhagamandalam)", lat: 11.4102, lon: 76.6950, elevationM: 2240, region: "Nilgiris", type: "hill_station", poi: ["Nilgiri Mountain Railway Toy Train", "Ooty Boat Lake", "Government Botanical Garden", "Doddabetta Peak"] },
    { id: "kodaikanal", name: "Kodaikanal", lat: 10.2381, lon: 77.4892, elevationM: 2133, region: "Palani Hills", type: "hill_station", poi: ["Pillar Rocks", "Kodaikanal Star Lake", "Coaker's Walk", "Silver Cascade Falls"] },
    { id: "yercaud", name: "Yercaud", lat: 11.7748, lon: 78.2097, elevationM: 1515, region: "Shevaroy Hills", type: "hill_station", poi: ["Emerald Lake", "Pagoda Point", "Coffee Estates", "20 Hairpin Bends"] },
    { id: "valparai", name: "Valparai", lat: 10.3270, lon: 76.9554, elevationM: 1193, region: "Anamalai Hills", type: "hill_station", poi: ["40 Hairpin Bends", "Aliyar Dam", "Anamalai Tea Estates", "Sholayar Dam"] },
    { id: "hogenakkal", name: "Hogenakkal Falls", lat: 12.1182, lon: 77.7770, elevationM: 245, region: "Dharmapuri", type: "waterfall", poi: ["Cauvery Carbonatite Gorge", "Horseshoe Waterfalls", "Woven Coracle Boats", "Hanging Bridge"] },
    { id: "mahabalipuram", name: "Mahabalipuram", lat: 12.6269, lon: 80.1927, elevationM: 12, region: "ECR Coast", type: "heritage", poi: ["Shore Temple", "Krishna's Butter Ball", "Pancha Rathas"] },
    { id: "thanjavur", name: "Thanjavur", lat: 10.7870, lon: 79.1378, elevationM: 59, region: "Cauvery Delta", type: "heritage", poi: ["Brihadeeswarar Big Temple", "Thanjavur Palace"] },
    { id: "madurai", name: "Madurai", lat: 9.9195, lon: 78.1193, elevationM: 134, region: "Vaigai Plains", type: "heritage", poi: ["Meenakshi Amman Temple", "Golden Lotus Tank", "Thirumalai Nayakkar Mahal"] },
    { id: "rameswaram", name: "Rameswaram & Dhanushkodi", lat: 9.2876, lon: 79.3129, elevationM: 10, region: "Pamban Island", type: "coastal", poi: ["Ramanathaswamy Temple", "Pamban Sea Bridge", "Dhanushkodi Sandbar Pier"] },
    { id: "courtallam", name: "Courtallam Falls", lat: 8.9341, lon: 77.2778, elevationM: 167, region: "Western Ghats", type: "waterfall", poi: ["Main Falls", "Five Falls", "Podhigai Hills"] },
    { id: "kanyakumari", name: "Kanyakumari", lat: 8.0883, lon: 77.5385, elevationM: 15, region: "Cape Comorin", type: "coastal", poi: ["Vivekananda Rock Memorial", "133-ft Thiruvalluvar Statue", "Triveni Sangam"] }
  ];

  function toWorld(lat, lon) {
    var lat0 = ORIGIN.lat * Math.PI / 180;
    var x = (lon - ORIGIN.lon) * Math.PI / 180 * EARTH_RADIUS_M * Math.cos(lat0);
    var z = -(lat - ORIGIN.lat) * Math.PI / 180 * EARTH_RADIUS_M;
    return { x: x, z: z };
  }

  function haversine(a, b) {
    var p1 = a.lat * Math.PI / 180;
    var p2 = b.lat * Math.PI / 180;
    var dp = (b.lat - a.lat) * Math.PI / 180;
    var dl = (b.lon - a.lon) * Math.PI / 180;
    var h = Math.sin(dp / 2) * Math.sin(dp / 2) +
      Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
  }

  var routeStops = MAIN_ROUTE.map(function (stop, index) {
    var world = toWorld(stop.lat, stop.lon);
    var previous = index ? MAIN_ROUTE[index - 1] : null;
    return Object.assign({}, stop, world, {
      sequence: index + 1,
      fromPreviousMetres: previous ? Math.round(haversine(previous, stop)) : 0
    });
  });

  var famousDestinations = FAMOUS_DESTINATIONS.map(function (dest) {
    return Object.assign({}, dest, toWorld(dest.lat, dest.lon));
  });

  function getTileId(x, z, tileSize) {
    var size = Number(tileSize) > 0 ? Number(tileSize) : TILE_SIZE_M;
    return Math.floor(x / size) + ":" + Math.floor(z / size);
  }

  function getTileBounds(tileX, tileZ, tileSize) {
    var size = Number(tileSize) > 0 ? Number(tileSize) : TILE_SIZE_M;
    var minX = tileX * size;
    var minZ = tileZ * size;
    return { minX: minX, minZ: minZ, maxX: minX + size, maxZ: minZ + size, size: size };
  }

  function getNearbyTiles(x, z, radius, tileSize) {
    var size = Number(tileSize) > 0 ? Number(tileSize) : TILE_SIZE_M;
    var r = Math.max(0, Math.min(5, Number(radius) || 1));
    var cx = Math.floor(x / size);
    var cz = Math.floor(z / size);
    var tiles = [];
    for (var dz = -r; dz <= r; dz++) {
      for (var dx = -r; dx <= r; dx++) {
        tiles.push({
          id: (cx + dx) + ":" + (cz + dz),
          x: cx + dx,
          z: cz + dz,
          bounds: getTileBounds(cx + dx, cz + dz, size),
          distanceFromPlayerTiles: Math.max(Math.abs(dx), Math.abs(dz))
        });
      }
    }
    tiles.sort(function (a, b) {
      return a.distanceFromPlayerTiles - b.distanceFromPlayerTiles;
    });
    return tiles;
  }

  var tileCache = new Map();

  function loadTile(tileId, options) {
    var opts = options || {};
    var baseUrl = opts.baseUrl || "/world/tiles/";
    var fetcher = opts.fetch || global.fetch;
    if (typeof fetcher !== "function") return Promise.resolve(null);
    if (tileCache.has(tileId)) return tileCache.get(tileId);
    var request = fetcher(baseUrl + encodeURIComponent(tileId) + ".json", {
      cache: "force-cache",
      credentials: "same-origin"
    }).then(function (response) {
      if (!response || !response.ok) return null;
      return response.json();
    }).catch(function () {
      return null;
    });
    tileCache.set(tileId, request);
    return request;
  }

  function clearTileCache() {
    tileCache.clear();
  }

  function findNearestStop(lat, lon) {
    var point = { lat: lat, lon: lon };
    var best = null;
    for (var i = 0; i < routeStops.length; i++) {
      var distance = haversine(point, routeStops[i]);
      if (!best || distance < best.distanceMetres) {
        best = { stop: routeStops[i], distanceMetres: Math.round(distance) };
      }
    }
    return best;
  }

  function getRouteSummary() {
    var total = 0;
    for (var i = 1; i < routeStops.length; i++) total += routeStops[i].fromPreviousMetres;
    return {
      id: "chennai-kanyakumari-nh32-nh38-nh44",
      name: "Chennai to Kanyakumari",
      origin: routeStops[0],
      destination: routeStops[routeStops.length - 1],
      stopCount: routeStops.length,
      straightSegmentEstimateMetres: total,
      stops: routeStops.slice()
    };
  }

  var api = {
    version: "1.0.0",
    coordinateSystem: "WGS84",
    origin: ORIGIN,
    metresPerWorldUnit: 1,
    tileSizeMetres: TILE_SIZE_M,
    mainRoute: routeStops,
    famousDestinations: famousDestinations,
    toWorld: toWorld,
    haversineMetres: haversine,
    getTileId: getTileId,
    getTileBounds: getTileBounds,
    getNearbyTiles: getNearbyTiles,
    loadTile: loadTile,
    clearTileCache: clearTileCache,
    findNearestStop: findNearestStop,
    getRouteSummary: getRouteSummary,
    attribution: "Geographic place coordinates are approximate planning anchors. Road and map geometry must be attributed to OpenStreetMap contributors when used."
  };

  global.SheruTamilNaduWorld = api;
})(window);
