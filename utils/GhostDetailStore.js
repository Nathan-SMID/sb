import { loadStore, saveStore } from "./SelfKit.js";

const STORE = "ghostlog.json";
const MAX = 200;

export function addGhost(entry) {
  const data = loadStore(STORE, { entries: [] });
  if (!Array.isArray(data.entries)) data.entries = [];
  data.entries.unshift(entry);
  data.entries = data.entries.slice(0, MAX);
  saveStore(STORE, data);
  return true;
}

export function readGhost(limit = 20) {
  const data = loadStore(STORE, { entries: [] });
  return Array.isArray(data.entries) ? data.entries.slice(0, limit) : [];
}

export function countGhost() {
  const data = loadStore(STORE, { entries: [] });
  return Array.isArray(data.entries) ? data.entries.length : 0;
}

export function clearGhost() {
  saveStore(STORE, { entries: [] });
  return true;
}

export { STORE };
