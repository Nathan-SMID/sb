function fmt(ts) {
  return new Date(ts).toLocaleString("fr-FR");
}

export default {
  name: "antidelete",
  description: "Liste les messages supprimés mis en cache sur le serveur",
  aliases: ["deletedlog", "delsnipeall"],
  usage: "antidelete [salon] [nombre]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const cache = client._deletedMessages;
    if (!cache || !cache.size) {
      return message.channel.send("> 🗑️ Aucun message supprimé en cache depuis le dernier redémarrage.");
    }

    const channelArg = (args[0] || "").replace(/[<#>]/g, "");
    const limit = Math.min(Math.max(parseInt(args[1] || args[0], 10) || 20, 1), 50);

    let entries = [];
    for (const [channelId, list] of cache) {
      if (channelArg && /^\d+$/.test(channelArg) && channelId !== channelArg) continue;
      for (const item of list || []) entries.push({ channelId, ...item });
    }

    entries.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    if (!entries.length) return message.channel.send("> 🗑️ Aucun message supprimé pour ce salon.");

    const lines = entries.slice(0, limit).map((e) => {
      const who = e.author?.tag || e.author?.username || "?";
      const text = (e.content || "").replace(/\s+/g, " ").slice(0, 70) || "*média*";
      return `> \`${e.channelId}\` **${who}** — ${text} • ${fmt(e.timestamp)}`;
    });

    await message.channel.send(
      `> 🗑️ **${entries.length}** message(s) supprimé(s) en cache\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
