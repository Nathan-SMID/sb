export default {
  name: "history",
  description: "Affiche les derniers messages du salon sous forme de liste compacte",
  aliases: ["chanhistory", "msghistory"],
  usage: "history [nombre=15]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const count = Math.min(Math.max(parseInt(args[0], 10) || 15, 1), 50);

    try {
      const fetched = await message.channel.messages.fetch({ limit: count });
      const ordered = [...fetched.values()].sort((a, b) => (a.createdTimestamp || 0) - (b.createdTimestamp || 0));

      if (!ordered.length) return message.channel.send("> 📭 Salon vide.");

      const lines = ordered.map(m => {
        const who = m.author?.username || m.author?.tag || "?";
        const text = (m.content || (m.attachments?.size ? "[pièce jointe]" : "[embed]"))
          .replace(/\s+/g, " ")
          .slice(0, 70);
        return `> **${who}** : ${text}`;
      });

      await message.channel.send(
        `> 🕘 **Derniers messages de <#${message.channel.id}>** (${ordered.length})\n` +
          lines.join("\n").slice(0, 1700)
      );
    } catch (err) {
      await message.channel.send(`> ❌ Historique indisponible (${err.message}).`);
    }
  },
};
