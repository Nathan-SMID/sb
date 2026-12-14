export default {
  name: "art",
  description: "Texte en ASCII art avec wrapping",
  usage: "art <texte>",
  category: "divers",
  cooldown: 5,
  async execute(client, message, args) {
    const text = args.join(" ");
    if (!text) return message.channel.send("> Usage: `art <texte>`");
    try {
      const { default: figlet } = await import("figlet");
      const chunks = text.match(/.{1,12}(\s|$)/g) || [text];
      const art = chunks.map(c => figlet.textSync(c.trim(), { font: "Standard", width: 80, whitespaceBreak: true })).join("\n");
      if (art.length <= 1900) return message.channel.send("```\n" + art + "\n```");
      for (let i = 0; i < art.length; i += 1900) await message.channel.send("```\n" + art.slice(i, i + 1900) + "\n```");
    } catch (e) {
      return message.channel.send("```\n" + text.toUpperCase() + "\n```");
    }
  },
};
