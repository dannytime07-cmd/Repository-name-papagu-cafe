// Customer type table — the cast of the shop.
//
// Behaviour lives in this data, not in code: a new kind of person is one row.
// Three tempers run through the cast: 'good' people make the room easier,
// 'normal' people are the baseline, 'bad' people make it harder.
//
// patience   : seconds before they give up and walk out
// eatTime    : seconds spent eating once served
// payMult    : multiplier on the dish price
// tipChance  : chance of leaving a little extra when served quickly
// speed      : walking speed in px/s
// wants      : dish ids they may order
// orderCount : how many dishes they order
// groupSize  : how many seats they take (companions share a table)
//
// relations  : how this person changes the room and the other people in it
//   auraPatience : added to everyone else's patience drain multiplier.
//                  Negative values calm the room, positive values sour it.
//   paysFor      : customer type ids whose bill this person quietly covers
//   arrivesWith  : type id that tends to walk in alongside this person
//   payBonus     : multiplier applied to a bill this person covers
//
// kioskTrouble : how badly a self-order screen slows this person down.
//                Positive means they struggle with it, negative means they
//                prefer it to talking to anyone.
// prefersPeople: true if being served by a machine disappoints them

export const TEMPERS = {
  good:   { id: 'good',   ring: '#2dbd8a' },
  normal: { id: 'normal', ring: '#9aa4b2' },
  bad:    { id: 'bad',    ring: '#ef476f' },
};

export const CUSTOMER_TYPES = {
  // ---------- good ----------
  soldier: {
    id: 'soldier', label: 'Soldier On Leave', labelKo: '휴가 나온 군인',
    temper: 'good', patience: 34, eatTime: 6.5, payMult: 1, tipChance: 0.1,
    speed: 120, wants: ['tteokbokki', 'kimbap'], orderCount: 2, groupSize: 1,
    look: { hairStyle: 'cap', hair: '#2a2420', shirt: '#4f5d3a', build: 1.12 },
    kioskTrouble: -0.1, prefersPeople: false,
    relations: { auraPatience: -0.05 },
    note: 'Eats a lot, waits without complaining.',
  },
  benefactor: {
    id: 'benefactor', label: 'Quiet Benefactor', labelKo: '밥값 내주는 손님',
    temper: 'good', patience: 30, eatTime: 4.2, payMult: 1, tipChance: 0.5,
    speed: 100, wants: ['kimbap'], orderCount: 1, groupSize: 1,
    look: { hairStyle: 'short', hair: '#4a4038', shirt: '#9aa3ad', build: 1.05, glasses: true },
    // Pays the soldier's bill on the way out, and tends to come in behind one.
    kioskTrouble: 0.35, prefersPeople: true,
    relations: { auraPatience: -0.2, paysFor: ['soldier'], arrivesWith: 'soldier', payBonus: 1.6 },
    note: 'Covers a soldier\'s bill without being asked.',
  },
  grandma: {
    id: 'grandma', label: 'Grandmother', labelKo: '할머니',
    temper: 'good', patience: 44, eatTime: 9, payMult: 1, tipChance: 0.65,
    speed: 62, wants: ['tteokbokki'], orderCount: 1, groupSize: 1,
    look: { hairStyle: 'bun', hair: '#ded9d2', shirt: '#c08497', build: 0.9, height: 0.84, accessory: 'cane' },
    kioskTrouble: 1, prefersPeople: true,
    relations: { auraPatience: -0.3 },
    note: 'Slow, endlessly patient, generous.',
  },
  regular_uncle: {
    id: 'regular_uncle', label: 'The Regular', labelKo: '단골 아저씨',
    temper: 'good', patience: 32, eatTime: 5.5, payMult: 1.05, tipChance: 0.3,
    speed: 95, wants: ['tteokbokki'], orderCount: 1, groupSize: 1,
    look: { hairStyle: 'short', shirt: '#3d8bfd', build: 1.2, height: 0.96 },
    kioskTrouble: 0.5, prefersPeople: true,
    relations: { auraPatience: -0.12 },
    note: 'Same order every time.',
  },

  // ---------- normal ----------
  exam_student: {
    id: 'exam_student', label: 'Exam Student', labelKo: '수험생',
    temper: 'normal', patience: 22, eatTime: 2.6, payMult: 1, tipChance: 0.08,
    speed: 125, wants: ['kimbap'], orderCount: 1, groupSize: 1,
    look: { shirt: '#2f3e52', glasses: true, build: 0.9, height: 0.94, accessory: 'backpack' },
    kioskTrouble: -0.35, prefersPeople: false,
    relations: {},
    note: 'In and out fast. Good for turnover.',
  },
  office_worker: {
    id: 'office_worker', label: 'Office Worker', labelKo: '직장인',
    temper: 'normal', patience: 20, eatTime: 3.4, payMult: 1, tipChance: 0.12,
    speed: 130, wants: ['tteokbokki', 'kimbap'], orderCount: 1, groupSize: 1,
    look: { hairStyle: 'short', shirt: '#f2f1ec', build: 1.0 },
    kioskTrouble: -0.3, prefersPeople: false,
    relations: {},
    note: 'Lunch break. Watching the clock.',
  },
  school_group: {
    id: 'school_group', label: 'School Kids', labelKo: '교복 무리',
    temper: 'normal', patience: 24, eatTime: 5, payMult: 1, tipChance: 0.05,
    speed: 140, wants: ['tteokbokki', 'kimbap'], orderCount: 2, groupSize: 3,
    look: { shirt: '#36405c', height: 0.85, build: 0.88 },
    kioskTrouble: -0.4, prefersPeople: false,
    relations: { auraPatience: 0.08 },
    note: 'Three at once, loud, orders scattered.',
  },
  couple: {
    id: 'couple', label: 'Couple', labelKo: '커플',
    temper: 'normal', patience: 27, eatTime: 7.5, payMult: 1, tipChance: 0.2,
    speed: 88, wants: ['tteokbokki'], orderCount: 2, groupSize: 2,
    look: { hairStyle: 'long', shirt: '#d16ba5' },
    looks: [
      { hairStyle: 'long', shirt: '#d16ba5', height: 0.95 },
      { hairStyle: 'short', shirt: '#7fb3e8', height: 1.02 },
    ],
    kioskTrouble: 0, prefersPeople: false,
    relations: {},
    note: 'Takes a table for a long while.',
  },
  delivery_rider: {
    id: 'delivery_rider', label: 'Delivery Rider', labelKo: '배달 기사',
    temper: 'normal', patience: 14, eatTime: 0, payMult: 1.5, tipChance: 0.1,
    speed: 165, wants: ['tteokbokki', 'kimbap'], orderCount: 1, groupSize: 1,
    takeaway: true,
    look: { hairStyle: 'short', shirt: '#2b2b33', accessory: 'helmet' },
    kioskTrouble: -0.3, prefersPeople: false,
    relations: {},
    note: 'No seat, short fuse, pays well.',
  },
  tourist: {
    id: 'tourist', label: 'Tourist', labelKo: '외국인 관광객',
    temper: 'normal', patience: 29, eatTime: 6, payMult: 1.15, tipChance: 0.45,
    speed: 92, wants: ['tteokbokki', 'kimbap'], orderCount: 1, groupSize: 1,
    look: { shirt: '#ffc857', accessory: 'sunhat' },
    kioskTrouble: 0.8, prefersPeople: false,
    relations: { auraPatience: -0.05 },
    note: 'Curious about everything. Tips well.',
  },

  // ---------- bad ----------
  complainer: {
    id: 'complainer', label: 'The Complainer', labelKo: '진상 손님',
    temper: 'bad', patience: 13, eatTime: 3, payMult: 0.85, tipChance: 0,
    speed: 115, wants: ['tteokbokki'], orderCount: 1, groupSize: 1,
    look: { hairStyle: 'short', shirt: '#b5341f', build: 1.16, pose: 'crossed' },
    // Sours the whole room while waiting.
    kioskTrouble: 0.45, prefersPeople: true,
    relations: { auraPatience: 0.45 },
    note: 'Short fuse, and everyone else feels it.',
  },
  loud_caller: {
    id: 'loud_caller', label: 'Loud Caller', labelKo: '통화 시끄러운 손님',
    temper: 'bad', patience: 21, eatTime: 6.5, payMult: 1, tipChance: 0,
    speed: 105, wants: ['kimbap'], orderCount: 1, groupSize: 1,
    look: { hairStyle: 'short', shirt: '#7a4ea8', pose: 'phone', accessory: 'phone' },
    kioskTrouble: 0, prefersPeople: false,
    relations: { auraPatience: 0.28 },
    note: 'On the phone the entire time.',
  },
  freeloader: {
    id: 'freeloader', label: "Owner's Friend", labelKo: '사장님 친구',
    temper: 'bad', patience: 40, eatTime: 8, payMult: 0, tipChance: 0,
    speed: 98, wants: ['tteokbokki'], orderCount: 1, groupSize: 1,
    look: { hairStyle: 'bald', shirt: '#8a6a44', build: 1.26, height: 0.97 },
    kioskTrouble: 0.2, prefersPeople: true,
    relations: { auraPatience: -0.1 },
    note: 'Eats for free. Brings people in tomorrow.',
  },
};

