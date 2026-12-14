import { getText } from "../../utils/TextInput.js";

export default {
  name: "strikethrough",
  description: "Barre le texte",
  aliases: ["sbarre", "textebarre"],
  usage: "strikethrough <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const out = [...text].map(c => (c === "\n" ? c : c + "\u0336")).join("");
    await message.channel.send(out.slice(0, 1900));
  },
};
