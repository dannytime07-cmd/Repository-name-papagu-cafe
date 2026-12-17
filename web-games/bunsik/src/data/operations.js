// How the shop is run. These are the choices that make the game a rehearsal
// for opening a real place: every one of them trades money for time, or a
// one-off cost for a cost that comes back every single day.
//
// Nothing here is strictly better than its alternative. People pay more when a
// person serves them; machines never go home.

export const ORDER_MODES = {
  inperson: {
    id: 'inperson',
    label: 'Take Orders Yourself',
    hint: 'Costs you time. People like it.',
    cost: 0,
    needsVisit: true,     // somebody has to walk over before they can order
    satisfaction: 1.06,
  },
  kiosk: {
    id: 'kiosk',
    label: 'Install An Order Kiosk',
    hint: 'Frees your hands. Some people struggle with it.',
    cost: 24000,
    needsVisit: false,
    satisfaction: 0.96,
  },
};

export const PAY_MODES = {
  inperson: {
    id: 'inperson',
    label: 'Take Payment Yourself',
    hint: 'They hold the table until you come. Tips are better.',
    cost: 0,
    needsVisit: true,
    tipMult: 1,
    unpaidAfter: 22,      // seconds before they give up waiting and walk out
  },
  kiosk: {
    id: 'kiosk',
    label: 'Install A Payment Kiosk',
    hint: 'They pay and go. Almost nobody tips a machine.',
    cost: 19000,
    needsVisit: false,
    tipMult: 0.4,
    unpaidAfter: Infinity,
  },
};

// A person. Cheap to take on, and then they are paid every day whether the
// shop was busy or not.
export const STAFF = {
  id: 'staff',
  label: 'Hire A Part-Timer',
  hint: 'Serves and takes orders. Paid every day.',
  hireCost: 5000,
  dailyWage: 11000,
  max: 3,
  speed: 158,
  canTakeOrders: true,
  canCollect: true,
};

// A machine. A lot of money once, then almost nothing. It only carries food,
// and older customers notice.
export const ROBOT = {
  id: 'robot',
  label: 'Buy A Serving Robot',
  hint: 'Big cost once, cheap after. It only carries food.',
  cost: 52000,
  dailyUpkeep: 1400,
  max: 2,
  speed: 124,
  canTakeOrders: false,
  canCollect: false,
};

export function dismissLabel(n) {
  return n > 0 ? 'Let A Part-Timer Go' : null;
}
