import { findGiveaway, listGiveaways, rerollGiveaway } from "../../utils/CommunityKit.js";

export default {
  name: "greroll",
  description: "Tire de nouveaux gagnants parmi les participants restants",
  aliases: ["giveawayreroll", "groll"],
  usage: "greroll [id] [nombre]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 6,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    let id = args[0];

    if (!id) {
      id = listGiveaways(gid, 50).find((g) => g.closed)?.id || null;
    }
    if (!id) return message.channel.send("> ⚠️ Aucun giveaway terminé. Fournis un identifiant.");

    const item = findGiveaway(gid, id);
    if (!item) return message.channel.send("> ⚠️ Giveaway introuvable.");

    const count = Math.min(Math.max(parseInt(args[1], 10) || 1, 1), 20);
    const result = rerollGiveaway(gid, id, count);
    if (result.error) return message.channel.send(`> ⚠️ ${result.error}.`);
    if (!result.winners.length) return message.channel.send("> 📭 Plus aucun participant éligible.");

    const line = result.winners.map((w) => `<@${w}>`).join(" ");
    await message.channel.send(`> 🎲 **Reroll** — ${item.prize}\n> Nouveau(x) gagnant(s) : ${line}`);
  },
};
