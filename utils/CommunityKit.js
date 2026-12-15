import { loadStore, saveStore } from "./SelfKit.js";

const STORE = "community.json";
const NUMERIC_EMOJIS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣"];

function readAll() {
  return loadStore(STORE, { suggestions: {}, polls: {}, giveaways: {} });
}

function writeAll(data) {
  saveStore(STORE, data);
  return true;
}

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function bucket(gid, key) {
  const data = readAll();
  if (!data[key]) data[key] = {};
  if (!data[key][gid]) data[key][gid] = [];
  return { data, list: data[key][gid] };
}

export function addSuggestion(gid, entry) {
  const { data, list } = bucket(gid, "suggestions");
  const item = { id: uid(), at: Date.now(), votes: [], ...entry };
  list.unshift(item);
  data.suggestions[gid] = list.slice(0, 300);
  writeAll(data);
  return item;
}

export function listSuggestions(gid, limit = 10) {
  const { list } = bucket(gid, "suggestions");
  return list.slice(0, limit);
}

export function findSuggestion(gid, id) {
  const { list } = bucket(gid, "suggestions");
  return list.find((s) => s.id === id || s.id.startsWith(String(id))) || null;
}

export function voteSuggestion(gid, id, userId) {
  const { data, list } = bucket(gid, "suggestions");
  const item = list.find((s) => s.id === id || s.id.startsWith(String(id)));
  if (!item) return null;
  if (!Array.isArray(item.votes)) item.votes = [];
  if (item.votes.includes(userId)) {
    item.votes = item.votes.filter((v) => v !== userId);
    writeAll(data);
    return { added: false, count: item.votes.length };
  }
  item.votes.push(userId);
  writeAll(data);
  return { added: true, count: item.votes.length };
}

export function removeSuggestion(gid, id) {
  const { data, list } = bucket(gid, "suggestions");
  const next = list.filter((s) => !(s.id === id || s.id.startsWith(String(id))));
  const removed = list.length - next.length;
  data.suggestions[gid] = next;
  writeAll(data);
  return removed;
}

export function clearSuggestions(gid) {
  const { data, list } = bucket(gid, "suggestions");
  data.suggestions[gid] = [];
  writeAll(data);
  return list.length;
}

export function createPoll(gid, poll) {
  const { data, list } = bucket(gid, "polls");
  const item = {
    id: uid(),
    at: Date.now(),
    closed: false,
    votes: {},
    ...poll,
  };
  list.unshift(item);
  data.polls[gid] = list.slice(0, 150);
  writeAll(data);
  return item;
}

export function findPoll(gid, id) {
  const { list } = bucket(gid, "polls");
  return list.find((p) => p.id === id || p.id.startsWith(String(id))) || null;
}

export function listPolls(gid, limit = 10) {
  const { list } = bucket(gid, "polls");
  return list.slice(0, limit);
}

export function votePoll(gid, id, userId, choice) {
  const { data, list } = bucket(gid, "polls");
  const item = list.find((p) => p.id === id || p.id.startsWith(String(id)));
  if (!item) return { error: "sondage introuvable" };
  if (item.closed) return { error: "sondage fermé" };
  const index = Number(choice);
  if (!Number.isInteger(index) || index < 1 || index > item.options.length) {
    return { error: "choix invalide" };
  }
  if (!item.votes) item.votes = {};
  for (const [key, voters] of Object.entries(item.votes)) {
    item.votes[key] = (voters || []).filter((v) => v !== userId);
    if (!item.votes[key].length) delete item.votes[key];
  }
  const key = String(index);
  item.votes[key] = [...(item.votes[key] || []), userId];
  writeAll(data);
  return { item, choice: index };
}

export function removePollVote(gid, id, userId) {
  const { data, list } = bucket(gid, "polls");
  const item = list.find((p) => p.id === id || p.id.startsWith(String(id)));
  if (!item || !item.votes) return null;
  for (const key of Object.keys(item.votes)) {
    item.votes[key] = item.votes[key].filter((v) => v !== userId);
    if (!item.votes[key].length) delete item.votes[key];
  }
  writeAll(data);
  return item;
}

export function votePollByEmoji(gid, id, userId, emoji) {
  const index = NUMERIC_EMOJIS.indexOf(emoji);
  if (index < 0) return { error: "emoji invalide" };
  return votePoll(gid, id, userId, index + 1);
}

export function closePoll(gid, id) {
  const { data, list } = bucket(gid, "polls");
  const item = list.find((p) => p.id === id || p.id.startsWith(String(id)));
  if (!item) return null;
  item.closed = true;
  item.closedAt = Date.now();
  writeAll(data);
  return item;
}

export function pollResults(item) {
  const counts = item.options.map((_, i) => (item.votes?.[String(i + 1)] || []).length);
  const total = counts.reduce((a, b) => a + b, 0);
  return { counts, total };
}

export function createGiveaway(gid, giveaway) {
  const { data, list } = bucket(gid, "giveaways");
  const item = {
    id: uid(),
    at: Date.now(),
    closed: false,
    entries: [],
    winners: [],
    ...giveaway,
  };
  list.unshift(item);
  data.giveaways[gid] = list.slice(0, 150);
  writeAll(data);
  return item;
}

export function findGiveaway(gid, id) {
  const { list } = bucket(gid, "giveaways");
  return list.find((g) => g.id === id || g.id.startsWith(String(id))) || null;
}

export function listGiveaways(gid, limit = 10) {
  const { list } = bucket(gid, "giveaways");
  return list.slice(0, limit);
}

export function enterGiveaway(gid, id, userId) {
  const { data, list } = bucket(gid, "giveaways");
  const item = list.find((g) => g.id === id || g.id.startsWith(String(id)));
  if (!item) return null;
  if (item.closed) return { error: "giveaway terminé" };
  if (!item.entries.includes(userId)) item.entries.push(userId);
  writeAll(data);
  return { item, count: item.entries.length };
}

export function removeGiveawayEntry(gid, id, userId) {
  const { data, list } = bucket(gid, "giveaways");
  const item = list.find((g) => g.id === id || g.id.startsWith(String(id)));
  if (!item) return null;
  item.entries = item.entries.filter((u) => u !== userId);
  writeAll(data);
  return { item, count: item.entries.length };
}

function draw(entries, count) {
  const pool = [...entries];
  const picked = [];
  while (pool.length && picked.length < count) {
    const [winner] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    picked.push(winner);
  }
  return picked;
}

export function endGiveaway(gid, id, count) {
  const { data, list } = bucket(gid, "giveaways");
  const item = list.find((g) => g.id === id || g.id.startsWith(String(id)));
  if (!item) return null;
  if (item.closed && count == null) return { item, winners: item.winners, already: true };
  const winners = draw(item.entries, Math.min(count ?? item.winnersCount ?? 1, item.entries.length));
  item.closed = true;
  item.endedAt = Date.now();
  item.winners = winners;
  writeAll(data);
  return { item, winners, already: false };
}

export function rerollGiveaway(gid, id, count = 1) {
  const { data, list } = bucket(gid, "giveaways");
  const item = list.find((g) => g.id === id || g.id.startsWith(String(id)));
  if (!item) return null;
  if (!item.closed) return { error: "giveaway encore ouvert" };
  const pool = item.entries.filter((u) => !item.winners.includes(u));
  const winners = draw(pool, Math.min(count, pool.length));
  if (winners.length) item.winners.push(...winners);
  writeAll(data);
  return { item, winners };
}

export { STORE };
