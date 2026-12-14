import { getUser, saveEconomy, formatMoney, SHOP, removeItem } from "../../utils/EconomyStore.js";

export default {
  name: "sell",
  description: "Revend un article (50% du prix)",
  aliases: ["vendre"],
  usage: "sell <article> [quantité]",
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

    const u = getUser(message.author.id);
    if ((u.inventory[key] || 0) < qty) {
      return message.channel.send(`> ❌ Tu n'as pas **${SHOP[key].name} ×${qty}**.`);
    }

    const refund = Math.floor(SHOP[key].price * 0.5) * qty;
    removeItem(message.author.id, key, qty);
    u.balance += refund;
    saveEconomy();

    await message.channel.send(`> 💰 Revendu **${SHOP[key].name} ×${qty}** pour **${formatMoney(refund)}**.`);
  },
};
