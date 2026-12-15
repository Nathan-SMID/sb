import axios from "axios";
import { parseImport, addSavedMany } from "../../utils/MessageTools.js";

export default {
  name: "import",
  description: "Importe des messages depuis du texte JSON ou une pièce jointe",
  aliases: ["msgimport", "importdata"],
  usage: "import [texte JSON | URL | pièce jointe .json/.txt]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 8,

  async execute(client, message, args) {
    let text = args.join(" ").trim();

    const attachment = [...(message.attachments?.values?.() || [])][0];
    if (!text && attachment) {
      if (!/\.(json|txt|csv|ndjson)$/i.test(attachment.name || "")) {
        return message.channel.send("> ⚠️ Format attendu : .json, .txt, .csv ou .ndjson.");
      }
      try {
        const response = await axios.get(attachment.url || attachment.proxyURL, { timeout: 12000, maxContentLength: 2_000_000 });
        text = typeof response.data === "string" ? response.data : JSON.stringify(response.data);
      } catch (err) {
        return message.channel.send(`> ❌ Lecture de la pièce jointe impossible (${err.message}).`);
      }
    }

    if (!text && /^https?:\/\//i.test(args[0] || "")) text = args[0];
    if (/^https?:\/\//i.test(text) && !/^\s*[\[{]/.test(text)) {
      try {
        const response = await axios.get(text, { timeout: 12000, maxContentLength: 2_000_000 });
        text = typeof response.data === "string" ? response.data : JSON.stringify(response.data);
      } catch (err) {
        return message.channel.send(`> ❌ Téléchargement impossible (${err.message}).`);
      }
    }

    if (!text) return message.channel.send(`> ℹ️ \`${client.prefix}import <JSON | URL | pièce jointe>\``);

    const items = parseImport(text.slice(0, 1_000_000)).map((x) => ({
      ...x,
      guildId: message.guild?.id || null,
      channelId: message.channel.id,
    }));
    if (!items.length) return message.channel.send("> ⚠️ Aucune entrée exploitable.");

    const total = addSavedMany(items);
    await message.channel.send(`> 📥 **${total}** message(s) importé(s) dans \`savedm\`.`);
  },
};
