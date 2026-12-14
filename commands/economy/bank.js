import { getUser, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "bank",
  description: "Affiche le contenu de ta banque",
  aliases: ["banque"],
  usage: "bank",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const u = getUser(message.author.id);
    await message.channel.send(
      `> 🏦 **Ta banque**\n` +
        `> Banque : **${formatMoney(u.bank)}**\n` +
        `> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
