import { getUser, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "balance",
  description: "Affiche ton argent (portefeuille + banque)",
  aliases: ["bal", "money", "solde"],
  usage: "balance [@membre]",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const target = message.mentions?.users?.first() || message.author;
    const u = getUser(target.id);
    await message.channel.send(
      `> 💰 **${target.tag ?? target.username}**\n` +
        `> Portefeuille : **${formatMoney(u.balance)}**\n` +
        `> Banque : **${formatMoney(u.bank)}**\n` +
        `> Total : **${formatMoney(u.balance + u.bank)}**`
    );
  },
};
