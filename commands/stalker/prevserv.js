import { cleanId } from "../../utils/SelfKit.js";
import { formatEntries, getHistory, snapshotUser } from "../../utils/PrevKit.js";

export default {
  name: "prevserv",
  description: "Affiche les anciens pseudos serveurs d'un utilisateur sur ce serveur",
  usage: "prevserv <ID> [limite]",
  category: "stalker",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `prevserv <ID> [limite]`");
    const limit = parseInt(args[1], 10) || 20;
    snapshotUser(client, id);
    const entries = getHistory(id).serverNames.filter(entry => entry.guildId === message.guild.id);
    const text = formatEntries(entries, limit, "serveur");
    return message.channel.send(text ? `> **Surnoms sur ${message.guild.name} — <@${id}>**\n${text}` : "> Aucun surnom serveur enregistré.");
  },
};
