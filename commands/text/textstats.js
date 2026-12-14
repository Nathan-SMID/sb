import { getText } from "../../utils/TextInput.js";

export default {
  name: "textstats",
  description: "Statistiques détaillées d'un texte",
  aliases: ["textinfo", "statstexte"],
  usage: "textstats <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("❌ Texte ?");

    const chars = [...text].length;
    const noSpaces = [...text.replace(/\s/g, "")].length;
    const words = text.split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?…]+/).filter(s => s.trim().length);
    const paragraphs = text.split(/\n{2,}/).filter(p => p.trim().length);
    const unique = new Set(words.map(w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""))).size;

    const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
    const avgWord = words.length ? (noSpaces / words.length).toFixed(1) : "0";
    const readingSec = Math.round((words.length / 200) * 60);

    await message.channel.send(
      `> 📊 **Statistiques**\n` +
        `> Caractères : ${chars} (${noSpaces} sans espaces)\n` +
        `> Mots : ${words.length} — uniques : ${unique}\n` +
        `> Phrases : ${sentences.length} • Paragraphes : ${paragraphs.length}\n` +
        `> Mot moyen : ${avgWord} lettres — plus long : ${longest.length ? `**${longest.slice(0, 40)}** (${longest.length})` : "—"}\n` +
        `> Lecture estimée : ${readingSec < 60 ? `${readingSec} s` : `${Math.round(readingSec / 60)} min`}`
    );
  },
};
