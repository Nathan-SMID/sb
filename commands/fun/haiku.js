const LINE5 = [
  "un vent froid se lève",
  "la pluie sur le toit",
  "un chat sur le mur",
  "silence du soir",
  "l'aube grise hésite",
  "le train siffle au loin",
  "une feuille tombe",
  "la lampe s'éteint",
  "l'encre sur la page",
  "des pas dans la neige",
  "le pain sur la table",
  "un rire d'enfant",
];

const LINE7 = [
  "les nuages glissent lentement sur la ville",
  "les feuilles mortes dansent au bord du chemin",
  "un oiseau traverse le ciel sans un bruit",
  "le café refroidit pendant que je regarde",
  "les lampes du quai tremblent dans le brouillard",
  "le vent tourne autour des maisons endormies",
  "des mots oubliés remontent sans prévenir",
  "la mer respire encore sous le pont de bois",
  "les ombres s'allongent sur le sable tiède",
  "un vieux livre ouvert attend une main",
  "la ville murmure derrière les volets",
  "le silence se pose au bord de la tasse",
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export default {
  name: "haiku",
  description: "Génère un haïku (5-7-5)",
  aliases: ["haikai", "poemejaponais"],
  usage: "haiku",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    await message.channel.send(
      `> 🍃 **Haïku**\n\n` +
        `> ${pick(LINE5)}\n` +
        `> ${pick(LINE7)}\n` +
        `> ${pick(LINE5)}`
    );
  },
};
