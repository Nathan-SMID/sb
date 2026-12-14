export default {
  name: "hextext",
  description: "Convertit du texte en hexadécimal et inversement",
  aliases: ["tohex", "fromhex", "hex"],
  usage: "hextext <enc|dec> <texte|hex>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const mode = (args.shift() || "").toLowerCase();
    const text = args.join(" ");

    if (!mode || !text || !["enc", "encode", "dec", "decode"].includes(mode)) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}hextext enc <texte>\` ou \`${client.prefix}hextext dec <hex>\``);
    }

    if (mode.startsWith("enc")) {
      const hex = Buffer.from(text, "utf8").toString("hex");
      return message.channel.send(`> 🔡 **Hex**\n\`${hex}\``);
    }

    const clean = text.replace(/[^0-9a-fA-F]/g, "");
    if (clean.length % 2 !== 0) return message.channel.send("> ❌ Hex invalide (longueur impaire).");
    const decoded = Buffer.from(clean, "hex").toString("utf8");
    await message.channel.send(`> 🔤 **Texte**\n${decoded}`);
  },
};
