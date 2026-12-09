# Sheru City — Tamil Nadu Open-World Rebuild

## Locked product decisions

- Keep the existing City Avenue as the Chennai starting region.
- Use real-world WGS84 geography and a real-distance scale (1 Three.js world unit = 1 metre).
- Build both open-world activities/racing and dedicated race circuits.
- Keep all work on `feat/sheru-premium-vehicle-fleet-ui`.
- Preserve the existing Three.js city, player/avatar, vehicles, homes, jobs, friends/chat, multiplayer WebSocket and Racing League while migrating incrementally.

## What exists today (verified in the branch)

- Main 3D page: `public/assets/aistudio/Sheru_Bhai_Village_3D_6753_Followers_bc7c5266.html`.
- The existing terrain is a single procedural 4,200m × 4,200m plane.
- The current city road grid is generated from `CITY_BOUND = 1320`; NH-44 is represented by a fixed local corridor at `NH44_Z = -324`. This is a themed/procedural corridor, not a geographically accurate Chennai–Kanyakumari route.
- Vehicle and avatar systems are separate scripts under `public/assets/js/`.
- Racing League V1 is `public/assets/js/sheru-racing-league.js`; it already has circuit, downtown and NH-44-themed track definitions and uses the existing `/ws/world` WebSocket.
- Server racing endpoints and race-room messages already exist in `server.ts`. The current racing client fills up to four total racer slots (AI plus humans); larger lobbies require a deliberate server/client protocol upgrade.
- Existing world/social/economy features must not be deleted as part of the geography work.

## New foundation added in Phase 0

`public/assets/js/sheru-tamil-nadu-world.js` provides:
- WGS84-to-local-world projection centred on Chennai.
- One-metre world units.
- A 1km tile grid and nearby-tile selection helper for future streaming.
- A named Chennai–Kanyakumari route spine with approximate town-centre coordinates, region labels and POI seeds.
- Haversine distance helpers and nearest-route-stop lookup.

The route stop coordinates are planning anchors only. They are not road polylines and must not be used as drivable lane geometry. The route's summed straight-line stop-to-stop distance is not a road-distance claim. The browser module also exposes cached asynchronous tile loading with a safe missing-tile fallback.

An offline GeoJSON tile builder is available at `scripts/build-world-tiles.mjs`. Run `npm run world:build -- --input ./data/tamil-nadu.osm.geojson --output ./public/world/tiles`. It projects WGS84 coordinates into the same Chennai-centred metre space, clips road line segments to 1km tiles, writes point features to place layers and emits a tile manifest. It deliberately does not fetch public OSM tile servers or silently invent road geometry.

## Target architecture

### World data pipeline
1. Import OSM road centre-lines, road classes, junctions, bridges, tunnels, service roads and POIs. Preserve OSM attribution and comply with ODbL; do not scrape the public tile server for bulk data.
2. Import a licensed elevation DEM (for example Copernicus DEM or SRTM with source-specific terms) and derive terrain meshes, slope and drainage.
3. Build a reproducible GIS preprocessing job that clips source data into 1km world tiles, simplifies geometry by LOD and emits compact JSON/quantized meshes.
4. Keep static map data versioned and cacheable; use a tile manifest and checksum/version metadata.
5. Add region-specific building/land-use layers from licensed/attributed data, then replace generic placeholders with authored Tamil Nadu assets.

### Runtime streaming
- Keep the existing Chennai scene as the bootstrap/start area during migration.
- Add a tile manager that loads the player tile plus a small neighbour ring, prioritizes the forward direction, and evicts distant tiles.
- Keep multiplayer player positions in geographic/world coordinates and ensure all clients use the same tile origin/version.
- Never load the full Chennai–Kanyakumari corridor into one mobile scene.
- Keep the existing scene and features as fallback if a region tile fails to load.

### Region sequence
1. Chennai metro and existing City Avenue integration.
2. Tambaram–Chengalpattu–Tindivanam–Villupuram suburban/highway belt.
3. Ulundurpet–Perambalur–Tiruchirappalli towns and rural connectors.
4. Dindigul–Madurai southern urban region.
5. Virudhunagar–Sattur–Kovilpatti–Tirunelveli highway towns.
6. Nanguneri–Nagercoil–Suchindram–Kanyakumari coastal finish.
7. Secondary coastal exploration corridor as a separate expansion, not a fabricated connection.

## Racing plan

- Preserve the existing circuit, downtown and race-room flows.
- Add route-based point-to-point events only after the real road graph and streamed tiles are available.
- Keep open-world traffic and free-roam physics separate from race sessions; create event instances/traffic restrictions rather than globally disabling traffic.
- Phase the multiplayer cap upgrade (currently the client creates four total racer slots) with server room validation, authoritative race state, reconnect handling and load tests.
- Add bike classes, rally routes, time trials, ghost records, championships, spectator flow and season rewards only after core race sync is stable.

## Phased delivery and acceptance gates

### Phase 0 — foundation (implemented)
- Add the route/geography manifest and projection/tile helpers.
- Load the new module additively without changing the existing map or gameplay.
- Add cached asynchronous tile loading with a safe fallback.
- Document source/licensing and migration constraints.

### Phase 1 — Chennai data pipeline (builder implemented; source extract and validation remain)
- Add an offline OSM GeoJSON-to-1km-tile builder and `npm run world:build` command.
- Obtain a properly attributed Chennai OSM extract and produce the first real road/POI tiles.
- Validate tile alignment, road topology and POIs against the existing Chennai spawn.
- Keep the procedural Chennai city as fallback; do not replace it until parity tests pass.

### Phase 2 — real Chennai region
- Replace selected road corridors with accurate imported road geometry.
- Add road surfaces, lane widths, junctions, signals, sidewalks and traffic spawners.
- Add authored building blocks and Chennai landmarks with licensed assets.

### Phase 3 — streaming and southern corridor
- Add asynchronous tile loading, LOD, cancellation, cache, memory budget and safe fallback.
- Expand route tiles south in order, with rural transitions and town centres.

### Phase 4 — vehicle realism
- Use distinct licensed vehicle models with correct dimensions, glass materials, lights, mirrors, plates, interiors and wheel rigs.
- Implement seat anchors per vehicle and validate car/bike/cycle/bus rider poses.
- Add collision bounds and consistent suspension/steering physics.

### Phase 5 — multiplayer and activities
- Synchronize world tile versions and geographic positions.
- Add social meetups, jobs, service stations, events and region discoveries.
- Validate mobile network reconnect and player streaming.

### Phase 6 — racing expansion
- Expand both circuit and open-world event catalogs.
- Upgrade room size and server-authoritative race state only after multiplayer tests.
- Add leaderboards, seasons and reward abuse protections.

### Phase 7 — optimization and release
- Android low/mid/high device profiles, FPS and memory budgets.
- Tile-load failure tests, long-drive soak tests, race reconnect tests and regression checks for homes, chat, jobs and existing free roam.

## Required acceptance criteria

- Chennai bootstrap still loads when the tile service is unavailable.
- World coordinates are deterministic and identical across clients.
- A 1km tile can load/unload without resetting player, vehicle, home or multiplayer state.
- No full-corridor mesh is loaded at once.
- Real road geometry is sourced and attributed; route anchor points are never presented as drivable roads.
- Existing city driving, houses, friends/chat, jobs, rewards and race results pass regression tests.
- A race can start and finish without corrupting the player's pre-race world position.
- Performance is measured on real Android browsers before increasing draw distance or NPC density.
