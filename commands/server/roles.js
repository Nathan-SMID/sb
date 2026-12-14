import { formatPage } from "../../utils/ServerKit.js";

export default {
  name: "roles",
  description: "Commande Roles",
  usage: "roles",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const roles = [...message.guild.roles.cache.values()]
      .sort((a, b) => b.position - a.position)
      .slice(0, 200)
      .map(role => `${role.name} — \`${role.id}\` — ${role.members?.size || 0} membre(s)`);
    return message.channel.send(formatPage(roles, 1, 1, ""));
  },
};
