import { cleanId } from "../../utils/SelfKit.js";
import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "follow",
  description: "Vous follow automatiquement à un utilisateur et le suivez quand il se déplace de vocal.",
  usage: "follow <ID>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `follow <ID>`");
    const data = loadTroll();
    data.follow = { targetId: id, guildId: message.guild.id, active: true };
    saveTroll(data);
    return message.channel.send(`> ✅ Follow activé pour <@${id}>.`);
  },
};
