import { getText } from "../../utils/TextInput.js";

const STOPWORDS = new Set((
  "le la les un une des du de d au aux et ou mais donc or ni car que qui quoi dont où " +
  "à a en dans par pour sur sous avec sans ce cette ces cet mon ma mes ton ta tes son sa ses " +
  "il elle on nous vous ils elles je tu se sa si ne pas plus est sont être avoir fait " +
  "the a an and or but of to in on for with is are was were be been this that these those it"
).split(/\s+/).filter(Boolean));

function splitSentences(text) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?…])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

export default {
  name: "summarize",
  description: "Résume un texte en gardant les phrases clés",
  aliases: ["resume", "summary"],
  usage: "summarize [nombre de phrases] <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    let count = 3;
    if (/^\d+$/.test(args[0] || "")) count = Math.min(Math.max(parseInt(args.shift(), 10), 1), 8);

    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const sentences = splitSentences(text);
    if (sentences.length <= count) {
      return message.channel.send(`> 📝 **Texte déjà court** (${sentences.length} phrase(s))\n\n${text.slice(0, 1700)}`);
    }

    const freq = new Map();
    for (const w of text.toLowerCase().match(/[\p{L}\p{N}'-]{3,}/gu) || []) {
      if (STOPWORDS.has(w)) continue;
      freq.set(w, (freq.get(w) || 0) + 1);
    }

    const scored = sentences.map((sentence, index) => {
      const words = sentence.toLowerCase().match(/[\p{L}\p{N}'-]+/gu) || [];
      let score = 0;
      for (const w of words) if (freq.has(w)) score += freq.get(w);
      score = score / Math.max(1, Math.sqrt(words.length));
      return { sentence, index, score };
    });

    const picked = scored
      .slice()
      .sort((a, b) => b.score - a.score)
      .slice(0, count)
      .sort((a, b) => a.index - b.index);

    const out = picked.map(p => `• ${p.sentence}`).join("\n");
    await message.channel.send(
      `> 📝 **Résumé** (${picked.length}/${sentences.length} phrases)\n\n${out}`.slice(0, 1900)
    );
  },
};
