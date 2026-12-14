import { getText } from "../../utils/TextInput.js";

export default {
  name: "clap",
  description: "Sépare les mots par des applaudissements",
  aliases: ["claptext", "applaudir"],
  usage: "clap <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const out = text.trim().split(/\s+/).join(" 👏 ");
    await message.channel.send(`> ${out.slice(0, 1900)}`);
  },
};
