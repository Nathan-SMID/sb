import { formatPage, cleanId } from "../../utils/ServerKit.js";

export default {
  name: "revealall",
  description: "Affiche tous les salons dans la catégorie",
  usage: "revealall [catégorie]",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const query = args.join(" ").trim().toLowerCase();
    const category = message.guild.channels.cache.find(channel =>
      channel.type === "GUILD_CATEGORY" && (channel.id === cleanId(query) || channel.name.toLowerCase() === query)
    ) || message.channel?.parent;
    if (!category) return message.channel.send("> Catégorie introuvable.");
    const channels = message.guild.channels.cache
      .filter(channel => channel.parentId === category.id)
      .map(channel => `#${channel.name} — \`${channel.id}\` — ${channel.type}`);
    if (!channels.length) return message.channel.send(`> Aucun salon dans **${category.name}**.`);
    return message.channel.send([`> **${category.name}**`, formatPage(channels, 1, 1, "")].join("\n"));
  },
};
