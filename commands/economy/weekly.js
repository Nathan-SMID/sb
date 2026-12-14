import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 7 * 24 * 60 * 60 * 1000; // 7 jours

export default {
  name: "weekly",
  description: "Récompense hebdomadaire",
  aliases: ["hebdo", "week"],
  usage: "weekly",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const u = getUser(message.author.id);
    const now = Date.now();
    const diff = now - (u.lastWeekly || 0);

    if (diff < COOLDOWN) {
      return message.channel.send(`> ⏳ Déjà réclamé. Reviens dans **${formatTime(COOLDOWN - diff)}**.`);
    }

    const reward = 500 + u.level * 25;
    u.balance += reward;
    u.lastWeekly = now;
    saveEconomy();

    await message.channel.send(
      `> 🎁 **Récompense hebdomadaire !**\n` +
        `> +**${formatMoney(reward)}** (niveau ${u.level})\n` +
        `> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
