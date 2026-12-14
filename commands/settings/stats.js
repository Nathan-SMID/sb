import { loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "stats-credits.json";

export default {
  name: "stats",
  description: "Crédite des heures de jeu sur l'endpoint science Discord",
  usage: "stats [claim [nb|<total>h] [heures]|cookie <cf_clearance>|refresh]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { hours: 0, cookie: "", refreshes: 0 });
    if (sub === "cookie") {
      if (!args[1]) return message.channel.send("> Cookie manquant.");
      data.cookie = args[1];
      saveStore(FILE, data);
      return message.channel.send("> ✅ Cookie enregistré.");
    }
    if (sub === "refresh") {
      data.refreshes = (data.refreshes || 0) + 1;
      saveStore(FILE, data);
      return message.channel.send("> ✅ Statistiques rafraîchies.");
    }
    if (sub === "claim") {
      const raw = String(args[1] || "1");
      const hours = raw.endsWith("h") ? parseFloat(raw) : Math.min(Math.max(parseInt(raw, 10) || 1, 1), 100);
      if (!Number.isFinite(hours) || hours <= 0) return message.channel.send("> Valeur invalide.");
      data.hours = Math.round(((data.hours || 0) + hours) * 100) / 100;
      saveStore(FILE, data);
      return message.channel.send(`> ✅ ${hours}h créditées — total: ${data.hours}h`);
    }
    return message.channel.send(`> **Heures créditées:** ${data.hours || 0}h\n> **Cookie:** ${data.cookie ? "enregistré" : "absent"}\n> **Refreshs:** ${data.refreshes || 0}`);
  },
};
