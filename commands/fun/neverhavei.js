const PROMPTS = [
  "mangé une pizza à 4h du matin",
  "menti pour éviter une sortie",
  "dormi plus de 16 heures d'affilée",
  "parlé à mon animal comme à un humain",
  "raté un rendez-vous à cause d'un film",
  "chanté sous la douche à plein volume",
  "regardé un épisode en cachette",
  "oublié le prénom de quelqu'un en pleine conversation",
  "commandé à manger deux fois dans la même soirée",
  "simulé une panne de réveil",
  "fait semblant de ne pas entendre pour éviter quelqu'un",
  "mangé le dessert de quelqu'un d'autre",
  "pleuré devant un dessin animé",
  "cherché mon téléphone avec ma lampe de mon téléphone",
  "envoyé un message au mauvais groupe",
];

export default {
  name: "neverhavei",
  description: "Je n'ai jamais...",
  aliases: ["neverhaveiever", "jeunai"],
  usage: "neverhavei",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const p = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
    await message.channel.send(`> 🙈 **Je n'ai jamais jamais...**\n> ...${p}.`);
  },
};
