const FRAMES = ["( •‿• )", "( ｡•‿•｡)", "( ◕‿◕ )", "( ｡◕‿◕｡)"];

export default {
  name: "petpet",
  description: "Animation petpet",
  usage: "petpet [mention]",
  category: "fun",
  cooldown: 5,
  async execute(client, message) {
    const user = message.mentions.users.first() || message.author;
    const msg = await message.channel.send(`> ${user}\n\`${FRAMES[0]}\``);
    for (let i = 1; i < FRAMES.length; i++) {
      await new Promise(r => setTimeout(r, 250));
      await msg.edit(`> ${user}\n\`${FRAMES[i]}\``).catch(() => {});
    }
  },
};
