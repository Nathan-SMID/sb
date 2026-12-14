import { getUser, xpForNext, formatMoney } from "../../utils/EconomyStore.js";

function bar(current, max, size = 10) {
  const filled = Math.min(size, Math.round((current / max) * size));
  return "█".repeat(filled) + "░".repeat(size - filled);
}

export default {
  name: "profile",
  description: "Affiche ton profil (niveau, argent, réputation)",
  aliases: ["profil", "me"],
  usage: "profile [@membre]",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const target = message.mentions?.users?.first() || message.author;
    const u = getUser(target.id);
    const need = xpForNext(u.level);

    await message.channel.send(
      `> 👤 **Profil de ${target.tag ?? target.username}**\n` +
        `> 📊 Niveau : **${u.level}** • XP : ${u.xp}/${need}\n` +
        `> ${bar(u.xp, need)}\n` +
        `> 💵 Portefeuille : **${formatMoney(u.balance)}**\n` +
        `> 🏦 Banque : **${formatMoney(u.bank)}**\n` +
        `> ⭐ Réputation : **${u.rep}**\n` +
        `> 📝 Bio : ${u.bio || "*vide*"}`
    );
  },
};
