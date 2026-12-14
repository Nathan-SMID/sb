import { loadEconomy } from "../../utils/EconomyStore.js";

export default {
  name: "reptop",
  description: "Top des réputations du serveur",
  aliases: ["toprep", "replist"],
  usage: "reptop",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    const db = loadEconomy();
    const list = Object.entries(db.users)
      .map(([id, u]) => ({ id, rep: u.rep || 0 }))
      .filter(u => u.rep > 0)
      .sort((a, b) => b.rep - a.rep)
      .slice(0, 15);

    if (!list.length) return message.channel.send("> ℹ️ Aucune réputation enregistrée.");

    const medals = ["🥇", "🥈", "🥉"];
    const lines = list.map((u, i) => `${medals[i] || `**${i + 1}.**`} <@${u.id}> — **${u.rep}** ⭐`);
    await message.channel.send(`> ⭐ **Top réputation**\n\n${lines.join("\n")}`);
  },
};
