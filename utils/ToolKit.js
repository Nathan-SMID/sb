import fs from "fs";
import path from "path";
import { cleanId, durationMs, loadStore, saveStore } from "./SelfKit.js";
import { robApi } from "./RobKit.js";

const FILE = "utility.json";
const DIR = path.join(process.cwd(), "data", "backup", "dm-archive");
const timers = new Map();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function fallback() {
  return { counters: {}, rcounters: {}, gcrenames: {}, repeats: {}, massreact: {} };
}

export function loadUtility() {
  const data = loadStore(FILE, fallback());
  for (const key of Object.keys(fallback())) if (!data[key]) data[key] = {};
  return data;
}

export function saveUtility(data) {
  return saveStore(FILE, data);
}

export function setTimer(key, ms, run) {
  if (timers.has(key)) clearInterval(timers.get(key));
  timers.set(key, setInterval(() => Promise.resolve(run()).catch(() => {}), Math.max(Number(ms) || 1000, 200)));
  return true;
}

export function clearTimer(key) {
  const timer = timers.get(key);
  if (timer) clearInterval(timer);
  timers.delete(key);
  return true;
}

export function stopAllUtilityTimers() {
  for (const timer of timers.values()) clearInterval(timer);
  timers.clear();
  return true;
}

export function resolveTarget(client, message, arg) {
  const mention = message.mentions?.channels?.first?.() || message.mentions?.users?.first?.();
  if (mention) return mention.id;
  const raw = String(arg || "");
  const link = /discord(?:app)?\.com\/channels\/\d+\/(\d{15,20})/.exec(raw);
  if (link) return link[1];
  const id = cleanId(raw);
  if (!id) return message.channel.id;
  if (client.channels?.cache?.get(id)) return id;
  const user = client.users?.cache?.get(id);
  return user?.dmChannel?.id || id;
}

export function parseDelay(raw, fallbackMs = 5000) {
  const value = durationMs(raw);
  return value > 0 ? Math.max(value, 200) : fallbackMs;
}

async function channelOf(client, channelId) {
  try {
    const cached = client.channels?.cache?.get(channelId);
    if (cached) return cached;
    return await client.channels?.fetch?.(channelId).catch(() => null);
  } catch (e) {
    return null;
  }
}

export function startCounter(client, channelId, delayMs = 5000) {
  const data = loadUtility();
  const current = data.counters[channelId] || { value: 0 };
  data.counters[channelId] = { value: current.value || 0, delay: delayMs, enabled: true };
  saveUtility(data);
  setTimer(`counter:${channelId}`, delayMs, async () => {
    const store = loadUtility();
    const entry = store.counters[channelId];
    if (!entry?.enabled) return clearTimer(`counter:${channelId}`);
    entry.value = (entry.value || 0) + 1;
    saveUtility(store);
    const channel = await channelOf(client, channelId);
    if (channel?.send) await channel.send(String(entry.value)).catch(() => {});
  });
  return true;
}

export function stopCounter(channelId) {
  const data = loadUtility();
  if (data.counters[channelId]) data.counters[channelId].enabled = false;
  saveUtility(data);
  return clearTimer(`counter:${channelId}`);
}

export function startRCounter(client, channelId, start, end, delayMs = 5000) {
  const data = loadUtility();
  data.rcounters[channelId] = { value: start, start, end, delay: delayMs, enabled: true };
  saveUtility(data);
  setTimer(`rcounter:${channelId}`, delayMs, async () => {
    const store = loadUtility();
    const entry = store.rcounters[channelId];
    if (!entry?.enabled) return clearTimer(`rcounter:${channelId}`);
    const channel = await channelOf(client, channelId);
    if (channel?.send) await channel.send(String(entry.value)).catch(() => {});
    const step = entry.end >= entry.start ? 1 : -1;
    if ((step > 0 && entry.value >= entry.end) || (step < 0 && entry.value <= entry.end)) {
      entry.enabled = false;
      saveUtility(store);
      return clearTimer(`rcounter:${channelId}`);
    }
    entry.value += step;
    saveUtility(store);
  });
  return true;
}

export function stopRCounter(channelId) {
  const data = loadUtility();
  if (data.rcounters[channelId]) data.rcounters[channelId].enabled = false;
  saveUtility(data);
  return clearTimer(`rcounter:${channelId}`);
}

