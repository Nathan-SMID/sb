const JOKES = [
  "Pourquoi les plongeurs plongent-ils toujours en arrière ? Parce que sinon ils tombent dans le bateau.",
  "Qu'est-ce qu'un canif ? Un petit fien.",
  "Comment appelle-t-on un chat qui s'appelle comme son père ? Un chavie.",
  "Que dit une imprimante dans l'eau ? J'ai papier.",
  "Pourquoi l'épouvantail a-t-il eu un prix ? Parce qu'il était exceptionnel dans son domaine.",
  "Qu'est-ce qu'un crocodile qui surveille une crèche ? Un croque-mitaine.",
  "Pourquoi les poissons détestent-ils l'ordinateur ? Parce qu'ils ont peur du net.",
  "Quel est le comble pour un électricien ? De ne pas être au courant.",
  "Que fait un tigre qui traverse la route ? Il suit les clous du passage piéton.",
  "Pourquoi les maths sont tristes ? Parce qu'elles ont trop de problèmes.",
  "Qu'est-ce qu'une pizza qui parle ? Une pizza qui a du répondant.",
  "Comment appelle-t-on un boomerang qui ne revient pas ? Un bout de bois.",
  "Pourquoi le livre de maths est-il triste ? Il a trop de problèmes à résoudre.",
  "Que dit un mur à un autre mur ? On se retrouve au coin.",
  "Pourquoi les squelettes ne se battent-ils jamais ? Ils n'ont pas de tripes.",
];

export default {
  name: "joke",
  description: "Envoie une blague",
  aliases: ["blague", "drole"],
  usage: "joke",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const joke = JOKES[Math.floor(Math.random() * JOKES.length)];
    await message.channel.send(`> 🃏 ${joke}`);
  },
};
