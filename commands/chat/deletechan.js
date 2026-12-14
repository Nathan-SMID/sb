export default {
  name: "deletechan",
  description: "Supprimer tes messages dans un salon précis",
  usage: "deletechan <ID_DU_SALON>",
  category: "chat",
  cooldown: 10,
  async execute(client, message, args) {
    const id = args[0];
    if (!id || !/^\d{15,20}$/.test(id)) return message.channel.send("> Usage: `deletechan <ID du salon>`");
    let channel;
    try { channel = await client.channels.fetch(id); } catch (e) {}
    if (!channel?.messages?.fetch) return message.channel.send("> ❌ Salon introuvable.");
    try {
      let deleted = 0;
      let before;
      for (let page = 0; page < 20; page++) {
        const fetched = await channel.messages.fetch({ limit: 100, ...(before ? { before } : {}) });
        if (!fetched.size) break;
        for (const m of fetched.values()) if (m.author.id === client.user.id) { try { await m.delete(); deleted++; } catch (e) {} }
        before = fetched.last().id;
        if (fetched.size < 100) break;
      }
      return message.channel.send(`> ✅ ${deleted} message(s) supprimé(s) dans <#${id}>.`);
    } catch (e) {
      return message.channel.send("> ❌ Suppression impossible.");
    }
  },
};
