import { extractSearchMessages, resolveTarget, searchTabs, writeTsv } from "../../utils/ToolKit.js";
import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "dmfiles",
  description: "Liste les pièces jointes d'une conversation ou d'un auteur via search/tabs et écrit un TSV.",
  usage: "dmfiles <salon|user|lien> [--author=id] [--has=file,image] [--pages=5]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const target = resolveTarget(client, message, args[0]);
    if (!target) return message.channel.send("> Usage: `dmfiles <salon|user|lien> [--author=id] [--has=file,image] [--pages=5]`");
    const authorArg = args.find(arg => arg.startsWith("--author="));
    const hasArg = args.find(arg => arg.startsWith("--has="));
    const pagesArg = args.find(arg => arg.startsWith("--pages="));
    const author = authorArg ? cleanId(authorArg.split("=")[1]) : null;
    const has = hasArg ? hasArg.split("=")[1] : "file,image";
    const pages = Math.min(Math.max(parseInt(String(pagesArg).split("=")[1], 10) || 5, 1), 20);

    const rows = [];
    let offset = 0;
    for (let page = 0; page < pages; page++) {
      const params = { channel_id: target, has, limit: 50, offset };
      if (author) params.author_id = author;
      const data = await searchTabs(client, params);
      const messages = extractSearchMessages(data);
      if (!messages.length) break;
      for (const msg of messages) {
        for (const att of msg.attachments || []) {
          rows.push([msg.id, msg.author?.id || "", msg.timestamp || "", att.filename || "", att.url || "", String(att.size || "")]);
        }
      }
      offset += messages.length;
      if (messages.length < 50) break;
    }

    const file = writeTsv(`dmfiles-${target}.tsv`, ["message_id", "author_id", "date", "filename", "url", "size"], rows);
    return message.channel.send(rows.length
      ? `> ✅ ${rows.length} pièce(s) jointe(s) écrite(s) dans \`${file}\`.`
      : "> Aucune pièce jointe trouvée.");
  },
};
