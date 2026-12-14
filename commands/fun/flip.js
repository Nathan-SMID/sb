export default {
  name: "flip",
  description: "Lancer une pièce",
  usage: "flip",
  category: "fun",
  cooldown: 2,
  async execute(client, message) {
    return message.channel.send(Math.random() < 0.5 ? "🪙 **Pile**" : "🪙 **Face**");
  },
};
