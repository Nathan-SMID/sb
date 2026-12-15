import { getText } from "../../utils/TextInput.js";

const SPECIAL = /([\\*_~`|>#:[\]()])/g;

export default {
  name: "escape",
  description: "Échappe les caractères Markdown d'un texte",
  aliases: ["echappe", "mdescape"],
  usage: "escape <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const out = text.replace(SPECIAL, "\\$1").slice(0, 1880);
    await message.channel.send(`\`\`\`\n${out}\n\`\`\``);
  },
};
