import { getText } from "../../utils/TextInput.js";

const MAP = {
  a: "4", e: "3", i: "1", o: "0", s: "5", t: "7", l: "1", g: "9", b: "8",
  A: "4", E: "3", I: "1", O: "0", S: "5", T: "7", L: "1", G: "9", B: "8",
};

export default {
  name: "leetify",
  description: "Transforme un texte en l33t sp34k",
  aliases: ["leet", "l33t"],
  usage: "leetify <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const out = [...text].map(char => MAP[char] || char).join("");
    await message.channel.send(`> 💻 ${out.slice(0, 1900)}`);
  },
};
