import { cleanId, loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "autoreact.json";

export default {
  name: "autoreact",
  description: "Gérer les auto-reacts pour réagir automatiquement aux messages",
  usage: "autoreact <add|remove|list|edit|embed> [options]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { rules: [] });
    if (sub === "list" || !sub) {
      return message.channel.send(data.rules.length ? `> ${data.rules.map((rule, i) => `${i + 1}. ${rule.emoji} — ${rule.match || "tous"} — ${rule.channelId ? `<#${rule.channelId}>` : "partout"}${rule.embedOnly ? " — embed" : ""}`).join("\n")}` : "> Aucun auto-react.");
    }
    if (sub === "add" || sub === "embed") {
      const emoji = args[1];
      const match = args[2] || "";
      if (!emoji) return message.channel.send("> Usage: `autoreact add <emoji> [mot-clé] [channel_id]`");
      data.rules.push({ emoji, match, channelId: cleanId(args[3]) || null, embedOnly: sub === "embed" });
      data.rules = data.rules.slice(0, 100);
      saveStore(FILE, data);
      return message.channel.send(`> ✅ Auto-react ajouté: ${emoji}`);
    }
    const index = parseInt(args[1], 10) - 1;
    if (sub === "edit" && data.rules[index]) {
      const emoji = args[2] || data.rules[index].emoji;
      data.rules[index].emoji = emoji;
      data.rules[index].match = args[3] ?? data.rules[index].match;
    } else if (sub === "remove" && data.rules[index]) {
      data.rules.splice(index, 1);
    } else return message.channel.send("> Index invalide.");
    saveStore(FILE, data);
    return message.channel.send("> ✅ Règle mise à jour.");
  },
};
