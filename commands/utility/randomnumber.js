export default {
  name: "randomnumber",
  description: "Génère un ou plusieurs nombres aléatoires",
  aliases: ["rng", "randnum", "dé"],
  usage: "randomnumber [min=1] [max=100] [quantité=1]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    let min = parseInt(args[0], 10);
    let max = parseInt(args[1], 10);
    let count = parseInt(args[2], 10);

    if (isNaN(min)) min = 1;
    if (isNaN(max)) max = 100;
    if (isNaN(count)) count = 1;

    if (min > max) [min, max] = [max, min];
    count = Math.min(Math.max(count, 1), 50);

    const values = Array.from(
      { length: count },
      () => Math.floor(Math.random() * (max - min + 1)) + min
    );

    await message.channel.send(
      count === 1
        ? `> 🎲 **${values[0]}** (entre ${min} et ${max})`
        : `> 🎲 **${count} nombres** (${min}–${max})\n> ${values.join(", ")}`
    );
  },
};
