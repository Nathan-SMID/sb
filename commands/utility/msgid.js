import { fetchTarget, jumpLink } from "../../utils/MessageTools.js";

export default {
  name: "msgid",
  description: "Affiche l'identifiant et les détails d'un message",
  aliases: ["messageid", "mid"],
  usage: "msgid [id du message]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const target = await fetchTarget(client, message, args);
    if (!target) return message.channel.send("> ⚠️ Message introuvable.");

    const guildId = target.guild?.id || message.guild?.id || "@me";
    const channelId = target.channel?.id || message.channel.id;
    await message.channel.send(
      `> 🆔 **Message** — \`${target.id}\`\n` +
        `> Auteur : ${target.author?.tag || "?"} (\`${target.author?.id || "?"}\`)\n` +
        `> Salon : <#${channelId}> • Serveur : \`${guildId}\`\n` +
        `> Date : ${target.createdAt?.toISOString?.() || "?"}\n` +
        `> Lien : ${jumpLink(guildId === "@me" ? null : guildId, channelId, target.id)}`
    );
  },
};
