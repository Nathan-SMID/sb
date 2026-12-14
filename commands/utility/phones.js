import { getText } from "../../utils/TextInput.js";

export default {
  name: "phones",
  description: "Extrait les numéros de téléphone d'un texte",
  aliases: ["extractphones", "getphones"],
  usage: "phones <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");
    const found = [...new Set(
      text.match(/(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,5}\d{2,4}/g) || []
    )].filter(n => {
      const digits = n.replace(/\D/g, "").length;
      return digits >= 8 && digits <= 13;
    });
    if (!found.length) return message.channel.send("> ℹ️ Aucun numéro trouvé.");
    await message.channel.send(`> 📞 **Numéros (${found.length})**\n${found.map(p => `• \`${p.trim()}\``).join("\n")}`.slice(0, 1900));
  },
};
