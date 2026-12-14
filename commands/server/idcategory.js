import { resolveChannel } from "../../utils/ServerKit.js";

export default {
  name: "idcategory",
  description: "Commande Idcategory",
  usage: "idcategory [#salon]",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const channel = resolveChannel(client, message, args[0]);
    const category = message.guild.channels.cache.get(channel?.parent?.id || "") || channel?.parent;
    if (!category) return message.channel.send("> Aucune catégorie pour ce salon.");
    return message.channel.send(`> **${category.name}** — \`${category.id}\``);
  },
};
