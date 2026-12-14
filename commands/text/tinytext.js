import { getText } from "../../utils/TextInput.js";

const FROM = "abcdefghijklmnopqrstuvwxyz0123456789+-=()";
const TO = "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾";

export default {
  name: "tinytext",
  description: "Écrit le texte en exposant (minuscule)",
  aliases: ["superscript", "tiny"],
  usage: "tinytext <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const out = [...text.toLowerCase()].map(c => {
      const idx = FROM.indexOf(c);
      return idx === -1 ? c : TO[idx];
    }).join("");

    await message.channel.send(out.slice(0, 1900));
  },
};
