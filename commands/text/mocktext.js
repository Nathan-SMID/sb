import { getText } from "../../utils/TextInput.js";

export default {
  name: "mocktext",
  description: "Transforme un texte en MoCkTeXt",
  aliases: ["mock", "spongebob"],
  usage: "mocktext <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    let upper = Math.random() < 0.5;
    const out = [...text].map(char => {
      if (!/[a-zA-ZÀ-ÿ]/.test(char)) return char;
      const res = upper ? char.toUpperCase() : char.toLowerCase();
      upper = !upper;
      return res;
    }).join("");

    await message.channel.send(`> 🧽 ${out.slice(0, 1900)}`);
  },
};
