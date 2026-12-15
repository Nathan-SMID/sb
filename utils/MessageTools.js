import { loadStore, saveStore } from "./SelfKit.js";

const STORE = "savedmessages.json";
const MAX = 500;

function readAll() {
  return loadStore(STORE, { messages: [] });
}

function writeAll(data) {
  data.messages = (data.messages || []).slice(0, MAX);
  saveStore(STORE, data);
  return true;
}

function normalize(raw) {
  if (!raw || typeof raw !== "object") return null;
  const author = raw.author || {};
  return {
    id: String(raw.id || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`),
    guildId: raw.guildId || null,
    channelId: raw.channelId || null,
    authorId: author.id || raw.authorId || null,
    authorTag: author.tag || author.username || raw.authorTag || "inconnu",
    content: String(raw.content ?? "").slice(0, 2000),
    createdAt: raw.createdAt || raw.createdTimestamp || null,
    source: raw.source || "manuel",
    savedAt: Date.now(),
  };
}

export function addSaved(raw) {
  const data = readAll();
  const item = normalize(raw);
  if (!item) return null;
  const existing = data.messages.findIndex((m) => m.id === item.id);
  if (existing >= 0) data.messages.splice(existing, 1);
  data.messages.unshift(item);
  writeAll(data);
  return item;
}

export function addSavedMany(items) {
  let count = 0;
  for (const item of items) if (addSaved(item)) count++;
  return count;
}

export function listSaved(limit = 10, filter = null) {
  const items = readAll().messages || [];
  return items
    .filter((m) => !filter || String(m.content).toLocaleLowerCase("fr-FR").includes(String(filter).toLocaleLowerCase("fr-FR")))
    .slice(0, limit);
}

export function findSaved(id) {
  return (readAll().messages || []).find((m) => m.id === id || m.id.startsWith(String(id))) || null;
}

export function removeSaved(id) {
  const data = readAll();
  const before = data.messages.length;
  data.messages = data.messages.filter((m) => !(m.id === id || m.id.startsWith(String(id))));
  writeAll(data);
  return before - data.messages.length;
}

export function clearSaved() {
  const total = (readAll().messages || []).length;
  writeAll({ messages: [] });
  return total;
}

export function parseImport(text) {
  const raw = String(text || "").trim();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : parsed.messages || [parsed];
    return list.filter((x) => x && typeof x === "object").map((x) => ({
      id: x.id,
      guildId: x.guildId || null,
      channelId: x.channelId || null,
      author: x.author || { id: x.authorId, tag: x.authorTag },
      content: x.content,
      createdAt: x.createdAt || x.createdTimestamp,
      source: "import",
    }));
  } catch {
    // tentative NDJSON / CSV
  }

  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = [];
  for (const line of lines) {
    if (line.startsWith("{")) {
      try {
        const x = JSON.parse(line);
        if (x && typeof x === "object") out.push({ ...x, source: "import" });
        continue;
      } catch {
        // ligne ignoree
      }
    }
    const parts = line.split("|");
    if (parts.length >= 2) {
      out.push({
        author: { tag: parts[0].trim() },
        content: parts.slice(1).join("|").trim(),
        source: "import",
      });
    } else {
      out.push({ author: { tag: "import" }, content: line, source: "import" });
    }
  }
  return out.slice(0, 500);
}

export async function fetchTarget(client, message, args = []) {
  const id = args.find((a) => /^\d{15,25}$/.test(a)) || message.reference?.messageId;
  try {
    if (id) {
      const found = await message.channel.messages.fetch(id).catch(() => null);
      return found?.id ? found : {
        id,
        content: "",
        author: { id: null, tag: "?" },
        channel: message.channel,
        guild: message.guild,
        createdAt: null,
      };
    }
    const list = await message.channel.messages.fetch({ limit: 2 }).catch(() => null);
    if (list?.filter) return list.filter((m) => m.id !== message.id).first() || list.first() || null;
    return list?.first?.() || null;
  } catch {
    return null;
  }
}

export function jumpLink(guildId, channelId, messageId) {
  return `https://discord.com/channels/${guildId || "@me"}/${channelId}/${messageId}`;
}

export function messageFromDiscord(m, guildId = null, source = "fetch") {
  return {
    id: m.id,
    guildId: guildId || m.guild?.id || null,
    channelId: m.channel?.id || null,
    author: { id: m.author?.id, tag: m.author?.tag || m.author?.username || "inconnu" },
    content: m.content || "",
    createdAt: m.createdAt?.toISOString?.() || null,
    source,
  };
}

export { STORE };
