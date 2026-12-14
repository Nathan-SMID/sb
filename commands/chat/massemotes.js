const EMOTES = ["😂", "🔥", "💀", "👀", "🥔", "🎮", "✨", "💯", "🤡", "🚀", "😎", "🙃", "⚡", "🧠", "🍕", "🎉", "👑", "🫡", "😭", "🤠"];

export default {
  name: "massemotes",
  description: "Envoyer plusieurs emotes",
  usage: "massemotes [nombre]",
  category: "chat",
  cooldown: 10,
  async execute(client, message, args) {
    const n = Math.min(Math.max(parseInt(args[0], 10) || 10, 1), 20);
    try {
      for (let i = 0; i < n; i++) await message.channel.send(EMOTES[i % EMOTES.length]);
    } catch (e) {}
  },
};
