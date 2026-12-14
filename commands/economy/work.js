import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 60 * 60 * 1000; // 1h

export default {
  name: "work",
  description: "Travaille pour gagner de l'argent",
  aliases: ["travailler", "job"],
  usage: "work",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const u = getUser(message.author.id);
    const now = Date.now();
    const diff = now - (u.lastWork || 0);

    if (diff < COOLDOWN) {
      return message.channel.send(`> ⏳ Tu es fatigué. Retravaille dans **${formatTime(COOLDOWN - diff)}**.`);
    }

    const reward = 20 + Math.floor(Math.random() * 41) + Math.floor(u.level / 2);
    u.balance += reward;
    u.lastWork = now;
    saveEconomy();

    await message.channel.send(
      `> 💼 **Tu as travaillé !**\n` +
        `> +**${formatMoney(reward)}**\n` +
        `> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
