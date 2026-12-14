export default {
  name: "charcount",
  description: "Compte précisément les caractères d'un texte",
  aliases: ["cc", "countchars"],
  usage: "charcount <texte> | (en réponse à un message)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let text = args.join(" ");

    if (!text && message.reference?.messageId) {
      const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      text = ref?.content || "";
    }

    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const total = text.length;
    const noSpace = text.replace(/\s/g, "").length;
    const spaces = total - noSpace;
    const letters = (text.match(/[a-zA-ZÀ-ÿ]/g) || []).length;
    const digits = (text.match(/\d/g) || []).length;
    const emojis = (text.match(/\p{Extended_Pictographic}/gu) || []).length;

    await message.channel.send(
      `> 🔤 **Caractères**\n` +
        `> Total : **${total}**\n` +
        `> Sans espaces : **${noSpace}**\n` +
        `> Espaces : **${spaces}**\n` +
        `> Lettres : **${letters}** • Chiffres : **${digits}** • Emojis : **${emojis}**`
    );
  },
};
