// src/services/aiPredictionService.js
//
// ─── AI PREDICTION ENGINE (Frontend, Logic-Based) ──────────────────────────
// Pure JS — no backend or ML library required.
// ───────────────────────────────────────────────────────────────────────────

// ── 1. AI Risk Score ──────────────────────────────────────────────────────
// Formula: risk_score = (magnitude * 0.6) + (depth * -0.2)
// Classification:
//   score < 2  → Low Risk     🟢
//   score 2–4  → Moderate Risk 🟡
//   score > 4  → High Risk    🔴
export function computeRiskScore(magnitude, depth) {
  const score = magnitude * 0.6 + (depth ?? 10) * -0.02; // depth factor dampened so shallow is riskier
  return parseFloat(score.toFixed(2));
}

export function classifyRiskScore(score) {
  if (score > 4)  return { level: "high",   label: "High Risk",     color: "#dc2626", fillColor: "#ef4444", icon: "🔴" };
  if (score >= 2) return { level: "medium", label: "Moderate Risk", color: "#d97706", fillColor: "#f59e0b", icon: "🟡" };
  return               { level: "low",    label: "Low Risk",       color: "#059669", fillColor: "#10b981", icon: "🟢" };
}

// Enrich a quake object with AI risk fields
export function enrichWithAI(quake) {
  const riskScore = computeRiskScore(quake.magnitude, quake.depth);
  const riskClass = classifyRiskScore(riskScore);
  return { ...quake, riskScore, riskClass };
}

// ── 2. Hotspot Detection (Simple Grid-Based Clustering) ───────────────────
// Divides the world into a lat/lng grid (cellSize degrees).
// Any cell with >= minPoints earthquakes is considered a hotspot cluster.
// Returns an array of cluster objects with centroid and count.

const CELL_SIZE_DEG = 5;   // degrees — roughly 500 km cells at equator
const MIN_CLUSTER_POINTS = 4; // min quakes to be a "hotspot"

export function detectHotspots(earthquakes, cellSize = CELL_SIZE_DEG, minPoints = MIN_CLUSTER_POINTS) {
  if (!earthquakes?.length) return [];

  const grid = {};

  earthquakes.forEach((quake) => {
    if (quake.latitude == null || quake.longitude == null) return;
    const cellLat = Math.floor(quake.latitude / cellSize) * cellSize;
    const cellLng = Math.floor(quake.longitude / cellSize) * cellSize;
    const key = `${cellLat}_${cellLng}`;
    if (!grid[key]) grid[key] = { cellLat, cellLng, quakes: [] };
    grid[key].quakes.push(quake);
  });

  const hotspots = [];

  Object.values(grid).forEach(({ cellLat, cellLng, quakes }) => {
    if (quakes.length < minPoints) return;

    // Centroid = average lat/lng of all quakes in the cell
    const lat = quakes.reduce((s, q) => s + q.latitude, 0) / quakes.length;
    const lng = quakes.reduce((s, q) => s + q.longitude, 0) / quakes.length;

    // Intensity = avg magnitude in the cluster
    const avgMag = quakes.reduce((s, q) => s + (q.magnitude || 0), 0) / quakes.length;
    const maxMag = Math.max(...quakes.map((q) => q.magnitude || 0));
    const riskScore = computeRiskScore(avgMag, quakes.reduce((s, q) => s + (q.depth || 10), 0) / quakes.length);
    const riskClass = classifyRiskScore(riskScore);

    hotspots.push({
      id: `cluster_${cellLat}_${cellLng}`,
      lat,
      lng,
      count: quakes.length,
      avgMag: parseFloat(avgMag.toFixed(2)),
      maxMag: parseFloat(maxMag.toFixed(2)),
      riskScore,
      riskClass,
      // Visual radius scaled by count: more quakes → bigger ring
      radiusMeters: Math.min(800000, quakes.length * 55000 + cellSize * 8000),
    });
  });

  // Sort by risk score descending
  return hotspots.sort((a, b) => b.riskScore - a.riskScore);
}

// ── 3. Digital Twin Impact Zone ──────────────────────────────────────────
// Per-quake impact zone radius in meters based on magnitude.
const IMPACT_RADIUS_CONSTANT = 20000; // 20 km per magnitude unit

export function getImpactRadius(magnitude) {
  return Math.max(10000, magnitude * IMPACT_RADIUS_CONSTANT);
}
