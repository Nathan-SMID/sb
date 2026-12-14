import { getUser, saveEconomy, formatMoney, SHOP, addItem } from "../../utils/EconomyStore.js";

export default {
  name: "buy",
  description: "Achète un article de la boutique",
  aliases: ["acheter"],
  usage: "buy <article> [quantité]",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const key = (args[0] || "").toLowerCase();
    const qty = Math.max(1, parseInt(args[1], 10) || 1);

    if (!SHOP[key]) {
      return message.channel.send(`> ❌ Article inconnu. Voir \`${client.prefix}shop\`.`);
    }

    const item = SHOP[key];
    const total = item.price * qty;
    const u = getUser(message.author.id);

    if (u.balance < total) {
      return message.channel.send(`> ❌ Il te faut **${formatMoney(total)}**, tu as **${formatMoney(u.balance)}**.`);
    }

    u.balance -= total;
    addItem(message.author.id, key, qty);
    saveEconomy();

    await message.channel.send(`> ✅ Acheté **${item.name} ×${qty}** pour **${formatMoney(total)}**.`);
  },
};
