export default {
  name: "progress",
  description: "Affiche une barre de progression",
  aliases: ["progressbar", "bar"],
  usage: "progress <valeur> [max=100] [taille=20]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const value = parseFloat(String(args[0] || "").replace(",", "."));
    if (isNaN(value)) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}progress 45 [max] [taille]\``);
    }

    const max = Math.abs(parseFloat(args[1])) || 100;
    const size = Math.min(Math.max(parseInt(args[2], 10) || 20, 5), 40);

    const ratio = Math.max(0, Math.min(1, value / max));
    const filled = Math.round(ratio * size);
    const bar = "█".repeat(filled) + "░".repeat(size - filled);

    await message.channel.send(`> ${bar} **${Math.round(ratio * 100)}%** (${value}/${max})`);
  },
};
