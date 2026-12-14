import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "unlaisse",
  description: "Arrête de déplacer les utilisateurs ciblés vers votre salon vocal.",
  usage: "unlaisse",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const data = loadTroll();
    if (data.laisse) delete data.laisse[message.guild.id];
    saveTroll(data);
    return message.channel.send("> ✅ Laisse désactivé.");
  },
};
