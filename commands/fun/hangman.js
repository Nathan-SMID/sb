const WORDS = [
  "banane", "fusee", "dragon", "fromage", "musique", "planete", "jardin",
  "soleil", "chateau", "pomme", "voiture", "montagne", "souris", "orange",
  "guitare", "tigre", "nuage", "poisson", "bouteille", "chevalier",
  "escalier", "horloge", "pyramide", "citron", "cerise", "avion",
];

const STAGES = [
  "\n```\n  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========```",
  "\n```\n  +---+\n  |   |\n  O   |\n      |\n      |\n      |\n=========```",
  "\n```\n  +---+\n  |   |\n  O   |\n  |   |\n      |\n      |\n=========```",
  "\n```\n  +---+\n  |   |\n  O   |\n /|   |\n      |\n      |\n=========```",
  "\n```\n  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n      |\n=========```",
  "\n```\n  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n      |\n=========```",
  "\n```\n  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n      |\n=========```",
];

// état par salon
const games = new Map();

function render(g) {
  const word = g.word.split("").map(c => (g.guessed.has(c) ? c : "_")).join(" ");
  return `${STAGES[g.errors]}\n> Mot : **${word}**\n> Lettres ratées : ${[...g.guessed].filter(c => !g.word.includes(c)).join(" ") || "—"}`;
}

export default {
  name: "hangman",
  description: "Joue au pendu",
  aliases: ["pendu"],
  usage: "hangman [lettre|stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const key = message.channel.id;
    const g = games.get(key);
    const arg = (args[0] || "").toLowerCase();

    if (!g || arg === "restart" || arg === "new") {
      const word = WORDS[Math.floor(Math.random() * WORDS.length)];
      games.set(key, { word, guessed: new Set(), errors: 0 });
      return message.channel.send(`> 🪢 **Pendu** — devine le mot !\n${render(games.get(key))}\n> Propose une lettre : \`${client.prefix}hangman <lettre>\``);
    }

    if (arg === "stop") {
      games.delete(key);
      return message.channel.send(`> 🛑 Partie arrêtée. Le mot était **${g.word}**.`);
    }

    if (!/^[a-z]$/i.test(arg)) {
      return message.channel.send(`> ❌ Envoie une seule lettre.`);
    }

    if (g.guessed.has(arg)) return message.channel.send(`> ⚠️ Lettre **${arg}** déjà utilisée.`);

    g.guessed.add(arg);
    if (!g.word.includes(arg)) g.errors++;

    const solved = g.word.split("").every(c => g.guessed.has(c));

    if (solved) {
      games.delete(key);
      return message.channel.send(`> 🎉 **Gagné !** Le mot était **${g.word}**.`);
    }
    if (g.errors >= 6) {
      games.delete(key);
      return message.channel.send(`> 💀 **Perdu !** Le mot était **${g.word}**.\n${STAGES[6]}`);
    }

    await message.channel.send(render(g));
  },
};
