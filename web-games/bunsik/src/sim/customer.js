// A party is one arriving unit: a single person, a couple, a group of kids.
//
// The route through the shop depends on how the owner has chosen to run it:
//
//   order in person   walk in -> sit -> wait for someone to take the order
//   order by kiosk    walk in -> queue at the screen -> sit -> wait for food
//   pay in person     eat -> hold the table until somebody takes the money
//   pay by kiosk      eat -> pay on the way out

import { CUSTOMER_TYPES, rollCustomerType, canServe } from '../data/customers.js';
import { MENU } from '../data/menu.js';
import { makeLook } from '../render/character.js';
import { ENTRANCE, EXIT, TAKEAWAY, KIOSK, claimSeats, seatPos } from './layout.js';
import {
  roomPressureFor, settleBill, registerWalkout, registerUnpaid,
} from './economy.js';
import { FULL_SHOP } from './kitchen.js';

let nextSeed = 1;

// Seconds spent at the self-order screen. Some people are faster at it than
// they would be with a person; some are much, much slower.
export function kioskTimeFor(type) {
  return Math.max(0.4, 2.6 + 3.4 * (type.kioskTrouble || 0));
}

export function createParty(type, rand = Math.random, d = FULL_SHOP) {
  const size = type.groupSize || 1;
  const members = [];
  for (let i = 0; i < size; i++) {
    const seed = nextSeed++;
    members.push({
      look: makeLook(seed, (type.looks && type.looks[i]) || type.look || {}),
      walkT: Math.random() * 6,
      ox: i * 30, oy: 0,
    });
  }

  const available = type.wants.filter((dish) => d.dishes.has(dish));
  const choices = available.length ? available : type.wants;
  const ordered = [];
  for (let i = 0; i < (type.orderCount || 1); i++) {
    ordered.push(choices[Math.floor(rand() * choices.length)]);
  }

  return {
    type,
    members,
    ordered,
    servedCount: 0,
    seatKeys: [],
    x: ENTRANCE.x,
    y: ENTRANCE.y,
    tx: ENTRANCE.x,
    ty: ENTRANCE.y,
    facing: -1,
    moving: false,
    state: 'entering',
    patience: type.patience,
    timer: 0,
    billTimer: 0,
    gone: false,
    angry: false,
    payout: null,
    servedByRobot: false,
    flash: 0,
  };
}

export function spawnInto(parties, occupancy, rand = Math.random, forcedType = null, d = FULL_SHOP) {
  const type = forcedType || rollCustomerType(rand, (t) => canServe(t, d));
  if (!type) return null;
  const party = createParty(type, rand, d);

  if (type.takeaway) {
    party.tx = TAKEAWAY.x;
    party.ty = TAKEAWAY.y + 46;
  } else {
    const keys = claimSeats(occupancy, type.groupSize || 1, d.tableCount);
    if (!keys) return null;
    keys.forEach((k) => occupancy.add(k));
    party.seatKeys = keys;

    // With a kiosk they order before they sit down.
    if (!d.orderMode?.needsVisit) {
      party.state = 'to_kiosk';
      party.tx = KIOSK.x;
      party.ty = KIOSK.y;
    } else {
      const first = seatPos(keys[0]);
      party.tx = first.x;
      party.ty = first.y;
    }
  }
  parties.push(party);

  const with_ = type.relations?.arrivesWith;
  if (with_ && CUSTOMER_TYPES[with_]) return { party, companion: CUSTOMER_TYPES[with_] };
  return { party, companion: null };
}

function moveToward(p, dt) {
  const dx = p.tx - p.x;
  const dy = p.ty - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) { p.moving = false; return true; }
  const step = Math.min(dist, p.type.speed * dt);
  p.x += (dx / dist) * step;
  p.y += (dy / dist) * step;
  p.facing = dx < -0.5 ? -1 : dx > 0.5 ? 1 : p.facing;
  p.moving = true;
  return false;
}

function layoutMembers(p) {
  if (p.seatKeys.length) {
    p.seatKeys.forEach((key, i) => {
      const s = seatPos(key);
      p.members[i].ox = s.x - p.x;
      p.members[i].oy = s.y - p.y;
    });
  } else {
    p.members.forEach((m, i) => { m.ox = i * 34; m.oy = 0; });
  }
}

