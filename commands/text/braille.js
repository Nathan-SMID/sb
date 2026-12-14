import { getText } from "../../utils/TextInput.js";

const FROM = "abcdefghijklmnopqrstuvwxyz ";
const TO = "⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵⠀";

export default {
  name: "braille",
  description: "Traduit le texte en braille Unicode",
  aliases: ["brailletext", "brailleify"],
  usage: "braille <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const out = [...text.toLowerCase()]
      .map(c => {
        const idx = FROM.indexOf(c);
        return idx === -1 ? c : TO[idx];
      })
      .join("");

    await message.channel.send(out.slice(0, 1900));
  },
};
