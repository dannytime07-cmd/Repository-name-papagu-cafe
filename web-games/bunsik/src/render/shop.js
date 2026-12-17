// The shop itself: floor, kitchen line, tables, counters.
// Drawn from shapes for now; each of these is a seam where an image can drop in
// later without touching the simulation.

import { fillRound, circle, groundShadow, text, meter } from './draw.js';
import { TABLES, TAKEAWAY, ENTRANCE, WORLD_W, WORLD_H, openTables } from '../sim/layout.js';
import { INGREDIENTS, MENU } from '../data/menu.js';
import { FULL_SHOP, isOpen, cookTimeOf } from '../sim/kitchen.js';
import { drawDish } from './character.js';

export function drawFloor(ctx) {
  // wall
  ctx.fillStyle = '#f0e2d0';
  ctx.fillRect(0, 0, WORLD_W, 170);
  ctx.fillStyle = '#e2cdb4';
  for (let x = 0; x < WORLD_W; x += 64) ctx.fillRect(x, 0, 2, 170);
  for (let y = 0; y < 170; y += 48) ctx.fillRect(0, y, WORLD_W, 2);
  ctx.fillStyle = '#c0442f';
  ctx.fillRect(0, 150, WORLD_W, 22);

  // floor
  ctx.fillStyle = '#e8ddcb';
  ctx.fillRect(0, 172, WORLD_W, WORLD_H - 172);
  ctx.fillStyle = 'rgba(160,140,115,.22)';
  for (let y = 172; y < WORLD_H; y += 56) ctx.fillRect(0, y, WORLD_W, 2);
  for (let x = 0; x < WORLD_W; x += 56) ctx.fillRect(x, 172, 2, WORLD_H - 172);

  // entrance mat
  fillRound(ctx, ENTRANCE.x - 70, ENTRANCE.y - 34, 150, 70, 10, 'rgba(192,68,47,.18)');
}

export function drawKitchen(ctx, kitchen, d = FULL_SHOP) {
  // counter slab running along the kitchen line
  fillRound(ctx, 120, 196, 760, 86, 14, '#b9c2c9');
  fillRound(ctx, 120, 196, 760, 16, 8, '#d7dee3');

  for (const bin of kitchen.bins) {
    const ing = INGREDIENTS[bin.ingredient];
    if (!isOpen(d, bin.dish)) { drawShuttered(ctx, bin.x, bin.y, 68); continue; }
    groundShadow(ctx, bin.x, bin.y + 30, 34, 8);
    fillRound(ctx, bin.x - 32, bin.y - 26, 64, 54, 8, ing.bin);
    for (let i = 0; i < 4; i++) {
      fillRound(ctx, bin.x - 22 + i * 12, bin.y - 20, 8, 26, 4, ing.color);
    }
    fillRound(ctx, bin.x - 34, bin.y - 32, 68, 12, 6, '#9aa6ae');
  }

  for (const st of kitchen.stations) {
    const dish = MENU[st.dish];
    if (!isOpen(d, st.dish)) { drawShuttered(ctx, st.x, st.y, 92); continue; }
    groundShadow(ctx, st.x, st.y + 32, 44, 9);
    fillRound(ctx, st.x - 44, st.y - 28, 88, 60, 9, '#8e9aa3');
    fillRound(ctx, st.x - 38, st.y - 24, 76, 40, 6, st.loaded > 0 ? dish.sauce : '#3f4750');

    if (st.loaded > 0) {
      const t = st.progress / cookTimeOf(st.dish, d);
      meter(ctx, st.x - 34, st.y + 20, 68, 7, t, '#ffd166');
      // steam
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 3; i++) {
        const p = (performance.now() / 700 + i * 0.33) % 1;
        ctx.globalAlpha = (1 - p) * 0.5;
        circle(ctx, st.x - 16 + i * 16, st.y - 30 - p * 26, 5 + p * 4, 'rgba(255,255,255,.7)');
      }
      ctx.globalAlpha = 1;
    }
    if (st.loaded > 1) {
      text(ctx, `+${st.loaded - 1}`, st.x + 34, st.y - 30, { size: 15, color: '#fff', stroke: '#2b2b33', align: 'center' });
    }

    // finished plates waiting on the pass
    st.output.forEach((o, i) => {
      drawDish(ctx, st.x - 26 + i * 26, st.y + 44, MENU[o.dish], 0.95);
    });
    if (st.output.length >= d.outputCap) {
      text(ctx, 'FULL', st.x, st.y - 36, { size: 14, color: '#ffd166', stroke: '#2b2b33', align: 'center' });
    }
  }

  // takeaway counter
  if (!d.takeaway) { drawShuttered(ctx, TAKEAWAY.x, TAKEAWAY.y, 108); return; }
  groundShadow(ctx, TAKEAWAY.x, TAKEAWAY.y + 34, 50, 10);
  fillRound(ctx, TAKEAWAY.x - 52, TAKEAWAY.y - 30, 104, 64, 10, '#a8b4bd');
  fillRound(ctx, TAKEAWAY.x - 52, TAKEAWAY.y - 30, 104, 14, 7, '#c6d0d7');
  text(ctx, 'TAKEAWAY', TAKEAWAY.x, TAKEAWAY.y + 50, {
    size: 13, color: '#6b5a4a', align: 'center', weight: 700,
  });
}

// Equipment the shop has not bought yet: present, but shuttered.
function drawShuttered(ctx, x, y, w) {
  fillRound(ctx, x - w / 2, y - 28, w, 58, 9, 'rgba(120,112,100,.3)');
  ctx.save();
  ctx.strokeStyle = 'rgba(90,84,74,.45)';
  ctx.lineWidth = 4;
  ctx.setLineDash([9, 7]);
  ctx.strokeRect(x - w / 2, y - 28, w, 58);
  ctx.restore();
}

// Stools sit under everyone, so they are drawn before the depth-sorted pass.
export function drawStools(ctx, d = FULL_SHOP) {
  for (const t of openTables(d.tableCount)) {
    groundShadow(ctx, t.x, t.y + 34, 64, 12);
    for (const s of t.seats) {
      groundShadow(ctx, s.x, s.y + 12, 16, 5);
      circle(ctx, s.x, s.y + 4, 15, '#c0442f');
      circle(ctx, s.x, s.y + 1, 15, '#d8543d');
    }
  }
}

// Table tops join the depth sort so people behind a table are partly hidden by
// it and people in front of it are drawn over it.
export function drawTableTop(ctx, t) {
  fillRound(ctx, t.x - 58, t.y - 30, 116, 62, 10, '#d9a05b');
  fillRound(ctx, t.x - 58, t.y - 30, 116, 12, 6, '#e8b672');
}