export const CUSTOMER_IDS = Object.keys(CUSTOMER_TYPES);

// Spawn weights. Kept separate from the type table so pacing can be tuned
// without touching behaviour.
export const SPAWN_WEIGHTS = {
  soldier: 7, benefactor: 3, grandma: 6, regular_uncle: 9,
  exam_student: 11, office_worker: 12, school_group: 6, couple: 6,
  delivery_rider: 7, tourist: 7,
  complainer: 7, loud_caller: 5, freeloader: 2,
};

const WEIGHT_TOTAL = Object.values(SPAWN_WEIGHTS).reduce((a, b) => a + b, 0);

export function rollCustomerType(rand = Math.random, allowed = null) {
  const ids = allowed
    ? Object.keys(SPAWN_WEIGHTS).filter((id) => allowed(CUSTOMER_TYPES[id]))
    : Object.keys(SPAWN_WEIGHTS);
  if (ids.length === 0) return null;

  const total = ids.reduce((n, id) => n + SPAWN_WEIGHTS[id], 0);
  let r = rand() * total;
  for (const id of ids) {
    r -= SPAWN_WEIGHTS[id];
    if (r <= 0) return CUSTOMER_TYPES[id];
  }
  return CUSTOMER_TYPES[ids[ids.length - 1]];
}

// Someone only walks in if the shop can serve what they came for.
export function canServe(type, derived) {
  if (type.takeaway && !derived.takeaway) return false;
  return type.wants.some((dish) => derived.dishes.has(dish));
}

export function typeOf(id) { return CUSTOMER_TYPES[id]; }
