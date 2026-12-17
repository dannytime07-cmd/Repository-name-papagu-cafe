// Ingredient bins and cooking stations.
// The player carries one thing at a time; everything triggers on proximity, so
// the game needs no interact button on either touch or keyboard.
//
// A station is a kind of cooking, not one recipe. The griddle takes anything
// fried on a flat top, the pot anything boiled, the fridge anything poured.
// So a station holds a queue of whatever has been dropped into it and works
// through it in order — which is why a griddle carrying four dishes becomes
// the bottleneck of a busy shop, exactly as it does in a real one.
//
// What is open for business comes from the shop's progress, passed in as
// `derived` — bins and stations for dishes that are not on the menu yet are
// inert, and draw as shuttered.

import { INGREDIENTS, MENU, DISH_BY_INGREDIENT, dishesAt } from '../data/menu.js';
import { ORDER_MODES, PAY_MODES } from '../data/operations.js';
import { KITCHEN_LAYOUT } from './layout.js';

// A shop with everything unlocked, run the way it starts: by hand.
// Used as the default wherever a caller has no progress to hand.
export const FULL_SHOP = {
  dishes: new Set(Object.keys(MENU)),
  tableCount: 4,
  cookMult: 1,
  outputCap: 3,
  playerSpeed: 285,
  takeaway: true,
  orderMode: ORDER_MODES.inperson,
  payMode: PAY_MODES.inperson,
  staff: 0,
  robots: 0,
  dailyCost: 0,
};

export function createKitchen() {
  return {
    bins: KITCHEN_LAYOUT.bins.map((b) => ({ ...b })),
    stations: KITCHEN_LAYOUT.stations.map((s) => ({
      ...s, queue: [], progress: 0, output: [],
    })),
  };
}

export function isOpen(d, dishId) { return d.dishes.has(dishId); }

// A station is worth walking to if anything it cooks is on the menu.
export function stationOpen(d, stationId) {
  return dishesAt(stationId).some((id) => d.dishes.has(id));
}

export function cookTimeOf(dishId, d) { return MENU[dishId].cookTime * d.cookMult; }

// What a station is busy with right now, or null.
export function cooking(st) { return st.queue.length ? st.queue[0] : null; }

export function updateKitchen(kitchen, dt, d = FULL_SHOP) {
  for (const st of kitchen.stations) {
    // Anything queued for a dish that has left the menu is dropped.
    if (st.queue.length) st.queue = st.queue.filter((id) => isOpen(d, id));

    const dishId = cooking(st);
    if (!dishId) { st.progress = 0; continue; }
    if (st.output.length >= d.outputCap) continue;

    st.progress += dt;
    if (st.progress >= cookTimeOf(dishId, d)) {
      st.progress = 0;
      st.queue.shift();
      st.output.push({ dish: dishId });
    }
  }
}

// Returns a carry object if the player picked something up, else null.
export function tryPickup(kitchen, px, py, d = FULL_SHOP, radius = 58) {
  for (const bin of kitchen.bins) {
    if (!isOpen(d, bin.dish)) continue;
    if (Math.hypot(bin.x - px, bin.y - py) < radius) {
      return { kind: 'ingredient', id: bin.ingredient, color: INGREDIENTS[bin.ingredient].color };
    }
  }
  for (const st of kitchen.stations) {
    if (st.output.length && Math.hypot(st.x - px, st.y - py) < radius) {
      const out = st.output.shift();
      return { kind: 'dish', dishId: out.dish };
    }
  }
  return null;
}

// Returns true if the carried ingredient was accepted by a station.
export function tryDeposit(kitchen, carry, px, py, d = FULL_SHOP, radius = 58) {
  if (!carry || carry.kind !== 'ingredient') return false;
  const dishId = DISH_BY_INGREDIENT[carry.id];
  if (!dishId || !isOpen(d, dishId)) return false;

  const wanted = MENU[dishId].station;
  for (const st of kitchen.stations) {
    if (st.id !== wanted) continue;
    if (Math.hypot(st.x - px, st.y - py) >= radius) continue;
    if (st.queue.length + st.output.length >= d.outputCap) return false;
    st.queue.push(dishId);
    return true;
  }
  return false;
}
