// src/algorithms/astar.js
import { haversineDistance } from "../services/mapService";
import { CHENNAI_ROADS } from "../services/mapService";

/**
 * A simple Min-Heap Priority Queue implementation for A*.
 * Stores elements as { element, priority }.
 */
class PriorityQueue {
  constructor() {
    this.values = [];
  }

  enqueue(val, priority) {
    this.values.push({ val, priority });
    this.sort();
  }

  dequeue() {
    return this.values.shift();
  }

  isEmpty() {
    return this.values.length === 0;
  }

  // Simple sort for queue; since graph size isn't massive, standard sort is okay,
  // but for strict priority queue, we'd use a heap. We'll use a fast array sort.
  sort() {
    this.values.sort((a, b) => a.priority - b.priority);
  }
}

/**
 * Helper to generate a unique key for grid coordinates.
 */
function toKey(lat, lng) {
  return `${lat.toFixed(5)},${lng.toFixed(5)}`;
}

/**
 * ROAD PROXIMITY CALCULATORS
 */
function pointToSegmentDistance(px, py, [x1, y1], [x2, y2]) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return { dist: Math.sqrt((px - x1) ** 2 + (py - y1) ** 2), proj: [x1, y1] };
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * (x2 - x1);
  const projY = y1 + t * (y2 - y1);
  return { dist: Math.sqrt((px - projX) ** 2 + (py - projY) ** 2), proj: [projX, projY] };
}

function distanceToRoadNetwork(lat, lng) {
  let minDist = Infinity;
  let closestPoint = null;
  for (const road of CHENNAI_ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
       const { dist, proj } = pointToSegmentDistance(lat, lng, road[i], road[i + 1]);
       if (dist < minDist) {
         minDist = dist;
         closestPoint = proj;
       }
    }
  }
  // Convert spherical degree dist roughly to km
  return { distKm: minDist * 111.0, closestPoint };
}


/**
 * PATH SIMPLIFICATION (Step 2)
 * Removes collinear points to reduce zig-zag redundancy before smoothing.
 */
function simplifyPath(path) {
  if (path.length <= 2) return path;
  const simplified = [path[0]];
  
  for (let i = 1; i < path.length - 1; i++) {
    const prev = simplified[simplified.length - 1];
    const curr = path[i];
    const next = path[i + 1];
    
    // Cross product area calculation for collinearity detection
    const crossProduct = (curr[0] - prev[0]) * (next[1] - prev[1]) - (curr[1] - prev[1]) * (next[0] - prev[0]);
    
    // If the points form a triangle (crossProduct != 0), it's a corner. We keep it.
    if (Math.abs(crossProduct) > 1e-8) {
      simplified.push(curr);
    }
  }
  
  simplified.push(path[path.length - 1]);
  return simplified;
}

/**
 * CURVE SMOOTHING (Step 3)
 * Applies Chaikin's Algorithm recursively to turn boxy paths into flowing organic curves.
 */
function smoothPath(path, iterations = 1) {
  // STRICT Constraint: Do not exceed 1 iteration to prevent excessive distortion
  const clampedIterations = Math.min(iterations, 1);
  if (path.length <= 2 || clampedIterations <= 0) return path;

  let currentPath = path;
  
  for (let it = 0; it < clampedIterations; it++) {
    const smoothed = [];
    smoothed.push(currentPath[0]); // Preserve start

    for (let i = 0; i < currentPath.length - 1; i++) {
      const p0 = currentPath[i];
      const p1 = currentPath[i + 1];

      // Interpolate 25% and 75% marks along the straight edge
      const q = [
        p0[0] * 0.75 + p1[0] * 0.25,
        p0[1] * 0.75 + p1[1] * 0.25
      ];
      const r = [
        p0[0] * 0.25 + p1[0] * 0.75,
        p0[1] * 0.25 + p1[1] * 0.75
      ];

      smoothed.push(q);
      smoothed.push(r);
    }
    
    smoothed.push(currentPath[currentPath.length - 1]); // Preserve end
    currentPath = smoothed;
  }
  
  return currentPath;
}

/**
 * SOFT ROAD SNAPPING (Step 3.5)
 * Pulls path nodes towards the nearest road if they are within exactly 80m.
 */
function snapToRoad(path) {
  if (path.length <= 2) return path;
  const snapped = [];
  snapped.push(path[0]); // keep start pinned
  for (let i = 1; i < path.length - 1; i++) {
    const pt = path[i];
    const { distKm, closestPoint } = distanceToRoadNetwork(pt[0], pt[1]);
    
    // Strict Threshold: Max 80m distance (0.08 km)
    if (distKm <= 0.08 && closestPoint) {
        // Soft snapping: factor 0.6 prevents rigid 90 degree distortions
        const factor = 0.6;
        const newLat = pt[0] + (closestPoint[0] - pt[0]) * factor;
        const newLng = pt[1] + (closestPoint[1] - pt[1]) * factor;
        snapped.push([newLat, newLng]);
    } else {
        snapped.push(pt);
    }
  }
  snapped.push(path[path.length - 1]); // keep end pinned
  return snapped;
}

/**
 * ENDPOINT ENFORCEMENT (Step 4)
 * Explicitly locks the start and end coordinates back to theoretical truth.
 */
function fixEndpoints(path, start, end) {
  if (path.length > 0) {
    path[0] = [start.lat, start.lng];
    path[path.length - 1] = [end.lat, end.lng];
  }
  return path;
}

/**
 * Custom A* Algorithm to find a path between start and end coordinates
 * using a dynamically generated grid graph.
 *
 * @param {Object} start - { lat, lng }
 * @param {Object} end - { lat, lng }
 * @param {Object} options - Configuration options
 * @returns {Promise<Array<[number, number]>>} - Array of [lat, lng] coordinates
 */
