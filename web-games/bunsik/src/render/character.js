// Parts-based character renderer. Every look is generated from a seed, so a
// large cast of people costs no art assets and no download size.

import { circle, fillRound, groundShadow, hash01, pick } from './draw.js';

const SKIN   = ['#f6cda6', '#edb584', '#d49a68', '#b07545', '#8d5a33'];
const HAIR   = ['#231a16', '#3b2a1e', '#574033', '#1b1b20', '#6d4f2c', '#8a6a44'];
const SHIRT  = ['#e4572e', '#3d8bfd', '#2dbd8a', '#f4a259', '#9b5de5', '#ef476f',
                '#118ab2', '#ffc857', '#6a7fdb', '#d16ba5'];
const HAIR_STYLES = ['short', 'bun', 'long', 'cap', 'bald'];

export function makeLook(seed, overrides = {}) {
  return {
    seed,
    skin: pick(SKIN, seed, 1),
    hair: pick(HAIR, seed, 2),
    shirt: pick(SHIRT, seed, 3),
    hairStyle: pick(HAIR_STYLES, seed, 4),
    build: 0.9 + hash01(seed, 5) * 0.35,
    height: 0.92 + hash01(seed, 6) * 0.2,
    glasses: hash01(seed, 7) < 0.22,
    accessory: null,   // 'phone' | 'helmet' | 'backpack' | 'sunhat' | 'bag' | 'cane'
    pose: null,        // 'crossed' | 'phone'
    ...overrides,
  };
}

// c: { x, y, look, facing, walkT, carry, apron }
// (x, y) is the character's feet.
export function drawCharacter(ctx, c) {
  const L = c.look;
  const bodyW = 26 * L.build;
  const bodyH = 40 * L.height;
  const headR = 13 * L.height;
  const bob = Math.sin(c.walkT * 11) * (c.moving ? 2.2 : 0);
  const feetY = c.y;
  const bodyY = feetY - bodyH + bob;
  const headY = bodyY - headR * 0.75;

  groundShadow(ctx, c.x, feetY + 2, bodyW * 0.62, 6.5);

  // legs
  const legSwing = c.moving ? Math.sin(c.walkT * 11) * 5 : 0;
  ctx.strokeStyle = '#3a3a44';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(c.x - 5, feetY - 12 + bob);
  ctx.lineTo(c.x - 5 + legSwing, feetY - 1);
  ctx.moveTo(c.x + 5, feetY - 12 + bob);
  ctx.lineTo(c.x + 5 - legSwing, feetY - 1);
  ctx.stroke();

  // torso
  fillRound(ctx, c.x - bodyW / 2, bodyY, bodyW, bodyH, 11, L.shirt);
  if (c.apron) {
    fillRound(ctx, c.x - bodyW / 2 + 3, bodyY + bodyH * 0.38, bodyW - 6, bodyH * 0.62, 6, '#f5f1e6');
    ctx.strokeStyle = 'rgba(0,0,0,.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(c.x - bodyW / 2 + 3, bodyY + bodyH * 0.38);
    ctx.lineTo(c.x + bodyW / 2 - 3, bodyY + bodyH * 0.38);
    ctx.stroke();
  }

  // arms
  const armY = bodyY + bodyH * 0.3;
  ctx.strokeStyle = L.skin;
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (L.pose === 'crossed') {
    ctx.moveTo(c.x - bodyW / 2 + 1, armY + 4);
    ctx.lineTo(c.x + bodyW / 2 - 1, armY + 11);
    ctx.moveTo(c.x + bodyW / 2 - 1, armY + 4);
    ctx.lineTo(c.x - bodyW / 2 + 1, armY + 11);
  } else if (L.pose === 'phone') {
    ctx.moveTo(c.x - bodyW / 2 + 2, armY);
    ctx.lineTo(c.x - bodyW / 2 - 3, armY + 17);
    ctx.moveTo(c.x + bodyW / 2 - 2, armY);
    ctx.lineTo(c.x + 7, headY + 4);
  } else if (c.carry) {
    ctx.moveTo(c.x - bodyW / 2 + 2, armY);
    ctx.lineTo(c.x - 9, armY + 14);
    ctx.moveTo(c.x + bodyW / 2 - 2, armY);
    ctx.lineTo(c.x + 9, armY + 14);
  } else {
    const sw = c.moving ? Math.sin(c.walkT * 11) * 4 : 0;
    ctx.moveTo(c.x - bodyW / 2 + 2, armY);
    ctx.lineTo(c.x - bodyW / 2 - 2, armY + 18 + sw);
    ctx.moveTo(c.x + bodyW / 2 - 2, armY);
    ctx.lineTo(c.x + bodyW / 2 + 2, armY + 18 - sw);
  }
  ctx.stroke();

  // head
  circle(ctx, c.x, headY, headR, L.skin);

  // hair
  ctx.fillStyle = L.hair;
  if (L.hairStyle !== 'bald') {
    ctx.beginPath();
    ctx.arc(c.x, headY, headR + 1.5, Math.PI * 1.04, Math.PI * 1.96);
    ctx.fill();
  }
  if (L.hairStyle === 'bun') circle(ctx, c.x, headY - headR - 3, 5.5, L.hair);
  if (L.hairStyle === 'long') {
    fillRound(ctx, c.x - headR - 1, headY - 2, 5, headR + 12, 2.5, L.hair);
    fillRound(ctx, c.x + headR - 4, headY - 2, 5, headR + 12, 2.5, L.hair);
  }
  if (L.hairStyle === 'cap') {
    fillRound(ctx, c.x - headR - 1, headY - headR + 1, headR * 2 + 2, 7, 3, '#2b4c7e');
    fillRound(ctx, c.x - headR - 5, headY - headR + 6, headR * 2 + 10, 3.5, 2, '#1f3a63');
  }

  // face, looking the way the character walks
  const fx = c.x + (c.facing === -1 ? -3 : 3);
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath();
  ctx.arc(fx - 4, headY + 1, 1.7, 0, Math.PI * 2);
  ctx.arc(fx + 4, headY + 1, 1.7, 0, Math.PI * 2);
  ctx.fill();
  if (L.glasses) {
    ctx.strokeStyle = 'rgba(40,40,50,.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(fx - 4, headY + 1, 4, 0, Math.PI * 2);
    ctx.arc(fx + 4, headY + 1, 4, 0, Math.PI * 2);
    ctx.moveTo(fx, headY + 1);
    ctx.lineTo(fx, headY + 1);
    ctx.stroke();
  }

  drawAccessory(ctx, L, c.x, headY, headR, bodyY, bodyH, bodyW);

  if (c.carry) drawCarried(ctx, c.carry, c.x, armY + 16);
}

