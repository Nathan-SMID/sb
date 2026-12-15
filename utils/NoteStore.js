import { loadStore, saveStore } from "./SelfKit.js";

const FILE = "notes.json";

let cache = null;

function db() {
  if (!cache) {
    cache = loadStore(FILE, { users: {} });
    if (!cache.users || typeof cache.users !== "object") cache.users = {};
  }
  return cache;
}

function bucket(userId) {
  const data = db();
  if (!Array.isArray(data.users[userId])) data.users[userId] = [];
  return data.users[userId];
}

export function addNote(userId, text, tag = "") {
  const list = bucket(userId);
  const id = list.reduce((max, n) => Math.max(max, n.id), 0) + 1;
  const note = { id, text: String(text).slice(0, 1800), tag, createdAt: Date.now() };
  list.push(note);
  saveStore(FILE, db());
  return note;
}

export function listNotes(userId) {
  return [...bucket(userId)].sort((a, b) => b.id - a.id);
}

export function getNote(userId, id) {
  return bucket(userId).find(n => n.id === Number(id)) || null;
}

export function deleteNote(userId, id) {
  const list = bucket(userId);
  const index = list.findIndex(n => n.id === Number(id));
  if (index === -1) return false;
  list.splice(index, 1);
  saveStore(FILE, db());
  return true;
}

export function searchNotes(userId, query) {
  const q = String(query).toLowerCase();
  return listNotes(userId).filter(
    n => n.text.toLowerCase().includes(q) || (n.tag || "").toLowerCase().includes(q)
  );
}

export function countNotes(userId) {
  return bucket(userId).length;
}

export function clearNotes(userId) {
  const data = db();
  const count = bucket(userId).length;
  data.users[userId] = [];
  saveStore(FILE, data);
  return count;
}
