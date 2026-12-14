import fs from "fs";
import path from "path";
import { loadStore, saveStore } from "./SelfKit.js";

const DIR = path.join(process.cwd(), "data");
const FILE = "troll.json";
const timers = new Map();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function fallback() {
  return {
    autodelete: {},
    boude: { enabled: false, until: 0 },
    gifmode: { enabled: false, channels: [] },
    trollai: {
      enabled: false,
      aggressiveness: 1,
      mp: true,
      group: true,
      server: false,
      channel: false,
      ignoreBots: true,
    },
    trollusers: {},
    follow: { targetId: null, active: false },
    laisse: {},
    lockuser: {},
  };
}

export function loadTroll() {
  const data = loadStore(FILE, fallback());
  for (const key of Object.keys(fallback())) if (data[key] === undefined) data[key] = fallback()[key];
  if (!data.trollai) data.trollai = fallback().trollai;
  return data;
}

export function saveTroll(data) {
  return saveStore(FILE, data);
}

export function setIntervalKey(key, ms, fn) {
  if (timers.has(key)) clearInterval(timers.get(key));
  const id = setInterval(() => Promise.resolve(fn()).catch(() => {}), Math.max(Number(ms) || 1000, 500));
  timers.set(key, id);
  return id;
}

export function clearIntervalKey(key) {
  const id = timers.get(key);
  if (id) clearInterval(id);
  timers.delete(key);
  return true;
}

export async function fetchChannelSafe(client, channelId) {
  try {
    const cached = client.channels?.cache?.get(channelId);
    if (cached) return cached;
    return await client.channels?.fetch?.(channelId).catch(() => null);
  } catch (e) {
    return null;
  }
}

export async function moveMemberTo(client, guildId, userId, voiceChannelId) {
  const guild = client.guilds?.cache?.get(guildId) || await client.guilds?.fetch?.(guildId).catch(() => null);
  if (!guild) throw new Error("Serveur introuvable");
  const member = guild.members?.cache?.get(userId) || await guild.members?.fetch?.(userId).catch(() => null);
  if (!member) throw new Error("Membre introuvable");
  if (!member.voice?.channelId) throw new Error("Membre pas en vocal");
  await member.voice.setChannel(voiceChannelId);
  return member.voice.channelId;
}

export function randomFrom(list) {
  if (!Array.isArray(list) || !list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}

export function isDmLike(channel) {
  const type = channel?.type;
  return type === "DM" || type === 1 || type === "dm";
}

export function isGroupLike(channel) {
  const type = channel?.type;
  return type === "GROUP_DM" || type === 3 || type === "group_dm";
}

export async function deleteAfter(client, channelId, messageId, delayMs) {
  const wait = Math.min(Math.max(Number(delayMs) || 0, 0), 24 * 60 * 60 * 1000);
  setTimeout(async () => {
    try {
      const channel = await fetchChannelSafe(client, channelId);
      if (!channel?.messages?.fetch) return;
      const msg = await channel.messages.fetch(messageId).catch(() => null);
      if (msg?.deletable || msg?.author?.id === client.user?.id) await msg.delete().catch(() => {});
    } catch (e) {}
  }, wait);
}

export { sleep };
