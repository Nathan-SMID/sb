import { getText } from "../../utils/TextInput.js";

export default {
  name: "ngram",
  description: "Compte les séquences répétées de n mots ou lettres",
  aliases: ["ngrams", "seqfreq"],
  usage: "ngram <1-5> <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let n = parseInt(args[0], 10);
    let rest = args.slice(1);

    if (isNaN(n) || n < 1 || n > 5) {
      n = 2;
      rest = args;
    }

    const text = (await getText(message, rest)).trim();
    if (!text) return message.channel.send(`❌ Usage : \`${client.prefix}ngram 2 <texte>\``);

    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    const counts = new Map();
    for (let i = 0; i + n <= words.length; i++) {
      const gram = words.slice(i, i + n).join(" ");
      counts.set(gram, (counts.get(gram) || 0) + 1);
    }

    const top = [...counts.entries()]
      .filter(([, c]) => c > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15);

    if (!top.length) {
      return message.channel.send(`> ℹ️ Aucune répétition de ${n} mot(s) — ${words.length} mots analysés.`);
    }

    await message.channel.send(
      `> 🔁 **${n}-grammes répétés** (${words.length} mots)\n` +
        top.map(([gram, c]) => `> ${c}× ${gram}`).join("\n").slice(0, 1800)
    );
  },
};
