import { getText } from "../../utils/TextInput.js";

const PAIRS = "abcdefghijklmnopqrstuvwxyz0123456789.,?!()[]{}<>&_";
const FLIPPED = "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz0ƖᄅƐㄣϛ9ㄥ86˙'¿¡)(][}{><⅋‾";

export default {
  name: "upsidedown",
  description: "Retourne le texte à l'envers",
  aliases: ["fliptext", "a-lenvers"],
  usage: "upsidedown <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const out = [...text]
      .map(c => {
        const lower = c.toLowerCase();
        const idx = PAIRS.indexOf(lower);
        return idx === -1 ? c : FLIPPED[idx];
      })
      .reverse()
      .join("");

    await message.channel.send(out.slice(0, 1900));
  },
};
