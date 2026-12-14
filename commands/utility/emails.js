import { getText, uniq } from "../../utils/TextInput.js";

export default {
  name: "emails",
  description: "Extrait les adresses email d'un texte",
  aliases: ["extractemails", "getemails"],
  usage: "emails <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");
    const found = uniq(text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []);
    if (!found.length) return message.channel.send("> ℹ️ Aucun email trouvé.");
    await message.channel.send(`> 📧 **Emails (${found.length})**\n${found.map(e => `• \`${e}\``).join("\n")}`.slice(0, 1900));
  },
};
