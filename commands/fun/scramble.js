const WORDS = [
  "ordinateur", "telephone", "musique", "jardin", "montagne", "bouteille",
  "chevalier", "pyramide", "escalier", "horloge", "fromage", "dragon",
  "planete", "soleil", "voiture", "poisson", "guitare", "citron",
  "aventure", "chocolat", "papillon", "librairie", "fenetre", "chapeau",
];

const games = new Map();

function scramble(word) {
  const arr = word.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const out = arr.join("");
  return out === word ? scramble(word) : out;
}

export default {
  name: "scramble",
  description: "Devine le mot mélangé",
  aliases: ["anagramgame", "motmelange"],
  usage: "scramble [réponse|stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const key = message.channel.id;
    const g = games.get(key);
    const guess = (args[0] || "").toLowerCase();

    if (!g || guess === "new" || guess === "restart") {
      const word = WORDS[Math.floor(Math.random() * WORDS.length)];
      games.set(key, { word });
      return message.channel.send(`> 🔀 **Mot mélangé :** \`${scramble(word)}\`\n> Devine avec \`${client.prefix}scramble <mot>\` (ou \`stop\`).`);
    }

    if (guess === "stop") {
      games.delete(key);
      return message.channel.send(`> 🛑 Partie arrêtée. Le mot était **${g.word}**.`);
    }

    if (guess === g.word) {
      games.delete(key);
      return message.channel.send(`> 🎉 **Bien joué !** C'était **${g.word}**.`);
    }

    await message.channel.send(`> ❌ Non, ce n'est pas ça. Réessaie !`);
  },
};
