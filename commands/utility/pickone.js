export default {
  name: "pickone",
  description: "Choisit un élément au hasard dans une liste",
  aliases: ["choisir", "pickrandom"],
  usage: "pickone a, b, c",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const items = args.join(" ").split(/[,;]/).map(s => s.trim()).filter(Boolean);

    if (!items.length) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}pickone pizza, sushi, burger\``);
    }

    const winner = items[Math.floor(Math.random() * items.length)];
    await message.channel.send(
      `> 🎯 **Choix** parmi ${items.length}\n> → **${winner}**`
    );
  },
};
