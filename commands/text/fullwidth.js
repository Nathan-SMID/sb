import { getText } from "../../utils/TextInput.js";

export default {
  name: "fullwidth",
  description: "Transforme le texte en caractères pleine largeur",
  aliases: ["widechars", "pleinelargeur"],
  usage: "fullwidth <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const out = [...text].map(c => {
      const code = c.codePointAt(0);
      if (code === 0x20) return "\u3000";
      if (code >= 0x21 && code <= 0x7e) return String.fromCodePoint(code + 0xfee0);
      return c;
    }).join("");

    await message.channel.send(out.slice(0, 1900));
  },
};
