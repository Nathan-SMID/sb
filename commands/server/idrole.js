import { cleanId } from "../../utils/ServerKit.js";

export default {
  name: "idrole",
  description: "Commande Idrole",
  usage: "idrole @role",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const role = message.mentions?.roles?.first() || message.guild.roles.cache.get(cleanId(args[0]));
    if (!role) return message.channel.send("> Rôle introuvable.");
    return message.channel.send(`> **${role.name}** — \`${role.id}\``);
  },
};
