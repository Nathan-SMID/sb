export default {
  name: "clear",
  description: "Supprimer N messages du salon",
  usage: "clear <nombre>",
  category: "chat",
  cooldown: 5,
  async execute(client, message, args) {
    const n = Math.min(Math.max(parseInt(args[0], 10) || 10, 1), 100);
    try {
      const fetched = await message.channel.messages.fetch({ limit: n });
      let count = 0;
      for (const m of fetched.values()) {
        try { await m.delete(); count++; } catch (e) {}
      }
      return message.channel.send(`> ✅ ${count} message(s) supprimé(s).`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    } catch (e) {
      return message.channel.send("> ❌ Clear impossible.");
    }
  },
};
