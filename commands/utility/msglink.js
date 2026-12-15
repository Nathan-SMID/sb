import { fetchTarget } from "./messageinfo.js";

export default {
  name: "msglink",
  description: "Construit le lien direct d'un message",
  aliases: ["linkmsg", "jumplink"],
  usage: "msglink [ID] | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const target = (await fetchTarget(message, args)) || message;

    if (!message.guild) {
      return message.channel.send("> ⚠️ Les liens de message nécessitent un serveur.");
    }

    const url = `https://discord.com/channels/${message.guild.id}/${target.channelId || message.channel.id}/${target.id}`;

    await message.channel.send(`> 🔗 \`${target.id}\`\n> ${url}`);
  },
};
