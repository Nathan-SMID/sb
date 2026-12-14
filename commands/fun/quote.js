const QUOTES = [
  ["Le succès, c'est tomber sept fois et se relever huit.", "Proverbe japonais"],
  ["Ce que l'on conçoit bien s'énonce clairement.", "Nicolas Boileau"],
  ["La simplicité est la sophistication suprême.", "Léonard de Vinci"],
  ["On ne voit bien qu'avec le cœur, l'essentiel est invisible pour les yeux.", "Antoine de Saint-Exupéry"],
  ["Le doute est le commencement de la sagesse.", "Aristote"],
  ["Rien n'est permanent, sauf le changement.", "Héraclite"],
  ["Un voyage de mille lieues commence par un pas.", "Lao Tseu"],
  ["La connaissance s'acquiert par l'expérience, tout le reste n'est que de l'information.", "Albert Einstein"],
  ["Il n'y a qu'une façon d'échouer, c'est d'abandonner avant d'avoir réussi.", "Georges Clemenceau"],
  ["La vie est un mystère qu'il faut vivre, et non un problème à résoudre.", "Gandhi"],
  ["Le meilleur moyen de prédire l'avenir, c'est de le créer.", "Peter Drucker"],
  ["Le courage, c'est de chercher la vérité et de la dire.", "Jean Jaurès"],
  ["L'imagination est plus importante que le savoir.", "Albert Einstein"],
  ["On ne peut pas empêcher le vent de souffler, mais on peut orienter les voiles.", "Proverbe chinois"],
  ["La liberté commence où l'ignorance finit.", "Victor Hugo"],
  ["Ce n'est pas la force, mais la persévérance, qui fait les grandes œuvres.", "Samuel Johnson"],
  ["Fais de ta vie un rêve, et d'un rêve, une réalité.", "Antoine de Saint-Exupéry"],
  ["Le génie, c'est un pour cent d'inspiration et quatre-vingt-dix-neuf pour cent de transpiration.", "Thomas Edison"],
];

export default {
  name: "quote",
  description: "Envoie une citation inspirante",
  aliases: ["citation", "inspiration"],
  usage: "quote",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const [text, author] = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    await message.channel.send(`> 💬 « ${text} »\n> — **${author}**`);
  },
};
