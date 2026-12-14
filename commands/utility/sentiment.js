import { getText } from "../../utils/TextInput.js";

const POSITIVE = new Set((
  "bien bon super génial géniale excellent excellente parfait parfaite top formidable " +
  "agréable plaisir plaisant content contente heureux heureuse joyeux joie amour aimer " +
  "adore génialissime magnifique beau belle belle réussite réussi merci bravo w génial " +
  "good great awesome nice love happy best perfect amazing excellent thanks win cool " +
  "fun wonderful fantastic brilliant positive succes success"
).split(/\s+/).filter(Boolean));

const NEGATIVE = new Set((
  "mal mauvais mauvaise nul nulle horrible atroce déteste détestable haine triste " +
  "énervé énervée colère déçu déçue déception problème souci merde chiant chienne " +
  "nulissime raté rate échec échoué pire affreux affreuse dégueulasse regret " +
  "bad worst hate sad angry awful terrible boring useless fail failed problem " +
  "annoying ugly disgusting negative loss lose"
).split(/\s+/).filter(Boolean));

const NEGATORS = new Set(["pas", "jamais", "aucun", "aucune", "sans", "not", "never", "no", "don't"]);

function bar(value, size = 20) {
  const filled = Math.round(((value + 1) / 2) * size);
  return "█".repeat(Math.max(0, Math.min(size, filled))) + "░".repeat(Math.max(0, size - filled));
}

export default {
  name: "sentiment",
  description: "Analyse le ton d'un texte (positif / négatif)",
  aliases: ["tonalite", "mood", "sentimentanalyse"],
  usage: "sentiment <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const words = text.toLowerCase().match(/[\p{L}'-]+/gu) || [];
    let score = 0;
    let pos = 0;
    let neg = 0;

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const negated = i > 0 && NEGATORS.has(words[i - 1]);
      if (POSITIVE.has(w)) {
        if (negated) neg++;
        else { pos++; score++; }
      } else if (NEGATIVE.has(w)) {
        if (negated) pos++;
        else { neg++; score--; }
      }
    }

    const total = pos + neg;
    const normalized = total ? (pos - neg) / total : 0;
    const verdict = normalized > 0.35
      ? "😊 **Très positif**"
      : normalized > 0.1
        ? "🙂 **Plutôt positif**"
        : normalized < -0.35
          ? "😠 **Très négatif**"
          : normalized < -0.1
            ? "🙁 **Plutôt négatif**"
            : "😐 **Neutre**";

    await message.channel.send(
      `> 🧠 **Analyse de ton**\n` +
        `> ${verdict}\n` +
        `> ${bar(normalized)}  ${normalized.toFixed(2)}\n` +
        `> Positifs : **${pos}** • Négatifs : **${neg}** • Mots analysés : ${words.length}`
    );
  },
};
