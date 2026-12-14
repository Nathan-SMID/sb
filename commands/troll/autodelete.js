import { cleanId } from "../../utils/SelfKit.js";
import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "autodelete",
  description: "Supprime automatiquement les messages d'un utilisateur pendant une durée (secondes)",
  usage: "autodelete <@user|id> <secondes> | autodelete stop <@user|id>",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const data = loadTroll();
    if (String(args[0] || "").toLowerCase() === "stop") {
      const uid = message.mentions?.users?.first()?.id || cleanId(args[1]);
      if (!uid) return message.channel.send("> Usage: `autodelete stop <@user|id>`");
      delete data.autodelete[uid];
      saveTroll(data);
      return message.channel.send(`> ✅ Autodelete arrêté pour <@${uid}>.`);
    }
    const uid = message.mentions?.users?.first()?.id || cleanId(args[0]);
    const seconds = parseInt(args[1], 10);
    if (!uid || !Number.isFinite(seconds) || seconds <= 0 || seconds > 86400) {
      return message.channel.send("> Usage: `autodelete <@user|id> <secondes>` (1..86400)");
    }
    data.autodelete[uid] = { seconds, until: Date.now() + seconds * 1000 };
    saveTroll(data);
    return message.channel.send(`> ✅ Autodelete activé pour <@${uid}> (${seconds}s).`);
  },
};
