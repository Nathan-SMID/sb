const ADJ = [
  "Sombre", "Rapide", "Silencieux", "Givré", "Solaire", "Nocturne", "Sauvage",
  "Discret", "Farouche", "Brumeux", "Électrique", "Ancien", "Fugace", "Tranquille",
  "Acide", "Lunaire", "Sismique", "Vaporeux", "Cristallin", "Souterrain",
];

const NOUN = [
  "Renard", "Corbeau", "Vent", "Sablier", "Mirage", "Totem", "Orage", "Cactus",
  "Faucon", "Cristal", "Charbon", "Orbite", "Vortex", "Prisme", "Labrador",
  "Mammouth", "Cèdre", "Basalte", "Comète", "Puzzle",
];

const SUFFIX = ["", "42", "77", "_x", "0", "13", "666", "99", "7", "_fr", "2000"];

export default {
  name: "namegen",
  description: "Génère un pseudo aléatoire",
  aliases: ["genname", "nickgen"],
  usage: "namegen [quantité=1]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const count = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), 10);
    const pick = list => list[Math.floor(Math.random() * list.length)];

    const names = Array.from({ length: count }, () => {
      const style = Math.random();
      if (style < 0.4) return `${pick(ADJ)}${pick(NOUN)}${pick(SUFFIX)}`;
      if (style < 0.7) return `${pick(NOUN)}_${pick(ADJ)}${pick(SUFFIX)}`;
      return `${pick(ADJ)}_${pick(NOUN)}_${pick(SUFFIX)}`.replace(/_+$/, "");
    });

    await message.channel.send(`> 🪪 **Pseudo(s)**\n> ${names.join("\n> ")}`);
  },
};
