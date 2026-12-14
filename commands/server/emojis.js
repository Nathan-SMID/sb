import { formatPage } from "../../utils/ServerKit.js";

export default {
  name: "emojis",
  description: "Commande Emojis",
  usage: "emojis",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const emojis = [...message.guild.emojis.cache.values()]
      .slice(0, 200)
      .map(emoji => `${emoji.animated ? "<a:" : "<:"}${emoji.name}:${emoji.id}> — \`${emoji.id}\``);
    if (!emojis.length) return message.channel.send("> Aucun emoji personnalisé.");
    return message.channel.send(formatPage(emojis, 1, 1, ""));
  },
};
