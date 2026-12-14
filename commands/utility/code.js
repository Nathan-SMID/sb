function rot13(value) {
  return value.replace(/[a-zA-Z]/g, char => {
    const base = char <= "Z" ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
  });
}

export default {
  name: "code",
  description: "Coder un message",
  usage: "code <texte> | code decode <texte> | code b64 <texte>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ").trim();
    if (!raw) return message.channel.send("> Usage: `code <texte> | code decode <texte> | code b64 <texte>`");
    const mode = String(args[0] || "").toLowerCase();
    const text = args.slice(1).join(" ").trim();
    if (mode === "b64" || mode === "base64") {
      const value = text || raw;
      return message.channel.send(`> \`${Buffer.from(value, "utf8").toString("base64").slice(0, 1900)}\``);
    }
    if (mode === "decode" || mode === "dec") {
      if (!text) return message.channel.send("> Usage: `code decode <texte>`");
      return message.channel.send(`> \`${rot13(text).slice(0, 1900)}\``);
    }
    return message.channel.send(`> \`${rot13(raw).slice(0, 1900)}\``);
  },
};
