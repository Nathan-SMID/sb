export default {
  name: "raffle",
  description: "Tire au sort un gagnant parmi des membres",
  aliases: ["tirage", "giveawaypick"],
  usage: "raffle @a @b @c ...",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const users = message.mentions?.users;
    if (!users || users.size < 2) {
      return message.channel.send(`> ❌ Mentionne au moins 2 membres : \`${client.prefix}raffle @a @b\``);
    }

    const pool = [...users.values()];
    const winner = pool[Math.floor(Math.random() * pool.length)];

    await message.channel.send(
      `> 🎟️ **Tirage au sort** (${pool.length} participants)\n` +
        `> 🏆 Gagnant : **${winner.tag ?? winner.username}** (<@${winner.id}>)`
    );
  },
};
