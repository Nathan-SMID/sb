export default {
  name: "clearfast",
  description: "Clear rapide (par lots)",
  usage: "clearfast <nombre>",
  category: "chat",
  cooldown: 5,
  async execute(client, message, args) {
    const n = Math.min(Math.max(parseInt(args[0], 10) || 10, 1), 100);
    try {
      const fetched = await message.channel.messages.fetch({ limit: n });
      const ids = [...fetched.keys()];
      if (message.guild && typeof message.channel.bulkDelete === "function") {
        const deleted = await message.channel.bulkDelete(ids, true);
        return message.channel.send(`> ✅ ${deleted.size} message(s) supprimé(s).`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
      }
      let c = 0;
      for (const id of ids) { try { await message.channel.messages.delete(id); c++; } catch (e) {} }
      return message.channel.send(`> ✅ ${c} message(s) supprimé(s).`);
    } catch (e) {
      return message.channel.send("> ❌ Clear rapide impossible.");
    }
  },
};
