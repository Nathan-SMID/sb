import { getText } from "../../utils/TextInput.js";

export default {
  name: "italic",
  description: "Met le texte en italique",
  aliases: ["italique", "italictext"],
  usage: "italic <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");
    await message.channel.send(`*${text}*`.slice(0, 1900));
  },
};
