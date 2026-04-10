// src/utils/formatDate.js
/**
 * Format an ISO / MongoDB date string into a readable form.
 * e.g. "Apr 9, 2026 · 12:35 PM"
 */
export function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleString("en-US", {
    year:   "numeric",
    month:  "short",
    day:    "numeric",
    hour:   "numeric",
    minute: "2-digit",
    hour12: true,
  }).replace(",", " ·");
}

/**
 * Relative time label like "3 minutes ago"
 */
export function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const secs  = Math.round(diff / 1000);
  const mins  = Math.round(secs  / 60);
  const hours = Math.round(mins  / 60);
  const days  = Math.round(hours / 24);

  if (secs  < 60)  return `${secs}s ago`;
  if (mins  < 60)  return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  return `${days}d ago`;
}

/**
 * Truncate text to a maximum length.
 */
export function truncate(str, n = 120) {
  if (!str) return "";
  return str.length <= n ? str : `${str.slice(0, n)}…`;
}