function headForSeat(p) {
  const first = seatPos(p.seatKeys[0]);
  p.tx = first.x;
  p.ty = first.y;
}

function leave(p, occupancy, angry) {
  p.angry = !!angry;
  p.state = 'leaving';
  for (const k of p.seatKeys) occupancy.delete(k);
  p.seatKeys = [];
  p.members.forEach((m, i) => { m.ox = i * 30; m.oy = 0; });
  p.tx = EXIT.x;
  p.ty = EXIT.y;
}

function drain(p, dt, world, mult = 1) {
  p.patience -= dt * roomPressureFor(p, world.parties) * mult;
  if (p.patience <= 0) {
    registerWalkout(world.wallet);
    leave(p, world.occupancy, true);
    return true;
  }
  return false;
}

export function updateParty(p, dt, world) {
  if (p.gone) return;
  const d = world.derived || FULL_SHOP;
  p.flash = Math.max(0, p.flash - dt);
  for (const m of p.members) if (p.moving) m.walkT += dt;

  switch (p.state) {
    case 'to_kiosk': {
      if (drain(p, dt, world)) break;
      if (moveToward(p, dt)) {
        p.state = 'at_kiosk';
        p.timer = kioskTimeFor(p.type);
      }
      break;
    }
    case 'at_kiosk': {
      // Standing in front of a screen is still standing and waiting.
      if (drain(p, dt, world, 1.15)) break;
      p.timer -= dt;
      if (p.timer <= 0) {
        p.state = 'to_seat';
        headForSeat(p);
      }
      break;
    }
    case 'to_seat': {
      if (drain(p, dt, world)) break;
      if (moveToward(p, dt)) {
        layoutMembers(p);
        p.state = 'waiting';
      }
      break;
    }
    case 'entering': {
      // Walking in costs the same patience whichever way the shop is run,
      // so that the kiosk is judged on its own friction and nothing else.
      if (drain(p, dt, world)) break;
      if (moveToward(p, dt)) {
        layoutMembers(p);
        p.state = d.orderMode?.needsVisit ? 'awaiting_order' : 'waiting';
      }
      break;
    }
    case 'awaiting_order': {
      drain(p, dt, world);
      break;
    }
    case 'waiting': {
      drain(p, dt, world);
      break;
    }
    case 'eating': {
      p.timer -= dt;
      if (p.timer <= 0) {
        if (d.payMode?.needsVisit) {
          p.state = 'billing';
          p.billTimer = d.payMode.unpaidAfter;
        } else {
          p.payout = settleBill(world.wallet, p, world.parties, d);
          p.flash = 1.4;
          leave(p, world.occupancy, false);
        }
      }
      break;
    }
    case 'billing': {
      // They are done and holding the table until somebody takes the money.
      p.billTimer -= dt;
      if (p.billTimer <= 0) {
        registerUnpaid(world.wallet);
        leave(p, world.occupancy, true);
      }
      break;
    }
    case 'leaving': {
      layoutMembers(p);
      if (moveToward(p, dt)) p.gone = true;
      break;
    }
  }
}

// --- things the owner, a part-timer or a robot can do to a party ----------

export function needsOrderTaken(p) { return p.state === 'awaiting_order'; }
export function needsCollecting(p) { return p.state === 'billing'; }

export function tryTakeOrder(p) {
  if (p.state !== 'awaiting_order') return false;
  p.state = 'waiting';
  p.flash = 0.5;
  return true;
}

export function tryCollect(p, world) {
  if (p.state !== 'billing') return false;
  const d = world.derived || FULL_SHOP;
  p.payout = settleBill(world.wallet, p, world.parties, d);
  p.flash = 1.4;
  leave(p, world.occupancy, false);
  return true;
}

export function nextWantedDish(p) {
  if (p.state !== 'waiting') return null;
  return p.ordered[p.servedCount] || null;
}

export function tryServe(p, dishId, byRobot = false) {
  if (p.state !== 'waiting') return false;
  if (p.ordered[p.servedCount] !== dishId) return false;
  p.servedCount += 1;
  p.flash = 0.8;
  if (byRobot) p.servedByRobot = true;
  if (p.servedCount >= p.ordered.length) {
    p.state = 'eating';
    p.timer = p.type.eatTime || 3;
  }
  return true;
}

export function orderSummary(p) {
  return p.ordered.slice(p.servedCount).map((id) => MENU[id]);
}
