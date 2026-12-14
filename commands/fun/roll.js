export default {
  name: "roll",
  description: "Lancer un dé à N faces",
  usage: "roll [faces]",
  category: "fun",
  cooldown: 2,
  async execute(client, message, args) {
    const faces = Math.min(Math.max(parseInt(args[0], 10) || 6, 2), 1000);
    const n = Math.floor(Math.random() * faces) + 1;
    return message.channel.send(`🎲 D${faces} → **${n}**`);
  },
};
