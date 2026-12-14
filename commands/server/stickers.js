import { formatPage } from "../../utils/ServerKit.js";

export default {
  name: "stickers",
  description: "Commande Stickers",
  usage: "stickers",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const stickers = [...message.guild.stickers.cache.values()]
      .slice(0, 200)
      .map(sticker => `${sticker.name} — \`${sticker.id}\` — ${sticker.tags || ""}`);
    if (!stickers.length) return message.channel.send("> Aucun sticker trouvé.");
    return message.channel.send(formatPage(stickers, 1, 1, ""));
  },
};
