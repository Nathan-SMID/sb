import { getText } from "../../utils/TextInput.js";

const PROFILES = {
  fr: ["le", "la", "les", "des", "une", "est", "et", "que", "qui", "pour", "dans", "pas", "je", "tu", "nous", "vous", "avec", "sur"],
  en: ["the", "and", "is", "are", "you", "for", "with", "that", "this", "not", "have", "from", "they", "was", "were", "what"],
  es: ["el", "los", "las", "una", "que", "por", "con", "para", "está", "como", "pero", "más", "este", "muy"],
  de: ["der", "die", "das", "und", "ist", "nicht", "mit", "für", "auf", "ein", "eine", "ich", "du", "wir", "sind"],
};

export default {
  name: "detectlang",
  description: "Détecte la langue probable d'un texte",
  aliases: ["langdetect", "langue"],
  usage: "detectlang <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const words = text.toLowerCase().match(/[\p{L}']+/gu) || [];
    const scores = {};
    for (const [lang, profile] of Object.entries(PROFILES)) {
      const set = new Set(profile);
      scores[lang] = words.filter(w => set.has(w)).length;
    }

    const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    const total = words.length || 1;
    const confidence = Math.round((best[1] / total) * 100);
    const names = { fr: "Français", en: "Anglais", es: "Espagnol", de: "Allemand" };

    await message.channel.send(
      best[1] === 0
        ? `> 🌐 Langue indéterminée (texte trop court ou atypique).`
        : `> 🌐 Langue probable : **${names[best[0]]}** (\`${best[0]}\`) — indice ${confidence}%`
    );
  },
};
