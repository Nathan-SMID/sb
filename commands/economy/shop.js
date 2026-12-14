import { SHOP, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "shop",
  description: "Affiche la boutique",
  aliases: ["store", "boutique"],
  usage: "shop",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const lines = Object.entries(SHOP).map(
      ([key, item]) => `• \`${key}\` — **${item.name}** : ${formatMoney(item.price)} 💵 — ${item.desc}`
    );
    await message.channel.send(
      `> 🛒 **Boutique**\n\n${lines.join("\n")}\n\n> Achète avec \`${client.prefix}buy <article> [qty>\`.`
    );
  },
};
