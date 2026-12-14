const CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{};:,.?";

export default {
  name: "password",
  description: "Password generator",
  usage: "password [longueur]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const len = Math.min(Math.max(parseInt(args[0], 10) || 16, 4), 64);
    let out = "";
    for (let i = 0; i < len; i++) out += CHARS[Math.floor(Math.random() * CHARS.length)];
    await message.channel.send(`> \`${out}\``).catch(() => {});
  },
};
