import { formatPage } from "../../utils/ServerKit.js";

export default {
  name: "salons",
  description: "Commande Salons",
  usage: "salons",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const channels = [...message.guild.channels.cache.values()]
      .sort((a, b) => a.position - b.position)
      .slice(0, 200)
      .map(channel => `[${channel.type}] #${channel.name} — \`${channel.id}\``);
    if (!channels.length) return message.channel.send("> Aucun salon trouvé.");
    return message.channel.send(formatPage(channels, 1, 1, ""));
  },
};
