import { getText, uniq } from "../../utils/TextInput.js";

export default {
  name: "urls",
  description: "Extrait les URLs d'un texte",
  aliases: ["extracturls", "geturls", "links"],
  usage: "urls <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");
    const found = uniq(text.match(/https?:\/\/[^\s<>"]+/g) || []);
    if (!found.length) return message.channel.send("> ℹ️ Aucune URL trouvée.");
    await message.channel.send(`> 🔗 **URLs (${found.length})**\n${found.map(u => `• <${u}>`).join("\n")}`.slice(0, 1900));
  },
};
