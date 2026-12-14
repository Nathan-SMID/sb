import { extractSearchMessages, searchTabs } from "../../utils/ToolKit.js";
import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "dmsearch",
  description: "Cherche dans les messages du compte via l'endpoint search/tabs, avec filtres et pagination.",
  usage: "dmsearch <texte> [--channel=id] [--author=id] [--has=file] [--pages=3] [--nsfw] [--min=id] [--max=id]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    if (!args.length) {
      return message.channel.send("> Usage: `dmsearch <texte> [--channel=id] [--author=id] [--has=file] [--pages=3] [--nsfw] [--min=id] [--max=id]`");
    }
    const query = args.filter(arg => !arg.startsWith("--")).join(" ").trim();
    if (!query) return message.channel.send("> Texte de recherche manquant.");
    const option = name => args.find(arg => arg.startsWith(`--${name}=`));
    const channelId = cleanId(option("channel")?.split("=")[1]);
    const authorId = cleanId(option("author")?.split("=")[1]);
    const has = option("has")?.split("=")[1];
    const pages = Math.min(Math.max(parseInt(option("pages")?.split("=")[1], 10) || 3, 1), 20);
    const nsfw = args.includes("--nsfw");
    const min = cleanId(option("min")?.split("=")[1]);
    const max = cleanId(option("max")?.split("=")[1]);

    const found = [];
    for (let page = 0; page < pages; page++) {
      const params = { content: query, limit: 50, offset: page * 50 };
      if (channelId) params.channel_id = channelId;
      if (authorId) params.author_id = authorId;
      if (has) params.has = has;
      if (nsfw) params.nsfw = true;
      if (min) params.min_id = min;
      if (max) params.max_id = max;
      const data = await searchTabs(client, params);
      const messages = extractSearchMessages(data);
      if (!messages.length) break;
      found.push(...messages);
      if (messages.length < 50) break;
    }

    const seen = new Set();
    const lines = found
      .filter(msg => {
        if (seen.has(msg.id)) return false;
        seen.add(msg.id);
        return true;
      })
      .slice(0, 25)
      .map(msg => `> \`${msg.id}\` — <#${msg.channel_id}> — <@${msg.author?.id}> — ${String(msg.content || "").replace(/[\r\n]+/g, " ").slice(0, 120)}`);

    return message.channel.send(lines.length
      ? `> **Résultats (${found.length})**\n${lines.join("\n")}`.slice(0, 1900)
      : "> Aucun résultat.");
  },
};
