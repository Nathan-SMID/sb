const QUESTIONS = [
  ["Quelle est la capitale de la France ?", ["Paris", "Lyon", "Marseille"], 0],
  ["Combien d'yeux a un tater ?", ["1", "2", "3"], 2],
  ["Quel est le préfixe par défaut de AZUR SB ?", [".", "+", "!"], 1],
  ["Quel langage utilise ce bot ?", ["Python", "JavaScript", "Rust"], 1],
];

export default {
  name: "quiz",
  description: "Question de quiz aléatoire",
  usage: "quiz [catégorie]",
  category: "fun",
  cooldown: 3,
  async execute(client, message) {
    const [q, choices, answer] = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    return message.channel.send(`> **Quiz** ${q}\n` + choices.map((c, i) => `${i + 1}. ${c}`).join("\n") + `\n> Réponse: ||${choices[answer]}||`);
  },
};
