function code(n) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < n; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default {
  name: "nitroxd",
  description: "Génère lien de nitro :)",
  usage: "nitroxd",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    const link = `https://discord.gift/${code(16)}`;
    await message.channel.send(link).catch(() => {});
  },
};
