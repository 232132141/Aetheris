/* AETHERIS — estado (carrinho, favoritos) persistido em localStorage */
const Store = (() => {
  const KEY = 'aetheris:v1';
  const FREE_SHIP = 999;
  let state = { cart: [], favs: [] };
  try { state = Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  // remove itens que não existem mais no catálogo
  state.cart = state.cart.filter((i) => byId(i.id));
  state.favs = state.favs.filter((id) => byId(id));

  const subs = new Set();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    subs.forEach((fn) => fn(state));
  };

  return {
    FREE_SHIP,
    get cart() { return state.cart; },
    get favs() { return state.favs; },
    subscribe(fn) { subs.add(fn); fn(state); },
    add(id, qty = 1) {
      const item = state.cart.find((i) => i.id === id);
      if (item) item.qty = Math.min(item.qty + qty, 10);
      else state.cart.push({ id, qty: Math.min(qty, 10) });
      save();
    },
    setQty(id, qty) {
      const item = state.cart.find((i) => i.id === id);
      if (!item) return;
      if (qty <= 0) state.cart = state.cart.filter((i) => i.id !== id);
      else item.qty = Math.min(qty, 10);
      save();
    },
    remove(id) { state.cart = state.cart.filter((i) => i.id !== id); save(); },
    clear() { state.cart = []; save(); },
    count() { return state.cart.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return state.cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0); },
    isFav(id) { return state.favs.includes(id); },
    toggleFav(id) {
      const on = !state.favs.includes(id);
      state.favs = on ? [...state.favs, id] : state.favs.filter((f) => f !== id);
      save();
      return on;
    },
  };
})();
