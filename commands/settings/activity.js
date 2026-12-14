import { cleanId, loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "activity-log.json";

export default {
  name: "activity",
  description: "Nettoie l'historique d'activité et les activités Discord des comptes",
  usage: "activity clear [user_id|all] | activity history [user_id|all] | activity presence [user_id|all] | activity list [user_id|all]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const target = cleanId(args[1]) || "all";
    const data = loadStore(FILE, { entries: [] });
    if (sub === "clear") {
      data.entries = target === "all" ? [] : data.entries.filter(entry => entry.userId !== target);
      saveStore(FILE, data);
      return message.channel.send("> ✅ Historique nettoyé.");
    }
    if (sub === "presence") {
      const user = target === "all" ? client.user : client.users.cache.get(target);
      if (!user) return message.channel.send("> Utilisateur introuvable en cache.");
      const activities = user.presence?.activities || [];
      return message.channel.send(activities.length ? `> ${activities.map(activity => `${activity.type} — ${activity.name}`).join("\n")}` : "> Aucune activité.");
    }
    if (sub === "list") {
      const names = [...new Set(data.entries.map(entry => entry.name).filter(Boolean))];
      return message.channel.send(names.length ? `> ${names.slice(0, 100).join("\n")}` : "> Aucune activité enregistrée.");
    }
    if (sub === "history") {
      const entries = data.entries.filter(entry => target === "all" || entry.userId === target).slice(-30).reverse();
      return message.channel.send(entries.length ? `> ${entries.map(entry => `${new Date(entry.date).toUTCString()} — ${entry.name || "?"}`).join("\n")}` : "> Aucun historique.");
    }
    return message.channel.send("> Usage: `activity <clear|history|presence|list> [user_id|all]`");
  },
};
