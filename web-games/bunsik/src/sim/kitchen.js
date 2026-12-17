// Ingredient bins and cooking stations.
// The player carries one thing at a time; everything triggers on proximity, so
// the game needs no interact button on either touch or keyboard.
//
// What is open for business comes from the shop's progress, passed in as
// `derived` — stations for dishes that are not on the menu yet are inert.

import { INGREDIENTS, MENU } from '../data/menu.js';
import { ORDER_MODES, PAY_MODES } from '../data/operations.js';

// A shop with everything unlocked, run the way it starts: by hand.
// Used as the default wherever a caller has no progress to hand.
export const FULL_SHOP = {
  dishes: new Set(['tteokbokki', 'kimbap']),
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
    bins: [
      { ingredient: 'rice_cake',   dish: 'tteokbokki', x: 215, y: 232 },
      { ingredient: 'kimbap_roll', dish: 'kimbap',     x: 600, y: 232 },
    ],
    stations: [
      { id: 'pan',  dish: 'tteokbokki', x: 400, y: 232, loaded: 0, progress: 0, output: [] },
      { id: 'prep', dish: 'kimbap',     x: 785, y: 232, loaded: 0, progress: 0, output: [] },
    ],
  };
}

export function isOpen(d, dishId) { return d.dishes.has(dishId); }

export function cookTimeOf(dishId, d) { return MENU[dishId].cookTime * d.cookMult; }

export function updateKitchen(kitchen, dt, d = FULL_SHOP) {
  for (const st of kitchen.stations) {
    if (!isOpen(d, st.dish)) { st.loaded = 0; st.progress = 0; continue; }
    if (st.loaded > 0 && st.output.length < d.outputCap) {
      st.progress += dt;
      if (st.progress >= cookTimeOf(st.dish, d)) {
        st.progress = 0;
        st.loaded -= 1;
        st.output.push({ dish: st.dish });
      }
    } else if (st.loaded === 0) {
      st.progress = 0;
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
    if (!isOpen(d, st.dish)) continue;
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
  for (const st of kitchen.stations) {
    if (!isOpen(d, st.dish)) continue;
    if (MENU[st.dish].ingredient !== carry.id) continue;
    if (Math.hypot(st.x - px, st.y - py) >= radius) continue;
    if (st.loaded + st.output.length >= d.outputCap) return false;
    st.loaded += 1;
    return true;
  }
  return false;
}
