import { cleanId } from "../../utils/SelfKit.js";
import { addStalkSession, getStalkSessions, removeStalkSession } from "../../utils/PrevKit.js";

export default {
  name: "stalkall",
  description: "Surveille les messages d'un utilisateur et les renvoie dans le salon courant.",
  usage: "stalkall <@user|id> | stalkall stop [@user|id]",
  category: "stalker",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (sub === "stop") {
      const id = message.mentions?.users?.first()?.id || cleanId(args[1]);
      const removed = removeStalkSession(message.channel.id, id);
      return message.channel.send(removed ? `> ✅ ${removed} surveillance(s) arrêtée(s).` : "> Aucune surveillance active.");
    }
    if (!sub) {
      const sessions = getStalkSessions().filter(session => session.channelId === message.channel.id);
      return message.channel.send(sessions.length
        ? `> **Surveillances dans ce salon**\n> ${sessions.map(session => `<@${session.userId}>`).join("\n> ")}`
        : "> Aucune surveillance dans ce salon.");
    }
    const id = message.mentions?.users?.first()?.id || cleanId(sub);
    if (!id) return message.channel.send("> Usage: `stalkall <@user|id> | stalkall stop [@user|id]`");
    if (id === client.user?.id) return message.channel.send("> Pas besoin de te surveiller toi-même.");
    const added = addStalkSession(message.channel.id, id);
    return message.channel.send(added
      ? `> ✅ Surveillance de <@${id}> activée dans ce salon.`
      : "> Déjà surveillé dans ce salon.");
  },
};
