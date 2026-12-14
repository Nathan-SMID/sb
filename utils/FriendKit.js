import axios from "axios";
import { loadConfig } from "./functions.js";

export const TYPES = { FRIEND: 1, BLOCKED: 2, INCOMING: 3, OUTGOING: 4 };

export function sleep(ms) {
  return new Promise(r => setTimeout(r, Math.max(Number(ms) || 0, 0)));
}

export async function api(client, method, path, body) {
  const version = loadConfig()?.api?.version || "v9";
  return axios({
    method,
    url: `https://discord.com/api/${version}${path}`,
    headers: { Authorization: client.token, "Content-Type": "application/json" },
    data: body,
    timeout: 15000,
  });
}

export function relations(client) {
  const map = client.relationships?.cache || client.relationships?.friendCache;
  return map ? [...map.values()] : [];
}

export function byType(client, type) {
  return relations(client).filter(r => r.type === type);
}

export function cleanId(value) {
  return String(value || "").replace(/[<@!>]/g, "");
}

export function validId(value) {
  return /^\d{15,20}$/.test(cleanId(value));
}

export function resolveUser(client, message, arg) {
  const mention = message.mentions.users.first();
  if (mention) return mention;
  const id = cleanId(arg);
  if (!validId(id)) return null;
  return client.users.cache.get(id) || { id, tag: id, username: id };
}
