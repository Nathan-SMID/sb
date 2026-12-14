import { loadStore, saveStore } from "./SelfKit.js";

const FILE = "servers.json";
let cache = null;

export function loadServers() {
  if (!cache) {
    cache = loadStore(FILE, { guilds: {} });
    if (!cache.guilds || typeof cache.guilds !== "object") cache.guilds = {};
  }
  return cache;
}

export function getGuildConfig(id) {
  const db = loadServers();
  if (!db.guilds[id]) {
    db.guilds[id] = { autorole: null, welcome: null, tickets: null, reactionroles: [] };
  }
  const g = db.guilds[id];
  if (!Array.isArray(g.reactionroles)) g.reactionroles = [];
  return g;
}

export function saveServers() {
  saveStore(FILE, loadServers());
}
