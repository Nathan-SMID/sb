import axios from "axios";

export default {
  name: "wiki",
  description: "Résumé Wikipedia d'un sujet",
  aliases: ["wikipedia", "wikisearch"],
  usage: "wiki [langue] <sujet>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!args.length) return message.channel.send(`> ❌ Usage : \`${client.prefix}wiki [fr|en] <sujet>\``);

    let lang = "fr";
    if (/^[a-z]{2}$/i.test(args[0]) && args.length > 1) {
      lang = args.shift().toLowerCase();
    }
    const query = args.join(" ").trim();
    const HEADERS = { "User-Agent": "AzurSB/1.2 (https://github.com/Nathan-SMID/sb)" };

    try {
      // 1) tentative de résumé direct
      let summary = null;
      try {
        const direct = await axios.get(
          `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`,
          { timeout: 10000, headers: HEADERS }
        );
        summary = direct.data;
      } catch {
        // 2) recherche puis résumé du premier résultat
        const search = await axios.get(`https://${lang}.wikipedia.org/w/api.php`, {
          params: { action: "query", list: "search", srsearch: query, format: "json", srlimit: 1, origin: "*" },
          timeout: 10000,
          headers: HEADERS,
        });
        const hit = search.data?.query?.search?.[0];
        if (!hit) return message.channel.send(`> ❌ Aucun résultat pour **${query}**.`);
        const res = await axios.get(
          `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`,
          { timeout: 10000, headers: HEADERS }
        );
        summary = res.data;
      }

      if (!summary?.extract) return message.channel.send("> ❌ Pas de résumé disponible.");

      await message.channel.send(
        `> 📚 **${summary.title}**\n` +
          `${summary.extract.slice(0, 1500)}\n` +
          (summary.content_urls?.desktop?.page ? `\n> ${summary.content_urls.desktop.page}` : "")
      );
    } catch (error) {
      await message.channel.send(`> ❌ Wikipedia indisponible : ${error.message}`);
    }
  },
};
