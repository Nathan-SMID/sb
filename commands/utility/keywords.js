import { getText } from "../../utils/TextInput.js";

const STOPWORDS = new Set((
  "le la les un une des du de d au aux et ou mais donc or ni car que qui quoi dont où " +
  "à a en dans par pour sur sous avec sans ce cette ces cet mon ma mes ton ta tes son sa ses " +
  "the a an and or but of to in on for with is are was were be been this that these those it " +
  "el los las un una y o pero de del en con por para es son este esta estos estas " +
  "der die das und oder aber in auf fuer mit ist sind ein eine"
).split(/\s+/));

export default {
  name: "keywords",
  description: "Extrait les mots-clés d'un texte",
  aliases: ["motscles", "extractkeywords"],
  usage: "keywords [nombre] <texte>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let top = 10;
    if (/^\d+$/.test(args[0] || "")) top = Math.min(Math.max(parseInt(args.shift(), 10), 1), 30);

    const text = await getText(message, args);
    if (!text) return message.channel.send("> ❌ Donne un texte ou réponds à un message.");

    const counts = new Map();
    for (const w of text.toLowerCase().match(/[\p{L}\p{N}'-]{3,}/gu) || []) {
      if (STOPWORDS.has(w)) continue;
      counts.set(w, (counts.get(w) || 0) + 1);
    }

    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, top);
    if (!sorted.length) return message.channel.send("> ℹ️ Aucun mot-clé pertinent trouvé.");

    const lines = sorted.map(([w, n], i) => `**${i + 1}.** ${w} — ${n}×`);
    await message.channel.send(`> 🔑 **Mots-clés**\n\n${lines.join("\n")}`);
  },
};
