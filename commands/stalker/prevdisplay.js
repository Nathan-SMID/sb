import { cleanId } from "../../utils/SelfKit.js";
import { formatEntries, getHistory, snapshotUser } from "../../utils/PrevKit.js";

export default {
  name: "prevdisplay",
  description: "Affiche les anciens display names d'un utilisateur",
  usage: "prevdisplay <ID> [limite]",
  category: "stalker",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `prevdisplay <ID> [limite]`");
    const limit = parseInt(args[1], 10) || 20;
    snapshotUser(client, id);
    const text = formatEntries(getHistory(id).displays, limit, "display");
    return message.channel.send(text ? `> **Display names de <@${id}>**\n${text}` : "> Aucun display name enregistré.");
  },
};
