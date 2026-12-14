import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 30 * 60 * 1000; // 30 min

export default {
  name: "crime",
  description: "Commets un délit (risqué)",
  aliases: ["delit", "heist"],
  usage: "crime",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const u = getUser(message.author.id);
    const now = Date.now();
    const diff = now - (u.lastCrime || 0);

    if (diff < COOLDOWN) {
      return message.channel.send(`> 🚔 La police te cherche. Réessaie dans **${formatTime(COOLDOWN - diff)}**.`);
    }

    u.lastCrime = now;
    const success = Math.random() < 0.6;

    if (success) {
      const reward = 50 + Math.floor(Math.random() * 101) + u.level;
      u.balance += reward;
      saveEconomy();
      return message.channel.send(`> 🕵️ **Coup réussi !** +**${formatMoney(reward)}** (Portefeuille : ${formatMoney(u.balance)})`);
    }

    const loss = Math.min(u.balance, 25);
    u.balance -= loss;
    saveEconomy();
    await message.channel.send(`> 🚨 **Coup raté !** Tu perds **${formatMoney(loss)}** (Portefeuille : ${formatMoney(u.balance)})`);
  },
};
