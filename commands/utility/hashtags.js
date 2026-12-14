import { getText, uniq } from "../../utils/TextInput.js";

export default {
  name: "hashtags",
  description: "Extrait les hashtags d'un texte",
  aliases: ["extracthashtags", "tags"],
  usage: "hashtags <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");
    const found = uniq(text.match(/#[\p{L}\p{N}_]+/gu) || []);
    if (!found.length) return message.channel.send("> ℹ️ Aucun hashtag trouvé.");
    await message.channel.send(`> #️⃣ **Hashtags (${found.length})**\n${found.map(t => `• ${t}`).join("\n")}`);
  },
};
