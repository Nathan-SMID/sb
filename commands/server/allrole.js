import { formatPage } from "../../utils/ServerKit.js";

export default {
  name: "allrole",
  description: "Affiche tous les rôles du serveur sauf everyone",
  usage: "allrole",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const roles = [...message.guild.roles.cache.values()]
      .filter(role => role.id !== message.guild.id)
      .sort((a, b) => b.position - a.position)
      .slice(0, 200)
      .map(role => `${role.name} — \`${role.id}\` — ${role.members?.size || 0} membre(s)`);
    if (!roles.length) return message.channel.send("> Aucun rôle trouvé.");
    return message.channel.send(formatPage(roles, 1, 1, ""));
  },
};
