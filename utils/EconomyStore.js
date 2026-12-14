import { loadStore, saveStore } from "./SelfKit.js";

const FILE = "economy.json";

let cache = null;

function fresh() {
  return {
    balance: 0,
    bank: 0,
    xp: 0,
    level: 0,
    rep: 0,
    bio: "",
    lastDaily: 0,
    lastWeekly: 0,
    lastWork: 0,
    lastCrime: 0,
    lastRob: 0,
    inventory: {},
  };
}

export function loadEconomy() {
  if (!cache) {
    cache = loadStore(FILE, { users: {} });
    if (!cache.users || typeof cache.users !== "object") cache.users = {};
  }
  return cache;
}

export function getUser(id) {
  const db = loadEconomy();
  if (!db.users[id]) db.users[id] = fresh();
  // garantir les champs manquants
  for (const [k, v] of Object.entries(fresh())) {
    if (!(k in db.users[id])) db.users[id][k] = v;
  }
  return db.users[id];
}

export function saveEconomy() {
  saveStore(FILE, loadEconomy());
}

export function xpForNext(level) {
  return 100 * (level + 1);
}

// Ajoute de l'XP, gère les montées de niveau. Renvoie le nombre de niveaux gagnés.
export function addXP(id, amount) {
  const user = getUser(id);
  user.xp += amount;
  let gained = 0;
  while (user.xp >= xpForNext(user.level)) {
    user.xp -= xpForNext(user.level);
    user.level++;
    gained++;
  }
  return gained;
}

export function formatMoney(n) {
  return Number(n || 0).toLocaleString("fr-FR");
}

export function topUsers(limit = 10) {
  const db = loadEconomy();
  return Object.entries(db.users)
    .map(([id, u]) => ({ id, ...u }))
    .sort((a, b) => (b.balance + b.bank) - (a.balance + a.bank))
    .slice(0, limit);
}

// Catalogue de la boutique
export const SHOP = {
  cafe: { name: "Café", price: 50, desc: "Un petit boost de moral" },
  pizza: { name: "Pizza", price: 150, desc: "Restaure l'énergie" },
  fleur: { name: "Fleur", price: 100, desc: "Un cadeau simple" },
  diamant: { name: "Diamant", price: 1000, desc: "Objet précieux" },
  couronne: { name: "Couronne", price: 5000, desc: "Symbole de richesse" },
  fusee: { name: "Fusée", price: 10000, desc: "Objet de collection rare" },
};

export function addItem(id, itemKey, qty = 1) {
  const user = getUser(id);
  user.inventory[itemKey] = (user.inventory[itemKey] || 0) + qty;
  return user.inventory[itemKey];
}

export function removeItem(id, itemKey, qty = 1) {
  const user = getUser(id);
  const have = user.inventory[itemKey] || 0;
  if (have < qty) return false;
  user.inventory[itemKey] = have - qty;
  if (user.inventory[itemKey] <= 0) delete user.inventory[itemKey];
  return true;
}
