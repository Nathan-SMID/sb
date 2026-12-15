const CUSTOM = /<a?:(\w+):(\d+)>/;

export default {
  name: "emojiurl",
  description: "Donne l'URL d'un emoji personnalisé",
  aliases: ["emojilink", "emojiimg"],
  usage: "emojiurl <emoji|:nom:|ID> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let text = args.join(" ").trim();

    if (!text && message.reference?.messageId) {
      const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      text = ref?.content || "";
    }

    const match = text.match(CUSTOM);

    if (match) {
      const [, name, id] = match;
      const animated = match[0].startsWith("<a:");
      const ext = animated ? "gif" : "png";
      return message.channel.send(
        `> 😀 **:${name}:**\n> https://cdn.discordapp.com/emojis/${id}.${ext}?size=128`
      );
    }

    const id = text.replace(/\D/g, "");
    if (id) {
      const emoji = message.guild?.emojis?.cache?.get(id) || client.emojis?.cache?.get(id);
      if (emoji) {
        const animated = emoji.animated;
        return message.channel.send(
          `> 😀 **:${emoji.name}:**\n> ${emoji.imageURL?.({ size: 128 }) || `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}?size=128`}`
        );
      }
      return message.channel.send(`> 😀 https://cdn.discordapp.com/emojis/${id}.png?size=128`);
    }

    await message.channel.send(
      `> ❌ Envoie un emoji personnalisé, son ID, ou réponds à un message qui en contient.`
    );
  },
};
