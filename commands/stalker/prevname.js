import { cleanId } from "../../utils/SelfKit.js";
import { formatEntries, getHistory, snapshotUser } from "../../utils/PrevKit.js";

export default {
  name: "prevname",
  description: "Affiche l'historique des pseudos d'un utilisateur (usernames, display names, surnoms serveur de tous les serveurs)",
  usage: "prevname <ID> [limite]",
  category: "stalker",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `prevname <ID> [limite]`");
    const limit = parseInt(args[1], 10) || 20;
    snapshotUser(client, id);
    const history = getHistory(id);
    const sections = [
      ["Usernames", formatEntries(history.usernames, limit, "username")],
      ["Display names", formatEntries(history.displays, limit, "display")],
      ["Surnoms serveur", formatEntries(history.serverNames, limit, "serveur")],
    ].filter(([, text]) => !!text);
    if (!sections.length) return message.channel.send("> Aucun pseudo enregistré.");
    const body = sections.map(([title, text]) => `> **${title}**\n${text}`).join("\n\n");
    return message.channel.send(`> **Pseudos de <@${id}>**\n\n${body}`);
  },
};
