export default {
  name: "clearself",
  aliases: ["clearmine"],
  description: "Supprimer ses propres messages récents dans le salon",
  usage: "clearself [nombre] (max 50)",
  category: "util",
  cooldown: 5,
  async execute(client, message, args) {
    const n = Math.min(Math.max(parseInt(args[0], 10) || 10, 1), 50);
    try {
      const fetched = await message.channel.messages.fetch({ limit: 100 });
      const mine = [...fetched.values()].filter(m => m.author.id === client.user.id).slice(0, n);
      let deleted = 0;
      for (const m of mine) {
        try { await m.delete(); deleted++; } catch (e) {}
      }
      return message.channel.send(`> ✅ ${deleted} message(s) supprimé(s).`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    } catch (e) {
      return message.channel.send("> ❌ Nettoyage impossible.");
    }
  },
};
