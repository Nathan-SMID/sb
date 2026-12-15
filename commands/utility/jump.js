import { fetchTarget, jumpLink } from "../../utils/MessageTools.js";

export default {
  name: "jump",
  description: "Génère un lien vers un message",
  aliases: ["jumpto", "msglinkto"],
  usage: "jump [id du message] [#salon] [serveur]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const target = await fetchTarget(client, message, args);
    const id = args.find((a) => /^\d{15,25}$/.test(a)) || target?.id || message.reference?.messageId;
    if (!id) return message.channel.send(`> ℹ️ \`${client.prefix}jump <id du message>\``);

    const channelMention = args.find((a) => /^<#\d+>$/.test(a));
    const channelId = channelMention?.replace(/[<#>]/g, "") || target?.channel?.id || message.channel.id;
    const guildArg = args.find((a) => /^\d{15,25}$/.test(a) && a !== id);
    const guildId = guildArg || target?.guild?.id || message.guild?.id || null;

    await message.channel.send(`> 🔗 **Lien du message**\n> ${jumpLink(guildId, channelId, id)}`);
  },
};
