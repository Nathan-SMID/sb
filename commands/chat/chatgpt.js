export default {
  name: "chatgpt",
  aliases: ["askgpt", "gpt"],
  description: "Poser une question à l'IA",
  usage: "chatgpt <question>",
  category: "chat",
  cooldown: 5,
  async execute(client, message, args) {
    const q = args.join(" ");
    if (!q) return message.channel.send("> Usage: `chatgpt <question>`");
    try {
      const { default: AIManager } = await import("../../utils/AIManager.js");
      const answer = await AIManager.generateContent(q);
      const text = String(answer || "Pas de réponse.");
      if (text.length <= 1900) return message.channel.send(text);
      for (let i = 0; i < text.length; i += 1900) await message.channel.send(text.slice(i, i + 1900));
    } catch (e) {
      return message.channel.send("> ❌ IA indisponible (vérifie `config.yaml` et les dépendances).");
    }
  },
};
