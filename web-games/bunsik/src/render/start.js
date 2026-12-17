// The one screen before the shop opens.
//
// Everything here is already chosen when the screen appears, and the open
// button is the biggest thing on it, so a player who wants to play simply
// presses it: the portal asks that a new player reach gameplay in at most one
// click, and a menu that must be filled in first would break that. The picks
// are for the player who wants them.

import { fillRound, text } from './draw.js';
import { drawCharacter, makeLook } from './character.js';
import { drawBackground } from './atlas.js';
import { OWNER_CHOICES } from '../data/sprites.js';
import { SHOP_SIZE_IDS, SHOP_SIZES, seatsOf } from '../data/shops.js';
import { WORLD_W, WORLD_H } from '../sim/layout.js';
import { say, nameOf, blurbOf, LANGS, LANG_LABELS } from '../i18n.js';

const INK = '#2b2b33';
const MUTED = '#8a8178';
const ACCENT = '#c0442f';

const LANG = { w: 104, h: 34, y: 28, gap: 8, right: 26 };
const OWNER = { w: 104, h: 126, gap: 13, y: 170 };
const SIZE = { w: 300, h: 212, gap: 24, y: 352 };
export const OPEN_BUTTON = { x: WORLD_W / 2 - 170, y: 606, w: 340, h: 62 };

const ownerLooks = OWNER_CHOICES.map((sprite, i) => makeLook(900 + i, { sprite }));

function row(count, w, gap) {
  const total = count * w + (count - 1) * gap;
  return (i) => WORLD_W / 2 - total / 2 + i * (w + gap);
}

// The language pills sit out of the way in the corner; everything else is
// centred, and the title needs the middle of the top to itself.
const langX = (i) => WORLD_W - LANG.right - (LANGS.length - i) * (LANG.w + LANG.gap) + LANG.gap;
const ownerX = row(OWNER_CHOICES.length, OWNER.w, OWNER.gap);
const sizeX = row(SHOP_SIZE_IDS.length, SIZE.w, SIZE.gap);

export function langRect(i) { return { x: langX(i), y: LANG.y, w: LANG.w, h: LANG.h }; }
export function ownerRect(i) { return { x: ownerX(i), y: OWNER.y, w: OWNER.w, h: OWNER.h }; }
export function sizeRect(i) { return { x: sizeX(i), y: SIZE.y, w: SIZE.w, h: SIZE.h }; }

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// What the press landed on, or nothing.
export function hitStart(x, y) {
  if (inside(OPEN_BUTTON, x, y)) return { open: true };
  for (let i = 0; i < LANGS.length; i++) {
    if (inside(langRect(i), x, y)) return { lang: LANGS[i] };
  }
  for (let i = 0; i < OWNER_CHOICES.length; i++) {
    if (inside(ownerRect(i), x, y)) return { owner: OWNER_CHOICES[i] };
  }
  for (let i = 0; i < SHOP_SIZE_IDS.length; i++) {
    if (inside(sizeRect(i), x, y)) return { size: SHOP_SIZE_IDS[i] };
  }
  return null;
}

function heading(ctx, str, y) {
  text(ctx, str, WORLD_W / 2, y, { size: 15, color: MUTED, align: 'center', weight: 800 });
}

function chosenRing(ctx, r) {
  ctx.save();
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 3;
  ctx.strokeRect(r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3);
  ctx.restore();
}

export function drawStart(ctx, choice, time) {
  if (!drawBackground(ctx, WORLD_W, WORLD_H)) {
    ctx.fillStyle = '#efe6d8';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  }
  ctx.fillStyle = 'rgba(253,246,234,.88)';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  text(ctx, say('start.title'), WORLD_W / 2, 92, {
    size: 44, color: ACCENT, align: 'center', weight: 800,
  });

  drawLangs(ctx, choice.lang);
  heading(ctx, say('start.owner'), 150);
  drawOwners(ctx, choice.owner, time);
  heading(ctx, say('start.size'), 332);
  drawSizes(ctx, choice.size);
  drawOpen(ctx, time);
}

function drawLangs(ctx, lang) {
  for (let i = 0; i < LANGS.length; i++) {
    const r = langRect(i);
    const on = LANGS[i] === lang;
    fillRound(ctx, r.x, r.y, r.w, r.h, 17, on ? ACCENT : '#e7ddcd');
    text(ctx, LANG_LABELS[LANGS[i]], r.x + r.w / 2, r.y + r.h / 2 + 5, {
      size: 15, color: on ? '#fff' : MUTED, align: 'center', weight: 700,
    });
  }
}

function drawOwners(ctx, owner, time) {
  for (let i = 0; i < OWNER_CHOICES.length; i++) {
    const r = ownerRect(i);
    const on = OWNER_CHOICES[i] === owner;
    fillRound(ctx, r.x, r.y, r.w, r.h, 12, on ? '#fff' : '#f2e9da');
    if (on) chosenRing(ctx, r);
    // The one you picked is the only one breathing.
    drawCharacter(ctx, {
      x: r.x + r.w / 2, y: r.y + r.h - 14, look: ownerLooks[i],
      facing: 1, turn: 1, walkT: on ? time : 0, moving: false, carry: null, apron: true,
    });
  }
}

function drawSizes(ctx, size) {
  for (let i = 0; i < SHOP_SIZE_IDS.length; i++) {
    const s = SHOP_SIZES[SHOP_SIZE_IDS[i]];
    const r = sizeRect(i);
    const on = s.id === size;
    fillRound(ctx, r.x, r.y, r.w, r.h, 14, on ? '#fff' : '#f2e9da');
    if (on) chosenRing(ctx, r);

    text(ctx, nameOf(s), r.x + 18, r.y + 34, { size: 21, color: INK, weight: 800 });
    text(ctx, say('start.pyeong', { n: s.pyeong }), r.x + r.w - 18, r.y + 33, {
      size: 16, color: ACCENT, align: 'right', weight: 800,
    });
    text(ctx, blurbOf(s), r.x + 18, r.y + 57, { size: 13, color: MUTED });

    const stats = [
      [say('start.money'), s.startingMoney.toLocaleString()],
      [say('start.rent'), s.dailyRent.toLocaleString() + say('settle.perDay')],
      [say('start.seats'), String(seatsOf(s))],
      [say('start.staff'), String(s.staffMax)],
    ];
    stats.forEach(([label, value], n) => {
      const y = r.y + 92 + n * 29;
      text(ctx, label, r.x + 18, y, { size: 14, color: MUTED });
      text(ctx, value, r.x + r.w - 18, y, { size: 15, color: INK, align: 'right', weight: 700 });
    });
  }
}

function drawOpen(ctx, time) {
  const b = OPEN_BUTTON;
  const pulse = 1 + Math.sin(time * 4) * 0.02;
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.scale(pulse, pulse);
  fillRound(ctx, -b.w / 2, -b.h / 2, b.w, b.h, 14, ACCENT);
  text(ctx, say('start.begin'), 0, 8, { size: 23, color: '#fff', align: 'center', weight: 800 });
  ctx.restore();
}
