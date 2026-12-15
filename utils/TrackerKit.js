import { loadStore, saveStore } from "./SelfKit.js";

const STORE = "trackers.json";

function readAll() {
  return loadStore(STORE, { statuses: [], channels: {}, birthdays: [], birthdayChannels: {}, todos: [], journal: [] });
}

function writeAll(data) {
  saveStore(STORE, data);
  return true;
}

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function addStatus(gid, userId, tag) {
  const data = readAll();
  if (!Array.isArray(data.statuses)) data.statuses = [];
  const existing = data.statuses.find((s) => s.gid === gid && s.userId === userId);
  if (existing) {
    existing.tag = tag;
    existing.active = true;
    writeAll(data);
    return existing;
  }
  const item = { id: uid(), gid, userId, tag, active: true, lastStatus: null, changes: 0, at: Date.now() };
  data.statuses.unshift(item);
  writeAll(data);
  return item;
}

export function listStatuses(gid) {
  return readAll().statuses.filter((s) => s.gid === gid);
}

export function removeStatus(gid, id) {
  const data = readAll();
  const before = data.statuses.length;
  data.statuses = data.statuses.filter((s) => !(s.gid === gid && (s.id === id || s.userId === id)));
  writeAll(data);
  return before - data.statuses.length;
}

export function recordStatus(gid, userId, tag, status) {
  const data = readAll();
  const item = data.statuses.find((s) => s.gid === gid && s.userId === userId);
  if (!item) return null;
  item.lastStatus = status;
  item.changes = (item.changes || 0) + 1;
  item.tag = tag || item.tag;
  writeAll(data);
  return item;
}

export function bumpChannel(gid, channelId) {
  const data = readAll();
  if (!data.channels) data.channels = {};
  const key = `${gid}:${channelId}`;
  const day = new Date().toISOString().slice(0, 10);
  const entry = data.channels[key] || { gid, channelId, days: {}, total: 0 };
  entry.total = (entry.total || 0) + 1;
  entry.days[day] = (entry.days[day] || 0) + 1;
  entry.lastAt = Date.now();
  data.channels[key] = entry;
  writeAll(data);
  return entry;
}

export function listChannels(gid) {
  return Object.values(readAll().channels || {}).filter((c) => c.gid === gid).sort((a, b) => b.total - a.total);
}

export function resetChannel(gid, channelId) {
  const data = readAll();
  const key = `${gid}:${channelId}`;
  if (!data.channels?.[key]) return false;
  delete data.channels[key];
  writeAll(data);
  return true;
}

export function addBirthday(gid, userId, tag, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const data = readAll();
  if (!Array.isArray(data.birthdays)) data.birthdays = [];
  const existing = data.birthdays.find((b) => b.gid === gid && b.userId === userId);
  if (existing) {
    existing.date = date;
    existing.tag = tag;
    writeAll(data);
    return existing;
  }
  const item = { id: uid(), gid, userId, tag, date };
  data.birthdays.push(item);
  writeAll(data);
  return item;
}

export function listBirthdays(gid) {
  return readAll().birthdays.filter((b) => b.gid === gid).sort((a, b) => a.date.slice(5).localeCompare(b.date.slice(5)));
}

export function birthdaysToday(gid) {
  const day = new Date().toISOString().slice(5);
  return listBirthdays(gid).filter((b) => b.date.slice(5) === day);
}

export function setBirthdayChannel(gid, channelId) {
  const data = readAll();
  if (!data.birthdayChannels) data.birthdayChannels = {};
  data.birthdayChannels[gid] = channelId;
  writeAll(data);
  return true;
}

export function getBirthdayChannel(gid) {
  return readAll().birthdayChannels?.[gid] || null;
}

export function removeBirthday(gid, id) {
  const data = readAll();
  const before = data.birthdays.length;
  data.birthdays = data.birthdays.filter((b) => !(b.gid === gid && (b.id === id || b.userId === id)));
  writeAll(data);
  return before - data.birthdays.length;
}

export function addTodo(gid, userId, text) {
  const data = readAll();
  if (!Array.isArray(data.todos)) data.todos = [];
  const item = { id: uid(), gid, userId, text: String(text).slice(0, 400), done: false, at: Date.now() };
  data.todos.unshift(item);
  writeAll(data);
  return item;
}

export function listTodos(gid, userId = null) {
  return readAll().todos.filter((t) => t.gid === gid && (!userId || t.userId === userId));
}

export function toggleTodo(gid, id) {
  const data = readAll();
  const item = data.todos.find((t) => t.gid === gid && (t.id === id || t.id.startsWith(String(id))));
  if (!item) return null;
  item.done = !item.done;
  writeAll(data);
  return item;
}

export function removeTodo(gid, id) {
  const data = readAll();
  const before = data.todos.length;
  data.todos = data.todos.filter((t) => !(t.gid === gid && (t.id === id || t.id.startsWith(String(id)))));
  writeAll(data);
  return before - data.todos.length;
}

export function clearTodos(gid, userId) {
  const data = readAll();
  const before = data.todos.length;
  data.todos = data.todos.filter((t) => !(t.gid === gid && (!userId || t.userId === userId)));
  writeAll(data);
  return before - data.todos.length;
}

export function addJournal(gid, userId, tag, text) {
  const data = readAll();
  if (!Array.isArray(data.journal)) data.journal = [];
  const item = { id: uid(), gid, userId, tag, text: String(text).slice(0, 1200), at: Date.now() };
  data.journal.unshift(item);
  data.journal = data.journal.slice(0, 500);
  writeAll(data);
  return item;
}

export function listJournal(gid, limit = 10) {
  return (readAll().journal || []).filter((j) => j.gid === gid).slice(0, limit);
}

export function searchJournal(gid, query, limit = 10) {
  const q = String(query || "").toLocaleLowerCase("fr-FR");
  return (readAll().journal || [])
    .filter((j) => j.gid === gid && String(j.text).toLocaleLowerCase("fr-FR").includes(q))
    .slice(0, limit);
}

export function removeJournal(gid, id) {
  const data = readAll();
  const before = data.journal.length;
  data.journal = data.journal.filter((j) => !(j.gid === gid && (j.id === id || j.id.startsWith(String(id)))));
  writeAll(data);
  return before - data.journal.length;
}

export { STORE };
