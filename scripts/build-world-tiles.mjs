#!/usr/bin/env node
/**
 * Build Sheru City 1km world tiles from an attributed OSM-derived GeoJSON export.
 *
 * Usage:
 *   node scripts/build-world-tiles.mjs --input ./data/tamil-nadu.osm.geojson --output ./public/world/tiles
 *
 * Input must be a GeoJSON FeatureCollection with WGS84 [longitude, latitude]
 * coordinates. Obtain/export source data lawfully and retain OSM attribution.
 * This tool does not download or scrape the public OSM tile servers.
 */
import fs from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
function option(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const inputPath = option("--input", "");
const outputDir = option("--output", "public/world/tiles");
const tileSize = Math.max(250, Number(option("--tile-size", "1000")) || 1000);
const originLat = Number(option("--origin-lat", "13.0827"));
const originLon = Number(option("--origin-lon", "80.2707"));
if (!inputPath) {
  console.error("Missing --input GeoJSON file. See docs/SHERU_CITY_TAMIL_NADU_OPEN_WORLD_ROADMAP.md.");
  process.exit(2);
}

const EARTH_RADIUS_M = 6371008.8;
const originLatRad = originLat * Math.PI / 180;
function project(position) {
  const lon = Number(position[0]);
  const lat = Number(position[1]);
  return {
    x: (lon - originLon) * Math.PI / 180 * EARTH_RADIUS_M * Math.cos(originLatRad),
    z: -(lat - originLat) * Math.PI / 180 * EARTH_RADIUS_M
  };
}
function tileKey(tx, tz) {
  return tx + ":" + tz;
}
function tileFor(x, z) {
  return { x: Math.floor(x / tileSize), z: Math.floor(z / tileSize) };
}
function tileBounds(tx, tz) {
  return {
    minX: tx * tileSize,
    minZ: tz * tileSize,
    maxX: (tx + 1) * tileSize,
    maxZ: (tz + 1) * tileSize
  };
}

// Liang–Barsky clipping keeps road segments bounded to each output tile.
function clipSegment(a, b, bounds) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const p = [-dx, dx, -dz, dz];
  const q = [
    a.x - bounds.minX,
    bounds.maxX - a.x,
    a.z - bounds.minZ,
    bounds.maxZ - a.z
  ];
  let u0 = 0;
  let u1 = 1;
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return null;
      continue;
    }
    const t = q[i] / p[i];
    if (p[i] < 0) {
      if (t > u1) return null;
      if (t > u0) u0 = t;
    } else {
      if (t < u0) return null;
      if (t < u1) u1 = t;
    }
  }
  return [
    [a.x + u0 * dx, a.z + u0 * dz],
    [a.x + u1 * dx, a.z + u1 * dz]
  ];
}

const KEEP_TAGS = [
  "highway", "name", "name:ta", "ref", "surface", "lanes", "oneway",
  "maxspeed", "bridge", "tunnel", "junction", "lit", "sidewalk",
  "building", "amenity", "shop", "tourism", "railway", "waterway",
  "landuse", "natural", "leisure", "addr:street", "addr:housenumber",
  "addr:city", "place", "public_transport", "barrier"
];
function compactProperties(properties) {
  const out = {};
  for (const key of KEEP_TAGS) {
    const value = properties && properties[key];
    if (value !== undefined && value !== null && value !== "") out[key] = value;
  }
  return out;
}

const raw = JSON.parse(await fs.readFile(inputPath, "utf8"));
if (!raw || raw.type !== "FeatureCollection" || !Array.isArray(raw.features)) {
  throw new Error("Input must be a GeoJSON FeatureCollection.");
}
const tiles = new Map();
function getTile(tx, tz) {
  const key = tileKey(tx, tz);
  if (!tiles.has(key)) tiles.set(key, { type: "SheruWorldTile", id: key, tileX: tx, tileZ: tz, tileSizeMetres: tileSize, roads: [], places: [] });
  return tiles.get(key);
}
let roadSegments = 0;
let placeCount = 0;
let ignored = 0;

function addPoint(feature) {
  const point = project(feature.geometry.coordinates);
  const tile = tileFor(point.x, point.z);
  const target = getTile(tile.x, tile.z);
  target.places.push({
    id: String(feature.id || feature.properties?.["@id"] || "place-" + placeCount),
    x: point.x,
    z: point.z,
    tags: compactProperties(feature.properties)
  });
  placeCount++;
}

function addLine(feature, coordinates, lineIndex) {
  for (let i = 1; i < coordinates.length; i++) {
    const a = project(coordinates[i - 1]);
    const b = project(coordinates[i]);
    const minTx = Math.floor(Math.min(a.x, b.x) / tileSize);
    const maxTx = Math.floor(Math.max(a.x, b.x) / tileSize);
    const minTz = Math.floor(Math.min(a.z, b.z) / tileSize);
    const maxTz = Math.floor(Math.max(a.z, b.z) / tileSize);
    // Reject malformed source geometries that would explode the tile build.
    if ((maxTx - minTx + 1) * (maxTz - minTz + 1) > 256) {
      ignored++;
      continue;
    }
    for (let tx = minTx; tx <= maxTx; tx++) {
      for (let tz = minTz; tz <= maxTz; tz++) {
        const clipped = clipSegment(a, b, tileBounds(tx, tz));
        if (!clipped) continue;
        const target = getTile(tx, tz);
        target.roads.push({
          id: String(feature.id || feature.properties?.["@id"] || "road") + ":" + lineIndex + ":" + i,
          coordinates: clipped,
          tags: compactProperties(feature.properties)
        });
        roadSegments++;
      }
    }
  }
}

for (const feature of raw.features) {
  if (!feature || !feature.geometry || !feature.geometry.type) {
    ignored++;
    continue;
  }
  const properties = feature.properties || {};
  const geometry = feature.geometry;
  if (geometry.type === "Point") {
    addPoint(feature);
  } else if (geometry.type === "LineString" && Array.isArray(geometry.coordinates)) {
    addLine(feature, geometry.coordinates, 0);
  } else if (geometry.type === "MultiLineString" && Array.isArray(geometry.coordinates)) {
    geometry.coordinates.forEach((line, index) => addLine(feature, line, index));
  } else if (geometry.type === "Polygon" || geometry.type === "MultiPolygon") {
    // Footprint triangulation is intentionally a later pipeline phase.
    ignored++;
  } else {
    ignored++;
  }
}

await fs.mkdir(outputDir, { recursive: true });
const tileIds = Array.from(tiles.keys()).sort();
for (const id of tileIds) {
  const tile = tiles.get(id);
  tile.roads.sort((a, b) => a.id.localeCompare(b.id));
  tile.places.sort((a, b) => a.id.localeCompare(b.id));
  await fs.writeFile(path.join(outputDir, id + ".json"), JSON.stringify(tile));
}
const manifest = {
  schemaVersion: 1,
  coordinateSystem: "WGS84 projected to local equirectangular metres centred on Chennai",
  origin: { lat: originLat, lon: originLon },
  metresPerWorldUnit: 1,
  tileSizeMetres: tileSize,
  source: "User-supplied OSM-derived GeoJSON; verify source extract date and attribution before publishing.",
  license: "OpenStreetMap data is © OpenStreetMap contributors and is available under the Open Database License (ODbL).",
  tileCount: tileIds.length,
  roadSegmentFragments: roadSegments,
  placeFeatures: placeCount,
  ignoredFeatures: ignored,
  tiles: tileIds
};
await fs.writeFile(path.join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(JSON.stringify({ outputDir, ...manifest }, null, 2));
