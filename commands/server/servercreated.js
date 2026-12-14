import { formatTime } from "../../utils/functions.js";

export default {
  name: "servercreated",
  description: "Date de création du serveur",
  aliases: ["guildcreated", "serverage"],
  usage: "servercreated",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const created = message.guild.createdAt;
    const age = formatTime(Date.now() - created.getTime());

    await message.channel.send(
      `> 📅 **Création de ${message.guild.name}**\n` +
        `> Date : ${created.toLocaleString()}\n` +
        `> Âge : **${age}**`
    );
  },
};
