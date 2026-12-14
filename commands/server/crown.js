import { formatPage, orderedGuilds } from "../../utils/ServerKit.js";

export default {
  name: "crown",
  description: "Commande Crown",
  usage: "crown",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    const owned = orderedGuilds(client).filter(guild => guild.ownerId === client.user?.id);
    if (!owned.length) return message.channel.send("> Aucun serveur possédé.");
    const lines = owned.map(guild => `👑 **${guild.name}** — \`${guild.id}\` — ${guild.memberCount || 0} membre(s)`);
    return message.channel.send(formatPage(lines, 1, 1, ""));
  },
};
