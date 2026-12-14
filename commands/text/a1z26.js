import { getText } from "../../utils/TextInput.js";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

export default {
  name: "a1z26",
  description: "Convertit les lettres en nombres (A1Z26) et inversement",
  aliases: ["letters2numbers", "alphabetnumbers"],
  usage: "a1z26 <texte|nombres> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = (await getText(message, args)).trim();
    if (!text) return message.channel.send("❌ Texte ?");

    const numeric = /^[\s\d\-,;./]+$/.test(text);

    if (numeric) {
      const out = text
        .split(/[\s,;]+/)
        .filter(Boolean)
        .map(part =>
          part
            .split(/[-/]/)
            .filter(Boolean)
            .map(n => {
              const num = parseInt(n, 10);
              return num >= 1 && num <= 26 ? LETTERS[num - 1] : "?";
            })
            .join("")
        )
        .join(" ")
        .replace(/\s{2,}/g, " ");
      return message.channel.send(`> 🔢→🔤 **${out.slice(0, 1800)}**`);
    }

    const out = text
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .map(word =>
        [...word]
          .map(c => {
            const idx = LETTERS.indexOf(c);
            return idx === -1 ? c : idx + 1;
          })
          .join("-")
      )
      .join(" / ");

    await message.channel.send(`> 🔤→🔢 **${out.slice(0, 1800)}**`);
  },
};