function drawAccessory(ctx, L, x, headY, headR, bodyY, bodyH, bodyW) {
  switch (L.accessory) {
    case 'helmet':
      ctx.fillStyle = '#e8e4dd';
      ctx.beginPath();
      ctx.arc(x, headY - 1, headR + 3, Math.PI, 0);
      ctx.fill();
      fillRound(ctx, x - headR - 3, headY - 2, headR * 2 + 6, 5, 2.5, '#cfcac1');
      ctx.fillStyle = 'rgba(70,90,120,.55)';
      fillRound(ctx, x - headR + 1, headY - 1, headR * 2 - 2, 7, 3, 'rgba(70,90,120,.55)');
      break;
    case 'backpack':
      fillRound(ctx, x - bodyW / 2 - 9, bodyY + 6, 11, bodyH * 0.62, 5, '#5a6b4a');
      break;
    case 'bag':
      fillRound(ctx, x + bodyW / 2 - 3, bodyY + 4, 15, 20, 4, '#2f8f6b');
      break;
    case 'sunhat':
      fillRound(ctx, x - headR - 8, headY - headR + 2, headR * 2 + 16, 4.5, 2.2, '#e8d9a8');
      ctx.fillStyle = '#f0e3bb';
      ctx.beginPath();
      ctx.arc(x, headY - 1, headR + 1, Math.PI, 0);
      ctx.fill();
      break;
    case 'phone':
      fillRound(ctx, x + headR - 2, headY - 5, 6, 13, 2, '#2b2b33');
      break;
    case 'cane':
      ctx.strokeStyle = '#8a6a44';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + bodyW / 2 + 6, bodyY + bodyH * 0.34);
      ctx.lineTo(x + bodyW / 2 + 6, bodyY + bodyH + 10);
      ctx.stroke();
      break;
    default:
      break;
  }
}

export function drawCarried(ctx, carry, x, y) {
  if (carry.kind === 'ingredient') {
    fillRound(ctx, x - 13, y - 9, 26, 17, 5, '#cfd6dd');
    for (let i = 0; i < 3; i++) {
      fillRound(ctx, x - 9 + i * 7, y - 13, 5, 10, 2.5, '#f7f1e3');
    }
  } else if (carry.kind === 'dish') {
    drawDish(ctx, x, y, carry.dish, 1);
  }
}

export function drawDish(ctx, x, y, dish, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 6, 15, 4, 0.18);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dish.sauce;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7f1e3';
  for (let i = 0; i < 4; i++) {
    const a = i * 1.6;
    ctx.save();
    ctx.translate(Math.cos(a) * 5, Math.sin(a) * 2);
    ctx.rotate(a);
    fillRound(ctx, -3, -2, 6, 4, 2, '#f7f1e3');
    ctx.restore();
  }
  ctx.fillStyle = dish.garnish;
  ctx.fillRect(-2, -4, 4, 1.6);
  ctx.restore();
}


// A serving robot. Deliberately reads as a machine next to the people.
export function drawRobot(ctx, r) {
  const bob = Math.sin(r.walkT * 9) * (r.moving ? 1.4 : 0);
  const y = r.y + bob;
  groundShadow(ctx, r.x, r.y + 2, 20, 7);

  // base and tray column
  fillRound(ctx, r.x - 18, y - 26, 36, 24, 7, '#8d98a4');
  fillRound(ctx, r.x - 6, y - 50, 12, 26, 4, '#aab4bf');
  // trays
  fillRound(ctx, r.x - 22, y - 54, 44, 6, 3, '#cdd5dd');
  fillRound(ctx, r.x - 20, y - 34, 40, 5, 2.5, '#cdd5dd');
  // screen face
  fillRound(ctx, r.x - 14, y - 78, 28, 24, 6, '#3a424c');
  ctx.fillStyle = '#6ee7ff';
  const eye = r.moving ? 2.6 : 3;
  ctx.beginPath();
  ctx.arc(r.x - 5 + (r.facing === -1 ? -1 : 1), y - 68, eye, 0, Math.PI * 2);
  ctx.arc(r.x + 5 + (r.facing === -1 ? -1 : 1), y - 68, eye, 0, Math.PI * 2);
  ctx.fill();

  if (r.carry) drawDish(ctx, r.x, y - 58, r.carry.dish, 0.95);
}
