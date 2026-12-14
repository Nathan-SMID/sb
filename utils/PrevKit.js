import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), "data");
const HISTORY_FILE = "prev-names.json";
const STALK_FILE = "stalkall.json";
const MAX_PER_BUCKET = 200;
const MAX_SESSIONS = 100;

function load(name, fallback) {
  try {
    const raw = fs.readFileSync(path.join(DIR, name), "utf8") || "{}";
    return { ...fallback, ...JSON.parse(raw) };
  } catch (e) {
    return { ...fallback };
  }
}

function save(name, data) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, name), JSON.stringify(data, null, 2));
  return true;
}

function ensureUser(data, id) {
  if (!data.users) data.users = {};
  if (!data.users[id]) {
    data.users[id] = { usernames: [], displays: [], serverNames: {} };
  }
  const user = data.users[id];
  if (!Array.isArray(user.usernames)) user.usernames = [];
  if (!Array.isArray(user.displays)) user.displays = [];
  if (!user.serverNames || typeof user.serverNames !== "object") user.serverNames = {};
  return user;
}

function add(bucket, value, stamp, guildId = null) {
  const clean = String(value || "").trim();
  if (!clean) return false;
  const last = bucket[bucket.length - 1];
  if (last && last.value === clean) return false;
  bucket.push({ value: clean, date: stamp || new Date().toISOString(), ...(guildId ? { guildId } : {}) });
  if (bucket.length > MAX_PER_BUCKET) bucket.shift();
  return true;
}

export function recordUsername(userId, value, date) {
  if (!userId) return false;
  const data = load(HISTORY_FILE, { users: {} });
  const user = ensureUser(data, userId);
  const changed = add(user.usernames, value, date);
  if (changed) save(HISTORY_FILE, data);
  return changed;
}

export function recordDisplay(userId, value, date) {
  if (!userId) return false;
  const data = load(HISTORY_FILE, { users: {} });
  const user = ensureUser(data, userId);
  const changed = add(user.displays, value, date);
  if (changed) save(HISTORY_FILE, data);
  return changed;
}

export function recordServerName(userId, guildId, value, date) {
  if (!userId || !guildId) return false;
  const data = load(HISTORY_FILE, { users: {} });
  const user = ensureUser(data, userId);
  if (!user.serverNames[guildId]) user.serverNames[guildId] = [];
  const changed = add(user.serverNames[guildId], value, date, guildId);
  if (changed) save(HISTORY_FILE, data);
  return changed;
}

export function snapshotUser(client, userId) {
  if (!userId) return false;
  const data = load(HISTORY_FILE, { users: {} });
  const user = ensureUser(data, userId);
  const stamp = new Date().toISOString();
  let changed = false;
  const discordUser = client.users?.cache?.get(userId);
  if (discordUser) {
    changed = add(user.usernames, discordUser.username, stamp) || changed;
    changed = add(user.displays, discordUser.displayName || discordUser.globalName || discordUser.username, stamp) || changed;
  }
  for (const guild of client.guilds?.cache?.values() || []) {
    const member = guild.members?.cache?.get(userId);
    if (!member?.nickname) continue;
    if (!user.serverNames[guild.id]) user.serverNames[guild.id] = [];
    changed = add(user.serverNames[guild.id], member.nickname, stamp, guild.id) || changed;
  }
  if (changed) save(HISTORY_FILE, data);
  return changed;
}

export function getHistory(userId) {
  const data = load(HISTORY_FILE, { users: {} });
  const user = data.users?.[userId] || {};
  const usernames = Array.isArray(user.usernames) ? user.usernames : [];
  const displays = Array.isArray(user.displays) ? user.displays : [];
  const serverNames = Object.entries(user.serverNames || {}).flatMap(([guildId, entries]) =>
    (Array.isArray(entries) ? entries : []).map(entry => ({ ...entry, guildId }))
  );
  return { usernames, displays, serverNames };
}

export function historyCounts() {
  const data = load(HISTORY_FILE, { users: {} });
  const counts = { prevname: 0, prevdisplay: 0, prevserv: 0 };
  for (const user of Object.values(data.users || {})) {
    if (user.usernames?.length) counts.prevname++;
    if (user.displays?.length) counts.prevdisplay++;
    if (Object.keys(user.serverNames || {}).length) counts.prevserv++;
  }
  return counts;
}

export function formatEntries(entries, limit, label = "") {
  const sorted = [...entries]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, Math.min(Math.max(Number(limit) || 20, 1), 100));
  if (!sorted.length) return null;
  return sorted.map(entry => {
    const date = String(entry.date || "").slice(0, 16).replace("T", " ");
    const where = entry.guildId ? ` · serveur \`${entry.guildId}\`` : "";
    const prefix = label ? `${label} — ` : "";
    return `> \`${date}\` — ${prefix}\`${entry.value}\`${where}`;
  }).join("\n");
}

export function getStalkSessions() {
  const data = load(STALK_FILE, { sessions: [] });
  return Array.isArray(data.sessions) ? data.sessions : [];
}

export function addStalkSession(channelId, userId) {
  if (!channelId || !userId) return false;
  const data = load(STALK_FILE, { sessions: [] });
  const sessions = Array.isArray(data.sessions) ? data.sessions : [];
  if (sessions.some(session => session.channelId === channelId && session.userId === userId)) return false;
  sessions.push({ channelId, userId, startedAt: new Date().toISOString() });
  data.sessions = sessions.slice(-MAX_SESSIONS);
  save(STALK_FILE, data);
  return true;
}

export function removeStalkSession(channelId, userId) {
  const data = load(STALK_FILE, { sessions: [] });
  const sessions = Array.isArray(data.sessions) ? data.sessions : [];
  const kept = sessions.filter(session => !(session.channelId === channelId && (!userId || session.userId === userId)));
  const removed = sessions.length - kept.length;
  if (removed) {
    data.sessions = kept;
    save(STALK_FILE, data);
  }
  return removed;
}
