// Dishes, their ingredient and which station makes them.

export const INGREDIENTS = {
  rice_cake:   { id: 'rice_cake',   label: 'Rice Cake',   color: '#f7f1e3', bin: '#cfd6dd' },
  kimbap_roll: { id: 'kimbap_roll', label: 'Kimbap Roll', color: '#2f3b2a', bin: '#c9d3c0' },
};

export const MENU = {
  tteokbokki: {
    id: 'tteokbokki', label: 'Tteokbokki', labelKo: '떡볶이',
    ingredient: 'rice_cake', station: 'pan',
    cookTime: 3.4, price: 4000,
    sauce: '#e03b25', garnish: '#2f9e44',
  },
  kimbap: {
    id: 'kimbap', label: 'Kimbap', labelKo: '김밥',
    ingredient: 'kimbap_roll', station: 'prep',
    cookTime: 2.2, price: 3000,
    sauce: '#2f3b2a', garnish: '#f4c04f',
  },
};

export const MENU_IDS = Object.keys(MENU);
export function dishOf(id) { return MENU[id]; }
