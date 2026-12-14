function shiftChar(ch, n) {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + n + 26) % 26) + 65);
  if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + n + 26) % 26) + 97);
  return ch;
}

export default {
  name: "cesar",
  description: "Commande Cesar",
  usage: "cesar <décalage> <message>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const n = parseInt(args[0], 10);
    const text = args.slice(1).join(" ");
    if (!Number.isFinite(n) || !text) return message.channel.send("> Usage: `cesar <décalage> <message>`");
    const out = [...text].map(ch => shiftChar(ch, n)).join("");
    return message.channel.send(`> \`${out.slice(0, 1900)}\``);
  },
};
