import { getText } from "../../utils/TextInput.js";

// Décalage vers la plage "fullwidth" pour donner l'effet aesthétique.
function fullwidth(text) {
  return [...text].map(char => {
    const code = char.codePointAt(0);
    if (code === 32) return "\u3000";
    if (code >= 0x21 && code <= 0x7e) return String.fromCodePoint(code + 0xfee0);
    return char;
  }).join("");
}

export default {
  name: "vaporwave",
  description: "Transforme un texte en ａｅｓｔｈｅｔｉｃ",
  aliases: ["aesthetic", "vapor"],
  usage: "vaporwave <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const wide = fullwidth(text.toLowerCase().split("").join(" "));
    await message.channel.send(`> ＡＥＳＴＨＥＴＩＣ\n${wide.slice(0, 1900)}`);
  },
};
