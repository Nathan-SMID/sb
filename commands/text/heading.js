import { getText } from "../../utils/TextInput.js";

export default {
  name: "heading",
  description: "Met le texte en titre Markdown",
  aliases: ["titre", "mdheading"],
  usage: "heading [1-3] <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    let level = 1;
    let rest = args;

    const first = parseInt(args[0], 10);
    if (!isNaN(first) && first >= 1 && first <= 3) {
      level = first;
      rest = args.slice(1);
    }

    const text = await getText(message, rest);
    if (!text) return message.channel.send(`❌ Usage : \`${client.prefix}heading 2 Mon titre\``);

    await message.channel.send(`${"#".repeat(level)} ${text}`.slice(0, 1900));
  },
};
