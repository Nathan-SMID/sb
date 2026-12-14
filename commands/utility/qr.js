export default {
  name: "qr",
  description: "Génère un QR code",
  aliases: ["qrcode", "qrgen"],
  usage: "qr <texte|url>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const text = args.join(" ").trim();
    if (!text) return message.channel.send(`> ❌ Usage : \`${client.prefix}qr <texte>\``);

    const url = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(text)}`;
    await message.channel.send(`> 🔳 **QR code**\n> ${url}`);
  },
};
