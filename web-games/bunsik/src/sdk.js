// Thin wrapper around the portal SDK.
//
// The game has to run identically with no SDK at all: locally, on itch, or in
// a portal that has not finished loading its script. Every call here degrades
// to doing nothing rather than throwing.

export function sdk() {
  if (typeof window === 'undefined') return null;
  const cg = window.CrazyGames;
  return cg && cg.SDK ? cg.SDK : null;
}

// The portal's own key/value store for player progress.
export function dataModule() {
  const s = sdk();
  if (!s || !s.data) return null;
  const d = s.data;
  if (typeof d.getItem !== 'function' || typeof d.setItem !== 'function') return null;
  return d;
}

// Told the portal that play has started or paused. No-ops without an SDK.
export function gameplayStart() {
  try { sdk()?.game?.gameplayStart?.(); } catch { /* portal not ready */ }
}

export function gameplayStop() {
  try { sdk()?.game?.gameplayStop?.(); } catch { /* portal not ready */ }
}
