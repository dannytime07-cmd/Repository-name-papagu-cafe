// What the shop can do right now, and what it costs to run.
//
// Two kinds of spending live here and they behave differently on purpose:
//  - equipment is bought once (levels)
//  - people and machines are decisions you keep paying for (ops)

import { UPGRADES, UPGRADE_IDS, costAt, maxLevel, valueAt } from '../data/upgrades.js';
import { ORDER_MODES, PAY_MODES, STAFF, ROBOT } from '../data/operations.js';
import { MENU } from '../data/menu.js';

export function createProgress() {
  const levels = {};
  for (const id of UPGRADE_IDS) levels[id] = 0;
  return {
    levels,
    ops: { order: 'inperson', pay: 'inperson', staff: 0, robots: 0 },
  };
}

export function levelOf(progress, id) { return progress.levels[id] || 0; }
export function isMaxed(progress, id) { return levelOf(progress, id) >= maxLevel(id); }

export function priceOf(progress, id) {
  if (isMaxed(progress, id)) return null;
  return costAt(id, levelOf(progress, id));
}

export function derive(progress) {
  const ops = progress.ops;
  const dishes = new Set();
  for (const dish of Object.values(MENU)) {
    if (!dish.unlockCost || valueAt(dish.id, levelOf(progress, dish.id))) dishes.add(dish.id);
  }

  const orderMode = ORDER_MODES[ops.order];
  const payMode = PAY_MODES[ops.pay];
  return {
    dishes,
    tableCount: valueAt('tables', levelOf(progress, 'tables')),
    cookMult: valueAt('griddle', levelOf(progress, 'griddle')),
    outputCap: valueAt('pass', levelOf(progress, 'pass')),
    playerSpeed: valueAt('shoes', levelOf(progress, 'shoes')),
    takeaway: valueAt('takeaway', levelOf(progress, 'takeaway')),
    orderMode,
    payMode,
    staff: ops.staff,
    robots: ops.robots,
    dailyCost: ops.staff * STAFF.dailyWage + ops.robots * ROBOT.dailyUpkeep,
  };
}

// --- buying ---------------------------------------------------------------

export function buy(progress, id, wallet) {
  const ops = progress.ops;

  if (id === 'order_kiosk') {
    if (ops.order === 'kiosk' || wallet.money < ORDER_MODES.kiosk.cost) return false;
    wallet.money -= ORDER_MODES.kiosk.cost;
    ops.order = 'kiosk';
    return true;
  }
  if (id === 'pay_kiosk') {
    if (ops.pay === 'kiosk' || wallet.money < PAY_MODES.kiosk.cost) return false;
    wallet.money -= PAY_MODES.kiosk.cost;
    ops.pay = 'kiosk';
    return true;
  }
  if (id === 'staff') {
    if (ops.staff >= STAFF.max || wallet.money < STAFF.hireCost) return false;
    wallet.money -= STAFF.hireCost;
    ops.staff += 1;
    return true;
  }
  if (id === 'staff_fire') {
    if (ops.staff <= 0) return false;
    ops.staff -= 1;                 // no cost, and no refund either
    return true;
  }
  if (id === 'robot') {
    if (ops.robots >= ROBOT.max || wallet.money < ROBOT.cost) return false;
    wallet.money -= ROBOT.cost;
    ops.robots += 1;
    return true;
  }

  const price = priceOf(progress, id);
  if (price === null || wallet.money < price) return false;
  wallet.money -= price;
  progress.levels[id] += 1;
  return true;
}

// --- what to show on the settlement screen --------------------------------

function opsOffers(progress) {
  const ops = progress.ops;
  const list = [];

  if (ops.order !== 'kiosk') {
    list.push({
      id: 'order_kiosk', label: ORDER_MODES.kiosk.label, hint: ORDER_MODES.kiosk.hint,
      price: ORDER_MODES.kiosk.cost, level: 0, max: 1, daily: 0,
    });
  }
  if (ops.pay !== 'kiosk') {
    list.push({
      id: 'pay_kiosk', label: PAY_MODES.kiosk.label, hint: PAY_MODES.kiosk.hint,
      price: PAY_MODES.kiosk.cost, level: 0, max: 1, daily: 0,
    });
  }
  if (ops.staff < STAFF.max) {
    list.push({
      id: 'staff', label: STAFF.label, hint: STAFF.hint,
      price: STAFF.hireCost, level: ops.staff, max: STAFF.max, daily: STAFF.dailyWage,
    });
  }
  if (ops.staff > 0) {
    list.push({
      id: 'staff_fire', label: 'Let A Part-Timer Go',
      hint: 'Saves the daily wage from tomorrow.',
      price: 0, level: ops.staff, max: STAFF.max, daily: -STAFF.dailyWage, refund: true,
    });
  }
  if (ops.robots < ROBOT.max) {
    list.push({
      id: 'robot', label: ROBOT.label, hint: ROBOT.hint,
      price: ROBOT.cost, level: ops.robots, max: ROBOT.max, daily: ROBOT.dailyUpkeep,
    });
  }
  return list;
}

function equipmentOffers(progress) {
  return UPGRADE_IDS
    .filter((id) => !isMaxed(progress, id))
    .map((id) => ({
      id,
      label: UPGRADES[id].label,
      hint: UPGRADES[id].hint,
      price: priceOf(progress, id),
      level: levelOf(progress, id),
      max: maxLevel(id),
      daily: 0,
    }));
}

// Staffing decisions first, because they are the ones that change how a day
// feels; then equipment, cheapest first.
// Three kinds of spending compete for the same few rows, so they take turns
// instead of the cheapest kind crowding the others out: with a dozen dishes
// still to unlock, a list sorted purely by price would never show a kiosk or a
// bigger pass again.
export function offers(progress, limit = 5) {
  const byPrice = (a, b) => a.price - b.price;
  const kit = equipmentOffers(progress).sort(byPrice);
  const queues = [
    opsOffers(progress),
    kit.filter((o) => UPGRADES[o.id] && UPGRADES[o.id].menu),
    kit.filter((o) => !UPGRADES[o.id] || !UPGRADES[o.id].menu),
  ];

  const out = [];
  while (out.length < limit && queues.some((q) => q.length)) {
    for (const q of queues) {
      if (!q.length || out.length >= limit) continue;
      out.push(q.shift());
    }
  }
  return out;
}
