import { cleanId } from "../../utils/ServerKit.js";

export default {
  name: "iduser",
  description: "Affiche l'ID d'un utilisateur mentionné ou le tien si aucune mention",
  usage: "iduser [@utilisateur|ID]",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const user = message.mentions?.users?.first()
      || client.users.cache.get(cleanId(args[0]))
      || (args[0] ? null : message.author);
    if (!user) return message.channel.send("> Utilisateur introuvable.");
    return message.channel.send(`> **${user.tag || user.username || user.id}** — \`${user.id}\``);
  },
};
