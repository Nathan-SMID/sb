import { loadStore, saveStore } from "./SelfKit.js";

const STORE = "messagelog.json";
const MAX = 250;

export function addMessageLog(entry) {
  const data = loadStore(STORE, { events: [] });
  if (!Array.isArray(data.events)) data.events = [];
  data.events.unshift(entry);
  data.events = data.events.slice(0, MAX);
  saveStore(STORE, data);
  return true;
}

export function readMessageLog() {
  const data = loadStore(STORE, { events: [] });
  return Array.isArray(data.events) ? data.events : [];
}

export { STORE };
