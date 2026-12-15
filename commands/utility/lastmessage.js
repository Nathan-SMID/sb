export default {
  name: "lastmessage",
  description: "Résume le dernier message du salon",
  aliases: ["latestmessage", "lastmsgid"],
  usage: "lastmessage",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    try {
      const fetched = await message.channel.messages.fetch({ limit: 1 });
      const last = [...fetched.values()].sort((a, b) => (b.createdTimestamp || 0) - (a.createdTimestamp || 0))[0];

      if (!last) return message.channel.send("> 📭 Aucun message dans ce salon.");

      const age = last.createdTimestamp ? Math.round((Date.now() - last.createdTimestamp) / 1000) : null;
      const human = age === null ? "?" : age < 60 ? `${age}s` : age < 3600 ? `${Math.round(age / 60)}min` : `${Math.round(age / 3600)}h`;

      await message.channel.send(
        `> 🧾 **Dernier message** de <#${message.channel.id}>\n` +
          `> Auteur : ${last.author?.tag || last.author?.username || "?"} (\`${last.author?.id}\`)\n` +
          `> ID : \`${last.id}\` • Il y a ${human}\n` +
          `> Pièces jointes : ${last.attachments?.size ?? 0} • Embeds : ${last.embeds?.length ?? 0}\n` +
          `> Contenu : ${(last.content || "*vide*").replace(/\s+/g, " ").slice(0, 300)}`
      );
    } catch (err) {
      await message.channel.send(`> ❌ Lecture impossible (${err.message}).`);
    }
  },
};
