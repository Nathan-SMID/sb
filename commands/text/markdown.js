const EXAMPLES = [
  ["Gras", "**texte**"],
  ["Italique", "*texte*"],
  ["Gras italique", "***texte***"],
  ["Souligné", "__texte__"],
  ["Barré", "~~texte~~"],
  ["Spoiler", "||texte||"],
  ["Code", "`texte`"],
  ["Bloc de code", "```lang\\ntexte\\n```"],
  ["Citation", "> texte"],
  ["Titre 1", "# texte"],
  ["Titre 2", "## texte"],
  ["Titre 3", "### texte"],
  ["Liste", "- texte"],
  ["Liste numérotée", "1. texte"],
  ["Lien masqué", "[texte](https://exemple.com)"],
  ["Mention", "<@123456789012345678>"],
  ["Salon", "<#123456789012345678>"],
  ["Rôle", "<@&123456789012345678>"],
  ["Timestamp", "<t:1700000000:R>"],
  ["Échapper", "\\*pas en italique\\*"],
];

export default {
  name: "markdown",
  description: "Aide-mémoire du formatage Markdown Discord",
  aliases: ["mdhelp", "md"],
  usage: "markdown [mot-clé]",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const query = args.join(" ").trim().toLowerCase();
    const list = query
      ? EXAMPLES.filter(([label]) => label.toLowerCase().includes(query))
      : EXAMPLES;

    if (!list.length) {
      return message.channel.send(`> ❌ Aucun format pour **${query}**. Essaie \`${client.prefix}markdown\`.`);
    }

    await message.channel.send(
      `> 📝 **Markdown Discord**\n` +
        list.map(([label, code]) => `> **${label}** : \`${code}\``).join("\n")
    );
  },
};
