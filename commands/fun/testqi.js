const QUESTIONS = [
  ["1, 1, 2, 3, 5, ?", "8"],
  ["Si A=1 et B=2, C=?", "3"],
  ["Un tater a 3 yeux, 2 taters ont ?", "6"],
];

export default {
  name: "testqi",
  description: "Test de QI (logique)",
  usage: "testqi",
  category: "fun",
  cooldown: 5,
  async execute(client, message) {
    const [q, answer] = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    return message.channel.send(`> **Test QI** ${q}\n> Réponse: ||${answer}||`);
  },
};
