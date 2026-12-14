const INSULTS = [
  "t'as deux neurones et ils se battent pour la troisième place",
  "tu es la raison pour laquelle les notices ont des instructions",
  "même mon café instantané a plus de profondeur que toi",
  "tu brilles par ton absence, surtout quand on a besoin de toi",
  "t'es comme un nuage : quand il part, il fait beau",
  "tu as le charisme d'une notice de montage Ikea",
  "ton unique talent c'est de rendre le Wi-Fi lent",
  "t'as été fabriqué avec des pièces détachées d'un autre modèle",
  "tu confonds vitesse et précipitation depuis toujours",
  "t'es la version bêta de quelqu'un qui n'est jamais sorti",
  "tu réfléchis tellement lentement qu'on entend le ventilateur",
  "si l'intelligence était un virus, tu serais immunisé",
  "ton avis a été mis en quarantaine par la nature",
  "t'es le genre de personne qui cherche le mode d'emploi d'une cuillère",
  "même ton ombre hésite à te suivre",
];

export default {
  name: "insult",
  description: "Envoie une vanne légère",
  aliases: ["vanne", "taquine"],
  usage: "insult [@membre]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const target = message.mentions?.users?.first();
    const joke = INSULTS[Math.floor(Math.random() * INSULTS.length)];

    const label = target ? (target.tag || target.username || `<@${target.id}>`) : null;

    await message.channel.send(
      label ? `> ${label}, ${joke} 😌` : `> ${joke} 😌`
    );
  },
};
