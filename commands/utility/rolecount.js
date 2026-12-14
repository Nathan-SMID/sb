import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "rolecount",
  description: "Affiche le nombre de membres d'un rôle spécifique",
  usage: "rolecount <rôle|id>",
  category: "utility",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const raw = args.join(" ").trim();
    const roleId = message.mentions?.roles?.first()?.id || cleanId(raw);
    const role = message.guild.roles?.cache?.get(roleId)
      || message.guild.roles?.cache?.find(entry => entry.name.toLowerCase() === raw.toLowerCase());
    if (!role) return message.channel.send("> Rôle introuvable.");
    let count = 0;
    for (const member of message.guild.members?.cache?.values() || []) {
      if (member.roles?.cache?.has?.(role.id) || member._roles?.includes?.(role.id)) count++;
    }
    return message.channel.send(`> **${role.name}** : ${count} membre(s).`);
  },
};
