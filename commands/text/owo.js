import { getText } from "../../utils/TextInput.js";

const FACES = ["(・`ω´・)", "owo", "uwu", ">w<", "^w^", "ʕ•ᴥ•ʔ", "(´・ω・`)"];

function owoify(text) {
  return text
    .replace(/[rl]/g, "w")
    .replace(/[RL]/g, "W")
    .replace(/n([aeiou])/g, "ny$1")
    .replace(/N([aeiou])/g, "Ny$1")
    .replace(/ove/g, "uv")
    .replace(/!+/g, `! ${FACES[Math.floor(Math.random() * FACES.length)]} `)
    .replace(/\./g, ` ${FACES[Math.floor(Math.random() * FACES.length)]}.`);
}

export default {
  name: "owo",
  description: "Traduit un texte en owo",
  aliases: ["owotext", "owoify"],
  usage: "owo <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    await message.channel.send(`> ${(owoify(text) + " owo").slice(0, 1900)}`);
  },
};
