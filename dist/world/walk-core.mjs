const FOOT_RADIUS = 10;
const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export function farmFromTiled(data) {
  const {width, height, tilewidth: size} = data;
  const ground = data.layers.find(layer => layer.name === 'Ground')?.data;
  const obstacles = data.layers.find(layer => layer.name === 'Obstacles')?.data;
  const points = data.layers.find(layer => layer.name === 'Markers')?.objects ?? [];
  const markers = Object.fromEntries(points.filter(point => point.point).map(({name, x, y}) => [name, {x, y}]));
  if (ground?.length !== width * height || obstacles?.length !== ground.length || !markers.Spawn) {
    throw new Error('The farm map is incomplete.');
  }
  const terrain = data.tilesets[0];
  const solid = new Set(terrain.tiles.filter(tile => tile.properties.some(property =>
    property.name === 'solid' && property.value === true)).map(tile => tile.id + terrain.firstgid));
  const map = {width, height, size, blocked: ground.map((tile, i) => solid.has(tile) || obstacles[i] !== 0),
    markers, spawn: markers.Spawn};
  if (!canStand(map, map.spawn.x, map.spawn.y)) throw new Error('The farm door is blocked.');
  return map;
}

function openTile(map, x, y) {
  return x >= 0 && x < map.width && y >= 0 && y < map.height && !map.blocked[y * map.width + x];
}

export function canStand(map, x, y) {
  const size = map.size;
  const minX = Math.floor((x - FOOT_RADIUS) / size), maxX = Math.floor((x + FOOT_RADIUS) / size);
  const minY = Math.floor((y - FOOT_RADIUS) / size), maxY = Math.floor((y + FOOT_RADIUS) / size);
  for (let col = minX; col <= maxX; col++) {
    for (let row = minY; row <= maxY; row++) {
      if (openTile(map, col, row)) continue;
      const nearestX = Math.max(col * size, Math.min(x, (col + 1) * size));
      const nearestY = Math.max(row * size, Math.min(y, (row + 1) * size));
      if (Math.hypot(x - nearestX, y - nearestY) < FOOT_RADIUS) return false;
    }
  }
  return true;
}

export function walkBy(map, from, dx, dy, slide = true) {
  let {x, y} = from;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (FOOT_RADIUS / 2)));
  const stepX = dx / steps, stepY = dy / steps;
  for (let i = 0; i < steps; i++) {
    if (canStand(map, x + stepX, y + stepY)) {
      x += stepX;
      y += stepY;
    } else if (slide) {
      if (canStand(map, x + stepX, y)) x += stepX;
      if (canStand(map, x, y + stepY)) y += stepY;
    } else {
      break;
    }
  }
  return {x, y};
}

export function routeTo(map, from, target) {
  const {size, width, height} = map;
  const x = Math.floor(target.x / size), y = Math.floor(target.y / size);
  if (!openTile(map, x, y)) return null;
  const start = Math.floor(from.y / size) * width + Math.floor(from.x / size);
  const goal = y * width + x;
  if (start === goal) return [];

  // Four-way steps keep each segment between the centers of open tiles.
  const parent = new Int32Array(width * height).fill(-1);
  parent[start] = start;
  const queue = [start];
  for (let i = 0; i < queue.length && parent[goal] < 0; i++) {
    const here = queue[i];
    for (const [dx, dy] of directions) {
      const col = here % width + dx, row = Math.floor(here / width) + dy;
      const next = row * width + col;
      if (!openTile(map, col, row) || parent[next] >= 0) continue;
      parent[next] = here;
      queue.push(next);
    }
  }
  if (parent[goal] < 0) return null;

  const route = [];
  for (let index = goal; ; index = parent[index]) {
    route.push({x: (index % width + .5) * size, y: (Math.floor(index / width) + .5) * size});
    if (index === start) break;
  }
  return route.reverse();
}


// Optional lane-following walks between the four consecutive delivery stops.
// The caller supplies the stop actually in reach; wandering elsewhere uses the
// ordinary search. Every leg still belongs to the same collision/path rules.
export function deliveryRoute(map, from, destination, startId) {
  const corners = {
    'farm:cafe': [[9,7],[9,6],[13,6],[13,7],[31,7],[31,10],[32,10],[32,11],[39,11]],
    'cafe:mill': [[39,11],[32,11],[32,10],[31,10],[31,7],[18,7],[18,13]],
    'mill:ferry': [[25,13],[25,17],[26,17]],
    'ferry:farm': [[26,17],[25,17],[25,13],[18,13],[18,7],[13,7],[13,6],[9,6],[9,7]],
  }[startId + ':' + destination.id];
  if (!corners) return routeTo(map, from, destination);
  const route = [];
  let feet = from;
  const targets = corners.map(([col, row]) => ({x: (col + .5) * map.size, y: (row + .5) * map.size}));
  for (const target of [...targets, destination]) {
    const leg = routeTo(map, feet, target);
    if (leg === null) return routeTo(map, from, destination);
    // Every leg starts in the centre of the preceding leg’s final tile.
    route.push(...(route.length ? leg.slice(1) : leg));
    feet = target;
  }
  return route;
}

export function flightPoint(map, point) {
  const x = Math.max(FOOT_RADIUS, Math.min(point.x, map.width * map.size - FOOT_RADIUS));
  const y = Math.max(FOOT_RADIUS, Math.min(point.y, map.height * map.size - FOOT_RADIUS));
  return {x, y};
}

export function landingPoint(map, point) {
  if (canStand(map, point.x, point.y)) return {x: point.x, y: point.y};
  let nearest = map.spawn;
  let best = Infinity;
  for (let row = 0; row < map.height; row++) {
    for (let col = 0; col < map.width; col++) {
      if (!openTile(map, col, row)) continue;
      const x = (col + .5) * map.size, y = (row + .5) * map.size;
      const distance = Math.hypot(x - point.x, y - point.y);
      if (distance >= best) continue;
      best = distance;
      nearest = {x, y};
    }
  }
  return nearest;
}
