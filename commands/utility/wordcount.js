export default {
  name: "wordcount",
  description: "Compte les mots, lignes et caractères d'un texte",
  aliases: ["wc", "countwords"],
  usage: "wordcount <texte> | (en réponse à un message)",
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

    if (!text) {
      return message.channel.send(`> ❌ Donne un texte ou réponds à un message.`);
    }

    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, "").length;
    const lines = text.split("\n").length;
    const readingMs = words * 200; // ~200 mots/min

    await message.channel.send(
      `> 📝 **Analyse du texte**\n` +
        `> Mots : **${words}**\n` +
        `> Caractères : **${chars}** (sans espaces : ${charsNoSpace})\n` +
        `> Lignes : **${lines}**\n` +
        `> Lecture estimée : **~${Math.max(1, Math.round(readingMs / 1000))}s**`
    );
  },
};
