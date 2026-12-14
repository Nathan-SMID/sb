export default {
  name: "base64",
  description: "⏳ Encode/Décode en Base64",
  usage: "base64 <texte> | base64 decode <encoded>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ").trim();
    if (!raw) return message.channel.send("> Usage: `base64 <texte>` ou `base64 decode <encoded>`");
    const decode = /^(decode|dec|d)$/i.test(args[0]);
    const value = decode ? args.slice(1).join(" ").trim() : raw;
    try {
      const result = decode ? Buffer.from(value, "base64").toString("utf8") : Buffer.from(value, "utf8").toString("base64");
      return message.channel.send(`> \`${result.slice(0, 1900)}\``);
    } catch (e) {
      return message.channel.send("> ❌ Base64 invalide.");
    }
  },
};
