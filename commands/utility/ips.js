import { getText, uniq } from "../../utils/TextInput.js";

function validIPv4(ip) {
  const parts = ip.split(".");
  return parts.length === 4 && parts.every(p => /^\d{1,3}$/.test(p) && +p >= 0 && +p <= 255);
}

export default {
  name: "ips",
  description: "Extrait les adresses IP d'un texte",
  aliases: ["extractips", "getips"],
  usage: "ips <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");
    const found = uniq(text.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || []).filter(validIPv4);
    if (!found.length) return message.channel.send("> ℹ️ Aucune IP trouvée.");
    await message.channel.send(`> 🌐 **IPs (${found.length})**\n${found.map(i => `• \`${i}\``).join("\n")}`);
  },
};
