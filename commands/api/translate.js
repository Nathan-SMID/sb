import axios from "axios";

const LANGS = ["fr", "en", "es", "de", "it", "pt", "ru", "ja", "zh", "ar", "nl", "pl", "tr", "ko"];

export default {
  name: "translate",
  description: "Traduit un texte",
  aliases: ["trad", "traduire"],
  usage: "translate <cible> <texte> | translate <source> <cible> <texte>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    let source = "fr";
    let target;
    let rest;

    const a0 = (args[0] || "").toLowerCase();
    const a1 = (args[1] || "").toLowerCase();

    if (LANGS.includes(a0) && LANGS.includes(a1)) {
      source = a0;
      target = a1;
      rest = args.slice(2);
    } else if (LANGS.includes(a0)) {
      target = a0;
      rest = args.slice(1);
    }

    if (!target || !rest?.length) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}translate en bonjour le monde\`\n` +
          `> Langues : ${LANGS.join(", ")}`
      );
    }

    const text = rest.join(" ").trim();
    if (!text) return message.channel.send("> ❌ Texte manquant.");

    try {
      const res = await axios.get("https://api.mymemory.translated.net/get", {
        params: { q: text.slice(0, 500), langpair: `${source}|${target}` },
        timeout: 12000,
      });
      const translated = res.data?.responseData?.translatedText;
      if (!translated) return message.channel.send("> ❌ Traduction indisponible.");

      await message.channel.send(`> 🌐 **${source} → ${target}**\n> ${translated}`);
    } catch (error) {
      await message.channel.send(`> ❌ Traduction impossible : ${error.message}`);
    }
  },
};
