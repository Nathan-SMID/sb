import { getText } from "../../utils/TextInput.js";

export default {
  name: "mentions",
  description: "Extrait les mentions d'un message",
  aliases: ["extractmentions"],
  usage: "mentions | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const users = text.match(/<@!?\d{15,20}>/g) || [];
    const roles = text.match(/<@&\d{15,20}>/g) || [];
    const channels = text.match(/<#\d{15,20}>/g) || [];
    const total = users.length + roles.length + channels.length;

    if (!total) return message.channel.send("> ℹ️ Aucune mention trouvée.");

    const lines = [];
    if (users.length) lines.push(`**Utilisateurs (${users.length})**\n${[...new Set(users)].join(" ")}`);
    if (roles.length) lines.push(`**Rôles (${roles.length})**\n${[...new Set(roles)].join(" ")}`);
    if (channels.length) lines.push(`**Salons (${channels.length})**\n${[...new Set(channels)].join(" ")}`);

    await message.channel.send(`> 🔔 **Mentions**\n\n${lines.join("\n\n")}`.slice(0, 1900));
  },
};
