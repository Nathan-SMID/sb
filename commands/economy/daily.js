import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 20 * 60 * 60 * 1000; // 20h

export default {
  name: "daily",
  description: "Récompense quotidienne",
  aliases: ["quotidien", "day"],
  usage: "daily",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const u = getUser(message.author.id);
    const now = Date.now();
    const diff = now - (u.lastDaily || 0);

    if (diff < COOLDOWN) {
      return message.channel.send(`> ⏳ Déjà réclamé. Reviens dans **${formatTime(COOLDOWN - diff)}**.`);
    }

    const reward = 100 + u.level * 10;
    u.balance += reward;
    u.lastDaily = now;
    saveEconomy();

    await message.channel.send(
      `> 🎁 **Récompense quotidienne !**\n` +
        `> +**${formatMoney(reward)}** (niveau ${u.level})\n` +
        `> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
