import { formatPage, paginate } from "../../utils/ServerKit.js";

export default {
  name: "membres",
  description: "Commande Membres",
  usage: "membres [page]",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const all = [...message.guild.members.cache.values()]
      .map(member => `${member.user?.tag || member.id}${member.user?.bot ? " [bot]" : ""} — \`${member.id}\``);
    if (!all.length) return message.channel.send("> Aucun membre en cache.");
    const view = paginate(all, args[0], 20);
    return message.channel.send([
      `> **${message.guild.name}** — ${message.guild.memberCount || all.length} membre(s)`,
      formatPage(view.lines, view.page, view.total, `membres ${view.page + 1}`),
    ].join("\n"));
  },
};
