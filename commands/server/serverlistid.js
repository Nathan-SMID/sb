import { formatPage, orderedGuilds } from "../../utils/ServerKit.js";

export default {
  name: "serverlistid",
  description: "Affiche la liste des serveurs avec leurs ID",
  usage: "serverlistid",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    const guilds = orderedGuilds(client);
    if (!guilds.length) return message.channel.send("> Aucun serveur.");
    return message.channel.send(formatPage(guilds.map(guild => `${guild.name} — \`${guild.id}\``), 1, 1, ""));
  },
};
