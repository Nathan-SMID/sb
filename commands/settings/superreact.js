import { cleanId, loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "superreact.json";

export default {
  name: "superreact",
  description: "Réagit à TOUS les messages d'un utilisateur (partout)",
  usage: "superreact <@utilisateur|id> <emoji|off|on|status|remove> | superreact list",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { targets: {} });
    if (sub === "list" || !sub) {
      const entries = Object.entries(data.targets || {});
      return message.channel.send(entries.length ? `> ${entries.map(([id, cfg]) => `<@${id}> — \`${cfg.emoji}\` — ${cfg.enabled ? "on" : "off"}`).join("\n")}` : "> Aucune cible.");
    }
    const id = cleanId(args[0]);
    if (!id) return message.channel.send("> Utilisateur introuvable.");
    const action = String(args[1] || "").toLowerCase();
    const entry = data.targets[id] || { emoji: "✅", enabled: false };
    if (action === "off" || action === "remove") {
      if (action === "remove") delete data.targets[id];
      else { entry.enabled = false; data.targets[id] = entry; }
    } else if (action === "on") {
      entry.enabled = true;
      data.targets[id] = entry;
    } else if (action === "status") {
      return message.channel.send(`> <@${id}> — \`${entry.emoji}\` — ${entry.enabled ? "on" : "off"}`);
    } else if (args[1]) {
      entry.emoji = args[1];
      entry.enabled = true;
      data.targets[id] = entry;
    } else return message.channel.send("> Usage: `superreact <@user|id> <emoji|off|on|status|remove>`");
    saveStore(FILE, data);
    return message.channel.send("> ✅ Cible mise à jour.");
  },
};
