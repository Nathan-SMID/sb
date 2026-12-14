export default {
  name: "clearallmsg",
  description: "Supprimer tous tes messages et ceux des webhooks du salon",
  usage: "clearallmsg",
  category: "chat",
  cooldown: 10,
  async execute(client, message, args) {
    try {
      let cursor = null;
      let deleted = 0;
      for (let page = 0; page < 20; page++) {
        const fetched = await message.channel.messages.fetch({ limit: 100, before: cursor || undefined });
        if (!fetched.size) break;
        const targets = [...fetched.values()].filter(m => m.author.id === client.user.id || m.author.bot);
        for (const m of targets) { try { await m.delete(); deleted++; } catch (e) {} }
        cursor = fetched.last().id;
        if (fetched.size < 100) break;
      }
      return message.channel.send(`> ✅ ${deleted} message(s) supprimé(s).`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    } catch (e) {
      return message.channel.send("> ❌ Nettoyage impossible.");
    }
  },
};
