export default {
  name: "idemoji",
  description: "Commande Idemoji",
  usage: "idemoji <emoji>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const raw = args[0] || "";
    const match = /<a?:([^:]+):(\d{15,20})>/.exec(raw);
    if (!match) return message.channel.send("> Emoji personnalisé introuvable (les emojis Unicode n'ont pas d'ID).");
    return message.channel.send(`> **${match[1]}** — \`${match[2]}\` — ${raw.startsWith("<a:") ? "animé" : "statique"}`);
  },
};
