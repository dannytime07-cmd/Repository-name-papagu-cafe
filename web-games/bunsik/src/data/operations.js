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
    labelKo: '직접 주문 받기',
    hint: 'Costs you time. People like it.',
    hintKo: '손이 묶인다. 대신 손님이 좋아한다.',
    cost: 0,
    needsVisit: true,     // somebody has to walk over before they can order
    satisfaction: 1.06,
  },
  kiosk: {
    id: 'kiosk',
    label: 'Install An Order Kiosk',
    labelKo: '주문 키오스크 놓기',
    hint: 'Frees your hands. Some people struggle with it.',
    hintKo: '손이 풀린다. 못 다루는 손님도 있다.',
    cost: 24000,
    needsVisit: false,
    satisfaction: 0.96,
  },
};

export const PAY_MODES = {
  inperson: {
    id: 'inperson',
    label: 'Take Payment Yourself',
    labelKo: '직접 계산하기',
    hint: 'They hold the table until you come. Tips are better.',
    hintKo: '올 때까지 자리를 잡고 있다. 대신 팁이 낫다.',
    cost: 0,
    needsVisit: true,
    tipMult: 1,
    unpaidAfter: 22,      // seconds before they give up waiting and walk out
  },
  kiosk: {
    id: 'kiosk',
    label: 'Install A Payment Kiosk',
    labelKo: '결제 키오스크 놓기',
    hint: 'They pay and go. Almost nobody tips a machine.',
    hintKo: '내고 바로 나간다. 기계에 팁 주는 사람은 거의 없다.',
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
  labelKo: '알바 쓰기',
  hint: 'Serves and takes orders. Paid every day.',
  hintKo: '주문도 받고 서빙도 한다. 일당은 매일 나간다.',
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
  labelKo: '서빙 로봇 들이기',
  hint: 'Big cost once, cheap after. It only carries food.',
  hintKo: '한 번 크게 들고 그 뒤로는 싸다. 나르기만 한다.',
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
