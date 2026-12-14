import { loadStore, saveStore } from "./SelfKit.js";

const FILE = "reminders.json";

let cache = null;

export function loadReminders() {
  if (!cache) {
    cache = loadStore(FILE, { items: [], nextId: 1 });
    if (!Array.isArray(cache.items)) cache.items = [];
    if (!Number.isFinite(cache.nextId)) cache.nextId = 1;
  }
  return cache;
}

export function saveReminders() {
  saveStore(FILE, loadReminders());
}

export function addReminder({ userId, channelId, guildId, text, dueAt }) {
  const db = loadReminders();
  const id = db.nextId++;
  db.items.push({
    id,
    userId,
    channelId,
    guildId: guildId || null,
    text,
    dueAt,
    createdAt: Date.now(),
  });
  saveReminders();
  return id;
}

export function listReminders(userId) {
  const db = loadReminders();
  return db.items
    .filter(r => !userId || r.userId === userId)
    .sort((a, b) => a.dueAt - b.dueAt);
}

export function cancelReminder(userId, id) {
  const db = loadReminders();
  const idx = db.items.findIndex(r => r.id === id && r.userId === userId);
  if (idx === -1) return false;
  const [removed] = db.items.splice(idx, 1);
  saveReminders();
  return removed;
}

export function dueReminders(now = Date.now()) {
  const db = loadReminders();
  const due = db.items.filter(r => r.dueAt <= now);
  if (due.length) {
    const ids = new Set(due.map(r => r.id));
    db.items = db.items.filter(r => !ids.has(r.id));
    saveReminders();
  }
  return due;
}

export function formatDelay(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const parts = [];
  if (d) parts.push(`${d}j`);
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (!d && !h) parts.push(`${m}m`);
  if (!d && !h && !m) parts.push(`${s}s`);
  return parts.join(" ");
}
