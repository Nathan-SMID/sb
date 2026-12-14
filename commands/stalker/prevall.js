import { cleanId } from "../../utils/SelfKit.js";
import { formatEntries, getHistory, snapshotUser } from "../../utils/PrevKit.js";

export default {
  name: "prevall",
  description: "Affiche tout l'historique des pseudos d'un utilisateur, tous serveurs confondus",
  usage: "prevall <ID> [limite]",
  category: "stalker",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `prevall <ID> [limite]`");
    const limit = parseInt(args[1], 10) || 20;
    snapshotUser(client, id);
    const history = getHistory(id);
    const entries = [
      ...history.usernames.map(entry => ({ ...entry, label: "username" })),
      ...history.displays.map(entry => ({ ...entry, label: "display" })),
      ...history.serverNames.map(entry => ({ ...entry, label: "serveur" })),
    ];
    const text = formatEntries(entries, limit);
    return message.channel.send(text ? `> **Historique complet de <@${id}>**\n${text}` : "> Aucun historique.");
  },
};
