import { getText } from "../../utils/TextInput.js";

export default {
  name: "inlinecode",
  description: "Entoure le texte de backticks",
  aliases: ["codeinline", "mono"],
  usage: "inlinecode <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const escaped = text.replace(/`/g, "ˋ").slice(0, 1880);
    await message.channel.send(`\`${escaped}\``);
  },
};
