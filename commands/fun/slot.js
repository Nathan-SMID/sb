const ICONS = ["🍒", "🍋", "🔔", "⭐", "🥔", "💎"];
const pick = () => ICONS[Math.floor(Math.random() * ICONS.length)];

export default {
  name: "slot",
  description: "Machine à sous",
  usage: "slot",
  category: "fun",
  cooldown: 3,
  async execute(client, message) {
    const a = pick(), b = pick(), c = pick();
    const win = a === b && b === c;
    return message.channel.send(`🎰 [ ${a} | ${b} | ${c} ]\n> ${win ? "🎉 JACKPOT !" : "Pas gagné, retry."}`);
  },
};
