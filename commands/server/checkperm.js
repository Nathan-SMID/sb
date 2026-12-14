import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "checkperm",
  description: "Vérifier les permissions d'un utilisateur sur le serveur",
  usage: "checkperm [@user|id]",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]) || message.author.id;
    const member = await message.guild.members.fetch(id).catch(() => null);
    if (!member) return message.channel.send("> Membre introuvable.");
    const perms = member.permissions?.toArray?.() || [];
    const sample = perms.slice(0, 20);
    return message.channel.send(`> **Permissions de <@${id}>** (${perms.length})\n> ${sample.join(", ") || "Aucune"}${perms.length > 20 ? "…" : ""}`.slice(0, 1900));
  },
};
