import { cleanId } from "../../utils/SelfKit.js";
import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "untrolluser",
  description: "Désactive toutes les portées trolluser d'un utilisateur",
  usage: "untrolluser <membre>",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const uid = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!uid) return message.channel.send("> Usage: `untrolluser <membre>`");
    const data = loadTroll();
    if (data.trollusers?.[uid]) {
      delete data.trollusers[uid];
      saveTroll(data);
    }
    return message.channel.send(`> ✅ trolluser désactivé pour <@${uid}>.`);
  },
};
