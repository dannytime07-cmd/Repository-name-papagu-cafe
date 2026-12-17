// What the money is for.
//
// Upgrades are levels on a track. `values[n]` is the effect after buying n
// levels, so values[0] is where the shop starts and costs[i] is the price of
// moving from level i to level i+1.
//
// The menu tracks matter most: a new dish is not just another recipe, it is a
// reason for a different kind of person to walk in.

export const UPGRADES = {
  kimbap: {
    id: 'kimbap',
    label: 'Put Kimbap On The Menu',
    hint: 'Brings new faces in',
    values: [false, true],
    costs: [9000],
  },
  tables: {
    id: 'tables',
    label: 'Open Another Table',
    hint: 'More seats, fewer people turned away',
    values: [2, 3, 4],
    costs: [7000, 16000],
  },
  griddle: {
    id: 'griddle',
    label: 'Hotter Griddle',
    hint: 'Cooks faster',
    values: [1, 0.84, 0.7, 0.58],
    costs: [5000, 12000, 24000],
  },
  pass: {
    id: 'pass',
    label: 'Bigger Pass',
    hint: 'More finished plates can wait',
    values: [3, 4, 6],
    costs: [8000, 18000],
  },
  shoes: {
    id: 'shoes',
    label: 'Better Shoes',
    hint: 'You move faster',
    values: [285, 325, 370],
    costs: [6000, 15000],
  },
  takeaway: {
    id: 'takeaway',
    label: 'Open The Takeaway Window',
    hint: 'Delivery riders start showing up',
    values: [false, true],
    costs: [13000],
  },
};

export const UPGRADE_IDS = Object.keys(UPGRADES);

export function maxLevel(id) { return UPGRADES[id].values.length - 1; }
export function costAt(id, level) { return UPGRADES[id].costs[level] ?? null; }
export function valueAt(id, level) { return UPGRADES[id].values[level]; }
