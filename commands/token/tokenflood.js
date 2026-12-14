import fs from "fs";
import path from "path";
import { cleanId, durationMs, loadStore, saveStore } from "../../utils/SelfKit.js";
import { isOk, maskToken, readLines, sendChannelMessage } from "../../utils/TokenKit.js";

const FILE = "tokenflood.json";
const STOP_FILE = path.join(process.cwd(), "data", "tokenflood-stop.json");
const MAX_TOKENS = 50;
const MAX_SENDS = 100;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function liste() {
  const data = loadStore(FILE, { tokens: [] });
  return Array.isArray(data.tokens) ? data.tokens : [];
}

function enregistrer(tokens) {
  saveStore(FILE, { tokens: [...new Set(tokens)].slice(0, MAX_TOKENS) });
}

function ajouter(tokens, incoming) {
  const clean = incoming.map(token => String(token || "").trim()).filter(token => token.length > 20);
  const avant = tokens.length;
  enregistrer([...tokens, ...clean]);
  return liste().length - avant;
}

export default {
  name: "tokenflood",
  description: "Gère le flood multi-comptes",
  usage: "tokenflood add <token> | addfile | list | remove | clear | start <#channel> [user] [delay]",
  category: "token",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const tokens = liste();

    if (sub === "add") {
      if (!args[1]) return message.channel.send("> Usage: `tokenflood add <token>`");
      const added = ajouter(tokens, [args[1]]);
      return message.channel.send(added ? `> ✅ ${added} token ajouté.` : "> Token déjà présent ou invalide.");
    }

    if (sub === "addfile") {
      let lines = readLines("tokens.txt");
      const attachment = message.attachments?.first?.();
      if (attachment?.url) {
        try {
          const response = await fetch(attachment.url);
          lines = String(await response.text()).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        } catch (e) {}
      }
      const added = ajouter(tokens, lines);
      return message.channel.send(`> ✅ ${added} token(s) importé(s).`);
    }

    if (sub === "list" || !sub) {
      return message.channel.send(tokens.length
        ? `> **Tokens (${tokens.length})**\n> ${tokens.map((token, index) => `${index + 1}. \`${maskToken(token)}\``).join("\n> ")}`
        : "> Aucun token enregistré.");
    }

    if (sub === "remove") {
      const raw = args[1];
      if (!raw) return message.channel.send("> Usage: `tokenflood remove <numéro|token>`");
      const index = parseInt(raw, 10) - 1;
      let next = tokens;
      if (index >= 0 && index < tokens.length) next = tokens.filter((_, i) => i !== index);
      else next = tokens.filter(token => !token.startsWith(raw));
      enregistrer(next);
      return message.channel.send(`> ✅ Liste mise à jour (${next.length}).`);
    }

    if (sub === "clear") {
      enregistrer([]);
      return message.channel.send("> ✅ Liste vidée.");
    }

    if (sub === "stop") {
      fs.mkdirSync(path.dirname(STOP_FILE), { recursive: true });
      fs.writeFileSync(STOP_FILE, "true");
      return message.channel.send("> ✅ Arrêt demandé.");
    }

    if (sub === "start") {
      if (!args.includes("--confirm")) {
        return message.channel.send(`> ⚠️ Flood massif. Confirme avec \`${client.prefix}tokenflood start ... --confirm\`.`);
      }
      const channelId = message.mentions?.channels?.first()?.id || cleanId(args[1]);
      if (!channelId) return message.channel.send("> Usage: `tokenflood start <#channel> [user] [delay] [texte] --confirm`");
      const rest = args.slice(2).filter(arg => arg !== "--confirm");
      const userArg = rest.find(arg => cleanId(arg));
      const userId = userArg || null;
      const delayArg = rest.find(arg => arg !== userArg && /^\d+(?:ms|s|m|min)?$/i.test(arg));
      const delay = delayArg ? durationMs(delayArg) : 1000;
      let text = rest.filter(arg => arg !== userArg && arg !== delayArg).join(" ").trim();
      if (!text) {
        try {
          const channel = client.channels?.cache?.get(channelId);
          text = channel?.messages?.cache?.last?.()?.content || "";
        } catch (e) {}
      }
      if (!text) return message.channel.send("> Texte manquant (ou salon introuvable en cache).");
      if (!tokens.length) return message.channel.send("> Aucun token enregistré.");
      try { fs.unlinkSync(STOP_FILE); } catch (e) {}

      let sent = 0;
      const targets = tokens.slice(0, Math.min(MAX_TOKENS, MAX_SENDS));
      const payload = userId ? `<@${userId}> ${text}` : text;
      for (const token of targets) {
        if (fs.existsSync(STOP_FILE)) break;
        try {
          const response = await sendChannelMessage(token, channelId, payload);
          if (isOk(response)) sent++;
        } catch (e) {}
        await sleep(Math.min(Math.max(delay, 500), 60000));
      }
      return message.channel.send(`> ✅ ${sent}/${targets.length} message(s) envoyé(s).`);
    }

    return message.channel.send("> Usage: `tokenflood <add|addfile|list|remove|clear|start|stop>`");
  },
};
