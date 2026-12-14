import { getStats } from "../../utils/SelfKit.js";

export default {
  name: "bestsb",
  description: "Affiche les statistiques du selfbot",
  usage: "bestsb",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    const stats = getStats();
    const top = Object.entries(stats.commands || {}).sort((a, b) => b[1] - a[1]).slice(0, 10);
    return message.channel.send([
      `> **Commandes exécutées:** ${stats.total || 0}`,
      `> **Multivoc:** ${client.voice?.cache?.size || 0}`,
      `> **Connectés:** ${client.users?.cache?.size || 0} utilisateurs · ${client.guilds?.cache?.size || 0} serveurs`,
      `> **Top:** ${top.map(([name, count]) => `${name} (${count})`).join(", ") || "aucune"}`,
    ].join("\n"));
  },
};
