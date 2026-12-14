export default {
  name: "export",
  aliases: ["exportchat"],
  description: "Exporter les derniers messages du salon en texte",
  usage: "export [nombre] (max 100)",
  category: "util",
  cooldown: 10,
  async execute(client, message, args) {
    const n = Math.min(Math.max(parseInt(args[0], 10) || 20, 1), 100);
    try {
      const fetched = await message.channel.messages.fetch({ limit: n });
      const lines = [...fetched.values()]
        .reverse()
        .map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content.replace(/\n/g, "\\n")}`);
      const out = lines.join("\n");
      if (out.length <= 1900) return message.channel.send("```txt\n" + out + "\n```");
      for (let i = 0; i < out.length; i += 1900) {
        await message.channel.send("```txt\n" + out.slice(i, i + 1900) + "\n```");
      }
    } catch (e) {
      return message.channel.send("> ❌ Export impossible.");
    }
  },
};
