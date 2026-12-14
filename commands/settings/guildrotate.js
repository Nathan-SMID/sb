import { cleanId, durationMs, loadStore, saveStore, startSelfAutomation, stopTimer } from "../../utils/SelfKit.js";

const FILE = "guild-rotations.json";

export default {
  name: "guildrotate",
  description: "Configure la rotation des guildes",
  usage: "guildrotate <create/start/stop/list/remove/edit> [nom] [IDs des guildes]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { entries: [] });
    const name = String(args[1] || "").toLowerCase();
    if (sub === "list" || !sub) {
      return message.channel.send(data.entries.length ? `> ${data.entries.map(entry => `${entry.enabled ? "▶" : "•"} ${entry.name} — ${entry.guildIds.join(", ")} — ${entry.delay}`).join("\n")}` : "> Aucune rotation.");
    }
    const ids = args.slice(2).map(cleanId).filter(Boolean).slice(0, 25);
    if (sub === "create" || sub === "edit") {
      if (!name || !ids.length) return message.channel.send("> Usage: `guildrotate create <nom> <IDs...>`");
      const existing = data.entries.find(entry => entry.name === name);
      const entry = { id: name, name, guildIds: ids, delay: "1m", enabled: true, cursor: 0 };
      if (existing) Object.assign(existing, entry);
      else data.entries.push(entry);
      saveStore(FILE, data);
      stopTimer(`guild:${name}`);
      startSelfAutomation(client);
      return message.channel.send(`> ✅ Rotation \`${name}\` enregistrée.`);
    }
    const entry = data.entries.find(item => item.name === name);
    if (!entry) return message.channel.send("> Rotation introuvable.");
    if (sub === "start" || sub === "stop") {
      entry.enabled = sub === "start";
      stopTimer(`guild:${name}`);
      saveStore(FILE, data);
      if (entry.enabled) startSelfAutomation(client);
      return message.channel.send(`> ✅ Rotation \`${name}\`: ${sub}`);
    }
    if (sub === "remove") {
      data.entries = data.entries.filter(item => item.name !== name);
      stopTimer(`guild:${name}`);
      saveStore(FILE, data);
      return message.channel.send("> ✅ Rotation supprimée.");
    }
    return message.channel.send("> Usage: `guildrotate <create/start/stop/list/remove/edit>`");
  },
};
