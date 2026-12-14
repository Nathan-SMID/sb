const OPENERS = [
  "Il était une fois un type de Nantes",
  "Un vieux marin du port de Brest",
  "Une dame très fière de Lille",
  "Un robot fatigué de Lyon",
  "Un chat trop gros de Marseille",
];

const MIDDLES = [
  "qui rangeait ses chaussettes par taille",
  "qui parlait aux mouettes en latin",
  "qui comptait ses pas en bougonnant",
  "qui rêvait de devenir nugget",
  "qui buvait son café à la paille",
];

const CLOSERS = [
  "il finit tout nu sur le quai",
  "et partit en stop vers l'été",
  "on ne le revit plus jamais",
  "il en rit pendant des années",
  "et tout le quartier applaudit",
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export default {
  name: "limerick",
  description: "Génère un limerick absurde",
  aliases: ["comptine", "rimaille"],
  usage: "limerick",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    await message.channel.send(
      `> 🎭 **Limerick**\n\n` +
        `> ${pick(OPENERS)}\n` +
        `> ${pick(MIDDLES)}\n` +
        `> ${pick(MIDDLES)}\n` +
        `> ${pick(CLOSERS)}`
    );
  },
};
