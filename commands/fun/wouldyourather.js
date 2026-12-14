const QUESTIONS = [
  ["avoir des ailes", "respirer sous l'eau"],
  ["ne plus jamais mentir", "ne plus jamais dormir"],
  ["être invisible", "lire dans les pensées"],
  ["voyager dans le passé", "voir le futur"],
  ["être riche mais seul", "pauvre mais entouré"],
  ["manger que du sucré", "manger que du salé"],
  ["parler toutes les langues", "jouer de tous les instruments"],
  ["ne plus utiliser internet", "ne plus regarder de films"],
  ["avoir un ami imaginaire", "avoir un ennemi invisible"],
  ["vivre sans musique", "vivre sans films"],
  ["être toujours en retard", "toujours trop en avance"],
  ["savoir voler", "savoir téléporter"],
  ["avoir 6 doigts", "avoir 6 orteils"],
  ["manger épicé pour toujours", "manger fade pour toujours"],
];

export default {
  name: "wouldyourather",
  description: "Tu préfères... ?",
  aliases: ["wyr", "tuferaisquoi"],
  usage: "wouldyourather",
  category: "fun",
  type: "both",
  permissions: ["SendMessages", "AddReactions"],
  cooldown: 3,

  async execute(client, message) {
    const [a, b] = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    const msg = await message.channel.send(
      `> 🤔 **Tu préfères...**\n\n> 🅰️ ${a}\n> 🅱️ ${b}`
    );
    await msg.react("🅰️").catch(() => {});
    await msg.react("🅱️").catch(() => {});
  },
};
