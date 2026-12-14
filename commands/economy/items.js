import { getUser, SHOP } from "../../utils/EconomyStore.js";

export default {
  name: "items",
  description: "Affiche ton inventaire",
  aliases: ["inventory", "inv"],
  usage: "items [@membre]",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const target = message.mentions?.users?.first() || message.author;
    const u = getUser(target.id);
    const entries = Object.entries(u.inventory).filter(([, q]) => q > 0);

    if (!entries.length) {
      return message.channel.send(`> 🎒 **${target.tag ?? target.username}** n'a aucun objet.`);
    }

    const lines = entries.map(([key, qty]) => `• ${SHOP[key]?.name ?? key} ×**${qty}**`);
    await message.channel.send(`> 🎒 **Inventaire de ${target.tag ?? target.username}**\n\n${lines.join("\n")}`);
  },
};