export async function findPath(start, end, options = {}) {
  const GRID_SIZE = options.gridSize || 0.001; // Approx 111 meters step
  const ASYNC_DELAY = options.delayMs || 0;    // Configurable delay to show loading UI
  const YIELD_INTERVAL = 50;                  // Yield to main thread every N iterations

  // Ensure start and end align to the grid mathematically to guarantee intersection
  // We snap the start and end by rounding to nearest grid unit.
  const startLatRaw = Math.round(start.lat / GRID_SIZE) * GRID_SIZE;
  const startLngRaw = Math.round(start.lng / GRID_SIZE) * GRID_SIZE;
  
  const endLatRaw = Math.round(end.lat / GRID_SIZE) * GRID_SIZE;
  const endLngRaw = Math.round(end.lng / GRID_SIZE) * GRID_SIZE;

  const openSet = new PriorityQueue();
  const cameFrom = new Map();
  
  const startKey = toKey(startLatRaw, startLngRaw);
  const endKey = toKey(endLatRaw, endLngRaw);

  const gScore = new Map();
  gScore.set(startKey, 0);

  const fScore = new Map();
  // Heuristic: Haversine distance
  fScore.set(startKey, haversineDistance(startLatRaw, startLngRaw, endLatRaw, endLngRaw));

  openSet.enqueue({ lat: startLatRaw, lng: startLngRaw }, fScore.get(startKey));

  // Up, Down, Left, Right movement + Diagonals (8-Way Movement)
  // Diagonal weight is severely penalized (2.2) to prevent taking shortest-path diagonal shortcuts, forcing road-like layout.
  const directions = [
    { dLat: GRID_SIZE,  dLng: 0,          weight: 1.0 },   // Up
    { dLat: -GRID_SIZE, dLng: 0,          weight: 1.0 },   // Down
    { dLat: 0,          dLng: GRID_SIZE,  weight: 1.0 },   // Right
    { dLat: 0,          dLng: -GRID_SIZE, weight: 1.0 },   // Left
    { dLat: GRID_SIZE,  dLng: GRID_SIZE,  weight: 2.2 },   // Up-Right
    { dLat: GRID_SIZE,  dLng: -GRID_SIZE, weight: 2.2 },   // Up-Left
    { dLat: -GRID_SIZE, dLng: GRID_SIZE,  weight: 2.2 },   // Down-Right
    { dLat: -GRID_SIZE, dLng: -GRID_SIZE, weight: 2.2 },   // Down-Left
  ];

  let iterations = 0;

  // Provide initial simulated delay for UI feedback
  if (ASYNC_DELAY > 0) {
    await new Promise(resolve => setTimeout(resolve, ASYNC_DELAY));
  }

  while (!openSet.isEmpty()) {
    const current = openSet.dequeue().val;
    const currentKey = toKey(current.lat, current.lng);

    // Yield to keep UI responsive
    if (++iterations % YIELD_INTERVAL === 0) {
      await new Promise(resolve => setTimeout(resolve, 0));
    }

    // Check if we reached the goal (or are close enough within epsilon)
    // Because of float precision, distance check is safer.
    const distToGoal = haversineDistance(current.lat, current.lng, endLatRaw, endLngRaw);
    if (distToGoal < (GRID_SIZE * 0.5)) {
      // Reconstruct path
      const path = [];
      let curr = currentKey;
      let lastNodeLat = current.lat;
      let lastNodeLng = current.lng;

      while (cameFrom.has(curr)) {
        // Find the original coordinates from the map (or parse from key)
        const parts = curr.split(',');
        path.push([parseFloat(parts[0]), parseFloat(parts[1])]);
        curr = cameFrom.get(curr);
      }
      path.push([startLatRaw, startLngRaw]); // Add start
      
      const finalPath = path.reverse();
      
      // Mandatory Pipeline Operations
      const simplifiedPath = simplifyPath(finalPath);
      const smoothedPath = smoothPath(simplifiedPath, 1);
      const snappedPath  = snapToRoad(smoothedPath);
      
      return fixEndpoints(snappedPath, start, end);
    }

    // Explore neighbors
    for (const dir of directions) {
      const neighborLat = current.lat + dir.dLat;
      const neighborLng = current.lng + dir.dLng;
      const neighborKey = toKey(neighborLat, neighborLng);

      // We use base heuristic step modified by the explicit direction weight constraint
      const stepCost = haversineDistance(current.lat, current.lng, neighborLat, neighborLng);
      
      // Proximity Road Bias calculations: Max 80m threshold
      const { distKm } = distanceToRoadNetwork(neighborLat, neighborLng);
      const roadBias = distKm <= 0.08 ? 0.8 : 1.2;

      // Strictly apply the mandatory visual directional weights AND the road network bias modifier
      const weightedStepCost = stepCost * dir.weight * roadBias;
      const tentativeGScore = gScore.get(currentKey) + weightedStepCost;

      const neighborGScore = gScore.has(neighborKey) ? gScore.get(neighborKey) : Infinity;

      if (tentativeGScore < neighborGScore) {
        cameFrom.set(neighborKey, currentKey);
        gScore.set(neighborKey, tentativeGScore);
        
        const hScore = haversineDistance(neighborLat, neighborLng, endLatRaw, endLngRaw);
        const f = tentativeGScore + hScore;
        
        fScore.set(neighborKey, f);
        openSet.enqueue({ lat: neighborLat, lng: neighborLng }, f);
      }
    }
    
    // Safety break to prevent infinite loops (e.g. if graph is unbounded and goal is unreachable)
    if (iterations > 10000) {
        throw new Error("A* reached iteration limit without finding a path.");
    }
  }

  // No path found
  return [];
}
