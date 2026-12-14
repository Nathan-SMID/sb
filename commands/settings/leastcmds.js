import { getStats } from "../../utils/SelfKit.js";

export default {
  name: "leastcmds",
  description: "Affiche les commandes les moins utilisées",
  usage: "leastcmds [nombre]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const limit = Math.min(Math.max(parseInt(args[0], 10) || 10, 1), 50);
    const entries = Object.entries(getStats().commands || {}).sort((a, b) => a[1] - b[1]).slice(0, limit);
    if (!entries.length) return message.channel.send("> Aucune commande enregistrée.");
    return message.channel.send(`> ${entries.map(([name, count]) => `\`${name}\` — ${count}`).join("\n")}`);
  },
};
