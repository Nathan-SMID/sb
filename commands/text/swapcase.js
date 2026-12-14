import { getText } from "../../utils/TextInput.js";

export default {
  name: "swapcase",
  description: "Inverse majuscules et minuscules",
  aliases: ["invertcase", "casseinverse"],
  usage: "swapcase <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const out = [...text]
      .map(c => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()))
      .join("");

    await message.channel.send(out.slice(0, 1900));
  },
};
