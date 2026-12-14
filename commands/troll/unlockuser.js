import { cleanId } from "../../utils/SelfKit.js";
import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "unlockuser",
  description: "Arrête de déplacer un utilisateur spécifié.",
  usage: "unlockuser <ID>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    const data = loadTroll();
    if (data.lockuser?.[message.guild.id]) {
      if (!id || data.lockuser[message.guild.id].targetId === id) delete data.lockuser[message.guild.id];
    }
    saveTroll(data);
    return message.channel.send("> ✅ Unlockuser effectué.");
  },
};
