import { getText } from "../../utils/TextInput.js";

function syllables(word) {
  const clean = word.toLowerCase().replace(/[^a-zàâäéèêëîïôöùûüÿœæ]/g, "");
  if (!clean) return 0;
  const groups = clean.match(/[aeiouyàâäéèêëîïôöùûüÿœæ]+/g);
  let count = groups ? groups.length : 1;
  if (clean.endsWith("e") && count > 1) count--;
  return Math.max(1, count);
}

export default {
  name: "readability",
  description: "Estime la lisibilité d'un texte (indice de Flesch adapté)",
  aliases: ["lisibilite", "flesch"],
  usage: "readability <texte> | (en réponse)",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const text = (await getText(message, args)).trim();
    if (!text) return message.channel.send("❌ Texte ?");

    const words = text.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w));
    const sentences = text.split(/[.!?…]+/).filter(s => s.trim().length);

    if (words.length < 10) {
      return message.channel.send("> ❌ Il faut au moins 10 mots pour une estimation utile.");
    }

    const syl = words.reduce((sum, w) => sum + syllables(w), 0);
    const asl = words.length / Math.max(1, sentences.length);
    const asw = syl / words.length;

    // Formule de Kandel & Moles (français)
    const score = Math.round(207 - 1.015 * asl - 73.6 * asw);
    const clamped = Math.max(0, Math.min(100, score));

    const levels = [
      [90, "Très facile — primaire"],
      [80, "Facile — collège"],
      [70, "Assez facile — lycée"],
      [60, "Standard — presse grand public"],
      [50, "Assez difficile — presse spécialisée"],
      [30, "Difficile — universitaire"],
      [0, "Très difficile — académique"],
    ];

    const level = levels.find(([min]) => clamped >= min)[1];

    await message.channel.send(
      `> 📖 **Lisibilité** : ${clamped}/100 — ${level}\n` +
        `> ${words.length} mots • ${sentences.length} phrases • ${syl} syllabes\n` +
        `> Moyennes : ${asl.toFixed(1)} mots/phrase • ${asw.toFixed(2)} syllabes/mot`
    );
  },
};
