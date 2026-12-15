import { getText } from "../../utils/TextInput.js";

export default {
  name: "underline",
  description: "Souligne le texte",
  aliases: ["souligne", "underlinetext"],
  usage: "underline <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");
    await message.channel.send(`__${text}__`.slice(0, 1900));
  },
};
