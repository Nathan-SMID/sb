async function fetchTarget(message, args) {
  if (message.reference?.messageId) {
    return message.channel.messages.fetch(message.reference.messageId).catch(() => null);
  }
  const id = (args[0] || "").replace(/\D/g, "");
  if (id) return message.channel.messages.fetch(id).catch(() => null);
  return null;
}

export { fetchTarget };

export default {
  name: "messageinfo",
  description: "Détails complets d'un message",
  aliases: ["infomsg", "msgdetails"],
  usage: "messageinfo [ID] | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const target = (await fetchTarget(message, args)) || message;

    const flags = [];
    if (target.editedTimestamp) flags.push("édité");
    if (target.pinned) flags.push("épinglé");
    if (target.tts) flags.push("tts");

    await message.channel.send(
      `> 💬 **Message \`${target.id}\`**\n` +
        `> Auteur : ${target.author?.tag || target.author?.username || "?"} (\`${target.author?.id}\`)\n` +
        `> Envoyé : ${target.createdAt?.toLocaleString?.("fr-FR") || "?"}\n` +
        (target.editedTimestamp ? `> Édité : ${target.editedAt?.toLocaleString?.("fr-FR") || "?"}\n` : "") +
        `> Salon : <#${target.channelId}>${message.guild ? ` • serveur \`${message.guild.id}\`` : ""}\n` +
        `> Pièces jointes : ${target.attachments?.size ?? 0} • Embeds : ${target.embeds?.length ?? 0} • Stickers : ${target.stickers?.size ?? 0}\n` +
        (target.reference ? `> Réponse à \`${target.reference.messageId}\`\n` : "") +
        (flags.length ? `> Propriétés : ${flags.join(", ")}\n` : "") +
        `> Contenu : ${(target.content || "*vide*").replace(/\s+/g, " ").slice(0, 300)}`
    );
  },
};
