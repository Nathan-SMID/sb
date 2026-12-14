import { formatPage } from "../../utils/ServerKit.js";

export default {
  name: "alladmin",
  description: "Afficher tous les utilisateurs ayant la permission d'administrateur",
  usage: "alladmin",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const admins = [...message.guild.members.cache.values()]
      .filter(member => member.permissions?.has?.("ADMINISTRATOR"))
      .slice(0, 200)
      .map(member => `${member.user?.tag || member.id} — \`${member.id}\``);
    if (!admins.length) return message.channel.send("> Aucun administrateur trouvé.");
    return message.channel.send(formatPage(admins, 1, 1, ""));
  },
};
