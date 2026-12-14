const RIDDLES = [
  { q: "Plus j'en prends, plus j'en laisse. Qui suis-je ?", a: "Les pas" },
  { q: "J'ai des dents mais je ne mords pas. Qui suis-je ?", a: "Le peigne" },
  { q: "J'ai un chapeau mais pas de tête, un pied mais pas de chaussure. Qui suis-je ?", a: "Le champignon" },
  { q: "Je parle toutes les langues mais je n'ai pas de bouche. Qui suis-je ?", a: "L'écho" },
  { q: "Plus je sèche, plus je deviens mouillé. Qui suis-je ?", a: "La serviette" },
  { q: "Je tombe sans jamais me blesser. Qui suis-je ?", a: "La pluie" },
  { q: "J'ai des villes mais pas de maisons, des forêts mais pas d'arbres. Qui suis-je ?", a: "La carte" },
  { q: "Je vole sans ailes, je pleure sans yeux. Qui suis-je ?", a: "Le nuage" },
  { q: "Quand on me nomme, on me brise. Qui suis-je ?", a: "Le silence" },
  { q: "J'avance toujours mais je ne recule jamais. Qui suis-je ?", a: "Le temps" },
  { q: "J'ai une aiguille mais je ne couds pas. Qui suis-je ?", a: "La boussole" },
  { q: "Je suis plein de trous et pourtant je retiens l'eau. Qui suis-je ?", a: "L'éponge" },
];

const pending = new Map();

export default {
  name: "riddle",
  description: "Pose une devinette",
  aliases: ["devinette", "enigme"],
  usage: "riddle [reveal]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const key = message.channel.id;
    const sub = (args[0] || "").toLowerCase();

    if (sub === "reveal" || sub === "answer" || sub === "solution") {
      const current = pending.get(key);
      if (!current) return message.channel.send("> ℹ️ Aucune devinette en cours. `riddle` pour en lancer une.");
      pending.delete(key);
      return message.channel.send(`> 💡 **Réponse :** ${current.a}`);
    }

    const riddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
    pending.set(key, riddle);
    await message.channel.send(`> ❓ **Devinette**\n> ${riddle.q}\n> \`${client.prefix}riddle reveal\` pour la réponse.`);
  },
};
