import { formatPage, orderedGuilds, paginate } from "../../utils/ServerKit.js";

export default {
  name: "serverlist",
  description: "Affiche la liste de tous les serveurs avec un numéro pour chaque serveur",
  usage: "serverlist [page]",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const guilds = orderedGuilds(client);
    if (!guilds.length) return message.channel.send("> Aucun serveur.");
    const lines = guilds.map((guild, index) => `${index + 1}. **${guild.name}** — \`${guild.id}\` — ${guild.memberCount || 0} membre(s)`);
    const view = paginate(lines, args[0], 20);
    return message.channel.send([`> **Serveurs (${guilds.length})**`, formatPage(view.lines, view.page, view.total, `serverlist ${view.page + 1}`)].join("\n"));
  },
};
