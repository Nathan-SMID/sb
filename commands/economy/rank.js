import { getUser, xpForNext } from "../../utils/EconomyStore.js";

function bar(current, max, size = 12) {
  const filled = Math.min(size, Math.round((current / max) * size));
  return "█".repeat(filled) + "░".repeat(size - filled);
}

export default {
  name: "rank",
  description: "Affiche ton niveau et ta progression XP",
  aliases: ["level", "xp", "niveau"],
  usage: "rank [@membre]",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const target = message.mentions?.users?.first() || message.author;
    const u = getUser(target.id);
    const need = xpForNext(u.level);

    await message.channel.send(
      `> 📊 **${target.tag ?? target.username}**\n` +
        `> Niveau : **${u.level}**\n` +
        `> ${bar(u.xp, need)}  ${u.xp}/${need} XP\n` +
        `> Réputation : ⭐ ${u.rep}`
    );
  },
};
