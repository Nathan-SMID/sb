export default {
  name: "wheel",
  description: "Tourne une roue pour choisir parmi des options",
  aliases: ["roue", "spin", "picker"],
  usage: "wheel option1, option2, option3",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ");
    if (!raw.includes(",")) {
      return message.channel.send(
        `> ❌ Sépare les options par des virgules.\n> Ex : \`${client.prefix}wheel pizza, sushi, burger\``
      );
    }

    const options = raw.split(",").map(o => o.trim()).filter(Boolean);
    if (options.length < 2) return message.channel.send("> ❌ Il faut au moins 2 options.");

    const winner = options[Math.floor(Math.random() * options.length)];

    await message.channel.send(
      `> 🎡 **Roue**\n` +
        `> Options : ${options.join(" • ")}\n` +
        `> 🏆 Résultat : **${winner}**`
    );
  },
};
