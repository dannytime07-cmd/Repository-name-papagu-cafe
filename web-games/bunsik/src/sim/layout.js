// Fixed world layout. The world is 1280x720 and the camera never moves, so
// world coordinates and design coordinates are the same thing.

export const WORLD_W = 1280;
export const WORLD_H = 720;

export const ENTRANCE = { x: 1215, y: 668 };
export const EXIT = { x: 1320, y: 700 };
export const TAKEAWAY = { x: 1090, y: 300 };
// Self-order screen, just inside the door.
export const KIOSK = { x: 1110, y: 598 };

const TABLE_X = [250, 470, 690, 910];
const TABLE_Y = 500;

export const TABLES = TABLE_X.map((x, i) => ({
  id: i,
  x,
  y: TABLE_Y,
  seats: [
    { x: x - 54, y: TABLE_Y - 26 },
    { x: x + 54, y: TABLE_Y - 26 },
    { x,         y: TABLE_Y + 58 },
  ],
}));

export const TOTAL_SEATS = TABLES.reduce((n, t) => n + t.seats.length, 0);

// People take the nearest free table to the door, not the far corner, so they
// stop crossing the whole shop and burning their own patience on the walk.
const TABLES_BY_DOOR = [...TABLES].sort(
  (a, b) => Math.hypot(a.x - ENTRANCE.x, a.y - ENTRANCE.y)
          - Math.hypot(b.x - ENTRANCE.x, b.y - ENTRANCE.y),
);

// The tables currently open, nearest the door first.
export function openTables(tableCount = TABLES.length) {
  return TABLES_BY_DOOR.slice(0, tableCount);
}

// Finds a table with enough free seats for a party of `size`.
export function claimSeats(occupancy, size, tableCount = TABLES.length) {
  for (const table of openTables(tableCount)) {
    const free = table.seats
      .map((_, i) => `${table.id}:${i}`)
      .filter((key) => !occupancy.has(key));
    if (free.length >= size) {
      free.length = size;
      return free;
    }
  }
  return null;
}

export function seatPos(key) {
  const [t, s] = key.split(':').map(Number);
  return TABLES[t].seats[s];
}