export function startGcRename(client, channelId, name, delayMs = 10000) {
  const data = loadUtility();
  const current = data.gcrenames[channelId] || { value: 0 };
  data.gcrenames[channelId] = { name, value: current.value || 0, delay: delayMs, enabled: true };
  saveUtility(data);
  setTimer(`gcrename:${channelId}`, delayMs, async () => {
    const store = loadUtility();
    const entry = store.gcrenames[channelId];
    if (!entry?.enabled) return clearTimer(`gcrename:${channelId}`);
    entry.value = (entry.value || 0) + 1;
    saveUtility(store);
    const channel = await channelOf(client, channelId);
    try { await channel?.setName?.(`${entry.name} ${entry.value}`); } catch (e) {}
  });
  return true;
}

export function stopGcRename(channelId) {
  const data = loadUtility();
  if (data.gcrenames[channelId]) data.gcrenames[channelId].enabled = false;
  saveUtility(data);
  return clearTimer(`gcrename:${channelId}`);
}

export function addRepeat(channelId, text, userId = null, targetChannelId = null) {
  const data = loadUtility();
  data.repeats[channelId] = { text: String(text).slice(0, 1900), userId, targetChannelId: targetChannelId || channelId };
  saveUtility(data);
  return true;
}

export function removeRepeat(channelId) {
  const data = loadUtility();
  const existed = !!data.repeats[channelId];
  delete data.repeats[channelId];
  saveUtility(data);
  return existed;
}

export function addMassReact(channelId, emoji) {
  const data = loadUtility();
  data.massreact[channelId] = { emoji };
  saveUtility(data);
  return true;
}

export function removeMassReact(channelId) {
  const data = loadUtility();
  const existed = !!data.massreact[channelId];
  delete data.massreact[channelId];
  saveUtility(data);
  return existed;
}

export function startUtilityAutomation(client) {
  const data = loadUtility();
  for (const [channelId, entry] of Object.entries(data.counters)) {
    if (entry.enabled) startCounter(client, channelId, entry.delay || 5000);
  }
  for (const [channelId, entry] of Object.entries(data.rcounters)) {
    if (entry.enabled) startRCounter(client, channelId, entry.value ?? entry.start, entry.end, entry.delay || 5000);
  }
  for (const [channelId, entry] of Object.entries(data.gcrenames)) {
    if (entry.enabled) startGcRename(client, channelId, entry.name, entry.delay || 10000);
  }
  return true;
}

export async function fetchMessages(client, channelId, { before, after, around, limit = 100 } = {}) {
  const query = [`limit=${Math.min(Math.max(Number(limit) || 100, 1), 100)}`];
  if (before) query.push(`before=${encodeURIComponent(before)}`);
  if (after) query.push(`after=${encodeURIComponent(after)}`);
  if (around) query.push(`around=${encodeURIComponent(around)}`);
  const response = await robApi(client, "GET", `/channels/${channelId}/messages?${query.join("&")}`);
  if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
  return Array.isArray(response.data) ? response.data : [];
}

export async function searchTabs(client, params = {}) {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  const response = await robApi(client, "GET", `/users/@me/search/tabs?${query}`);
  if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
  return response.data || {};
}

export function extractSearchMessages(data) {
  const buckets = [data?.messages, data?.results, data?.hits, data?.threads];
  const messages = [];
  for (const bucket of buckets) {
    if (!bucket) continue;
    const values = Array.isArray(bucket) ? bucket : Object.values(bucket);
    for (const value of values) {
      const message = value?.message || value;
      if (message?.id && message?.channel_id) messages.push(message);
    }
  }
  const seen = new Set();
  return messages.filter(message => {
    if (seen.has(message.id)) return false;
    seen.add(message.id);
    return true;
  });
}

export function archiveDir() {
  fs.mkdirSync(DIR, { recursive: true });
  return DIR;
}

export function writeTsv(file, headers, rows) {
  archiveDir();
  const target = path.join(DIR, file);
  const escape = value => String(value ?? "").replace(/[\t\r\n]/g, " ").slice(0, 500);
  const lines = [headers.join("\t"), ...rows.map(row => row.map(escape).join("\t"))];
  fs.writeFileSync(target, `${lines.join("\n")}\n`, "utf8");
  return target;
}

export { cleanId, durationMs, sleep };
