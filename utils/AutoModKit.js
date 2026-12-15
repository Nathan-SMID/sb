import { loadStore, saveStore } from "./SelfKit.js";

const STORE = "automod.json";

export const DEFAULT_CONFIG = {
  enabled: false,
  words: [],
  invites: false,
  links: false,
  spam: 0,
};

export function getAutoConfig(guildId) {
  const data = loadStore(STORE, { guilds: {} });
  const cfg = data.guilds?.[guildId] || {};
  return { ...DEFAULT_CONFIG, ...cfg, words: [...(cfg.words || [])] };
}

export function setAutoConfig(guildId, patch) {
  const data = loadStore(STORE, { guilds: {} });
  if (!data.guilds) data.guilds = {};
  const current = { ...DEFAULT_CONFIG, ...(data.guilds[guildId] || {}) };
  data.guilds[guildId] = { ...current, ...patch };
  saveStore(STORE, data);
  return { ...DEFAULT_CONFIG, ...data.guilds[guildId] };
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function matchContent(content, cfg) {
  const text = String(content || "");
  if (!cfg.enabled) return null;

  for (const word of cfg.words || []) {
    if (!word) continue;
    if (new RegExp(`(^|\\W)${escapeRegex(word)}(\\W|$)`, "i").test(text)) {
      return `mot interdit : ${word}`;
    }
  }
  if (cfg.invites && /discord(?:\.gg|(?:app)?\.com\/invite)\/[\w-]+/i.test(text)) {
    return "invitation Discord";
  }
  if (cfg.links && /https?:\/\/\S+/i.test(text)) {
    return "lien externe";
  }
  return null;
}

export function spamCount(messages, authorId) {
  return [...messages.values()].filter((m) => m.author?.id === authorId).length;
}

export function describeConfig(cfg) {
  return (
    `> ⚙️ **Filtre serveur** — ${cfg.enabled ? "actif" : "inactif"}\n` +
    `> Mots interdits : ${cfg.words.length ? cfg.words.map((w) => `\`${w}\``).join(", ") : "aucun"}\n` +
    `> Invitations : ${cfg.invites ? "bloquées" : "autorisées"} • Liens : ${cfg.links ? "bloqués" : "autorisés"}\n` +
    `> Spam : ${cfg.spam ? `${cfg.spam} messages / auteur` : "désactivé"}\n` +
    `> Application manuelle : \`filter\` (le filtre temps réel demanderait un listener global).`
  );
}

export { STORE };
